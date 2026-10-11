/* PIPS Admin — Organisation & system: people, donors, careers, inbox, subscribers, users & roles, settings, audit log. */
(function () {
  "use strict";
  const { $, $$, esc, icon, pill, avatar, field, input, select, toggle, formData, empty, pageHead, locked, toast, drawer, modal, confirmBox, menu, sortable, route, setQuery, fmtD, fmtDT, ago, daysTo, nowISO, uid, src } = A;
  const S = () => A.state;
  const ORG = "People, donors, careers";

  /* ---------- People ---------- */
  const GROUPS = { staff: ["Staff", "Day-to-day team. Cards show photo, name, title, bio and a LinkedIn/contact icon."], board: ["Board", "Governance. No contact links. Also shown as a teaser on the School of Politics page."], associates: ["Associates", "Associated researchers and experts."] };
  route(/^\/people$/, (v, _, q) => {
    if (!A.can(ORG)) { v.innerHTML = locked("people"); return; }
    const g = q.g || "staff", list = S()[g], edit = A.can(ORG, "F");
    v.innerHTML = `${pageHead("People", GROUPS[g][1], edit ? `<button class="btn btn-primary" id="add">${icon("plus", "i-sm")} Add to ${GROUPS[g][0].toLowerCase()}</button>` : "")}
      <div class="card-a"><div class="atabs">${Object.entries(GROUPS).map(([k, [l]]) => `<button type="button" data-g="${k}" aria-selected="${g === k}">${l}<span class="n">${S()[k].length}</span></button>`).join("")}</div>
        <div class="people-grid" id="pg">${list.map(p => `<div class="p-card" data-id="${p.id}">${edit ? `<span class="handle" title="Drag to reorder">${icon("drag", "i-sm")}</span>` : ""}${p.visible ? "" : pill("Hidden", "gray", true)}${avatar(p.name, "", p.photo)}<b>${esc(p.name)}</b><small>${esc(p.role)}</small>
          ${!p.bio && g !== "associates" ? `<small style="color:var(--warn);margin-top:4px">Bio missing</small>` : ""}<div class="acts">${edit ? `<button class="btn btn-ghost btn-sm" data-edit="${p.id}">${icon("edit", "i-sm")} Edit</button>` : ""}</div></div>`).join("")}</div>
        <p class="small" style="padding:0 14px 14px;margin:0">Order here = order on the site. ${g === "staff" ? "Spec: square photos, min 600 × 600." : ""}</p></div>`;
    $$("[data-g]", v).forEach(b => b.onclick = () => setQuery({ g: b.dataset.g === "staff" ? "" : b.dataset.g }));
    $$("[data-edit]", v).forEach(b => b.onclick = () => personDrawer(g, list.find(p => p.id === b.dataset.edit)));
    const ad = $("#add", v); if (ad) ad.onclick = () => personDrawer(g, null);
    if (edit) sortable($("#pg", v), ".p-card", ids => { S()[g] = ids.map(id => list.find(p => p.id === id)); A.save(); toast("Order saved"); });
    if (q.new) { history.replaceState(null, "", "#/people"); personDrawer(g, null); }
  });
  function personDrawer(g, p) {
    const isNew = !p; p = p || { id: uid("p"), name: "", role: "", photo: null, bio: "", email: "", linkedin: "", visible: true };
    let photo = p.photo;
    drawer({ title: isNew ? `Add to ${GROUPS[g][0]}` : "Edit " + esc(p.name),
      body: `<div class="row" style="gap:16px;margin-bottom:16px"><span id="ph">${avatar(p.name || "?", "xl", photo)}</span><div><button class="btn btn-secondary btn-sm" type="button" id="pick">${icon("image", "i-sm")} ${photo ? "Replace photo" : "Add photo"}</button><p class="small" style="margin:6px 0 0">Square, at least 600 × 600 px</p></div></div>
        <div class="g g-2">${field("Full name", input("name", p.name), { req: true, span: true })}${field("Title / role", input("role", p.role), { span: true })}
        ${g === "staff" ? field("Email", input("email", p.email || "", 'type="email"')) + field("LinkedIn URL", input("linkedin", p.linkedin || "")) : ""}</div>
        <div style="margin-top:12px">${field("Short bio", `<textarea class="textarea" name="bio" rows="4">${esc(p.bio || "")}</textarea>`, { help: "2–4 sentences. Translations: use the language tabs in the full editor (coming with i18n)." })}</div>
        <div style="margin-top:14px">${toggle("visible", p.visible, "Show on the website")}</div>
        ${g !== "staff" ? "" : `<div style="margin-top:14px">${toggle("author", true, "Can be selected as an author", "Appears in the author picker for research and publications")}</div>`}`,
      foot: `${!isNew ? `<button class="btn btn-danger" data-del style="margin-right:auto">${icon("trash", "i-sm")} Remove</button>` : ""}<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
      onMount(el, o) {
        $("#pick", el).onclick = () => A.pickMedia(m => { photo = m.url; $("#ph", el).innerHTML = avatar(p.name, "xl", photo); });
        $("[data-ok]", el).onclick = () => { const d = formData(el); if (!d.name.trim()) { $("[name=name]", el).closest(".field").classList.add("is-error"); $("[name=name]", el).focus(); return; } Object.assign(p, d, { photo }); if (isNew) S()[g].push(p); A.log(isNew ? "Added person" : "Edited person", `${p.name} (${GROUPS[g][0]})`); A.save(); o.close(); toast("Saved"); A.render(); };
        const dl = $("[data-del]", el); if (dl) dl.onclick = () => confirmBox({ title: "Remove " + esc(p.name) + "?", text: `They disappear from the ${GROUPS[g][0]} page.${g === "staff" ? " Research they authored keeps their name." : ""}`, ok: "Remove", danger: true, onOk() { const L = S()[g], i = L.indexOf(p); L.splice(i, 1); A.save(); o.close(); A.render(); toast("Removed", () => { L.splice(i, 0, p); A.save(); A.render(); }); } });
      } });
  }

  /* ---------- Donors ---------- */
  route(/^\/donors$/, (v) => {
    if (!A.can(ORG)) { v.innerHTML = locked("donors"); return; }
    const all = S().donors, edit = A.can(ORG, "F");
    const sec = (cur) => { const L = all.filter(d => !!d.current === cur); return `<div class="card-a"><div class="card-h"><h2>${cur ? "Current donors" : "Past donors"}</h2><span class="sub">${L.length} · ${cur ? "full colour on the Donors page, grayscale strip in the footer" : "quieter section, smaller and grayscale"}</span></div><div class="card-b tight" data-list="${cur ? 1 : 0}">${L.map(d => `<div class="donor-row" data-id="${d.id}">${edit ? `<span class="handle" style="cursor:grab;color:var(--hairline-strong)">${icon("drag", "i-sm")}</span>` : "<span></span>"}<span class="logo">${d.logo ? `<img src="${esc(src(d.logo))}" alt="">` : esc(d.short)}</span>
        <div><b style="color:var(--ink)">${esc(d.name)}</b><div class="small">${d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0])}</a>` : '<span style="color:var(--bad)">No link</span>'}${d.logo ? "" : ' · <span style="color:var(--warn)">Logo missing</span>'}${d.sop ? " · School of Politics" : ""}</div></div>
        <span>${d.visible ? "" : pill("Hidden", "gray", true)}</span>${edit ? `<button class="btn btn-ghost btn-sm" data-edit="${d.id}">${icon("edit", "i-sm")} Edit</button>` : "<span></span>"}</div>`).join("")}</div></div>`; };
    v.innerHTML = `${pageHead("Donors & partners", "Each logo links out to the donor's own site in a new tab. The order here is the order on the site.", `<a class="btn btn-secondary" href="../donors.html" target="_blank" rel="noopener">${icon("external", "i-sm")} View</a>${edit ? `<button class="btn btn-primary" id="add">${icon("plus", "i-sm")} Add donor</button>` : ""}`)}${sec(true)}${sec(false)}`;
    $$("[data-edit]", v).forEach(b => b.onclick = () => donorDrawer(all.find(d => d.id === b.dataset.edit)));
    const ad = $("#add", v); if (ad) ad.onclick = () => donorDrawer(null);
    if (edit) $$("[data-list]", v).forEach(el => sortable(el, ".donor-row", () => { const order = $$(".donor-row", v).map(r => r.dataset.id); S().donors = order.map(id => all.find(d => d.id === id)); A.save(); toast("Order saved"); }));
  });
  function donorDrawer(d) {
    const isNew = !d; d = d || { id: uid("dn"), name: "", short: "", url: "", logo: null, current: true, visible: true, sop: false };
    let logo = d.logo;
    drawer({ title: isNew ? "Add donor" : esc(d.short || d.name),
      body: `<div class="img-slot ${logo ? "has" : ""}" style="aspect-ratio:3/1;margin-bottom:8px;background:#fff" id="lg">${logo ? `<img src="${esc(src(logo))}" alt="" style="object-fit:contain;padding:16px">` : icon("image", "i-lg")}<div class="over"><button class="btn btn-sm" type="button" id="pick">${logo ? "Replace" : "Upload logo"}</button></div></div><p class="small" style="margin:0 0 16px">SVG or transparent PNG. Shown grayscale in the footer, colour on hover.</p>
        <div class="g g-2">${field("Full name", input("name", d.name), { req: true, span: true })}${field("Short name", input("short", d.short), { help: "Used in tight spaces" })}${field("Website / social link", input("url", d.url || "", 'type="url" placeholder="https://"'), { req: true })}</div>
        <div class="stack-2" style="margin-top:16px">${toggle("current", d.current, "Current donor", "Off = listed under Past donors")}${toggle("sop", d.sop, "Supports the School of Politics", "Shown in “Supported by” on the program page")}${toggle("visible", d.visible, "Show on the website")}</div>`,
      foot: `${!isNew ? `<button class="btn btn-danger" data-del style="margin-right:auto">${icon("trash", "i-sm")} Remove</button>` : ""}<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
      onMount(el, o) {
        $("#pick", el).onclick = () => A.pickMedia(m => { logo = m.url; $("#lg", el).classList.add("has"); $("#lg img", el) ? $("#lg img", el).src = src(logo) : $("#lg", el).insertAdjacentHTML("afterbegin", `<img src="${esc(src(logo))}" alt="" style="object-fit:contain;padding:16px">`); });
        $("[data-ok]", el).onclick = () => { const f = formData(el); let bad = false; ["name", "url"].forEach(k => { const ok = f[k].trim() && (k !== "url" || /^https?:\/\//.test(f[k])); $(`[name=${k}]`, el).closest(".field").classList.toggle("is-error", !ok); if (!ok) bad = true; }); if (bad) return; Object.assign(d, f, { logo, short: f.short || f.name }); if (isNew) S().donors.push(d); A.log(isNew ? "Added donor" : "Edited donor", d.name); A.save(); o.close(); toast("Saved"); A.render(); };
        const dl = $("[data-del]", el); if (dl) dl.onclick = () => confirmBox({ title: "Remove donor?", text: `Tip: mark as <b>Past donor</b> instead to keep the credit on the site. Activities that credit ${esc(d.short)} keep the text credit.`, ok: "Remove", danger: true, onOk() { S().donors.splice(S().donors.indexOf(d), 1); A.save(); o.close(); A.render(); toast("Removed"); } });
      } });
  }

  /* ---------- Careers ---------- */
  route(/^\/careers$/, (v, _, q) => {
    if (!A.can(ORG)) { v.innerHTML = locked("careers"); return; }
    const pos = S().positions, apps = S().jobApps, edit = A.can(ORG, "F"), tab = q.tab || "roles";
    // auto-archive (open item 5)
    if (S().settings.careersAutoArchive) pos.forEach(p => { if (p.status === "Open" && daysTo(p.deadline) < 0) { p.status = "Closed"; } });
    const cnt = r => apps.filter(a => a.role === r).length;
    v.innerHTML = `${pageHead("Careers", `Open roles plus a standing open-call talent pool. Closed roles ${S().settings.careersAutoArchive ? "archive automatically after their deadline" : "need to be closed manually"} (<a href="#/settings">change</a>).`, edit ? `<button class="btn btn-primary" id="add">${icon("plus", "i-sm")} New job opening</button>` : "")}
      <div class="card-a"><div class="atabs"><button type="button" data-tab="roles" aria-selected="${tab === "roles"}">Openings<span class="n">${pos.length}</span></button><button type="button" data-tab="apps" aria-selected="${tab === "apps"}">Applications<span class="n">${apps.length}</span></button></div>
      ${tab === "roles" ? `<table class="tbl"><thead><tr><th>Role</th><th>Type</th><th>Deadline</th><th>Applicants</th><th>Status</th><th></th></tr></thead><tbody>
        ${pos.map(p => `<tr class="is-click" data-id="${p.id}"><td><span class="t-title">${esc(p.title)}</span><span class="t-sub">${esc(p.summary)}</span></td><td>${esc(p.type)}</td><td class="nowrap">${fmtD(p.deadline)}${p.status === "Open" ? `<span class="t-sub" style="${daysTo(p.deadline) <= 10 ? "color:var(--warn);font-weight:600" : ""}">${daysTo(p.deadline)} days left</span>` : ""}</td><td><a href="#/careers?tab=apps&role=${encodeURIComponent(p.title)}">${cnt(p.title)}</a></td><td>${A.statusPill(p.status)}</td><td class="right">${icon("chev", "i-sm muted")}</td></tr>`).join("")}
        <tr><td><span class="t-title">General / Open Call</span><span class="t-sub">Always on. CVs go to the talent pool.</span></td><td>—</td><td>—</td><td><a href="#/careers?tab=apps&role=General%20%2F%20Open%20Call">${cnt("General / Open Call")}</a></td><td>${pill("Always open", "ok")}</td><td></td></tr></tbody></table>
        ${pos.every(p => p.status !== "Open") ? `<div class="callout" style="margin:14px">${icon("info", "i-sm")}<span>No open roles: the site shows the empty state “No open positions right now — send us your CV below”.</span></div>` : ""}`
      : (() => { const L = apps.filter(a => !q.role || a.role === q.role); return `<div class="toolbar">${A.select("role", [["", "All roles"]].concat(pos.map(p => p.title)).concat(["General / Open Call"]), q.role || "", 'id="role"')}<span class="muted" style="margin-left:auto;font-size:.75rem">${L.length} shown · CVs are kept 12 months</span></div>
        <table class="tbl"><thead><tr><th>Applicant</th><th>Role</th><th>Received</th><th>CV</th><th>Status</th></tr></thead><tbody>${L.map(a => `<tr class="is-click ${a.status === "New" ? "is-unread" : ""}" data-ja="${a.id}"><td><div class="person-cell">${avatar(a.name, a.status === "New" ? "" : "gray")}<div><span class="t-title">${esc(a.name)}</span><span class="t-sub">${esc(a.email)}</span></div></div></td><td>${esc(a.role)}</td><td class="nowrap">${ago(a.at)}</td><td><span class="mono" style="font-size:.75rem">${esc(a.cv)}</span></td><td>${A.statusPill(a.status)}</td></tr>`).join("")}</tbody></table>`; })()}</div>`;
    $$("[data-tab]", v).forEach(b => b.onclick = () => setQuery({ tab: b.dataset.tab === "roles" ? "" : b.dataset.tab, role: "" }));
    $$("tr[data-id]", v).forEach(tr => tr.onclick = () => roleDrawer(pos.find(p => p.id === tr.dataset.id)));
    $$("tr[data-ja]", v).forEach(tr => tr.onclick = () => jobAppDrawer(apps.find(a => a.id === tr.dataset.ja)));
    const r = $("#role", v); if (r) r.onchange = () => setQuery({ role: r.value });
    const ad = $("#add", v); if (ad) ad.onclick = () => roleDrawer(null);
    if (q.new) { history.replaceState(null, "", "#/careers"); roleDrawer(null); }
  });
  function roleDrawer(p) {
    const isNew = !p, edit = A.can(ORG, "F"); p = p || { id: uid("j"), title: "", type: "Full-time", summary: "", description: "", deadline: "", status: "Draft", posted: null, applicants: 0 };
    drawer({ title: isNew ? "New job opening" : esc(p.title), wide: true,
      body: `<div class="g g-2">${field("Job title", input("title", p.title), { req: true, span: true })}${field("Type", A.select("type", ["Full-time", "Part-time", "Internship", "Consultancy"], p.type))}${field("Application deadline", input("deadline", p.deadline, 'type="date"'), { req: true })}${field("One-line summary", input("summary", p.summary, 'maxlength="160"'), { span: true, help: "Shown on the role card." })}</div>
        <div style="margin-top:14px"><div class="field"><label>Full description</label>${A.rte("desc", p.description || "<p>About the role…</p><h2>Responsibilities</h2><ul><li></li></ul><h2>Requirements</h2><ul><li></li></ul>", 200)}</div></div>
        <div style="margin-top:14px">${field("Status", A.select("status", ["Draft", "Open", "Closed"], p.status))}</div>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button>${edit ? `<button class="btn btn-primary" data-ok>${isNew ? "Create" : "Save"}</button>` : ""}`,
      onMount(el, o) { A.bindRte(el); const ok = $("[data-ok]", el); if (ok) ok.onclick = () => { const d = formData(el); let bad = false; ["title", "deadline"].forEach(k => { const b = !d[k]; $(`[name=${k}]`, el).closest(".field").classList.toggle("is-error", b); bad = bad || b; }); if (bad) return; Object.assign(p, d, { description: $(".rte-body", el).innerHTML }); if (p.status === "Open" && !p.posted) p.posted = nowISO().slice(0, 10); if (isNew) S().positions.unshift(p); A.log(isNew ? "Created job opening" : "Edited job opening", p.title); A.save(); o.close(); toast(p.status === "Open" ? "Live on the Careers page" : "Saved"); A.render(); }; } });
  }
  function jobAppDrawer(a) {
    const edit = A.can(ORG, "F");
    drawer({ title: esc(a.name), body: `<div class="row" style="gap:14px;margin-bottom:16px">${avatar(a.name, "lg")}<div><b style="color:var(--ink)">${esc(a.role)}</b><div class="small">Received ${fmtDT(a.at)}</div></div><span style="margin-left:auto">${A.statusPill(a.status)}</span></div>
      <dl class="kv" style="grid-template-columns:110px 1fr"><dt>Email</dt><dd><a href="mailto:${esc(a.email)}">${esc(a.email)}</a></dd><dt>Phone</dt><dd>${esc(a.phone)}</dd></dl>
      <div class="doc-tile" style="margin-top:16px"><span class="ext">${esc(a.cv.split(".").pop().toUpperCase())}</span><div><b>CV</b><small>${esc(a.cv)}</small></div><div class="actions"><button class="btn btn-ghost btn-sm" data-dl>${icon("download", "i-sm")} Download</button></div></div>
      <h3 style="margin:18px 0 6px">Cover note</h3><p style="color:var(--ink)">${a.note ? esc(a.note) : '<span class="muted">No cover note.</span>'}</p>
      ${edit ? `<div style="margin-top:16px">${field("Status", A.select("status", ["New", "Shortlisted", "Talent pool", "Rejected", "Hired"], a.status))}</div>` : ""}`,
      foot: `<a class="btn btn-ghost" href="mailto:${esc(a.email)}">${icon("reply", "i-sm")} Reply</a>${edit ? `<button class="btn btn-primary" data-ok>Save</button>` : ""}`,
      onMount(el, o) { $("[data-dl]", el).onclick = () => { A.log("Downloaded CV", a.name, "pii"); toast("Download started (prototype)"); }; const ok = $("[data-ok]", el); if (ok) ok.onclick = () => { a.status = $("[name=status]", el).value; A.save(); A.refreshNav(); o.close(); toast("Saved"); A.render(); }; } });
  }

  /* ---------- Inbox ---------- */
  route(/^\/inbox$/, (v, _, q) => {
    if (!A.can("Inbox & subscribers")) { v.innerHTML = locked("the inbox"); return; }
    const all = S().messages, f = q.f || "inbox";
    const inF = m => f === "inbox" ? ["new", "open", "replied"].includes(m.status) : m.status === f;
    const list = all.filter(inF);
    const cur = all.find(m => m.id === q.m) || list[0];
    if (cur && cur.status === "new" && q.m) { cur.status = "open"; A.save(); A.refreshNav(); }
    v.innerHTML = `${pageHead("Inbox", "Messages from the contact form. Replies go out from info@pips-ks.org and are logged here.")}
      <div class="card-a" style="display:grid;grid-template-columns:minmax(260px,360px) minmax(0,1fr);min-height:560px">
        <div style="border-right:1px solid var(--ad-line);display:flex;flex-direction:column;min-width:0">
          <div class="toolbar"><div class="seg">${[["inbox", "Inbox"], ["archived", "Archived"], ["spam", "Spam"]].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${f === k}">${l}<span class="n">${all.filter(m => k === "inbox" ? ["new", "open", "replied"].includes(m.status) : m.status === k).length}</span></button>`).join("")}</div></div>
          <div style="overflow-y:auto;flex:1">${list.length ? list.map(m => `<a href="#/inbox?f=${f}&m=${m.id}" class="task" style="${cur === m ? "background:var(--gold-wash)" : ""}"><span class="avatar ${m.status === "new" ? "" : "gray"}">${esc(A.initials(m.name))}</span><span class="grow"><b style="${m.status === "new" ? "" : "font-weight:500"}">${esc(m.name)}</b><small style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink)">${esc(m.subject)}</small><small>${ago(m.at)}${m.status === "replied" ? " · replied" : ""}</small></span>${m.status === "new" ? '<span class="pill pill-gold no-dot">New</span>' : ""}</a>`).join("") : `<div class="tbl-empty">Nothing here.</div>`}</div>
        </div>
        <div style="min-width:0">${cur && inF(cur) ? `<div class="card-h"><div class="grow"><h2>${esc(cur.subject)}</h2><div class="sub">${esc(cur.name)} &lt;${esc(cur.email)}&gt; · ${fmtDT(cur.at)}</div></div><div class="actions">${A.statusPill(cur.status)}<button class="icon-btn" data-act="archive" title="Archive" aria-label="Archive">${icon("archive", "i-sm")}</button><button class="icon-btn" data-act="spam" title="Mark as spam" aria-label="Spam">${icon("flag", "i-sm")}</button></div></div>
          <div class="card-b"><div style="white-space:pre-wrap;color:var(--ink);line-height:1.7">${esc(cur.body)}</div>
            ${(cur.replies || []).map(r => `<div class="email-preview" style="margin-top:16px"><header><b>${esc(A.userName(r.by))}</b> replied · ${fmtDT(r.at)}</header><div class="body">${esc(r.text)}</div></div>`).join("")}
            <div style="margin-top:22px">${field("Reply", `<textarea class="textarea" id="reply" rows="5" placeholder="Write a reply to ${esc(cur.name.split(" ")[0])}…"></textarea>`)}<div class="row" style="margin-top:10px">${A.select("canned", [["", "Insert a saved reply…"], ["sop", "School of Politics — eligibility"], ["media", "Media request — forwarded to director"], ["pub", "Publication request — link to Research"]], "", 'id="canned" style="width:auto"')}<button class="btn btn-primary" id="send" style="margin-left:auto">${icon("send", "i-sm")} Send reply</button></div></div>
          </div>` : `<div class="card-b">${empty("No message selected", "Choose a message on the left.")}</div>`}</div>
      </div>`;
    $$("[data-f]", v).forEach(b => b.onclick = () => setQuery({ f: b.dataset.f === "inbox" ? "" : b.dataset.f, m: "" }));
    if (cur) {
      $$("[data-act]", v).forEach(b => b.onclick = () => { const prev = cur.status; cur.status = b.dataset.act === "archive" ? "archived" : "spam"; A.save(); A.refreshNav(); setQuery({ m: "" }); toast(b.dataset.act === "archive" ? "Archived" : "Marked as spam", () => { cur.status = prev; A.save(); A.refreshNav(); A.render(); }); });
      const cn = $("#canned", v); if (cn) cn.onchange = () => { const t = { sop: `Dear ${cur.name.split(" ")[0]},\n\nThank you for your interest in the School of Politics. There is no strict age limit; the programme is designed for young professionals, typically aged 22–35, active in politics, public administration, civil society, media or academia. Applications for Generation ${S().cycle.generation} are open until ${fmtD(S().cycle.closes)}.\n\nKind regards,\nPIPS`, media: `Dear ${cur.name.split(" ")[0]},\n\nThank you — I've forwarded your request to our Executive Director, who will get back to you shortly.\n\nBest,\nPIPS`, pub: `Dear ${cur.name.split(" ")[0]},\n\nAll our policy briefs are available to read online at pips-ks.org/research. Translations, where available, can be selected with the language switcher.\n\nBest,\nPIPS` }[cn.value]; if (t) $("#reply", v).value = t; };
      const sd = $("#send", v); if (sd) sd.onclick = () => { const t = $("#reply", v).value.trim(); if (!t) return $("#reply", v).focus(); cur.replies = (cur.replies || []).concat({ at: nowISO(), by: A.me().id, text: t }); cur.status = "replied"; A.log("Replied to message", cur.subject); A.save(); A.refreshNav(); A.render(); toast("Reply sent"); };
    }
  });

  /* ---------- Subscribers ---------- */
  route(/^\/subscribers$/, (v, _, q) => {
    if (!A.can("Inbox & subscribers")) { v.innerHTML = locked("subscribers"); return; }
    const all = S().subscribers;
    const list = all.filter(s => (!q.q || s.email.includes(q.q.toLowerCase())) && (!q.lang || s.lang === q.lang) && (!q.st || s.status === q.st));
    v.innerHTML = `${pageHead("Newsletter subscribers", `${S().subscriberTotal.toLocaleString("en")} contacts · synced with ${esc(S().settings.newsletter)} · double opt-in`, `<button class="btn btn-secondary" id="imp">${icon("upload", "i-sm")} Import</button><button class="btn btn-secondary" id="exp">${icon("download", "i-sm")} Export CSV</button>`)}
      <div class="g g-4"><div class="card-a kpi"><div class="lbl">Subscribed</div><div class="val">${(S().subscriberTotal - 41).toLocaleString("en")}</div><div class="delta"><b>+23</b> this month</div></div><div class="card-a kpi"><div class="lbl">Albanian / English / Serbian</div><div class="val" style="font-size:1.375rem;margin-top:12px">61% · 31% · 8%</div><div class="delta">by preferred language</div></div><div class="card-a kpi"><div class="lbl">Top source</div><div class="val" style="font-size:1.375rem;margin-top:12px">Footer form</div><div class="delta">then News page, Apply form opt-in</div></div><div class="card-a kpi"><div class="lbl">Unsubscribed / bounced</div><div class="val">41</div><div class="delta">removed from sends automatically</div></div></div>
      <div class="card-a" style="margin-top:16px"><div class="toolbar"><div class="search">${icon("search", "i-sm")}<input class="input" id="q" placeholder="Search email…" value="${esc(q.q || "")}"></div>${A.select("lang", [["", "All languages"], "SQ", "EN", "SR"], q.lang || "", 'data-f="lang"')}${A.select("st", [["", "All statuses"], "Subscribed", "Unsubscribed", "Bounced"], q.st || "", 'data-f="st"')}<span class="muted" style="margin-left:auto;font-size:.75rem">Showing the ${list.length} most recent</span></div>
        <table class="tbl"><thead><tr><th>Email</th><th>Language</th><th>Source</th><th>Subscribed</th><th>Status</th><th></th></tr></thead><tbody>${list.map((s, i) => `<tr><td class="mono">${esc(s.email)}</td><td>${esc(s.lang)}</td><td>${esc(s.source)}</td><td>${fmtD(s.at)}</td><td>${A.statusPill(s.status)}</td><td class="right"><button class="icon-btn" data-rm="${esc(s.email)}" aria-label="Remove">${icon("trash", "i-sm")}</button></td></tr>`).join("")}</tbody></table></div>`;
    let qt; $("#q", v).oninput = e => { clearTimeout(qt); qt = setTimeout(() => { setQuery({ q: e.target.value }); const i = $("#q"); i.focus(); i.setSelectionRange(99, 99); }, 250); };
    $$("[data-f]", v).forEach(s => s.onchange = () => setQuery({ [s.dataset.f]: s.value }));
    $$("[data-rm]", v).forEach(b => b.onclick = () => confirmBox({ title: "Remove subscriber?", text: `<b>${esc(b.dataset.rm)}</b> is deleted here and in ${esc(S().settings.newsletter)} (GDPR erasure).`, ok: "Remove", danger: true, onOk() { const i = all.findIndex(s => s.email === b.dataset.rm); all.splice(i, 1); S().subscriberTotal--; A.log("Removed subscriber", b.dataset.rm, "pii"); A.save(); A.render(); } }));
    $("#exp", v).onclick = () => { const blob = new Blob(["email,language,source,subscribed,status\n" + all.map(s => [s.email, s.lang, s.source, s.at, s.status].join(",")).join("\n")], { type: "text/csv" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "pips-subscribers.csv"; a.click(); A.log("Exported subscribers", all.length + " rows (demo sample)", "pii"); };
    $("#imp", v).onclick = () => modal({ title: "Import subscribers", body: `<div class="dropzone">${icon("upload", "i-lg")}<b>Drop a CSV</b><p class="small">Columns: email, language. Only import people who agreed to receive email — imported contacts get a confirmation email.</p></div>`, foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-close>Import</button>` });
  });

  /* ---------- Users & roles ---------- */
  route(/^\/users$/, (v, _, q) => {
    const meOnly = !A.can("Users & roles");
    const users = S().users, tab = q.tab || "users";
    if (meOnly && !q.me) { v.innerHTML = locked("users & roles"); return; }
    if (q.me) { return profile(v); }
    const P = A.SEED.permissions, R = A.SEED.roles;
    v.innerHTML = `${pageHead("Users & roles", "Staff and external reviewers. Two-step verification is required for every role that can see applicant data.", `<button class="btn btn-primary" id="invite">${icon("plus", "i-sm")} Invite user</button>`)}
      <div class="card-a"><div class="atabs"><button type="button" data-tab="users" aria-selected="${tab === "users"}">Users<span class="n">${users.length}</span></button><button type="button" data-tab="roles" aria-selected="${tab === "roles"}">Roles & permissions</button></div>
      ${tab === "users" ? `<table class="tbl"><thead><tr><th>User</th><th>Role</th><th>2FA</th><th>Last active</th><th>Status</th><th></th></tr></thead><tbody>${users.map(u => `<tr><td><div class="person-cell">${avatar(u.name, u.id === A.me().id ? "ink" : "gray")}<div><span class="t-title">${esc(u.name)}${u.id === A.me().id ? ' <span class="muted" style="font-weight:500">(you)</span>' : ""}</span><span class="t-sub">${esc(u.email)} · ${esc(u.title)}</span></div></div></td>
        <td>${A.select("role-" + u.id, R.map(r => r.key), u.role, `data-role="${u.id}" style="min-height:34px;width:auto" ${u.id === A.me().id ? "disabled" : ""}`)}</td><td>${u.twofa ? pill("On", "ok") : pill(u.status === "Invited" ? "Pending" : "Off", u.status === "Invited" ? "gray" : "bad")}</td><td>${ago(u.last)}</td><td>${A.statusPill(u.status)}</td>
        <td class="right">${u.id !== A.me().id ? `<button class="icon-btn" data-um="${u.id}" aria-label="More">${icon("more")}</button>` : ""}</td></tr>`).join("")}</tbody></table>
        ${users.some(u => !u.twofa && u.status === "Active") ? `<div class="callout warn" style="margin:14px">${icon("alert", "i-sm")}<span>${users.filter(u => !u.twofa && u.status === "Active").map(u => esc(u.name)).join(", ")} ${users.filter(u => !u.twofa && u.status === "Active").length > 1 ? "haven't" : "hasn't"} set up two-step verification. They'll be asked at next sign-in and blocked from applicant data until they do.</span></div>` : ""}`
      : `<div class="card-b"><div class="g g-3" style="margin-bottom:18px">${R.map(r => `<div style="border:1px solid var(--ad-line);border-radius:10px;padding:12px 14px"><b style="color:var(--ink)">${esc(r.key)}</b><div class="small" style="margin-top:4px">${esc(r.desc)}</div><div class="small" style="margin-top:6px">${users.filter(u => u.role === r.key).length} user(s)</div></div>`).join("")}</div>
        <div class="tbl-wrap"><table class="tbl perm-tbl"><thead><tr><th>Area</th>${R.map(r => `<th>${esc(r.key)}</th>`).join("")}</tr></thead><tbody>${P.map(row => `<tr><td>${esc(row[0])}</td>${row.slice(1).map(x => `<td><span class="perm ${x === "F" ? "full" : x === "R" ? "read" : "none"}" title="${x === "F" ? "Full" : x === "R" ? "Read only" : "No access"}">${x === "F" ? "✓" : x === "R" ? "R" : "–"}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <p class="small" style="margin:12px 0 0"><span class="perm full" style="width:18px;height:18px">✓</span> full · <span class="perm read" style="width:18px;height:18px">R</span> read only · – no access. Roles are fixed in this version; custom roles can come later.</p></div>`}</div>`;
    $$("[data-tab]", v).forEach(b => b.onclick = () => setQuery({ tab: b.dataset.tab === "users" ? "" : b.dataset.tab }));
    $$("[data-role]", v).forEach(s => s.onchange = () => { const u = users.find(x => x.id === s.dataset.role); const old = u.role; u.role = s.value; A.log("Changed role", `${u.name}: ${old} → ${u.role}`, "users"); A.save(); toast(`${u.name} is now ${u.role}`, () => { u.role = old; A.save(); A.render(); }); });
    $$("[data-um]", v).forEach(b => b.onclick = e => { const u = users.find(x => x.id === b.dataset.um); menu(e.currentTarget, `${u.status === "Invited" ? `<button type="button" data-a="resend">${icon("send", "i-sm")} Resend invite</button>` : `<button type="button" data-a="reset2fa">${icon("key", "i-sm")} Reset 2FA</button><button type="button" data-a="pw">${icon("lock", "i-sm")} Send password reset</button>`}<hr><button type="button" class="danger" data-a="off">${icon("x", "i-sm")} ${u.status === "Invited" ? "Cancel invite" : "Deactivate"}</button>`, m => $$("[data-a]", m).forEach(x => x.onclick = () => {
      const a = x.dataset.a;
      if (a === "off") confirmBox({ title: `${u.status === "Invited" ? "Cancel invite for" : "Deactivate"} ${esc(u.name)}?`, text: "They lose access immediately. Their reviews and edits stay attributed to them.", ok: "Deactivate", danger: true, onOk() { u.status = "Deactivated"; A.log("Deactivated user", u.name, "users"); A.save(); A.render(); } });
      else { A.log({ resend: "Resent invite", reset2fa: "Reset 2FA", pw: "Sent password reset" }[a], u.name, "users"); toast("Done"); }
    })); });
    const iv = $("#invite", v); iv.onclick = inviteUser; if (q.invite) { history.replaceState(null, "", "#/users"); inviteUser(); }
  });
  function inviteUser() {
    modal({ title: "Invite user", body: `${field("Name", input("name", ""), { req: true })}<div style="margin-top:12px">${field("Email", input("email", "", 'type="email"'), { req: true })}</div><div style="margin-top:12px">${field("Role", A.select("role", A.SEED.roles.map(r => r.key), "Reviewer"), { help: A.SEED.roles.find(r => r.key === "Reviewer").desc })}</div><div style="margin-top:12px">${field("Title (optional)", input("title", "", 'placeholder="e.g. External reviewer"'))}</div>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>${icon("send", "i-sm")} Send invite</button>`,
      onMount(el, o) {
        $("[name=role]", el).onchange = e => $(".help", e.target.closest(".field")).textContent = A.SEED.roles.find(r => r.key === e.target.value).desc;
        $("[data-ok]", el).onclick = () => { const d = formData(el); let bad = false; [["name", d.name.trim()], ["email", /^\S+@\S+\.\S+$/.test(d.email)]].forEach(([k, ok]) => { $(`[name=${k}]`, el).closest(".field").classList.toggle("is-error", !ok); bad = bad || !ok; }); if (bad) return; S().users.push({ id: uid("u"), name: d.name, email: d.email, role: d.role, title: d.title || d.role, twofa: false, last: null, status: "Invited" }); A.log("Invited user", `${d.name} as ${d.role}`, "users"); A.save(); o.close(); toast("Invite sent to " + d.email); A.render(); };
      } });
  }
  function profile(v) {
    const u = A.me();
    v.innerHTML = `${pageHead("My profile", "")}
      <div class="g g-2"><div class="card-a"><div class="card-h"><h2>Account</h2></div><div class="card-b"><div class="row" style="gap:14px;margin-bottom:16px">${avatar(u.name, "xl ink")}<div><b style="color:var(--ink);font-size:1rem">${esc(u.name)}</b><div class="small">${esc(u.title)} · ${esc(A.role())}</div></div></div>${field("Name", input("name", u.name))}<div style="margin-top:12px">${field("Email", input("email", u.email, "disabled"), { help: "Ask an administrator to change your sign-in email." })}</div><div style="margin-top:12px">${field("Admin language", A.select("ui", ["English", "Shqip", "Srpski"], "English"))}</div></div><div class="card-f"><button class="btn btn-primary" style="margin-left:auto" id="sv">Save</button></div></div>
      <div class="card-a"><div class="card-h"><h2>Security</h2></div><div class="card-b"><div class="setting-row"><div class="txt"><b>Password</b><small>Last changed 3 months ago</small></div><div class="ctl"><button class="btn btn-secondary btn-sm" id="pw">Change password</button></div></div><div class="setting-row"><div class="txt"><b>Two-step verification</b><small>${u.twofa ? "Authenticator app · 8 backup codes left" : "Not set up"}</small></div><div class="ctl">${u.twofa ? pill("On", "ok") : `<button class="btn btn-primary btn-sm">Set up</button>`}</div></div><div class="setting-row"><div class="txt"><b>Active sessions</b><small>This browser · Pristina, XK · now<br>iPhone · Safari · 2 days ago</small></div><div class="ctl"><button class="btn btn-danger btn-sm" id="so">Sign out other sessions</button></div></div></div></div></div>`;
    $("#sv", v).onclick = () => { u.name = $("[name=name]", v).value || u.name; A.save(); toast("Saved"); };
    $("#pw", v).onclick = () => toast("Password change dialog (prototype)");
    $("#so", v).onclick = () => { A.log("Signed out other sessions", "", "auth"); toast("Other sessions signed out"); };
  }

  /* ---------- Settings ---------- */
  route(/^\/settings$/, (v, _, q) => {
    if (!A.can("Settings & integrations")) { v.innerHTML = locked("settings"); return; }
    const s = S().settings, tab = q.tab || "general", edit = A.can("Settings & integrations", "F");
    const tabs = [["general", "General & contact"], ["languages", "Languages"], ["integrations", "Integrations"], ["security", "Security & privacy"], ["site", "Site behaviour"]];
    const row = (t, sub, ctl, open) => `<div class="setting-row"><div class="txt"><b>${t}${open ? ` <span class="open-item">${open}</span>` : ""}</b>${sub ? `<small>${sub}</small>` : ""}</div><div class="ctl">${ctl}</div></div>`;
    const panel = {
      general: `<div class="g g-2">${field("Organisation name", input("siteName", s.siteName), { span: true })}${field("Address", input("address", s.address), { span: true })}${field("Phone", input("phone", s.phone))}${field("General email", input("email", s.email))}${field("School of Politics email", input("sopEmail", s.sopEmail), { help: "Sender for applicant emails" })}</div>
        <h3 style="margin:22px 0 10px">Social links</h3><div class="g g-2">${field("Facebook", input("facebook", s.facebook))}${field("X / Twitter", input("twitter", s.twitter))}${field("LinkedIn", input("linkedin", s.linkedin, 'placeholder="https://linkedin.com/company/…"'))}${field("Instagram", input("instagram", s.instagram, 'placeholder="https://instagram.com/…"'))}</div>
        <p class="small" style="margin-top:12px">Used in the header utility bar, the footer and the Contact page.</p>`,
      languages: row("English", "Default language. All content is written in English first.", toggle("lang_en", true, "") ) +
        row("Shqip (Albanian)", "Full copy to follow after the English structure is approved.", toggle("lang_sq", s.languages.sq, "")) +
        row("Srpski (Serbian)", "", toggle("lang_sr", s.languages.sr, "")) +
        row("Serbian script", "Confirm with PIPS. If Cyrillic, Inter's Cyrillic subset covers it; budget extra QA for line length.", A.select("serbianScript", ["Latin", "Cyrillic", "Both (user can switch)"], s.serbianScript), "Open item 1") +
        row("Fallback to English", "When a page isn't translated, show the English version with a small notice instead of a 404.", toggle("fallback", s.fallback, "")) +
        row("URL structure", "pips-ks.org/en/…, /sq/…, /sr/… with hreflang tags for search engines.", `<span class="mono">/{lang}/{path}</span>`),
      integrations: row("Newsletter", "Where subscribers are sent and campaigns are written.", A.select("newsletter", ["Brevo", "Mailchimp", "None"], s.newsletter), "Open item 9") +
        row("Maps", "Contact page map.", A.select("maps", ["Google Maps embed", "Mapbox", "OpenStreetMap"], s.maps)) +
        row("Analytics", "Cookieless analytics avoids a consent banner.", A.select("analytics", ["Plausible (cookieless)", "Matomo (self-hosted)", "Google Analytics 4"], s.analytics)) +
        row("Spam protection", "Invisible check on the contact, careers, subscribe and application forms.", A.select("captcha", ["Cloudflare Turnstile", "hCaptcha", "None"], s.captcha)) +
        row("Transactional email", "Applicant and reply emails (SPF/DKIM configured for pips-ks.org).", pill("Configured", "ok")) +
        row("CMS / framework", "Decides how these settings are implemented.", `<span class="muted">To be decided</span>`, "Open item 2"),
      security: row("Require two-step verification", "For every account that can see applicant data.", toggle("require2fa", s.require2fa, "")) +
        row("Session length", "Signed-in admins are logged out after inactivity.", A.select("sessionHours", [["1", "1 hour"], ["8", "8 hours"], ["24", "24 hours"]], String(s.sessionHours))) +
        row("Applicant data retention", "Rejected / waitlisted applications are erased automatically.", A.select("retention", [["12", "12 months"], ["24", "24 months"], ["36", "36 months"]], String(s.retention))) +
        row("Encryption at rest", "Passport number, dates, date of birth, nationality and address are field-encrypted.", pill("On", "ok")) +
        row("HTTPS only", "All forms submit over HTTPS; HSTS enabled.", pill("On", "ok")) +
        row("Backups", "Nightly database and file backups, kept 30 days, restore tested monthly.", pill("Daily", "ok")),
      site: row("Careers: auto-archive closed roles", "Roles leave the Careers page automatically the day after their deadline.", toggle("careersAutoArchive", s.careersAutoArchive, ""), "Open item 5") +
        row("Motivation letter limit", "Soft counter by default (spec recommendation).", `<a href="#/cycles?tab=questions" class="btn btn-ghost btn-sm">Edit in form builder</a>`, "Open item 6") +
        row("News source", "", `<a href="#/news" class="btn btn-ghost btn-sm">${s.newsSource === "flag" ? "Activities flag" : "Separate posts"} · change</a>`, "Open item 7") +
        row("Maintenance mode", "Show a holding page to visitors; admins can still browse the site.", toggle("maintenance", s.maintenance, ""))
    };
    v.innerHTML = `${pageHead("Settings", "")}
      <div class="card-a"><div class="atabs" style="padding:0 10px">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" aria-selected="${tab === k}">${l}</button>`).join("")}</div><div class="card-b" id="sf">${panel[tab]}</div>
      ${edit ? `<div class="card-f"><button class="btn btn-primary" style="margin-left:auto" id="save">${icon("check", "i-sm")} Save settings</button></div>` : ""}</div>`;
    $$("[data-tab]", v).forEach(b => b.onclick = () => setQuery({ tab: b.dataset.tab === "general" ? "" : b.dataset.tab }));
    if (!edit) $$("#sf input, #sf select", v).forEach(x => x.disabled = true);
    const sv = $("#save", v); if (sv) sv.onclick = () => {
      const d = formData($("#sf", v));
      Object.entries(d).forEach(([k, val]) => { if (k.startsWith("lang_")) s.languages[k.slice(5)] = val; else if (["retention", "sessionHours"].includes(k)) s[k] = +val; else s[k] = val; });
      if ("newsletter" in d) s.newsletterConnected = d.newsletter !== "None";
      A.log("Updated settings", tabs.find(t => t[0] === tab)[1], "settings"); A.save(); toast("Settings saved");
    };
  });

  /* ---------- Audit log ---------- */
  route(/^\/audit$/, (v, _, q) => {
    if (!A.can("Audit log")) { v.innerHTML = locked("the audit log"); return; }
    const all = S().audit, list = all.filter(a => (!q.kind || a.kind === q.kind) && (!q.by || a.by === q.by) && (!q.q || (a.action + " " + a.target).toLowerCase().includes(q.q.toLowerCase())));
    const KIND = { auth: ["Sign-in", "key"], pii: ["Personal data", "lock"], sop: ["School of Politics", "rings"], content: ["Content", "edit"], users: ["Users", "shield"], settings: ["Settings", "cog"] };
    v.innerHTML = `${pageHead("Audit log", "Every sign-in, change and access to personal data. Entries can't be edited or deleted; kept for 3 years.", `<button class="btn btn-secondary" id="exp">${icon("download", "i-sm")} Export</button>`)}
      <div class="card-a"><div class="toolbar"><div class="search">${icon("search", "i-sm")}<input class="input" id="q" placeholder="Search actions…" value="${esc(q.q || "")}"></div>
        ${A.select("kind", [["", "All types"]].concat(Object.entries(KIND).map(([k, [l]]) => [k, l])), q.kind || "", 'data-f="kind"')}${A.select("by", [["", "Everyone"]].concat(S().users.map(u => [u.id, u.name])), q.by || "", 'data-f="by"')}
        <button class="btn btn-ghost btn-sm" data-quick="pii" aria-pressed="${q.kind === "pii"}">${icon("lock", "i-sm")} Personal data access only</button></div>
        <table class="tbl"><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Details</th><th>Type</th></tr></thead><tbody>${list.map(a => `<tr><td class="nowrap">${fmtDT(a.at)}</td><td><div class="person-cell" style="min-width:0">${avatar(A.userName(a.by), "gray")}<span>${esc(A.userName(a.by))}</span></div></td><td><b style="color:var(--ink);font-weight:600">${esc(a.action)}</b></td><td class="muted">${esc(a.target)}</td><td>${pill((KIND[a.kind] || ["Other"])[0], a.kind === "pii" ? "gold" : a.kind === "auth" ? "info" : "gray", true)}</td></tr>`).join("") || `<tr><td colspan="5" class="tbl-empty">No entries.</td></tr>`}</tbody></table></div>`;
    let qt; $("#q", v).oninput = e => { clearTimeout(qt); qt = setTimeout(() => { setQuery({ q: e.target.value }); const i = $("#q"); i.focus(); i.setSelectionRange(99, 99); }, 250); };
    $$("[data-f]", v).forEach(s => s.onchange = () => setQuery({ [s.dataset.f]: s.value }));
    $("[data-quick]", v).onclick = () => setQuery({ kind: q.kind === "pii" ? "" : "pii" });
    $("#exp", v).onclick = () => toast("Audit export prepared (prototype)");
  });
})();
