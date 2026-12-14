import type { AgentLanguage } from './agentConfig';
import type {
  AgentProductFact,
  AgentRichCard,
  SellerKnowledgePackage,
} from './types';

export interface ConversationalSkillHit {
  answer: string;
  intent: string;
  confidence: number;
  sourceLabel: string;
  matchedProducts: AgentProductFact[];
  richCard?: AgentRichCard;
  overrideLanguage?: AgentLanguage;
}

export function buildShopMapCard(pkg: SellerKnowledgePackage): AgentRichCard {
  const bp = pkg.businessProfile;
  const isKampalaRoad = bp.physicalLocation.toLowerCase().includes('kampala road');
  return {
    type: 'shop_map',
    businessName: bp.businessName,
    address: isKampalaRoad
      ? 'Mabirizi Complex, Level 2 · Shop L2-14, Kampala Road, Kampala'
      : bp.physicalLocation,
    landmarks: isKampalaRoad
      ? ['Opposite Bank of Uganda', '2 min walk from City Square', 'Near Cham Towers']
      : bp.serviceAreas.slice(0, 3),
    openingHours: bp.openingHours || 'Mon – Sat · 8:30 AM – 8:00 PM',
    contactPhone: bp.contactPhone,
    contactWhatsapp: bp.contactWhatsapp || bp.contactPhone,
    coordinatesLabel: isKampalaRoad ? '0.3136° N, 32.5811° E' : 'Kampala, Uganda',
  };
}

/**
 * Rich, 100% deterministic offline conversational skill engine (English + Luganda).
 * Handles natural greetings, small talk, language switching, budget/no-money situations,
 * recommendations, catalogue visuals, interactive map requests, trust questions, and playful chat
 * without ever fabricating store prices, fake discounts, or unverified delivery fees.
 */
