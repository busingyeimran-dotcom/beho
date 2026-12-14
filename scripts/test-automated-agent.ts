import assert from 'node:assert/strict';
import {
  AUTOMATED_AGENT_URL,
  buildInternalAgentHash,
  parseAgentHash,
  resolveAgentDestination,
} from '../src/marketplace/agent/agentConfig';
import {
  getSellerPackageFromDb,
  getUnansweredForSeller,
  saveSellerPackageToDb,
  saveUnansweredQuestion,
} from '../src/marketplace/agent/indexedDbStore';
import { queryAutomatedAgent, buildStarterQuestions } from '../src/marketplace/agent/retrievalEngine';
import { buildOptiTechApprovedQA } from '../src/marketplace/agent/optitechAgentPack';
import {
  decodeSpokenLugandaAndUgandan,
  phoneticizeAnyLugandaWord,
  pickAccentVoice,
  prepareSpeechForAccent,
  repairLugandaAndUgandanTranscript,
} from '../src/marketplace/agent/lugandaSpeechPipeline';
import {
  buildPrioritizedReviewQueue,
  getThreeDayReviewStatus,
  THREE_DAYS_MS,
} from '../src/marketplace/agent/reviewScheduler';
import type {
  AgentProductFact,
  ConversationContextState,
  KnowledgeIntentRecord,
  SellerBusinessProfile,
  SellerKnowledgePackage,
} from '../src/marketplace/agent/types';

