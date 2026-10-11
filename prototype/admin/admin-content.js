/* PIPS Admin — Website content: activities, research, publications, news, pages, media, taxonomies. */
(function () {
  "use strict";
  const { $, $$, esc, icon, pill, avatar, field, input, select, toggle, formData, empty, pageHead, locked, toast, drawer, modal, confirmBox, menu, sortable, route, setQuery, fmtD, fmtDT, ago, nowISO, uid, slugify, src } = A;
  const S = () => A.state;
  const PERM = "Activities, research, publications";
  const TYPES = {
    activities: { one: "activity", title: "Activities", pub: "activity.html?id=", list: "activities.html", catKey: "category", catTax: "activityCategories", catLabel: "Category", dateLabel: "Event date" },
    research: { one: "research paper", title: "Research", pub: "item.html?type=research&id=", list: "research.html", catKey: "kind", catTax: "researchTypes", catLabel: "Type", dateLabel: "Publish date" },
    publications: { one: "publication", title: "Publications", pub: "item.html?type=publications&id=", list: "publications.html", catKey: "kind", catTax: "publicationTypes", catLabel: "Type", dateLabel: "Publish date" }
  };
  const STATUSES = ["Published", "Draft", "Scheduled", "Archived"];
  const isoToLabel = iso => { const d = A.toD(iso); return isNaN(d) ? "" : `${d.getDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()]} ${d.getFullYear()}`; };
  const LANG_NAME = { en: "English", sq: "Shqip", sr: "Srpski" };

  /* ---------- List ---------- */
  route(/^\/content\/(activities|research|publications)$/, (v, [type], q) => {
    if (!A.can(PERM)) { v.innerHTML = locked(type); return; }
    const T = TYPES[type], all = S().content[type], edit = A.can(PERM, "F");
    const counts = Object.fromEntries(STATUSES.map(s => [s, all.filter(x => x.status === s).length]));
    const cats = S().taxonomies[T.catTax];
    const years = [...new Set(all.map(x => x.year).filter(Boolean))].sort((a, b) => b - a);
    const sel = new Set();
    const list = all.filter(x => (!q.status || x.status === q.status) && (!q.cat || x[T.catKey] === q.cat) && (!q.year || String(x.year) === q.year) && (!q.lang || x.langs[q.lang] !== "on") && (!q.topic || (x.topics || []).includes(q.topic)) && (!q.q || (x.title + " " + (x.excerpt || x.summary || "")).toLowerCase().includes(q.q.toLowerCase())));
    v.innerHTML = `${pageHead(T.title, type === "activities" ? "Seminars, regional events and press. Newest first on the public site, 12 per “Load more”." : type === "research" ? "Analytical output only: policy briefs, research papers, reports. Each opens in the in-page PDF viewer." : "Institutional output: annual reports, brochures, strategy, open calls, newsletter archive.",
      `<a class="btn btn-secondary" href="../${T.list}" target="_blank" rel="noopener">${icon("external", "i-sm")} View on site</a>${edit ? `<a class="btn btn-primary" href="#/content/${type}/new">${icon("plus", "i-sm")} New ${T.one}</a>` : ""}`)}
      <div class="card-a">
        <div class="atabs">${[["", "All", all.length]].concat(STATUSES.map(s => [s, s, counts[s]])).map(([k, l, n]) => `<button type="button" data-st="${k}" aria-selected="${(q.status || "") === k}">${l}<span class="n">${n}</span></button>`).join("")}</div>
        <div class="toolbar"><div class="search">${icon("search", "i-sm")}<input class="input" id="q" placeholder="Search titles…" value="${esc(q.q || "")}"></div>
          ${A.select("cat", [["", "All " + T.catLabel.toLowerCase() + "s"]].concat(cats), q.cat || "", 'data-f="cat"')}
          ${type === "research" ? A.select("topic", [["", "All topics"]].concat(S().taxonomies.researchTopics), q.topic || "", 'data-f="topic"') : ""}
          ${A.select("year", [["", "All years"]].concat(years.map(String)), q.year || "", 'data-f="year"')}
          ${A.select("lang", [["", "Any translation"], ["sq", "Missing Albanian"], ["sr", "Missing Serbian"]], q.lang || "", 'data-f="lang"')}
          <span class="muted" style="margin-left:auto;font-size:.75rem">${list.length} shown</span></div>
        <div id="bulk"></div>
        ${list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr>${edit ? '<th class="cb"><label class="check"><input type="checkbox" id="all" aria-label="Select all"></label></th>' : ""}<th></th><th>Title</th><th>${T.catLabel}</th><th>Date</th><th>Languages</th><th>Status</th><th>Updated</th><th class="right">Views</th><th></th></tr></thead><tbody>
          ${list.map(x => { const img = x.image || x.cover; return `<tr class="is-click" data-id="${esc(x.id)}">${edit ? `<td class="cb"><label class="check"><input type="checkbox" data-sel="${esc(x.id)}" aria-label="Select"></label></td>` : ""}
            <td style="width:64px">${img ? `<img class="thumb" src="${esc(src(img))}" alt="" loading="lazy">` : `<span class="thumb" style="display:grid;place-items:center;color:var(--slate)">${icon(type === "activities" ? "image" : "doc", "i-sm")}</span>`}</td>
            <td style="max-width:440px"><span class="t-title">${esc(x.title)}${x.featured ? ' <span class="pill pill-gold no-dot" style="margin-left:4px">Homepage</span>' : ""}</span><span class="t-sub">${esc((x.excerpt || x.summary || "").slice(0, 110))}${(x.excerpt || x.summary || "").length > 110 ? "…" : ""}</span></td>
            <td>${pill(x[T.catKey] || "—", "gray", true)}${type === "research" && x.topic ? `<span class="t-sub">${esc(x.topic)}</span>` : ""}</td>
            <td class="nowrap">${esc(x.date || "—")}</td><td>${A.langs(x.langs)}</td>
            <td>${A.statusPill(x.status)}${x.status === "Scheduled" && x.publishAt ? `<span class="t-sub">${fmtDT(x.publishAt)}</span>` : ""}</td>
            <td class="nowrap"><span class="t-sub" style="margin:0">${esc(A.userName(x.by))}</span><span class="t-sub">${ago(x.updated)}</span></td>
            <td class="right num">${x.views ? x.views.toLocaleString("en") : "—"}</td>
            <td class="right"><button class="icon-btn" data-more="${esc(x.id)}" aria-label="Actions">${icon("more")}</button></td></tr>`; }).join("")}</tbody></table></div>` : `<div class="tbl-empty">${icon("file", "i-lg")}Nothing matches these filters.</div>`}
      </div>`;
    let qt; $("#q", v).oninput = e => { clearTimeout(qt); qt = setTimeout(() => { setQuery({ q: e.target.value }); const i = $("#q"); i.focus(); i.setSelectionRange(99, 99); }, 250); };
    $$("[data-f]", v).forEach(s => s.onchange = () => setQuery({ [s.dataset.f]: s.value }));
    $$("[data-st]", v).forEach(b => b.onclick = () => setQuery({ status: b.dataset.st }));
    $$("tr[data-id]", v).forEach(tr => tr.addEventListener("click", e => { if (e.target.closest("input,button,label")) return; location.hash = `#/content/${type}/${tr.dataset.id}`; }));
    $$("[data-more]", v).forEach(b => b.onclick = e => rowMenu(e.currentTarget, type, all.find(x => x.id === b.dataset.more)));
    const drawBulk = () => {
      const b = $("#bulk", v);
      b.innerHTML = sel.size ? `<div class="bulkbar"><b>${sel.size}</b> selected <button class="btn btn-sm" data-b="Published">${icon("check", "i-sm")} Publish</button><button class="btn btn-sm" data-b="Draft">Unpublish</button><button class="btn btn-sm" data-b="Archived">${icon("archive", "i-sm")} Archive</button><button class="btn btn-sm" data-b="clear" style="margin-left:auto">Clear</button></div>` : "";
      $$("[data-b]", b).forEach(x => x.onclick = () => { if (x.dataset.b === "clear") { sel.clear(); A.render(); return; } all.filter(i => sel.has(i.id)).forEach(i => { i.status = x.dataset.b; i.updated = nowISO(); i.by = A.me().id; }); A.log(`Bulk set ${sel.size} ${type} to ${x.dataset.b}`, T.title, "content"); A.save(); A.refreshNav(); toast(`${sel.size} items → ${x.dataset.b}`); A.render(); });
    };
    $$("[data-sel]", v).forEach(cb => cb.onchange = () => { cb.checked ? sel.add(cb.dataset.sel) : sel.delete(cb.dataset.sel); cb.closest("tr").classList.toggle("is-selected", cb.checked); drawBulk(); });
    const al = $("#all", v); if (al) al.onchange = () => { $$("[data-sel]", v).forEach(cb => { cb.checked = al.checked; cb.onchange(); }); };
  });

  function rowMenu(anchor, type, x) {
    const T = TYPES[type], edit = A.can(PERM, "F");
    menu(anchor, `<a href="#/content/${type}/${esc(x.id)}">${icon("edit", "i-sm")} ${edit ? "Edit" : "Open"}</a><a href="../${T.pub}${encodeURIComponent(x.id)}" target="_blank" rel="noopener">${icon("external", "i-sm")} View on site</a>
      ${edit ? `<button type="button" data-a="dup">${icon("copy", "i-sm")} Duplicate</button><button type="button" data-a="status">${icon(x.status === "Published" ? "eyeoff" : "check", "i-sm")} ${x.status === "Published" ? "Unpublish" : "Publish now"}</button><button type="button" data-a="archive">${icon("archive", "i-sm")} Archive</button><hr><button type="button" class="danger" data-a="del">${icon("trash", "i-sm")} Move to trash</button>` : ""}`, m => {
      $$("[data-a]", m).forEach(b => b.onclick = () => {
        const list = S().content[type], k = b.dataset.a;
        if (k === "dup") { const c = A.clone(x); c.id = x.id + "-copy-" + Date.now().toString(36).slice(-3); c.title = x.title + " (copy)"; c.status = "Draft"; c.views = 0; c.updated = nowISO(); c.by = A.me().id; list.splice(list.indexOf(x), 0, c); A.save(); location.hash = `#/content/${type}/${c.id}`; toast("Duplicated as draft"); }
        if (k === "status") { x.status = x.status === "Published" ? "Draft" : "Published"; x.updated = nowISO(); A.log(x.status === "Published" ? "Published " + T.one : "Unpublished " + T.one, x.title); A.save(); A.refreshNav(); A.render(); toast(x.status); }
        if (k === "archive") { x.status = "Archived"; A.save(); A.render(); toast("Archived — hidden from the site, kept in the CMS"); }
        if (k === "del") confirmBox({ title: "Move to trash?", text: `<b>${esc(x.title)}</b> is removed from the site. Items in the trash are kept for 30 days and can be restored by an administrator.`, ok: "Move to trash", danger: true, onOk() { const i = list.indexOf(x); list.splice(i, 1); A.log("Moved to trash", x.title); A.save(); A.refreshNav(); A.render(); toast("Moved to trash", () => { list.splice(i, 0, x); A.save(); A.refreshNav(); A.render(); }); } });
      });
    });
  }

  /* ---------- Editor ---------- */
  route(/^\/content\/(activities|research|publications)\/([\w-]+)$/, (v, [type, id], q) => {
    if (!A.can(PERM)) { v.innerHTML = locked(type); return; }
    const T = TYPES[type], list = S().content[type], edit = A.can(PERM, "F");
    const isNew = id === "new";
    if (isNew && !edit) { v.innerHTML = locked("creating " + type); return; }
    let x = isNew ? null : list.find(i => i.id === id);
    if (!isNew && !x) { v.innerHTML = `<div class="card-a">${empty("Not found", "This item may have been moved to the trash.", `<a class="btn btn-secondary" href="#/content/${type}">Back</a>`)}</div>`; return; }
    // work on a draft copy; commit on save
    const d = isNew ? { id: "", title: "", status: "Draft", langs: { en: "off", sq: "off", sr: "off" }, iso: nowISO().slice(0, 10), year: A.TODAY.getFullYear(), body: [], gallery: [], donors: [], topics: [], authors: [], by: A.me().id, views: 0, tr: {}, [T.catKey]: S().taxonomies[T.catTax][0] } : A.clone(x);
    d.tr = d.tr || {};
    d.seo = d.seo || { title: "", desc: "" };
    d.revisions = d.revisions || [{ at: d.updated, by: d.by, note: isNew ? "Created" : "Published" }, { at: (d.iso || "2026-01-01") + "T09:12", by: d.by, note: "First draft" }];
    let lang = q.lang || "en";
    const L = () => lang === "en" ? d : (d.tr[lang] = d.tr[lang] || { title: "", excerpt: "", summary: "", body: [] });
    const bodyHTML = b => (Array.isArray(b) ? b.map(p => `<p>${esc(p)}</p>`).join("") : b) || "<p></p>";
    const donorsAll = S().donors;
    const people = S().staff.concat(S().associates).map(p => p.name);
    let dirty = false;

    function draw() {
      const l = L();
      const enRef = lang !== "en" ? `<div class="callout gold" style="margin-bottom:12px">${icon("globe", "i-sm")}<span>Translating to <b>${LANG_NAME[lang]}</b>${lang === "sr" ? ` (${esc(S().settings.serbianScript)} script)` : ""}. English original: <i>${esc(d.title || "—")}</i>. Empty fields fall back to English on the public site.</span></div>` : "";
      const img = d.image || d.cover;
      v.innerHTML = `${pageHead("", "", "", [[T.title, "#/content/" + type], isNew ? "New " + T.one : (d.title.length > 60 ? d.title.slice(0, 60) + "…" : d.title)])}
        <div class="editor-top" style="margin-top:-8px">
          ${A.statusPill(d.status)}<span class="small">${isNew ? "Not saved yet" : `Last saved ${ago(d.updated)} by ${esc(A.userName(d.by))}`}</span>
          <div class="lang-tabs" style="margin-left:auto" role="group" aria-label="Content language">${["en", "sq", "sr"].map(k => { const st = k === "en" ? (d.title ? "ok" : "") : d.langs[k] === "on" ? "ok" : d.langs[k] === "part" ? "part" : ""; return `<button type="button" data-lang="${k}" aria-pressed="${lang === k}"><span class="st ${st}"></span>${k.toUpperCase()}</button>`; }).join("")}</div>
          <button class="btn btn-secondary btn-sm" id="preview">${icon("eye", "i-sm")} Preview</button>
          ${edit ? `<button class="btn btn-secondary btn-sm" id="save-draft">${d.status === "Published" ? "Save as draft" : "Save draft"}</button><button class="btn btn-primary btn-sm" id="publish">${icon("check", "i-sm")} ${d.status === "Published" ? "Update" : d.status === "Scheduled" ? "Update schedule" : "Publish"}</button>` : ""}
        </div>
        <div class="g g-main-l">
          <div id="ed-main">${enRef}
            <div class="card-a"><div class="card-b">
              <textarea class="title-input" id="title" rows="1" placeholder="${lang === "en" ? "Title" : "Translated title"}">${esc(l.title || "")}</textarea>
              ${lang === "en" ? `<div class="slug">${icon("link", "i-sm")} pips-ks.org/${type}/<input id="slug" value="${esc(d.id || slugify(d.title))}" aria-label="URL slug"><button class="reveal-btn" type="button" id="reslug">Regenerate</button></div>` : ""}
              <div style="margin-top:16px">${field(type === "activities" ? "Excerpt" : "Summary / abstract", `<textarea class="textarea" id="excerpt" rows="3" maxlength="400">${esc(type === "activities" ? (l.excerpt || "") : (l.summary || ""))}</textarea>`, { help: "Shown on cards. 2–3 sentences, about 200 characters." })}</div>
            </div></div>
            ${type === "activities" ? `<div class="card-a"><div class="card-h"><h2>Body</h2></div><div class="card-b">${A.rte("body", bodyHTML(l.body))}</div></div>
              <div class="card-a"><div class="card-h"><h2>Photo gallery</h2><span class="sub">strip below the body copy</span></div><div class="card-b"><div class="gal">${(d.gallery || []).map((g, i) => `<div class="g-item"><img src="${esc(src(g))}" alt=""><button type="button" data-delgal="${i}" aria-label="Remove photo">${icon("x", "i-sm")}</button></div>`).join("")}<button type="button" class="g-add" id="addgal">${icon("plus")}</button></div></div></div>`
              : `<div class="card-a"><div class="card-h"><h2>Document</h2><span class="sub">opens in the in-page PDF viewer · “Download PDF” is secondary</span></div><div class="card-b">
                ${d.pdf ? `<div class="doc-tile"><span class="ext">PDF</span><div><b>${esc(slugify(d.title).slice(0, 48) || "document")}.pdf</b><small>${lang === "en" ? "English version" : "Uses English PDF unless a translated file is uploaded"}</small></div><div class="actions"><a class="btn btn-ghost btn-sm" href="${esc(d.pdf)}" target="_blank" rel="noopener">${icon("eye", "i-sm")} Open</a><button class="btn btn-ghost btn-sm" id="replace-pdf">Replace</button></div></div>` : ""}
                <div class="dropzone" tabindex="0" role="button" id="pdfdrop" style="margin-top:${d.pdf ? 12 : 0}px">${icon("upload", "i-lg")}<b>${d.pdf ? "Upload a " + (lang === "en" ? "new version" : LANG_NAME[lang] + " version") : "Drop the PDF here or click to browse"}</b><p class="small">PDF up to 40 MB · text-based PDFs are searchable on the site</p><input type="file" accept="application/pdf"></div>
              </div></div>
              <div class="card-a"><div class="card-h"><h2>Authors</h2><span class="sub">shared Author Card: photo, short bio, connect link</span></div><div class="card-b"><div class="chips" id="authors">${(d.authors || []).map((a, i) => `<span class="chip">${esc(a)}<button type="button" data-dela="${i}" aria-label="Remove ${esc(a)}">${icon("x", "i-sm")}</button></span>`).join("")}</div>
                <div class="row" style="margin-top:10px"><input class="input" id="author-in" list="people-list" placeholder="Add author — staff, associate or external"><datalist id="people-list">${people.map(p => `<option value="${esc(p)}">`).join("")}</datalist><button class="btn btn-secondary btn-sm" id="add-author" type="button">Add</button></div></div></div>`}
            <div class="card-a"><div class="card-h"><h2>Search & social</h2></div><div class="card-b g g-2">
              ${field("SEO title", `<input class="input" id="seo-title" value="${esc(d.seo.title)}" placeholder="${esc(d.title)}">`, { help: "Leave empty to use the title." })}
              ${field("Meta description", `<textarea class="textarea" id="seo-desc" rows="2" style="min-height:64px" placeholder="${esc((d.excerpt || d.summary || "").slice(0, 155))}">${esc(d.seo.desc)}</textarea>`, { help: `<span id="seo-count">${(d.seo.desc || "").length}</span> / 160` })}
              <div class="field-span" style="border:1px solid var(--ad-line);border-radius:10px;padding:12px 14px"><div class="small" style="color:var(--ok)">pips-ks.org › ${type} › ${esc(d.id || "…")}</div><div style="color:#1a0dab;font-size:1rem;margin:2px 0">${esc(d.seo.title || d.title || "Title")} | PIPS</div><div class="small">${esc((d.seo.desc || d.excerpt || d.summary || "").slice(0, 160))}</div></div>
            </div></div>
          </div>
          <div class="sticky-col side-panel" id="ed-side">
            <div class="card-a"><div class="card-h"><h2>Publishing</h2></div><div class="card-b">
              ${field("Status", A.select("status", STATUSES, d.status, 'id="status"'))}
              <div id="sched" ${d.status === "Scheduled" ? "" : "hidden"} style="margin-top:14px">${field("Publish at", `<input class="input" type="datetime-local" id="publishAt" value="${esc(d.publishAt || "")}">`, { help: "Pristina time (CET)" })}</div>
              <div style="margin-top:14px">${field(T.dateLabel, `<input class="input" type="date" id="iso" value="${esc(d.iso || "")}">`)}</div>
              <div class="stack-2" style="margin-top:14px">${type === "activities" ? toggle("featured", d.featured, "Show on homepage", "Latest activities row (3 most recent featured)") + toggle("newsFeatured", d.newsFeatured, "Featured in News", "Reuses this entry in the News feed") : toggle("featured", d.featured, "Show on homepage", "Research & publications tabs")}</div>
            </div></div>
            <div class="card-a"><div class="card-h"><h2>${type === "activities" ? "Cover image" : "Cover"}</h2></div><div class="card-b">
              <div class="img-slot ${img ? "has" : ""}" style="${type === "activities" ? "" : "aspect-ratio:3/4;max-width:220px;margin:0 auto"}">${img ? `<img src="${esc(src(img))}" alt="">` : `<span>${icon("image", "i-lg")}</span>`}<div class="over"><button class="btn btn-sm" type="button" id="pick-img">${img ? "Replace" : "Choose image"}</button></div></div>
              ${type === "activities" ? `<p class="small" style="margin:8px 0 0">16:9, at least 1600 × 900. Alt text comes from the media library.</p>` : ""}
            </div></div>
            <div class="card-a"><div class="card-h"><h2>Classification</h2></div><div class="card-b">
              ${field(T.catLabel, A.select("cat", S().taxonomies[T.catTax], d[T.catKey], 'id="cat"'))}
              ${type === "research" ? `<div class="field" style="margin-top:14px"><label>Topics</label><div class="chips" id="topics">${S().taxonomies.researchTopics.map(t => `<button type="button" class="chip" data-topic="${esc(t)}" aria-pressed="${(d.topics || []).includes(t)}">${esc(t)}</button>`).join("")}</div><span class="help">First selected topic is the primary tag on cards.</span></div>` : ""}
              ${type !== "publications" ? `<div style="margin-top:14px">${field("Programme", A.select("program", [["", "None"]].concat((A.DATA.programs || []).map(p => [p.key, p.name])), d.program || "", 'id="program"'))}</div>` : ""}
              ${type === "activities" ? `<div style="margin-top:14px">${field("Location", `<input class="input" id="location" value="${esc(d.location || "")}" placeholder="e.g. Pristina">`)}</div>` : ""}
            </div></div>
            ${type === "activities" ? `<div class="card-a"><div class="card-h"><h2>Supported by</h2></div><div class="card-b"><div class="chips" id="donors">${donorsAll.filter(dn => dn.current || (d.donors || []).some(n => dn.name.includes(n) || n.includes(dn.short))).map(dn => `<button type="button" class="chip" data-donor="${esc(dn.short)}" aria-pressed="${(d.donors || []).some(n => dn.name.includes(n) || n === dn.short || dn.name === n)}">${esc(dn.short)}</button>`).join("")}</div><p class="small" style="margin:8px 0 0">Logos link to the Donors page.</p></div></div>` : ""}
            <div class="card-a"><div class="card-h"><h2>Translations</h2></div><div class="card-b">${["sq", "sr"].map(k => `<div class="row" style="padding:6px 0"><span style="width:70px">${LANG_NAME[k]}</span>${A.select("ls-" + k, [["off", "Not started"], ["part", "In progress"], ["on", "Complete"]], d.langs[k], `data-ls="${k}" style="min-height:34px"`)}</div>`).join("")}<p class="small" style="margin:8px 0 0">Machine-translation drafts can be added later — a human always reviews before “Complete”.</p></div></div>
            <div class="card-a"><div class="card-h"><h2>Revisions</h2><span class="sub">${d.revisions.length}</span></div><div class="card-b"><ul class="feed">${d.revisions.slice(0, 5).map((r, i) => `<li><span class="fi">${icon("history")}</span><div><p>${esc(r.note)}</p><small>${esc(A.userName(r.by))} · ${fmtDT(r.at)}${i ? ` · <button class="reveal-btn" type="button" data-restore="${i}">Restore</button>` : " · current"}</small></div></li>`).join("")}</ul></div></div>
            ${!isNew && edit ? `<button class="btn btn-danger btn-block" id="trash" style="margin-top:16px">${icon("trash", "i-sm")} Move to trash</button>` : ""}
          </div>
        </div>`;
      A.bindRte(v);
      bind();
    }
    function collect() {
      const l = L();
      l.title = $("#title", v).value.trim();
      if (type === "activities") l.excerpt = $("#excerpt", v).value.trim(); else l.summary = $("#excerpt", v).value.trim();
      const rb = $("[data-rte=body] .rte-body", v); if (rb) l.body = $$("p,h2,blockquote,li", rb).map(p => p.innerText.trim()).filter(Boolean);
      if (lang === "en") { const s = $("#slug", v); d.id = slugify(s.value || d.title); }
      d.status = $("#status", v).value; d.publishAt = ($("#publishAt", v) || {}).value || d.publishAt;
      d.iso = $("#iso", v).value || d.iso; d.date = isoToLabel(d.iso); d.year = +String(d.iso).slice(0, 4);
      d[T.catKey] = $("#cat", v).value;
      const pr = $("#program", v); if (pr) d.program = pr.value || null;
      const lo = $("#location", v); if (lo) d.location = lo.value || null;
      const fe = $("[name=featured]", v); if (fe) d.featured = fe.checked;
      const nf = $("[name=newsFeatured]", v); if (nf) d.newsFeatured = nf.checked;
      d.seo = { title: $("#seo-title", v).value, desc: $("#seo-desc", v).value };
      $$("[data-ls]", v).forEach(s => d.langs[s.dataset.ls] = s.value);
      if (d.title) d.langs.en = "on";
      if (lang !== "en" && l.title && d.langs[lang] === "off") d.langs[lang] = "part";
    }
    function bind() {
      const ta = $("#title", v); const grow = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; }; grow(); ta.addEventListener("input", grow);
      if (isNew && lang === "en") ta.addEventListener("input", () => { const s = $("#slug", v); if (!s.dataset.touched) s.value = slugify(ta.value); });
      const sl = $("#slug", v); if (sl) sl.addEventListener("input", () => sl.dataset.touched = "1");
      const rs = $("#reslug", v); if (rs) rs.onclick = () => { sl.value = slugify(ta.value); };
      v.addEventListener("input", () => dirty = true, { once: true });
      $$("[data-lang]", v).forEach(b => b.onclick = () => { collect(); lang = b.dataset.lang; history.replaceState(null, "", `#/content/${type}/${id}${lang !== "en" ? "?lang=" + lang : ""}`); draw(); });
      $("#status", v).onchange = e => $("#sched", v).hidden = e.target.value !== "Scheduled";
      const sd = $("#seo-desc", v); sd.oninput = () => $("#seo-count", v).textContent = sd.value.length;
      $("#pick-img", v).onclick = () => A.pickMedia(m => { collect(); if (type === "activities") d.image = m.url; else d.cover = m.url; if (m.type === "image" && !m.alt) toast("This image has no alt text yet — add it in the media library"); draw(); });
      const ag = $("#addgal", v); if (ag) ag.onclick = () => A.pickMedia(m => { collect(); d.gallery = (d.gallery || []).concat(m.url); draw(); });
      $$("[data-delgal]", v).forEach(b => b.onclick = () => { collect(); d.gallery.splice(+b.dataset.delgal, 1); draw(); });
      $$("[data-topic]", v).forEach(b => b.onclick = () => { const t = b.dataset.topic, i = d.topics.indexOf(t); i >= 0 ? d.topics.splice(i, 1) : d.topics.push(t); d.topic = d.topics[0] || null; b.setAttribute("aria-pressed", i < 0); });
      $$("[data-donor]", v).forEach(b => b.onclick = () => { const n = b.dataset.donor; const on = b.getAttribute("aria-pressed") === "true"; const full = donorsAll.find(x => x.short === n); d.donors = (d.donors || []).filter(x => !(x === n || (full && (full.name === x || full.name.includes(x))))); if (!on) d.donors.push(n); b.setAttribute("aria-pressed", !on); });
      const aa = $("#add-author", v); if (aa) aa.onclick = () => { const val = $("#author-in", v).value.trim(); if (!val) return; collect(); d.authors = (d.authors || []).concat(val); draw(); };
      $$("[data-dela]", v).forEach(b => b.onclick = () => { collect(); d.authors.splice(+b.dataset.dela, 1); draw(); });
      const pd = $("#pdfdrop", v); if (pd) { const fi = $("input", pd); pd.onclick = () => fi.click(); pd.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fi.click(); } }; fi.onchange = () => { if (!fi.files[0]) return; collect(); A.addUpload(fi.files[0]); d.pdf = d.pdf || "#uploaded"; toast(`${fi.files[0].name} uploaded`); draw(); }; }
      const rp = $("#replace-pdf", v); if (rp) rp.onclick = () => $("#pdfdrop input", v).click();
      $$("[data-restore]", v).forEach(b => b.onclick = () => confirmBox({ title: "Restore this revision?", text: "The current version is kept in the history, so you can switch back.", ok: "Restore", onOk() { toast("Revision restored (prototype)"); } }));
      $("#preview", v).onclick = () => { collect(); preview(); };
      const save = (publish) => {
        collect();
        if (!d.title) { toast("Add an English title first"); lang = "en"; draw(); $("#title", v).focus(); return; }
        if (publish && d.status !== "Scheduled") d.status = "Published";
        if (!publish && d.status === "Published") d.status = "Draft";
        if (d.status === "Scheduled" && !d.publishAt) { toast("Pick a publish date and time"); $("#publishAt", v).focus(); return; }
        const doSave = () => {
          if (!isNew && x && x.id !== d.id && list.some(i => i.id === d.id)) { toast("Another item already uses this URL slug"); return; }
          if (list.some(i => i !== x && i.id === d.id)) d.id += "-" + Date.now().toString(36).slice(-3);
          d.updated = nowISO(); d.by = A.me().id;
          d.revisions.unshift({ at: d.updated, by: d.by, note: publish ? (d.status === "Scheduled" ? "Scheduled for " + fmtDT(d.publishAt) : "Published") : "Saved draft" });
          if (isNew) list.unshift(d); else Object.assign(x, d);
          A.log((publish ? (d.status === "Scheduled" ? "Scheduled " : isNew ? "Published " : "Updated ") : "Saved draft of ") + T.one, d.title);
          A.save(); A.refreshNav(); dirty = false;
          toast(publish ? (d.status === "Scheduled" ? "Scheduled" : "Published — live on the site") : "Draft saved");
          location.hash = `#/content/${type}/${d.id}`; if (!isNew) A.render();
        };
        const missing = ["sq", "sr"].filter(k => S().settings.languages[k] && d.langs[k] !== "on");
        if (publish && missing.length) confirmBox({ title: "Publish without all translations?", text: `${missing.map(k => LANG_NAME[k]).join(" and ")} ${missing.length > 1 ? "aren't" : "isn't"} complete. Visitors in ${missing.length > 1 ? "those languages" : "that language"} will see the English version${S().settings.fallback ? " with a small “Available in English” note" : ""}.`, ok: "Publish anyway", onOk() { doSave(); } });
        else doSave();
      };
      const sdr = $("#save-draft", v); if (sdr) sdr.onclick = () => save(false);
      const pb = $("#publish", v); if (pb) pb.onclick = () => save(true);
      const tr = $("#trash", v); if (tr) tr.onclick = () => confirmBox({ title: "Move to trash?", text: "Removed from the site; restorable for 30 days.", ok: "Move to trash", danger: true, onOk() { list.splice(list.indexOf(x), 1); A.log("Moved to trash", x.title); A.save(); A.refreshNav(); location.hash = "#/content/" + type; toast("Moved to trash"); } });
      if (!edit) $$("#ed-main input, #ed-main textarea, #ed-side input, #ed-side select, .rte-body", v).forEach(e => { e.disabled = true; e.contentEditable = false; });
    }
    function preview() {
      const l = L(), img = d.image || d.cover;
      modal({ title: `Preview · ${LANG_NAME[lang]}`, wide: true, body: `<div class="preview-frame"><div class="bar"><i></i><i></i><i></i><span style="margin-left:8px">pips-ks.org/${lang === "en" ? "" : lang + "/"}${type}/${esc(d.id || "new")}</span></div>
        <div style="padding:28px 32px;max-height:64vh;overflow:auto">${img ? `<img src="${esc(src(img))}" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;margin-bottom:18px">` : ""}
        <div class="tag-row" style="margin-bottom:10px"><span class="tag tag-gold">${esc(d[T.catKey] || "")}</span>${d.date ? `<span class="tag tag-gray">${esc(d.date)}</span>` : ""}${d.location ? `<span class="tag tag-gray">${esc(d.location)}</span>` : ""}</div>
        <h1 style="font-size:1.75rem">${esc(l.title || d.title || "Untitled")}</h1><p class="lede">${esc(l.excerpt || l.summary || d.excerpt || d.summary || "")}</p>
        ${(l.body && l.body.length ? l.body : d.body || []).map(p => `<p>${esc(p)}</p>`).join("")}
        ${d.donors && d.donors.length ? `<p class="small" style="margin-top:20px;border-top:1px solid var(--hairline);padding-top:12px">Supported by ${esc(d.donors.join(", "))}</p>` : ""}</div></div>`,
        foot: `<a class="btn btn-secondary" href="../${T.pub}${encodeURIComponent(d.id)}" target="_blank" rel="noopener">${icon("external", "i-sm")} Open live page</a><button class="btn btn-primary" data-close>Close preview</button>` });
    }
    draw();
  });

  /* ---------- News & newsletter ---------- */
  route(/^\/news$/, (v) => {
    if (!A.can(PERM)) { v.innerHTML = locked("news"); return; }
    const st = S().settings, acts = S().content.activities, edit = A.can(PERM, "F");
    const issues = S().newsletterIssues = S().newsletterIssues || [
      { id: "nl3", title: "PIPS Newsletter — September 2026", sent: "2026-10-01", recipients: 1261, opens: 48, status: "Sent" },
      { id: "nl2", title: "PIPS Newsletter — Summer 2026", sent: "2026-07-15", recipients: 1203, opens: 44, status: "Sent" },
      { id: "nl1", title: "Generation 24 starts — April 2026", sent: "2026-04-20", recipients: 1150, opens: 52, status: "Sent" }
    ];
    const feed = acts.filter(a => a.newsFeatured && a.status === "Published");
    v.innerHTML = `${pageHead("News & newsletter", "The public News page shows a feed plus an always-visible subscribe field. Past newsletter issues can be listed below it.", `<a class="btn btn-secondary" href="../news.html" target="_blank" rel="noopener">${icon("external", "i-sm")} View News page</a>`)}
      <div class="callout" style="margin-bottom:16px">${icon("info", "i-sm")}<span><b>Open item 7 — news source.</b> Recommended in the spec: reuse Activities with a “Featured in News” flag instead of a second content type. You can switch below; the other option adds a separate “News post” type.</span></div>
      <div class="g g-main"><div>
        <div class="card-a"><div class="card-h"><h2>News feed</h2><span class="sub">${feed.length} items</span>${edit ? `<div class="actions">${A.select("src", [["flag", "Source: Activities flagged “Featured in News”"], ["separate", "Source: separate News posts"]], st.newsSource, 'id="src" style="min-height:32px"')}</div>` : ""}</div>
          ${st.newsSource === "flag" ? `<div class="card-b tight"><table class="tbl"><thead><tr><th>Activity</th><th>Category</th><th>Date</th><th>In news</th></tr></thead><tbody>${acts.filter(a => a.status === "Published").slice(0, 14).map(a => `<tr><td><a class="t-title" href="#/content/activities/${esc(a.id)}" style="text-decoration:none">${esc(a.title)}</a></td><td>${pill(a.category, "gray", true)}</td><td class="nowrap">${esc(a.date)}</td><td><label class="toggle"><input type="checkbox" data-nf="${esc(a.id)}" ${a.newsFeatured ? "checked" : ""} ${edit ? "" : "disabled"} aria-label="Featured in news"></label></td></tr>`).join("")}</tbody></table></div>`
          : `<div class="card-b">${empty("No separate news posts yet", "Short announcements and press mentions would live here, apart from Activities.", edit ? `<button class="btn btn-primary" id="newpost">${icon("plus", "i-sm")} New news post</button>` : "")}</div>`}
        </div>
        <div class="card-a"><div class="card-h"><h2>Newsletter archive</h2><span class="sub">optional section on /news</span>${edit ? `<div class="actions"><button class="btn btn-secondary btn-sm" id="add-issue">${icon("plus", "i-sm")} Add issue</button></div>` : ""}</div><div class="card-b tight"><table class="tbl"><thead><tr><th>Issue</th><th>Sent</th><th class="right">Recipients</th><th class="right">Open rate</th><th>Listed</th></tr></thead><tbody>${issues.map(i => `<tr><td><span class="t-title">${esc(i.title)}</span></td><td>${fmtD(i.sent)}</td><td class="right num">${i.recipients.toLocaleString("en")}</td><td class="right num">${i.opens}%</td><td><label class="toggle"><input type="checkbox" checked ${edit ? "" : "disabled"} aria-label="Show on site"></label></td></tr>`).join("")}</tbody></table></div></div>
      </div><div>
        <div class="card-a"><div class="card-h"><h2>Newsletter tool</h2><span class="open-item">Open item 9</span></div><div class="card-b">
          <div class="row" style="margin-bottom:12px"><span class="avatar ink">${esc(st.newsletter[0])}</span><div><b style="color:var(--ink)">${esc(st.newsletter)}</b><div class="small">${st.newsletterConnected ? "Connected · syncs new subscribers every 5 min" : "Not connected"}</div></div>${st.newsletterConnected ? pill("Connected", "ok") : pill("Off", "gray")}</div>
          <p class="small">Subscribe forms on the site (footer, homepage band, News page) add contacts to the “Website” list with their language. Campaigns are written and sent in ${esc(st.newsletter)}.</p>
          <div class="row"><a class="btn btn-secondary btn-sm" href="#/subscribers">${icon("users", "i-sm")} ${S().subscriberTotal.toLocaleString("en")} subscribers</a><a class="btn btn-ghost btn-sm" href="#/settings?tab=integrations">Change</a></div>
        </div></div>
      </div></div>`;
    $$("[data-nf]", v).forEach(cb => cb.onchange = () => { acts.find(a => a.id === cb.dataset.nf).newsFeatured = cb.checked; A.save(); toast(cb.checked ? "Added to News" : "Removed from News"); });
    const sr = $("#src", v); if (sr) sr.onchange = () => { st.newsSource = sr.value; A.log("Changed news source", sr.value === "flag" ? "Activities flag" : "Separate news posts", "settings"); A.save(); A.render(); };
    const np = $("#newpost", v); if (np) np.onclick = () => toast("Would open the editor for the News post type (same editor as Activities)");
    const ai = $("#add-issue", v); if (ai) ai.onclick = () => modal({ title: "Add newsletter issue", body: `${field("Title", input("t", "PIPS Newsletter — October 2026"))}<div style="margin-top:12px">${field("Sent on", input("d", "2026-10-31", 'type="date"'))}</div><div style="margin-top:12px">${field("Web version", A.select("w", [`Import from ${S().settings.newsletter} campaign`, "Upload PDF"], ""))}</div>`, foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Add</button>`, onMount(el, o) { $("[data-ok]", el).onclick = () => { const f = formData(el); issues.unshift({ id: uid("nl"), title: f.t, sent: f.d, recipients: S().subscriberTotal, opens: 0, status: "Sent" }); A.save(); o.close(); A.render(); toast("Issue added"); }; } });
  });

  /* ---------- Pages ---------- */
  const PAGES = [
    ["home", "Homepage", "/", "Hero, impact ledger, section order, announcement banner"],
    ["about", "About PIPS", "/about", "Mission & history, What we do, quick links"],
    ["strategy", "Strategy 2025–2030", "/about/strategy", "Intro, embedded PDF, supported by, developed with"],
    ["careers", "Careers (intro)", "/about/careers", "Intro copy; roles come from Careers"],
    ["donors", "Donors (intro)", "/donors", "Thank-you line; logos come from Donors"],
    ["contact", "Contact", "/contact", "Map pin and intro; details come from Settings"],
    ["privacy", "Privacy notice", "/privacy", "Required for the application form"],
    ["terms", "Terms of use", "/terms", ""]
  ];
  route(/^\/pages$/, (v) => {
    if (!A.can("Pages & homepage")) { v.innerHTML = locked("pages"); return; }
    S().pages = S().pages || {};
    v.innerHTML = `${pageHead("Pages & homepage", "Single pages with fixed layouts from the spec. Lists (people, donors, roles) are managed in their own sections and placed here automatically.")}
      <div class="card-a"><table class="tbl"><thead><tr><th>Page</th><th>URL</th><th>Languages</th><th>Status</th><th>Updated</th><th></th></tr></thead><tbody>
      ${PAGES.map(([k, t, u, d], i) => { const p = S().pages[k] || {}; const l = p.langs || { en: "on", sq: i === 0 ? "on" : i % 3 === 0 ? "part" : "on", sr: i < 2 ? "part" : "off" }; return `<tr class="is-click" data-k="${k}"><td><span class="t-title">${t}</span><span class="t-sub">${d}</span></td><td class="mono">${u}</td><td>${A.langs(l)}</td><td>${k === "privacy" || k === "terms" ? pill("Draft", "gray") : pill("Published", "ok")}</td><td>${ago(p.updated || "2026-10-0" + (1 + i % 8) + "T11:00")}</td><td class="right">${icon("chev", "i-sm muted")}</td></tr>`; }).join("")}</tbody></table></div>`;
    $$("tr[data-k]", v).forEach(tr => tr.onclick = () => location.hash = "#/pages/" + tr.dataset.k);
  });
  route(/^\/pages\/home$/, (v) => {
    if (!A.can("Pages & homepage")) { v.innerHTML = locked("the homepage"); return; }
    const h = S().home, edit = A.can("Pages & homepage", "F");
    v.innerHTML = `${pageHead("Homepage", "", `<a class="btn btn-secondary" href="../index.html" target="_blank" rel="noopener">${icon("external", "i-sm")} View</a>${edit ? `<button class="btn btn-primary" id="save">${icon("check", "i-sm")} Publish changes</button>` : ""}`, [["Pages", "#/pages"], "Homepage"])}
      <div class="g g-main" id="hp"><div>
        <div class="card-a"><div class="card-h"><h2>Announcement banner</h2><span class="sub">thin bar above the header, sitewide</span><div class="actions">${toggle("bannerOn", h.banner.on, "")}</div></div><div class="card-b g g-2">${field("Text", input("bannerText", h.banner.text), { span: false })}${field("Link", input("bannerLink", h.banner.link))}</div></div>
        <div class="card-a"><div class="card-h"><h2>1 · Hero</h2><span class="open-item">${icon("info", "i-sm")} Hero copy pending PIPS approval</span></div><div class="card-b">
          <div class="field"><label>Variant</label><div class="seg" role="group"><button type="button" data-hero="rings" aria-pressed="${h.hero === "rings"}">Round table (rings)</button><button type="button" data-hero="carousel" aria-pressed="${h.hero === "carousel"}">Carousel</button></div><span class="help">The carousel uses the 4 most recent items marked “Show on homepage”.</span></div>
          <div style="margin-top:14px">${field("Headline", `<textarea class="textarea" name="headline" rows="2" style="min-height:60px">${esc(h.headline)}</textarea>`, { help: "Text after the period is set in gold." })}</div>
          <div style="margin-top:14px">${field("Intro", `<textarea class="textarea" name="lede" rows="3">${esc(h.lede)}</textarea>`)}</div>
          <div class="g g-2" style="margin-top:14px">${field("Primary button", input("ctaLabel", h.ctaLabel))}${field("Button link", input("ctaLink", h.ctaLink))}</div>
        </div></div>
        <div class="card-a"><div class="card-h"><h2>2 · Impact ledger</h2><span class="sub">4 numbers</span></div><div class="card-b"><div class="g g-2">${h.stats.map((s, i) => `<div class="row" style="align-items:flex-start"><input class="input" style="width:90px;font-family:var(--font-display);font-weight:800" data-st="${i}" data-k="0" value="${esc(s[0])}" aria-label="Number ${i + 1}"><input class="input grow" data-st="${i}" data-k="1" value="${esc(s[1])}" aria-label="Label ${i + 1}"></div>`).join("")}</div>
          <div class="callout warn" style="margin-top:12px">${icon("alert", "i-sm")}<span>Founding year is inconsistent in PIPS's own materials (2003 vs 2004). Confirm before launch.</span></div></div></div>
      </div><div>
        <div class="card-a"><div class="card-h"><h2>Sections</h2><span class="sub">drag to reorder</span></div><div class="card-b"><div class="rep" id="secs">${h.sections.map(([n, on], i) => `<div class="rep-item" data-id="${i}"><span class="handle">${icon("drag", "i-sm")}</span><span>${esc(n)}</span><label class="toggle"><input type="checkbox" data-sec="${i}" ${on ? "checked" : ""} aria-label="Show ${esc(n)}"></label></div>`).join("")}</div><p class="small" style="margin:10px 0 0">Footer is global and always shown.</p></div></div>
        <div class="card-a"><div class="card-h"><h2>Featured on homepage</h2></div><div class="card-b">${["activities", "research", "publications"].map(k => `<div class="row" style="padding:5px 0"><span class="grow">${TYPES[k].title}</span><b>${S().content[k].filter(x => x.featured && x.status === "Published").length}</b><a class="btn btn-ghost btn-sm" href="#/content/${k}">Manage</a></div>`).join("")}</div></div>
      </div></div>`;
    const f = $("#hp", v);
    if (!edit) $$("input,textarea", f).forEach(x => x.disabled = true);
    $$("[data-hero]", f).forEach(b => b.onclick = () => { if (!edit) return; h.hero = b.dataset.hero; $$("[data-hero]", f).forEach(x => x.setAttribute("aria-pressed", x === b)); });
    $$("[data-st]", f).forEach(x => x.onchange = () => h.stats[+x.dataset.st][+x.dataset.k] = x.value);
    $$("[data-sec]", f).forEach(x => x.onchange = () => h.sections[+x.dataset.sec][1] = x.checked);
    if (edit) sortable($("#secs", f), ".rep-item", ids => { h.sections = ids.map(i => h.sections[+i]); A.save(); A.render(); });
    const sv = $("#save", v); if (sv) sv.onclick = () => { const d = formData(f); Object.assign(h, { headline: d.headline, lede: d.lede, ctaLabel: d.ctaLabel, ctaLink: d.ctaLink }); h.banner = { on: d.bannerOn, text: d.bannerText, link: d.bannerLink }; try { localStorage.setItem("pips-hero", h.hero); } catch (e) {} A.log("Published page", "Homepage"); A.save(); toast("Homepage published"); };
  });
  route(/^\/pages\/(\w+)$/, (v, [k]) => {
    if (k === "home") return;
    if (!A.can("Pages & homepage")) { v.innerHTML = locked("pages"); return; }
    const meta = PAGES.find(p => p[0] === k); if (!meta) { v.innerHTML = empty("Page not found", ""); return; }
    S().pages = S().pages || {};
    const p = S().pages[k] = S().pages[k] || { body: k === "about" ? `<p>${esc(A.DATA.about.mission)}</p><p>${esc(A.DATA.about.history)}</p>` : k === "strategy" ? "<p>Amid growing polarization, social fragmentation and geopolitical uncertainty, the strategy reaffirms PIPS's role as a trusted, independent platform for political education, dialogue and leadership development.</p>" : "<p></p>" };
    const edit = A.can("Pages & homepage", "F");
    v.innerHTML = `${pageHead(meta[1], meta[3], `<a class="btn btn-secondary" href="..${meta[2] === "/" ? "/index.html" : "/" + meta[2].split("/").pop() + ".html"}" target="_blank" rel="noopener">${icon("external", "i-sm")} View</a>${edit ? `<button class="btn btn-primary" id="save">${icon("check", "i-sm")} Publish</button>` : ""}`, [["Pages", "#/pages"], meta[1]])}
      <div class="g g-main"><div class="card-a"><div class="card-b">${k === "about" ? `<div class="open-item" style="margin-bottom:10px">${icon("info", "i-sm")} Mission & history copy pending from PIPS</div>` : ""}${A.rte("body", p.body, 360)}</div></div>
      <div>${k === "strategy" ? `<div class="card-a"><div class="card-h"><h2>Strategy PDF</h2></div><div class="card-b"><div class="doc-tile"><span class="ext">PDF</span><div><b>PIPS Organisational Strategy 2025–2030</b><small>Shown in the shared PDF viewer</small></div></div><button class="btn btn-secondary btn-sm btn-block" style="margin-top:10px" onclick="A.pickMedia(()=>A.toast('PDF replaced'),'pdf')">Replace PDF</button></div></div>` : ""}
        ${k === "contact" ? `<div class="card-a"><div class="card-h"><h2>Map</h2></div><div class="card-b">${field("Map pin address", input("map", S().settings.address))}<p class="small" style="margin:8px 0 0">Phone, email and socials come from <a href="#/settings">Settings</a>. Form messages arrive in the <a href="#/inbox">Inbox</a>.</p></div></div>` : ""}
        <div class="card-a"><div class="card-h"><h2>Languages</h2></div><div class="card-b">${["en", "sq", "sr"].map(l => `<div class="row" style="padding:5px 0"><span class="grow">${LANG_NAME[l]}</span>${A.statusPill(l === "en" ? "Published" : "Draft")}</div>`).join("")}</div></div></div></div>`;
    A.bindRte(v);
    const sv = $("#save", v); if (sv) sv.onclick = () => { p.body = $(".rte-body", v).innerHTML; p.updated = nowISO(); A.log("Published page", meta[1]); A.save(); toast(meta[1] + " published"); };
  });

  /* ---------- Media library ---------- */
  route(/^\/media$/, (v, _, q) => {
    if (!A.can("Media library")) { v.innerHTML = locked("the media library"); return; }
    const all = S().media, edit = A.can("Media library", "F");
    const list = all.filter(m => (!q.type || m.type === q.type) && (!q.alt || (m.type === "image" && !m.alt)) && (!q.q || (m.name + " " + m.alt).toLowerCase().includes(q.q.toLowerCase())));
    const used = m => Object.values(S().content).flat().filter(c => [c.image, c.cover, c.pdf].concat(c.gallery || []).includes(m.url)).length + S().donors.filter(d => d.logo === m.url).length;
    v.innerHTML = `${pageHead("Media library", `${all.length} files · ${all.filter(m => m.type === "image" && !m.alt).length} images missing alt text`, edit ? `<button class="btn btn-primary" id="up">${icon("upload", "i-sm")} Upload</button>` : "")}
      <div class="card-a"><div class="toolbar"><div class="search">${icon("search", "i-sm")}<input class="input" id="q" placeholder="Search file name or alt text…" value="${esc(q.q || "")}"></div>
        <div class="seg">${[["", "All"], ["image", "Photos"], ["logo", "Logos"], ["pdf", "Documents"]].map(([k, l]) => `<button type="button" data-type="${k}" aria-pressed="${(q.type || "") === k}">${l}</button>`).join("")}</div>
        <button class="btn btn-ghost btn-sm" id="altf" aria-pressed="${!!q.alt}">${icon("alert", "i-sm")} ${q.alt ? "Showing missing alt text" : "Missing alt text"}</button></div>
        ${edit ? `<div style="padding:14px 14px 0"><div class="dropzone" id="drop" tabindex="0" role="button" style="padding:18px">${icon("upload")}<b>Drop files anywhere here to upload</b><p class="small">Images are resized to 2400 px and converted to WebP · PDFs up to 40 MB</p><input type="file" multiple accept="image/*,application/pdf"></div></div>` : ""}
        ${list.length ? `<div class="media-grid">${list.map(m => `<button class="m-item" type="button" data-id="${m.id}">${m.type === "image" && !m.alt ? `<span class="warn pill pill-bad no-dot">No alt</span>` : ""}<div class="ph ${m.type === "logo" ? "contain" : ""}">${m.type === "pdf" ? '<span class="ext">PDF</span>' : `<img src="${esc(src(m.url))}" alt="" loading="lazy">`}</div><div class="cap"><b>${esc(m.name)}</b><small>${esc(m.size)} · ${used(m) ? "used " + used(m) + "×" : "unused"}</small></div></button>`).join("")}</div>` : `<div class="tbl-empty">No files match.</div>`}
      </div>`;
    let qt; $("#q", v).oninput = e => { clearTimeout(qt); qt = setTimeout(() => { setQuery({ q: e.target.value }); const i = $("#q"); i.focus(); i.setSelectionRange(99, 99); }, 250); };
    $$("[data-type]", v).forEach(b => b.onclick = () => setQuery({ type: b.dataset.type }));
    $("#altf", v).onclick = () => setQuery({ alt: q.alt ? "" : "missing" });
    $$(".m-item", v).forEach(b => b.onclick = () => mediaDrawer(all.find(m => m.id === b.dataset.id), used));
    const dz = $("#drop", v);
    if (dz) { const fi = $("input", dz); const go = files => { Array.from(files).forEach(f => A.addUpload(f)); toast(`${files.length} file${files.length > 1 ? "s" : ""} uploaded — add alt text`); A.render(); };
      dz.onclick = () => fi.click(); fi.onchange = () => fi.files.length && go(fi.files);
      dz.ondragover = e => { e.preventDefault(); dz.classList.add("is-over"); }; dz.ondragleave = () => dz.classList.remove("is-over"); dz.ondrop = e => { e.preventDefault(); dz.classList.remove("is-over"); go(e.dataTransfer.files); };
      $("#up", v).onclick = () => fi.click(); if (q.upload) { setTimeout(() => fi.click(), 300); history.replaceState(null, "", "#/media"); } }
  });
  function mediaDrawer(m, used) {
    const edit = A.can("Media library", "F"), n = used(m);
    drawer({ title: esc(m.name), body: `<div style="background:var(--paper-2);border-radius:10px;overflow:hidden;display:grid;place-items:center;min-height:200px;margin-bottom:16px">${m.type === "pdf" ? '<span style="font-family:var(--font-display);font-weight:800;color:var(--gold);background:var(--ink);padding:24px 18px;border-radius:8px">PDF</span>' : `<img src="${esc(src(m.url))}" alt="${esc(m.alt)}" style="max-height:300px;${m.type === "logo" ? "padding:24px;background:#fff" : ""}">`}</div>
      ${m.type !== "pdf" ? field("Alt text", `<textarea class="textarea" name="alt" rows="2" style="min-height:64px">${esc(m.alt)}</textarea>`, { req: m.type === "image", help: "Describe what's in the image for screen-reader users. Don't start with “Image of”." }) : field("Title", input("alt", m.alt))}
      <div style="margin-top:12px">${field("Caption / credit", input("caption", m.caption || "", 'placeholder="Photo: PIPS"'))}</div>
      <dl class="kv" style="margin-top:16px;grid-template-columns:120px 1fr"><dt>Type</dt><dd>${esc(m.type)}</dd><dt>Size</dt><dd>${esc(m.size)}</dd><dt>Dimensions</dt><dd>${esc(m.dims)}</dd><dt>Uploaded</dt><dd>${fmtD(m.uploaded)} · ${esc(A.userName(m.by))}</dd><dt>Used in</dt><dd>${n ? n + " place" + (n > 1 ? "s" : "") : '<span class="muted">Not used</span>'}</dd></dl>`,
      foot: `${edit ? `<button class="btn btn-danger" data-del style="margin-right:auto">${icon("trash", "i-sm")} Delete</button>` : ""}<button class="btn btn-ghost" data-copy>${icon("copy", "i-sm")} Copy URL</button>${edit ? `<button class="btn btn-primary" data-ok>Save</button>` : ""}`,
      onMount(el, o) {
        if (!edit) $$("input,textarea", el).forEach(x => x.disabled = true);
        $("[data-copy]", el).onclick = () => { try { navigator.clipboard.writeText(new URL(src(m.url), location.href).href); } catch (e) {} toast("URL copied"); };
        const ok = $("[data-ok]", el); if (ok) ok.onclick = () => { const d = formData(el); if (m.type === "image" && !d.alt.trim()) { $("[name=alt]", el).closest(".field").classList.add("is-error"); $("[name=alt]", el).focus(); return; } m.alt = d.alt.trim(); m.caption = d.caption; A.save(); o.close(); toast("Saved"); A.render(); };
        const dl = $("[data-del]", el); if (dl) dl.onclick = () => n ? toast(`Used in ${n} place${n > 1 ? "s" : ""} — replace it there first`) : confirmBox({ title: "Delete file?", text: `<b>${esc(m.name)}</b> will be permanently removed.`, ok: "Delete", danger: true, onOk() { S().media.splice(S().media.indexOf(m), 1); A.save(); o.close(); A.render(); toast("Deleted"); } });
      } });
  }

  /* ---------- Taxonomies ---------- */
  route(/^\/taxonomies$/, (v) => {
    if (!A.can(PERM)) { v.innerHTML = locked("topics"); return; }
    const t = S().taxonomies, edit = A.can(PERM, "F");
    const usage = {
      researchTopics: x => S().content.research.filter(r => (r.topics || []).includes(x)).length,
      researchTypes: x => S().content.research.filter(r => r.kind === x).length,
      activityCategories: x => S().content.activities.filter(r => r.category === x).length,
      publicationTypes: x => S().content.publications.filter(r => r.kind === x).length,
      alumniBackgrounds: x => S().alumni.filter(r => r.background === x).length,
      programs: () => "—"
    };
    const groups = [["researchTopics", "Research topics", "Filters on /research. Confirmed starter list from PIPS."], ["researchTypes", "Research types", ""], ["activityCategories", "Activity categories", "Filters on /activities."], ["publicationTypes", "Publication types", ""], ["alumniBackgrounds", "Alumni backgrounds", "Open item 8 — starter list, confirm with PIPS."], ["programs", "Programmes", "Used to group activities and research."]];
    v.innerHTML = `${pageHead("Topics & categories", "Editable lists, not hard-coded — new topics go live without a developer release. Labels can be translated per language.")}
      <div class="g g-3">${groups.map(([k, l, d]) => `<div class="card-a"><div class="card-h"><div><h2>${l}</h2>${d ? `<div class="sub">${d}</div>` : ""}</div></div><div class="card-b tight"><div class="rep" style="border:0;border-radius:0" data-tax="${k}">${t[k].map((x, i) => `<div class="rep-item" data-id="${i}"><span class="handle">${icon("drag", "i-sm")}</span><span>${esc(x)} <span class="muted" style="font-size:.75rem">· ${usage[k](x)}</span></span><span class="row" style="gap:2px">${edit ? `<button class="icon-btn" style="width:30px;height:30px" data-ren="${k}:${i}" aria-label="Rename">${icon("edit", "i-sm")}</button><button class="icon-btn" style="width:30px;height:30px" data-del="${k}:${i}" aria-label="Delete">${icon("trash", "i-sm")}</button>` : ""}</span></div>`).join("")}${edit ? `<button class="rep-add" data-add="${k}">${icon("plus", "i-sm")} Add</button>` : ""}</div></div></div>`).join("")}</div>`;
    $$("[data-add]", v).forEach(b => b.onclick = () => { const n = prompt("New entry"); if (n && n.trim()) { t[b.dataset.add].push(n.trim()); A.log("Added taxonomy term", n.trim()); A.save(); A.render(); } });
    $$("[data-ren]", v).forEach(b => b.onclick = () => { const [k, i] = b.dataset.ren.split(":"); const old = t[k][+i]; const n = prompt("Rename (updates all tagged items)", old); if (n && n.trim() && n !== old) { t[k][+i] = n.trim(); Object.values(S().content).flat().forEach(c => { if (c.topics) c.topics = c.topics.map(x => x === old ? n.trim() : x); if (c.topic === old) c.topic = n.trim(); if (c.kind === old) c.kind = n.trim(); if (c.category === old) c.category = n.trim(); }); S().alumni.forEach(a => { if (a.background === old) a.background = n.trim(); }); A.save(); A.render(); toast("Renamed"); } });
    $$("[data-del]", v).forEach(b => b.onclick = () => { const [k, i] = b.dataset.del.split(":"); const x = t[k][+i], u = usage[k](x); confirmBox({ title: `Delete “${esc(x)}”?`, text: u && u !== "—" ? `${u} item${u > 1 ? "s use" : " uses"} it. They keep their other tags; you may want to re-tag them.` : "Nothing uses it.", ok: "Delete", danger: true, onOk() { t[k].splice(+i, 1); A.save(); A.render(); } }); });
    if (edit) $$("[data-tax]", v).forEach(el => sortable(el, ".rep-item", ids => { const k = el.dataset.tax; t[k] = ids.map(i => t[k][+i]); A.save(); A.render(); }));
  });
})();
