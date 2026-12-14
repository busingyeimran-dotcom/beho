import type { AgentLanguage } from './agentConfig';

/**
 * 100% Offline Luganda & Ugandan English Speech Intelligence Pipeline.
 *
 * Why standard browser speech recognition fails on Luganda:
 * - Chrome's Web Speech API does not have a native `lg-UG` model and silently falls back
 *   to `en-US`, aggressively autocorrecting Luganda speech into English words.
 * - Routing Luganda mode through East African Bantu (`sw-KE` / `sw-TZ`) eliminates English
 *   autocorrect because Bantu shares Luganda's 5 pure vowels (a,e,i,o,u) and open CV syllables.
 *
 * This module handles BOTH paths offline with zero network/LLM calls:
 * 1. Bantu (`sw-KE`) -> authentic Luganda orthography & cognate reconstruction.
 * 2. English-ASR (`en-KE`/`en-US`) -> Luganda acoustic phrase recovery (works even if the
 *    user hasn't toggled `LG` yet, automatically detecting Luganda and flipping to `lg` mode!).
 * 3. Accent-tuned on-device TTS voice selection & phonetic smoothing for understandable
 *    Luganda and Ugandan English voice replies.
 */

export interface AccentVoiceSelection {
  voice: SpeechSynthesisVoice | null;
  profileLabel: string;
  isBantuOrNativeLuganda: boolean;
  rate: number;
  pitch: number;
}

export interface DecodedSpeechResult {
  transcript: string;
  detectedLanguage: AgentLanguage;
  wasRepaired: boolean;
  lugandaScore: number;
}

