import type { WorkflowState } from '@/types';

export const DEFAULT_WORKFLOW: WorkflowState = {
  nodes: [
    { id: 'n1', kind: 'start', x: 24, y: 24 },
    { id: 'n2', kind: 'visit-profile', x: 24, y: 178, action: 'view' },
    {
      id: 'n3',
      kind: 'connection-request',
      x: 24,
      y: 332,
      message:
        "Hi {{firstName}}, I came across your work at {{company}} and would love to connect.",
    },
    { id: 'n4', kind: 'wait', x: 24, y: 486, delayAmount: 2, delayUnit: 'days' },
    { id: 'n5', kind: 'check-connection', x: 24, y: 640 },
    {
      id: 'n6',
      kind: 'follow-up-message',
      x: 24,
      y: 794,
      message:
        "Thanks for connecting, {{firstName}}! Curious how your team handles {{topic}} — open to a quick chat?",
    },
  ],
  connections: [
    { id: 'c1', from: 'n1', to: 'n2' },
    { id: 'c2', from: 'n2', to: 'n3' },
    { id: 'c3', from: 'n3', to: 'n4' },
    { id: 'c4', from: 'n4', to: 'n5' },
    { id: 'c5', from: 'n5', to: 'n6' },
  ],
};
