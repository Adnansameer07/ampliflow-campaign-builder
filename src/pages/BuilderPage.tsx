import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/FormField';
import { LaunchDialog } from '@/components/LaunchDialog';
import { PropertiesPanel } from '@/components/PropertiesPanel';
import { WorkflowCanvas } from '@/components/WorkflowCanvas';
import { clearDraft, loadDraft, saveDraft } from '@/lib/storage';
import { DEFAULT_WORKFLOW } from '@/lib/workflowData';
import type { NodeKind, WorkflowNode, WorkflowState } from '@/types';
import { NODE_CONFIG } from '@/types';
import type { ToastPush } from '@/lib/toast';

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface BuilderPageProps {
  push: ToastPush;
  autoSave: boolean;
}

export function BuilderPage({ push, autoSave }: BuilderPageProps) {
  const [workflow, setWorkflow] = useState<WorkflowState>(() => loadDraft() ?? DEFAULT_WORKFLOW);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [linkFromId, setLinkFromId] = useState<string | null>(null);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const pendingDeleteNode = useMemo(
    () => workflow.nodes.find((node) => node.id === pendingDeleteId) ?? null,
    [workflow.nodes, pendingDeleteId],
  );

  useEffect(() => {
    document.title = 'Ampliflow — Campaign Builder';
  }, []);

  useEffect(() => {
    if (!autoSave) return;
    const timer = window.setTimeout(() => saveDraft(workflow), 800);
    return () => window.clearTimeout(timer);
  }, [workflow, autoSave]);

  const selectedNode = useMemo(
    () => workflow.nodes.find((node) => node.id === selectedId) ?? null,
    [workflow.nodes, selectedId],
  );

  const connectedCount = useMemo(() => {
    if (!selectedId) return 0;
    return workflow.connections.filter((c) => c.from === selectedId || c.to === selectedId).length;
  }, [workflow.connections, selectedId]);

  const invalidNodes = useMemo(
    () =>
      workflow.nodes.filter((node) => {
        const config = NODE_CONFIG[node.kind];
        return (
          (config.hasMessage && node.message !== undefined && node.message.trim().length === 0) ||
          (node.subject !== undefined && node.subject.trim().length === 0)
        );
      }),
    [workflow.nodes],
  );

  const updateWorkflow = useCallback((updater: (current: WorkflowState) => WorkflowState) => {
    setWorkflow((current) => updater(current));
  }, []);

  const handleMoveNode = useCallback(
    (id: string, x: number, y: number) => {
      updateWorkflow((current) => ({
        ...current,
        nodes: current.nodes.map((node) => (node.id === id ? { ...node, x, y } : node)),
      }));
    },
    [updateWorkflow],
  );

  const handleChangeNode = useCallback(
    (id: string, patch: Partial<WorkflowNode>) => {
      updateWorkflow((current) => ({
        ...current,
        nodes: current.nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
      }));
    },
    [updateWorkflow],
  );

  const handleAddNode = useCallback(
    (kind: NodeKind) => {
      const config = NODE_CONFIG[kind];
      const newNode: WorkflowNode = {
        id: makeId('node'),
        kind,
        x: 320,
        y: 24 + workflow.nodes.length * 40,
        ...(config.hasMessage ? { message: '' } : {}),
        ...(config.hasSubject ? { subject: '', message: '' } : {}),
        ...(config.hasDelay ? { delayAmount: 2, delayUnit: 'days' as const } : {}),
        ...(config.hasAction ? { action: 'view' } : {}),
        ...(config.hasCondition ? { condition: 'accepted' } : {}),
      };
      const lastSelected = selectedId;
      updateWorkflow((current) => ({
        nodes: [...current.nodes, newNode],
        connections: lastSelected
          ? [
              ...current.connections.filter((c) => !(c.from === lastSelected && c.to === newNode.id)),
              { id: makeId('conn'), from: lastSelected, to: newNode.id },
            ]
          : current.connections,
      }));
      setSelectedId(newNode.id);
      push('success', 'Step added', `“${config.title}” was added to your workflow.`);
    },
    [workflow.nodes.length, selectedId, updateWorkflow, push],
  );

  const requestDeleteNode = useCallback((id: string) => {
    setPendingDeleteId(id);
  }, []);

  const confirmDeleteNode = useCallback(() => {
    const id = pendingDeleteId;
    if (!id) return;
    setPendingDeleteId(null);
    updateWorkflow((current) => ({
      nodes: current.nodes.filter((node) => node.id !== id),
      connections: current.connections.filter((c) => c.from !== id && c.to !== id),
    }));
    setSelectedId((current) => (current === id ? null : current));
    setLinkFromId((current) => (current === id ? null : current));
    push('info', 'Step removed', 'The step and its connections were deleted.');
  }, [pendingDeleteId, updateWorkflow, push]);

  const handleStartLink = useCallback((id: string) => {
    setLinkFromId((current) => (current === id ? null : id));
    setSelectedId(id);
  }, []);

  const handleCompleteLink = useCallback(
    (targetId: string) => {
      if (!linkFromId) return;
      const from = linkFromId;
      setLinkFromId(null);
      if (!targetId || targetId === from) return;
      updateWorkflow((current) => {
        const exists = current.connections.some((c) => c.from === from && c.to === targetId);
        const wouldCycle = current.connections.some((c) => c.from === targetId && c.to === from);
        if (exists || wouldCycle) return current;
        return {
          ...current,
          connections: [...current.connections, { id: makeId('conn'), from, to: targetId }],
        };
      });
      push('success', 'Steps connected');
    },
    [linkFromId, updateWorkflow, push],
  );

  const handleSaveDraft = useCallback(() => {
    saveDraft(workflow);
    push('success', 'Draft saved', 'Your workflow was saved to this browser.');
  }, [workflow, push]);

  const handleLaunch = useCallback(() => {
    if (invalidNodes.length > 0) {
      const config = NODE_CONFIG[invalidNodes[0].kind];
      push(
        'error',
        'Workflow needs attention',
        `“${config.title}” has empty fields — fill them in before launching.`,
      );
      setSelectedId(invalidNodes[0].id);
      return;
    }
    setLaunchOpen(true);
  }, [invalidNodes, push]);

  const handleConfirmLaunch = useCallback(() => {
    setLaunchOpen(false);
    setLaunched(true);
    push('success', 'Campaign launched', 'Running in simulation mode — no real outreach is sent.');
  }, [push]);

  const resetWorkflow = useCallback(() => {
    clearDraft();
    setWorkflow(DEFAULT_WORKFLOW);
    setSelectedId(null);
    setLaunched(false);
    push('info', 'Workflow reset', 'The default workflow was restored.');
  }, [push]);

  return (
    <div className="flex min-h-0 flex-1">
      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-6 py-3">
          <div className="ml-auto flex items-center gap-2">
  <button
    type="button"
    onClick={handleSaveDraft}
    className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-50"
  >
    Save Draft
  </button>
  <button
    type="button"
    onClick={handleLaunch}
    className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
  >
    Launch Campaign
  </button>
</div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              launched ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${launched ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {launched ? 'Live (simulation)' : 'Draft'}
          </span>
          <span className="text-xs text-gray-400">{workflow.nodes.length} steps in this sequence</span>
          <button
            type="button"
            onClick={resetWorkflow}
            className="text-xs font-medium text-gray-400 transition-colors hover:text-gray-600"
          >
            Reset workflow
          </button>
        </div>
        <WorkflowCanvas
          nodes={workflow.nodes}
          connections={workflow.connections}
          selectedId={selectedId}
          linkFromId={linkFromId}
          onSelect={setSelectedId}
          onMoveNode={handleMoveNode}
          onDeleteNode={requestDeleteNode}
          onStartLink={handleStartLink}
          onCompleteLink={handleCompleteLink}
          onAddNode={handleAddNode}
        />
      </main>
      <PropertiesPanel
        node={selectedNode}
        connectedCount={connectedCount}
        onChange={handleChangeNode}
        onDelete={requestDeleteNode}
        onStartLink={handleStartLink}
        onAddNode={handleAddNode}
        linkFromId={linkFromId}
      />
      <LaunchDialog
        open={launchOpen}
        stepCount={workflow.nodes.length}
        onCancel={() => setLaunchOpen(false)}
        onConfirm={handleConfirmLaunch}
      />
      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete this step?"
        body={`“${pendingDeleteNode ? NODE_CONFIG[pendingDeleteNode.kind].title : 'This step'}” and its connections will be removed from the workflow. This cannot be undone.`}
        confirmLabel="Delete step"
        danger
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={confirmDeleteNode}
      />
    </div>
  );
}
