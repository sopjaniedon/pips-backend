# PIPS website redesign — design prototype

Clickable HTML prototype and design system for the new website of the Prishtina Institute for Political Studies (pips-ks.org).

## View it

Open `prototype/index.html` in a browser. No build step or server is needed. Fonts (Google Fonts) and the contact map need an internet connection.

- `prototype/` contains the 19 pages, the shared CSS and JavaScript, content data (`assets/js/data.js`) and images.
- `prototype/design-system.html` shows the live design system: tokens and components.
- `prototype/admin/` is the admin / CMS back office prototype (see below).
- `DESIGN.md` documents the design system.
- `PRODUCT.md` holds the product context.

## Admin prototype

Open `prototype/admin/index.html` (or "Staff login" in the site footer). Any email, password and 2FA code work; pick a role on the sign-in screen (Administrator, SOP Coordinator, Editor, Reviewer, Developer) to see how permissions change the menus and actions.

It covers the dashboard, School of Politics applications (review, scoring, stages, applicant emails, passport data masking), application cycles and form builder, generations, alumni, the program page, activities / research / publications editors with EN · SQ · SR, news and newsletter, pages and homepage, media library, topics, people, donors, careers, contact inbox, subscribers, users and roles, settings and the audit log.

Changes are saved in the browser (localStorage). "Reset demo data" in the user menu restores the starting state. Applications submitted on `apply.html` appear in the admin's Applications list. Applicants, messages and subscribers are fictional demo records.

Some browsers block localStorage between `file://` pages; if the apply → admin hand-off doesn't show up, serve the folder instead: `python3 -m http.server 8765 --directory prototype`.

## Notes

- This is a visual prototype only. There is no real backend: the admin runs entirely in the browser and nothing is sent to a server.
- Content comes from the current pips-ks.org. Items marked "pending" or "sample" are waiting on material from PIPS.
- The homepage has two hero versions (Rings and Carousel). Desktop switches between them with the tab on the left edge; phones always show the carousel.
