-- Policy Areas (PIPS, 1 Dec 2026): the old DNN programs become four thematic areas that tag research and
-- activities; the School of Politics stays a program with its own page. Areas stay editable in the admin.

ALTER TABLE "Program" ADD COLUMN "isArea" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Program" ADD COLUMN "icon" TEXT;
ALTER TABLE "ProgramTranslation" ADD COLUMN "summary" TEXT;

-- EU Integration & Foreign Policy = European Integration + Foreign Politics (articles from both).
INSERT INTO "ArticleProgram" ("articleId", "programId")
SELECT ap."articleId", eu.id FROM "ArticleProgram" ap
JOIN "Program" fp ON fp.id = ap."programId" AND fp.key = 'politika-e-jashtme'
JOIN "Program" eu ON eu.key = 'integrimi-evropian'
ON CONFLICT DO NOTHING;
DELETE FROM "Program" WHERE key = 'politika-e-jashtme';
UPDATE "Program" SET key = 'eu-foreign-policy', position = 20, icon = 'globe' WHERE key = 'integrimi-evropian';

UPDATE "Program" SET key = 'governance-cohesion', position = 30, icon = 'landmark' WHERE key = 'qeverisja-cilesore';
-- Energy and Environment came out of the Regional Public Dialogue Initiative (GIZ ORF-EE).
UPDATE "Program" SET key = 'regional-cooperation', position = 40, icon = 'pin' WHERE key = 'energjia-dhe-ambienti';
UPDATE "Program" SET position = 90, "isArea" = false, icon = 'graduation-cap' WHERE key = 'shkolla-politike';

INSERT INTO "Program" (key, position, "isArea", icon) VALUES ('multi-party-dialogue', 10, true, 'handshake')
ON CONFLICT (key) DO NOTHING;

-- Names and one-line summaries. Albanian wording to be confirmed by PIPS.
INSERT INTO "ProgramTranslation" ("programId", lang, name, summary)
SELECT p.id, v.lang::"Lang", v.name, v.summary FROM "Program" p JOIN (VALUES
  ('multi-party-dialogue', 'en', 'Multi-Party Dialogue & Political Cooperation', 'Dialogue and cooperation between political parties, beyond party lines.'),
  ('multi-party-dialogue', 'sq', 'Dialogu ndërpartiak dhe bashkëpunimi politik', 'Dialog dhe bashkëpunim ndërmjet partive politike, përtej vijave partiake.'),
  ('eu-foreign-policy', 'en', 'EU Integration & Foreign Policy', 'Kosovo''s path to the EU and its place in Europe and the world.'),
  ('eu-foreign-policy', 'sq', 'Integrimi në BE dhe politika e jashtme', 'Rruga e Kosovës drejt BE-së dhe vendi i saj në Evropë dhe në botë.'),
  ('governance-cohesion', 'en', 'Democratic Governance & Social Cohesion', 'Accountable institutions, the rule of law and a society that holds together.'),
  ('governance-cohesion', 'sq', 'Qeverisja demokratike dhe kohezioni social', 'Institucione llogaridhënëse, sundim i ligjit dhe një shoqëri e bashkuar.'),
  ('regional-cooperation', 'en', 'Regional Cooperation', 'Working with neighbours across the Western Balkans and beyond.'),
  ('regional-cooperation', 'sq', 'Bashkëpunimi rajonal', 'Bashkëpunim me fqinjët në Ballkanin Perëndimor dhe më gjerë.')
) AS v(key, lang, name, summary) ON v.key = p.key
ON CONFLICT ("programId", lang) DO UPDATE SET name = EXCLUDED.name, summary = EXCLUDED.summary;

-- Tag the platform's own articles (the multi-party dialogue platform and the Demo Finland partnership).
INSERT INTO "ArticleProgram" ("articleId", "programId")
SELECT DISTINCT t."articleId", p.id FROM "ArticleTranslation" t
JOIN "Program" p ON p.key = 'multi-party-dialogue'
WHERE t.lang = 'sq' AND t.title ~* '(ndërpartiak|nderpartiak|demo finland|finlandez|finlandës)'
ON CONFLICT DO NOTHING;
