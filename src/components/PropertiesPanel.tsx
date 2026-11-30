import { useMemo } from 'react';
import { ChevronRight, Settings2, Trash2, Link2, Plus, X } from 'lucide-react';
import type { NodeKind, TimeUnit, WorkflowNode } from '@/types';
import { DELAY_UNITS, MESSAGE_LIMIT, NODE_CONFIG, PROFILE_ACTIONS } from '@/types';
import { Field, PanelHeader, inputClass, textareaClass } from '@/components/FormField';

interface PropertiesPanelProps {
  node: WorkflowNode | null;
  connectedCount: number;
  onChange: (id: string, patch: Partial<WorkflowNode>) => void;
  onDelete: (id: string) => void;
  onStartLink: (id: string) => void;
  onAddNode: (kind: NodeKind) => void;
  linkFromId: string | null;
}

interface Validation {
  message?: string;
  subject?: string;
  delay?: string;
}

function validateNode(node: WorkflowNode): Validation {
  const errors: Validation = {};
  const config = NODE_CONFIG[node.kind];
  if (config.hasMessage && node.message !== undefined && node.message.trim().length === 0) {
    errors.message = 'Add a message or this step will be skipped when the campaign runs.';
  }
  if (node.subject !== undefined && node.subject.trim().length === 0) {
    errors.subject = 'Subject line cannot be empty.';
  }
  if (config.hasDelay) {
    const amount = node.delayAmount ?? node.delayDays ?? 0;
    if (!Number.isFinite(amount) || amount < 1) {
      errors.delay = 'The delay must be at least 1.';
    }
  }
  return errors;
}

