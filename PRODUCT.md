# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Design phase: static, clickable HTML/CSS/JS prototype plus a design-system page. No backend, no CMS wiring. The production stack is undecided (spec Open Item #2); the build is a full rebuild away from the current DotNetNuke site.

## Users

- **Prospective School of Politics applicants**: young politicians, party members, civil-society and media people in Kosovo. They come to learn what the School is and to apply on the site through a multi-step form. Mostly on phones.
- **Researchers, journalists, policymakers and donors**: they come to find PIPS research and publications by topic, read them in the browser, and judge how credible the institute is.
- **Alumni and the PIPS community**: 24 generations and 800+ alumni. They look for their generation and for PIPS news.
- **PIPS staff**: they publish content themselves after launch, so every template has to hold up with real, uneven content.

## Product Purpose

pips-ks.org is the public home of the Prishtina Institute for Political Studies (PIPS), a Kosovo non-profit founded in 2004. Its work is capacity building, policy research, political dialogue and Euro-Atlantic integration, and its flagship program is the School of Politics. Success means:
- applicants understand the School and apply on the site;
- research and publications are findable (instant search, topic filters) and readable in the page;
- the institute comes across as serious and modern.

## Positioning

PIPS is the institute behind the School of Politics, which has trained a generation-by-generation network of Kosovo's political class since 2003, alongside independent policy research. No other neighbor can claim 24 generations of alumni across parties.

## Operating Context

- Three languages: English, Albanian, Serbian. English structure is approved first, translations follow. The Serbian script (Latin or Cyrillic) is still open.
- Phone-first. Content is updated once per generation/year (School of Politics) and continuously (activities, research).
- Client feedback (Oct 2026):
  - School of Politics needs sub-pages per generation year ("Shkolla Politike 2026 / 2025 / 2024 …") listing participants. Confirmed format: cards with photo + name + role/organization.
  - Programs will be updated by PIPS later.
  - "Two extra columns" request: parked, to be clarified later.

## Capabilities and Constraints

- Source of truth for structure is `pips-images/PIPS_Website_Developer_Spec.html` (15 pages, global components, 8-step SOP application wizard, PDF viewer, author card, load-more listings, filters).
- Offer (`pips-images/Offer-PIPS-Avocodex (1).pdf`): team publishes alone, three complete languages, instant search across publications, on-site SOP applications, modern design, fast, phone-first.
- Undecided: hero mission copy, About copy, alumni taxonomy, news source, newsletter tool.

## Brand Commitments

- PIPS logo colors are binding: Ink Black #111111 and Signal Gold #FFCC02. The spec names Archivo (display) and Inter (body).
- Spec 60/30/10 rule: gold is for actions, active states and tags. It is never body text and never sits behind long text.
- Explicit direction from the agency: the redesign must NOT resemble the old site. It should look modern and smooth.

## Evidence on Hand

- Old-site screenshots: `pips-images/Screenshot*.png`. These are a content source only, not visual reference.
- Real site content gathered under `research/`.
- Not to fabricate: alumni counts beyond the spec's stated "800+ alumni, 24 generations", donor relationships, quotes or testimonials. Placeholder participant names on generation pages must be labeled as sample data.

## Product Principles

1. The School of Politics is the heart. Every page should be at most one step from it.
2. Research reads in the page, never behind a forced download.
3. One source of truth per content type (the Board lives under About; SOP links to it).
4. Staff can publish without a developer, so templates must survive real, uneven content.
5. Serious, not stiff: an institution of record that still feels current.

## Accessibility & Inclusion

WCAG 2.2 AA target. Visible focus (2px navy outline, per spec). Phone-first, one-hand use. Long Albanian/Serbian strings and possible Cyrillic must fit.
