/* PIPS prototype — shared renderers (cards, covers, people).
   Load after data.js and app.js. Every listing page uses these so a
   component is defined once. */
(function () {
  "use strict";
  const { icon, esc } = window.PIPS;
  const D = window.PIPS_DATA || {};

  const TOPIC_TAG = "tag-navy";      // research topics
  const TYPE_TAG = "tag-ink";        // publication types
  const ACT_TAG = "tag-gold";        // activities

  function initials(name) {
    return (name || "").replace(/\(.*?\)/g, "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  }

  /* Generated document cover — used when a publication has no cover image */
  function cover(item, opts = {}) {
    const variant = opts.variant || (item.kind === "Policy Brief" ? "" : item.kind === "Report" || item.kind === "Research Paper" ? "is-navy" : item.kind === "Brochure" ? "is-gold" : item.kind === "Strategy" ? "is-gold" : "is-paper");
    return `<div class="cover-gen ${variant}"><span class="cg-type">${esc(item.kind || "")}</span><span class="cg-title">${esc(item.title)}</span><span class="cg-foot"><i></i>PIPS · ${esc(item.year || "")}</span></div>`;
  }
  function coverBox(item, lg) {
    const img = item.cover ? `<img src="${esc(item.cover)}" alt="" loading="lazy" data-fb="remove" data-legacy="${esc(item.legacyId || "")}">` : "";
    return `<div class="doc-cover${lg ? " doc-cover--lg" : ""}">${cover(item)}${img ? `<div style="position:absolute;inset:0">${img}</div>` : ""}</div>`;
  }

  function activityCard(a, opts = {}) {
    const feature = opts.feature;
    return `<article class="card${feature ? " card--feature" : ""} reveal">
      <div class="card-media"><img src="${esc(a.image || "assets/img/placeholder.svg")}" alt="" loading="lazy" data-fb="default" data-legacy="${esc(a.legacyId || "")}"></div>
      <div class="card-body">
        <div class="tag-row"><a class="tag ${ACT_TAG}" href="activities.html?category=${encodeURIComponent(a.category)}">${esc(a.category)}</a>${a.year ? `<span class="tag tag-outline num">${a.year}</span>` : ""}</div>
        <h3 class="card-title"><a href="activity.html?id=${encodeURIComponent(a.id)}">${esc(a.title)}</a></h3>
        <p class="card-excerpt">${esc(a.excerpt || "")}</p>
        <div class="card-meta"><span class="num">${esc(a.date || "")}</span>${a.location ? `<span class="dot"></span><span>${esc(a.location)}</span>` : ""}</div>
      </div>
    </article>`;
  }

  function docCard(item, type) {
    const isRes = type === "research";
    const href = `item.html?type=${isRes ? "research" : "publication"}&id=${encodeURIComponent(item.id)}`;
    const tags = isRes
      ? `<span class="tag ${TOPIC_TAG}">${esc(item.topic)}</span><span class="tag tag-gray">${esc(item.kind)}</span>`
      : `<span class="tag ${TYPE_TAG}">${esc(item.kind)}</span>`;
    const by = isRes && item.authors && item.authors.length ? `<span>${esc(item.authors.slice(0, 2).join(", "))}${item.authors.length > 2 ? " +" + (item.authors.length - 2) : ""}</span><span class="dot"></span>` : "";
    return `<article class="doc-card reveal">
      ${coverBox(item)}
      <div class="card-body">
        <div class="tag-row">${tags}</div>
        <h3 class="card-title"><a href="${href}">${esc(item.title)}</a></h3>
        <p class="card-excerpt">${esc(item.summary || "")}</p>
        <div class="card-meta">${by}<span class="num">${esc(item.date || item.year || "")}</span></div>
      </div>
    </article>`;
  }

  function photo(p, ink) {
    return p.photo
      ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" data-fb="mono" data-mono="${initials(p.name)}"${ink ? " data-ink" : ""}>`
      : `<div class="monogram${ink ? " is-ink" : ""}"><span>${initials(p.name)}</span></div>`;
  }

  function personCard(p, opts = {}) {
    const links = opts.contact ? `<div class="person-links">
        ${p.email ? `<a href="mailto:${esc(p.email)}" aria-label="Email ${esc(p.name)}">${icon("mail")}</a>` : `<a href="mailto:info@pips-ks.org" aria-label="Email ${esc(p.name)}">${icon("mail")}</a>`}
        ${`<a href="${esc(p.linkedin || "https://www.linkedin.com/")}" aria-label="${esc(p.name)} on LinkedIn">${icon("linkedin")}</a>`}
      </div>` : "";
    return `<article class="person reveal">
      <div class="person-photo">${photo(p, opts.ink)}</div>
      <div>
        <h3 class="person-name">${esc(p.name)}</h3>
        <p class="person-role">${esc(p.role || "")}${p.org ? ` · ${esc(p.org)}` : ""}</p>
      </div>
      ${opts.bio && p.bio ? `<p class="person-bio">${esc(p.bio)}</p>` : ""}
      ${links}
    </article>`;
  }

  function authorCard(name, bio) {
    const person = [...(D.staff || []), ...(D.board || []), ...(D.associates || [])].find(p => p.name === name) || {};
    return `<div class="author-card">
      <div class="avatar">${person.photo ? `<img src="${esc(person.photo)}" alt="" data-fb="initials" data-mono="${initials(name)}">` : `<span>${initials(name)}</span>`}</div>
      <div><h4>${esc(name)}</h4><p>${esc(bio || person.role || "Author")}</p>
        <a class="link-arrow" href="${person.linkedin ? esc(person.linkedin) : "mailto:info@pips-ks.org"}">${icon(person.linkedin ? "linkedin" : "mail")} Connect</a></div>
    </div>`;
  }

  function donorTile(d, quiet) {
    return `<a class="donor" href="${esc(d.url || "#")}" target="_blank" rel="noopener" aria-label="${esc(d.name)} (opens in a new tab)">
      ${d.logo ? `<img class="donor-mark" src="${esc(d.logo)}" alt="" loading="lazy">` : ""}
      <span class="wm">${esc(d.name)}</span>
      ${quiet ? "" : icon("external", "out")}
    </a>`;
  }

  function pdfViewer(item, pages) {
    pages = pages || [];
    const body = pages.map((pg, i) => `<div class="pdf-page"><h6>${esc(pg.h)}</h6>${pg.p.map(t => `<p>${esc(t)}</p>`).join("")}${Array.from({ length: pg.lines || 6 }, (_, k) => `<div class="pdf-line" style="width:${70 + ((i * 7 + k * 13) % 30)}%"></div>`).join("")}<div class="pg-foot"><span>PIPS · ${esc(item.title).slice(0, 60)}</span><span class="num">${i + 2}</span></div></div>`).join("");
    return `<div class="pdf-viewer" data-pdf>
      <div class="pdf-toolbar on-ink">
        <span class="title">${esc(item.title)}</span>
        <button class="icon-btn" type="button" data-prev aria-label="Previous page">${icon("left")}</button>
        <span class="pg num">1 / 1</span>
        <button class="icon-btn" type="button" data-next aria-label="Next page">${icon("right")}</button>
        <span class="sep"></span>
        <button class="icon-btn" type="button" data-zout aria-label="Zoom out">${icon("minus")}</button>
        <span class="zm num" style="min-width:44px;text-align:center">100%</span>
        <button class="icon-btn" type="button" data-zin aria-label="Zoom in">${icon("plus")}</button>
        <span class="sep"></span>
        <button class="icon-btn" type="button" data-fs aria-label="Full screen">${icon("expand")}</button>
      </div>
      <div class="pdf-stage">
        <div class="pdf-page is-cover">${cover(item)}</div>
        ${body}
      </div>
    </div>`;
  }

  // A generation's seminar year as a horizontal line of months (home, School of Politics, apply).
  // The last seminar takes only its own width, so the line runs to the right edge.
  function seminarLine(el, sem, today = new Date("2026-10-11")) {
    if (sem.length > 1) el.style.setProperty("--cols", `repeat(${sem.length - 1}, minmax(0, 1fr)) auto`);
    let nextMarked = false;
    el.innerHTML = sem.map(s => {
      const d = new Date(s.iso || s.date);
      const done = !isNaN(d) && d < today;
      const next = !done && !nextMarked && !isNaN(d); if (next) nextMarked = true;
      // "Seminar I: Topic" → the number on top, a short topic below; month and year, no days
      const c = s.title.indexOf(":");
      const name = c > 0 ? s.title.slice(0, c) : s.title, topic = c > 0 ? s.title.slice(c + 1).trim() : "";
      const short = topic.split(/,| and /)[0].trim(); // the full title is on hover and for screen readers
      const month = isNaN(d) ? (s.date || "") : d.toLocaleString("en-US", { month: "short" });
      return `<li class="${done ? "is-done" : next ? "is-next" : ""}" title="${esc(s.title)} · ${esc(s.date || "")}"><span class="htl-m"><time datetime="${esc(s.iso || "")}">${esc(month)} <span class="htl-y">${isNaN(d) ? "" : d.getFullYear()}</span></time></span><span class="htl-dot" aria-hidden="true"></span><b>${esc(name)}</b><span class="htl-t" aria-hidden="true">${esc(short)}</span><span class="sr-only">${esc(topic)}, ${esc(s.date || "")}</span></li>`;
    }).join("");
  }

  window.PIPS_R = { cover, coverBox, activityCard, docCard, personCard, authorCard, donorTile, pdfViewer, initials, photo, seminarLine };
})();