export function PropertiesPanel({
  node,
  connectedCount,
  onChange,
  onDelete,
  onStartLink,
  onAddNode,
  linkFromId,
}: PropertiesPanelProps) {
  const validation = useMemo(() => (node ? validateNode(node) : {}), [node]);

  if (!node) {
    return (
      <aside className="hidden w-80 shrink-0 flex-col border-l border-gray-200 bg-white xl:flex">
        <PanelHeader title="Properties" subtitle="Select a step to edit" />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-100 bg-blue-50">
            <Settings2 className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900">No step selected</p>
          <p className="text-xs leading-5 text-gray-500">
            Click any card on the canvas to edit its message, timing, and behavior. Drag cards to rearrange your flow.
          </p>
        </div>
      </aside>
    );
  }

  const config = NODE_CONFIG[node.kind];
  const Icon = config.icon;
  const editable = node.kind !== 'start';
  const startLinking = linkFromId === node.id;
  const delayAmount = node.delayAmount ?? node.delayDays ?? 1;
  const delayUnit = node.delayUnit ?? 'days';
  const unitMax = DELAY_UNITS.find((entry) => entry.value === delayUnit)?.max ?? 30;

  const handleMessageChange = (raw: string) => {
    onChange(node.id, { message: raw.slice(0, MESSAGE_LIMIT) });
  };

  const handleDelayAmountChange = (raw: number) => {
    if (!Number.isFinite(raw)) return;
    const clamped = Math.min(unitMax, Math.max(1, Math.round(raw)));
    onChange(node.id, { delayAmount: clamped, delayDays: undefined });
  };

  const handleDelayUnitChange = (unit: TimeUnit) => {
    const nextMax = DELAY_UNITS.find((entry) => entry.value === unit)?.max ?? 30;
    onChange(node.id, {
      delayUnit: unit,
      delayAmount: Math.min(nextMax, delayAmount),
      delayDays: undefined,
    });
  };

  return (
    <aside className="hidden w-80 shrink-0 flex-col overflow-y-auto border-l border-gray-200 bg-white xl:flex">
      <PanelHeader title="Properties" subtitle={config.title} />

      <div className="space-y-5 px-5 pb-6">
        <div className={`flex items-center gap-3 rounded-xl border p-3.5 ${config.accentBg}`}>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm">
            <Icon className={`h-5 w-5 ${config.accent}`} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">{config.title}</p>
            <p className="text-xs text-gray-500">{connectedCount} connection{connectedCount === 1 ? '' : 's'}</p>
          </div>
        </div>

        {config.hasMessage && (
          <Field
            label="Message"
            hint={
              node.message !== undefined && node.message.length > 0
                ? `${MESSAGE_LIMIT - node.message.length} characters left. Use {{firstName}} or {{company}} to personalize.`
                : 'Use {{firstName}} or {{company}} to personalize.'
            }
            error={validation.message}
          >
            <textarea
              value={node.message ?? ''}
              onChange={(event) => handleMessageChange(event.target.value)}
              rows={4}
              maxLength={MESSAGE_LIMIT}
              className={textareaClass(Boolean(validation.message))}
              placeholder="Write your outreach message…"
            />
          </Field>
        )}

        {node.subject !== undefined && (
          <Field label="Subject line" error={validation.subject}>
            <input
              type="text"
              value={node.subject}
              onChange={(event) => onChange(node.id, { subject: event.target.value.slice(0, 120) })}
              className={`${inputClass(Boolean(validation.subject))} h-9`}
              placeholder="Email subject…"
            />
          </Field>
        )}

        {config.hasAction && (
          <Field label="Action" hint={PROFILE_ACTIONS.find((a) => a.value === node.action)?.description}>
            <select
              value={node.action ?? 'view'}
              onChange={(event) => onChange(node.id, { action: event.target.value })}
              className={`${inputClass(false)} h-9`}
            >
              {PROFILE_ACTIONS.map((action) => (
                <option key={action.value} value={action.value}>
                  {action.label}
                </option>
              ))}
            </select>
          </Field>
        )}

        {config.hasDelay && (
          <Field label="Delay" hint="How long to pause before the next step runs." error={validation.delay}>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={unitMax}
                value={delayAmount}
                onChange={(event) => handleDelayAmountChange(Number(event.target.value))}
                className={`${inputClass(Boolean(validation.delay))} h-9 w-20`}
              />
              <select
                value={delayUnit}
                onChange={(event) => handleDelayUnitChange(event.target.value as TimeUnit)}
                className={`${inputClass(false)} h-9 flex-1`}
              >
                {DELAY_UNITS.map((unit) => (
                  <option key={unit.value} value={unit.value}>
                    {unit.label}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="range"
              min={1}
              max={unitMax}
              value={delayAmount}
              onChange={(event) => handleDelayAmountChange(Number(event.target.value))}
              className="mt-3 w-full accent-blue-600"
            />
          </Field>
        )}

        {config.hasCondition && (
          <Field label="Branch condition" hint="Choose how this step branches.">
            <select
              value={node.condition ?? 'accepted'}
              onChange={(event) => onChange(node.id, { condition: event.target.value })}
              className={`${inputClass(false)} h-9`}
            >
              <option value="accepted">Connection accepted</option>
              <option value="pending">Still pending</option>
              <option value="any">Either way</option>
            </select>
          </Field>
        )}

        {editable && !config.hasMessage && !config.hasAction && !config.hasDelay && !config.hasCondition && node.subject === undefined && (
          <Field label="Configuration">
            <p className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5 text-xs leading-5 text-gray-500">
              This step runs automatically and has no editable settings.
            </p>
          </Field>
        )}

        <div className="space-y-2 border-t border-gray-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Actions</p>
          <button
            type="button"
            onClick={() => onStartLink(node.id)}
            className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              startLinking
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {startLinking ? <X className="h-4 w-4" /> : <Link2 className="h-4 w-4 text-gray-400" />}
            {startLinking ? 'Cancel connecting' : 'Connect to another step'}
          </button>
          <div className="relative">
            <details className="group">
              <summary className="flex w-full cursor-pointer list-none items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
                <Plus className="h-4 w-4 text-gray-400" /> Add step after this
                <ChevronRight className="ml-auto h-3.5 w-3.5 text-gray-400 transition-transform group-open:rotate-90" />
              </summary>
              <div className="absolute left-0 right-0 z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                {(Object.keys(NODE_CONFIG) as NodeKind[])
                  .filter((kind) => kind !== 'start')
                  .map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => onAddNode(kind)}
                      className="block w-full px-3 py-1.5 text-left text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      {NODE_CONFIG[kind].title}
                    </button>
                  ))}
              </div>
            </details>
          </div>
          {node.kind !== 'start' && (
            <button
              type="button"
              onClick={() => onDelete(node.id)}
              className="flex w-full items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" /> Delete step
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