export function matchConversationalSkill(
  pkg: SellerKnowledgePackage,
  queryNorm: string,
  lang: AgentLanguage
): ConversationalSkillHit | null {
  const bp = pkg.businessProfile;
  const agentName = pkg.settings.agentName || `${bp.businessName} AI`;
  const cheapest = [...pkg.products].sort((a, b) => a.priceUgx - b.priceUgx);

  // 1. Explicit Language & Accent Switch Commands (Ugandan English <-> Luganda)
  if (
    /\b(speak luganda|talk in luganda|use luganda|switch to luganda|do you speak luganda|can you speak luganda|luganda accent|yogera oluganda|oyogera oluganda|twogere oluganda|oluganda)\b/i.test(
      queryNorm
    )
  ) {
    return {
      answer: `Yee ssebo! Njogera Oluganda bulungi nnyo, era nkola offline. Nze ${agentName} owa ${bp.businessName}. Mbuuza kyonna ku bbeeyi, ebikwata ku byuma byaffe, obulamu bwa batule, oba maapu y'edduuka lyaffe ku ${bp.physicalLocation}!`,
      intent: 'switch_language_lg',
      confidence: 0.99,
      sourceLabel: 'Luganda Offline Voice Mode',
      matchedProducts: [],
      overrideLanguage: 'lg',
    };
  }

  if (
    /\b(speak english|talk in english|use english|switch to english|ugandan english|english accent|yogera olungereza|olungereza)\b/i.test(
      queryNorm
    )
  ) {
    return {
      answer: `Sure! Switched to Ugandan English. I'm ${agentName} for ${bp.businessName}, ready offline to show you visual product cards, specs, pricing, or our Kampala Road shop map.`,
      intent: 'switch_language_en',
      confidence: 0.99,
      sourceLabel: 'Ugandan English Offline Mode',
      matchedProducts: [],
      overrideLanguage: 'en',
    };
  }

  // Strip optional Ugandan conversational openers ("ssebo", "nyabo", "bambi", "naye") for clean greeting matching
  const greetingNorm = queryNorm.replace(/^(ssebo|nyabo|bambi|naye|boss|my friend)\s+/i, '').trim();

  // 2. Time-of-day & Casual Greetings + "How are you?"
  if (
    /^(good morning|morning|wasuze otya|wasuze otya nnyo)\b/i.test(greetingNorm) &&
    greetingNorm.split(' ').length <= 5
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Bulungi nnyo, wasuze otya! Tukwanirizza ku ${bp.businessName}. Oyagala tulabe ku byuma byaffe mu catalogue, obbeeyi, oba maapu y'edduuka lyaffe?`
          : `Good morning! Welcome to ${bp.businessName}. Hope your day is starting well — want to browse our visual catalogue, check a device's specs, or pull up our Kampala Road shop map?`,
      intent: 'greeting_morning',
      confidence: 0.99,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  if (
    /^(good afternoon|afternoon|osiibye otya)\b/i.test(greetingNorm) &&
    greetingNorm.split(' ').length <= 5
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Osiibye otya! Nze ${agentName}. Kiki kye nkuyambe okukebera leero mu ${bp.businessName}?`
          : `Good afternoon! Welcome to ${bp.businessName}. Ask me about any laptop or phone, say "show catalogue" for visual cards, or ask for our shop map.`,
      intent: 'greeting_afternoon',
      confidence: 0.99,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  if (
    /^(good evening|evening)\b/i.test(greetingNorm) &&
    greetingNorm.split(' ').length <= 4
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Akawungeezi akalungi! Tukwanirizza ku ${bp.businessName}. Mbuuza kyonna ku bintu byaffe oba ssaawa z'okuggulawo.`
          : `Good evening! Welcome to ${bp.businessName}. Even after hours, I'm here offline to help you inspect specs, compare prices, and plan your Kampala Road visit.`,
      intent: 'greeting_evening',
      confidence: 0.99,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  if (
    /^(how are you|how are u|how r u|how are you doing|how is your day|hows your day|how is work|how is kampala|how is it going|how you doing|u good|you good|whats up|what is up|sup|oli otya|muli mutya|gyebale|gyebale ko|gyendi|ndi bulungi|ndi bulungi nnyo|bulungi|bulungi nnyo)\b/i.test(
      greetingNorm
    ) &&
    greetingNorm.split(' ').length <= 7
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Ndi bulungi nnyo, webale kubuuza! Ndi mwetegefu okukuyamba mu ${bp.businessName}. Oyagala kulaba byuma byaffe, okumanya bbeeyi, oba maapu y'edduuka lyaffe?`
          : `I'm doing very well, thank you for asking! Everything is moving smoothly here offline at ${bp.businessName}. Would you like to view our visual catalogue, check prices, or open our shop map?`,
      intent: 'smalltalk_how_are_you',
      confidence: 0.98,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  if (
    /^(hi|hello|hey|yo|hiya|heya|hi there|hello there|hey there|hey optitech|hello optitech|hey ai|hello ai|greetings|salam|mambo|habari|ssebo|nyabo)\b/i.test(
      greetingNorm
    ) &&
    greetingNorm.split(' ').length <= 4
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Oli otya! Tukwanirizza ku ${bp.businessName}. Nsobola okukulaga catalogue yaffe, okuddamu ku bbeeyi ne battery health, oba okukulaga maapu y'edduuka lyaffe ku ${bp.physicalLocation}.`
          : `Hey, you're most welcome to ${bp.businessName}! Ask me anything about our verified devices, say "show catalogue" for visual cards, or ask for our Kampala Road map — I work completely offline.`,
      intent: 'greeting',
      confidence: 0.99,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  // 3. Gratitude, Polite Closing & Acknowledgements
  if (
    /^(thanks|thank you|thank u|thx|tysm|appreciate it|much appreciated|webale|webale nnyo|asante|asante sana)\b/i.test(
      queryNorm
    ) &&
    queryNorm.split(' ').length <= 6
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Tewali buzibu, kye kitusanyusa! Bw'oba olina ekibuuzo ekirala ku bintu byaffe oba okutuuka ku dduuka, yogera bugere.`
          : `You're very welcome! Anytime you want to compare another device, check specs, or view directions to ${bp.businessName}, just ask.`,
      intent: 'smalltalk_thanks',
      confidence: 0.98,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  if (
    /^(bye|goodbye|see you|see ya|later|good night|goodnight|weraba|siibulako)\b/i.test(
      queryNorm
    ) &&
    queryNorm.split(' ').length <= 5
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Weraba! Tukusuubira ku ${bp.businessName} ku ${bp.physicalLocation}. Ssaawa yonna bw'odda, ndi wano offline.`
          : `Goodbye! Hope to see you at ${bp.businessName} (${bp.physicalLocation}). I'll be right here offline whenever you come back.`,
      intent: 'smalltalk_bye',
      confidence: 0.98,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  if (
    /^(ok|okay|alright|cool|nice|great|awesome|perfect|got it|understood|sawa|kirungi|kale|yee|nedda)$/.test(
      queryNorm
    )
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Kirungi! Oyagala tulabe ebintu ebirala mu catalogue, oba tukubirize maapu y'edduuka?`
          : `Awesome! Would you like to browse our visual catalogue, compare prices, or pull up the store map?`,
      intent: 'smalltalk_ack',
      confidence: 0.95,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  // 4. Identity & Skills ("Who are you?", "What can you do?")
  if (
    /\b(who are you|what is your name|whats your name|what can you do|how can you help|help me|are you a robot|are you human|are you real|are you offline|oli ani|erinnya lyo|osobola kukola ki|okola ki|nnyamba)\b/i.test(
      queryNorm
    )
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Nze ${agentName}, omuyambi wa ${bp.businessName} akola offline nga tewetaaga yintaneeti. Nsobola okukulaga kaadi z'ebintu mu catalogue, okunnyonnyola obulamu bwa batule ne specs, okukulaga maapu y'edduuka lyaffe ku ${bp.physicalLocation}, n'okwogera naawe mu Luganda oba Olungereza!`
          : `I'm ${agentName}, ${bp.businessName}'s dedicated offline showroom specialist. Right here without internet, I can show visual product cards from our catalogue, explain 3D inspection reports and battery health, guide you on a tight budget or trade-in, speak Luganda or English, and display our interactive Kampala Road shop map.`,
      intent: 'agent_identity',
      confidence: 0.96,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  // 5. No Money / Broke / Tight Budget / Pay Later / Installments Skill
  if (
    /\b(dont have money|do not have money|no money|have no money|without money|im broke|i am broke|broke|no cash|low budget|small budget|tight budget|too expensive|cant afford|cannot afford|not enough money|short on cash|pay later|pay in parts|installment|installments|layaway|sinna ssente|sirina sente|sirina ssente|ssente ntono|sente ntono|kiseera nnyo|okusasula mpola)\b/i.test(
      queryNorm
    )
  ) {
    const affordable = cheapest.slice(0, 3);
    const lowestLine =
      affordable.length > 0
        ? lang === 'lg'
          ? ` Ebisinga okubeera ku bbeeyi entono kati bye bino wansi (${affordable.map((p) => `${p.name} ku ${p.priceFormatted}`).join(', ')}).`
          : ` Here are our most affordable verified options right now (${affordable.map((p) => `${p.name} at ${p.priceFormatted}`).join(', ')}).`
        : '';

    return {
      answer:
        lang === 'lg'
          ? `Tewali buzibu, kituuka ku buli muntu! Bw'oba tonnafuna ssente zonna kati, olina amagezi asatu: ekisooka osobola okuleeta ekyuma kyo ekikadde ku ${bp.physicalLocation} tukikubire trade-in okukendeeza bbeeyi; ekyokubiri osobola okutandika n'ebintu ebya bbeeyi entono; oba okuba ${bp.contactPhone} obuuze ku kukwatirako unit. Tetuwaako bbanja litali kukakasiddwa.${lowestLine}`
          : `Totally understandable — no pressure at all! If you don't have the full amount right now, you have three smart options: first, bring an older phone or laptop to ${bp.physicalLocation} for an in-store trade-in evaluation to lower the balance; second, check our lower-priced verified units below; or call ${bp.contactPhone} to ask the seller directly about reserving a unit. (I don't quote unverified loan or installment plans.)${lowestLine}`,
      intent: 'budget_no_money_guidance',
      confidence: 0.95,
      sourceLabel: 'Smart Buyer Guidance (Offline)',
      matchedProducts: affordable,
      richCard:
        affordable.length > 0
          ? {
              type: 'product_showcase',
              title: lang === 'lg' ? 'Ebyuma ebya bbeeyi entono' : 'Most Affordable Verified Picks',
              subtitle:
                lang === 'lg'
                  ? 'Trade-in ekendeeza bbeeyi mu dduuka'
                  : 'Trade-in accepted in-store to reduce your balance',
            }
          : undefined,
    };
  }

  // 6. Interactive Shop Map & Directions Skill
  if (
    /\b(show map|show me the map|open map|view map|shop map|store map|map|directions|how do i get|how to get there|how to reach|navigate|route|ndaga maapu|maapu|ntuuka ntya|ekkubo|where are you located|where is your shop|where is the shop|your location|musangibwa wa|edduuka liri wa)\b/i.test(
      queryNorm
    ) &&
    !/\b(gulu|jinja|mbarara|mbale|deliver|delivery|shipping)\b/i.test(queryNorm)
  ) {
    const mapCard = buildShopMapCard(pkg);
    return {
      answer:
        lang === 'lg'
          ? `Laba maapu y'edduuka lyaffe wano wansi! ${bp.businessName} esangibwa ku ${bp.physicalLocation} (${bp.openingHours || 'Mmande – Lwomukaaga, 8:30 AM – 8:00 PM'}). Osobola okutukubira ku ${bp.contactPhone} ng'ojja.`
          : `Here is our offline store map! ${bp.businessName} is located at ${bp.physicalLocation} (${bp.openingHours || 'Mon – Sat, 8:30 AM – 8:00 PM'}). Call ${bp.contactPhone} anytime before visiting.`,
      intent: 'business_location',
      confidence: 0.98,
      sourceLabel: 'Offline Interactive Map',
      matchedProducts: [],
      richCard: mapCard,
    };
  }

  // 7. Visual Catalogue Showcase Skill ("Show catalogue", "Show laptops", "Show phones", "What do you sell?")
  if (
    /\b(show catalogue|show catalog|show me the catalogue|show me your catalogue|show products|show me products|show items|show laptops|show me laptops|show phones|show me phones|what do you sell|what products|browse catalogue|browse catalog|list products|ndaga ebintu|ndaga catalogue|ndaga amasimu|ndaga kompyuta|mutunda ki|mulina ki|njagala kugula)\b/i.test(
      queryNorm
    ) &&
    !/\b(dell|xps|samsung|s24|iphone|macbook)\b/i.test(queryNorm)
  ) {
    const wantsLaptops = /\b(laptop|laptops|computer|kompyuta|dell|macbook)\b/i.test(queryNorm);
    const wantsPhones = /\b(phone|phones|smartphone|amasimu|iphone|samsung)\b/i.test(queryNorm);

    let items = pkg.products;
    let title = lang === 'lg' ? `Catalogue ya ${bp.businessName}` : `${bp.businessName} Visual Catalogue`;

    if (wantsLaptops && !wantsPhones) {
      items = pkg.products.filter((p) => /laptop|dell|macbook/i.test(`${p.category} ${p.name}`));
      title = lang === 'lg' ? 'Laptops eziriwo kati' : 'Verified Laptops in Stock';
    } else if (wantsPhones && !wantsLaptops) {
      items = pkg.products.filter((p) => /phone|iphone|samsung|galaxy/i.test(`${p.category} ${p.name}`));
      title = lang === 'lg' ? 'Amasimu agaliwo kati' : 'Verified Smartphones in Stock';
    }

    const shown = (items.length > 0 ? items : pkg.products).slice(0, 4);
    const names = shown.map((p) => `${p.name} (${p.priceFormatted})`).join(', ');

    return {
      answer:
        lang === 'lg'
          ? `Laba kaadi z'ebintu byaffe ${shown.length} ebirondeddwa wano wansi: ${names}. Koona ku kintu kyonna okukikebera oba ombuuze ebisingawo.`
          : `Here are ${shown.length} verified items from ${bp.businessName}: ${names}. Tap any card below to inspect it or ask me about its battery health and specs.`,
      intent: 'catalog_browse',
      confidence: 0.97,
      sourceLabel: 'Visual Offline Catalogue',
      matchedProducts: shown,
      richCard: {
        type: 'product_showcase',
        title,
        subtitle:
          lang === 'lg'
            ? `${pkg.products.length} ebintu bikakasiddwa offline`
            : `${pkg.products.length} verified items cached offline`,
      },
    };
  }

  // 8. Smart Advisor / Best Recommendation / Cheapest / Student / Work / Coding
  if (
    /\b(recommend|suggest|which one is best|best laptop|best phone|cheapest|lowest price|most affordable|most expensive|for students|for school|for university|for coding|for programming|for office|for work|for video|compare|ekisinga obulungi|ekisinga bbeeyi entono)\b/i.test(
      queryNorm
    ) &&
    !/\b(discount|secret|gulu)\b/i.test(queryNorm)
  ) {
    const wantsCheap = /\b(cheapest|lowest price|most affordable|ekisinga bbeeyi entono)\b/i.test(
      queryNorm
    );
    const wantsLaptop = /\b(laptop|coding|programming|office|work|student|school|university|video)\b/i.test(
      queryNorm
    );
    const wantsPhone = /\b(phone|camera|selfie|call|smartphone)\b/i.test(queryNorm);

    let picks = [...pkg.products];
    if (wantsLaptop && !wantsPhone) {
      const laps = picks.filter((p) => /laptop|dell|macbook/i.test(`${p.category} ${p.name}`));
      if (laps.length > 0) picks = laps;
    } else if (wantsPhone && !wantsLaptop) {
      const phs = picks.filter((p) => /phone|iphone|samsung|galaxy/i.test(`${p.category} ${p.name}`));
      if (phs.length > 0) picks = phs;
    }

    picks.sort((a, b) => (wantsCheap ? a.priceUgx - b.priceUgx : b.priceUgx - a.priceUgx));
    const topPicks = picks.slice(0, 3);
    const lead = topPicks[0];

    if (lead) {
      return {
        answer:
          lang === 'lg'
            ? wantsCheap
              ? `Ekisinga okubeera ku bbeeyi entono kati ye ${lead.name} ku ${lead.priceFormatted} (${lead.condition}). Laba kaadi wano wansi okugeraageranya.`
              : `Ku bwetaavu bwo, nkusembera ${lead.name} (${lead.priceFormatted} — ${lead.specs.slice(0, 2).join(', ')}). Laba kaadi z'ebintu ebirondeddwa wano wansi.`
            : wantsCheap
            ? `Our most affordable verified pick right now is the ${lead.name} at ${lead.priceFormatted} (${lead.condition}). Check the visual cards below to compare.`
            : `For that use case, I strongly recommend the ${lead.name} at ${lead.priceFormatted} (${lead.specs.slice(0, 2).join(' · ')}). Browse the visual cards below to inspect or compare!`,
        intent: 'smart_recommendation',
        confidence: 0.92,
        sourceLabel: 'Offline Product Advisor',
        matchedProducts: topPicks,
        richCard: {
          type: 'product_showcase',
          title: wantsCheap
            ? lang === 'lg'
              ? 'Ebisinga bbeeyi entono'
              : 'Lowest-Priced Verified Picks'
            : lang === 'lg'
            ? 'Ebikusemberebwa'
            : 'Recommended For You',
          subtitle: 'Grounded in verified store specs',
        },
      };
    }
  }

  // 9. Trust / Originality / Fake / Scam Reassurance
  if (
    /\b(is it original|are they original|is it genuine|is it fake|not fake|are you legit|can i trust|scam|authentic|real or fake|kya mazima|kituufu|bicupuli)\b/i.test(
      queryNorm
    )
  ) {
    return {
      answer:
        lang === 'lg'
          ? `Yee, byonna bituufu era bikakasiddwa! ${bp.businessName} erina dduuka erya ddala ku ${bp.physicalLocation} gy'osobola okukebera ekyuma mu maaso nga tonnasasula, era buli unit mu 3D showroom tulaga obulamu bwa batule n'embeera yakyo mu mazima.${bp.warrantyPolicy ? ` Era eriko ${bp.warrantyPolicy}.` : ''}`
          : `Yes — every device is 100% genuine and inspected. ${bp.businessName} is a verified physical store at ${bp.physicalLocation} where you can test any unit in person before paying, and our 3D Showroom transparently discloses battery health and cosmetic condition.${bp.warrantyPolicy ? ` Backed by ${bp.warrantyPolicy}.` : ''}`,
      intent: 'trust_authenticity',
      confidence: 0.95,
      sourceLabel: 'Verified Store Guarantee',
      matchedProducts: [],
    };
  }

  // 10. Playful / Light Random Chat (Joke, Sleep, Smart, Love)
  if (/\b(tell me a joke|make me laugh|say something funny|joke)\b/i.test(queryNorm)) {
    return {
      answer:
        lang === 'lg'
          ? `Hahaha! Lwaki laptop teyeesiga charger etali ntuufu? Kubanga buli lw'egireeta, batule egamba nti "nze siri mu mizannyo"! Naye ewa ${bp.businessName} tuwaako charger entuufu — oyagala kulaba ebyuma byaffe?`
          : `Haha, sure! Why did the laptop stay calm during a blackout in Kampala? Because it had 89% battery health and an offline AI assistant! Ready to inspect our catalogue or check our shop map?`,
      intent: 'smalltalk_joke',
      confidence: 0.94,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  if (/\b(do you sleep|are you tired|are you hungry|you are smart|youre smart|i love you|cool ai)\b/i.test(queryNorm)) {
    return {
      answer:
        lang === 'lg'
          ? `Haha webale nnyo! Nze sisula era sisaba data ya yintaneeti — ndi mwetegefu essaawa 24 okukuyamba ku ${bp.businessName}.`
          : `Haha, thank you! I never sleep and I don't even need Wi-Fi — I'm right here 24/7 offline whenever you want to inspect devices at ${bp.businessName}.`,
      intent: 'smalltalk_playful',
      confidence: 0.93,
      sourceLabel: 'Offline Concierge',
      matchedProducts: [],
    };
  }

  return null;
}
