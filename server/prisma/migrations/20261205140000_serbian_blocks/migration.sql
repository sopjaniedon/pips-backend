-- Serbian site: the page text blocks (Policy Area pages, Privacy, Terms) get a Serbian version to edit in
-- Admin › Text blocks. It starts as a copy of the English text, which the Serbian page shows until it is translated.
INSERT INTO "HtmlBlock" (key, lang, html, title, "pageKey", pane, position, "isLive")
SELECT b.key, 'sr', b.html, b.title, b."pageKey", b.pane, b.position, b."isLive"
FROM "HtmlBlock" b
WHERE b.lang = 'en' AND (b.key LIKE 'area.%' OR b.key LIKE 'page.%')
ON CONFLICT (key, lang) DO NOTHING;

INSERT INTO "HtmlBlockRevision" ("blockId", version, html, "isPublished")
SELECT b.id, 1, b.html, true FROM "HtmlBlock" b
WHERE b.lang = 'sr' AND (b.key LIKE 'area.%' OR b.key LIKE 'page.%')
  AND NOT EXISTS (SELECT 1 FROM "HtmlBlockRevision" r WHERE r."blockId" = b.id);
