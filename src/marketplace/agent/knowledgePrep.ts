import { saveSellerPackageToDb } from './indexedDbStore';
import type { KnowledgeIntentRecord, SellerKnowledgePackage } from './types';

export interface GeminiPrepareResult {
  addedIntents: KnowledgeIntentRecord[];
  missingInfoPrompts: string[];
  updatedPackage: SellerKnowledgePackage;
}

/**
 * Calls server-side Gemini Knowledge Preparation Engine ONLY when a seller
 * initiates setup preparation or refreshes approved knowledge packs.
 * NEVER called during ordinary customer conversations!
 * All returned intents are tagged `auto_generated_awaiting_approval` until
 * explicitly reviewed and approved by the seller.
 */
export async function prepareKnowledgeWithGemini(
  pkg: SellerKnowledgePackage
): Promise<GeminiPrepareResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Internet connection is required to run Gemini knowledge preparation.');
  }

  const res = await fetch('/api/agent-prepare-knowledge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'prepare_package',
      sellerId: pkg.sellerId,
      businessProfile: pkg.businessProfile,
      products: pkg.products.slice(0, 20),
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Unable to prepare knowledge pack with Gemini right now.');
  }

  const now = Date.now();
  const rawIntents: any[] = Array.isArray(data.preparedIntents) ? data.preparedIntents : [];
  const addedIntents: KnowledgeIntentRecord[] = rawIntents
    .filter((item) => item && typeof item.answerTemplate === 'string' && item.answerTemplate.trim())
    .map((item, idx) => ({
      id: `${pkg.sellerId}::gemini::${now}::${idx}`,
      intent: String(item.intent || `prepared_faq_${idx + 1}`).slice(0, 60),
      sellerId: pkg.sellerId,
      language: 'both',
      questionVariants: Array.isArray(item.questionVariants)
        ? item.questionVariants.map((v: unknown) => String(v).trim()).filter(Boolean).slice(0, 8)
        : [],
      synonyms: Array.isArray(item.synonyms)
        ? item.synonyms.map((v: unknown) => String(v).trim().toLowerCase()).filter(Boolean).slice(0, 10)
        : [],
      answerTemplate: String(item.answerTemplate).trim(),
      answerTemplateLg:
        typeof item.answerTemplateLg === 'string' ? item.answerTemplateLg.trim() : undefined,
      requiredFields: Array.isArray(item.requiredFields)
        ? item.requiredFields.map((v: unknown) => String(v))
        : [],
      source: 'gemini_prepared',
      // Seller MUST approve before customers can receive auto-generated drafts
      verificationStatus: 'auto_generated_awaiting_approval',
      updatedAt: now,
    }));

  const missingInfoPrompts: string[] = Array.isArray(data.missingInfoPrompts)
    ? data.missingInfoPrompts.map((s: unknown) => String(s).trim()).filter(Boolean)
    : [];

  // Replace previous unapproved drafts while preserving all verified and seller-approved intents
  const keptIntents = pkg.intents.filter(
    (i) => i.verificationStatus !== 'auto_generated_awaiting_approval'
  );

  const mergedMissing = Array.from(new Set([...pkg.missingPolicyFields, ...missingInfoPrompts]));

  const updatedPackage: SellerKnowledgePackage = {
    ...pkg,
    version: pkg.version + 1,
    intents: [...keptIntents, ...addedIntents],
    missingPolicyFields: mergedMissing,
    lastGeminiPreparedAt: now,
  };

  await saveSellerPackageToDb(updatedPackage);

  return {
    addedIntents,
    missingInfoPrompts,
    updatedPackage,
  };
}

/**
 * Expands a single seller-authored Q&A into English & Luganda variants using Gemini.
 */
export async function expandSellerQAVariantsWithGemini(
  sellerId: string,
  question: string,
  answer: string
): Promise<{ questionVariants: string[]; answerLg: string }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Offline mode: variant expansion requires internet. You can still save your Q&A offline.');
  }

  const res = await fetch('/api/agent-prepare-knowledge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'expand_qa',
      sellerId,
      question,
      answer,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not generate English/Luganda variants right now.');
  }

  return {
    questionVariants: Array.isArray(data.questionVariants) ? data.questionVariants : [],
    answerLg: typeof data.answerLg === 'string' ? data.answerLg : '',
  };
}
