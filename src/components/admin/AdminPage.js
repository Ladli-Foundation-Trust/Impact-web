'use client';

import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function AdminPage({ title, intro, actions, children }) {
  return (
    <section className="container-x py-8">
      <Link href="/admin" className="inline-flex items-center gap-1 text-[13px] font-semibold text-light-text-muted hover:text-primary">
        <ArrowLeft size={14} /> Admin
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-extrabold tracking-[-0.8px] text-light-text">{title}</h1>
          {intro && <p className="mt-1 text-[14px] text-light-text-muted">{intro}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export const inputCls = 'w-full rounded-[10px] border border-light-border bg-white px-3 py-2 text-[14px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

export function Msg({ error, ok }) {
  if (error) return <p role="alert" className="rounded-lg bg-error/10 px-3 py-2 text-[13px] font-medium text-danger">{error}</p>;
  if (ok) return <p role="status" className="rounded-lg bg-success/15 px-3 py-2 text-[13px] font-medium text-light-text">{ok}</p>;
  return null;
}

export function Busy({ on, children, className, ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={on || props.disabled}
      className={cn(className?.includes('btn-primary') ? null : 'btn-secondary', 'px-4 py-2 text-[13px]', className)}
    >
      {on && <Loader2 size={14} className="animate-spin" />} {children}
    </button>
  );
}

export function Loading() {
  return (
    <div className="flex items-center gap-2 py-10 text-light-text-muted">
      <Loader2 size={18} className="animate-spin" /> Loading…
    </div>
  );
}
