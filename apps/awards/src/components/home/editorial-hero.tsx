import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { HeroVideo } from "@/components/brand/hero-video";
import fetaLogo from "@/components/brand/feta-logo.png";
import { FitImage } from "@/components/site/fit-image";
import type { MediaLite } from "@/server/queries/media";

/**
 * Home hero (editorial edition): typography column on the left, an arched
 * "stage" frame on the right holding the hero poster or video (else the Feta
 * emblem), and a hairline footer row with the edition's numbers.
 */
export function EditorialHero({
  kicker,
  subKicker,
  motto,
  edition,
  title,
  srTitle,
  taglineEn,
  taglineAm,
  actions,
  poster,
  videoUrl,
  frameCaption,
  stats,
  jump,
}: {
  kicker: string;
  subKicker?: string;
  /** The Feta Awards slogan (Amharic), with its meaning in small type below. */
  motto?: { am: string; meaning?: string };
  edition?: string;
  title: string;
  /** Read before the visible title, e.g. "Feta Awards (ፈታ) 2026". */
  srTitle: string;
  taglineEn: string;
  taglineAm?: string;
  actions: React.ReactNode;
  poster?: Pick<MediaLite, "url" | "alt" | "blurDataUrl"> | null;
  videoUrl?: string | null;
  frameCaption?: string;
  stats: string[];
  jump?: { href: string; label: string };
}) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line bg-bg">
      <div aria-hidden="true" className="glow-gold pointer-events-none absolute -top-1/3 right-0 size-[min(760px,120vw)] translate-x-1/4 opacity-70" />
      <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 py-14 sm:px-6 md:px-12 md:py-20 lg:min-h-[680px]">
        <div className="my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Typography */}
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs font-medium tracking-[0.2em] text-gold uppercase tabular-nums">{kicker}</span>
              {subKicker && subKicker.toLowerCase() !== kicker.toLowerCase() ? (
                <>
                  <span aria-hidden="true" className="inline-block h-px w-12 bg-line" />
                  <span className="text-[0.6875rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">{subKicker}</span>
                </>
              ) : null}
            </div>

            {motto ? (
              <p className="flex flex-col gap-1">
                <span lang="am" className="text-2xl leading-tight font-semibold text-gold md:text-3xl">
                  {motto.am}
                </span>
                {motto.meaning ? <span className="text-[0.6875rem] font-bold tracking-[0.2em] text-muted-foreground uppercase">{motto.meaning}</span> : null}
              </p>
            ) : null}

            <div className="flex flex-col gap-2">
              {edition ? <p className="font-editorial text-[1.625rem] leading-8 text-gold italic md:text-4xl md:leading-[2.75rem]">{edition}</p> : null}
              <h1 id="hero-title" className="font-editorial text-[2.5rem] leading-none font-bold tracking-[-0.02em] text-balance sm:text-6xl md:text-7xl">
                <span className="sr-only">{srTitle}: </span>
                {title}
              </h1>
            </div>

            <div className="flex max-w-prose flex-col gap-2 border-l border-gold/80 pl-6">
              <p className="text-base leading-relaxed text-pretty text-foreground">{taglineEn}</p>
              {taglineAm ? (
                <p lang="am" className="text-base leading-relaxed font-semibold text-gold">
                  {taglineAm}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">{actions}</div>
          </div>

          {/* Arched stage frame */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="w-full max-w-[19rem] sm:max-w-sm">
              <div className="rounded-t-full rounded-b-2xl border border-line bg-surface p-3">
                <div className="relative aspect-3/4 overflow-hidden rounded-t-full rounded-b-xl bg-surface-2">
                  {poster ? (
                    <FitImage src={poster.url} alt={poster.alt} blurDataUrl={poster.blurDataUrl} sizes="(min-width: 1024px) 384px, 304px" priority />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_50%_35%,color-mix(in_oklab,var(--gold)_18%,transparent),transparent_70%)]">
                      <Image src={fetaLogo} alt="" priority sizes="(min-width: 640px) 300px, 240px" className="w-[88%] mix-blend-lighten [mask-composite:intersect] [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent),linear-gradient(transparent,#000_7%,#000_93%,transparent)]" />
                    </div>
                  )}
                  {videoUrl ? <HeroVideo src={videoUrl} poster={poster?.url} /> : null}
                  <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-bg/90 via-transparent to-bg/20" />
                  {frameCaption ? (
                    <p className="absolute inset-x-0 bottom-0 p-6 text-center text-xs font-medium tracking-[0.2em] text-gold uppercase tabular-nums">{frameCaption}</p>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline footer row */}
        {stats.length || jump ? (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase tabular-nums">
              {stats.map((s, i) => (
                <span key={s} className="contents">
                  {i > 0 ? <span aria-hidden="true">·</span> : null}
                  <span>{s}</span>
                </span>
              ))}
            </p>
            {jump ? (
              <a href={jump.href} className="inline-flex items-center gap-1.5 text-[0.6875rem] font-bold tracking-[0.14em] text-gold uppercase transition-colors hover:text-foreground">
                {jump.label}
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
