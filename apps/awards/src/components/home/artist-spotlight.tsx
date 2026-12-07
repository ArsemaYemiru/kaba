import { Chip } from "@/components/brand/chip";
import { PortraitFallback } from "@/components/brand/fallback";
import { FitImage } from "@/components/site/fit-image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { isHonored, type SpotlightArtist } from "@/server/queries/artists";

type Labels = { legend: string; honoree: string; category: (c: string) => string };

const roles = (a: SpotlightArtist, l: Labels) => a.categories.filter((c) => c !== "OTHER").map(l.category);

function RoleChips({ items, size = "md" }: { items: string[]; size?: "sm" | "md" }) {
  if (!items.length) return null;
  return (
    <div className={cn("flex flex-wrap", size === "sm" ? "gap-1.5 pt-1" : "gap-2 pt-1")}>
      {items.map((c) => (
        <span key={c} className={cn("inline-flex items-center rounded-full border border-line font-semibold text-muted-foreground", size === "sm" ? "bg-bg px-2.5 py-0.5 text-[0.6875rem]" : "bg-surface-2 px-3 py-1 text-xs")}>
          {c}
        </span>
      ))}
    </div>
  );
}

/**
 * Home artists spotlight: the first artist large in an arched portrait with their
 * short bio, then up to four more in a staggered portrait row.
 */
export function ArtistSpotlight({ artists, labels, am }: { artists: SpotlightArtist[]; labels: Labels; am: boolean }) {
  const [lead, ...rest] = artists;
  if (!lead) return null;
  const name = (a: SpotlightArtist) => (am && a.nameAm) || a.nameEn;
  const sub = (a: SpotlightArtist) => (am ? (a.nameAm ? a.nameEn : null) : a.nameAm);
  const bio = (am && lead.shortBioAm) || lead.shortBioEn;
  const badge = lead.isLegend ? labels.legend : isHonored(lead) ? labels.honoree : null;

  return (
    <>
      <article className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-gold/60 bg-surface p-6 md:p-8 lg:grid-cols-12">
        <Link href={`/artists/${lead.slug}`} className="block lg:col-span-5" tabIndex={-1} aria-hidden="true">
          <div className="relative mx-auto aspect-3/4 max-h-[420px] w-full max-w-sm overflow-hidden rounded-t-full rounded-b-xl border border-line bg-surface-2">
            {lead.portrait ? (
              <FitImage src={lead.portrait.url} alt="" blurDataUrl={lead.portrait.blurDataUrl} sizes="(min-width: 1024px) 384px, 90vw" />
            ) : (
              <PortraitFallback name={lead.nameEn} size="xl" />
            )}
          </div>
        </Link>
        <div className="flex flex-col items-start gap-4 lg:col-span-7">
          {badge ? <Chip variant="gold" className="uppercase">{badge}</Chip> : null}
          <div className="flex flex-col gap-1">
            <h3 className="font-editorial text-3xl leading-9 font-bold tracking-[-0.01em] md:text-5xl md:leading-[3.375rem]">
              <Link href={`/artists/${lead.slug}`} className="hover:text-gold">
                {name(lead)}
              </Link>
            </h3>
            {sub(lead) ? <p className="text-xl font-bold text-gold">{sub(lead)}</p> : null}
          </div>
          {bio ? <p className="max-w-prose text-base leading-relaxed text-pretty text-muted-foreground">{bio}</p> : null}
          <RoleChips items={roles(lead, labels)} />
        </div>
      </article>

      {rest.length ? (
        <ul className="grid grid-cols-2 items-start gap-x-4 gap-y-8 pt-4 sm:gap-6 lg:grid-cols-4">
          {rest.slice(0, 4).map((a, i) => (
            <li key={a.id} className={cn(i % 2 === 1 && "lg:mt-8")}>
              <Link href={`/artists/${a.slug}`} className="group flex flex-col gap-4">
                <div className="relative aspect-3/4 overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-200 group-hover:border-gold/70">
                  <div className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
                    {a.portrait ? (
                      <FitImage src={a.portrait.url} alt={a.portrait.alt || name(a)} blurDataUrl={a.portrait.blurDataUrl} sizes="(min-width: 1024px) 25vw, 50vw" />
                    ) : (
                      <PortraitFallback name={a.nameEn} size="lg" />
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-editorial text-xl leading-7 font-semibold transition-colors group-hover:text-gold sm:text-2xl sm:leading-[1.875rem]">{name(a)}</h3>
                  {sub(a) ? <p className="text-sm text-gold">{sub(a)}</p> : null}
                  <RoleChips items={roles(a, labels)} size="sm" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
