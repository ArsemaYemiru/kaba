import { Newspaper } from "lucide-react";
import { MediaImage } from "@/components/site/media-image";
import { Link } from "@/i18n/navigation";
import { gradientFor } from "@/lib/gradient";
import { formatEat } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { MediaLite } from "@/server/queries/media";

export type SpreadPost = {
  slug: string;
  titleEn: string;
  titleAm: string | null;
  excerptEn: string | null;
  excerptAm: string | null;
  publishedAt: Date | null;
  tags: string[];
  cover: MediaLite | null;
};

function Story({ post, lead, am, fallbackTag }: { post: SpreadPost; lead: boolean; am: boolean; fallbackTag: string }) {
  const title = (am && post.titleAm) || post.titleEn;
  const excerpt = (am && post.excerptAm) || post.excerptEn;
  const tag = post.tags[0]?.replace(/-/g, " ") || fallbackTag;
  return (
    <Link href={`/news/${post.slug}`} className="group flex h-full flex-col gap-4 border-b border-line pb-6">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-surface-2">
        <div className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
          {post.cover ? (
            <MediaImage media={post.cover} fill sizes={lead ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 40vw, 100vw"} />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={{ background: gradientFor(post.titleEn).css }}>
              <Newspaper className="size-10 text-white/40" />
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        {post.publishedAt ? (
          <time dateTime={post.publishedAt.toISOString()} className="text-xs font-medium text-gold tabular-nums">
            {formatEat(post.publishedAt, "en-GB", { dateStyle: "medium" })}
          </time>
        ) : null}
        <span className="text-[0.6875rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">{tag}</span>
      </div>
      <h3 className={cn("font-editorial font-semibold text-balance transition-colors group-hover:text-gold", lead ? "text-[1.625rem] leading-8 md:text-4xl md:leading-[2.75rem]" : "text-2xl leading-[1.875rem]")}>{title}</h3>
      {excerpt ? <p className={cn("max-w-prose text-pretty text-muted-foreground", lead ? "text-base leading-relaxed" : "line-clamp-3 text-sm leading-relaxed")}>{excerpt}</p> : null}
    </Link>
  );
}

/** Latest news as an asymmetric spread: the lead story wide, the next ones stacked beside it. */
export function NewsSpread({ posts, am, fallbackTag }: { posts: SpreadPost[]; am: boolean; fallbackTag: string }) {
  const [lead, ...rest] = posts;
  if (!lead) return null;
  return (
    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
      <div className={rest.length ? "lg:col-span-7" : "lg:col-span-12"}>
        <Story post={lead} lead am={am} fallbackTag={fallbackTag} />
      </div>
      {rest.length ? (
        <div className="flex flex-col gap-8 lg:col-span-5">
          {rest.map((p) => (
            <Story key={p.slug} post={p} lead={false} am={am} fallbackTag={fallbackTag} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
