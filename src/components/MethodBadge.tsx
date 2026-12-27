import type { HttpMethod } from '../types/docs';

const METHOD_STYLES: Record<HttpMethod, string> = {
  GET: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  POST: 'bg-indigo-500/12 text-indigo-700 border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  PUT: 'bg-amber-500/12 text-amber-700 border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  DELETE: 'bg-rose-500/12 text-rose-700 border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
};

export function MethodBadge({
  method,
  size = 'md',
}: {
  method: HttpMethod;
  size?: 'xs' | 'sm' | 'md';
}) {
  const sizeClass =
    size === 'xs'
      ? 'text-[10px] px-1.5 py-0.5 min-w-[42px] text-center'
      : size === 'sm'
      ? 'text-[11px] px-2 py-0.5'
      : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center justify-center font-mono font-semibold uppercase tracking-wide rounded border ${METHOD_STYLES[method]} ${sizeClass}`}
    >
      {method}
    </span>
  );
}
