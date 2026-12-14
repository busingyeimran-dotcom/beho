import type { AgentLanguage } from './agentConfig';

export type AnswerVerificationStatus =
  | 'verified'
  | 'seller_approved'
  | 'auto_generated_awaiting_approval'
  | 'missing_information'
  | 'outdated'
  | 'requires_clarification';

export type KnowledgeSourceType =
  | 'business_profile'
  | 'marketplace_catalogue'
  | 'showroom_card'
  | 'seller_qa'
  | 'gemini_prepared';

export interface SellerBusinessProfile {
  sellerId: string;
  businessName: string;
  handle: string;
  category: string;
  description: string;
  physicalLocation: string;
  serviceAreas: string[];
  openingHours?: string;
  contactPhone: string;
  contactWhatsapp?: string;
  contactEmail?: string;
  deliveryAvailable?: boolean;
  deliveryAreas?: string[];
  deliveryFees?: string;
  paymentMethods?: string[];
  paymentConditions?: string;
  returnPolicy?: string;
  exchangePolicy?: string;
  warrantyPolicy?: string;
  customerServiceNotes?: string;
  verified: boolean;
  rating?: number;
  reviewCount?: number;
  avatarUrl?: string;
  updatedAt: number;
}

export interface AgentProductFact {
  productId: string;
  sellerId: string;
  name: string;
  category: string;
  brand: string;
  description: string;
  specs: string[];
  priceUgx: number;
  priceFormatted: string;
  currency: 'UGX';
  variants: string[];
  colours: string[];
  sizes: string[];
  condition: string;
  availability: 'Available' | 'Limited Stock' | 'Out of Stock' | 'Confirm with Seller';
  stockQuantity?: number;
  warranty?: string;
  imageUrl?: string;
  relatedProductIds: string[];
  source: 'marketplace_catalogue' | 'showroom_card' | 'combined';
  showroomDetails?: {
    has3DShowroom: boolean;
    healthPercent?: number;
    refurbishedStatus?: string;
    refurbishedParts?: string[];
    includedCharger?: string;
    faultNotes?: string[];
    highlights?: string[];
    dimensions?: string;
    materials?: string;
  };
  updatedAt: number;
}

export interface KnowledgeIntentRecord {
  id: string;
  intent: string;
  sellerId: string;
  productId?: string;
  language: AgentLanguage | 'both';
  questionVariants: string[];
  synonyms: string[];
  answerTemplate: string;
  answerTemplateLg?: string;
  requiredFields: string[];
  source: KnowledgeSourceType;
  verificationStatus: AnswerVerificationStatus;
  updatedAt: number;
}

export interface SellerCustomQA {
  id: string;
  sellerId: string;
  productId?: string;
  question: string;
  questionVariants: string[];
  answer: string;
  answerLg?: string;
  language: AgentLanguage | 'both';
  verificationStatus: 'seller_approved' | 'auto_generated_awaiting_approval';
  createdAt: number;
  updatedAt: number;
}

export interface UnansweredQuestionItem {
  id: string;
  sellerId: string;
  productId?: string;
  productName?: string;
  question: string;
  language: AgentLanguage;
  askedCount: number;
  createdAt: number;
  lastAskedAt: number;
  status: 'pending_sync' | 'queued_for_seller' | 'answered' | 'skipped';
  sellerAnswer?: string;
  answeredAt?: number;
  escalationRequested: boolean;
}

export interface AgentVoiceSettings {
  enabled: boolean;
  language: AgentLanguage;
  voiceURI: string;
  rate: number; // 0.75 - 1.35
  pitch: number; // 0.8 - 1.2
  preset: 'friendly' | 'calm' | 'professional';
}

export interface SellerAgentSettings {
  isActive: boolean;
  agentName: string;
  greetingEn: string;
  greetingLg: string;
  preferredLanguage: AgentLanguage;
  voice: AgentVoiceSettings;
}

export interface SellerKnowledgePackage {
  sellerId: string;
  version: number;
  sourceSignature: string;
  businessProfile: SellerBusinessProfile;
  products: AgentProductFact[];
  intents: KnowledgeIntentRecord[];
  customQA: SellerCustomQA[];
  settings: SellerAgentSettings;
  lastSyncedAt: number;
  lastGeminiPreparedAt?: number;
  lastReviewCompletedAt?: number;
  packageSizeBytes: number;
  missingPolicyFields: string[];
}

export interface ConversationContextState {
  sessionKey: string;
  sellerId: string;
  activeProductId?: string;
  activeIntent?: string;
  mentionedAttributes: string[];
  recentProductIds: string[];
  language: AgentLanguage;
  updatedAt: number;
}

export type AgentRichCard =
  | {
      type: 'shop_map';
      businessName: string;
      address: string;
      landmarks: string[];
      openingHours?: string;
      contactPhone: string;
      contactWhatsapp?: string;
      coordinatesLabel: string;
    }
  | {
      type: 'product_showcase';
      title: string;
      subtitle?: string;
    };

export interface AgentMessageAttachment {
  id: string;
  name: string;
  kind: 'image' | 'file';
  sizeLabel: string;
  previewUrl?: string;
}

export interface AgentMessage {
  id: string;
  role: 'customer' | 'agent';
  text: string;
  attachments?: AgentMessageAttachment[];
  language: AgentLanguage;
  timestamp: number;
  matchedIntent?: string;
  confidence?: number;
  verificationStatus?: AnswerVerificationStatus;
  sourceLabel?: string;
  matchedProducts?: AgentProductFact[];
  richCard?: AgentRichCard;
  clarificationOptions?: Array<{ label: string; query: string; productId?: string }>;
  canEscalateToSeller?: boolean;
  escalatedQuestionId?: string;
  latencyMs?: number;
  isStaleWarning?: boolean;
}

export interface MatchResult {
  answer: string;
  intent: string;
  confidence: number;
  matchStage:
    | 'exact'
    | 'normalized'
    | 'variant'
    | 'synonym_keyword'
    | 'fts_index'
    | 'context_product'
    | 'clarification'
    | 'unknown';
  verificationStatus: AnswerVerificationStatus;
  sourceLabel: string;
  resolvedProduct?: AgentProductFact;
  matchedProducts: AgentProductFact[];
  richCard?: AgentRichCard;
  clarificationOptions?: Array<{ label: string; query: string; productId?: string }>;
  isStaleWarning?: boolean;
  repairedQuery?: string;
  updatedContext: ConversationContextState;
  latencyMs: number;
}
