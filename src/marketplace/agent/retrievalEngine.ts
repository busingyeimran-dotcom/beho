import type { AgentLanguage } from './agentConfig';
import type {
  AgentProductFact,
  ConversationContextState,
  KnowledgeIntentRecord,
  MatchResult,
  SellerCustomQA,
  SellerKnowledgePackage,
} from './types';
import { buildShopMapCard, matchConversationalSkill } from './conversationalSkills';
import {
  decodeSpokenLugandaAndUgandan,
  formatSpokenTranscriptForDisplay,
} from './lugandaSpeechPipeline';

const STALE_THRESHOLD_MS = 24 * 60 * 60 * 1000;

// ============================================================================
// BILINGUAL (ENGLISH + LUGANDA) NORMALIZATION & SYNONYM DICTIONARY
// ============================================================================

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'am', 'be', 'do', 'does', 'did', 'you', 'your',
  'i', 'me', 'my', 'we', 'us', 'it', 'its', 'this', 'that', 'these', 'those',
  'of', 'in', 'on', 'at', 'to', 'for', 'with', 'about', 'from', 'by', 'and',
  'or', 'can', 'could', 'would', 'please', 'tell', 'know', 'want', 'need',
  'have', 'has', 'had', 'there', 'any', 'some', 'what', 'which', 'how', 'much',
  'many', 'ku', 'mu', 'ne', 'oba', 'nga', 'nti', 'kye', 'ekyo', 'bino', 'kino',
]);

// Canonical intent keyword maps (English + Luganda)
const INTENT_KEYWORDS: Record<string, string[]> = {
  price: [
    'price', 'cost', 'how much', 'amount', 'ugx', 'shillings', 'cash', 'fee', 'rate',
    'bbeeyi', 'egula', 'mmeka', 'sente', 'ssente', 'gula', 'ekiwa', 'ekigula',
  ],
  availability: [
    'available', 'in stock', 'stock', 'still have', 'got', 'left', 'ready',
    'weri', 'kiriwo', 'eriyo', 'biriwo', 'ekyaliwo', 'gyeri',
  ],
  colours: [
    'color', 'colour', 'colors', 'colours', 'finish', 'shade', 'langi', 'erangi',
  ],
  specs: [
    'spec', 'specs', 'specification', 'specifications', 'details', 'features',
    'ram', 'storage', 'memory', 'gb', 'tb', 'ssd', 'processor', 'cpu', 'chip',
    'camera', 'display', 'screen', 'battery', 'engine', 'mileage', 'beds', 'bedrooms',
    'ebikwata', 'enzimba', 'amaanyi', 'batule', 'kamera',
  ],
  condition: [
    'condition', 'new', 'used', 'refurbished', 'grade', 'fault', 'faults', 'scratch',
    'scratches', 'health', 'battery health', 'original', 'sealed', 'charger',
    'mpya', 'ekikadde', 'ekizibu', 'obulamu', 'chaja',
  ],
  warranty: [
    'warranty', 'guarantee', 'repair', 'cover', 'coverage',
  ],
  location: [
    'location', 'located', 'where', 'address', 'shop', 'store', 'branch', 'kampala',
    'musangibwa', 'edduuka', 'wa', 'muli wa', 'liri wa',
  ],
  delivery: [
    'delivery fee', 'delivery cost', 'shipping fee', 'shipping cost', 'deliver to',
    'deliver', 'delivery', 'shipping', 'courier', 'transport', 'send', 'upcountry',
    'mutuusa', 'okuleeta', 'ntuusa', 'leeta', 'ebisale byokutuusa',
  ],
  hours: [
    'hours', 'open', 'opening', 'close', 'closing', 'time', 'schedule', 'sunday', 'saturday',
    'ssaawa', 'muggulawo', 'muggalawo', 'ddi',
  ],
  payment: [
    'pay', 'payment', 'momo', 'mobile money', 'airtel', 'mtn', 'cash', 'installment',
    'deposit', 'nsasula', 'okusasula', 'mukkiriza',
  ],
  contact: [
    'contact', 'phone', 'call', 'whatsapp', 'number', 'email', 'reach',
    'essimu', 'ennamba', 'nkube',
  ],
  returns: [
    'return', 'refund', 'exchange', 'replace', 'money back', 'okuzzaayo',
  ],
  catalog: [
    'sell', 'products', 'items', 'catalogue', 'catalog', 'list', 'everything', 'options',
    'mutunda', 'ebintu', 'ndaga', 'mulina ki',
  ],
  discount: [
    'discount', 'negotiable', 'last price', 'reduce', 'cheaper', 'offer', 'deal',
    'okukendeeza', 'kendeza', 'okuseera',
  ],
};

