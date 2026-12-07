-- Feta Awards categories (2026-12-04): only these twelve exist. Removes every other
-- category, in every edition, together with the honorees placed in it (cascade), and
-- adds the twelve to the 2026 edition when it exists. On a fresh database the seed
-- creates them instead.
DELETE FROM "AwardCategory" WHERE slug NOT IN ('lifetime-achievement-award', 'ultimate-icon-award', 'humanitarian-award', 'best-composer-of-the-century', 'best-poet-and-melody', 'best-director', 'best-cinematographer', 'best-choreographer', 'best-set-designer', 'best-makeup-and-costume', 'album-of-the-year', 'best-new-artist');

INSERT INTO "AwardCategory" (id, "editionId", slug, "nameEn", "nameAm", icon, "descriptionEn", "sortOrder", status, "createdAt", "updatedAt")
SELECT 'cat' || md5(random()::text || c.slug), e.id, c.slug, c.name_en, c.name_am, c.icon, c.description_en, c.sort_order, 'PUBLISHED'::"Status", NOW(), NOW()
FROM "AwardEdition" e
CROSS JOIN (VALUES
  ('lifetime-achievement-award', 'Lifetime Achievement Award', 'የዕድሜ ልክ ስኬት ሽልማት', 'trophy', 'Honoring an artist whose life''s work has shaped Ethiopian music and art.', 10),
  ('ultimate-icon-award', 'Ultimate Icon Award', 'የዘመኑ ተምሳሌት ሽልማት', 'crown', 'Honoring an artist whose name and influence define an era.', 20),
  ('humanitarian-award', 'Humanitarian Award', 'የሰብአዊነት ሽልማት', 'users', 'Honoring an artist who uses their voice and platform to serve others.', 30),
  ('best-composer-of-the-century', 'Best Composer of the Century', 'የክፍለ ዘመኑ ምርጥ አቀናባሪ', 'music', 'Honoring the composer whose melodies have defined generations.', 40),
  ('best-poet-and-melody', 'Best Poet and Melody', 'ምርጥ ግጥምና ዜማ', 'mic-vocal', 'Honoring the writers of the lyrics and melodies behind Ethiopia''s songs.', 50),
  ('best-director', 'Best Director', 'ምርጥ ዳይሬክተር', 'clapperboard', 'Honoring excellence in directing film, television and stage.', 60),
  ('best-cinematographer', 'Best Cinematographer', 'ምርጥ ሲኒማቶግራፈር', 'camera', 'Honoring excellence in cinematography.', 70),
  ('best-choreographer', 'Best Choreographer', 'ምርጥ ኮሪዮግራፈር', 'sparkles', 'Honoring excellence in choreography and dance.', 80),
  ('best-set-designer', 'Best Set Designer', 'ምርጥ የመድረክ ዲዛይነር', 'film', 'Honoring excellence in set and production design.', 90),
  ('best-makeup-and-costume', 'Best Makeup and Costume', 'ምርጥ ሜካፕና አልባሳት', 'star', 'Honoring excellence in makeup and costume design.', 100),
  ('album-of-the-year', 'Album of the Year', 'የዓመቱ ምርጥ አልበም', 'album', 'Honoring the album of the year.', 110),
  ('best-new-artist', 'Best New Artist', 'ምርጥ አዲስ አርቲስት', 'award', 'Honoring the most promising artist to emerge this year.', 120)
) AS c(slug, name_en, name_am, icon, description_en, sort_order)
WHERE e.year = 2026
ON CONFLICT ("editionId", slug) DO NOTHING;

-- The seeded announcement listed the old genres: hide it (staff can edit and republish it).
UPDATE "NewsPost" SET status = 'DRAFT'::"Status", "updatedAt" = NOW() WHERE slug = 'introducing-the-feta-awards-2026-honorees';

-- Home page picks that pointed at removed honorees.
UPDATE "SiteSettings" s SET "featured" = jsonb_set(s."featured", '{nomineeIds}',
  COALESCE((SELECT jsonb_agg(x) FROM jsonb_array_elements_text(COALESCE(s."featured"->'nomineeIds', '[]'::jsonb)) x
            WHERE x IN (SELECT id FROM "Nominee")), '[]'::jsonb))
WHERE jsonb_typeof(s."featured") = 'object';