// 1. Acoustic mis-hearing phrase repairs (covers BOTH Chrome English-ASR autocorrect & sw-KE Bantu transcripts)
const LUGANDA_PHRASE_REPAIR_RULES: Array<{ pattern: RegExp; replacement: string; weight?: number }> = [
  // Greetings & How are you
  {
    pattern:
      /\b(only ocha|all the ocha|holy ocha|only archer|early archer|holy archer|all the altar|all your chair|all your tea|oil your tea|oli ocha|ole ocha|olya otya|ole otya|oli otia|oli otyaa|uli otya|ori otya|oli ota|oli ochia|holy otya)\b/gi,
    replacement: 'oli otya',
    weight: 3.2,
  },
  {
    pattern:
      /\b(was so say ocha|was to say ocha|wasuze ocha|was uze otya|wasuze otia|was so zay otya|was suze otya|wasuze otyaa|wasuse otya|wasuzi otya|was use otya|what's up ocha|was so say)\b/gi,
    replacement: 'wasuze otya',
    weight: 3.4,
  },
  {
    pattern:
      /\b(oh see by ocha|osiibye ocha|osibye otya|osiibye otia|osibie otya|osibe otya|o c b otya|see bye otya|osibye ocha|osibye otia|see by ocha)\b/gi,
    replacement: 'osiibye otya',
    weight: 3.4,
  },
  {
    pattern: /\b(muli mucha|mully mucha|muli mutia|movie mucha|muli mutyaa|muri mutya|muli mutia|muli mucha)\b/gi,
    replacement: 'muli mutya',
    weight: 3.2,
  },
  {
    pattern: /\b(jibale ko|jebale ko|gyebaleko|jebaleko|gay ballet|jay ballet|ge bale|jebale|jibale|chebale ko|gebale ko)\b/gi,
    replacement: 'gyebale ko',
    weight: 3.0,
  },
  {
    pattern: /\b(we ballet neo|way ballet neo|webale nyo|webare nyo|webale new|we bale nyo|webaleyo|webale nio|webare nio|webale sana|way barley)\b/gi,
    replacement: 'webale nnyo',
    weight: 3.2,
  },
  {
    pattern: /\b(we ballet|way ballet|webaley|we barlay|webare|web early)\b/gi,
    replacement: 'webale',
    weight: 2.6,
  },
  {
    pattern: /\b(where rubber|weraba|welaba|we raba|wear rubber|where are ba|kwa heri)\b/gi,
    replacement: 'weraba',
    weight: 2.8,
  },
  {
    pattern: /\b(boo lungi|bulungi nyo|burungi nyo|bulungi neo|booloongi|ndi bulungi|ndi burungi|jendi|gendi|gyendi)\b/gi,
    replacement: 'ndi bulungi nnyo',
    weight: 3.0,
  },

  // Language switch commands
  {
    pattern:
      /\b(yoga luganda|yogera luganda|oh yogera luganda|oyogera luganda|speak uganda|talk uganda|in uganda language|to uganda language|oluganda language|yogela luganda|ongea luganda)\b/gi,
    replacement: 'yogera oluganda',
    weight: 3.5,
  },
  {
    pattern: /\b(two get a luganda|twogere luganda|twogere oluganda|tuogere luganda|togere luganda)\b/gi,
    replacement: 'twogere oluganda',
    weight: 3.5,
  },
  {
    pattern: /\b(yoga english|yogera olungereza|yogera lungereza|speak in english)\b/gi,
    replacement: 'speak english',
    weight: 2.8,
  },

  // Price, cost & no money
  {
    pattern:
      /\b(regular mecca|regular maker|a ruler maker|i go la meka|a gula meka|egula mecca|gula mecca|a gula mecca|egula meka|gula meka|igula meka|egura meka|agula meka|kigula meka|ekigula meka|how much mecca|egula ngapi)\b/gi,
    replacement: 'egula mmeka',
    weight: 3.5,
  },
  {
    pattern:
      /\b(bay mecca|baby mecca|by mecca|babe mecca|bbeyi meka|beeyi meka|beyi meka|bey meka|bay meka|bei meka|bei ngapi|beyi ngapi|bei gani)\b/gi,
    replacement: 'bbeeyi mmeka',
    weight: 3.5,
  },
  {
    pattern:
      /\b(sina center|china center|see na center|see no center|selena center|sirina center|sheena center|sina sente|sirina sente|silina sente|sinna sente|see na sente|no sente|sina pesa|sirina pesa|sina ssente)\b/gi,
    replacement: 'sinna ssente',
    weight: 3.5,
  },
  {
    pattern: /\b(sente tono|center tono|ssente tono|sente ntono|pesa kidogo|sente kidogo)\b/gi,
    replacement: 'ssente ntono',
    weight: 3.2,
  },
  {
    pattern: /\b(okukendeza|kukendeza|kendeza|ken deza|can deza|reduce bbeeyi|punguza bei|punguza bbeeyi)\b/gi,
    replacement: 'okukendeeza',
    weight: 3.0,
  },

  // Location & Map
  {
    pattern:
      /\b(musangi bawa|move some give|moose angi bwa|moose angry|musa give|sangibwa wa|musangibwa where|msangibwa wa|musangiba wa|musangibwa wapi|musangibwaa|musangibwa what|musangi bwa|muli wa|muri wa|muko wapi)\b/gi,
    replacement: 'musangibwa wa',
    weight: 3.5,
  },
  {
    pattern:
      /\b(eduka liri wa|edduka liri wa|eduka riri wa|eduka lili wa|duka liri wa|duka liko wapi|duka iko wapi|educa liri wa|edduuka where|a duka where|a duke where)\b/gi,
    replacement: 'edduuka liri wa',
    weight: 3.5,
  },
  {
    pattern:
      /\b(daga map|ndaga map|dagger map|naga map|ndaga mapu|daga mapu|laga mapu|laga map|onyesha map|onyesha ramani|show mapu)\b/gi,
    replacement: 'ndaga maapu',
    weight: 3.4,
  },
  {
    pattern: /\b(mapu|maap|mah poo|ramani)\b/gi,
    replacement: 'maapu',
    weight: 2.2,
  },
  {
    pattern: /\b(campala road|kampala rd|kampara road|kampala lode)\b/gi,
    replacement: 'Kampala Road',
    weight: 1.5,
  },

  // Catalogue, Products & Shopping Intent
  {
    pattern: /\b(daga catalog|daga catalogue|ndaga catalog|dagger catalog|naga catalog|laga catalogue|ndaga katalogi|onyesha katalogi)\b/gi,
    replacement: 'ndaga catalogue',
    weight: 3.4,
  },
  {
    pattern: /\b(daga ebintu|dagger ebintu|daga bintu|naga ebintu|ndaga bintu|laga ebintu|ndaga vitu|onyesha vitu)\b/gi,
    replacement: 'ndaga ebintu',
    weight: 3.4,
  },
  {
    pattern: /\b(mutunda key|moo tunda key|moo tunda|mutunda ki|mtunda ki|tunda ki|mnauza nini)\b/gi,
    replacement: 'mutunda ki',
    weight: 3.4,
  },
  {
    pattern: /\b(mulina key|molina key|moo lina key|moolina|mulina ki|mlina ki|murina ki|muna ki|mko na nini)\b/gi,
    replacement: 'mulina ki',
    weight: 3.4,
  },
  {
    pattern: /\b(daga amasimu|ndaga masimu|laga amasimu|ndaga simu|show amasimu)\b/gi,
    replacement: 'ndaga amasimu',
    weight: 3.4,
  },
  {
    pattern: /\b(daga kompyuta|ndaga computer|ndaga laptops|ndaga kompyuta|laga kompyuta)\b/gi,
    replacement: 'ndaga kompyuta',
    weight: 3.4,
  },
  {
    pattern: /\b(njagara|nyagala|jagala|new gala|njagala kugura|nataka kununua)\b/gi,
    replacement: 'njagala kugula',
    weight: 3.0,
  },
  {
    pattern: /\b(mbulira|mburira|mbuulila|niambie)\b/gi,
    replacement: 'mbuulira',
    weight: 2.6,
  },

  // Battery, Charger, Condition, Colours, Hours, Payment, Contact, Delivery
  {
    pattern:
      /\b(batule eti|batuli eti|batuli eri echa|batule eritya|battery eti|battery a tea|but to lay eti|batule eri etia|batule eri etyaa|bateri eri etya|betri eri etya)\b/gi,
    replacement: 'batule eri etya',
    weight: 3.5,
  },
  {
    pattern:
      /\b(eja ne charger|eja na charger|asia nature|asia charger|ejja na charger|eja na chaja|ejja ne charger|edger ne charger|eja ne chaja)\b/gi,
    replacement: 'ejja ne chaja',
    weight: 3.4,
  },
  {
    pattern: /\b(chaja erimu|chaja irimu|charger erimu|chaja eri mu)\b/gi,
    replacement: 'chaja erimu',
    weight: 3.2,
  },
  {
    pattern: /\b(mutusa ebintu|mutuusa bintu|mtusa ebintu|moo toosa|move to sa|do you mutuusa|mnaleta)\b/gi,
    replacement: 'mutuusa ebintu',
    weight: 3.4,
  },
  {
    pattern: /\b(muku riza|mukiriza okuwanyisa|mukiriza kuwanyisa|mukiriza|mukkiriza trade in|trade in mukkiriza|kubadilishana)\b/gi,
    replacement: 'mukkiriza okuwanyisa',
    weight: 3.2,
  },
  {
    pattern: /\b(mugulawo sawa meka|mugulaho sawa meka|mugo lawo|muggulawo sawa meka|sawa meka|saa ngapi|mnafunga saa ngapi|mnafungua saa ngapi)\b/gi,
    replacement: 'muggulawo ssaawa mmeka',
    weight: 3.4,
  },
  {
    pattern: /\b(nsasula ncha|nsasura ntya|nsasura ncha|sasula ntya|saw sula|nalipa aje|ninalipa vipi)\b/gi,
    replacement: 'nsasula ntya',
    weight: 3.4,
  },
  {
    pattern: /\b(rangi ki|rangi gani|langi gani|erangi ki)\b/gi,
    replacement: 'langi ki',
    weight: 3.0,
  },
  {
    pattern: /\b(namba yesimu|enamba ya simu|namba ya simu|ennamba ya simu)\b/gi,
    replacement: 'ennamba yessimu',
    weight: 3.2,
  },
  {
    pattern: /\b(cha mazima|kya mazima|kitufu|kituufu)\b/gi,
    replacement: 'kya mazima',
    weight: 3.0,
  },
  {
    pattern: /\b(oli ani|gwe ani|ggwe ani|wewe ni nani)\b/gi,
    replacement: 'oli ani',
    weight: 3.0,
  },
  {
    pattern: /\b(nyamba|niamba|nisaidie)\b/gi,
    replacement: 'nnyamba',
    weight: 2.8,
  },
  // Everyday Luganda questions, replies, politeness & conversational speech (mic accuracy boost)
  {
    pattern:
      /\b(nkuyambe ncha|kuyambe ntya|nkuyambe ntia|kuyambe ncha|ni kusaidie aje)\b/gi,
    replacement: 'nkuyambe ntya',
    weight: 3.2,
  },
  {
    pattern:
      /\b(tukwaniriza|tu kwaniriza|tuku waniriza|karibu sana)\b/gi,
    replacement: 'tukwanirizza',
    weight: 3.2,
  },
  {
    pattern:
      /\b(tewali buzibu|tewari buzibu|tewali buzi bu|hakuna shida|hakuna matata)\b/gi,
    replacement: 'tewali buzibu',
    weight: 3.2,
  },
  {
    pattern:
      /\b(nson yiwa|nsonyi wa|sonyiwa|samahani|pole sana)\b/gi,
    replacement: 'nsonyiwa',
    weight: 3.0,
  },
  {
    pattern:
      /\b(njagala simu|njagala essimu|nyagala simu|nataka simu|nataka phone)\b/gi,
    replacement: 'njagala essimu',
    weight: 3.4,
  },
  {
    pattern:
      /\b(njagala kompyuta|njagala laptop|nyagala laptop|nataka laptop|nataka kompyuta)\b/gi,
    replacement: 'njagala laptop',
    weight: 3.4,
  },
  {
    pattern:
      /\b(erina waranti|erina walanti|ina warranty|iko na warranty|garanti)\b/gi,
    replacement: 'erina warranty',
    weight: 3.2,
  },
  {
    pattern:
      /\b(ekipya dala|kipya ddala|kipya dala|mpya kabisa|kibya ddala)\b/gi,
    replacement: 'ekipya ddala',
    weight: 3.2,
  },
  {
    pattern:
      /\b(nsobola okugula|sobola kugula|naweza kununua|ninaweza kununua)\b/gi,
    replacement: 'nsobola okugula',
    weight: 3.2,
  },
  {
    pattern:
      /\b(mulina samsung|muna samsung|mko na samsung|mulina samusangi)\b/gi,
    replacement: 'mulina Samsung',
    weight: 3.4,
  },
  {
    pattern:
      /\b(mulina camon|mulina kamon|mulina tecno|mko na tecno|mko na camon)\b/gi,
    replacement: 'mulina Tecno Camon',
    weight: 3.4,
  },
  {
    pattern:
      /\b(mulina iphone|mko na iphone|mulina ayifoni)\b/gi,
    replacement: 'mulina iPhone',
    weight: 3.4,
  },
  {
    pattern:
      /\b(muliwo lero|muliwo leero|mko wazi leo|mnafungua leo)\b/gi,
    replacement: 'muliwo leero',
    weight: 3.2,
  },
  {
    pattern:
      /\b(kiriwo kati|eriwo kati|biriwo kati|iko sasa|inapatikana sasa)\b/gi,
    replacement: 'eriwo kati',
    weight: 3.2,
  },
  {
    pattern:
      /\b(ndaga ebyuma|daga ebyuma|laga ebyuma|ndaga emmotoka)\b/gi,
    replacement: 'ndaga ebyuma',
    weight: 3.2,
  },
  {
    pattern:
      /\b(emmotoka|motoka|gari|magari)\b/gi,
    replacement: 'emmotoka',
    weight: 2.6,
  },
  {
    pattern:
      /\b(oyagala ki|unataka nini|wataka nini)\b/gi,
    replacement: 'oyagala ki',
    weight: 3.2,
  },
  {
    pattern:
      /\b(okumanya|kujua|nataka kujua|njagala okumanya)\b/gi,
    replacement: 'njagala okumanya',
    weight: 3.0,
  },
  {
    pattern:
      /\b(ssente mmeka|sente meka|pesa ngapi|shilingi ngapi|silingi mmeka)\b/gi,
    replacement: 'ssente mmeka',
    weight: 3.4,
  },
  {
    pattern:
      /\b(silingi|shilingi|shillings)\b/gi,
    replacement: 'silingi',
    weight: 2.0,
  },

  // Company & Device Brand ASR Mis-hearing Repairs (so mic input nails Samsung, Camon, Tecno, etc.)
  {
    pattern: /\b(dell xps|del xps|dell ex ps|dell express|del express|deo xps)\b/gi,
    replacement: 'Dell XPS',
    weight: 1.0,
  },
  {
    pattern: /\b(some song|sam sang|samusangi|samsang|sam sung|samsong)\b/gi,
    replacement: 'Samsung',
    weight: 1.2,
  },
  {
    pattern: /\b(tecno common|techno camon|techno common|tekno kamon|tekino kamoni|tecno carmen|tecno cannon)\b/gi,
    replacement: 'Tecno Camon',
    weight: 1.4,
  },
  {
    pattern: /\b(kamon|kamoni|carmen|camoon)\b/gi,
    replacement: 'Camon',
    weight: 1.0,
  },
  {
    pattern: /\b(techno|tekno|tekino|take no)\b/gi,
    replacement: 'Tecno',
    weight: 1.0,
  },
  {
    pattern: /\b(in phoenix|infiniks|inifinikisi|infinite)\b/gi,
    replacement: 'Infinix',
    weight: 1.0,
  },
  {
    pattern: /\b(optic tech|opti tech|optiteki|oputiteki|of tech)\b/gi,
    replacement: 'OptiTech',
    weight: 1.2,
  },
  {
    pattern: /\b(my breezy|mabel easy|mabilizi|mabirisi)\b/gi,
    replacement: 'Mabirizi',
    weight: 1.4,
  },
  {
    pattern: /\b(ayifoni|eye phone|i phone)\b/gi,
    replacement: 'iPhone',
    weight: 1.0,
  },
  {
    pattern: /\b(makibuku|mac book|make book)\b/gi,
    replacement: 'MacBook',
    weight: 1.0,
  },

  // Ugandan polite markers (Luglish)
  { pattern: /\b(sebo|say bow|sabo|sseboo)\b/gi, replacement: 'ssebo', weight: 2.2 },
  { pattern: /\b(nyabo|nya bow|nyabbo|nnyabo)\b/gi, replacement: 'nnyabo', weight: 2.2 },
  { pattern: /\b(bamby|bambie|bambi)\b/gi, replacement: 'bambi', weight: 2.0 },
];

// 2. Swahili-to-Luganda word cognate map (applied ONLY when user is in Luganda mode or Luganda context is active)
const SWAHILI_TO_LUGANDA_COGNATES: Record<string, string> = {
  pesa: 'ssente',
  hela: 'ssente',
  duka: 'edduuka',
  maduka: 'amaduuka',
  bei: 'bbeeyi',
  ghali: 'bbeeyi nnene',
  rahisi: 'bbeeyi ntono',
  ngapi: 'mmeka',
  wapi: 'wa',
  rangi: 'langi',
  sana: 'nnyo',
  kabisa: 'ddala',
  onyesha: 'ndaga',
  vitu: 'ebintu',
  kitu: 'ekintu',
  saa: 'ssaawa',
  leo: 'leero',
  kesho: 'enkya',
  jana: 'jjo',
  sasa: 'kati',
  haraka: 'mangu',
  punguza: 'okukendeeza',
  simu: 'essimu',
  namba: 'ennamba',
  nambari: 'ennamba',
  betri: 'batule',
  bateri: 'batule',
  chaja: 'chaja',
  laputopu: 'laptop',
  kompyuta: 'kompyuta',
  ndio: 'yee',
  ndiyo: 'yee',
  hapana: 'nedda',
  la: 'nedda',
  asante: 'webale',
  shukrani: 'webale nnyo',
  karibu: 'tukwanirizza',
  habari: 'oli otya',
  mambo: 'oli otya',
  nani: 'ani',
  gani: 'ki',
  nini: 'ki',
  vizuri: 'bulungi',
  mzuri: 'kirungi',
  nzuri: 'nungi',
  mpya: 'ekipya',
  kuukuu: 'ekikadde',
  nataka: 'njagala',
  ninataka: 'njagala',
  unataka: 'oyagala',
  kununua: 'okugula',
  nunua: 'gula',
  kuuza: 'okutunda',
  mnauza: 'mutunda',
  unauza: 'otunda',
  niko: 'ndi',
  mko: 'muli',
  iko: 'eri',
  ziko: 'ziri',
  kuna: 'waliwo',
  hakuna: 'tewali',
  tafadhali: 'bambi',
  pole: 'bambi',
  samahani: 'nsonyiwa',
  saidia: 'nnyamba',
  nisaidie: 'nnyamba',
  rafiki: 'mukwano',
  ndugu: 'mukwano',
  fedha: 'ssente',
  malipo: 'okusasula',
  kulipa: 'okusasula',
  nalipa: 'nsasula',
  kufungua: 'okuggulawo',
  kufunga: 'okuggalawo',
  leta: 'leeta',
  mnaleta: 'mutuusa',
  gari: 'emmotoka',
  ramani: 'maapu',
  barabara: 'kkubo',
  mwezi: 'omwezi',
  miezi: 'emyezi',
  mwaka: 'omwaka',
};

// 3. Core Luganda vocabulary used to score hypotheses & detect Luganda reliably
const LUGANDA_LEXICON = new Set([
  'oli', 'otya', 'wasuze', 'osiibye', 'muli', 'mutya', 'gyebale', 'webale', 'nnyo',
  'weraba', 'bulungi', 'kirungi', 'kale', 'sawa', 'ssebo', 'nyabo', 'nnyabo', 'bambi', 'yee', 'nedda',
  'musangibwa', 'edduuka', 'liri', 'wa', 'maapu', 'ndaga', 'ebintu', 'ekintu', 'amasimu', 'ekyuma',
  'ebyuma', 'kompyuta', 'mutunda', 'mulina', 'tulina', 'ki', 'egula', 'mmeka', 'bbeeyi', 'ssente', 'sente',
  'sinna', 'sirina', 'ntono', 'okukendeeza', 'batule', 'eri', 'biri', 'etya', 'chaja', 'ejja',
  'erimu', 'mutuusa', 'mukkiriza', 'okuwanyisa', 'oluganda', 'yogera', 'oyogera', 'njogera',
  'twogere', 'nsobola', 'osobola', 'okukebera', 'kya', 'mazima', 'kituufu', 'nnyamba', 'nkuyambe', 'ani',
  'ssaawa', 'muggulawo', 'nsasula', 'ntya', 'essimu', 'yessimu', 'ennamba', 'kiriwo', 'eriwo',
  'eriyo', 'weri', 'biriwo', 'langi', 'erangi', 'njagala', 'oyagala', 'kugula', 'okugula', 'mbuulira',
  'ebikwata', 'obulamu', 'mpya', 'ekipya', 'ekikadde', 'gyendi', 'ndi', 'tuusa', 'leeta',
  'tukwanirizza', 'tewali', 'buzibu', 'nsonyiwa', 'totya', 'leero', 'kati', 'mangu', 'mukwano',
  'emmotoka', 'silingi', 'okumanya', 'muliwo', 'ddala', 'wabula', 'era', 'oba', 'nga', 'nze',
]);

/**
 * Bantu Phonetic Skeletonizer:
 * Collapses the exact acoustic confusions that occur between Luganda and Swahili/English ASR:
 * - r <-> l  (bulungi / burungi, webale / webare, egula / egura, muli / muri)
 * - ty / ti / ch / ky -> c  (otya / otia / ocha, mutya / mucha, kya / cha, ntya / ncha)
 * - gy / ge / j -> j  (gyebale / jebale, gyendi / jendi, ejja / eja)
 * - ny / ni -> ny  (nnyo / nio / nyo, nnyamba / niamba)
 * - repeated consonants & vowels collapsed (mmeka -> meka, ssente -> sente, edduuka -> eduka)
 */
export function bantuPhoneticKey(word: string): string {
  return word
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/r/g, 'l')
    .replace(/ty|ti(?=[aeiou])|ch|ky/g, 'c')
    .replace(/gy|dj/g, 'j')
    .replace(/ni(?=[aeiou])/g, 'ny')
    .replace(/([a-z])\1+/g, '$1');
}