const LUGANDA_MARKERS = [
  'mmeka', 'egula', 'bbeeyi', 'musangibwa', 'edduuka', 'mutuusa', 'nsasula', 'ntya',
  'essimu', 'yessimu', 'ennamba', 'muggulawo', 'mutunda', 'ebintu', 'ndaga', 'kiriwo',
  'weri', 'eriyo', 'biriwo', 'langi', 'erangi', 'mpya', 'ekikadde', 'okukendeeza',
  'okuzzaayo', 'mukkiriza', 'okuwanyisa', 'mulina', 'muli', 'wa', 'ssaawa', 'yee', 'nedda',
  'webale', 'nnyo', 'oli otya', 'wasuze otya', 'osiibye otya', 'muli mutya', 'gyebale',
  'njagala', 'kugula', 'mbuulira', 'ebikwata', 'nsobola', 'oluganda', 'luganda',
  'ssente', 'sente', 'sinna', 'sirina', 'batule', 'chaja', 'ejja', 'erimu', 'maapu',
  'weraba', 'bulungi', 'gyendi', 'kirungi', 'sawa', 'kale', 'ssebo', 'nyabo', 'bambi',
  'amasimu', 'kompyuta', 'kya mazima', 'kituufu', 'nnyamba', 'oli ani',
];

export function detectQueryLanguage(
  query: string,
  fallback: AgentLanguage = 'en'
): AgentLanguage {
  const lower = query.toLowerCase();
  const tokens = tokenize(lower);
  let lgHits = 0;
  for (const marker of LUGANDA_MARKERS) {
    if (marker.includes(' ')) {
      if (lower.includes(marker)) lgHits += 2;
    } else if (tokens.includes(marker)) {
      lgHits += 1;
    }
  }
  if (lgHits >= 1) return 'lg';
  return fallback;
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(' ')
    .filter((w) => w.length >= 2);
}

export function meaningfulTokens(text: string): string[] {
  return tokenize(text).filter((t) => !STOP_WORDS.has(t));
}

