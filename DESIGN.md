---
name: PIPS — Prishtina Institute for Political Studies
description: The Round Table of Generations. Ink and gold, concentric rings, Archivo set wide over Inter.
colors:
  signal-gold: "#FFCC02"
  gold-dark: "#E6B800"
  gold-tint: "#FFF6CC"
  gold-wash: "#FFFAE6"
  ink: "#111111"
  ink-2: "#191919"
  ink-3: "#232323"
  ink-line: "#2E2E2E"
  white: "#FFFFFF"
  paper: "#F7F7F5"
  paper-2: "#F0F0EE"
  hairline: "#E0E0DE"
  hairline-strong: "#CFCFCB"
  slate: "#6B6B6B"
  text: "#333333"
  on-ink: "#F5F5F2"
  on-ink-muted: "#A3A39E"
  on-ink-faint: "#8F8F89"
  deep-navy: "#1B2A4A"
  navy-tint: "#E9EDF4"
  status-green: "#2E7D32"
  alert-red: "#B3261E"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, Arial, sans-serif"
    fontSize: "clamp(2.4rem, 1.3rem + 3.2vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Archivo, Arial Narrow, Arial, sans-serif"
    fontSize: "clamp(1.875rem, 1.5rem + 1.6vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 112"
  page-title:
    fontFamily: "Archivo, Arial Narrow, Arial, sans-serif"
    fontSize: "clamp(2.2rem, 1.4rem + 3vw, 3.6rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 116"
  title:
    fontFamily: "Archivo, Arial Narrow, Arial, sans-serif"
    fontSize: "clamp(1.5rem, 1.3rem + .9vw, 1.75rem)"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 108"
  subtitle:
    fontFamily: "Archivo, Arial Narrow, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  stat:
    fontFamily: "Archivo, Arial Narrow, Arial, sans-serif"
    fontSize: "clamp(2.2rem, 1.6rem + 2vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "'tnum', 'lnum'"
    fontVariation: "'wdth' 118"
  lede:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(1.0625rem, 1rem + .3vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "'cv11', 'ss01'"
  label:
    fontFamily: "Archivo, Arial Narrow, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
  small:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  s: "4px"
  m: "8px"
  l: "14px"
  pill: "999px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "64px"
  s-9: "96px"
  section-y: "80px"
  gutter: "48px"
  maxw: "1240px"
components:
  button-primary:
    backgroundColor: "{colors.signal-gold}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.s}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.gold-dark}"
    textColor: "{colors.ink}"
  button-primary-disabled:
    backgroundColor: "{colors.hairline}"
    textColor: "{colors.slate}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.s}"
    padding: "0 24px"
    height: "48px"
  button-secondary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  button-on-ink:
    backgroundColor: "transparent"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.s}"
    padding: "0 24px"
    height: "48px"
  button-on-ink-hover:
    backgroundColor: "{colors.on-ink}"
    textColor: "{colors.ink}"
  button-sm:
    padding: "0 16px"
    height: "38px"
  nav-link:
    textColor: "{colors.ink}"
    rounded: "{rounded.s}"
    padding: "0 12px"
    height: "40px"
  tag-navy:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  tag-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  tag-gold:
    backgroundColor: "{colors.signal-gold}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  tag-gray:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  chip-filter:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
  chip-filter-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  year-chip-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "6px"
    padding: "6px 12px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.s}"
    padding: "10px 14px"
    height: "44px"
  card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.m}"
    padding: "20px 22px 22px"
  wizard-card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.l}"
    padding: "clamp(20px, 4vw, 40px)"
  search-panel:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.l}"
    width: "min(760px, 100%)"
  notice:
    backgroundColor: "{colors.navy-tint}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.m}"
    padding: "16px 18px"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.m}"
    padding: "14px 18px"
---

# Design System: PIPS — Prishtina Institute for Political Studies

