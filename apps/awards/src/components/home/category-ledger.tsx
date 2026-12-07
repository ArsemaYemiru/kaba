"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { CategoryIcon } from "@/components/awards/category-icons";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type LedgerCategory = {
  id: string;
  name: string;
  /** The other-language name, shown under the main one. */
  subName?: string | null;
  description?: string | null;
  icon: string;
  countLabel: string;
  href: string;
};

const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The edition's categories as a numbered hairline ledger. Every row links to
 * its category. On large screens a sticky panel previews the row that is
 * hovered or focused (the first one to start with).
 */
export function CategoryLedger({ categories, viewLabel }: { categories: LedgerCategory[]; viewLabel: string }) {
  const [active, setActive] = useState(0);
  const current = categories[active] ?? categories[0]!;

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      {/* Showcase panel (large screens) */}
      <div aria-hidden="true" className="hidden min-h-[380px] flex-col justify-between gap-8 rounded-2xl border border-line bg-bg p-8 lg:sticky lg:top-28 lg:col-span-5 lg:flex">
        <div className="flex items-center justify-between">
          <span className="font-editorial text-5xl leading-none text-gold italic tabular-nums">{num(active)}</span>
          <span className="flex size-12 items-center justify-center rounded-full border border-gold/70 bg-surface-2 text-gold">
            <CategoryIcon name={current.icon} className="size-6" />
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-editorial text-4xl leading-[2.75rem] font-semibold text-balance">{current.name}</h3>
          {current.subName ? <p className="text-base font-semibold text-gold">{current.subName}</p> : null}
          {current.description ? <p className="pt-1 text-sm leading-relaxed text-pretty text-muted-foreground">{current.description}</p> : null}
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
          <span className="text-xs font-medium tracking-wide text-muted-foreground">{current.countLabel}</span>
          <Link tabIndex={-1} href={current.href} className="inline-flex items-center gap-1.5 text-[0.6875rem] font-bold tracking-[0.14em] text-gold uppercase hover:text-foreground">
            {viewLabel}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Ledger */}
      <ol className="flex flex-col border-t border-line lg:col-span-7">
        {categories.map((c, i) => (
          <li key={c.id}>
            <Link
              href={c.href}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className={cn(
                "group flex items-center justify-between gap-4 border-b border-line px-4 py-6 transition-colors duration-150 hover:bg-bg focus-visible:outline-offset-[-2px]",
                i === active && "lg:bg-bg/60",
              )}
            >
              <span className="flex min-w-0 items-baseline gap-6">
                <span className={cn("shrink-0 text-xs font-medium tabular-nums transition-colors group-hover:text-gold", i === active ? "text-gold" : "text-muted-foreground")}>{num(i)}</span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-editorial text-xl leading-7 font-semibold text-balance transition-colors group-hover:text-gold sm:text-2xl sm:leading-[1.875rem]">{c.name}</span>
                  {c.subName ? <span className="text-sm text-muted-foreground">{c.subName}</span> : null}
                  <span className="text-xs text-muted-foreground/80 lg:hidden">{c.countLabel}</span>
                </span>
              </span>
              <ArrowRight aria-hidden="true" className={cn("size-5 shrink-0 transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-gold", i === active ? "text-gold" : "text-muted-foreground")} />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
