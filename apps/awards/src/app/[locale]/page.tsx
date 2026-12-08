import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, Trophy } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/brand/coming-soon";
import { Reveal } from "@/components/brand/reveal";
import { Ticker } from "@/components/brand/ticker";
import { HonoreeCard } from "@/components/awards/honoree-card";
import { KeyDates } from "@/components/awards/key-dates";
import { ArtistSpotlight } from "@/components/home/artist-spotlight";
import { CategoryLedger } from "@/components/home/category-ledger";
import { Band, EditorialHeading } from "@/components/home/editorial-heading";
import { EditorialHero } from "@/components/home/editorial-hero";
import { NewsSpread } from "@/components/home/news-spread";
import { MasonryGallery } from "@/components/site/masonry-gallery";
import { MediaImage } from "@/components/site/media-image";
import { VideoGrid } from "@/components/site/video-grid";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { spotlightArtists } from "@/server/queries/artists";
import { featuredHonorees, getCurrentEdition, getEdition } from "@/server/queries/awards";
import { galleryStrip } from "@/server/queries/gallery";
import { latestNews } from "@/server/queries/news";
import { getSettings } from "@/server/queries/settings";
import { highlightVideos } from "@/server/queries/videos";
import { JsonLd } from "@/components/site/json-ld";
import { eventLd, organizationLd } from "@/lib/structured-data";

/** Renders fully on the server before the first byte, like the [locale] layout (see its note). */
export const instant = false;


/**
 * Each section hydrates as its own task (React selective hydration), so one long
 * hydration task becomes many short ones (TBT, A-70). Content is already in the HTML.
 */
const Hydrate = ({ children }: { children: React.ReactNode }) => <Suspense fallback={null}>{children}</Suspense>;

