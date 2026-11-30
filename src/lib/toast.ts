export type ToastKind = 'success' | 'error' | 'info';

export type ToastPush = (kind: ToastKind, title: string, message?: string) => void;
