import { existsSync } from "node:fs";
import path from "node:path";
import { Trophy } from "lucide-react";
import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/brand/coming-soon";
import { GenreScroller } from "@/components/awards/genre-scroller";
import { KeyDates } from "@/components/awards/key-dates";
import { SectionHeading } from "@/components/site/section-heading";
import { getEdition } from "@/server/queries/awards";
import { JsonLd } from "@/components/site/json-ld";
import { eventLd } from "@/lib/structured-data";

/** Renders fully on the server before the first byte, like the [locale] layout (see its note). */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/awards/[year]">): Promise<Metadata> {
  await connection();
  const { year } = await params;
  const data = await getEdition(year);
  if (!data) return {};
  return {
    title: data.edition.nameEn,
    description: `The genres and artists honored at ${data.edition.nameEn}.`,
    alternates: { canonical: `/awards/${year}` },
    ...shareImage(`/og/edition/${year}`, data.edition.nameEn),
  };
}

/** The trophy model, if one has been added at public/models/trophy.glb (else the page shows the Feta emblem). */
const TROPHY = "/models/trophy.glb";
const trophyUrl = () => (existsSync(path.join(process.cwd(), "public", TROPHY)) ? TROPHY : null);

/** An edition: its genres floating past the pinned trophy, then the awards night details. */
export default async function EditionPage({ params }: PageProps<"/[locale]/awards/[year]">) {
  await connection();
  const { locale, year } = await params;
  setRequestLocale(locale);
  const data = await getEdition(year);
  if (!data) notFound();
  const { edition, categories, honorees } = data;
  const [t, tc, th] = await Promise.all([getTranslations("awards"), getTranslations("category"), getTranslations("home")]);
  const am = locale === "am";

  return (
    <>
      {eventLd(edition) ? <JsonLd data={eventLd(edition)} /> : null}
      {/* No visible header: the trophy and genres are the page. The title stays for screen readers and outlines. */}
      <h1 className="sr-only">
        {(am && edition.nameAm) || edition.nameEn}: {t("genreCount", { count: categories.length })}, {t("honoreeCount", { count: honorees })}
      </h1>
      {categories.length ? (
        <GenreScroller
          title={t("categories")}
          viewLabel={th("viewCategory")}
          dragHint={t("dragTrophy")}
          modelUrl={trophyUrl()}
          genres={categories.map((c) => ({
            id: c.id,
            name: (am && c.nameAm) || c.nameEn,
            subName: am ? (c.nameAm ? c.nameEn : null) : c.nameAm,
            description: (am && c.descriptionAm) || c.descriptionEn,
            icon: c.icon,
            countLabel: tc("honorees", { count: c._count.nominees }),
            href: `/awards/${edition.slug}/${c.slug}`,
          }))}
        />
      ) : (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
          <ComingSoon icon={Trophy} label={t("title")} title={t("noGenres")} />
        </div>
      )}
      {edition.ceremonyAt || edition.venue ? (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <section aria-labelledby="dates-title">
            <SectionHeading id="dates-title" title={t("keyDates")} />
            <KeyDates edition={edition} />
          </section>
        </div>
      ) : null}
    </>
  );
}
