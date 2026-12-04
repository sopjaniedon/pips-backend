/* PIPS Admin — website content (EasyDNNNews, HTML module, file manager): articles, categories, programs,
   text blocks, media. */
(function () {
  "use strict";
  const { $, $$, esc, icon, pill, statusPill, field, input, select, toggle, empty, pageHead, locked, loading, pager, toast, drawer, modal, confirmBox, sortable, rte, bindRte, rteHtml, route, setQuery, api, apiFail, can, fmtD, fmtDT, ago, toLocalInput, fmtSize } = A;
  const EDIT = "content.edit", READ = ["content.edit", "content.translate_en"];
  const LEGACY = { activities: 5, publications: 6, staff: 8, board: 9, donors: 10, partners: 17 };
  const VIEWS = [["", "All"], ["activities", "Activities"], ["publications", "Publications"], ["research", "Research"], ["staff", "Staff"], ["board", "Board"], ["donors", "Donors"], ["partners", "Partners"]];
  const ANALYTICAL = ["Policy Brief", "Report", "Research Paper"];

  /** Public URL of an article, following the site's routes (activities vs publications). */
  function publicUrl(a) {
    const cat = l => { const c = A.catByLegacy(l); return c && a.categories.includes(c.id); };
    if (a.status !== "PUBLISHED" || a.detailType !== "TEXT") return null;
    if (cat(LEGACY.activities)) return `/aktivitetet/${a.id}`;
    if (cat(LEGACY.publications)) return `/publikimet/${a.id}`;
    return null;
  }
  const catTree = () => {
    const cats = A.S.lookups.categories, out = [];
    const walk = (parent, depth) => cats.filter(c => (c.parentId || null) === parent).forEach(c => { out.push([c, depth]); walk(c.id, depth + 1); });
    walk(null, 0);
    return out;
  };

  /* ---------- Articles list ---------- */
  route(/^\/articles$/, async (v, _, q, live) => {
    if (!can(READ)) { v.innerHTML = locked("articles"); return; }
    loading(v);
    const view = q.view || "";
    const params = new URLSearchParams({ page: q.page || 1, pageSize: 25 });
    for (const k of ["q", "status", "program", "year", "missing", "sort"]) if (q[k]) params.set(k, q[k]);
    const viewCat = view === "research" ? A.catByLegacy(LEGACY.publications) : LEGACY[view] ? A.catByLegacy(LEGACY[view]) : null;
    if (view === "research") params.set("analytical", "1");
    if (viewCat) params.set("category", viewCat.id); else if (q.category) params.set("category", q.category);
    const d = await api("GET", "/articles?" + params);
    if (!live()) return;
    const years = Array.from({ length: new Date().getFullYear() - 2003 }, (_, i) => String(new Date().getFullYear() - i));
    const pg = pager(d, p => setQuery({ page: p }));
    v.innerHTML = `${pageHead("Articles", "Activities, publications, research, people and donors: everything EasyDNNNews held on the old site.", can(EDIT) ? `<a class="btn btn-primary" href="#/articles/new${LEGACY[view] ? "?view=" + view : ""}">${icon("plus", "i-sm")} New article</a>` : "")}
      <div class="card-a">
        <div class="toolbar"><div class="seg" role="group" aria-label="View">${VIEWS.map(([k, l]) => `<button type="button" data-view="${k}" aria-pressed="${view === k}">${l}</button>`).join("")}</div></div>
        <div class="toolbar">
          <form class="search" id="fq">${icon("search", "i-sm")}<input class="input" type="search" name="q" value="${esc(q.q || "")}" placeholder="Search titles and text…"></form>
          ${view ? "" : select("category", [["", "All categories"], ...catTree().map(([c, dp]) => [c.id, "  ".repeat(dp) + (dp ? "– " : "") + (c.name.sq || c.name.en)])], q.category || "", 'data-f="category"')}
          ${select("program", [["", "All programs"], ...A.S.lookups.programs.map(p => [p.id, p.name.sq || p.key])], q.program || "", 'data-f="program"')}
          ${select("year", [["", "Any year"], ...years], q.year || "", 'data-f="year"')}
          ${select("status", [["", "Any status"], ["PUBLISHED", "Published"], ["DRAFT", "Draft"]], q.status || "", 'data-f="status"')}
          ${select("sort", [["", "Newest first"], ["oldest", "Oldest first"], ["views", "Most read"]], q.sort || "", 'data-f="sort"')}
          ${q.missing === "en" ? `<button class="chip" aria-pressed="true" data-clear-missing>Without English ${icon("x", "i-sm")}</button>` : ""}
        </div>
        ${d.items.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th style="width:64px"></th><th>Title</th><th>Categories</th><th>Date</th><th>Status</th><th class="right">Views</th></tr></thead><tbody>
          ${d.items.map(a => `<tr class="is-click" data-id="${a.id}"><td>${a.thumb ? `<img class="thumb" src="${esc(a.thumb)}" alt="" loading="lazy">` : `<span class="thumb"></span>`}</td>
            <td><span class="t-title">${esc(a.title.sq || a.title.en || "(untitled)")}</span><span class="t-sub">${a.title.en ? `EN: ${esc(a.title.en)}` : `<span style="color:var(--warn)">No English</span>`}${a.featured ? " · ★ Featured" : ""}${a.detailType !== "TEXT" ? ` · ${a.detailType === "LINK" ? "External link" : "List only"}` : ""}</span></td>
            <td>${a.categories.slice(0, 3).map(c => pill(A.catName(c), "gray", true)).join(" ")}${a.categories.length > 3 ? ` <span class="small">+${a.categories.length - 3}</span>` : ""}</td>
            <td class="nowrap">${fmtD(a.publishAt)}</td><td>${statusPill(a.status)}</td><td class="right num">${a.viewCount.toLocaleString("en")}</td></tr>`).join("")}
        </tbody></table></div>${pg.html}` : `<div class="card-b">${empty("No articles", "Nothing matches these filters.")}</div>`}
      </div>`;
    pg.bind(v);
    $$("[data-view]", v).forEach(b => b.onclick = () => setQuery({ view: b.dataset.view, category: "", page: "" }));
    $$("[data-f]", v).forEach(s => s.onchange = () => setQuery({ [s.dataset.f]: s.value, page: "" }));
    $("#fq", v).onsubmit = e => { e.preventDefault(); setQuery({ q: e.target.q.value.trim(), page: "" }); };
    const cm = $("[data-clear-missing]", v); if (cm) cm.onclick = () => setQuery({ missing: "" });
    $$("tr[data-id]", v).forEach(tr => tr.onclick = () => { location.hash = "#/articles/" + tr.dataset.id; });
  });

  /* ---------- Article editor ---------- */
  route(/^\/articles\/(new|\d+)$/, async (v, [id], q, live) => {
    if (!can(READ)) { v.innerHTML = locked("articles"); return; }
    const isNew = id === "new";
    if (isNew && !can(EDIT)) { v.innerHTML = locked("new articles"); return; }
    loading(v);
    let a;
    if (isNew) {
      const preset = LEGACY[q.view] ? A.catByLegacy(LEGACY[q.view]) : null;
      a = { id: null, status: "DRAFT", publishAt: new Date().toISOString(), expireAt: null, featured: false, detailType: "TEXT", linkUrl: null, linkTarget: null, showCover: true, showGallery: true, publicationYear: null, analyticalType: null, hideDefaultLocale: false, viewCount: 0, cover: null, categories: preset ? [preset.id] : [], programs: [], translations: {}, documents: [], gallery: [] };
    } else a = await api("GET", "/articles/" + id);
    if (!live()) return;
    const editBase = can(EDIT), editLang = l => can(EDIT) || (l === "en" && can("content.translate_en"));
    let lang = q.lang === "en" || !editBase ? "en" : "sq";
    let dirty = false;

    const trPanel = l => {
      const t = a.translations[l] || {}, ro = !editLang(l) ? "disabled" : "";
      const roBox = html => `<iframe sandbox="" style="width:100%;height:240px;border:1px solid var(--ad-line);border-radius:8px" srcdoc="${esc("<meta charset=utf-8><body style='font:14px/1.6 system-ui'>" + (html || "—"))}"></iframe>`;
      return `<div class="form-stack" data-lang-panel="${l}" ${l === lang ? "" : "hidden"}>
        ${!editLang(l) ? `<div class="callout">${icon("lock", "i-sm")}<span>Read only for your role. You can edit the English version.</span></div>` : ""}
        ${field("Title", input(`${l}.title`, t.title, `maxlength="500" ${ro}`), { req: l === "sq" })}
        ${field("Subtitle", input(`${l}.subtitle`, t.subtitle, `maxlength="1000" ${ro}`))}
        ${field("Summary", ro ? roBox(t.summary) : rte(`${l}-summary`, t.summary || "", 90), { help: "Shown on lists and at the top of the page." })}
        ${field("Text", ro ? roBox(t.bodyHtml) : rte(`${l}-body`, t.bodyHtml || "", 320))}
        <details><summary class="small" style="cursor:pointer">Address and search engines</summary><div class="form-stack" style="margin-top:12px">
          ${field("Address (slug)", input(`${l}.slug`, t.slug, `maxlength="120" placeholder="made from the title" ${ro}`), { help: "Old links keep working: pages are found by number, the slug only completes the address." })}
          ${field("SEO title", input(`${l}.metaTitle`, t.metaTitle, `maxlength="300" ${ro}`))}
          ${field("SEO description", `<textarea class="textarea" name="${l}.metaDescription" rows="2" maxlength="1000" ${ro}>${esc(t.metaDescription || "")}</textarea>`)}
          ${field("Keywords", input(`${l}.metaKeywords`, t.metaKeywords, `maxlength="1000" ${ro}`))}
        </div></details>
      </div>`;
    };
    const cats = catTree(), url = publicUrl(a);
    const dis = editBase ? "" : "disabled";
    const title = (a.translations.sq || a.translations.en || {}).title;
    v.innerHTML = `${pageHead(esc(isNew ? "New article" : title || "Article"), isNew ? "" : `#${a.id}${a.legacyId ? ` · DNN article ${a.legacyId}` : ""} · ${a.viewCount.toLocaleString("en")} views · last saved ${ago(a.updatedAt)}`,
        `${url ? `<a class="btn btn-ghost" href="${url}" target="_blank" rel="noopener">${icon("external", "i-sm")} View</a>` : ""}${!isNew && editBase ? `<button class="btn btn-ghost" id="del">${icon("trash", "i-sm")} Delete</button>` : ""}<button class="btn btn-primary" id="save">${icon("check", "i-sm")} Save</button>`,
        [["Articles", "#/articles"], isNew ? "New" : "#" + a.id])}
      <div class="edit-layout">
        <div class="form-stack">
          <div class="card-a"><div class="card-h"><div class="lang-tabs" role="group" aria-label="Language">${["sq", "en", "sr"].map(l => `<button type="button" data-lang="${l}" aria-pressed="${l === lang}"><span class="st ${a.translations[l] ? "ok" : ""}"></span>${{ sq: "Shqip", en: "English", sr: "Srpski" }[l]}</button>`).join("")}</div>
            <div class="actions small">${a.hideDefaultLocale ? "Hidden on the English site until translated" : "Untranslated, the English site shows the Albanian text and the Serbian site the English one"}</div></div>
            <div class="card-b" id="tr">${trPanel("sq")}${trPanel("en")}${trPanel("sr")}</div></div>
          ${isNew ? `<div class="callout">${icon("info", "i-sm")}<span>Save the article first, then add documents and photos.</span></div>` : `
          <div class="card-a" id="docs-card"></div>
          <div class="card-a" id="gal-card"></div>
          <div class="card-a" id="rev-card"></div>`}
        </div>
        <div class="side-col">
          <div class="card-a"><div class="card-h"><h2>Publishing</h2></div><div class="card-b form-stack" id="base">
            ${field("Status", select("status", [["PUBLISHED", "Published"], ["DRAFT", "Draft"]], a.status, dis))}
            ${field("Publish date", `<input class="input" type="datetime-local" name="publishAt" value="${toLocalInput(a.publishAt)}" ${dis}>`, { help: "Lists are ordered by this date. A future date keeps it hidden until then." })}
            ${field("Expiry date", `<input class="input" type="datetime-local" name="expireAt" value="${toLocalInput(a.expireAt)}" ${dis}>`, { help: "Optional. Hidden from the site after this date." })}
            ${toggle("featured", a.featured, "Featured", "Shown in the home page slider")}
            ${field("Opens as", select("detailType", [["TEXT", "Its own page"], ["NONE", "List only (no page)"], ["LINK", "External link"]], a.detailType, dis))}
            <div data-when="LINK" ${a.detailType === "LINK" ? "" : "hidden"}>${field("Link", input("linkUrl", a.linkUrl, `type="url" placeholder="https://" ${dis}`))}</div>
          </div></div>
          <div class="card-a"><div class="card-h"><h2>Cover image</h2></div><div class="card-b" id="cover"></div></div>
          <div class="card-a"><div class="card-h"><h2>Categories</h2></div><div class="card-b"><div class="check-list">${cats.map(([c, dp]) => `<label class="check" style="padding-left:${dp * 18}px"><input type="checkbox" name="cat" value="${c.id}" ${a.categories.includes(c.id) ? "checked" : ""} ${dis}> ${esc(c.name.sq || c.name.en)}${c.isActive ? "" : ' <span class="small">(inactive)</span>'}</label>`).join("")}</div></div></div>
          <div class="card-a"><div class="card-h"><h2>Program and year</h2></div><div class="card-b form-stack">
            <div class="check-list">${A.S.lookups.programs.map(p => `<label class="check"><input type="checkbox" name="prog" value="${p.id}" ${a.programs.includes(p.id) ? "checked" : ""} ${dis}> ${esc(p.name.sq || p.key)}</label>`).join("")}</div>
            ${field("Year", input("publicationYear", a.publicationYear, `type="number" min="1990" max="2100" ${dis}`))}
            ${field("Research type", select("analyticalType", [["", "Not research"], ...ANALYTICAL, ...(a.analyticalType && !ANALYTICAL.includes(a.analyticalType) ? [a.analyticalType] : [])], a.analyticalType || "", dis), { help: "Set for publications that also appear under Research." })}
          </div></div>
          <div class="card-a"><div class="card-h"><h2>Display</h2></div><div class="card-b form-stack">
            ${toggle("showCover", a.showCover, "Show the cover on the page")}
            ${toggle("showGallery", a.showGallery, "Show the gallery on the page")}
            ${toggle("hideDefaultLocale", a.hideDefaultLocale, "Hide on the English site until translated")}
          </div></div>
        </div>
      </div>`;
    bindRte(v);
    if (!editBase) $$(".side-col input, .side-col select", v).forEach(x => { x.disabled = true; });
    v.addEventListener("input", () => { dirty = true; });
    $$("[data-lang]", v).forEach(b => b.onclick = () => { lang = b.dataset.lang; $$("[data-lang]", v).forEach(x => x.setAttribute("aria-pressed", x === b)); $$("[data-lang-panel]", v).forEach(p => { p.hidden = p.dataset.langPanel !== lang; }); });
    $("[name=detailType]", v).onchange = e => { $("[data-when=LINK]", v).hidden = e.target.value !== "LINK"; };

    const coverBox = () => {
      const c = $("#cover", v);
      c.innerHTML = `${a.cover ? `<img src="${esc(a.cover.thumb)}" alt="" style="width:100%;border-radius:8px;display:block">` : `<p class="small" style="margin:0">No cover image.</p>`}
        ${editBase && !isNew ? `<div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap"><label class="btn btn-secondary btn-sm">${icon("upload", "i-sm")} Upload<input type="file" accept="image/*" hidden id="cv-up"></label><button class="btn btn-ghost btn-sm" id="cv-pick">From library</button>${a.cover ? `<button class="btn btn-ghost btn-sm" id="cv-rm">Remove</button>` : ""}</div>` : ""}`;
      const up = $("#cv-up", c); if (up) up.onchange = async e => { const fd = new FormData(); fd.append("file", e.target.files[0]); try { a = await api("POST", `/articles/${a.id}/cover`, fd); coverBox(); toast("Cover updated"); } catch (ex) { apiFail(ex, "Upload failed"); } };
      const pk = $("#cv-pick", c); if (pk) pk.onclick = () => A.pickMedia(async m => { try { a = await api("PUT", `/articles/${a.id}`, { base: { coverFileId: m.id } }); coverBox(); toast("Cover updated"); } catch (ex) { apiFail(ex); } });
      const rm = $("#cv-rm", c); if (rm) rm.onclick = async () => { try { a = await api("PUT", `/articles/${a.id}`, { base: { coverFileId: null } }); coverBox(); toast("Cover removed"); } catch (ex) { apiFail(ex); } };
    };
    coverBox();

    function collectTr(l) {
      const g = n => { const el = $(`[name="${l}.${n}"]`, v); return el ? el.value.trim() : ""; };
      const summary = rteHtml(v, `${l}-summary`), body = rteHtml(v, `${l}-body`);
      return { title: g("title"), subtitle: g("subtitle") || null, summary: summary == null ? undefined : (summary.replace(/<br>|\s/g, "") ? summary : null), bodyHtml: body == null ? undefined : body, slug: g("slug") || undefined, metaTitle: g("metaTitle") || null, metaDescription: g("metaDescription") || null, metaKeywords: g("metaKeywords") || null };
    }
    function collectBase() {
      const val = n => $(`[name="${n}"]`, v);
      const dt = n => val(n).value ? new Date(val(n).value).toISOString() : null;
      return {
        status: val("status").value, publishAt: dt("publishAt") || new Date().toISOString(), expireAt: dt("expireAt"),
        featured: val("featured").checked, detailType: val("detailType").value, linkUrl: val("detailType").value === "LINK" ? (val("linkUrl").value.trim() || null) : a.linkUrl,
        showCover: val("showCover").checked, showGallery: val("showGallery").checked, hideDefaultLocale: val("hideDefaultLocale").checked,
        publicationYear: val("publicationYear").value ? +val("publicationYear").value : null, analyticalType: val("analyticalType").value || null,
        categories: $$("[name=cat]:checked", v).map(x => +x.value), programs: $$("[name=prog]:checked", v).map(x => +x.value),
      };
    }
    $("#save", v).onclick = async () => {
      const btn = $("#save", v);
      const sq = collectTr("sq"), en = collectTr("en"), sr = collectTr("sr");
      const bad = n => { const f = $(`[name="${n}"]`, v).closest(".field"); f.classList.add("is-error"); };
      if (editBase && !sq.title) { $$("[data-lang]", v)[0].click(); bad("sq.title"); return toast("The Albanian title is required.", null, "bad"); }
      const base = editBase ? collectBase() : null;
      if (base && base.detailType === "LINK" && !/^https?:\/\//.test(base.linkUrl || "")) { bad("linkUrl"); return toast("Enter the external link (https://…).", null, "bad"); }
      let enOut;
      if (en.title) enOut = en;
      else if (a.translations.en && editBase) {
        if (!confirm("The English title is empty. Remove the English translation?")) return;
        enOut = null;
      }
      // Serbian, like English: saved when it has a title; an emptied title removes it
      let srOut;
      if (editBase) {
        if (sr.title) srOut = sr;
        else if (a.translations.sr) {
          if (!confirm("The Serbian title is empty. Remove the Serbian translation?")) return;
          srOut = null;
        }
      }
      btn.disabled = true;
      try {
        if (!editBase) {
          if (!en.title) { bad("en.title"); return toast("Enter the English title.", null, "bad"); }
          a = await api("PUT", `/articles/${a.id}/translations/en`, en);
        } else if (isNew) {
          a = await api("POST", "/articles", { base, translations: { sq, ...(enOut ? { en: enOut } : {}), ...(srOut ? { sr: srOut } : {}) } });
          dirty = false; toast("Article created"); location.hash = "#/articles/" + a.id; return;
        } else a = await api("PUT", `/articles/${a.id}`, { base, translations: { sq, ...(enOut !== undefined ? { en: enOut } : {}), ...(srOut !== undefined ? { sr: srOut } : {}) } });
        dirty = false; toast("Saved"); A.render();
      } catch (ex) { apiFail(ex); } finally { btn.disabled = false; }
    };
    const del = $("#del", v); if (del) del.onclick = () => confirmBox({ title: "Delete this article?", text: "It disappears from the site. The text and its versions stay in the database.", ok: "Delete", danger: true, async onOk() { try { await api("DELETE", "/articles/" + a.id); dirty = false; toast("Deleted"); location.hash = "#/articles"; } catch (ex) { apiFail(ex); } } });
    window.onbeforeunload = () => (dirty ? "" : undefined);
    addEventListener("hashchange", () => { window.onbeforeunload = null; }, { once: true });
    if (isNew) return;

    /* Documents */
    const docsCard = () => {
      const c = $("#docs-card", v);
      c.innerHTML = `<div class="card-h"><h2>Documents</h2><span class="sub">${a.documents.length}</span>${editBase ? `<div class="actions"><label class="btn btn-secondary btn-sm">${icon("upload", "i-sm")} Add document<input type="file" hidden id="doc-up"></label></div>` : ""}</div>
        ${a.documents.length ? `<table class="tbl"><thead><tr><th>Title</th><th>File</th><th class="right">Downloads</th><th>Visible</th><th></th></tr></thead><tbody>${a.documents.map((d, i) => `<tr data-doc="${d.id}">
          <td>${editBase ? `<input class="input" data-dtitle value="${esc(d.title || "")}" style="min-height:34px">` : esc(d.title || d.fileName)}</td>
          <td><a href="${esc(d.url)}?inline=1" target="_blank" rel="noopener" class="small">${esc(d.fileName)}</a><span class="t-sub">${(d.extension || "").toUpperCase()} · ${fmtSize(d.size)}</span></td>
          <td class="right num">${d.downloadCount.toLocaleString("en")}</td>
          <td>${editBase ? `<label class="toggle"><input type="checkbox" data-dvis ${d.visible ? "checked" : ""}><span></span></label>` : d.visible ? "Yes" : "No"}</td>
          <td class="right nowrap">${editBase ? `<button class="icon-btn" data-dup="${i}" ${i ? "" : "disabled"} aria-label="Move up" style="transform:rotate(180deg)">${icon("chevd", "i-sm")}</button><button class="icon-btn" data-drm aria-label="Remove">${icon("trash", "i-sm")}</button>` : ""}</td></tr>`).join("")}</tbody></table>` : `<div class="card-b small">No documents. On the site, documents open in the page and can be downloaded.</div>`}`;
      const patch = async (docId, body, msg) => { try { a = await api("PATCH", `/articles/${a.id}/documents/${docId}`, body); docsCard(); if (msg) toast(msg); } catch (ex) { apiFail(ex); } };
      $$("tr[data-doc]", c).forEach(tr => {
        const docId = +tr.dataset.doc, t = $("[data-dtitle]", tr), vis = $("[data-dvis]", tr), rm = $("[data-drm]", tr), upb = $("[data-dup]", tr);
        if (t) t.onchange = () => patch(docId, { title: t.value.trim() || null }, "Title saved");
        if (vis) vis.onchange = () => patch(docId, { visible: vis.checked }, vis.checked ? "Shown" : "Hidden");
        if (upb) upb.onclick = async () => {
          const i = +upb.dataset.dup, order = a.documents.map(d => d.id);
          [order[i - 1], order[i]] = [order[i], order[i - 1]];
          try { for (const [k, d] of order.entries()) await api("PATCH", `/articles/${a.id}/documents/${d}`, { position: k }); a = await api("GET", "/articles/" + a.id); docsCard(); } catch (ex) { apiFail(ex); }
        };
        if (rm) rm.onclick = () => confirmBox({ title: "Remove this document from the article?", text: "The file stays in the library; old download links keep working.", ok: "Remove", danger: true, async onOk() { try { a = await api("DELETE", `/articles/${a.id}/documents/${docId}`); docsCard(); toast("Removed"); } catch (ex) { apiFail(ex); } } });
      });
      const up = $("#doc-up", c); if (up) up.onchange = async e => {
        const f = e.target.files[0]; if (!f) return;
        const fd = new FormData(); fd.append("title", f.name.replace(/\.[^.]+$/, "")); fd.append("file", f, f.name);
        toast("Uploading…");
        try { a = await api("POST", `/articles/${a.id}/documents`, fd); docsCard(); toast("Document added"); } catch (ex) { apiFail(ex, "Upload failed"); }
      };
    };
    docsCard();

    /* Gallery */
    const galCard = () => {
      const c = $("#gal-card", v), items = a.gallery.filter(g => !g.isCoverCopy);
      c.innerHTML = `<div class="card-h"><h2>Gallery</h2><span class="sub">${items.length}</span>${editBase ? `<div class="actions"><button class="btn btn-ghost btn-sm" id="g-video">${icon("play", "i-sm")} Add video</button><label class="btn btn-secondary btn-sm">${icon("upload", "i-sm")} Add photos<input type="file" accept="image/*" multiple hidden id="g-up"></label></div>` : ""}</div>
        ${items.length ? `<div class="media-grid" id="g-grid">${items.map(g => `<div class="media-tile ${g.visible ? "" : "is-hidden"}" data-id="${g.id}">${g.thumb ? `<img src="${esc(g.thumb)}" alt="" loading="lazy">` : icon("play")}<span>${esc(g.title || (g.mediaType === "VIDEO" ? g.embedUrl : ""))}</span>
          ${editBase ? `<div class="tile-actions"><button class="icon-btn" data-gvis aria-label="${g.visible ? "Hide" : "Show"}">${icon(g.visible ? "eye" : "eyeoff", "i-sm")}</button><button class="icon-btn" data-grm aria-label="Remove">${icon("trash", "i-sm")}</button></div>` : ""}</div>`).join("")}</div>
          ${editBase ? `<p class="small" style="padding:0 14px 12px">Drag to reorder.</p>` : ""}` : `<div class="card-b small">No photos.</div>`}`;
      $$("[data-id]", c).forEach(t => {
        const g = a.gallery.find(x => x.id === +t.dataset.id);
        const vis = $("[data-gvis]", t), rm = $("[data-grm]", t);
        if (vis) vis.onclick = async () => { try { await api("PATCH", `/gallery/${g.id}`, { visible: !g.visible }); g.visible = !g.visible; galCard(); } catch (ex) { apiFail(ex); } };
        if (rm) rm.onclick = () => confirmBox({ title: "Remove this photo?", text: "It is removed from the article's gallery.", ok: "Remove", danger: true, async onOk() { try { await api("DELETE", `/gallery/${g.id}`); a.gallery = a.gallery.filter(x => x !== g); galCard(); toast("Removed"); } catch (ex) { apiFail(ex); } } });
      });
      const grid = $("#g-grid", c);
      if (grid && editBase) sortable(grid, ".media-tile", async ids => {
        try { await Promise.all(ids.map((gid, i) => api("PATCH", `/gallery/${gid}`, { position: i }))); a.gallery.sort((x, y) => ids.indexOf(String(x.id)) - ids.indexOf(String(y.id))); toast("Order saved"); } catch (ex) { apiFail(ex); }
      });
      const up = $("#g-up", c); if (up) up.onchange = async e => {
        const fd = new FormData(); [...e.target.files].forEach(f => fd.append("files", f, f.name));
        toast(`Uploading ${e.target.files.length} photo(s)…`);
        try { const r = await api("POST", `/articles/${a.id}/gallery`, fd); a = r; galCard(); const n = (r.rejected || []).length; toast(n ? `${n} file(s) were not images` : "Photos added", null, n ? "bad" : undefined); } catch (ex) { apiFail(ex, "Upload failed"); }
      };
      const vb = $("#g-video", c); if (vb) vb.onclick = () => modal({ title: "Add a video", body: field("YouTube or Vimeo link", input("embedUrl", "", 'type="url" placeholder="https://www.youtube.com/watch?v=…"')),
        foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Add</button>`,
        onMount(el, o) { $("[data-ok]", el).onclick = async () => { try { a = await api("POST", `/articles/${a.id}/gallery/embed`, { embedUrl: $("[name=embedUrl]", el).value.trim() }); o.close(); galCard(); toast("Video added"); } catch (ex) { $("[name=embedUrl]", el).closest(".field").classList.add("is-error"); } }; } });
    };
    galCard();

    /* Versions */
    const revCard = async () => {
      const c = $("#rev-card", v);
      const revs = await api("GET", `/articles/${a.id}/revisions`);
      c.innerHTML = `<div class="card-h"><h2>Versions</h2><span class="sub">${revs.length}</span></div><div class="card-b"><ul class="rev-list">${revs.slice(0, 30).map(r => `<li><span class="grow"><b>${fmtDT(r.createdAt)}</b> · ${esc(r.by || (r.source === "LEGACY" ? "DNN" : "—"))}${r.source === "LEGACY" ? ` ${pill(r.kind === "legacy-original" ? "Original DNN text" : "DNN history", "gray", true)}` : ""}<span class="t-sub">${esc(r.title || "")}</span></span>
        <button class="btn btn-ghost btn-sm" data-rv="${r.id}">View</button>${editBase ? `<button class="btn btn-ghost btn-sm" data-rr="${r.id}">Restore</button>` : ""}</li>`).join("") || `<li class="small">No earlier versions.</li>`}</ul>${revs.length > 30 ? `<p class="small">Showing the latest 30 of ${revs.length}.</p>` : ""}</div>`;
      $$("[data-rv]", c).forEach(b => b.onclick = async () => {
        const r = await api("GET", `/articles/${a.id}/revisions/${b.dataset.rv}`), s = r.snapshot || {};
        const t = s.translations ? s.translations.sq : s.sq;
        let body = t ? (t.bodyHtml || t.article || "") : "";
        if (/&lt;\/?[a-z]/i.test(body)) body = new DOMParser().parseFromString(body, "text/html").documentElement.textContent;
        modal({ title: `Version of ${fmtDT(r.createdAt)}`, wide: true, body: `<h3 style="margin-top:0">${esc(t ? t.title : "")}</h3><iframe sandbox="" style="width:100%;height:50vh;border:1px solid var(--ad-line);border-radius:8px" srcdoc="${esc("<meta charset=utf-8><body style='font:14px/1.6 system-ui;padding:12px'>" + body)}"></iframe>`, foot: `<button class="btn btn-ghost" data-close>Close</button>` });
      });
      $$("[data-rr]", c).forEach(b => b.onclick = () => confirmBox({ title: "Restore this version?", text: "The current text is kept as a version too, so you can switch back.", ok: "Restore", async onOk() { try { a = await api("POST", `/articles/${a.id}/revisions/${b.dataset.rr}/restore`); toast("Version restored"); A.render(); } catch (ex) { apiFail(ex); } } }));
    };
    revCard().catch(apiFail);
  });

  /* ---------- Categories and programs ---------- */
  route(/^\/categories$/, async (v, _, __, live) => {
    if (!can(EDIT)) { v.innerHTML = locked("categories"); return; }
    loading(v);
    const [cats, progs] = await Promise.all([api("GET", "/categories"), api("GET", "/programs")]);
    if (!live()) return;
    const byParent = p => cats.filter(c => (c.parentId || null) === p).sort((x, y) => x.position - y.position || x.id - y.id);
    const rows = [], walk = (p, dp) => byParent(p).forEach(c => { rows.push([c, dp]); walk(c.id, dp + 1); }); walk(null, 0);
    const nm = (c, l) => (c.translations[l] ? c.translations[l].name : "");
    v.innerHTML = `${pageHead("Categories & programs", "Categories decide where an article appears on the site (Activities, Publications, Staff, Board, Donors…). Programs are the Policy Areas shown on the site; a program that is not a Policy Area (the School of Politics) has its own page.")}
      <div class="card-a"><div class="card-h"><h2>Categories</h2><span class="sub">${cats.length}</span><div class="actions"><button class="btn btn-secondary btn-sm" id="c-add">${icon("plus", "i-sm")} Add category</button></div></div>
        <table class="tbl"><thead><tr><th>Name (sq)</th><th>English</th><th class="right">Articles</th><th>Active</th><th></th></tr></thead><tbody>${rows.map(([c, dp]) => `<tr class="is-click" data-c="${c.id}"><td><span class="t-title" style="padding-left:${dp * 20}px">${dp ? "– " : ""}${esc(nm(c, "sq"))}</span>${c.legacyId ? `<span class="t-sub" style="padding-left:${dp * 20}px">DNN ${c.legacyId}</span>` : ""}</td><td>${esc(nm(c, "en") || "—")}</td><td class="right num">${c.articles}</td><td>${c.isActive ? pill("Active", "ok") : pill("Inactive", "gray")}</td><td class="right">${icon("chev", "i-sm")}</td></tr>`).join("")}</tbody></table></div>
      <div class="card-a"><div class="card-h"><h2>Programs and Policy Areas</h2><span class="sub">${progs.length}</span><div class="actions"><button class="btn btn-secondary btn-sm" id="p-add">${icon("plus", "i-sm")} Add program</button></div></div>
        <table class="tbl"><thead><tr><th>Name (sq)</th><th>English</th><th>Key</th><th>On the site</th><th></th></tr></thead><tbody>${progs.map(p => `<tr class="is-click" data-p="${p.id}"><td class="t-title">${esc(p.name.sq || "")}</td><td>${esc(p.name.en || "—")}</td><td class="code">${esc(p.key)}</td><td>${p.isArea ? pill("Policy Area", "ok") : pill("Own page", "gray")}</td><td class="right">${icon("chev", "i-sm")}</td></tr>`).join("")}</tbody></table></div>`;
    const reloadLookups = async () => { await A.boot(); A.render(); };
    const catForm = c => drawer({ title: c ? "Edit category" : "New category", body: `<div class="form-stack">
        ${field("Name (Albanian)", input("sq", c ? nm(c, "sq") : "", 'maxlength="200"'), { req: true })}
        ${field("Name (English)", input("en", c ? nm(c, "en") : "", 'maxlength="200"'))}
        ${field("Name (Serbian)", input("sr", c ? nm(c, "sr") : "", 'maxlength="200"'))}
        ${field("Parent", select("parentId", [["", "None (top level)"], ...rows.filter(([x]) => !c || x.id !== c.id).map(([x, dp]) => [x.id, "  ".repeat(dp) + (nm(x, "sq") || "#" + x.id)])], c ? c.parentId || "" : ""))}
        ${field("Position", input("position", c ? c.position : 0, 'type="number"'))}
        ${toggle("isActive", c ? c.isActive : true, "Active")}</div>`,
      foot: `${c && !c.articles ? `<button class="btn btn-ghost" data-del style="margin-right:auto">${icon("trash", "i-sm")} Delete</button>` : ""}<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
      onMount(el, o) {
        $("[data-ok]", el).onclick = async () => {
          const d = A.formData(el);
          if (!d.sq.trim()) return $("[name=sq]", el).closest(".field").classList.add("is-error");
          const body = { parentId: d.parentId ? +d.parentId : null, position: +d.position || 0, isActive: d.isActive, translations: { sq: { name: d.sq.trim() }, ...(d.en.trim() ? { en: { name: d.en.trim() } } : {}), ...(d.sr.trim() ? { sr: { name: d.sr.trim() } } : {}) } };
          try { await api(c ? "PUT" : "POST", c ? "/categories/" + c.id : "/categories", body); o.close(); toast("Saved"); reloadLookups(); } catch (ex) { apiFail(ex); }
        };
        const del = $("[data-del]", el); if (del) del.onclick = async () => { try { await api("DELETE", "/categories/" + c.id); o.close(); toast("Deleted"); reloadLookups(); } catch (ex) { apiFail(ex); } };
      } });
    $("#c-add", v).onclick = () => catForm(null);
    $$("[data-c]", v).forEach(tr => tr.onclick = () => catForm(cats.find(c => c.id === +tr.dataset.c)));
    const progForm = p => drawer({ title: p ? "Edit program" : "New program", body: `<div class="form-stack">
        ${field("Name (Albanian)", input("sq", p ? p.name.sq : "", 'maxlength="200"'), { req: true })}
        ${field("Name (English)", input("en", p ? p.name.en : "", 'maxlength="200"'))}
        ${field("Name (Serbian)", input("sr", p ? p.name.sr : "", 'maxlength="200"'))}
        ${field("Summary (Albanian)", input("sumSq", p ? (p.summary || {}).sq || "" : "", 'maxlength="300"'), { help: "One line under the name in the menu and on About." })}
        ${field("Summary (English)", input("sumEn", p ? (p.summary || {}).en || "" : "", 'maxlength="300"'))}
        ${field("Summary (Serbian)", input("sumSr", p ? (p.summary || {}).sr || "" : "", 'maxlength="300"'))}
        ${p ? "" : field("Key", input("key", "", 'maxlength="40" placeholder="e.g. foreign-policy"'), { help: "Lower-case letters, digits and dashes. Used in addresses and filters." })}
        ${field("Icon", select("icon", [["handshake", "Handshake"], ["globe", "Globe"], ["landmark", "Institution"], ["pin", "Map pin"], ["flask", "Research"], ["users", "People"], ["graduation-cap", "Education"]], p && p.icon ? p.icon : "globe"))}
        ${field("Position", input("position", p ? p.position : progs.length, 'type="number"'))}
        ${toggle("isArea", p ? p.isArea : true, "Show as a Policy Area on the site")}</div>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
      onMount(el, o) {
        $("[data-ok]", el).onclick = async () => {
          const d = A.formData(el);
          if (!d.sq.trim()) return $("[name=sq]", el).closest(".field").classList.add("is-error");
          const body = { position: +d.position || 0, isArea: !!d.isArea, icon: d.icon || null, name: { sq: d.sq.trim(), ...(d.en.trim() ? { en: d.en.trim() } : {}), ...(d.sr.trim() ? { sr: d.sr.trim() } : {}) }, summary: { sq: (d.sumSq || "").trim(), en: (d.sumEn || "").trim(), ...(d.sr.trim() ? { sr: (d.sumSr || "").trim() } : {}) }, ...(p ? {} : { key: (d.key || "").trim() || A.slugify(d.sq) }) };
          try { await api(p ? "PUT" : "POST", p ? "/programs/" + p.id : "/programs", body); o.close(); toast("Saved"); reloadLookups(); } catch (ex) { apiFail(ex); }
        };
      } });
    $("#p-add", v).onclick = () => progForm(null);
    $$("[data-p]", v).forEach(tr => tr.onclick = () => progForm(progs.find(p => p.id === +tr.dataset.p)));
  });

  /* ---------- Text blocks (DNN HTML modules) ---------- */
  const frame = html => `<iframe sandbox="" style="width:100%;height:50vh;border:1px solid var(--ad-line);border-radius:8px" srcdoc="${esc("<meta charset=utf-8><body style='font:14px/1.6 system-ui'>" + html)}"></iframe>`;
  route(/^\/blocks$/, async (v, _, q, live) => {
    if (!can(READ)) { v.innerHTML = locked("text blocks"); return; }
    loading(v);
    const params = new URLSearchParams();
    if (q.lang) params.set("lang", q.lang);
    if (q.page) params.set("page", q.page);
    if (q.all !== "1") params.set("live", "1");
    const blocks = await api("GET", "/html-blocks?" + params);
    if (!live()) return;
    const pages = [...new Set(blocks.map(b => b.pageKey || "site"))].sort();
    v.innerHTML = `${pageHead("Text blocks", "The fixed texts of the site's pages (DNN HTML modules): banners, numbers, addresses, footer. Every save is kept as a version.")}
      <div class="card-a"><div class="toolbar">
        <div class="seg">${[["", "All"], ["sq", "Shqip"], ["en", "English"], ["sr", "Srpski"]].map(([k, l]) => `<button type="button" data-lang="${k}" aria-pressed="${(q.lang || "") === k}">${l}</button>`).join("")}</div>
        ${select("page", [["", "All pages"], ...pages.map(p => [p, p === "site" ? "Whole site (header, footer)" : p])], q.page || "", 'data-f="page"')}
        <label class="check" style="margin-left:auto"><input type="checkbox" id="b-all" ${q.all === "1" ? "checked" : ""}> Include blocks no longer on a page</label></div>
        ${blocks.length ? `<table class="tbl"><thead><tr><th>Block</th><th>Page</th><th>Lang</th><th>Updated</th><th class="right">Versions</th></tr></thead><tbody>${blocks.map(b => `<tr class="is-click" data-b="${b.id}"><td><span class="t-title">${esc(b.title || b.key)}</span><span class="t-sub">${esc(b.excerpt || "(empty)")}</span></td><td>${esc(b.pageKey || "site")}${b.pane ? `<span class="t-sub">${esc(b.pane)}</span>` : ""}</td><td>${b.lang.toUpperCase()}</td><td class="nowrap">${fmtD(b.updatedAt)}</td><td class="right num">${b.revisions}</td></tr>`).join("")}</tbody></table>` : `<div class="card-b">${empty("No text blocks", "Nothing matches these filters.")}</div>`}
      </div>`;
    $$("[data-lang]", v).forEach(b => b.onclick = () => setQuery({ lang: b.dataset.lang }));
    $("[data-f=page]", v).onchange = e => setQuery({ page: e.target.value });
    $("#b-all", v).onchange = e => setQuery({ all: e.target.checked ? "1" : "" });
    $$("[data-b]", v).forEach(tr => tr.onclick = () => { location.hash = "#/blocks/" + tr.dataset.b; });
  });

  route(/^\/blocks\/(\d+)$/, async (v, [id], _, live) => {
    if (!can(READ)) { v.innerHTML = locked("text blocks"); return; }
    loading(v);
    const b = await api("GET", "/html-blocks/" + id);
    if (!live()) return;
    const editable = can(EDIT) || (b.lang === "en" && can("content.translate_en"));
    v.innerHTML = `${pageHead(esc(b.title || b.key), `${esc(b.pageKey || "Whole site")}${b.pane ? " · " + esc(b.pane) : ""} · ${b.lang.toUpperCase()}${b.legacyModuleId ? ` · DNN module ${b.legacyModuleId}` : ""}`, editable ? `<button class="btn btn-primary" id="save">${icon("check", "i-sm")} Save</button>` : "", [["Text blocks", "#/blocks"], "#" + b.id])}
      <div class="edit-layout"><div class="card-a"><div class="card-b form-stack">
        ${editable ? field("Title (admin only)", input("title", b.title, 'maxlength="300"')) + rte("html", b.html, 360) : `<div class="callout">${icon("lock", "i-sm")}<span>Read only for your role.</span></div>${frame(b.html)}`}
      </div></div>
      <div class="side-col"><div class="card-a"><div class="card-h"><h2>Versions</h2><span class="sub">${b.revisions.length}</span></div><div class="card-b"><ul class="rev-list">${b.revisions.slice(0, 40).map(r => `<li><span class="grow"><b>v${r.version}</b> · ${fmtDT(r.createdAt)}</span><button class="btn btn-ghost btn-sm" data-rv="${r.id}">View</button>${editable ? `<button class="btn btn-ghost btn-sm" data-rr="${r.id}">Restore</button>` : ""}</li>`).join("") || `<li class="small">No versions.</li>`}</ul></div></div></div></div>`;
    bindRte(v);
    const sv = $("#save", v); if (sv) sv.onclick = async () => { sv.disabled = true; try { const r = await api("PUT", "/html-blocks/" + b.id, { html: rteHtml(v, "html"), title: $("[name=title]", v).value.trim() || null }); toast(`Saved as version ${r.version}`); A.render(); } catch (ex) { apiFail(ex); } finally { sv.disabled = false; } };
    $$("[data-rv]", v).forEach(x => x.onclick = async () => { const r = await api("GET", `/html-blocks/${b.id}/revisions/${x.dataset.rv}`); modal({ title: `Version ${r.version}`, wide: true, body: frame(r.html), foot: `<button class="btn btn-ghost" data-close>Close</button>` }); });
    $$("[data-rr]", v).forEach(x => x.onclick = () => confirmBox({ title: "Restore this version?", text: "It is saved as a new version; nothing is lost.", ok: "Restore", async onOk() { try { await api("POST", `/html-blocks/${b.id}/revisions/${x.dataset.rr}/restore`); toast("Restored"); A.render(); } catch (ex) { apiFail(ex); } } }));
  });

  /* ---------- Media library ---------- */
  route(/^\/media$/, async (v, _, q, live) => {
    if (!can(EDIT)) { v.innerHTML = locked("the media library"); return; }
    loading(v);
    const params = new URLSearchParams({ page: q.page || 1, pageSize: 48 });
    if (q.type) params.set("type", q.type);
    if (q.q) params.set("q", q.q);
    const d = await api("GET", "/media?" + params);
    if (!live()) return;
    const pg = pager(d, p => setQuery({ page: p }));
    v.innerHTML = `${pageHead("Media library", "Images and documents on the public site (the old Portals/0 folder). Applicants' files are never here.", `<label class="btn btn-primary">${icon("upload", "i-sm")} Upload<input type="file" multiple hidden id="m-up"></label>`)}
      <div class="card-a"><div class="toolbar"><div class="seg">${[["", "All"], ["image", "Images"], ["document", "Documents"]].map(([k, l]) => `<button type="button" data-type="${k}" aria-pressed="${(q.type || "") === k}">${l}</button>`).join("")}</div>
        <form class="search" id="mq">${icon("search", "i-sm")}<input class="input" type="search" name="q" value="${esc(q.q || "")}" placeholder="Search file names…"></form><span class="small" style="margin-left:auto">${d.total.toLocaleString("en")} files</span></div>
        ${d.items.length ? `<div class="media-grid">${d.items.map(m => `<div class="media-tile" data-m="${m.id}">${m.thumb ? `<img src="${esc(m.thumb)}" alt="" loading="lazy">` : icon(/pdf/.test(m.mime) ? "pdf" : "doc")}<span title="${esc(m.name)}">${esc(m.name)}</span><span class="small" style="padding-top:0">${fmtSize(m.size)}${m.width ? ` · ${m.width}×${m.height}` : ""}</span>
          <div class="tile-actions"><button class="icon-btn" data-copy aria-label="Copy link">${icon("link", "i-sm")}</button><a class="icon-btn" href="${esc(m.url)}" target="_blank" rel="noopener" aria-label="Open">${icon("external", "i-sm")}</a><button class="icon-btn" data-del aria-label="Delete">${icon("trash", "i-sm")}</button></div></div>`).join("")}</div>${pg.html}` : `<div class="card-b">${empty("No files", "Nothing matches.")}</div>`}</div>`;
    pg.bind(v);
    $$("[data-type]", v).forEach(b => b.onclick = () => setQuery({ type: b.dataset.type, page: "" }));
    $("#mq", v).onsubmit = e => { e.preventDefault(); setQuery({ q: e.target.q.value.trim(), page: "" }); };
    $$("[data-m]", v).forEach(t => {
      const m = d.items.find(x => x.id === +t.dataset.m);
      $("[data-copy]", t).onclick = () => { navigator.clipboard.writeText(location.origin + m.url).then(() => toast("Link copied")); };
      $("[data-del]", t).onclick = () => confirmBox({ title: "Delete this file?", text: `${esc(m.name)} will be removed from the library. Files used by an article, a text block or an old link can't be deleted.`, ok: "Delete", danger: true, async onOk() { try { await api("DELETE", "/media/" + m.id); toast("Deleted"); A.render(); } catch (ex) { apiFail(ex); } } });
    });
    $("#m-up", v).onchange = async e => {
      const fd = new FormData(); [...e.target.files].forEach(f => fd.append("files", f, f.name));
      toast("Uploading…");
      try { const r = await api("POST", "/media", fd); toast(r.rejected.length ? `${r.items.length} uploaded, ${r.rejected.length} not accepted` : `${r.items.length} uploaded`, null, r.rejected.length ? "bad" : undefined); A.render(); } catch (ex) { apiFail(ex, "Upload failed"); }
    };
  });
})();
