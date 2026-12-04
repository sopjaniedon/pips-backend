-- Page texts PIPS writes in Admin › Text blocks ("text.<name>", one per language). An empty block is not shown.
-- text.sop.founder: the School of Politics founder section (heading, photo and story), hidden until written.
INSERT INTO "HtmlBlock" (key, lang, html, title, "pageKey", pane, position, "isLive")
SELECT 'text.sop.founder', l.lang::"Lang", '', 'School of Politics: about the founder', 'school-of-politics', 'ContentPane', 0, true
FROM (VALUES ('sq'), ('en'), ('sr')) AS l(lang)
ON CONFLICT (key, lang) DO NOTHING;