function createFixturePackage(
  sellerId: string,
  businessName: string,
  location: string,
  products: AgentProductFact[],
  extraIntents: KnowledgeIntentRecord[] = []
): SellerKnowledgePackage {
  const now = Date.now();
  const profile: SellerBusinessProfile = {
    sellerId,
    businessName,
    handle: `@${sellerId}`,
    category: 'Electronics',
    description: `${businessName} verified store.`,
    physicalLocation: location,
    serviceAreas: ['Kampala', 'Entebbe'],
    openingHours: 'Mon - Sat 8:30 AM - 8:00 PM',
    contactPhone: '+256 700 412 890',
    deliveryAvailable: true,
    deliveryAreas: ['Kampala', 'Wakiso'],
    paymentMethods: ['MTN Mobile Money', 'Airtel Money', 'Cash'],
    warrantyPolicy: '12-Month Store Warranty',
    verified: true,
    updatedAt: now,
  };

  const baseIntents: KnowledgeIntentRecord[] = [
    {
      id: `${sellerId}::loc`,
      intent: 'business_location',
      sellerId,
      language: 'both',
      questionVariants: ['where are you located', 'your shop address', 'musangibwa wa'],
      synonyms: ['location', 'address', 'shop', 'musangibwa', 'wa'],
      answerTemplate: `${businessName} is located at ${location}.`,
      answerTemplateLg: `${businessName} esangibwa ku ${location}.`,
      requiredFields: ['physicalLocation'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    },
    {
      id: `${sellerId}::delivery`,
      intent: 'delivery_info',
      sellerId,
      language: 'both',
      questionVariants: ['do you deliver', 'delivery options', 'mutuusa ebintu'],
      synonyms: ['deliver', 'delivery', 'shipping', 'mutuusa'],
      answerTemplate: `Yes, ${businessName} delivers within Kampala and Wakiso. Exact delivery fees are not listed yet — please confirm directly with the seller.`,
      answerTemplateLg: `Yee, ${businessName} etuusa mu Kampala ne Wakiso.`,
      requiredFields: ['deliveryAvailable'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    },
  ];

  const pkg: SellerKnowledgePackage = {
    sellerId,
    version: 1,
    sourceSignature: `sig-${sellerId}-${products.map((p) => p.priceUgx).join('-')}`,
    businessProfile: profile,
    products,
    intents: [...baseIntents, ...extraIntents],
    customQA: [
      ...buildOptiTechApprovedQA(sellerId),
      {
        id: `qa-${sellerId}-1`,
        sellerId,
        question: 'Do you accept trade-in phones?',
        questionVariants: ['trade in', 'can i swap my old phone', 'mukkiriza okuwanyisa essimu'],
        answer: 'Yes, we inspect trade-in devices in-store at Kampala Road before quoting a balance.',
        answerLg: 'Yee, tukebera essimu yo mu dduuka ku Kampala Road nga tetunnaba kuwanyisa.',
        language: 'both',
        verificationStatus: 'seller_approved',
        createdAt: now,
        updatedAt: now,
      },
    ],
    settings: {
      isActive: true,
      agentName: `${businessName} Assistant`,
      greetingEn: `Welcome to ${businessName}.`,
      greetingLg: `Tukwanirizza ku ${businessName}.`,
      preferredLanguage: 'en',
      voice: {
        enabled: false,
        language: 'en',
        voiceURI: '',
        rate: 1,
        pitch: 1,
        preset: 'professional',
      },
    },
    lastSyncedAt: now,
    packageSizeBytes: 0,
    missingPolicyFields: ['Return & refund policy', 'Delivery fees & upcountry shipping charges'],
  };
  pkg.packageSizeBytes = JSON.stringify(pkg).length;
  return pkg;
}

async function runTests() {
  // Guard: Assert ZERO network calls occur during offline conversation runtime
  let fetchCalls = 0;
  (globalThis as any).fetch = () => {
    fetchCalls += 1;
    throw new Error('UNEXPECTED NETWORK CALL DURING OFFLINE AGENT RUNTIME!');
  };

  // 1. Shared destination config & roundtrip hash parsing
  const ctxInput = {
    sellerId: 'seller-optitech',
    sellerName: 'OptiTech Mobile Store',
    productId: 'dell-gen10',
    productName: 'Laptop Dell XPS',
    showroomContext: 'showroom_hub' as const,
    preferredLanguage: 'lg' as const,
  };
  const hash = buildInternalAgentHash(ctxInput);
  const parsed = parseAgentHash(hash);
  assert.equal(parsed?.sellerId, 'seller-optitech');
  assert.equal(parsed?.productId, 'dell-gen10');
  assert.equal(parsed?.preferredLanguage, 'lg');

  const internalRes = resolveAgentDestination(ctxInput, '');
  assert.equal(internalRes.mode, 'internal');
  const validExt = resolveAgentDestination(ctxInput, 'https://agent.rukora.ug');
  assert.equal(validExt.mode, 'external');
  assert.ok(validExt.externalUrl?.includes('sellerId=seller-optitech'));
  const badExt = resolveAgentDestination(ctxInput, 'javascript:alert(1)');
  assert.equal(badExt.mode, 'unconfigured');

  // 2. Build isolated Seller A (OptiTech) & Seller B (Speke Motors) packages
  const optiProducts: AgentProductFact[] = [
    {
      productId: 'dell-gen10',
      sellerId: 'seller-optitech',
      name: 'Laptop Dell XPS 10th Gen Core i7',
      category: 'Laptops',
      brand: 'Dell',
      description: '512GB NVMe SSD, 16GB RAM, Windows 11',
      specs: ['Processor: Intel Core i7 10th Gen', 'Storage: 512GB NVMe SSD', 'RAM: 16GB'],
      priceUgx: 1680000,
      priceFormatted: 'UGX 1,680,000',
      currency: 'UGX',
      variants: ['512GB', '16GB RAM'],
      colours: ['Platinum Silver'],
      sizes: [],
      condition: 'Used · Grade A',
      availability: 'Available',
      warranty: '12-Month Store Warranty',
      relatedProductIds: ['s24-ultra'],
      source: 'combined',
      showroomDetails: {
        has3DShowroom: true,
        healthPercent: 89,
        refurbishedStatus: 'Original Used (Unopened)',
        includedCharger: '65W USB-C Original Dell Adapter',
        faultNotes: ['Minor hairline scuff on bottom lid'],
      },
      updatedAt: Date.now(),
    },
    {
      productId: 's24-ultra',
      sellerId: 'seller-optitech',
      name: 'Samsung Galaxy S24 Ultra',
      category: 'Phones',
      brand: 'Samsung',
      description: '256GB, 12GB RAM, 200MP camera',
      specs: ['Storage: 256GB', 'RAM: 12GB', 'Camera: 200MP Quad'],
      priceUgx: 4500000,
      priceFormatted: 'UGX 4,500,000',
      currency: 'UGX',
      variants: ['256GB', '12GB RAM'],
      colours: ['Titanium Gray'],
      sizes: [],
      condition: 'Brand New',
      availability: 'Available',
      warranty: '12-Month Store Warranty',
      relatedProductIds: [],
      source: 'combined',
      showroomDetails: { has3DShowroom: true, healthPercent: 100 },
      updatedAt: Date.now(),
    },
  ];

  const unapprovedGeminiDraft: KnowledgeIntentRecord = {
    id: 'seller-optitech::gemini::draft-1',
    intent: 'unapproved_promo',
    sellerId: 'seller-optitech',
    language: 'both',
    questionVariants: ['do you give secret 50 percent discount'],
    synonyms: ['secret', 'discount'],
    answerTemplate: 'UNAPPROVED DRAFT SHOULD NEVER LEAK',
    requiredFields: [],
    source: 'gemini_prepared',
    verificationStatus: 'auto_generated_awaiting_approval',
    updatedAt: Date.now(),
  };

  const pkgOpti = createFixturePackage(
    'seller-optitech',
    'OptiTech Mobile Store',
    'Kampala Road, Kampala',
    optiProducts,
    [unapprovedGeminiDraft]
  );

  const pkgSpeke = createFixturePackage(
    'seller-speke-motors',
    'Speke Motors Prestige',
    'Lugogo Bypass, Kampala',
    [
      {
        productId: 'toyota-harrier',
        sellerId: 'seller-speke-motors',
        name: 'Toyota Harrier Hybrid 2021',
        category: 'Automotive SUV',
        brand: 'Toyota',
        description: '41,800 km AWD Hybrid',
        specs: ['Engine: 2.5L Hybrid', 'Mileage: 41,800 km'],
        priceUgx: 112000000,
        priceFormatted: 'UGX 112,000,000',
        currency: 'UGX',
        variants: ['Hybrid AWD'],
        colours: ['Obsidian Black'],
        sizes: [],
        condition: 'Inspected Used',
        availability: 'Available',
        relatedProductIds: [],
        source: 'marketplace_catalogue',
        updatedAt: Date.now(),
      },
    ]
  );

  await saveSellerPackageToDb(pkgOpti);
  await saveSellerPackageToDb(pkgSpeke);

  const loadedOpti = await getSellerPackageFromDb('seller-optitech');
  assert.ok(loadedOpti && loadedOpti.products.length === 2);

  let ctx: ConversationContextState = {
    sessionKey: 'seller-optitech::test',
    sellerId: 'seller-optitech',
    mentionedAttributes: [],
    recentProductIds: [],
    language: 'en',
    updatedAt: Date.now(),
  };

  // 3. Multi-turn context retention
  const r1 = queryAutomatedAgent(pkgOpti, 'Tell me about Laptop Dell XPS', ctx, { isOffline: true });
  assert.equal(r1.resolvedProduct?.productId, 'dell-gen10');
  assert.ok(r1.answer.includes('UGX 1,680,000'));
  ctx = r1.updatedContext;

  const r2 = queryAutomatedAgent(pkgOpti, 'What colours?', ctx, { isOffline: true });
  assert.equal(r2.intent, 'product_colours');
  assert.ok(r2.answer.includes('Platinum Silver'));
  ctx = r2.updatedContext;

  const r3 = queryAutomatedAgent(pkgOpti, 'And how much?', ctx, { isOffline: true });
  assert.equal(r3.intent, 'product_price');
  assert.ok(r3.answer.includes('UGX 1,680,000'));
  assert.equal(r3.isStaleWarning, true); // offline caution enabled

  const r4 = queryAutomatedAgent(pkgOpti, 'What is its condition and battery health?', ctx, { isOffline: true });
  assert.ok(r4.answer.includes('89%'));

  // 4b. Curated OptiTech Dell XPS Q&As (battery cycles, 65W charger, cosmetic wear)
  const rOptiBat = queryAutomatedAgent(pkgOpti, 'Battery & cycles?', ctx, { isOffline: true });
  assert.equal(rOptiBat.verificationStatus, 'seller_approved');
  assert.ok(rOptiBat.answer.includes('114'));
  const rOptiChg = queryAutomatedAgent(pkgOpti, 'Included charger?', ctx, { isOffline: true });
  assert.equal(rOptiChg.verificationStatus, 'seller_approved');
  assert.ok(rOptiChg.answer.includes('65W'));
  const rOptiWear = queryAutomatedAgent(pkgOpti, 'Any cosmetic wear?', ctx, { isOffline: true });
  assert.equal(rOptiWear.verificationStatus, 'seller_approved');
  assert.ok(rOptiWear.answer.includes('512GB'));

  // 4. Luganda query support
  const rLg1 = queryAutomatedAgent(pkgOpti, 'Musangibwa wa?', ctx, { isOffline: true });
  assert.equal(rLg1.intent, 'business_location');
  assert.ok(rLg1.answer.includes('Kampala Road'));
  assert.equal(rLg1.updatedContext.language, 'lg');

  const rLg2 = queryAutomatedAgent(pkgOpti, 'Samsung Galaxy S24 Ultra egula mmeka?', ctx, { isOffline: true });
  assert.equal(rLg2.intent, 'product_price');
  assert.ok(rLg2.answer.includes('UGX 4,500,000'));

  // 5. Seller-approved custom Q&A priority + unapproved draft blocked
  const rQa = queryAutomatedAgent(pkgOpti, 'Can I swap my old phone?', ctx, { isOffline: true });
  assert.equal(rQa.verificationStatus, 'seller_approved');
  assert.ok(rQa.answer.includes('trade-in'));

  const rDraftBlocked = queryAutomatedAgent(pkgOpti, 'Do you give secret 50 percent discount?', ctx, { isOffline: true });
  assert.ok(!rDraftBlocked.answer.includes('UNAPPROVED DRAFT'));
  assert.equal(rDraftBlocked.matchStage, 'unknown');

  // 6. Price ceiling filter (found + honest empty without hallucination)
  const rUnder5m = queryAutomatedAgent(pkgOpti, 'Samsung phones below UGX 5 million', ctx, { isOffline: true });
  assert.equal(rUnder5m.intent, 'price_filter');
  assert.equal(rUnder5m.matchedProducts.length, 1);
  assert.equal(rUnder5m.matchedProducts[0].productId, 's24-ultra');

  const rUnder1m = queryAutomatedAgent(pkgOpti, 'Samsung phones below UGX 1 million', ctx, { isOffline: true });
  assert.equal(rUnder1m.intent, 'price_filter_none');
  assert.ok(rUnder1m.answer.includes('does not currently have'));

  // 7. Unknown question refusal + missing delivery fee refusal (zero fabrication)
  const rFee = queryAutomatedAgent(pkgOpti, 'How much is delivery fee to Gulu?', ctx, { isOffline: true });
  assert.equal(rFee.matchStage, 'unknown');
  assert.equal(rFee.verificationStatus, 'missing_information');

  // 8. Multi-seller strict isolation check
  const ctxSpeke: ConversationContextState = {
    sessionKey: 'seller-speke-motors::test',
    sellerId: 'seller-speke-motors',
    mentionedAttributes: [],
    recentProductIds: [],
    language: 'en',
    updatedAt: Date.now(),
  };
  const rIsolated = queryAutomatedAgent(pkgSpeke, 'How much is Samsung Galaxy S24 Ultra?', ctxSpeke, { isOffline: true });
  assert.ok(!rIsolated.answer.includes('4,500,000'));
  assert.equal(rIsolated.matchStage, 'unknown');

  // 9. Dynamic price change immediate reflection
  const updatedOpti: SellerKnowledgePackage = {
    ...pkgOpti,
    products: pkgOpti.products.map((p) =>
      p.productId === 'dell-gen10'
        ? { ...p, priceUgx: 1550000, priceFormatted: 'UGX 1,550,000' }
        : p
    ),
  };
  const rUpdatedPrice = queryAutomatedAgent(updatedOpti, 'How much is Laptop Dell XPS?', ctx, { isOffline: false });
  assert.ok(rUpdatedPrice.answer.includes('UGX 1,550,000'));

  // 10. Unanswered queue & 3-day review scheduler check
  await saveUnansweredQuestion({
    id: 'esc-test-1',
    sellerId: 'seller-optitech',
    question: 'Do you deliver to Gulu overnight?',
    language: 'en',
    askedCount: 3,
    createdAt: Date.now(),
    lastAskedAt: Date.now(),
    status: 'pending_sync',
    escalationRequested: true,
  });
  const optiQueue = await getUnansweredForSeller('seller-optitech');
  const spekeQueue = await getUnansweredForSeller('seller-speke-motors');
  assert.equal(optiQueue.length, 1);
  assert.equal(spekeQueue.length, 0);

  const reviewStatus = getThreeDayReviewStatus(
    { ...pkgOpti, lastReviewCompletedAt: Date.now() - THREE_DAYS_MS - 1000 },
    optiQueue
  );
  assert.equal(reviewStatus.isDue, true);
  assert.equal(reviewStatus.unansweredCount, 1);
  assert.equal(reviewStatus.awaitingApprovalCount, 1);
  const prioritized = buildPrioritizedReviewQueue(pkgOpti, optiQueue);
  assert.equal(prioritized[0].type, 'unanswered_question');

  // 11. Starter questions check
  const startersEn = buildStarterQuestions(pkgOpti, 'en', 'dell-gen10');
  const startersLg = buildStarterQuestions(pkgOpti, 'lg', 'dell-gen10');
  assert.ok(startersEn.length >= 3);
  assert.ok(startersLg.some((q) => q.includes('egula mmeka')));

  // 12. Real latency benchmark across 200 deterministic offline queries
  const sampleQueries = [
    'Where are you located?',
    'How much is Laptop Dell XPS?',
    'What colours?',
    'Samsung phones below UGX 5 million',
    'Musangibwa wa?',
    'Samsung Galaxy S24 Ultra egula mmeka?',
    'Can I swap my old phone?',
    'Do you deliver to Gulu?',
  ];
  const latencies: number[] = [];
  for (let i = 0; i < 200; i++) {
    const q = sampleQueries[i % sampleQueries.length];
    const res = queryAutomatedAgent(pkgOpti, q, ctx, { isOffline: true });
    latencies.push(res.latencyMs);
  }
  latencies.sort((a, b) => a - b);
  const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
  const p95 = latencies[Math.floor(latencies.length * 0.95)];
  const max = latencies[latencies.length - 1];

  // 13. Expanded offline conversational & visual skills (small talk, budget/no-money, Luganda switch, catalogue visuals, offline map)
  const rHey = queryAutomatedAgent(pkgOpti, 'Hey', ctx, { isOffline: true });
  assert.equal(rHey.intent, 'greeting');
  const rHowAreYou = queryAutomatedAgent(pkgOpti, 'How are you?', ctx, { isOffline: true });
  assert.equal(rHowAreYou.intent, 'smalltalk_how_are_you');
  const rMorning = queryAutomatedAgent(pkgOpti, 'Good morning', ctx, { isOffline: true });
  assert.equal(rMorning.intent, 'greeting_morning');
  const rNoMoney = queryAutomatedAgent(pkgOpti, "What if I don't have money?", ctx, { isOffline: true });
  assert.equal(rNoMoney.intent, 'budget_no_money_guidance');
  assert.ok(rNoMoney.matchedProducts.length > 0, 'No-money guidance should show affordable product cards');
  const rSwitchLg = queryAutomatedAgent(pkgOpti, 'Speak Luganda', ctx, { isOffline: true });
  assert.equal(rSwitchLg.updatedContext.language, 'lg');
  const rCatalog = queryAutomatedAgent(pkgOpti, 'Show me your catalogue', ctx, { isOffline: true });
  assert.ok(rCatalog.matchedProducts.length >= 2, 'Catalogue query should return visual product cards');
  assert.equal(rCatalog.richCard?.type, 'product_showcase');
  const rMap = queryAutomatedAgent(pkgOpti, 'Show shop map', ctx, { isOffline: true });
  assert.equal(rMap.richCard?.type, 'shop_map');

  // 14. Luganda & Ugandan English ASR repair, accent voice selection, phonetic TTS bridge, & end-to-end spoken Luganda
  assert.equal(repairLugandaAndUgandanTranscript(['only ocha'], 'lg'), 'oli otya');
  assert.equal(repairLugandaAndUgandanTranscript(['regular mecca'], 'lg'), 'egula mmeka');
  assert.equal(repairLugandaAndUgandanTranscript(['sina center'], 'lg'), 'sinna ssente');
  assert.equal(repairLugandaAndUgandanTranscript(['musangi bawa'], 'lg'), 'musangibwa wa');
  assert.equal(repairLugandaAndUgandanTranscript(['daga map'], 'lg'), 'ndaga maapu');
  assert.equal(
    repairLugandaAndUgandanTranscript(['something random', 'musangi bawa'], 'lg'),
    'musangibwa wa',
    'Multi-alternative scorer should pick the Luganda hypothesis even when ranked lower'
  );

  // Accent voice picker prioritizes Bantu sister language (sw) for Luganda & East African English (en-KE) for Ugandan English
  const mockVoices = [
    { name: 'US English', lang: 'en-US', voiceURI: 'us' },
    { name: 'UK Daniel', lang: 'en-GB', voiceURI: 'gb' },
    { name: 'Kenya English', lang: 'en-KE', voiceURI: 'ke' },
    { name: 'Swahili Kenya', lang: 'sw-KE', voiceURI: 'sw' },
  ] as unknown as SpeechSynthesisVoice[];
  const lgVoicePick = pickAccentVoice(mockVoices, 'lg');
  assert.equal(lgVoicePick.voice?.lang, 'sw-KE');
  assert.equal(lgVoicePick.isBantuOrNativeLuganda, true);
  const ugEnVoicePick = pickAccentVoice(mockVoices, 'en');
  assert.equal(ugEnVoicePick.voice?.lang, 'en-KE');
  assert.ok(ugEnVoicePick.profileLabel.includes('East African'));

  // Phonetic speech bridge formats UGX and makes Luganda clear for English TTS without mangling Bantu voices
  const enSpokenLg = prepareSpeechForAccent('Oli otya ssebo! Egula UGX 1,680,000 ku Kampala Road.', 'lg', false);
  assert.ok(enSpokenLg.includes('Oh-lee oh-tyah'));
  assert.ok(enSpokenLg.includes('Shee-leen-gee za Uganda'));
  const nativeSpokenLg = prepareSpeechForAccent('Oli otya ssebo! Egula UGX 1,680,000.', 'lg', true);
  assert.ok(nativeSpokenLg.includes('Oli otya'));
  assert.ok(nativeSpokenLg.includes('silingi za Uganda'));
  const ugEnSpoken = prepareSpeechForAccent('Available at Mabirizi for UGX 1,680,000 via MoMo.', 'en', false);
  assert.ok(ugEnSpoken.includes('Uganda shillings'));
  assert.ok(ugEnSpoken.includes('Mobile Money'));
  assert.ok(ugEnSpoken.includes('Mah-bee-ree-zee'));

  // End-to-end misheard spoken Luganda & Luglish inputs resolve accurately offline
  const rSpokenOliOtya = queryAutomatedAgent(pkgOpti, 'Only ocha', ctx, { isOffline: true });
  assert.equal(rSpokenOliOtya.intent, 'smalltalk_how_are_you');
  assert.equal(rSpokenOliOtya.updatedContext.language, 'lg');

  const rSpokenLoc = queryAutomatedAgent(pkgOpti, 'Musangi bawa', ctx, { isOffline: true });
  assert.equal(rSpokenLoc.intent, 'business_location');
  assert.ok(rSpokenLoc.answer.includes('Kampala Road'));

  const rSpokenNoMoney = queryAutomatedAgent(pkgOpti, 'Sina center', ctx, { isOffline: true });
  assert.equal(rSpokenNoMoney.intent, 'budget_no_money_guidance');
  assert.equal(rSpokenNoMoney.updatedContext.language, 'lg');

  const rSpokenLuglish = queryAutomatedAgent(pkgOpti, 'Ssebo how are you', ctx, { isOffline: true });
  assert.equal(rSpokenLuglish.intent, 'smalltalk_how_are_you');

  // 15. Bantu (sw-KE) Luganda reconstruction + Auto-Luganda detection even when starting in UG-EN mode
  const swBantu1 = decodeSpokenLugandaAndUgandan(['oli otia sebo'], 'lg');
  assert.equal(swBantu1.transcript, 'oli otya ssebo');
  assert.equal(swBantu1.detectedLanguage, 'lg');

  const swBantu2 = decodeSpokenLugandaAndUgandan(['bei ngapi'], 'lg');
  assert.equal(swBantu2.transcript, 'bbeeyi mmeka');
  assert.equal(swBantu2.detectedLanguage, 'lg');

  const swBantu3 = decodeSpokenLugandaAndUgandan(['duka liko wapi'], 'lg');
  assert.equal(swBantu3.transcript, 'edduuka liri wa');
  assert.equal(swBantu3.detectedLanguage, 'lg');

  const swBantu4 = decodeSpokenLugandaAndUgandan(['webare nio'], 'lg');
  assert.equal(swBantu4.transcript, 'webale nnyo');

  const swBantu5 = decodeSpokenLugandaAndUgandan(['batuli eri echa'], 'lg');
  assert.equal(swBantu5.transcript, 'batule eri etya');

  // Even when starting in UG-EN ('en'), spoken Luganda autocorrected by English ASR is auto-detected & repaired!
  const enModeLuganda = decodeSpokenLugandaAndUgandan(['all the altar'], 'en');
  assert.equal(enModeLuganda.transcript, 'oli otya');
  assert.equal(enModeLuganda.detectedLanguage, 'lg');

  const enCtx: ConversationContextState = { ...ctx, language: 'en' };
  const rAutoLg = queryAutomatedAgent(pkgOpti, 'All the altar', enCtx, {
    isOffline: true,
    preferredLanguage: 'en',
  });
  assert.equal(rAutoLg.repairedQuery, 'Oli otya');
  assert.equal(rAutoLg.updatedContext.language, 'lg');
  assert.equal(rAutoLg.intent, 'smalltalk_how_are_you');

  // Protected English stays clean English without false Luganda triggers
  const cleanEn = decodeSpokenLugandaAndUgandan(['How much is the Dell XPS laptop'], 'en');
  assert.equal(cleanEn.detectedLanguage, 'en');
  assert.equal(cleanEn.transcript, 'How much is the Dell XPS laptop');

  // 16. Rule-based CV open-syllable Luganda phoneticizer & expanded STT brand repair
  assert.equal(AUTOMATED_AGENT_URL, '');
  assert.equal(phoneticizeAnyLugandaWord('emitwalo'), 'eh-mee-twah-loh');
  assert.equal(phoneticizeAnyLugandaWord('kakadde'), 'kah-kah-deh');
  assert.equal(phoneticizeAnyLugandaWord('Dell'), 'Dell');
  assert.equal(phoneticizeAnyLugandaWord('OptiTech'), 'OptiTech');

  const micCamon = decodeSpokenLugandaAndUgandan(['mko na techno common 30 pro'], 'lg');
  assert.ok(micCamon.transcript.toLowerCase().includes('tecno camon'), `Expected Tecno Camon repair, got: ${micCamon.transcript}`);
  assert.equal(micCamon.detectedLanguage, 'lg');

  const micSamsung = decodeSpokenLugandaAndUgandan(['some song s24 price'], 'lg');
  assert.ok(micSamsung.transcript.toLowerCase().includes('samsung'), `Expected Samsung repair, got: ${micSamsung.transcript}`);

  const micLuganda = decodeSpokenLugandaAndUgandan(['habari nina buzibu'], 'lg');
  assert.ok(micLuganda.transcript.toLowerCase().includes('oli otya'), `Expected habari -> oli otya repair, got: ${micLuganda.transcript}`);
  assert.equal(micLuganda.detectedLanguage, 'lg');

  assert.equal(fetchCalls, 0, 'Zero network calls must occur during customer conversation');
  assert.ok(p95 < 150, `Expected p95 latency < 150ms, got ${p95}ms`);

  console.log('ALL AUTOMATED AGENT ACCEPTANCE TESTS PASSED');
  console.log(
    JSON.stringify(
      {
        testsPassed: 16,
        networkCallsDuringConversation: fetchCalls,
        benchmarkQueries: latencies.length,
        avgLatencyMs: Number(avg.toFixed(3)),
        p95LatencyMs: Number(p95.toFixed(3)),
        maxLatencyMs: Number(max.toFixed(3)),
        packageSizeBytes: pkgOpti.packageSizeBytes,
      },
      null,
      2
    )
  );
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