// Canonical Luganda targets pre-indexed with their Bantu phonetic skeleton
const LUGANDA_CANONICAL_TARGETS: Array<{ key: string; canonical: string; minLen: number }> = [
  'musangibwa',
  'egula',
  'mmeka',
  'bbeeyi',
  'ssente',
  'sinna',
  'sirina',
  'edduuka',
  'webale',
  'wasuze',
  'osiibye',
  'gyebale',
  'bulungi',
  'kirungi',
  'batule',
  'chaja',
  'ndaga',
  'maapu',
  'ebintu',
  'amasimu',
  'kompyuta',
  'mutunda',
  'mulina',
  'mutuusa',
  'mukkiriza',
  'okuwanyisa',
  'okukendeeza',
  'oluganda',
  'yogera',
  'twogere',
  'weraba',
  'nsobola',
  'okukebera',
  'njagala',
  'kugula',
  'mbuulira',
  'ebikwata',
  'muggulawo',
  'ssaawa',
  'nsasula',
  'essimu',
  'ennamba',
  'kiriwo',
  'biriwo',
  'eriyo',
  'langi',
  'gyendi',
  'nnyamba',
  'kituufu',
  'mazima',
  'ekikadde',
  'obulamu',
  'otya',
  'mutya',
  'etya',
  'ntya',
  'nnyo',
  'ssebo',
  'nnyabo',
  'bambi',
  'nedda',
  'tukwanirizza',
  'tewali',
  'buzibu',
  'nsonyiwa',
  'nkuyambe',
  'oyagala',
  'emmotoka',
  'mukwano',
  'silingi',
  'okumanya',
  'ekipya',
  'eriwo',
  'muliwo',
  'leero',
  'mangu',
  'wabula',
].map((canonical) => ({
  key: bantuPhoneticKey(canonical),
  canonical,
  minLen: canonical.length <= 4 ? 3 : 4,
}));

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 99;
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

