import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { MoreHorizontal, Plus, Trash2, GripVertical, Link2, X } from 'lucide-react';
import type { NodeKind, WorkflowConnection, WorkflowNode } from '@/types';
import { NODE_CONFIG, formatDelay } from '@/types';

export const NODE_WIDTH = 260;
export const NODE_HEIGHT = 120;

const CONNECTION_COLOR = '#93b4f8';

interface CanvasProps {
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  selectedId: string | null;
  linkFromId: string | null;
  onSelect: (id: string | null) => void;
  onMoveNode: (id: string, x: number, y: number) => void;
  onDeleteNode: (id: string) => void;
  onStartLink: (id: string) => void;
  onCompleteLink: (id: string) => void;
  onAddNode: (kind: NodeKind) => void;
}

interface DragState {
  id: string;
  offsetX: number;
  offsetY: number;
}

export function WorkflowCanvas({
  nodes,
  connections,
  selectedId,
  linkFromId,
  onSelect,
  onMoveNode,
  onDeleteNode,
  onStartLink,
  onCompleteLink,
  onAddNode,
}: CanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pan] = useState({ x: 0, y: 0 });
  const [showAddMenu, setShowAddMenu] = useState(false);
  const gradientId = useId();

  const nodeById = new Map(nodes.map((node) => [node.id, node]));

  const handlePointerDown = useCallback(
    (event: React.PointerEvent, node: WorkflowNode) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      dragRef.current = {
        id: node.id,
        offsetX: event.clientX - rect.left - pan.x - node.x,
        offsetY: event.clientY - rect.top - pan.y - node.y,
      };
      setDragging(true);
      onSelect(node.id);
      (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    },
    [pan, onSelect],
  );

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!drag || !rect) return;
      onMoveNode(
        drag.id,
        Math.max(0, Math.round(event.clientX - rect.left - pan.x - drag.offsetX)),
        Math.max(0, Math.round(event.clientY - rect.top - pan.y - drag.offsetY)),
      );
    };
    const stop = () => setDragging(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', stop);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', stop);
    };
  }, [dragging, pan, onMoveNode]);

  const maxBottom = nodes.reduce(
    (max, node) => Math.max(max, node.y + NODE_HEIGHT + 40),
    0,
  );
  const maxRight = nodes.reduce(
    (max, node) => Math.max(max, node.x + NODE_WIDTH + 60),
    0,
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={canvasRef}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) {
            onSelect(null);
            setMenuFor(null);
            onCompleteLink('');
          }
        }}
        className="workflow-grid relative min-h-0 flex-1 overflow-auto"
      >
        <div
          className="relative"
          style={{ width: maxRight + pan.x + 80, height: maxBottom + pan.y + 80, minWidth: '100%' }}
        >
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            <defs>
              <marker
                id={`${gradientId}-arrow`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 9 5 L 0 9" fill="none" stroke={CONNECTION_COLOR} strokeWidth="1.8" strokeLinecap="round" />
              </marker>
            </defs>
            {connections.map((connection) => {
              const from = nodeById.get(connection.from);
              const to = nodeById.get(connection.to);
              if (!from || !to) return null;
              const x1 = from.x + pan.x + NODE_WIDTH / 2;
              const y1 = from.y + pan.y + NODE_HEIGHT;
              const x2 = to.x + pan.x + NODE_WIDTH / 2;
              const y2 = to.y + pan.y;
              const midY = y1 + Math.max(24, (y2 - y1) / 2);
              return (
                <path
                  key={connection.id}
                  d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                  fill="none"
                  stroke={CONNECTION_COLOR}
                  strokeWidth="2"
                  strokeLinecap="round"
                  markerEnd={`url(#${gradientId}-arrow)`}
                />
              );
            })}
          </svg>

          {nodes.map((node) => (
            <WorkflowCard
              key={node.id}
              node={node}
              panX={pan.x}
              panY={pan.y}
              selected={node.id === selectedId}
              linking={node.id === linkFromId}
              menuOpen={node.id === menuFor}
              onPointerDown={handlePointerDown}
              onMenuToggle={() =>
                setMenuFor((current) => (current === node.id ? null : node.id))
              }
              onDelete={() => {
                onDeleteNode(node.id);
                setMenuFor(null);
              }}
              onStartLink={() => onStartLink(node.id)}
            />
          ))}
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
        {showAddMenu ? (
          <div className="flex w-72 flex-col rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl shadow-gray-300/40">
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <p className="text-xs font-semibold text-gray-500">Add a step</p>
              <button
                type="button"
                onClick={() => setShowAddMenu(false)}
                className="rounded p-0.5 text-gray-400 hover:text-gray-600"
                aria-label="Close step menu"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {(Object.keys(NODE_CONFIG) as NodeKind[])
              .filter((kind) => kind !== 'start')
              .map((kind) => {
                const config = NODE_CONFIG[kind];
                const Icon = config.icon;
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      onAddNode(kind);
                      setShowAddMenu(false);
                    }}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-gray-50"
                  >
                    <span className={`flex h-7 w-7 items-center justify-center rounded-md border ${config.accentBg}`}>
                      <Icon className={`h-3.5 w-3.5 ${config.accent}`} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-gray-900">{config.title}</span>
                      <span className="block truncate text-xs text-gray-400">{config.description}</span>
                    </span>
                  </button>
                );
              })}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddMenu(true)}
            className="flex items-center gap-2 rounded-full bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-gray-400/40 transition-all hover:bg-gray-800 hover:shadow-xl active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" /> Add Step
          </button>
        )}
      </div>

      {linkFromId && (
        <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-medium text-blue-700 shadow-sm">
          <Link2 className="mr-1.5 inline h-3 w-3" />
          Now click another card to connect it — or the empty canvas to cancel
        </div>
      )}
    </div>
  );
}

