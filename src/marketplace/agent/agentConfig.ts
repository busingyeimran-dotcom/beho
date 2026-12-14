export type AgentLanguage = 'en' | 'lg';

export type AgentEntrySource =
  | 'showroom_hub'
  | 'showroom_3d'
  | 'profile_buyer'
  | 'profile_seller'
  | 'product_detail'
  | 'direct';

export interface AgentNavigationContext {
  sellerId: string;
  sellerName?: string;
  productId?: string;
  productName?: string;
  productCategory?: string;
  showroomContext?: AgentEntrySource;
  preferredLanguage?: AgentLanguage;
  initialMode?: 'customer' | 'seller_manage';
}

export interface AgentDestinationResolution {
  mode: 'internal' | 'external' | 'unconfigured';
  href: string;
  externalUrl?: string;
  reason?: string;
  context: AgentNavigationContext;
}

/**
 * Single central configuration for the Automated Agent destination.
 * Always defaults to the built-in self-contained offline `#automated-agent` module
 * with zero required environment variables.
 */
export const AUTOMATED_AGENT_URL = '';

export const INTERNAL_AGENT_HASH_PREFIX = '#automated-agent';

export const DEFAULT_AGENT_SELLER_ID = 'seller-optitech';

export function buildAgentQueryString(context: AgentNavigationContext): string {
  const params = new URLSearchParams();
  params.set('sellerId', context.sellerId || DEFAULT_AGENT_SELLER_ID);
  if (context.sellerName) params.set('sellerName', context.sellerName);
  if (context.productId) params.set('productId', context.productId);
  if (context.productName) params.set('productName', context.productName);
  if (context.productCategory) params.set('category', context.productCategory);
  if (context.showroomContext) params.set('source', context.showroomContext);
  if (context.preferredLanguage) params.set('lang', context.preferredLanguage);
  if (context.initialMode) params.set('mode', context.initialMode);
  return params.toString();
}

export function buildInternalAgentHash(context: AgentNavigationContext): string {
  return `${INTERNAL_AGENT_HASH_PREFIX}?${buildAgentQueryString(context)}`;
}

/**
 * Resolves the shared Automated Agent destination for all marketplace entry points.
 * Validates external URLs safely (http/https only) and never invents a fake URL.
 */
export function resolveAgentDestination(
  context: AgentNavigationContext,
  overrideExternalUrl?: string
): AgentDestinationResolution {
  const configured = (overrideExternalUrl ?? AUTOMATED_AGENT_URL).trim();
  const internalHash = buildInternalAgentHash(context);

  if (!configured) {
    return {
      mode: 'internal',
      href: internalHash,
      context,
    };
  }

  try {
    const parsed = new URL(configured);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        mode: 'unconfigured',
        href: internalHash,
        reason: 'Configured AUTOMATED_AGENT_URL must use https:// or http://.',
        context,
      };
    }
    const qs = buildAgentQueryString(context);
    const sep = parsed.search ? '&' : '?';
    const fullUrl = `${parsed.toString()}${sep}${qs}`;
    return {
      mode: 'external',
      href: fullUrl,
      externalUrl: fullUrl,
      context,
    };
  } catch {
    return {
      mode: 'unconfigured',
      href: internalHash,
      reason: 'AUTOMATED_AGENT_URL is not a valid URL. Configure a valid agent destination.',
      context,
    };
  }
}

export function parseAgentHash(hash: string): AgentNavigationContext | null {
  if (!hash || !hash.startsWith(INTERNAL_AGENT_HASH_PREFIX)) return null;
  const qIndex = hash.indexOf('?');
  const params = new URLSearchParams(qIndex >= 0 ? hash.slice(qIndex + 1) : '');
  const langParam = params.get('lang');
  const modeParam = params.get('mode');
  const sourceParam = params.get('source');

  const validSources: AgentEntrySource[] = [
    'showroom_hub',
    'showroom_3d',
    'profile_buyer',
    'profile_seller',
    'product_detail',
    'direct',
  ];

  return {
    sellerId: params.get('sellerId') || DEFAULT_AGENT_SELLER_ID,
    sellerName: params.get('sellerName') || undefined,
    productId: params.get('productId') || undefined,
    productName: params.get('productName') || undefined,
    productCategory: params.get('category') || undefined,
    showroomContext: validSources.includes(sourceParam as AgentEntrySource)
      ? (sourceParam as AgentEntrySource)
      : 'direct',
    preferredLanguage: langParam === 'lg' ? 'lg' : 'en',
    initialMode: modeParam === 'seller_manage' ? 'seller_manage' : 'customer',
  };
}