// Common English words that must NEVER be overwritten into Luganda by fuzzy single-word matching
const PROTECTED_ENGLISH_WORDS = new Set([
  'hello', 'there', 'where', 'which', 'what', 'when', 'while', 'with', 'without',
  'price', 'cost', 'much', 'many', 'money', 'cash', 'cheap', 'cheaper', 'budget',
  'phone', 'phones', 'laptop', 'laptops', 'dell', 'samsung', 'iphone', 'apple',
  'battery', 'charger', 'charge', 'screen', 'camera', 'memory', 'storage', 'specs',
  'color', 'colour', 'colors', 'colours', 'black', 'silver', 'white', 'blue',
  'location', 'located', 'address', 'shop', 'store', 'deliver', 'delivery', 'shipping',
  'warranty', 'original', 'genuine', 'fake', 'used', 'brand', 'condition', 'health',
  'catalog', 'catalogue', 'products', 'items', 'show', 'map', 'directions', 'open',
  'close', 'hours', 'morning', 'afternoon', 'evening', 'thanks', 'thank', 'goodbye',
  'please', 'help', 'about', 'trade', 'swap', 'discount', 'installment', 'available',
  'stock', 'today', 'tomorrow', 'kampala', 'uganda', 'english', 'speak', 'talk',
  'good', 'fine', 'great', 'nice', 'okay', 'cool', 'really', 'right', 'here', 'this',
  'that', 'your', 'have', 'dont', 'want', 'need', 'best', 'better', 'compare',
]);

