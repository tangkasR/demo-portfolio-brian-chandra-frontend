const baseFieldCls =
  'min-h-10 w-full rounded-[var(--radius-sm)] border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 transition-colors duration-150 hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-ink-muted';

export const inputCls = baseFieldCls;

export const selectCls = `${baseFieldCls} cursor-pointer pr-9`;

export const textareaCls = `${baseFieldCls} min-h-[112px] resize-y leading-relaxed`;

export const numberInputCls = `${baseFieldCls} tabular-nums`;

export const labelCls = 'mb-1.5 block text-sm font-medium text-ink';

export const helperTextCls = 'mt-1.5 text-xs text-ink-muted';

export const errorCls = 'mt-1.5 text-xs font-medium text-danger';

const baseButtonCls =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 py-2 text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100';

export const buttonPrimaryCls = `${baseButtonCls} bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover`;

export const buttonSecondaryCls = `${baseButtonCls} border border-border-strong bg-surface text-ink hover:bg-surface-subtle active:bg-surface-subtle`;

export const buttonDangerCls = `${baseButtonCls} bg-danger text-danger-foreground hover:bg-danger/90 active:bg-danger/90`;

export const buttonDangerSubtleCls =
  'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-danger/35 bg-danger-soft px-3.5 py-2 text-sm font-medium text-danger transition-[background-color,border-color,color,transform] duration-150 hover:bg-danger/15 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100';
