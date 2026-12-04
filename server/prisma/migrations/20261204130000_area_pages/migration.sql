-- Policy Area page text as an editable text block (Admin › Text blocks): "area.<program key>", one per language.
-- English text supplied by PIPS (1 Dec 2026); the Albanian page shows it until PIPS adds the Albanian version.
INSERT INTO "HtmlBlock" (key, lang, html, title, "pageKey", pane, position, "isLive")
VALUES ('area.multi-party-dialogue', 'en', '<h2>Multi-Party Dialogue Platform</h2>
<p class="area-tag">Building dialogue and cooperation across political divides</p>
<p>The Multi-Party Dialogue Platform, facilitated by the Prishtina Institute for Political Studies (PIPS), with the support of Demo Finland, brings together representatives of political parties in Kosovo from all levels to create opportunities for dialogue, exchange and cooperation beyond party lines.</p>
<p>The platform provides a space where participants can share perspectives, discuss common political and societal challenges, exchange experiences and explore opportunities for joint initiatives. Through regular meetings, thematic discussions and collaborative activities, it seeks to strengthen relationships among political representatives and encourage a more constructive and cooperative political culture.</p>
<h3>A sustained commitment to political dialogue</h3>
<p>Cross-party dialogue has long been part of PIPS''s institutional work and approach. Through discussions, roundtables, exchanges and dialogue initiatives, PIPS has sought to create opportunities for political representatives to engage with one another, discuss issues of common interest and build channels of communication across party lines.</p>
<h3><small>Since January 2025</small>Partnership with Demo Finland</h3>
<p>Since January 2025, PIPS has been cooperating with Demo Finland to strengthen multi-party dialogue and political cooperation in Kosovo.</p>
<p>Through this cooperation, PIPS and Demo Finland support opportunities for political representatives to engage in dialogue, exchange experiences and develop stronger channels of cooperation across party lines.</p>
<p>The partnership has contributed to the development and strengthening of the Multi-Party Dialogue Platform, related to political participation, democratic culture and cooperation among political parties.</p>
<p>Drawing on experiences of multi-party cooperation, including those from Finland, this partnership also seeks to encourage constructive political engagement and contribute to a more inclusive and cooperative democratic environment in Kosovo.</p>', 'Multi-Party Dialogue Platform', 'area', 'ContentPane', 0, true)
ON CONFLICT (key, lang) DO NOTHING;
INSERT INTO "HtmlBlockRevision" ("blockId", version, html, "isPublished")
SELECT id, 1, html, true FROM "HtmlBlock" b WHERE key = 'area.multi-party-dialogue' AND lang = 'en'
  AND NOT EXISTS (SELECT 1 FROM "HtmlBlockRevision" r WHERE r."blockId" = b.id);