interface WorkflowCardProps {
  node: WorkflowNode;
  panX: number;
  panY: number;
  selected: boolean;
  linking: boolean;
  menuOpen: boolean;
  onPointerDown: (event: React.PointerEvent, node: WorkflowNode) => void;
  onMenuToggle: () => void;
  onDelete: () => void;
  onStartLink: () => void;
}

function WorkflowCard({
  node,
  panX,
  panY,
  selected,
  linking,
  menuOpen,
  onPointerDown,
  onMenuToggle,
  onDelete,
  onStartLink,
}: WorkflowCardProps) {
  const config = NODE_CONFIG[node.kind];
  const Icon = config.icon;
  const waitLabel =
    node.kind === 'wait' ? formatDelay(node.delayAmount ?? node.delayDays, node.delayUnit) : null;
  const description = waitLabel ? `${waitLabel} before continuing` : config.description;

  return (
    <div
      onPointerDown={(event) => onPointerDown(event, node)}
      style={{ left: node.x + panX, top: node.y + panY, width: NODE_WIDTH }}
      className={`absolute cursor-grab select-none rounded-xl border bg-white p-4 shadow-sm transition-shadow duration-150 active:cursor-grabbing ${
        selected
          ? 'border-blue-400 shadow-md shadow-blue-100 ring-2 ring-blue-100'
          : 'border-gray-200 hover:shadow-md hover:shadow-gray-200/70'
      } ${linking ? 'border-dashed border-indigo-400' : ''}`}
    >
      <div className="flex items-start gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${config.accentBg}`}>
          <Icon className={`h-4 w-4 ${config.accent}`} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-5 text-gray-900">{config.title}</p>
          {waitLabel ? (
            <p className="mt-0.5 truncate text-xs leading-4 text-gray-500">Wait {waitLabel}</p>
          ) : (
            <p className="mt-0.5 line-clamp-2 text-xs leading-4 text-gray-500">{description}</p>
          )}
        </div>
        <div className="relative">
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onMenuToggle}
            className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label={`Options for ${config.title}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-7 z-20 w-44 rounded-lg border border-gray-200 bg-white py-1 shadow-lg shadow-gray-300/40">
              <button
                type="button"
                onClick={onStartLink}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                <Link2 className="h-3.5 w-3.5 text-gray-400" /> Connect to step…
              </button>
              <button
                type="button"
                disabled={node.kind === 'start'}
                onClick={onDelete}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete step
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5 border-t border-gray-100 pt-2.5 text-[10px] font-medium uppercase tracking-wide text-gray-400">
        <GripVertical className="h-3 w-3" /> Drag to move
      </div>
    </div>
  );
}