Tokens derive from the **PIPS Developer Spec** (`pips-images/PIPS_Website_Developer_Spec.html`: Ink Black, Signal Gold, Archivo + Inter, 60/30/10 gold rule, 2px navy focus) and are implemented as CSS custom properties on `:root` in `prototype/assets/css/pips.css`. The live reference is `prototype/design-system.html`. This file records what the prototype actually ships.

## Overview

**Creative North Star: "The Round Table of Generations"**

PIPS seats Kosovo's political class around one table, a generation at a time. The system draws that table from above as concentric rings: 24 hairline rings from 2003 to 2026, the current generation lit gold. The ring is the identity, carried at every scale: the homepage generations table, cropped arcs in page headers, the active-nav dot, timeline nodes, the loader, empty states, monogram placeholders and generated document covers.

Two inks do the work. Ink Black grounds the hero, page headers, CTA bands and footer; white and Paper (#F7F7F5) carry everything that is read. Signal Gold means "act" or "now" and nothing else. Archivo is set heavy and wide through its variable width axis for display and figures; Inter carries body copy. Every year and count uses tabular lining digits. Surfaces are flat white cards with a near-invisible resting shadow that lifts on hover. Motion is quiet exponential ease-out, with one signature moment: the rings drawing out from the centre.

The redesign deliberately refuses the old site and the NGO default of a photo hero over three equal news cards. Serious, not stiff: an institution of record that still feels current.

**Key Characteristics:**
- Two-ink commitment: Ink #111111 and Signal Gold #FFCC02, navy only for links and focus, green/red only for status.
- Concentric hairline rings as the single structural motif; one ring held at a time.
- Archivo 800 at width 108–120% for display and numbers; Inter 400 at 1.625 for reading.
- Ink bands (hero, page header, CTA band, footer) alternating with white and paper reading sections.
- Flat cards, 8px corners, shadow only as response to hover or overlay.
- Phone-first, three languages (EN · SQ · SR), WCAG 2.2 AA with a visible 2px navy focus ring.

## Colors

A two-ink palette, black and gold, laid over white and spec Paper (#F7F7F5), with one functional navy and two status colours.

### Primary
- **Signal Gold** (#FFCC02): the primary action button, the current generation ring and its seats, active nav underline and dot, done wizard steps, checkbox tick, active-filter dot, `::selection`, gold activity tags, the language switcher's pressed state, and the gold focus ring on ink grounds.
- **Gold Dark** (#E6B800): primary button hover, and gold used on light grounds where Signal Gold is too pale (link underline on hover, current-generation ring-mark in menus).
- **Gold Tint** (#FFF6CC): search-match highlight, active-filter pills, the halo around the current wizard step and next timeline node.
- **Gold Wash** (#FFFAE6): the newsletter band, drop-zone hover, the current generation row in the mega menu, gold notices.

### Secondary
- **Deep Navy** (#1B2A4A): inline links, the global `:focus-visible` outline (2px, offset 2px), input focus border and caret, research-topic tags, default notices.
- **Navy Tint** (#E9EDF4): background of the default notice.

### Neutral
- **Ink** (#111111): the dark ground for hero, page headers, CTA band, mobile menu, footer, toast; heading colour on light grounds; secondary button border; active chips and year chips.
- **Ink 2 / Ink 3** (#191919 / #232323): raised surfaces on ink (hero search field, hover fills in the mobile menu and PDF toolbar).
- **Ink Line** (#2E2E2E): dividers on ink (footer rules, header stats, mobile menu rows).
- **White** (#FFFFFF): page ground and card surface.
- **Paper / Paper 2** (#F7F7F5 / #F0F0EE): alternate sections, hover fills, author card, image placeholders, tabs track.
- **Hairline / Hairline Strong** (#E0E0DE / #CFCFCB): rules, card borders, input strokes, unchecked boxes, empty-state rings.
- **Text** (#333333): body copy on light grounds.
- **Slate** (#6B6B6B): meta, captions, labels, inactive tabs and steps.
- **On-ink / On-ink Muted / On-ink Faint** (#F5F5F2 / #A3A39E / #8F8F89): headings, body and tertiary text on ink grounds.

### Status
- **Status Green** (#2E7D32): autosave dot, success notice text.
- **Alert Red** (#B3261E): required marks, error borders and help text.

### Named Rules
**The 60/30/10 Rule.** Per screen: white and paper about 60%, ink about 30%, gold about 10%. Gold is for actions, active states, the current generation and activity tags. It is never body text and never sits behind long text.

**The One Gold Action Rule.** One gold button per view, plus the current generation. Every other action is secondary (ink outline), on-ink (outlined in light) or an arrow link.

**The Navy Is For Links Rule.** Navy appears only as link colour, focus indication and research-topic tags. There is no third accent colour; green and red are status only.

## Typography

**Display Font:** Archivo (with Arial Narrow, Arial, sans-serif), loaded as a variable font with `wdth 62..125` and `wght 400..900`.
**Body Font:** Inter (with system-ui, -apple-system, Segoe UI, Arial), `wght 400..700`, with `cv11` and `ss01` enabled.

**Character:** a heavy, slightly expanded grotesque for statements and figures against a neutral, highly legible text face. Width is the expressive axis: Archivo widens as it gets more important.

### Hierarchy
- **Display** (800, clamp 2.4rem → 4.25rem, line-height 1, -0.03em, width 112%): the home hero headline. A gold `em` inside it marks one phrase.
- **Page Title** (800, clamp 2.2rem → 3.6rem, 1.05, -0.03em, width 116%, max 18ch): inner-page header H1 on ink. The CTA band H2 uses the same treatment (clamp 1.9rem → 3.2rem, max 16ch).
- **Headline** (800, clamp 30 → 40px, 1.2, -0.02em, width 112%): default H1.
- **Title** (800, clamp 24 → 28px, 1.2, -0.02em, width 108%): H2 and section heads.
- **Subtitle** (700, 20px, 1.3): H3, card titles (1.15rem), person names (1.1rem).
- **Stat** (800, clamp 2.2rem → 2.75rem, line-height 1, -0.03em, width 115–120%, tabular): impact ledger, header stats, the generations-table year readout and monograms.
- **Lede** (Inter 400, clamp 17 → 19px, 1.6, max 62ch).
- **Body** (Inter 400, 16px, 1.625). Long-form prose is 17px at 1.7, max 68ch.
- **Label** (Archivo 700, 14px, +0.02em, uppercase): buttons, nav links (13px), tabs (13px).
- **Small** (Inter 400, 13px, 1.4, slate): meta rows, captions, field labels.
- **Group label** (Archivo 800, 12px, +0.08em, uppercase, slate): mega-menu column titles, search result groups, filter groups, the year-rail label, footer column heads. These label a group of controls; they never sit above a heading.

### Named Rules
**The Width Axis Rule.** Importance is expressed by Archivo's width, not by new families: 108% for section titles, 112% for H1 and hero, 115–118% for brand word and stats, 116% for page-header titles, 120% for the ring readout and monograms. Body text is never set in Archivo.

**The Tabular Figures Rule.** Every year, count and page number uses `tnum` + `lnum` (the `.num` class), so 2003 → 2026 lines up.

## Layout

A centred container of 1240px maximum content width plus gutters (`max-width: calc(1240px + gutter × 2)`). The gutter is 48px on desktop, 24px at ≤1024px, 16px at ≤640px. Sections pad 80px vertically, 48px at ≤640px; tight sections use 48px. Spacing is an 8px-based scale (4, 8, 12, 16, 24, 32, 48, 64, 96).

Grids collapse 4 → 2 → 1 and 3 → 2 → 1 at 1024px and 640px with a 24px gap. A `split` layout (1.1fr / 0.9fr, 64px gap) stacks at 900px. Listing pages use a 260px filter sidebar plus content, which becomes an off-canvas drawer (min(360px, 88vw)) at ≤1000px. A feature grid places one lead card spanning two rows beside two stacked cards (2fr / 1fr), stacking at 900px.

The home hero is a two-column grid (0.95fr / 1.05fr) with the ring table on the right at up to 640px square. At ≤900px it reorders to headline, ring table (min(78vw, 420px)), then body and actions, so the table sits directly under the headline on phones.

The header has two parts on desktop. A slim 38px ink top bar (scrolls away) holds the EN · SQ · SR switch (active language on a gold pill) and the one search trigger (⌘K or /). Below it, a full-width sticky white bar (84px) holds only the official PIPS Golden Arc logo (66px), the sentence-case Inter 15px menu with generous 14px item padding, and a gold pill "Apply now". After 40px of scroll the white bar compacts to 68px and turns to frosted glass across its full width (white 78%, 18px backdrop blur). The active item carries a 5px gold dot. Below 1000px the top bar is hidden; the white bar shows logo, a search icon and the burger, and the language switch lives in the full-screen menu.

Breakpoints in use: 1180 (nav tightens), 1060 (burger), 1024, 1000 (sidebar, footer to 2 columns), 900 (split, hero, ledger to 2 columns), 820, 760 (arcs shrink), 640 (single column), 560 (footer to 1 column), 480 (subscribe stacks).

## Elevation & Depth

Flat by default, with a three-step ambient shadow ladder in ink at low alpha. Depth on ink grounds comes from tonal steps (Ink → Ink 2 → Ink 3) and hairline rules, not shadow.

### Shadow Vocabulary
- **Card rest** (`box-shadow: 0 1px 3px rgba(17,17,17,.08)`): cards and doc cards at rest, the selected tab, the compact sticky header.
- **Card hover** (`box-shadow: 0 6px 20px rgba(17,17,17,.12)`): cards on hover, always paired with a 2px lift.
- **Pop** (`box-shadow: 0 18px 50px rgba(17,17,17,.18)`): dropdowns, the search panel, the filter drawer, the toast.

Overlays add a scrim: search uses `rgba(17,17,17,.55)` with a 6px backdrop blur; the filter drawer `rgba(17,17,17,.4)`; the lightbox `rgba(10,10,10,.92)`. The sticky year rail is translucent white (`.92`) with a saturate-and-blur backdrop.

### Named Rules
**The Flat-By-Default Rule.** Surfaces rest flat. Shadow grows only in response to state (hover) or to an overlay lifting above the page.

## Shapes

Gently squared corners on controls and soft corners on containers: 4px for buttons, inputs, nav links and icon buttons; 8px for cards, dropdowns, notices, drop zones, media frames and the toast; 14px for the large overlays (search panel, wizard card); pill (999px) for tags, filter chips, scope chips and level selectors. Circles are reserved for the ring family: ring marks, step dots, timeline nodes, avatars, social buttons and person links.

Icons are one stroke family, inline SVG on a 24px grid, 1.75 stroke, round caps and joins, at 16 / 20 / 24px.

### The Ring (signature form)
- **Generations table**: 24 concentric 1px rings (#343431) from radius 118 to 304 in a 640 viewBox, each with up to 30 seats. The outer ring is the current generation: 2px gold stroke, larger gold seats that turn once every 120s. Hover or tap isolates one ring (others drop to 30% opacity, the focused ring turns on-ink white) and the centre readout shows its year, generation number and participant count; click opens that year. On touch, first tap focuses and second tap opens. A screen-reader nav lists every generation.
- **Header arcs**: a 620px set of concentric circles cropped by the right edge of ink page headers and the CTA band, 1px #2B2B29 with one 2px gold arc; hairline-coloured on paper headers.
- **Ring mark**: a 14px circle with a 2px currentColor stroke; gold when marking the present. It is the active-nav dot (8px), the quote mark, the toast icon, and the rule-list bullet.
- **Loader**: a 28px ring with an ink (or gold) top arc spinning at 900ms linear.
- **Empty states, monograms and generated covers**: concentric ring outlines built from stacked box-shadows behind initials or titles.

**The One Ring Held Rule.** One ring is lit or focused at a time. Gold marks the present; hairline rings stand for the past. The ring is identity, not decoration, so it is never scattered as background texture.

## Components

### Buttons
Tactile and confident: uppercase Archivo labels with a 1px press.
- **Shape:** gently squared (4px), 48px minimum height, 24px horizontal padding, 1.5px border, 10px icon gap.
- **Primary:** Signal Gold fill and border, Ink label.
- **Hover / Focus:** primary darkens to Gold Dark; trailing arrow icons slide 3px right (220ms ease-out); `:active` translates 1px down; focus shows the 2px navy outline (gold on ink).
- **Secondary:** transparent with an Ink border; hover fills Ink with a white label.
- **On-ink:** transparent with a #4a4a46 border and on-ink label; hover fills on-ink with an Ink label.
- **Small:** 38px high, 16px padding, 12px label. **Block:** full width.
- **Disabled:** primary turns Hairline fill with Slate label; secondary turns Hairline border with Slate label; others drop to 60% opacity.
- **Arrow link:** Archivo 700 14px Ink text whose 2px gold underline draws left to right on hover, arrow sliding 3px.

### Chips and Tags
- **Tags** (pill, 12px/600, 6px 10px): Navy marks research topics, Ink marks publication types, Gold marks activities, Gray (Paper 2 with hairline border) marks alumni and press, Outline for neutral metadata.
- **Filter chips** (pill, 36px, hairline-strong border): pressed state fills Ink with a white label and a 7px gold dot; hover darkens the border to Ink.
- **Search scopes** and **level selectors** follow the same pill pattern, pressed or checked = Ink fill.
- **Active filters**: Gold Tint pills with an ink label and remove icon.
- **Year chips** (6px radius): Archivo year over an Inter count; current is Ink fill with the count in gold.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** white.
- **Shadow Strategy:** card rest, lifting to card hover plus `translateY(-2px)` on hover; media inside scales to 1.03 over 700ms.
- **Border:** none on cards; wizard card adds a 1px hairline border at 14px radius.
- **Internal Padding:** 20px 22px 22px; feature card 28px. Media is 16:9. Excerpts clamp to two lines; meta sits at the bottom in Small slate with 3px dot separators. The whole card is clickable through a stretched title link.
- **Variants:** feature card (lead story, spans two rows), doc card (96px A4 cover + body), person card (square greyscale photo that turns to colour on hover, or a monogram on rings), author card (Paper ground, 72px circle avatar).

### Inputs / Fields
- **Style:** 44px min height, 1px Hairline Strong stroke, 4px radius, white ground, 16px Ink text; labels above in Small slate.
- **Hover:** border darkens to #b5b5b0.
- **Focus:** navy border with a 1px navy ring and a 5px navy halo at 8% alpha; the field label turns Ink 600.
- **Error:** Alert Red border and 1px ring, red help text; required marks in red.
- **Custom checks and radios:** 18px boxes, checked fills Ink with a gold tick or gold dot.
- **Drop zone:** 1.5px dashed Hairline Strong on Paper, hover or drag-over turns the border Ink and the ground Gold Wash. Uploaded files show as a file pill with an Ink tile and gold extension.
- **On ink** (footer subscribe): Ink 3 ground, gold focus border.

### Navigation
- **Desktop:** uppercase Archivo 700 13px links, 40px tall. A 2px gold underline scales in from the left on hover, focus-within, open and current; the current page also gets an 8px gold ring dot before the label. Dropdowns are white, 8px radius, Pop shadow, fading and dropping 6px into place; the School of Politics mega menu lists generations with the current one on Gold Wash.
- **Language switch:** in the header, 12px Archivo; the active language sits on a 10% white pill.
- **Compact state:** after 80px of scroll the bar shrinks 72 → 56px, the logo 44 → 36px, and the card-rest shadow appears.
- **Mobile:** at ≤1060px a burger opens a full-screen Ink menu that expands as a circular clip-path from the burger (520ms ease-out). Sections are disclosure rows in Archivo 800 20px at width 110%.
- **Breadcrumbs:** 12.5px, 4px dot separators, gold on hover over ink.

### Instant Search
A pop-shadow panel (min(760px, 100%), 14px radius) over a blurred ink scrim, sliding from -10px and 98.5% scale over 380ms. A 64px input row, pill scope filters, grouped results with 44px icon tiles, gold-tint match highlights, keyboard hints in `kbd`, and a ring empty state. On the hero it is triggered by an Ink 3 search field with a keyboard hint.

### Tabs and Wizard
- **Tabs:** a Paper 2 segmented track (8px) with 40px uppercase tabs; selected is white with card-rest shadow; panels fade up 6px over 420ms; arrow keys move between tabs.
- **Stepper:** 32px circular step dots joined by 2px lines. Done = gold fill and gold connector; current = Ink outline with a 4px Gold Tint halo; upcoming = hairline and slate. Autosave shows a green dot.

### Signature: Generations Ring Table
See Shapes → The Ring. It is the first-viewport object on the home page, an interactive SVG with a live readout, entrance animation (rings draw from the centre outward over 1100ms, staggered 38ms, seats fade in after), and full reduced-motion fallback.

### Other recurring patterns
- **Impact ledger:** four Stat figures above slate captions, a 2px Ink top rule and hairline column rules.
- **PDF viewer:** Ink toolbar with tabular page counter and zoom, a #2A2A28 stage, A4 white pages. Reading in the page is primary; download is secondary.
- **Timeline:** 28px nodes on a 2px hairline spine; done = Ink with a gold centre, next = gold outline with tint halo.
- **Donor strip:** typographic wordmarks or greyscale logos in a hairline grid that colour and reveal an arrow on hover.
- **Bands:** an Ink CTA band with arcs, a Gold Wash newsletter band.
- **Notice:** 8px, navy on Navy Tint by default; gold and success variants.
- **Toast:** Ink bar (8px corners) at bottom centre with a gold ring mark, rising 20px into place.

### Motion
- **Easing:** `--ease-out` cubic-bezier(.16, 1, .3, 1) for almost everything; `--ease-in-out` cubic-bezier(.65, 0, .35, 1) reserved.
- **Durations:** 160ms (colour and border changes), 220ms (hovers, menus, nav underline, header compaction), 600ms (photo colour, progress), 700ms (scroll reveals: 14px rise and fade).
- **Page transitions:** cross-document view transitions (`@view-transition { navigation: auto }`) with the header pinned as `site-header`.
- **Reduced motion:** all animation and transition durations collapse to 0.01ms, the seat rotation stops, the ring draw is skipped.

## Do's and Don'ts

### Do:
- **Do** use Signal Gold (#FFCC02) for one action per view, plus the current generation and active states.
- **Do** keep the ratio near 60% white/paper, 30% ink, 10% gold per screen.
- **Do** set display type in Archivo 800 and widen it with importance (108% → 120%) instead of adding families.
- **Do** set every year, count and page number with tabular lining figures.
- **Do** use the ring (rings, ring marks, arcs, ring loader) for identity and state, one ring held at a time, gold for the present and hairline for the past.
- **Do** keep surfaces flat at rest and lift cards by 2px with the hover shadow only on interaction.
- **Do** show focus as a 2px navy outline offset 2px, switching to gold on ink grounds.
- **Do** open research in the in-page viewer, with download as a secondary action.
- **Do** label sample or pending content clearly until PIPS supplies it.
- **Do** check every component at 390px and with long Albanian and Serbian strings.

### Don't:
- **Don't** use gold for body text, or as a large field behind long text.
- **Don't** turn the old site's yellow bars into backgrounds, or otherwise resemble the old site.
- **Don't** introduce a third accent colour; navy is links and focus only, green and red are status only.
- **Don't** set body copy in Archivo or headings in Inter.
- **Don't** scatter rings as background decoration or light more than one ring at a time.
- **Don't** stack cards inside cards.
- **Don't** put a tracked uppercase label above a heading; small uppercase labels only name groups of controls.
- **Don't** use emoji or icon tiles above headings; icons are inline 1.75-stroke SVG.
- **Don't** lead a page with a photo hero over three equal news cards.
