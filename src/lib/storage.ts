import type { TimeUnit, WorkflowState } from '@/types';
import { DELAY_UNITS } from '@/types';

const DRAFT_KEY = 'ampliflow.workflow-draft.v2';
const LEGACY_DRAFT_KEY = 'ampliflow.workflow-draft.v1';

/** Migrates older drafts that stored delays as `delayDays` only. */
function migrateLegacyNodes(state: WorkflowState): WorkflowState {
  return {
    ...state,
    nodes: state.nodes.map((node) => {
      if (node.delayAmount !== undefined && node.delayUnit) return node;
      if (node.delayDays === undefined) return node;
      const unit: TimeUnit = node.delayDays > 30 ? 'weeks' : 'days';
      const max = DELAY_UNITS.find((entry) => entry.value === unit)?.max ?? 30;
      return {
        ...node,
        delayAmount: Math.min(max, Math.max(1, node.delayDays)),
        delayUnit: unit,
      };
    }),
  };
}

export function loadDraft(): WorkflowState | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY) ?? window.localStorage.getItem(LEGACY_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkflowState;
    if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.connections)) {
      return null;
    }
    return migrateLegacyNodes(parsed);
  } catch {
    return null;
  }
}

export function saveDraft(state: WorkflowState): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable (private mode, quota) — saving is best-effort.
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore.
  }
}