function applySingleTranscriptRepair(
  raw: string,
  preferredLang: AgentLanguage
): {
  repaired: string;
  lugandaScore: number;
  wasRepaired: boolean;
} {
  let text = raw.trim().replace(/\s+/g, ' ');
  if (!text) return { repaired: '', lugandaScore: 0, wasRepaired: false };
  const originalLower = text.toLowerCase();

  let ruleScore = 0;
  let ruleHits = 0;
  for (const rule of LUGANDA_PHRASE_REPAIR_RULES) {
    if (rule.pattern.test(text)) {
      text = text.replace(rule.pattern, rule.replacement);
      ruleHits += 1;
      ruleScore += rule.weight ?? 2.5;
    }
  }

  const words = text.split(' ');
  let lexHits = 0;
  let cognateHits = 0;

  // First pass: count explicit Luganda lexicon hits already present
  for (const w of words) {
    const clean = w.toLowerCase().replace(/[^a-z]/g, '');
    if (clean && LUGANDA_LEXICON.has(clean)) {
      lexHits += 1;
    }
  }

  const lugandaActive = preferredLang === 'lg' || ruleHits > 0 || lexHits > 0;

  // Second pass: Bantu phonetic key reconstruction + Swahili cognate bridge
  const repairedWords = words.map((orig) => {
    const clean = orig.toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) return orig;
    if (LUGANDA_LEXICON.has(clean)) return orig;

    // Protect clear English words when user isn't in Luganda mode
    if (PROTECTED_ENGLISH_WORDS.has(clean)) {
      return orig;
    }

    // Swahili cognate -> Luganda (when Luganda mode or Luganda cues are active)
    if (lugandaActive && SWAHILI_TO_LUGANDA_COGNATES[clean]) {
      cognateHits += 1;
      lexHits += 1;
      return SWAHILI_TO_LUGANDA_COGNATES[clean];
    }

    // Bantu phonetic skeleton matching (exact key match or edit distance <= 1 for 5+ letter words)
    if (lugandaActive && clean.length >= 3) {
      const skel = bantuPhoneticKey(clean);
      // 1. Exact Bantu phonetic match (e.g. "burungi" -> "bulungi", "ocha" -> "otya", "egura" -> "egula", "webare" -> "webale")
      for (const target of LUGANDA_CANONICAL_TARGETS) {
        if (clean.length >= target.minLen && skel === target.key) {
          lexHits += 1;
          return target.canonical;
        }
      }
      // 2. Fuzzy 1-edit Bantu skeleton match for longer Luganda words (e.g. "musangiba" -> "musangibwa", "batuli" -> "batule")
      if (clean.length >= 5) {
        for (const target of LUGANDA_CANONICAL_TARGETS) {
          if (target.key.length >= 5 && editDistance(skel, target.key) <= 1) {
            lexHits += 1;
            return target.canonical;
          }
        }
      }
    }

    return orig;
  });

  // Re-run phrase rules once more after word-level Bantu normalization (e.g. "oli ocha" or "bei ngapi" -> "bbeeyi mmeka")
  let finalStr = repairedWords.join(' ').replace(/\s+/g, ' ').trim();
  for (const rule of LUGANDA_PHRASE_REPAIR_RULES) {
    if (rule.pattern.test(finalStr)) {
      finalStr = finalStr.replace(rule.pattern, rule.replacement);
    }
  }

  const totalLugandaScore = ruleScore + lexHits * 1.6 + cognateHits * 0.8;
  const wasRepaired = finalStr.toLowerCase() !== originalLower;

  return {
    repaired: finalStr,
    lugandaScore: totalLugandaScore,
    wasRepaired,
  };
}

/**
 * Evaluates up to 5 ASR alternatives, repairs Luganda / Bantu / Ugandan English transcripts,
 * and accurately detects whether the user is speaking Luganda — even if the UI started in UG-EN!
 */
export function decodeSpokenLugandaAndUgandan(
  alternatives: string[],
  preferredLang: AgentLanguage
): DecodedSpeechResult {
  const valid = alternatives.map((a) => String(a || '').trim()).filter(Boolean);
  if (valid.length === 0) {
    return {
      transcript: '',
      detectedLanguage: preferredLang,
      wasRepaired: false,
      lugandaScore: 0,
    };
  }

  const evaluated = valid.map((alt, idx) => {
    const res = applySingleTranscriptRepair(alt, preferredLang);
    const rankBias = Math.max(0, 0.55 - idx * 0.14);
    const totalScore =
      preferredLang === 'lg'
        ? res.lugandaScore * 1.6 + rankBias
        : res.lugandaScore >= 2.2
        ? res.lugandaScore * 1.25 + rankBias
        : rankBias;
    return { ...res, totalScore };
  });

  evaluated.sort((a, b) => b.totalScore - a.totalScore);
  const best = evaluated[0];
  const detectedLanguage: AgentLanguage =
    best.lugandaScore >= 2.2
      ? 'lg'
      : preferredLang === 'lg' && best.lugandaScore >= 1.2
      ? 'lg'
      : preferredLang;

  return {
    transcript: best.repaired || valid[0],
    detectedLanguage,
    wasRepaired: best.wasRepaired,
    lugandaScore: best.lugandaScore,
  };
}

/**
 * Convenience wrapper returning the cleanest repaired transcript string.
 */
