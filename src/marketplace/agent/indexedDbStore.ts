import type {
  ConversationContextState,
  SellerKnowledgePackage,
  UnansweredQuestionItem,
} from './types';

const DB_NAME = 'rukora_automated_agent_db_v1';
const DB_VERSION = 3;

const STORE_PACKAGES = 'knowledgePackages';
const STORE_INDEX = 'invertedIndex';
const STORE_UNANSWERED = 'unansweredQueue';
const STORE_SESSIONS = 'conversationSessions';

export interface InvertedIndexEntry {
  id: string; // `${sellerId}::${token}`
  sellerId: string;
  token: string;
  docIds: string[];
}

// Lightweight in-memory fallback when running in non-browser Node tests or restricted iframes
const memoryStore = {
  packages: new Map<string, SellerKnowledgePackage>(),
  index: new Map<string, InvertedIndexEntry>(),
  unanswered: new Map<string, UnansweredQuestionItem>(),
  sessions: new Map<string, ConversationContextState>(),
};

let dbPromise: Promise<IDBDatabase | null> | null = null;

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

export function openAgentDatabase(): Promise<IDBDatabase | null> {
  if (!hasIndexedDb()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;

        if (!db.objectStoreNames.contains(STORE_PACKAGES)) {
          db.createObjectStore(STORE_PACKAGES, { keyPath: 'sellerId' });
        }

        if (!db.objectStoreNames.contains(STORE_INDEX)) {
          const idxStore = db.createObjectStore(STORE_INDEX, { keyPath: 'id' });
          idxStore.createIndex('by_seller', 'sellerId', { unique: false });
          idxStore.createIndex('by_token', 'token', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORE_UNANSWERED)) {
          const uStore = db.createObjectStore(STORE_UNANSWERED, { keyPath: 'id' });
          uStore.createIndex('by_seller', 'sellerId', { unique: false });
          uStore.createIndex('by_status', 'status', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
          db.createObjectStore(STORE_SESSIONS, { keyPath: 'sessionKey' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

function txPromise<T>(
  db: IDBDatabase,
  storeName: string,
  mode: IDBTransactionMode,
  runner: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = runner(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// ============================================================================
// KNOWLEDGE PACKAGES (ISOLATED PER SELLER)
// ============================================================================

export async function getSellerPackageFromDb(
  sellerId: string
): Promise<SellerKnowledgePackage | null> {
  const db = await openAgentDatabase();
  if (!db) return memoryStore.packages.get(sellerId) ?? null;

  try {
    const record = await txPromise<SellerKnowledgePackage | undefined>(
      db,
      STORE_PACKAGES,
      'readonly',
      (store) => store.get(sellerId)
    );
    return record ?? null;
  } catch {
    return memoryStore.packages.get(sellerId) ?? null;
  }
}

export async function saveSellerPackageToDb(pkg: SellerKnowledgePackage): Promise<void> {
  const serialized = JSON.stringify(pkg);
  const sizedPkg: SellerKnowledgePackage = {
    ...pkg,
    packageSizeBytes: serialized.length,
  };
  memoryStore.packages.set(pkg.sellerId, sizedPkg);

  const db = await openAgentDatabase();
  if (!db) return;

  try {
    await txPromise(db, STORE_PACKAGES, 'readwrite', (store) => store.put(sizedPkg));
    await rebuildSellerInvertedIndex(db, sizedPkg);
    await enforceCacheLimit(db, 12);
  } catch {
    // Memory fallback remains populated
  }
}

export async function deleteSellerPackageFromDb(sellerId: string): Promise<void> {
  memoryStore.packages.delete(sellerId);
  for (const key of Array.from(memoryStore.index.keys())) {
    if (key.startsWith(`${sellerId}::`)) memoryStore.index.delete(key);
  }

  const db = await openAgentDatabase();
  if (!db) return;

  try {
    await txPromise(db, STORE_PACKAGES, 'readwrite', (store) => store.delete(sellerId));
    await clearSellerInvertedIndex(db, sellerId);
  } catch {
    // Ignore cleanup errors
  }
}

export async function listCachedSellerIds(): Promise<string[]> {
  const db = await openAgentDatabase();
  if (!db) return Array.from(memoryStore.packages.keys());

  try {
    const all = await txPromise<SellerKnowledgePackage[]>(db, STORE_PACKAGES, 'readonly', (store) =>
      store.getAll()
    );
    return all.map((p) => p.sellerId);
  } catch {
    return Array.from(memoryStore.packages.keys());
  }
}

async function enforceCacheLimit(db: IDBDatabase, maxSellers: number): Promise<void> {
  try {
    const all = await txPromise<SellerKnowledgePackage[]>(db, STORE_PACKAGES, 'readonly', (store) =>
      store.getAll()
    );
    if (all.length <= maxSellers) return;
    const sorted = [...all].sort((a, b) => a.lastSyncedAt - b.lastSyncedAt);
    const toRemove = sorted.slice(0, all.length - maxSellers);
    for (const stale of toRemove) {
      await txPromise(db, STORE_PACKAGES, 'readwrite', (store) => store.delete(stale.sellerId));
      await clearSellerInvertedIndex(db, stale.sellerId);
    }
  } catch {
    // Non-critical cache eviction
  }
}

// ============================================================================
// INVERTED TOKEN INDEX (SCOPED BY SELLER ID FOR FAST LOOKUP)
// ============================================================================

function extractIndexTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

async function clearSellerInvertedIndex(db: IDBDatabase, sellerId: string): Promise<void> {
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_INDEX, 'readwrite');
      const store = tx.objectStore(STORE_INDEX);
      const index = store.index('by_seller');
      const req = index.openCursor(IDBKeyRange.only(sellerId));
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function rebuildSellerInvertedIndex(
  db: IDBDatabase,
  pkg: SellerKnowledgePackage
): Promise<void> {
  const tokenMap = new Map<string, Set<string>>();

  const addDoc = (docId: string, text: string) => {
    const tokens = extractIndexTokens(text);
    for (const t of tokens) {
      let set = tokenMap.get(t);
      if (!set) {
        set = new Set<string>();
        tokenMap.set(t, set);
      }
      set.add(docId);
    }
  };

  for (const prod of pkg.products) {
    addDoc(
      `prod:${prod.productId}`,
      `${prod.name} ${prod.brand} ${prod.category} ${prod.condition} ${prod.description} ${prod.specs.join(' ')} ${prod.colours.join(' ')} ${prod.variants.join(' ')}`
    );
  }
  for (const qa of pkg.customQA) {
    addDoc(
      `qa:${qa.id}`,
      `${qa.question} ${qa.questionVariants.join(' ')} ${qa.answer} ${qa.answerLg || ''}`
    );
  }
  for (const intent of pkg.intents) {
    addDoc(
      `intent:${intent.id}`,
      `${intent.intent} ${intent.questionVariants.join(' ')} ${intent.synonyms.join(' ')}`
    );
  }

  await clearSellerInvertedIndex(db, pkg.sellerId);

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_INDEX, 'readwrite');
      const store = tx.objectStore(STORE_INDEX);
      for (const [token, docSet] of tokenMap.entries()) {
        const entry: InvertedIndexEntry = {
          id: `${pkg.sellerId}::${token}`,
          sellerId: pkg.sellerId,
          token,
          docIds: Array.from(docSet),
        };
        memoryStore.index.set(entry.id, entry);
        store.put(entry);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

// ============================================================================
// UNANSWERED QUESTIONS & ESCALATION QUEUE (ISOLATED PER SELLER)
// ============================================================================

export async function getUnansweredForSeller(
  sellerId: string
): Promise<UnansweredQuestionItem[]> {
  const db = await openAgentDatabase();
  if (!db) {
    return Array.from(memoryStore.unanswered.values())
      .filter((u) => u.sellerId === sellerId)
      .sort((a, b) => b.lastAskedAt - a.lastAskedAt);
  }

  try {
    return await new Promise<UnansweredQuestionItem[]>((resolve) => {
      const tx = db.transaction(STORE_UNANSWERED, 'readonly');
      const index = tx.objectStore(STORE_UNANSWERED).index('by_seller');
      const req = index.getAll(IDBKeyRange.only(sellerId));
      req.onsuccess = () => {
        const list = (req.result || []) as UnansweredQuestionItem[];
        resolve(list.sort((a, b) => b.lastAskedAt - a.lastAskedAt));
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function saveUnansweredQuestion(item: UnansweredQuestionItem): Promise<void> {
  memoryStore.unanswered.set(item.id, item);
  const db = await openAgentDatabase();
  if (!db) return;
  try {
    await txPromise(db, STORE_UNANSWERED, 'readwrite', (store) => store.put(item));
  } catch {
    // Memory fallback active
  }
}

export async function syncPendingEscalationsForSeller(sellerId: string): Promise<number> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 0;
  const items = await getUnansweredForSeller(sellerId);
  let synced = 0;
  for (const item of items) {
    if (item.status === 'pending_sync') {
      const updated: UnansweredQuestionItem = { ...item, status: 'queued_for_seller' };
      await saveUnansweredQuestion(updated);
      synced += 1;
    }
  }
  return synced;
}

// ============================================================================
// CONVERSATION CONTEXT PERSISTENCE
// ============================================================================

export async function getConversationContext(
  sessionKey: string
): Promise<ConversationContextState | null> {
  const db = await openAgentDatabase();
  if (!db) return memoryStore.sessions.get(sessionKey) ?? null;

  try {
    const rec = await txPromise<ConversationContextState | undefined>(
      db,
      STORE_SESSIONS,
      'readonly',
      (store) => store.get(sessionKey)
    );
    return rec ?? null;
  } catch {
    return memoryStore.sessions.get(sessionKey) ?? null;
  }
}

export async function saveConversationContext(ctx: ConversationContextState): Promise<void> {
  memoryStore.sessions.set(ctx.sessionKey, ctx);
  const db = await openAgentDatabase();
  if (!db) return;
  try {
    await txPromise(db, STORE_SESSIONS, 'readwrite', (store) => store.put(ctx));
  } catch {
    // Ignore storage error
  }
}

export async function clearConversationContext(sessionKey: string): Promise<void> {
  memoryStore.sessions.delete(sessionKey);
  const db = await openAgentDatabase();
  if (!db) return;
  try {
    await txPromise(db, STORE_SESSIONS, 'readwrite', (store) => store.delete(sessionKey));
  } catch {
    // Ignore
  }
}


