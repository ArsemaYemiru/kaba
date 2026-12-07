import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatYearsActive } from "@/lib/years";
import { CategorySchema, EditionSchema } from "@/schemas/admin/awards";
import { AlbumSchema, ArtistSchema, NewsSchema } from "@/schemas/admin/content";
import { NEWS } from "../../prisma/seed/content";
import { ALBUMS, ARTISTS, CATEGORIES, EDITION, SHOWCASE_NEWS } from "../../prisma/seed/showcase";

const seed = readFileSync(path.resolve(__dirname, "../../prisma/seed.ts"), "utf8");

describe("seed", () => {
  it("creates no media or videos (photos are added in the admin)", () => {
    for (const model of ["media", "video"]) expect(seed, model).not.toMatch(new RegExp(`\\.${model}\\.(create|upsert)`));
  });

  it("ships only the published welcome post in the base content", () => {
    expect(NEWS.map((n) => n.status)).toEqual(["PUBLISHED"]);
    expect(JSON.stringify(NEWS)).not.toMatch(/sample/i);
  });

  it("seeds the showcase only once, inside a transaction", () => {
    expect(seed).toMatch(/prisma\.artist\.count\(\{ where: \{ slug: \{ in: slugs \} \} \}\)/);
    expect(seed).toMatch(/prisma\.\$transaction\(\s*async \(tx\)/);
  });
});

describe("showcase content passes the admin forms", () => {
  it("artists", () => {
    for (const a of ARTISTS) {
      const r = ArtistSchema.safeParse({ ...a, galleryIds: [], videoIds: [], socialLinks: [] });
      expect(r.success, `${a.slug}: ${r.error?.message}`).toBe(true);
    }
    expect(new Set(ARTISTS.map((a) => a.slug)).size).toBe(ARTISTS.length);
  });

  it("years active never reads '–present'", () => {
    for (const a of ARTISTS) expect(formatYearsActive(a.yearsActive) ?? "", a.slug).not.toMatch(/present/i);
  });

  it("edition and the twelve categories", () => {
    expect(EditionSchema.safeParse(EDITION).success).toBe(true);
    expect(CATEGORIES).toHaveLength(12);
    expect(new Set(CATEGORIES.map((c) => c.slug)).size).toBe(12);
    for (const c of CATEGORIES) {
      const r = CategorySchema.safeParse({ ...c, editionId: "e", status: "PUBLISHED" });
      expect(r.success, `${c.slug}: ${r.error?.message}`).toBe(true);
    }
  });

  it("the categories migration keeps exactly the seeded categories", () => {
    const sql = readFileSync(path.resolve(__dirname, "../../prisma/migrations/20261204120000_feta_award_categories/migration.sql"), "utf8");
    const kept = sql.match(/slug NOT IN \(([^)]*)\)/)![1]!.match(/'([^']+)'/g)!.map((v) => v.slice(1, -1));
    expect(kept).toEqual(CATEGORIES.map((c) => c.slug));
    for (const c of CATEGORIES) expect(sql).toContain(`('${c.slug}', '${c.nameEn}'`);
  });

  it("albums and news", () => {
    for (const al of ALBUMS) expect(AlbumSchema.safeParse({ ...al, editionId: null, items: [] }).success, al.slug).toBe(true);
    for (const n of SHOWCASE_NEWS) {
      const r = NewsSchema.safeParse({ ...n, titleEn: n.title, excerptEn: n.excerpt, bodyEn: n.body, status: "PUBLISHED" });
      expect(r.success, `${n.slug}: ${r.error?.message}`).toBe(true);
    }
  });
});