export function repairLugandaAndUgandanTranscript(
  alternatives: string[],
  preferredLang: AgentLanguage
): string {
  return decodeSpokenLugandaAndUgandan(alternatives, preferredLang).transcript;
}

/**
 * Capitalizes a repaired voice transcript neatly for smooth display in messenger bubbles.
 */
export function formatSpokenTranscriptForDisplay(text: string): string {
  const cleaned = text.trim();
  if (!cleaned) return '';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

// ============================================================================
// UGANDAN ENGLISH & LUGANDA ACCENT VOICE SELECTION + PHONETIC TTS BRIDGE
// ============================================================================

const MALE_VOICE_NAME_RE =
  /\b(male|daniel|ryan|george|arthur|oliver|david|mark|james|guy|alex|fred|aaron|rishi|liam|christopher|eric|andrew|brian|rafiki|daudi|juma|eli|sam|tom|paul|peter|michael|thomas|william|henry|richard|alfie|lee|gordon)\b/i;

const FEMALE_VOICE_NAME_RE =
  /\b(female|serena|martha|libby|sonia|samantha|victoria|karen|moira|tessa|kate|amy|emma|jenny|aria|zira|hazel|susan|helen|fiona|claire|zuri|rehema|amina|neema|ava|allison|nicky|shelley)\b/i;

function pickWithGenderPreference(
  candidates: SpeechSynthesisVoice[],
  preferredGender?: 'male' | 'female',
  voiceSlot = 0
): SpeechSynthesisVoice | undefined {
  if (candidates.length === 0) return undefined;
  let matched = candidates;
  if (preferredGender === 'male') {
    const explicitMale = candidates.filter(
      (v) => MALE_VOICE_NAME_RE.test(v.name) && !FEMALE_VOICE_NAME_RE.test(v.name)
    );
    if (explicitMale.length > 0) {
      matched = explicitMale;
    } else {
      const nonFemale = candidates.filter((v) => !FEMALE_VOICE_NAME_RE.test(v.name));
      if (nonFemale.length > 0) matched = nonFemale;
    }
  } else if (preferredGender === 'female') {
    const explicitFemale = candidates.filter((v) => FEMALE_VOICE_NAME_RE.test(v.name));
    if (explicitFemale.length > 0) matched = explicitFemale;
  }
  const idx = voiceSlot > 0 ? voiceSlot % matched.length : 0;
  return matched[idx] || matched[0];
}

export function pickAccentVoice(
  pool: SpeechSynthesisVoice[],
  language: AgentLanguage,
  preferredVoiceURI?: string,
  preferredGender?: 'male' | 'female',
  voiceSlot = 0
): AccentVoiceSelection {
  const genderPitchOffset = preferredGender === 'male' ? -0.07 : preferredGender === 'female' ? 0.04 : 0;

  if (pool.length === 0) {
    return {
      voice: null,
      profileLabel: language === 'lg' ? 'Luganda Phonetic Voice' : 'Ugandan English Cadence',
      isBantuOrNativeLuganda: false,
      rate: language === 'lg' ? 0.98 : 1.0,
      pitch: Number(((language === 'lg' ? 0.98 : 0.97) + genderPitchOffset).toFixed(2)),
    };
  }

  if (preferredVoiceURI) {
    const exact = pool.find((v) => v.voiceURI === preferredVoiceURI);
    if (exact) {
      const langLow = exact.lang.toLowerCase();
      const isBantu = langLow.startsWith('lg') || langLow.startsWith('sw');
      return {
        voice: exact,
        profileLabel:
          language === 'lg'
            ? isBantu
              ? 'Luganda Accent Voice'
              : 'Luganda Adapted Voice'
            : 'Ugandan English Voice',
        isBantuOrNativeLuganda: isBantu,
        rate: language === 'lg' ? 0.98 : 1.0,
        pitch: Number(((language === 'lg' ? 0.98 : 0.97) + genderPitchOffset).toFixed(2)),
      };
    }
  }

  const findByLangRegex = (re: RegExp) =>
    pickWithGenderPreference(
      pool.filter((v) => re.test(v.lang)),
      preferredGender,
      voiceSlot
    );

  const findNaturalEnglishGb = () => {
    const gbVoices = pool.filter((v) => /en-gb/i.test(v.lang));
    if (gbVoices.length === 0) return undefined;
    if (preferredGender) {
      const genderMatch = pickWithGenderPreference(gbVoices, preferredGender, voiceSlot);
      if (genderMatch) return genderMatch;
    }
    const preferred = gbVoices.filter((v) =>
      /(daniel|serena|martha|libby|sonia|ryan|george|google uk|natural|enhanced)/i.test(v.name)
    );
    const list = preferred.length > 0 ? preferred : gbVoices;
    return list[voiceSlot % list.length] || list[0];
  };

  if (language === 'lg') {
    const nativeLg = findByLangRegex(/^lg/i);
    if (nativeLg) {
      return {
        voice: nativeLg,
        profileLabel: 'Native Luganda Voice',
        isBantuOrNativeLuganda: true,
        rate: 0.95,
        pitch: Number((1.0 + genderPitchOffset).toFixed(2)),
      };
    }

    const bantuSw = findByLangRegex(/^sw/i);
    if (bantuSw) {
      return {
        voice: bantuSw,
        profileLabel: 'Luganda · East African Bantu Voice',
        isBantuOrNativeLuganda: true,
        rate: 0.94,
        pitch: Number((0.99 + genderPitchOffset).toFixed(2)),
      };
    }

    const eaEn = findByLangRegex(/^en-(ug|ke|tz|rw)/i);
    if (eaEn) {
      return {
        voice: eaEn,
        profileLabel: 'Luganda · East African Accent',
        isBantuOrNativeLuganda: false,
        rate: 0.91,
        pitch: Number((0.98 + genderPitchOffset).toFixed(2)),
      };
    }

    const afEn = findByLangRegex(/^en-(za|ng|gh)/i);
    if (afEn) {
      return {
        voice: afEn,
        profileLabel: 'Luganda · African Accent',
        isBantuOrNativeLuganda: false,
        rate: 0.91,
        pitch: Number((0.98 + genderPitchOffset).toFixed(2)),
      };
    }

    const gbEn = findNaturalEnglishGb();
    if (gbEn) {
      return {
        voice: gbEn,
        profileLabel: 'Luganda Phonetic · Commonwealth',
        isBantuOrNativeLuganda: false,
        rate: 0.9,
        pitch: Number((0.97 + genderPitchOffset).toFixed(2)),
      };
    }

    const anyEn = findByLangRegex(/^en/i) || pool[0];
    return {
      voice: anyEn,
      profileLabel: 'Luganda Phonetic · Local Voice',
      isBantuOrNativeLuganda: false,
      rate: 0.9,
      pitch: Number((0.97 + genderPitchOffset).toFixed(2)),
    };
  }

  // Ugandan English Accent Profile
  const ugEn = findByLangRegex(/^en-ug/i);
  if (ugEn) {
    return {
      voice: ugEn,
      profileLabel: 'Ugandan English Voice',
      isBantuOrNativeLuganda: false,
      rate: 0.96,
      pitch: Number((0.98 + genderPitchOffset).toFixed(2)),
    };
  }

  const eaEn = findByLangRegex(/^en-(ke|tz|rw)/i);
  if (eaEn) {
    return {
      voice: eaEn,
      profileLabel: 'Ugandan · East African English',
      isBantuOrNativeLuganda: false,
      rate: 0.96,
      pitch: Number((0.98 + genderPitchOffset).toFixed(2)),
    };
  }

  const afEn = findByLangRegex(/^en-(ng|gh|za)/i);
  if (afEn) {
    return {
      voice: afEn,
      profileLabel: 'Ugandan · African English',
      isBantuOrNativeLuganda: false,
      rate: 0.95,
      pitch: Number((0.97 + genderPitchOffset).toFixed(2)),
    };
  }

  const gbEn = findNaturalEnglishGb();
  if (gbEn) {
    return {
      voice: gbEn,
      profileLabel: 'Ugandan English · Commonwealth',
      isBantuOrNativeLuganda: false,
      rate: 0.95,
      pitch: Number((0.97 + genderPitchOffset).toFixed(2)),
    };
  }

  const anyEn = findByLangRegex(/^en/i) || pool[0];
  return {
    voice: anyEn,
    profileLabel: 'Ugandan English Cadence',
    isBantuOrNativeLuganda: false,
    rate: 0.95,
    pitch: Number((0.97 + genderPitchOffset).toFixed(2)),
  };
}

// Ordered Luganda -> clear syllable pronunciation bridge ONLY used when an English voice reads Luganda
const LUGANDA_TO_CLEAR_SPEECH_MAP: Array<[RegExp, string]> = [
  [/\bOli otya\b/gi, 'Oh-lee oh-tyah'],
  [/\bWasuze otya\b/gi, 'Wah-soo-zeh oh-tyah'],
  [/\bOsiibye otya\b/gi, 'Oh-see-byeh oh-tyah'],
  [/\bMuli mutya\b/gi, 'Moo-lee moo-tyah'],
  [/\bGyebale ko\b/gi, 'Jeh-bah-leh koh'],
  [/\bGyebale\b/gi, 'Jeh-bah-leh'],
  [/\bWebale nnyo\b/gi, 'Weh-bah-leh nyoh'],
  [/\bWebale\b/gi, 'Weh-bah-leh'],
  [/\bWeraba\b/gi, 'Weh-rah-bah'],
  [/\bTukwanirizza\b/gi, 'Too-kwah-nee-ree-zah'],
  [/\bTewali buzibu\b/gi, 'Teh-wah-lee boo-zee-boo'],
  [/\bBulungi nnyo\b/gi, 'Boo-loon-gee nyoh'],
  [/\bBulungi\b/gi, 'Boo-loon-gee'],
  [/\bKirungi\b/gi, 'Kee-roon-gee'],
  [/\bMusangibwa\b/gi, 'Moo-sah-ngee-bwah'],
  [/\bEsangibwa\b/gi, 'Eh-sah-ngee-bwah'],
  [/\bTusangibwa\b/gi, 'Too-sah-ngee-bwah'],
  [/\bEdduuka\b/gi, 'Eh-doo-kah'],
  [/\bDduuka\b/gi, 'Doo-kah'],
  [/\bEgula\b/gi, 'Eh-goo-lah'],
  [/\bMmeka\b/gi, 'Meh-kah'],
  [/\bBbeeyi\b/gi, 'Beh-yee'],
  [/\bSsente\b/gi, 'Sen-teh'],
  [/\bSente\b/gi, 'Sen-teh'],
  [/\bSinna\b/gi, 'See-nah'],
  [/\bSirina\b/gi, 'See-ree-nah'],
  [/\bNtono\b/gi, 'Ntoh-noh'],
  [/\bNdaga\b/gi, 'Ndah-gah'],
  [/\bMaapu\b/gi, 'Mah-poo'],
  [/\bEbintu\b/gi, 'Eh-been-too'],
  [/\bEbyuma\b/gi, 'Eh-byoo-mah'],
  [/\bEkyuma\b/gi, 'Eh-choo-mah'],
  [/\bAmasimu\b/gi, 'Ah-mah-see-moo'],
  [/\bBatule\b/gi, 'Bah-too-leh'],
  [/\bChaja\b/gi, 'Chah-jah'],
  [/\bOluganda\b/gi, 'Oh-loo-gah-ndah'],
  [/\bOlungereza\b/gi, 'Oh-loo-ngeh-reh-zah'],
  [/\bNjogera\b/gi, 'Njoh-geh-rah'],
  [/\bMbuuza\b/gi, 'Mboo-zah'],
  [/\bKyonna\b/gi, 'Choh-nah'],
  [/\bNsobola\b/gi, 'Nsoh-boh-lah'],
  [/\bOkukulaga\b/gi, 'Oh-koo-koo-lah-gah'],
  [/\bOkukuyamba\b/gi, 'Oh-koo-koo-yah-mbah'],
  [/\bOkukebera\b/gi, 'Oh-koo-keh-beh-rah'],
  [/\bOkuddamu\b/gi, 'Oh-koo-dah-moo'],
  [/\bOkukendeeza\b/gi, 'Oh-koo-ken-deh-zah'],
  [/\bOkuwanyisa\b/gi, 'Oh-koo-wah-nyee-sah'],
  [/\bMukkiriza\b/gi, 'Moo-kee-ree-zah'],
  [/\bMutuusa\b/gi, 'Moo-too-sah'],
  [/\bNze\b/gi, 'Nzeh'],
  [/\bYee\b/gi, 'Yeh'],
  [/\bKale\b/gi, 'Kah-leh'],
  [/\bSawa\b/gi, 'Sah-wah'],
  [/\bSsebo\b/gi, 'Seh-boh'],
  [/\bNyabo\b/gi, 'Nyah-boh'],
  [/\bBambi\b/gi, 'Bahm-bee'],
  [/\bNdi\b/gi, 'Ndee'],
  [/\bMmande\b/gi, 'Mahn-deh'],
  [/\bLwomukaaga\b/gi, 'Lwoh-moo-kah-gah'],
  [/\bSilingi\b/gi, 'Shee-leen-gee'],
  [/\bMabirizi\b/gi, 'Mah-bee-ree-zee'],
  [/\bKampala\b/gi, 'Kahm-pah-lah'],
  [/\bWakiso\b/gi, 'Wah-kee-soh'],
  [/\bEntebbe\b/gi, 'Ehn-teh-beh'],
];

export interface SpeechAccentOptions {
  articulation?: 'bantu_open' | 'balanced' | 'crisp';
  cadence?: 'measured' | 'natural' | 'brisk';
}

// Words that should NOT be Luganda-phoneticized when mixed into a Luganda sentence (brands, specs, English terms)
const NON_LUGANDA_TECH_TOKENS = new Set([
  'optitech', 'mobile', 'store', 'dell', 'xps', 'samsung', 'galaxy', 'ultra', 'iphone',
  'apple', 'macbook', 'laptop', 'laptops', 'phone', 'phones', 'core', 'intel', 'windows',
  'ssd', 'ram', 'nvme', 'gb', 'tb', 'usb', 'type', 'watt', 'watts', 'original', 'grade',
  'warranty', 'trade', 'in', 'catalogue', 'catalog', 'offline', 'ai', 'road', 'complex',
  'bank', 'uganda', 'city', 'square', 'whatsapp', 'money', 'mtn', 'airtel', 'cash',
  'monday', 'saturday', 'am', 'pm', 'level', 'shop', 'unit', 'battery', 'health', 'charger',
]);

/**
 * Rule-based Luganda CV open-syllable phoneticizer for ANY arbitrary Luganda word
 * (even brand-new words never seen in a fixed dictionary!).
 * Prevents English TTS engines from swallowing final `-e`/`-a`/`-o`/`-i` vowels
 * (e.g. turning `sente` into "sent", `kamu` into "cam-you", or `emitwalo` into gibberish).
 */
export function phoneticizeAnyLugandaWord(word: string): string {
  const match = word.match(/^([^a-zA-Z]*)([a-zA-Z'’]+)([^a-zA-Z]*)$/);
  if (!match) return word;
  const [, prefix, coreRaw, suffix] = match;
  const core = coreRaw.replace(/['’]/g, '');
  const lower = core.toLowerCase();

  if (lower.length < 3 || NON_LUGANDA_TECH_TOKENS.has(lower)) {
    return word;
  }

  // Only phoneticize words that look phonotactically Bantu/Luganda (end in a vowel a,e,i,o,u)
  if (!/[aeiou]$/.test(lower)) {
    return word;
  }

  // Collapse Luganda geminate consonants & normalize palatal clusters
  let w = lower
    .replace(/^nny/g, 'ny')
    .replace(/nny/g, 'ny')
    .replace(/([bcdfgkmnpstvz])\1+/g, '$1')
    .replace(/ky(?=[aeiou])/g, 'ch')
    .replace(/gy(?=[aeiou])/g, 'j');

  // Split into Bantu open CV syllables (optional consonant cluster + vowel(s))
  const syllables = w.match(/(?:mb|mp|nd|ng|nk|ns|nt|nz|ny|ch|bw|gw|kw|lw|mw|nw|sw|tw|zw|by|my|py|ty|[bcdfghjklmnpqrstvwxyz])?[aeiou]+/g);
  if (!syllables || syllables.length < 2) {
    return word;
  }

  // Map pure Bantu vowels to clear English-TTS readable phonetic syllables
  const spokenSyllables = syllables.map((syl) => {
    const m = syl.match(/^([^aeiou]*)([aeiou]+)$/);
    if (!m) return syl;
    const [, onset, vowels] = m;
    const v = vowels[0]; // pure Bantu vowel
    let vPhon = v;
    if (v === 'a') vPhon = 'ah';
    else if (v === 'e') vPhon = 'eh';
    else if (v === 'i') vPhon = 'ee';
    else if (v === 'o') vPhon = 'oh';
    else if (v === 'u') vPhon = 'oo';
    return `${onset}${vPhon}`;
  });

  return `${prefix}${spokenSyllables.join('-')}${suffix}`;
}

export function prepareSpeechForAccent(
  rawText: string,
  language: AgentLanguage,
  isBantuOrNativeLuganda: boolean,
  options?: SpeechAccentOptions
): string {
  const articulation = options?.articulation ?? 'bantu_open';
  const cadence = options?.cadence ?? 'measured';
  const currencyPhrase = language === 'lg' ? '$1 silingi za Uganda' : '$1 Uganda shillings';

  let text = rawText
    .replace(/\bUGX\s*([0-9][0-9,]*)/gi, currencyPhrase)
    .replace(/\bMoMo\b/g, 'Mobile Money')
    .replace(/\bMon\s*[–-]\s*Sat\b/gi, 'Monday to Saturday')
    .replace(/\bNVMe\b/g, 'N V M e')
    .replace(/\bSSD\b/g, 'S S D')
    .replace(/\bRAM\b/g, 'ram')
    .replace(/[·•|]/g, ', ')
    .replace(/\s*\n+\s*/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Apply natural Ugandan phrase-breath rhythm for measured cadence
  if (cadence === 'measured') {
    text = text.replace(/\s+(—|-)\s+/g, ', ');
  }

  if (language === 'lg') {
    if (isBantuOrNativeLuganda) {
      return text.replace(/\bMabirizi\b/gi, 'Mabirizi');
    }

    // Step 1: Curated high-clarity dictionary bridge for common Luganda words
    for (const [pattern, phonetic] of LUGANDA_TO_CLEAR_SPEECH_MAP) {
      text = text.replace(pattern, phonetic);
    }

    // Step 2: For any NEW Luganda words not in the curated table, apply open-syllable Bantu phoneticizer
    if (articulation === 'bantu_open' || articulation === 'balanced') {
      text = text
        .split(' ')
        .map((token) => {
          // Skip tokens already converted with hyphens by the curated table or containing digits
          if (token.includes('-') || /\d/.test(token)) return token;
          return phoneticizeAnyLugandaWord(token);
        })
        .join(' ');
    }

    text = text
      .replace(/\bnny/gi, 'ny')
      .replace(/([bcdfgkmstz])\1(?=[aeiou])/gi, '$1');
    return text;
  }

  // Ugandan English pronunciation touches for local place names & Luglish markers
  return text
    .replace(/\bMabirizi\b/gi, 'Mah-bee-ree-zee')
    .replace(/\bWakiso\b/gi, 'Wah-kee-soh')
    .replace(/\bWandegeya\b/gi, 'Wahn-deh-geh-yah')
    .replace(/\bEntebbe\b/gi, 'Ehn-teh-beh')
    .replace(/\bKampala\b/gi, 'Kahm-pah-lah')
    .replace(/\bSsebo\b/gi, 'Seh-boh')
    .replace(/\bNyabo\b/gi, 'Nyah-boh')
    .replace(/\bBambi\b/gi, 'Bahm-bee');
}