/** Home (editorial edition): hero, the edition's categories ledger, featured honorees, artists spotlight, news, videos, gallery. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  await connection();
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, edition] = await Promise.all([getSettings(), getCurrentEdition()]);
  const [t, th, ta, tg, tc, full, featured, spotlight, videos, strip, news] = await Promise.all([
    getTranslations("home"),
    getTranslations("hero"),
    getTranslations("artist"),
    getTranslations("gallery"),
    getTranslations("category"),
    edition ? getEdition(edition.slug) : null,
    edition ? featuredHonorees(settings.featured.nomineeIds) : [],
    spotlightArtists(settings.featured.artistIds),
    highlightVideos(6),
    galleryStrip(8),
    latestNews(3),
  ]);

  const poster = settings.hero.posterId ? settings.media[settings.hero.posterId] : (edition?.heroMedia ?? undefined);
  const heroVideo = settings.hero.videoId ? settings.media[settings.hero.videoId] : undefined;
  const sponsors = settings.sponsors.filter((s) => settings.media[s.logoId]);
  const categories = full?.categories ?? [];
  const honorees = full?.honorees ?? 0;
  const am = locale === "am";

  const actions = edition ? (
    <>
      <Button asChild size="lg">
        <Link href={`/awards/${edition.slug}`}>
          {th("seeHonorees")} <ArrowRight />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href="/artists">{th("browseArtists")}</Link>
      </Button>
    </>
  ) : (
    <Button asChild size="lg">
      <Link href="/artists">
        {th("browseArtists")} <ArrowRight />
      </Link>
    </Button>
  );

  const stats = edition ? [t("categoryCount", { count: categories.length }), t("honoringCount", { count: honorees })] : [];

  return (
    <>
      <JsonLd data={organizationLd({ logoUrl: settings.branding.logoId ? settings.media[settings.branding.logoId]?.url : null, sameAs: Object.values(settings.social).filter((v): v is string => !!v), email: settings.contact.email })} />
      {edition && eventLd(edition) ? <JsonLd data={eventLd(edition)} /> : null}
      <EditorialHero
        kicker={edition?.venue ? `${edition.venue} · ${edition.year}` : t("heroKicker", { year: edition?.year ?? "" }).trim()}
        subKicker={edition ? (am && edition.nameAm) || edition.nameEn : undefined}
        motto={{ am: t("slogan"), meaning: t("sloganMeaning") }}
        edition={edition ? t("heroEdition", { year: edition.year }) : undefined}
        title={t("heroTitle")}
        srTitle={`Feta Awards (ፈታ)${edition ? ` ${edition.year}` : ""}`}
        taglineEn={settings.hero.taglineEn}
        taglineAm={settings.hero.taglineAm}
        actions={actions}
        poster={poster}
        videoUrl={heroVideo?.url}
        frameCaption={edition ? `${edition.year} · ፈታ` : undefined}
        stats={stats}
        jump={edition && categories.length ? { href: "#awards", label: t("exploreCategories") } : undefined}
      />
      {settings.ticker.length ? <Ticker items={settings.ticker} label={t("heroKicker", { year: edition?.year ?? "" })} /> : null}

      {!edition ? (
        <Band>
          <ComingSoon icon={Trophy} label={t("comingSoon")} title={t("noEditionTitle")} body={t("noEditionBody")} />
        </Band>
      ) : categories.length ? (
        <Hydrate>
          <Band id="awards" labelledBy="categories-title" tone="surface">
            <EditorialHeading id="categories-title" kicker={t("ledgerKicker")} title={t("ledgerTitle")} action={{ href: `/awards/${edition.slug}`, label: t("categoriesTitle") }} />
            <CategoryLedger
              viewLabel={t("viewCategory")}
              categories={categories.map((c) => ({
                id: c.id,
                name: (am && c.nameAm) || c.nameEn,
                subName: am ? (c.nameAm ? c.nameEn : null) : c.nameAm,
                description: (am && c.descriptionAm) || c.descriptionEn,
                icon: c.icon,
                countLabel: tc("honorees", { count: c._count.nominees }),
                href: `/awards/${edition.slug}/${c.slug}`,
              }))}
            />
          </Band>
        </Hydrate>
      ) : (
        <Band tone="surface">
          <ComingSoon icon={Trophy} label={t("comingSoon")} title={t("genresSoonTitle")} body={t("genresSoonBody")} />
        </Band>
      )}

      {featured.length ? (
        <Hydrate>
          <Band labelledBy="featured-title">
            <EditorialHeading id="featured-title" kicker={t("featuredKicker", { year: edition!.year })} title={t("featuredTitle")} />
            <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {featured.map((h, i) => (
                <li key={h.id}>
                  <Reveal index={i} className="h-full">
                    <HonoreeCard honoree={h} genre={(am && h.category.nameAm) || h.category.nameEn} sizes="(min-width: 1024px) 25vw, 50vw" />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Band>
        </Hydrate>
      ) : null}

      {edition?.ceremonyAt ? (
        <Hydrate>
          <Band labelledBy="dates-title" tone={featured.length ? "surface" : "bg"}>
            <EditorialHeading id="dates-title" title={t("datesTitle")} />
            <KeyDates edition={edition} />
          </Band>
        </Hydrate>
      ) : null}

      {spotlight.length ? (
        <Hydrate>
          <Band id="artists" labelledBy="artists-title">
            <EditorialHeading id="artists-title" kicker={t("artistsKicker")} title={t("artistsTitle")} action={{ href: "/artists", label: t("allArtists") }} />
            <ArtistSpotlight artists={spotlight} am={am} labels={{ legend: ta("legend"), honoree: ta("honoree"), category: (c) => ta(`categories.${c}`) }} />
          </Band>
        </Hydrate>
      ) : null}

      {news.length ? (
        <Hydrate>
          <Band id="news" labelledBy="news-title" tone="surface">
            <EditorialHeading id="news-title" kicker={t("newsKicker")} title={t("newsTitle")} action={{ href: "/news", label: t("allNews") }} />
            <NewsSpread posts={news} am={am} fallbackTag={t("newsTag")} />
          </Band>
        </Hydrate>
      ) : null}

      {videos.length ? (
        <Hydrate>
          <Band labelledBy="videos-title">
            <EditorialHeading id="videos-title" title={t("videosTitle")} action={{ href: "/videos", label: t("allVideos") }} />
            <VideoGrid videos={videos} layout="row" />
          </Band>
        </Hydrate>
      ) : null}

      {strip.length ? (
        <Hydrate>
          <Band labelledBy="gallery-title" tone="surface">
            <EditorialHeading id="gallery-title" title={t("galleryTitle")} action={{ href: "/gallery", label: t("openGallery") }} />
            <MasonryGallery images={strip.map((s) => ({ ...s.media, id: s.id, caption: s.caption ?? s.media.caption, credit: s.media.credit ? tg("credit", { credit: s.media.credit }) : null }))} />
          </Band>
        </Hydrate>
      ) : null}

      {sponsors.length ? (
        <Hydrate>
        <section aria-labelledby="sponsors-title" className="cv-auto mx-auto max-w-7xl px-4 py-16 sm:px-6 md:px-12">
          <h2 id="sponsors-title" className="text-center font-display text-xs font-bold tracking-[0.3em] text-muted-foreground uppercase">
            {t("sponsors")}
          </h2>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
            {sponsors.map((s) => {
              const logo = settings.media[s.logoId]!;
              const img = (
                <span className="relative block h-12 w-32 opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0">
                  <MediaImage media={logo} alt={s.name} sizes="128px" fill plain className="object-contain" />
                </span>
              );
              return <li key={s.logoId}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{img}</a> : img}</li>;
            })}
          </ul>
        </section>
        </Hydrate>
      ) : null}
    </>
  );
}
