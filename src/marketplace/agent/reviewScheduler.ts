import type {
  KnowledgeIntentRecord,
  SellerKnowledgePackage,
  UnansweredQuestionItem,
} from './types';

export const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export interface ReviewScheduleStatus {
  isDue: boolean;
  nextReviewAt: number;
  hoursRemaining: number;
  totalPendingTasks: number;
  unansweredCount: number;
  awaitingApprovalCount: number;
  missingPolicyCount: number;
}

export interface PrioritizedReviewTask {
  id: string;
  type: 'unanswered_question' | 'awaiting_approval_intent' | 'missing_policy';
  priority: 'high' | 'medium' | 'normal';
  title: string;
  subtitle: string;
  askedCount?: number;
  unansweredItem?: UnansweredQuestionItem;
  draftIntent?: KnowledgeIntentRecord;
  policyField?: string;
}

export function getThreeDayReviewStatus(
  pkg: SellerKnowledgePackage,
  unansweredItems: UnansweredQuestionItem[],
  now = Date.now()
): ReviewScheduleStatus {
  const activeUnanswered = unansweredItems.filter(
    (u) => u.status === 'pending_sync' || u.status === 'queued_for_seller'
  );
  const awaitingApproval = pkg.intents.filter(
    (i) => i.verificationStatus === 'auto_generated_awaiting_approval'
  );
  const missingCount = pkg.missingPolicyFields.length;

  const anchor = pkg.lastReviewCompletedAt ?? pkg.lastSyncedAt;
  const nextReviewAt = anchor + THREE_DAYS_MS;
  const remainingMs = Math.max(0, nextReviewAt - now);
  const hoursRemaining = Math.ceil(remainingMs / (60 * 60 * 1000));

  const totalPendingTasks = activeUnanswered.length + awaitingApproval.length + missingCount;
  // Review is due when 72h elapsed since last completed review (or never completed and pending tasks exist)
  const isDue =
    totalPendingTasks > 0 &&
    (now >= nextReviewAt || !pkg.lastReviewCompletedAt);

  return {
    isDue,
    nextReviewAt,
    hoursRemaining,
    totalPendingTasks,
    unansweredCount: activeUnanswered.length,
    awaitingApprovalCount: awaitingApproval.length,
    missingPolicyCount: missingCount,
  };
}

export function buildPrioritizedReviewQueue(
  pkg: SellerKnowledgePackage,
  unansweredItems: UnansweredQuestionItem[]
): PrioritizedReviewTask[] {
  const tasks: PrioritizedReviewTask[] = [];

  // 1. Repeated / escalated unanswered customer questions first
  const pendingQuestions = unansweredItems
    .filter((u) => u.status === 'pending_sync' || u.status === 'queued_for_seller')
    .sort((a, b) => {
      if (b.askedCount !== a.askedCount) return b.askedCount - a.askedCount;
      if (a.escalationRequested !== b.escalationRequested) {
        return a.escalationRequested ? -1 : 1;
      }
      return b.lastAskedAt - a.lastAskedAt;
    });

  for (const item of pendingQuestions) {
    tasks.push({
      id: `task-q-${item.id}`,
      type: 'unanswered_question',
      priority: item.askedCount >= 2 || item.escalationRequested ? 'high' : 'medium',
      title: item.question,
      subtitle: `${item.askedCount}x asked${item.productName ? ` · Product: ${item.productName}` : ''} · ${item.status === 'pending_sync' ? 'Saved offline (pending sync)' : 'Queued for seller'}`,
      askedCount: item.askedCount,
      unansweredItem: item,
    });
  }

  // 2. Gemini-prepared drafts awaiting seller approval
  const drafts = pkg.intents.filter(
    (i) => i.verificationStatus === 'auto_generated_awaiting_approval'
  );
  for (const draft of drafts) {
    tasks.push({
      id: `task-draft-${draft.id}`,
      type: 'awaiting_approval_intent',
      priority: 'medium',
      title: draft.questionVariants[0] || draft.intent,
      subtitle: 'Auto-generated draft awaiting your approval before customers can see it',
      draftIntent: draft,
    });
  }

  // 3. Missing business policy / store details
  for (const field of pkg.missingPolicyFields) {
    tasks.push({
      id: `task-policy-${field.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      type: 'missing_policy',
      priority: 'normal',
      title: `Missing business detail: ${field}`,
      subtitle: 'Add a verified answer so the agent never has to decline customer inquiries on this topic',
      policyField: field,
    });
  }

  return tasks;
}
