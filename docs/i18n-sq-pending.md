# Albanian interface: text still needed from PIPS

The Albanian (sq) pages translate the interface from `web/i18n/sq.json`: navigation, filters, buttons, form labels, detail-page labels and counters ("Po shfaqen 12 nga 155").
Content from the database (articles, people, donors, HTML blocks) is already Albanian.

The texts below are prototype copy with no DNN equivalent. They stay in English on sq pages until PIPS supplies Albanian, as the spec's open item 10 says.
To add one, put `"English text": "Albanian text"` under `strings` in `web/i18n/sq.json`. No code change is needed.

On any sq page, the browser console command `PIPS_I18N.missing` lists what is still untranslated on that page.

## Editorial copy to translate

| Page | Text |
|---|---|
| `/` | PIPS is an independent institute in Prishtina. We bring young politicians from every party to the same table… (hero intro) |
| `/` | Up to 30 young leaders a year, from rival parties, media and civil society, debating democracy and Kosovo's place in Europe. |
| `/` | The School closes each year at the Council of Europe's World Forum for Democracy… |
| `/` | Since 2003, under the Council of Europe network of Schools of Political Studies… (School of Politics block) |
| `/` | New research, School of Politics calls and events. About once a month, in English, Albanian or Serbian. |
| `/` | Image descriptions: "24 generations of the School of Politics… concentric rings", "Participants of the 24th generation at their first meeting, 2026" |
| `/per-ne` | Intro and the four lines of work (School of Politics, research, dialogue, EU integration), photo caption |
| `/per-ne/bordi` | The Board governs the institute…; Researchers and practitioners who work with PIPS… |
| `/per-ne/stafi` | The people who run the School of Politics…; We hire project officers and researchers… |
| `/per-ne/strategjia` | Intro sentence; the 8 strategic objectives (the Albanian strategy PDF has the official wording) |
| `/per-ne/karriera` | Intro; sample listing text; the "Applying for a listed role?…" help text |
| `/donatoret` | Thank-you intro; "Organisations that have supported PIPS programs over the years." |
| `/shkolla-politike` | Intro, who-it-is-for line, founder section, "guided by the PIPS Board" line |
| `/shkolla-politike/gjenerata` | Participant roles for generations 23–24 (these come from the prototype data, not from DNN) |
| `/aplikimi` | Step help texts, the 4 motivation questions, the data notice. The real form (P5) uses DigForm's own Albanian labels and the consent notice stored in the database, so this list will shrink. |
| `/hulumtime`, `/publikimet`, `/lajme`, `/kontakti` | Page intros |

## Prototype notes to remove before launch (do not translate)

These are review notes from the prototype, for example:

- "Hero copy is a proposal, pending PIPS approval"
- "Prototype option: homepage hero" / Rings / Carousel
- "Staff bios pending from PIPS"
- "Partner list pending from PIPS"
- "Preview state" / "Sample listing"
- "Map pin position approximate in this prototype"
- "Topics are an editable CMS list…"
- the sample newsletter issues on `/lajme`

They are hidden on the real site (CSS class `proto-note` / `proto-only`); they only show when the templates are opened as plain files.

## New design (December 2026): editorial copy still in English on sq pages

The interface text of the new pages (headings, buttons, filters, counters) is in `sq.json`. These longer texts are PIPS's to translate:

| Page | Text |
|---|---|
| `/` | Hero intro ("PIPS is an independent non-governmental organisation working towards…"), the four "PIPS in numbers" sentences, the School of Politics block intro, the newsletter line |
| `/per-ne` | The three "What we do" descriptions, the Strategy intro, the 8 objectives (official wording is in the Albanian strategy PDF), photo caption |
| `/per-ne/ekipi` | "Researchers and practitioners who work with PIPS…" |
| `/fushat/<area>` | Each area's page text: Admin › Text blocks › `area.<key>` (add an Albanian version of the block). The Multi-Party Dialogue text is English only for now. |
| `/aplikimi` | Step help texts, the 4 motivation questions, the data notice (replaced by the form's own Albanian labels once the form comes from the admin) |
| `/alumni` | Directory note, background tag help text |
| Generations | Seminar titles and participants' roles for generations 23–24 (from `assets/js/data.js`) |