function jaccardOverlap(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function tokenCoverage(queryTokens: string[], targetTokens: string[]): number {
  if (queryTokens.length === 0 || targetTokens.length === 0) return 0;
  const targetSet = new Set(targetTokens);
  let hits = 0;
  for (const qt of queryTokens) {
    if (targetSet.has(qt)) {
      hits += 1;
    } else {
      // Partial prefix match for words >= 4 chars (e.g. "colour" / "colours", "deliver" / "delivery")
      for (const tt of targetSet) {
        if (qt.length >= 4 && tt.length >= 4 && (tt.startsWith(qt.slice(0, 4)) || qt.startsWith(tt.slice(0, 4)))) {
          hits += 0.75;
          break;
        }
      }
    }
  }
  return hits / queryTokens.length;
}

function detectRequestedAttributeIntent(queryNorm: string): string | null {
  // Explicit compound phrase priority before single-token scoring
  if (/(delivery fee|delivery cost|shipping fee|shipping cost|deliver to|ebisale byokutuusa)/i.test(queryNorm)) {
    return 'delivery';
  }
  if (/(return policy|refund policy|money back|exchange policy)/i.test(queryNorm)) {
    return 'returns';
  }

  let bestIntent: string | null = null;
  let bestScore = 0;

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (kw.includes(' ')) {
        if (queryNorm.includes(kw)) score += 2.2;
      } else {
        const re = new RegExp(`\\b${kw}\\b`, 'i');
        if (re.test(queryNorm)) score += 1.2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  return bestScore > 0 ? bestIntent : null;
}

/**
 * Extracts a numeric price ceiling from queries like:
 * - "Samsung phones below UGX 1 million"
 * - "laptops under 2m"
 * - "phones less than 2,500,000"
 */
function parsePriceCeilingUgx(query: string): number | null {
  const lower = query.toLowerCase();
  const hasCeilingCue =
    /(below|under|less than|max|maximum|within|budget|cheap|cheaper than|wansi wa|obutasukka)/i.test(
      lower
    );
  if (!hasCeilingCue) return null;

  // Match "1.5 million", "2 million", "2m", "500k", "1,500,000"
  const mMatch = lower.match(/(\d+(?:\.\d+)?)\s*(million|mil|m)\b/);
  if (mMatch) {
    return Math.round(parseFloat(mMatch[1]) * 1_000_000);
  }
  const kMatch = lower.match(/(\d+(?:\.\d+)?)\s*(k|thousand)\b/);
  if (kMatch) {
    return Math.round(parseFloat(kMatch[1]) * 1_000);
  }
  const numMatch = lower.match(/(\d{1,3}(?:,\d{3})+|\d{5,10})/);
  if (numMatch) {
    return parseInt(numMatch[1].replace(/,/g, ''), 10);
  }
  return null;
}

interface ScoredProduct {
  product: AgentProductFact;
  score: number;
  matchedTerms: string[];
}

function scoreProductsForQuery(
  products: AgentProductFact[],
  queryNorm: string,
  qTokens: string[]
): ScoredProduct[] {
  const results: ScoredProduct[] = [];

  for (const prod of products) {
    const nameNorm = normalizeText(prod.name);
    const brandNorm = normalizeText(prod.brand);
    const catNorm = normalizeText(prod.category);
    const specNorm = normalizeText(`${prod.specs.join(' ')} ${prod.variants.join(' ')} ${prod.colours.join(' ')}`);

    let score = 0;
    const matchedTerms: string[] = [];

    // Direct name substring match (very high confidence)
    if (queryNorm.includes(nameNorm) && nameNorm.length >= 4) {
      score += 1.0;
      matchedTerms.push(prod.name);
    }

    const nameTokens = meaningfulTokens(nameNorm);
    const brandTokens = meaningfulTokens(brandNorm);
    const catTokens = meaningfulTokens(catNorm);
    const specTokens = meaningfulTokens(specNorm);

    let nameHits = 0;
    for (const qt of qTokens) {
      if (nameTokens.includes(qt)) {
        nameHits += 1;
        matchedTerms.push(qt);
      } else if (brandTokens.includes(qt)) {
        score += 0.28;
        matchedTerms.push(qt);
      } else if (
        catTokens.some((ct) => ct === qt || (qt.length >= 4 && ct.startsWith(qt.slice(0, 4)))) ||
        (qt === 'phone' && catNorm.includes('phone')) ||
        (qt === 'phones' && catNorm.includes('phone')) ||
        (qt === 'laptop' && catNorm.includes('laptop')) ||
        (qt === 'laptops' && catNorm.includes('laptop')) ||
        (qt === 'car' && (catNorm.includes('car') || catNorm.includes('auto') || catNorm.includes('suv'))) ||
        (qt === 'cars' && (catNorm.includes('car') || catNorm.includes('auto') || catNorm.includes('suv'))) ||
        (qt === 'house' && (catNorm.includes('house') || catNorm.includes('villa')))
      ) {
        score += 0.22;
        matchedTerms.push(qt);
      } else if (specTokens.includes(qt)) {
        score += 0.14;
        matchedTerms.push(qt);
      }
    }

    if (nameTokens.length > 0 && nameHits > 0) {
      score += (nameHits / nameTokens.length) * 0.72 + Math.min(nameHits, 3) * 0.12;
    }

    if (score >= 0.22) {
      results.push({ product: prod, score: Math.min(score, 1.25), matchedTerms });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

function isFollowUpQuery(queryNorm: string, qTokens: string[]): boolean {
  // Never hijack store-policy, delivery, or unrelated location questions into active-product follow-ups
  if (
    /(deliver|delivery|shipping|courier|location|address|hours|open|close|payment|momo|return|refund|discount|upcountry|gulu|jinja|mbarara|mbale)/i.test(
      queryNorm
    )
  ) {
    return false;
  }
  if (
    /^(and |what about |how about |does it |is it |what is its |its |it |and how much|how much|what colours|what colors|available|warranty|specs|battery|condition|charger|faults|egula mmeka|erangi ki|kiriwo|langi ki)/i.test(
      queryNorm
    )
  ) {
    return true;
  }
  return qTokens.length <= 3;
}

function formatStaleNotice(
  pkg: SellerKnowledgePackage,
  lang: AgentLanguage,
  isOffline: boolean
): { suffix: string; isStale: boolean } {
  const ageMs = Date.now() - pkg.lastSyncedAt;
  const isStale = isOffline || ageMs > STALE_THRESHOLD_MS;
  if (!isStale) return { suffix: '', isStale: false };

  const syncTime = new Date(pkg.lastSyncedAt).toLocaleString('en-UG', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  if (lang === 'lg') {
    return {
      isStale: true,
      suffix: ` (Bino byasembayo okutereezebwa nga ${syncTime}; kikakase n'omutunzi bwe muba mugula.)`,
    };
  }
  return {
    isStale: true,
    suffix: ` (Last synced ${syncTime} — please confirm live stock/pricing with the seller when reconnected.)`,
  };
}

function buildProductAnswer(
  product: AgentProductFact,
  attrIntent: string | null,
  lang: AgentLanguage,
  pkg: SellerKnowledgePackage,
  isOffline: boolean
): { text: string; intent: string; isStale: boolean; sourceLabel: string } {
  const sourceLabel =
    product.source === 'combined'
      ? 'Verified Catalogue & 3D Showroom'
      : product.source === 'showroom_card'
      ? 'Verified 3D Showroom Card'
      : 'Verified Marketplace Catalogue';

  const stale = formatStaleNotice(pkg, lang, isOffline);

  if (attrIntent === 'price') {
    const base =
      lang === 'lg'
        ? `${product.name} egula ${product.priceFormatted} (${product.condition}). Embeera ya stock: ${product.availability}.`
        : `${product.name} is priced at ${product.priceFormatted} (${product.condition}). Current status: ${product.availability}.`;
    return { text: `${base}${stale.suffix}`, intent: 'product_price', isStale: stale.isStale, sourceLabel };
  }

  if (attrIntent === 'availability') {
    const stockNote =
      product.stockQuantity !== undefined ? ` (${product.stockQuantity} unit(s) listed)` : '';
    const base =
      lang === 'lg'
        ? `${product.name}: ${product.availability}${stockNote}. Ebbeeyi eri ${product.priceFormatted}.`
        : `${product.name} is currently listed as: ${product.availability}${stockNote}, at ${product.priceFormatted}.`;
    return { text: `${base}${stale.suffix}`, intent: 'product_availability', isStale: stale.isStale, sourceLabel };
  }

  if (attrIntent === 'colours') {
    if (product.colours.length > 0) {
      const base =
        lang === 'lg'
          ? `Langi ekakasiddwa eya ${product.name} ye: ${product.colours.join(', ')}.`
          : `Verified finish/colour listed for ${product.name}: ${product.colours.join(', ')}.`;
      return { text: base, intent: 'product_colours', isStale: false, sourceLabel };
    }
    const base =
      lang === 'lg'
        ? `Langi endala eza ${product.name} tezinnawandiikibwamu. Osobola okubuuza omutunzi butereevu.`
        : `Specific colour variants for ${product.name} are not listed in the merchant catalogue yet. Please confirm colour availability with the seller.`;
    return { text: base, intent: 'product_colours_missing', isStale: false, sourceLabel };
  }

  if (attrIntent === 'condition') {
    const sr = product.showroomDetails;
    const parts: string[] = [`Condition: ${product.condition}`];
    if (sr?.refurbishedStatus) parts.push(`Status: ${sr.refurbishedStatus}`);
    if (sr?.healthPercent !== undefined) parts.push(`Battery/System Health: ${sr.healthPercent}%`);
    if (sr?.includedCharger) parts.push(`Included Charger: ${sr.includedCharger}`);
    if (sr?.faultNotes && sr.faultNotes.length > 0) {
      parts.push(`Disclosed inspection notes: ${sr.faultNotes.join('; ')}`);
    } else if (sr?.has3DShowroom) {
      parts.push('No cosmetic faults listed in the 3D inspection card.');
    }

    const text =
      lang === 'lg'
        ? `Embeera ya ${product.name}: ${parts.join('. ')}.`
        : `Verified condition & inspection details for ${product.name}: ${parts.join('. ')}.`;
    return { text, intent: 'product_condition', isStale: false, sourceLabel };
  }

  if (attrIntent === 'warranty') {
    if (product.warranty || pkg.businessProfile.warrantyPolicy) {
      const w = product.warranty || pkg.businessProfile.warrantyPolicy;
      const text =
        lang === 'lg'
          ? `Warranty ya ${product.name}: ${w}.`
          : `Verified warranty for ${product.name}: ${w}.`;
      return { text, intent: 'product_warranty', isStale: false, sourceLabel };
    }
    const text =
      lang === 'lg'
        ? `Ebikwata ku warranty ya ${product.name} tebinnateekebwamu. Kikakase n'omutunzi.`
        : `Warranty terms for ${product.name} are not listed in verified merchant records. You can send this question to the seller.`;
    return { text, intent: 'product_warranty_missing', isStale: false, sourceLabel };
  }

  if (attrIntent === 'specs') {
    const sr = product.showroomDetails;
    const specLine =
      product.specs.length > 0 ? product.specs.join(' • ') : product.description;
    const extra3D =
      sr?.has3DShowroom && sr.healthPercent !== undefined
        ? ` | 3D Inspection Health: ${sr.healthPercent}%`
        : '';
    const text =
      lang === 'lg'
        ? `Ebikwata ku ${product.name} (${product.priceFormatted}): ${specLine}${extra3D}.`
        : `Verified specifications for ${product.name} (${product.priceFormatted}): ${specLine}${extra3D}.`;
    return { text, intent: 'product_specs', isStale: false, sourceLabel };
  }

  // Default comprehensive verified summary for the product
  const topSpecs = product.specs.slice(0, 4).join(' • ');
  const showroomTag = product.showroomDetails?.has3DShowroom
    ? ` Includes 3D Showroom inspection${product.showroomDetails.healthPercent ? ` (${product.showroomDetails.healthPercent}% health)` : ''}.`
    : '';
  const text =
    lang === 'lg'
      ? `${product.name} — ${product.priceFormatted} (${product.condition}, ${product.availability}). ${topSpecs}.${showroomTag}${stale.suffix}`
      : `${product.name} — ${product.priceFormatted} (${product.condition}, ${product.availability}). ${topSpecs}.${showroomTag}${stale.suffix}`;
  return { text, intent: 'product_overview', isStale: stale.isStale, sourceLabel };
}

function matchCustomQA(
  customQA: SellerCustomQA[],
  queryNorm: string,
  qTokens: string[],
  activeProductId?: string
): { qa: SellerCustomQA; score: number; stage: 'exact' | 'normalized' | 'variant' | 'synonym_keyword' } | null {
  // Strictly NEVER answer using unapproved auto-generated drafts!
  const approved = customQA.filter((q) => q.verificationStatus === 'seller_approved');
  if (approved.length === 0) return null;

  let best: { qa: SellerCustomQA; score: number; stage: 'exact' | 'normalized' | 'variant' | 'synonym_keyword' } | null = null;

  const bidirectionalScore = (a: string[], b: string[]): number => {
    const fwd = tokenCoverage(a, b);
    const rev = tokenCoverage(b, a);
    const jac = jaccardOverlap(a, b);
    const f1 = fwd + rev > 0 ? (2 * fwd * rev) / (fwd + rev) : 0;
    return Math.max(jac, f1);
  };

  for (const qa of approved) {
    const productBoost = qa.productId && qa.productId === activeProductId ? 0.06 : 0;
    const primaryNorm = normalizeText(qa.question);

    // Stage 1 & 2: Exact / Normalized match
    if (primaryNorm === queryNorm) {
      return { qa, score: 1.0, stage: 'exact' };
    }

    // Stage 3: Known variant match
    for (const variant of qa.questionVariants) {
      const vNorm = normalizeText(variant);
      if (vNorm === queryNorm) {
        return { qa, score: 0.96, stage: 'variant' };
      }
      const overlap = bidirectionalScore(qTokens, meaningfulTokens(vNorm));
      const total = overlap >= 0.68 ? Math.min(1, overlap + productBoost) : overlap;
      if (!best || total > best.score) {
        best = { qa, score: total, stage: 'variant' };
      }
    }

    const qOverlap = bidirectionalScore(qTokens, meaningfulTokens(primaryNorm));
    const total = qOverlap >= 0.68 ? Math.min(1, qOverlap + productBoost) : qOverlap;
    if (!best || total > best.score) {
      best = { qa, score: total, stage: 'synonym_keyword' };
    }
  }

  return best && best.score >= 0.62 ? best : null;
}

function matchApprovedIntents(
  intents: KnowledgeIntentRecord[],
  queryNorm: string,
  qTokens: string[]
): { intent: KnowledgeIntentRecord; score: number; stage: 'exact' | 'normalized' | 'variant' | 'synonym_keyword' | 'fts_index' } | null {
  // Never serve unapproved Gemini drafts to customers!
  const eligible = intents.filter(
    (i) => i.verificationStatus === 'verified' || i.verificationStatus === 'seller_approved'
  );

  let best: {
    intent: KnowledgeIntentRecord;
    score: number;
    stage: 'exact' | 'normalized' | 'variant' | 'synonym_keyword' | 'fts_index';
  } | null = null;

  for (const record of eligible) {
    for (const variant of record.questionVariants) {
      const vNorm = normalizeText(variant);
      if (vNorm === queryNorm) {
        return { intent: record, score: 0.99, stage: 'normalized' };
      }
      if (queryNorm.includes(vNorm) && vNorm.length >= 6) {
        const sc = 0.91;
        if (!best || sc > best.score) {
          best = { intent: record, score: sc, stage: 'variant' };
        }
      }
      const cov = tokenCoverage(qTokens, meaningfulTokens(vNorm));
      const jac = jaccardOverlap(qTokens, meaningfulTokens(vNorm));
      const blended = Math.max(cov * 0.85, jac * 0.95);
      if (!best || blended > best.score) {
        best = { intent: record, score: blended, stage: 'variant' };
      }
    }

    // Synonym & keyword match (Stage 4)
    if (record.synonyms.length > 0 && qTokens.length > 0) {
      let synHits = 0;
      for (const t of qTokens) {
        if (record.synonyms.some((s) => s === t || (t.length >= 4 && s.startsWith(t.slice(0, 4))))) {
          synHits += 1;
        }
      }
      const synScore = synHits > 0 ? Math.min(0.88, 0.45 + (synHits / Math.max(1, qTokens.length)) * 0.45) : 0;
      if (synScore > 0 && (!best || synScore > best.score)) {
        best = { intent: record, score: synScore, stage: 'synonym_keyword' };
      }
    }
  }

  return best && best.score >= 0.58 ? best : null;
}

/**
 * Pure deterministic local offline retrieval engine.
 * ZERO network calls, ZERO LLM calls. Executes all 6 matching stages in < 10ms typically.
 */
export function queryAutomatedAgent(
  pkg: SellerKnowledgePackage,
  rawQuestion: string,
  context: ConversationContextState,
  options?: { isOffline?: boolean; preferredLanguage?: AgentLanguage }
): MatchResult {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const isOffline =
    options?.isOffline ?? (typeof navigator !== 'undefined' ? !navigator.onLine : false);

  const prefLang = options?.preferredLanguage ?? context.language ?? 'en';
  const decodedSpeech = decodeSpokenLugandaAndUgandan([rawQuestion.trim()], prefLang);
  const query = decodedSpeech.transcript;
  const queryNorm = normalizeText(query);
  const qTokens = meaningfulTokens(query);
  const lang =
    decodedSpeech.detectedLanguage === 'lg'
      ? 'lg'
      : detectQueryLanguage(query, prefLang);

  const nextCtx: ConversationContextState = {
    ...context,
    sellerId: pkg.sellerId,
    language: lang,
    updatedAt: Date.now(),
  };

  const repairedDisplay = decodedSpeech.wasRepaired
    ? formatSpokenTranscriptForDisplay(query)
    : undefined;

  const finish = (partial: Omit<MatchResult, 'latencyMs' | 'updatedContext'>, ctx = nextCtx): MatchResult => {
    const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      ...partial,
      repairedQuery: repairedDisplay,
      updatedContext: ctx,
      latencyMs: Math.max(0.1, Number((end - start).toFixed(2))),
    };
  };

  if (!queryNorm) {
    return finish({
      answer:
        lang === 'lg'
          ? 'Nsaba owandiike ekibuuzo kyo ku bintu oba edduuka lino.'
          : 'Please type a question about our verified products, pricing, or store details.',
      intent: 'empty_query',
      confidence: 1,
      matchStage: 'exact',
      verificationStatus: 'requires_clarification',
      sourceLabel: 'Agent Prompt',
      matchedProducts: [],
    });
  }

  // ── STAGE 0: Expanded Offline Conversational Skills (Greetings, Small Talk, Budget, Language Switch, Map, Visual Catalogue) ──
  const skillHit = matchConversationalSkill(pkg, queryNorm, lang);
  if (skillHit) {
    const skillCtx: ConversationContextState = {
      ...nextCtx,
      language: skillHit.overrideLanguage || lang,
      activeIntent: skillHit.intent,
      recentProductIds:
        skillHit.matchedProducts.length > 0
          ? Array.from(
              new Set([
                ...skillHit.matchedProducts.map((p) => p.productId),
                ...nextCtx.recentProductIds,
              ])
            ).slice(0, 5)
          : nextCtx.recentProductIds,
    };
    return finish(
      {
        answer: skillHit.answer,
        intent: skillHit.intent,
        confidence: skillHit.confidence,
        matchStage: 'exact',
        verificationStatus: 'verified',
        sourceLabel: skillHit.sourceLabel,
        matchedProducts: skillHit.matchedProducts,
        richCard: skillHit.richCard,
      },
      skillCtx
    );
  }

  // ── STAGE 1–3: Seller-approved Custom Q&A (Highest merchant authority) ────
  const qaHit = matchCustomQA(pkg.customQA, queryNorm, qTokens, context.activeProductId);
  if (qaHit && qaHit.score >= 0.72) {
    const ans = lang === 'lg' && qaHit.qa.answerLg ? qaHit.qa.answerLg : qaHit.qa.answer;
    return finish({
      answer: ans,
      intent: `seller_qa:${qaHit.qa.id}`,
      confidence: Number(qaHit.score.toFixed(2)),
      matchStage: qaHit.stage,
      verificationStatus: 'seller_approved',
      sourceLabel: 'Seller Approved Q&A',
      matchedProducts: qaHit.qa.productId
        ? pkg.products.filter((p) => p.productId === qaHit.qa.productId)
        : [],
    });
  }

  // ── STAGE 6A: Price-ceiling catalogue filtering (e.g. "Samsung phones below UGX 1 million") ──
  const priceCeiling = parsePriceCeilingUgx(query);
  if (priceCeiling !== null) {
    const categoryCue =
      /phone|smartphone|samsung|iphone|apple|tecno/i.test(queryNorm)
        ? 'phone'
        : /laptop|macbook|dell|notebook/i.test(queryNorm)
        ? 'laptop'
        : /car|suv|vehicle|toyota|mercedes/i.test(queryNorm)
        ? 'car'
        : /house|villa|apartment|land/i.test(queryNorm)
        ? 'property'
        : null;

    const brandCue = pkg.products
      .map((p) => p.brand.toLowerCase())
      .find((b) => b.length >= 3 && queryNorm.includes(b));

    const filtered = pkg.products.filter((p) => {
      if (p.priceUgx > priceCeiling) return false;
      if (brandCue && p.brand.toLowerCase() !== brandCue) return false;
      if (categoryCue) {
        const hay = `${p.category} ${p.name}`.toLowerCase();
        if (categoryCue === 'phone' && !/phone|iphone|galaxy|tecno/.test(hay)) return false;
        if (categoryCue === 'laptop' && !/laptop|macbook|dell|notebook/.test(hay)) return false;
        if (categoryCue === 'car' && !/car|suv|auto|toyota|mercedes|bmw|range|land cruiser/.test(hay)) return false;
        if (categoryCue === 'property' && !/house|villa|apartment|land|commercial|rental/.test(hay)) return false;
      }
      return true;
    });

    const stale = formatStaleNotice(pkg, lang, isOffline);
    if (filtered.length > 0) {
      const top = filtered.slice(0, 4);
      const updated: ConversationContextState = {
        ...nextCtx,
        activeProductId: top.length === 1 ? top[0].productId : nextCtx.activeProductId,
        activeIntent: 'price_filter',
        recentProductIds: Array.from(
          new Set([...top.map((p) => p.productId), ...nextCtx.recentProductIds])
        ).slice(0, 5),
      };
      const listText = top.map((p) => `${p.name} (${p.priceFormatted})`).join(', ');
      return finish(
        {
          answer:
            lang === 'lg'
              ? `Twazudde ebintu ${filtered.length} wansi wa UGX ${priceCeiling.toLocaleString('en-US')}: ${listText}.${stale.suffix}`
              : `Found ${filtered.length} verified item${filtered.length === 1 ? '' : 's'} under UGX ${priceCeiling.toLocaleString('en-US')}: ${listText}.${stale.suffix}`,
          intent: 'price_filter',
          confidence: 0.9,
          matchStage: 'context_product',
          verificationStatus: 'verified',
          sourceLabel: 'Verified Catalogue Filter',
          matchedProducts: top,
          isStaleWarning: stale.isStale,
        },
        updated
      );
    }

    // Honest empty result — never fabricate cheap products!
    const cheapestSimilar = pkg.products
      .filter((p) => (!brandCue || p.brand.toLowerCase() === brandCue))
      .sort((a, b) => a.priceUgx - b.priceUgx)
      .slice(0, 2);

    const suggestion =
      cheapestSimilar.length > 0
        ? lang === 'lg'
          ? ` Ebisinga okubeera ku bbeeyi entono bye tulina kati bye bino: ${cheapestSimilar.map((p) => `${p.name} (${p.priceFormatted})`).join(', ')}.`
          : ` Our lowest-priced verified option${cheapestSimilar.length > 1 ? 's' : ''} right now: ${cheapestSimilar.map((p) => `${p.name} (${p.priceFormatted})`).join(', ')}.`
        : '';

    return finish({
      answer:
        lang === 'lg'
          ? `${pkg.businessProfile.businessName} terina bintu bikakasiddwa wansi wa UGX ${priceCeiling.toLocaleString('en-US')} mu kaseera kano.${suggestion}`
          : `${pkg.businessProfile.businessName} does not currently have verified items listed below UGX ${priceCeiling.toLocaleString('en-US')}.${suggestion}`,
      intent: 'price_filter_none',
      confidence: 0.88,
      matchStage: 'context_product',
      verificationStatus: 'verified',
      sourceLabel: 'Verified Catalogue Filter',
      matchedProducts: cheapestSimilar,
      isStaleWarning: stale.isStale,
    });
  }

  // ── Detect requested attribute & score products ────────────────────────────
  const attrIntent = detectRequestedAttributeIntent(queryNorm);
  const scoredProducts = scoreProductsForQuery(pkg.products, queryNorm, qTokens);

  // Explicit product match (Stage 5 & 6)
  if (scoredProducts.length > 0) {
    const top = scoredProducts[0];
    const second = scoredProducts[1];

    // If user asked for a specific policy/discount that isn't verified, do not pretend we know!
    if (attrIntent === 'discount' || attrIntent === 'returns') {
      const policyIntent = matchApprovedIntents(pkg.intents, queryNorm, qTokens);
      if (policyIntent) {
        const ans =
          lang === 'lg' && policyIntent.intent.answerTemplateLg
            ? policyIntent.intent.answerTemplateLg
            : policyIntent.intent.answerTemplate;
        return finish({
          answer: ans,
          intent: policyIntent.intent.intent,
          confidence: Number(policyIntent.score.toFixed(2)),
          matchStage: policyIntent.stage,
          verificationStatus: policyIntent.intent.verificationStatus,
          sourceLabel: 'Verified Business Profile',
          matchedProducts: [top.product],
        });
      }
      // Fall through to honest unknown / escalation below
    } else {
      // Check for close ambiguity when user asks a generic term matching multiple distinct products
      const isAmbiguousTie =
        second &&
        top.score < 0.88 &&
        Math.abs(top.score - second.score) <= 0.1 &&
        !queryNorm.includes(normalizeText(top.product.name));

      if (isAmbiguousTie) {
        const candidates = scoredProducts.slice(0, 3).map((s) => s.product);
        return finish({
          answer:
            lang === 'lg'
              ? `Tulina ebintu ebiwerako ebifaanagana ne ky'obuuzizza. Londa ekintu ky'oyagala okumanyaako:`
              : `I found multiple matching items in ${pkg.businessProfile.businessName}. Which one would you like details about?`,
          intent: 'product_clarification',
          confidence: 0.62,
          matchStage: 'clarification',
          verificationStatus: 'requires_clarification',
          sourceLabel: 'Clarification Needed',
          matchedProducts: candidates,
          clarificationOptions: candidates.map((c) => ({
            label: `${c.name} (${c.priceFormatted})`,
            query: attrIntent ? `${c.name} ${attrIntent}` : c.name,
            productId: c.productId,
          })),
        });
      }

      if (top.score >= 0.35) {
        const built = buildProductAnswer(top.product, attrIntent, lang, pkg, isOffline);
        const updated: ConversationContextState = {
          ...nextCtx,
          activeProductId: top.product.productId,
          activeIntent: built.intent,
          mentionedAttributes: attrIntent
            ? Array.from(new Set([...nextCtx.mentionedAttributes, attrIntent]))
            : nextCtx.mentionedAttributes,
          recentProductIds: Array.from(
            new Set([top.product.productId, ...nextCtx.recentProductIds])
          ).slice(0, 5),
        };
        return finish(
          {
            answer: built.text,
            intent: built.intent,
            confidence: Number(Math.min(0.98, 0.55 + top.score * 0.4).toFixed(2)),
            matchStage: top.score >= 0.85 ? 'fts_index' : 'context_product',
            verificationStatus:
              built.intent.endsWith('_missing') ? 'missing_information' : 'verified',
            sourceLabel: built.sourceLabel,
            resolvedProduct: top.product,
            matchedProducts: [top.product],
            isStaleWarning: built.isStale,
          },
          updated
        );
      }
    }
  }

  // ── STAGE 6B: Context-aware follow-up against activeProductId ──────────────
  if (
    context.activeProductId &&
    attrIntent &&
    ['price', 'availability', 'colours', 'specs', 'condition', 'warranty'].includes(attrIntent) &&
    isFollowUpQuery(queryNorm, qTokens)
  ) {
    const activeProduct = pkg.products.find((p) => p.productId === context.activeProductId);
    if (activeProduct) {
      const built = buildProductAnswer(activeProduct, attrIntent, lang, pkg, isOffline);
      const updated: ConversationContextState = {
        ...nextCtx,
        activeProductId: activeProduct.productId,
        activeIntent: built.intent,
        mentionedAttributes: Array.from(new Set([...nextCtx.mentionedAttributes, attrIntent])),
      };
      return finish(
        {
          answer: built.text,
          intent: built.intent,
          confidence: 0.89,
          matchStage: 'context_product',
          verificationStatus:
            built.intent.endsWith('_missing') ? 'missing_information' : 'verified',
          sourceLabel: `${built.sourceLabel} (Follow-up Context)`,
          resolvedProduct: activeProduct,
          matchedProducts: [activeProduct],
          isStaleWarning: built.isStale,
        },
        updated
      );
    }
  }

  // ── STAGE 2–4: Business Profile & Approved Intent Matching ─────────────────
  const intentHit = matchApprovedIntents(pkg.intents, queryNorm, qTokens);
  if (intentHit) {
    // Check if the user specifically asked about missing delivery fees or payment-on-delivery when not set
    const asksUpcountryOrFee =
      /(upcountry|jinja|mbarara|gulu|mbale|entebbe fee|how much.*deliver|delivery fee|delivery cost|ebisale byokutuusa)/i.test(
        queryNorm
      );
    if (
      intentHit.intent.intent === 'delivery_info' &&
      asksUpcountryOrFee &&
      !pkg.businessProfile.deliveryFees
    ) {
      return finish({
        answer:
          lang === 'lg'
            ? `Sina bukakafu ku bisale by’okutuusa ebintu eby’omu bitundu ebyo okuva ewa ${pkg.businessProfile.businessName}. Ekibuuzo kino nkitereka eri omutunzi akuwe okuddamu okukakasiddwa.`
            : `I do not have verified delivery fee or upcountry shipping rates from ${pkg.businessProfile.businessName} yet. I can save this question for the seller to confirm directly.`,
        intent: 'unknown_delivery_fee',
        confidence: 0.32,
        matchStage: 'unknown',
        verificationStatus: 'missing_information',
        sourceLabel: 'Unverified — Seller Confirmation Needed',
        matchedProducts: [],
      });
    }

    const ans =
      lang === 'lg' && intentHit.intent.answerTemplateLg
        ? intentHit.intent.answerTemplateLg
        : intentHit.intent.answerTemplate;

    const isLocationIntent = intentHit.intent.intent === 'business_location';
    const isCatalogIntent = intentHit.intent.intent === 'catalog_browse';

    return finish({
      answer: ans,
      intent: intentHit.intent.intent,
      confidence: Number(intentHit.score.toFixed(2)),
      matchStage: intentHit.stage,
      verificationStatus: intentHit.intent.verificationStatus,
      sourceLabel:
        intentHit.intent.source === 'gemini_prepared'
          ? 'Seller-Approved Prepared Intent'
          : 'Verified Business Profile',
      matchedProducts: isCatalogIntent ? pkg.products.slice(0, 4) : [],
      richCard: isLocationIntent
        ? buildShopMapCard(pkg)
        : isCatalogIntent
        ? {
            type: 'product_showcase',
            title: `${pkg.businessProfile.businessName} Catalogue`,
            subtitle: `${pkg.products.length} verified items cached offline`,
          }
        : undefined,
    });
  }

  // ── Lower-threshold Custom Q&A fallback ────────────────────────────────────
  if (qaHit && qaHit.score >= 0.62) {
    const ans = lang === 'lg' && qaHit.qa.answerLg ? qaHit.qa.answerLg : qaHit.qa.answer;
    return finish({
      answer: ans,
      intent: `seller_qa:${qaHit.qa.id}`,
      confidence: Number(qaHit.score.toFixed(2)),
      matchStage: qaHit.stage,
      verificationStatus: 'seller_approved',
      sourceLabel: 'Seller Approved Q&A',
      matchedProducts: [],
    });
  }

  // ── HONEST UNKNOWN FALLBACK (NEVER FABRICATE ANSWERS!) ─────────────────────
  const offlineNote = isOffline
    ? lang === 'lg'
      ? ' Oli offline kati — ekibuuzo kyo kiterekeddwa ku ssimu era kijja kuweerezebwa eri omutunzi ng’omukutu guddamu.'
      : ' You are currently offline — your question can be saved locally and queued for the seller as soon as you reconnect.'
    : lang === 'lg'
    ? ' Osobola okusindika ekibuuzo kino eri omutunzi butereevu.'
    : ' You can send this question to the seller for a verified reply.';

  return finish({
    answer:
      lang === 'lg'
        ? `Nsonyiwa, sirina bubaka bukakasiddwa okuva ewa ${pkg.businessProfile.businessName} okuddamu ekibuuzo ekyo.${offlineNote}`
        : `I don't have verified information from ${pkg.businessProfile.businessName} to answer that accurately.${offlineNote}`,
    intent: 'unknown',
    confidence: 0.15,
    matchStage: 'unknown',
    verificationStatus: 'missing_information',
    sourceLabel: 'No Verified Record — Escalation Ready',
    matchedProducts: [],
  });
}

/**
 * Generates starter questions grounded strictly in the seller's real products & profile.
 */
export function buildStarterQuestions(
  pkg: SellerKnowledgePackage,
  lang: AgentLanguage,
  activeProductId?: string
): string[] {
  const activeProd =
    (activeProductId && pkg.products.find((p) => p.productId === activeProductId)) ||
    pkg.products[0];

  if (lang === 'lg') {
    const list: string[] = [];
    if (activeProd) {
      list.push(`${activeProd.name} egula mmeka?`);
      list.push(`Ebikwata ku ${activeProd.name}`);
    }
    list.push('Musangibwa wa?');
    list.push('Mutuusa ebintu?');
    list.push('Mutunda ki?');
    return list.slice(0, 4);
  }

  const list: string[] = [];
  if (activeProd) {
    list.push(`How much is ${activeProd.name}?`);
    list.push(`What is the condition & specs of ${activeProd.name}?`);
  }
  list.push('Where are you located?');
  if (pkg.businessProfile.deliveryAvailable !== undefined) {
    list.push('Do you offer delivery?');
  }
  list.push('What products do you sell?');
  return list.slice(0, 4);
}
