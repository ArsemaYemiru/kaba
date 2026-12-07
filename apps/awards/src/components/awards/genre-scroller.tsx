"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "./category-icons";
import type { Progress } from "./trophy-canvas";
import { TrophyStage } from "./trophy-stage";

export type ScrollerGenre = {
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
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * The edition's genres floating past a pinned trophy, one at a time, alternating
 * left and right. One scroll loop sets each card's visibility (--e, from its
 * distance to the viewport centre) and the overall progress the trophy turns by.
 * Cards are plain visible links until hydration (no JS, crawlers); nothing
 * animates under prefers-reduced-motion.
 */
export function GenreScroller({ genres, modelUrl, title, viewLabel, dragHint }: { genres: ScrollerGenre[]; modelUrl: string | null; title: string; viewLabel: string; dragHint?: string }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef<number>(0) as Progress;
  const [anim, setAnim] = useState(false);
  const [still, setStill] = useState(true);
  const [load, setLoad] = useState(false);
  const [active, setActive] = useState(false);

  // Load the 3D model once near the viewport; render it only while visible.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const near = new IntersectionObserver(([e]) => e?.isIntersecting && (setLoad(true), near.disconnect()), { rootMargin: "400px 0px" });
    const seen = new IntersectionObserver(([e]) => setActive(!!e?.isIntersecting));
    near.observe(el);
    seen.observe(el);
    return () => (near.disconnect(), seen.disconnect());
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-genre]"));
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const box = el.getBoundingClientRect();
      progress.current = clamp01(-box.top / Math.max(1, box.height - vh));
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh * 0.6)));
        // Fully shown within ~30% of the screen height either side of the centre, easing
        // out beyond. Cards are ~46% of a screen apart, so the next card (other side) is
        // already about half in while this one is centred: never an empty stretch.
        const e = smooth(clamp01((1 - Math.abs(p)) / 0.5));
        card.style.setProperty("--p", p.toFixed(3));
        card.style.setProperty("--e", e.toFixed(3));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const apply = () => {
      const on = !calm.matches;
      setAnim(on);
      setStill(!on);
      if (on) update();
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    calm.addEventListener("change", apply);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      calm.removeEventListener("change", apply);
    };
  }, [progress]);

  return (
    <section ref={root} aria-labelledby="genres-title" data-anim={anim ? "on" : undefined} className="genre-scroller relative overflow-x-clip">
      <h2 id="genres-title" className="sr-only">
        {title}
      </h2>

      {/* Pinned centrepiece (below the 4rem site header). Only the 3D canvas takes pointer input (drag to turn). */}
      <div aria-hidden="true" className="pointer-events-none sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <div aria-hidden="true" className="glow-gold absolute top-1/2 left-1/2 size-[min(900px,130vw)] -translate-1/2 opacity-80" />
        <div className="absolute inset-0 opacity-40 lg:opacity-100">
          <TrophyStage modelUrl={modelUrl} progress={progress} still={still} load={load} active={active} hint={dragHint} />
        </div>
      </div>

      {/* Genres, scrolling over the stage. The list lets pointers through to the trophy; only the cards catch them. */}
      <ol className="pointer-events-none relative mx-auto -mt-[calc(100svh-4rem)] max-w-7xl px-4 pt-[18svh] pb-[30svh] sm:px-6 md:px-12">
        {genres.map((g, i) => {
          const left = i % 2 === 0;
          return (
            <li key={g.id} className={cn("flex min-h-[46svh] items-center", left ? "justify-start" : "justify-end")}>
              <Link
                href={g.href}
                data-genre
                style={{ "--dir": left ? -1 : 1 } as React.CSSProperties}
                className="genre-card group pointer-events-auto relative flex w-[86%] max-w-sm flex-col gap-4 overflow-hidden rounded-2xl border border-line bg-surface/80 p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-md transition-[border-color] duration-300 hover:border-gold/60 sm:p-7 lg:w-full"
              >
                <div aria-hidden="true" className="glow-gold absolute -top-16 -right-16 size-48 opacity-50 transition-opacity group-hover:opacity-100" />
                <div className="relative flex items-center justify-between">
                  <span className="font-editorial text-4xl leading-none text-gold italic tabular-nums">{num(i)}</span>
                  <span className="flex size-11 items-center justify-center rounded-full border border-gold/50 bg-bg/60 text-gold">
                    <CategoryIcon name={g.icon} className="size-5" />
                  </span>
                </div>
                <div className="relative flex flex-col gap-1">
                  <h3 className="font-editorial text-2xl leading-tight font-semibold text-balance transition-colors group-hover:text-gold sm:text-3xl">{g.name}</h3>
                  {g.subName ? <p className="text-sm font-semibold text-gold">{g.subName}</p> : null}
                  {g.description ? <p className="pt-1 text-sm leading-relaxed text-pretty text-muted-foreground">{g.description}</p> : null}
                </div>
                <div className="relative flex items-center justify-between gap-3 border-t border-line pt-4 text-xs">
                  <span className="text-muted-foreground">{g.countLabel}</span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 font-bold tracking-[0.14em] whitespace-nowrap text-gold uppercase">
                    {viewLabel}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
