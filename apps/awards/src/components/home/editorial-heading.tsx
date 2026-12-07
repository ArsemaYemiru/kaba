import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Home section heading: small gold kicker over a Playfair headline, optional link on the right. */
export function EditorialHeading({
  id,
  kicker,
  title,
  action,
  children,
  className,
}: {
  id: string;
  kicker?: string;
  title: string;
  action?: { href: string; label: string };
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col justify-between gap-5 md:flex-row md:items-end", className)}>
      <div className="flex min-w-0 flex-col gap-1">
        {kicker ? <p className="text-[0.6875rem] font-bold tracking-[0.14em] text-gold uppercase">{kicker}</p> : null}
        <h2 id={id} className="font-editorial text-[1.625rem] leading-8 font-semibold tracking-[-0.01em] text-balance md:text-4xl md:leading-[2.75rem]">
          {title}
        </h2>
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-semibold text-gold transition-colors hover:bg-surface md:self-auto"
        >
          {action.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
      {children}
    </div>
  );
}

/** A full-width home band: alternating background, hairline bottom border, 7xl content column. */
export function Band({ id, labelledBy, tone = "bg", children, className }: { id?: string; labelledBy?: string; tone?: "bg" | "surface"; children: React.ReactNode; className?: string }) {
  // Without a heading of its own (e.g. a ComingSoon panel, itself a section) it's a plain wrapper.
  const Tag = labelledBy ? "section" : "div";
  return (
    <Tag id={id} aria-labelledby={labelledBy} className={cn("cv-auto scroll-mt-20 border-b border-line py-16 md:py-20", tone === "surface" ? "bg-surface" : "bg-bg", className)}>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 md:px-12">{children}</div>
    </Tag>
  );
}
