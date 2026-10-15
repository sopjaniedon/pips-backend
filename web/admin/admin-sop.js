/* PIPS Admin — School of Politics: applications, review, cycles & form builder, generations, alumni, program page. */
(function () {
  "use strict";
  const { $, $$, esc, icon, pill, avatar, field, input, select, toggle, formData, empty, pageHead, locked, toast, drawer, modal, confirmBox, menu, sortable, route, setQuery, fmtD, fmtDT, ago, daysTo, nowISO, toD, STAGE_LABEL, STAGE_KIND, uid } = A;
  const S = () => A.state;
  const STAGES = ["new", "review", "shortlist", "interview", "accepted", "waitlist", "rejected"];
  const hasGen = () => S().apps.some(a => a.gen != null);
  const fullName = a => `${a.f.name || ""} ${a.f.surname || ""}`.trim() || "(no name)";
  const age = a => { if (!a.f.dob) return "—"; const d = toD(a.f.dob); return Math.floor((A.TODAY - d) / 31557600000); };
  const avgOf = r => { const v = Object.values(r.scores); return v.reduce((x, y) => x + y, 0) / v.length; };
  const avgScore = a => a.reviews.length ? a.reviews.reduce((s, r) => s + avgOf(r), 0) / a.reviews.length : null;
  const scoreHTML = s => s == null ? '<span class="muted">—</span>' : `<span class="score ${s >= 4 ? "hi" : ""}"><span class="bar"><i style="width:${s / 5 * 100}%"></i></span>${s.toFixed(1)}</span>`;
  const stagePill = st => pill(STAGE_LABEL[st], STAGE_KIND[st]);
  const reviewers = () => S().users.filter(u => ["Administrator", "SOP Coordinator", "Reviewer"].includes(u.role) && u.status === "Active");

  function setStage(app, st, opts = {}) {
    const from = app.stage; if (from === st) return;
    app.stage = st; app.unread = false;
    app.timeline.push({ at: nowISO(), by: A.me().id, type: "stage", text: `Moved from ${STAGE_LABEL[from]} to ${STAGE_LABEL[st]}` });
    if (!opts.silent) A.log(`Moved application to ${STAGE_LABEL[st]}`, `${fullName(app)} · ${app.ref}`, "sop");
    A.save();
    return from;
  }

  /* ---------- Email composer ---------- */
  function fillTpl(t, a, slot) {
    const c = S().cycle;
    const map = { name: a ? a.f.name : "{name}", ref: a ? a.ref : "{ref}", gen: c.generation, closes: fmtD(c.closes), decisions: fmtD(c.decisions), start: fmtD(c.start), slot: slot || "Tue 21 Oct 2026, 10:00" };
    return t.replace(/\{(\w+)\}/g, (m, k) => map[k] != null ? map[k] : m);
  }
  function composeEmail(apps, tplKey, after) {
    if (!A.can("Applications — decide & email", "F")) { toast("Your role can't email applicants."); return; }
    const tpls = S().templates;
    let cur = tplKey || "interview";
    const one = apps.length === 1 ? apps[0] : null;
    modal({ title: `Email ${one ? esc(fullName(one)) : apps.length + " applicants"}`, wide: true,
      body: `<div class="g g-2" style="gap:12px">${field("Template", A.select("tpl", tpls.map(t => [t.key, t.name]), cur))}${field("Interview slot", input("slot", "Tue 21 Oct 2026, 10:00"), { help: "Used by {slot} in the interview template" })}</div>
        <div style="margin-top:12px">${field("Subject", input("subject", ""))}</div><div style="margin-top:12px">${field("Message", `<textarea class="textarea" name="body" rows="10"></textarea>`, { help: one ? "Placeholders are filled for this applicant." : "Placeholders like {name} are filled per recipient when sent." })}</div>
        <p class="small" style="margin:10px 0 0">From <b>School of Politics &lt;${esc(S().settings.sopEmail)}&gt;</b> · Reply-to the same · ${apps.length} recipient${apps.length > 1 ? "s" : ""}: ${apps.slice(0, 4).map(a => esc(a.f.email)).join(", ")}${apps.length > 4 ? "…" : ""}</p>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-send>${icon("send", "i-sm")} Send ${apps.length > 1 ? apps.length + " emails" : "email"}</button>`,
      onMount(el, o) {
        const load = () => { const t = tpls.find(x => x.key === $("[name=tpl]", el).value); const slot = $("[name=slot]", el).value; $("[name=subject]", el).value = one ? fillTpl(t.subject, one, slot) : fillTpl(t.subject, null, slot); $("[name=body]", el).value = one ? fillTpl(t.body, one, slot) : t.body; };
        load(); $("[name=tpl]", el).onchange = load; $("[name=slot]", el).onchange = load;
        $("[data-send]", el).onclick = () => {
          const t = $("[name=tpl]", el).value, name = tpls.find(x => x.key === t).name;
          apps.forEach(a => a.timeline.push({ at: nowISO(), by: A.me().id, type: "email", text: `Email sent: ${name}` + (t === "interview" ? " · " + $("[name=slot]", el).value : "") }));
          A.log(`Sent “${name}” email`, apps.length === 1 ? fullName(apps[0]) : apps.length + " applicants", "sop"); A.save();
          o.close(); toast(`${apps.length > 1 ? apps.length + " emails" : "Email"} queued for sending`); after && after();
        };
      } });
  }
  A.composeEmail = composeEmail;

  /* Moving to a decision stage suggests the matching email */
  function moveWithEmail(apps, st, after) {
    if (!A.can("Applications — decide & email", "F")) { toast("Your role can't change application stages."); return; }
    const prev = apps.map(a => [a, a.stage]);
    apps.forEach(a => setStage(a, st, { silent: apps.length > 1 }));
    if (apps.length > 1) A.log(`Moved ${apps.length} applications to ${STAGE_LABEL[st]}`, "Generation " + S().cycle.generation, "sop");
    A.refreshNav();
    const tplKey = { interview: "interview", accepted: "accepted", waitlist: "waitlist", rejected: "rejected" }[st];
    after && after();
    toast(`${apps.length > 1 ? apps.length + " applications" : fullName(apps[0])} → ${STAGE_LABEL[st]}`, () => { prev.forEach(([a, s]) => { a.stage = s; a.timeline.pop(); }); A.save(); A.refreshNav(); after && after(); });
    if (tplKey) setTimeout(() => confirmBox({ title: "Send the email now?", text: `Send the <b>${esc(S().templates.find(t => t.key === tplKey).name)}</b> email to ${apps.length > 1 ? apps.length + " applicants" : esc(fullName(apps[0]))}? You can review it first.`, ok: "Review email", onOk() { setTimeout(() => composeEmail(apps, tplKey, after), 280); } }), 350);
  }

  /* ---------- Applications list ---------- */
  route(/^\/applications$/, (v, _, q) => {
    if (!A.can("Applications — read")) { v.innerHTML = locked("applications"); return; }
    const gens = hasGen() ? [...new Set(S().apps.map(a => a.gen))].sort((a, b) => b - a) : [];
    const genSel = q.gen === "all" ? "all" : String(q.gen || S().cycle.generation);
    const apps = S().apps.filter(a => !gens.length || genSel === "all" || String(a.gen) === genSel), view = q.view || "table", isRev = A.role() === "Reviewer";
    const stageKeys = STAGES.concat(apps.some(a => a.stage === "archived") ? ["archived"] : []);
    const counts = Object.fromEntries(stageKeys.map(s => [s, apps.filter(a => a.stage === s).length]));
    const sel = new Set();
    let list = apps.filter(a => {
      if (q.stage && a.stage !== q.stage) return false;
      if (q.sector && a.sector !== q.sector) return false;
      if (q.gender && a.f.gender !== q.gender) return false;
      if (q.rev === "me" && a.assigned !== A.me().id) return false;
      if (q.rev === "none" && a.assigned) return false;
      if (q.tag && !a.tags.includes(q.tag)) return false;
      if (q.star && !a.starred) return false;
      if (q.q) { const t = q.q.toLowerCase(); if (!(fullName(a) + " " + a.ref + " " + a.f.email + " " + a.f.city + " " + a.sector).toLowerCase().includes(t)) return false; }
      return true;
    });
    const sort = q.sort || "-submitted";
    const key = { submitted: a => a.submitted, name: a => fullName(a).toLowerCase(), score: a => avgScore(a) ?? -1, city: a => a.f.city || "", stage: a => STAGES.indexOf(a.stage) }[sort.replace("-", "")];
    list.sort((a, b) => { const x = key(a), y = key(b); return (x > y ? 1 : x < y ? -1 : 0) * (sort[0] === "-" ? -1 : 1); });
    const sectors = [...new Set(apps.map(a => a.sector))].sort();
    const th = (k, l) => `<th><button type="button" data-sort="${k}">${l}${sort.replace("-", "") === k ? icon(sort[0] === "-" ? "chevd" : "chevd", "i-sm") : ""}</button></th>`;

    v.innerHTML = `${pageHead(`Applications <span class="muted" style="font-weight:600;font-size:1rem">· ${genSel === "all" ? "all generations" : "Generation " + genSel}</span>`, `${apps.length} ${genSel === "all" || String(S().cycle.generation) === genSel ? `received${genSel === "all" ? "" : ` · call ${S().cycle.status.toLowerCase()} ${S().cycle.status === "Open" ? "until" : "on"} ${fmtD(S().cycle.closes)}`}` : "received in this call"}.${S().source === "live" ? " <b>Live data from pips-ks.org</b> — DigForm stores no decisions, so only people on published participant lists are marked Accepted." : ""} ${isRev ? "You see applications for scoring only; ID fields are hidden for reviewers." : "Passport and ID fields are encrypted and every reveal is logged."}`,
      `<div class="seg" role="group" aria-label="View"><button type="button" data-view="table" aria-pressed="${view === "table"}">${icon("list", "i-sm")} Table</button><button type="button" data-view="board" aria-pressed="${view === "board"}">${icon("kanban", "i-sm")} Board</button></div>
       ${A.can("Applications — export", "F") ? `<button class="btn btn-secondary" id="export">${icon("download", "i-sm")} Export</button>` : ""}`)}
      <div class="card-a">
        <div class="atabs" role="tablist">${[["", "All", apps.length]].concat(stageKeys.map(s => [s, STAGE_LABEL[s], counts[s]])).map(([k, l, n]) => `<button role="tab" type="button" data-stage="${k}" aria-selected="${(q.stage || "") === k}">${l}<span class="n">${n}</span></button>`).join("")}</div>
        <div class="toolbar">
          <div class="search">${icon("search", "i-sm")}<input class="input" id="q" placeholder="Search name, ref, email, city…" value="${esc(q.q || "")}"></div>
          ${gens.length ? A.select("gen", [["all", "All generations"]].concat(gens.map(g => [String(g), "Generation " + g + " · " + (2002 + g)])), genSel, 'data-f="gen"') : ""}
          ${A.select("sector", [["", "All sectors"]].concat(sectors), q.sector || "", 'data-f="sector"')}
          ${A.select("gender", [["", "Any gender"], "Female", "Male"], q.gender || "", 'data-f="gender"')}
          ${A.select("rev", [["", "Any reviewer"], ["me", "Assigned to me"], ["none", "Unassigned"]], q.rev || "", 'data-f="rev"')}
          <button class="btn btn-ghost btn-sm" type="button" id="star" aria-pressed="${!!q.star}">${icon("star", "i-sm")} ${q.star ? "Starred only" : "Starred"}</button>
          ${apps.some(a => a.tags.includes("Duplicate submission")) && q.tag !== "Duplicate submission" ? `<a class="btn btn-ghost btn-sm" href="#/applications?${genSel ? "gen=" + genSel + "&" : ""}tag=Duplicate%20submission">${icon("copy", "i-sm")} Duplicates · ${apps.filter(a => a.tags.includes("Duplicate submission")).length}</a>` : ""}
          ${q.tag ? `<span class="chip">${esc(q.tag)}<button type="button" id="clear-tag" aria-label="Remove filter">${icon("x", "i-sm")}</button></span>` : ""}
          <span class="muted" style="margin-left:auto;font-size:.75rem">${list.length} shown</span>
        </div>
        <div id="bulk"></div>
        <div id="list-body"></div>
      </div>`;

    const body = $("#list-body", v);
    function drawTable() {
      if (!list.length) { body.innerHTML = `<div class="tbl-empty">${icon("inbox", "i-lg")}No applications match these filters.</div>`; return; }
      body.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="cb"><label class="check"><input type="checkbox" id="all" aria-label="Select all"></label></th><th style="width:28px"></th>${th("name", "Applicant")}<th>Ref</th>${th("city", "Sector · City")}${th("submitted", "Submitted")}${th("score", "Score")}<th>Reviews</th><th>Reviewer</th>${th("stage", "Stage")}</tr></thead>
        <tbody>${list.map(a => `<tr class="is-click ${a.unread ? "is-unread" : ""} ${sel.has(a.id) ? "is-selected" : ""}" data-id="${a.id}">
          <td class="cb"><label class="check"><input type="checkbox" data-sel="${a.id}" ${sel.has(a.id) ? "checked" : ""} aria-label="Select ${esc(fullName(a))}"></label></td>
          <td><button class="icon-btn" style="width:28px;height:28px" data-star="${a.id}" aria-label="Star" title="Star">${a.starred ? `<svg class="i i-sm" viewBox="0 0 24 24" style="fill:var(--gold);stroke:var(--gold-dark)"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>` : icon("star", "i-sm muted")}</button></td>
          <td><div class="person-cell">${avatar(fullName(a), a.unread ? "" : "gray")}<div><span class="t-title">${esc(fullName(a))}${a.unread ? ' <span class="pill pill-gold no-dot" style="margin-left:4px">New</span>' : ""}</span><span class="t-sub">${esc(a.f.email || "")}</span></div></div></td>
          <td class="mono nowrap">${esc(a.ref)}</td>
          <td style="min-width:170px"><span class="t-title" style="font-weight:500">${esc(a.sector)}</span><span class="t-sub">${esc(a.f.city || "—")} · ${age(a)} y${a.tags.length ? " · " + a.tags.map(t => `<span style="color:${t === "Missing document" ? "var(--bad)" : "var(--navy)"}">${esc(t)}</span>`).join(", ") : ""}</span></td>
          <td class="nowrap"><span title="${esc(fmtDT(a.submitted))}">${ago(a.submitted)}</span></td>
          <td>${scoreHTML(avgScore(a))}</td>
          <td class="nowrap"><span class="${a.reviews.length >= 2 ? "" : "muted"}">${a.reviews.length}/2</span></td>
          <td>${a.assigned ? `<span title="${esc(A.userName(a.assigned))}">${avatar(A.userName(a.assigned), "gray")}</span>` : '<span class="muted">—</span>'}</td>
          <td>${stagePill(a.stage)}</td></tr>`).join("")}</tbody></table></div>
        <div class="pager">Showing 1–${list.length} of ${list.length}<span style="margin-left:auto">Rows per page</span>${A.select("pp", ["50", "100", "All"], "50", 'style="min-height:30px;width:auto;padding:2px 30px 2px 8px"')}</div>`;
      $$("tr[data-id]", body).forEach(tr => tr.addEventListener("click", e => { if (e.target.closest("input,button,label")) return; location.hash = "#/applications/" + tr.dataset.id; }));
      $$("[data-sel]", body).forEach(cb => cb.onchange = () => { cb.checked ? sel.add(cb.dataset.sel) : sel.delete(cb.dataset.sel); cb.closest("tr").classList.toggle("is-selected", cb.checked); drawBulk(); });
      $("#all", body).onchange = e => { list.forEach(a => e.target.checked ? sel.add(a.id) : sel.delete(a.id)); drawTable(); drawBulk(); };
      $$("[data-star]", body).forEach(b => b.onclick = () => { const a = apps.find(x => x.id === b.dataset.star); a.starred = !a.starred; A.save(); drawTable(); });
      $$("[data-sort]", body).forEach(b => b.onclick = () => { const k = b.dataset.sort; setQuery({ sort: sort === "-" + k ? k : "-" + k }); });
    }
    function drawBoard() {
      const cols = q.stage ? [q.stage] : stageKeys;
      body.innerHTML = `<div style="padding:14px"><div class="kanban">${cols.map(st => { const items = list.filter(a => a.stage === st); return `<div class="kcol" data-col="${st}"><div class="kcol-h"><span class="sw" style="background:${{ new: "var(--gold)", review: "var(--navy)", shortlist: "#3A4F7A", interview: "var(--ink)", accepted: "var(--ok)", waitlist: "var(--warn)", rejected: "var(--bad)", archived: "var(--hairline-strong)" }[st]}"></span>${STAGE_LABEL[st]}<span class="n">${items.length}</span></div>
        ${items.length ? items.map(a => `<div class="kcard" draggable="true" data-id="${a.id}"><b>${esc(fullName(a))}</b><div class="meta">${esc(a.sector)} · ${esc(a.f.city || "—")}</div><div class="foot">${scoreHTML(avgScore(a))}<span class="muted" style="margin-left:auto;font-size:.6875rem">${a.reviews.length}/2</span>${a.assigned ? avatar(A.userName(a.assigned), "gray") : ""}</div></div>`).join("") : `<div class="kcol-empty">Drop here</div>`}</div>`; }).join("")}</div>
        <p class="small" style="margin:10px 2px 0">Drag a card to change its stage. Decision stages offer to send the matching email.</p></div>`;
      let drag = null;
      $$(".kcard", body).forEach(c => {
        c.addEventListener("dragstart", e => { drag = c.dataset.id; c.classList.add("is-drag"); e.dataTransfer.setData("text/plain", drag); });
        c.addEventListener("dragend", () => c.classList.remove("is-drag"));
        c.addEventListener("click", () => location.hash = "#/applications/" + c.dataset.id);
      });
      $$(".kcol", body).forEach(col => {
        col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("is-over"); });
        col.addEventListener("dragleave", () => col.classList.remove("is-over"));
        col.addEventListener("drop", e => { e.preventDefault(); col.classList.remove("is-over"); const a = apps.find(x => x.id === drag); if (a && a.stage !== col.dataset.col) moveWithEmail([a], col.dataset.col, () => A.render()); });
      });
    }
    function drawBulk() {
      const b = $("#bulk", v);
      if (!sel.size) { b.innerHTML = ""; return; }
      const canDecide = A.can("Applications — decide & email", "F");
      b.innerHTML = `<div class="bulkbar"><b>${sel.size}</b> selected
        ${canDecide ? `<button class="btn btn-sm" data-b="move">${icon("chev", "i-sm")} Move to…</button><button class="btn btn-sm" data-b="assign">${icon("user", "i-sm")} Assign reviewer</button><button class="btn btn-sm" data-b="email">${icon("mail", "i-sm")} Email</button><button class="btn btn-sm" data-b="tag">${icon("tag", "i-sm")} Tag</button>` : ""}
        <button class="btn btn-sm" data-b="clear" style="margin-left:auto">Clear</button></div>`;
      const chosen = () => apps.filter(a => sel.has(a.id));
      const on = (k, f) => { const x = $(`[data-b=${k}]`, b); if (x) x.onclick = e => f(e.currentTarget); };
      on("clear", () => { sel.clear(); drawTable(); drawBulk(); });
      on("move", el => menu(el, STAGES.map(s => `<button type="button" data-s="${s}">${stagePill(s)}</button>`).join(""), m => $$("[data-s]", m).forEach(x => x.onclick = () => { moveWithEmail(chosen(), x.dataset.s, () => A.render()); })));
      on("assign", el => menu(el, reviewers().map(u => `<button type="button" data-u="${u.id}">${avatar(u.name, "gray")} ${esc(u.name)}</button>`).join(""), m => $$("[data-u]", m).forEach(x => x.onclick = () => { chosen().forEach(a => { a.assigned = x.dataset.u; a.timeline.push({ at: nowISO(), by: A.me().id, type: "assign", text: "Assigned to " + A.userName(x.dataset.u) }); }); A.log("Assigned reviewer", `${A.userName(x.dataset.u)} · ${sel.size} applications`, "sop"); A.save(); toast(`Assigned ${sel.size} to ${A.userName(x.dataset.u)}`); A.render(); })));
      on("email", () => composeEmail(chosen(), "interview"));
      on("tag", el => menu(el, ["Diversity priority", "Missing document", "Strong writer", "Interview: online"].map(t => `<button type="button" data-t="${esc(t)}">${icon("tag", "i-sm")} ${esc(t)}</button>`).join(""), m => $$("[data-t]", m).forEach(x => x.onclick = () => { chosen().forEach(a => { if (!a.tags.includes(x.dataset.t)) a.tags.push(x.dataset.t); }); A.save(); toast("Tag added"); A.render(); })));
    }
    view === "board" ? drawBoard() : drawTable();

    let qt; $("#q", v).oninput = e => { clearTimeout(qt); qt = setTimeout(() => { setQuery({ q: e.target.value }); const i = $("#q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    $$("[data-f]", v).forEach(s => s.onchange = () => setQuery({ [s.dataset.f]: s.value }));
    $$("[data-stage]", v).forEach(b => b.onclick = () => setQuery({ stage: b.dataset.stage }));
    $$("[data-view]", v).forEach(b => b.onclick = () => setQuery({ view: b.dataset.view === "table" ? "" : b.dataset.view }));
    $("#star", v).onclick = () => setQuery({ star: q.star ? "" : "1" });
    const ct = $("#clear-tag", v); if (ct) ct.onclick = () => setQuery({ tag: "" });
    const ex = $("#export", v); if (ex) ex.onclick = () => exportDialog(list);
  });

  function exportDialog(list) {
    modal({ title: "Export applications",
      body: `<p style="margin-top:0">${list.length} applications in the current view.</p>
        ${field("Format", A.select("fmt", ["CSV (Excel)", "PDF dossier (one file per applicant)", "ZIP of uploaded documents"], "CSV (Excel)"))}
        <div style="margin-top:14px" class="stack-2">${toggle("scores", true, "Include review scores")}${toggle("answers", false, "Include motivational letter answers")}${toggle("pii", false, "Include passport & ID fields", "Requires a reason. Logged in the audit trail.")}</div>
        <div id="reason" hidden style="margin-top:12px">${field("Reason for exporting ID fields", input("why", "", 'placeholder="e.g. Visa invitation letters for Strasbourg"'), { req: true })}</div>
        <div class="callout warn" style="margin-top:14px">${icon("lock", "i-sm")}<span>Exports contain personal data. Store them only on PIPS devices and delete after use (retention policy: ${S().settings.retention} months).</span></div>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-go>${icon("download", "i-sm")} Download</button>`,
      onMount(el, o) {
        $("[name=pii]", el).onchange = e => $("#reason", el).hidden = !e.target.checked;
        $("[data-go]", el).onclick = () => {
          const d = formData(el);
          if (d.pii && !d.why.trim()) { $("#reason .field", el).classList.add("is-error"); $("[name=why]", el).focus(); return; }
          if (d.fmt.startsWith("CSV")) {
            const cols = ["ref", "name", "surname", "email", "phone", "city", "gender", "sector", "stage", "submitted"].concat(d.scores ? ["avg_score", "reviews"] : []).concat(d.answers ? ["q1", "q2", "q3", "q4"] : []).concat(d.pii ? ["dob", "nationality", "passport", "passport_expiry"] : []);
            const rows = list.map(a => { const r = { ref: a.ref, name: a.f.name, surname: a.f.surname, email: a.f.email, phone: a.f.phone, city: a.f.city, gender: a.f.gender, sector: a.sector, stage: STAGE_LABEL[a.stage], submitted: a.submitted, avg_score: avgScore(a)?.toFixed(2) || "", reviews: a.reviews.length, q1: a.answers[0], q2: a.answers[1], q3: a.answers[2], q4: a.answers[3], dob: a.f.dob, nationality: a.f.nationality, passport: a.f.passport, passport_expiry: a.f.passport_expiry }; return cols.map(c => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","); });
            const blob = new Blob(["﻿" + cols.join(",") + "\n" + rows.join("\n")], { type: "text/csv" });
            const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = `pips-sop-gen${S().cycle.generation}-applications.csv`; link.click();
          }
          A.log(`Exported applications (${d.fmt.split(" ")[0]}${d.pii ? ", WITH ID fields" : ", without ID fields"})`, `Generation ${S().cycle.generation} · ${list.length} rows${d.pii ? " · reason: " + d.why : ""}`, "pii");
          o.close(); toast(d.fmt.startsWith("CSV") ? "CSV downloaded" : "Export prepared (prototype: no file generated)");
        };
      } });
  }

  /* ---------- Application detail ---------- */
  route(/^\/applications\/([\w-]+)$/, (v, [id], q) => {
    if (!A.can("Applications — read")) { v.innerHTML = locked("applications"); return; }
    const apps = S().apps, a = apps.find(x => x.id === id);
    if (!a) { v.innerHTML = `<div class="card-a">${empty("Application not found", "It may have been deleted under the retention policy.", '<a class="btn btn-secondary" href="#/applications">Back to applications</a>')}</div>`; return; }
    if (a.unread) { a.unread = false; A.save(); A.refreshNav(); }
    const idx = apps.indexOf(a), prev = apps[idx - 1], next = apps[idx + 1];
    const canPII = A.can("Applications — passport & ID", "F"), canDecide = A.can("Applications — decide & email", "F");
    const tab = q.tab || "profile";
    const mine = a.reviews.find(r => r.by === A.me().id);
    const rubric = S().cycle.rubric;
    const revealed = A._revealed && A._revealed[a.id];
    const mask = (val) => revealed ? `<code>${esc(val || "—")}</code>` : `<span class="masked"><code>${val ? "•••• " + esc(String(val).slice(-3)) : "—"}</code>${canPII ? `<button class="reveal-btn" type="button" data-reveal>${icon("eye", "i-sm")} Reveal</button>` : '<span class="small">Hidden for your role</span>'}</span>`;

    const tabs = [["profile", "Profile"], ["background", "Education & experience"], ["motivation", "Motivation letter"], ["documents", `Documents <span class="n">${a.documents.length}</span>`], ["activity", `Activity <span class="n">${a.timeline.length}</span>`]];
    const langRows = Object.entries(a.languages).filter(([, l]) => l).map(([k, l]) => `<dt>${esc(k)}</dt><dd>${esc(l)}</dd>`).join("");
    const panels = {
      profile: `<dl class="kv">
          <dt>Full name</dt><dd>${esc(fullName(a))}</dd><dt>Email</dt><dd><a href="mailto:${esc(a.f.email)}">${esc(a.f.email)}</a></dd><dt>Phone</dt><dd>${esc(a.f.phone || "—")}</dd>
          <dt>Date of birth</dt><dd>${canPII ? fmtD(a.f.dob) + ` <span class="muted">(${age(a)})</span>` : age(a) + " years"}</dd><dt>Place of birth</dt><dd>${esc(a.f.pob || "—")}</dd><dt>Gender</dt><dd>${esc(a.f.gender || "—")}</dd><dt>Nationality</dt><dd>${canPII ? esc(a.f.nationality || "—") : '<span class="small">Hidden for your role</span>'}</dd>
          <dt>Address</dt><dd>${canPII ? esc([a.f.address, a.f.city, a.f.state].filter(Boolean).join(", ")) : esc(a.f.city || "—")}</dd>
          <dt>Heard about the programme</dt><dd>${esc(a.f.heard || "—")}</dd></dl>
        <h3 style="margin:22px 0 8px;display:flex;align-items:center;gap:8px">${icon("lock", "i-sm")} Passport <span class="small" style="font-weight:400">· encrypted at rest · needed for the Strasbourg visit</span></h3>
        <dl class="kv"><dt>Passport number</dt><dd>${mask(a.f.passport)}</dd><dt>Issuing authority</dt><dd>${revealed ? esc(a.f.passport_authority || "—") : mask(a.f.passport_authority)}</dd><dt>Issue date</dt><dd>${revealed ? fmtD(a.f.passport_issue) : mask(a.f.passport_issue)}</dd><dt>Expiry date</dt><dd>${revealed ? fmtD(a.f.passport_expiry) + (a.f.passport_expiry && daysTo(a.f.passport_expiry) < 365 ? ' <span class="pill pill-warn">Expires within a year</span>' : "") : mask(a.f.passport_expiry)}</dd></dl>
        <h3 style="margin:22px 0 8px">Languages</h3><dl class="kv">${langRows || '<dt>—</dt><dd class="muted">Not provided</dd>'}</dl>`,
      background: `<h3 style="margin:0 0 4px">Education</h3>${a.education.length ? a.education.map(e => `<div class="entry"><b>${esc(e.level)} · ${esc(e.field || "")}</b>${esc(e.institution || "")}<div class="muted">${esc(e.title || "")} · ${esc(e.start || "")} – ${esc(e.end || "")}</div></div>`).join("") : '<p class="muted">Not provided</p>'}
        <h3 style="margin:22px 0 4px">Work experience</h3>${a.work.length ? a.work.map(w => `<div class="entry"><b>${esc(w.position || "")}</b>${esc(w.org || "")}<div class="muted">${esc(w.period || "")}${w.years ? " · " + esc(w.years) + " years" : ""}</div></div>`).join("") : '<p class="muted">Not provided</p>'}
        <h3 style="margin:22px 0 4px">Political & civic activities</h3>${a.activities.length ? a.activities.map(w => `<div class="entry"><b>${esc(w.org || "")}</b>${esc(w.role || "")}<div class="muted">${esc(w.period || "")}</div></div>`).join("") : '<p class="muted">None listed</p>'}`,
      motivation: S().cycle.questions.map((qq, i) => { const t = a.answers[i] || ""; const words = (t.match(/\S+/g) || []).length; return `<div class="answer"><h4>${i + 1}. ${esc(qq.q)}</h4>${t ? `<p>${esc(t)}</p><div class="wc">${words} words · ${t.length} / ${qq.limit} characters</div>` : '<p class="muted">No answer</p>'}</div>`; }).join(""),
      documents: a.documents.map((d, i) => `<div class="doc-tile"><span class="ext">${esc((d.name.split(".").pop() || "PDF").toUpperCase())}</span><div><b>${esc(d.kind)}</b><small>${esc(d.name)} · ${esc(d.size)}${d.missing ? ` · <span style="color:var(--bad);font-weight:600">${d.name === "Not uploaded" ? "Not uploaded" : "Unreadable / needs re-upload"}</span>` : ""}</small></div><div class="actions"><button class="btn btn-ghost btn-sm" data-doc="${i}">${icon("eye", "i-sm")} Preview</button><button class="btn btn-ghost btn-sm" data-dl="${i}" aria-label="Download">${icon("download", "i-sm")}</button></div></div>`).join("") + (a.documents.length ? "" : '<p class="muted">No documents uploaded.</p>') + `<p class="small" style="margin-top:14px">Files are virus-scanned on upload and served through expiring links. Downloads are logged.</p>`,
      activity: `<ul class="feed">${a.timeline.slice().reverse().map(t => `<li><span class="fi ${t.type === "note" ? "gold" : t.type === "email" ? "ink" : ""}">${icon({ submitted: "file", stage: "chev", email: "mail", note: "edit", assign: "user", score: "star", pii: "lock" }[t.type] || "dot")}</span><div><p>${t.type === "note" ? `<b>${esc(A.userName(t.by))}</b> added a note` : esc(t.text)}${t.type !== "note" && t.by ? ` <span class="muted">· ${esc(A.userName(t.by))}</span>` : ""}</p>${t.type === "note" ? `<div class="note">${esc(t.text)}</div>` : ""}<small>${fmtDT(t.at)}</small></div></li>`).join("")}</ul>
        <div class="composer"><textarea class="textarea" id="note" placeholder="Add an internal note — visible to the selection team only. Use @ to mention."></textarea><button class="btn btn-ink" id="add-note">Add note</button></div>`
    };

    v.innerHTML = `${pageHead("", "", "", [["Applications", "#/applications"], a.ref])}
      <div class="card-a" style="margin-top:-12px">
        <div class="app-hero">${avatar(fullName(a), "xl")}
          <div class="who"><h1>${esc(fullName(a))} ${a.starred ? `<span title="Starred" style="color:var(--gold-dark)">★</span>` : ""}</h1>
            <div class="meta"><span class="mono">${esc(a.ref)}</span><span>${icon("pin", "i-sm")} ${esc(a.f.city || "—")}</span><span>${icon("user", "i-sm")} ${age(a)} y · ${esc(a.f.gender || "")}</span><span>${icon("brief", "i-sm")} ${esc(a.sector)}</span><span>${icon("clock", "i-sm")} Submitted ${fmtDT(a.submitted)}</span></div>
            <div class="row row-wrap" style="margin-top:8px">${stagePill(a.stage)}${a.tags.map(t => pill(t, t === "Missing document" ? "bad" : "info", true)).join("")}</div></div>
          <div class="actions">
            <button class="icon-btn" ${prev ? `onclick="location.hash='#/applications/${prev.id}'"` : "disabled"} aria-label="Previous applicant" title="Previous (K)">${icon("chevl")}</button>
            <button class="icon-btn" ${next ? `onclick="location.hash='#/applications/${next.id}'"` : "disabled"} aria-label="Next applicant" title="Next (J)">${icon("chev")}</button>
            <button class="btn btn-secondary btn-sm" id="star">${icon("star", "i-sm")} ${a.starred ? "Unstar" : "Star"}</button>
            ${canDecide ? `<button class="btn btn-secondary btn-sm" id="email">${icon("mail", "i-sm")} Email</button><button class="btn btn-primary btn-sm" id="move">Move to ${icon("chevd", "i-sm")}</button>` : ""}
            <button class="icon-btn" id="more" aria-label="More actions">${icon("more")}</button>
          </div></div>
        <div class="stage-track" role="group" aria-label="Stage">${["new", "review", "shortlist", "interview", "accepted"].map((s, i, arr) => { const ci = arr.indexOf(a.stage); const end = ["waitlist", "rejected"].includes(a.stage); const cls = a.stage === s ? "cur" : (ci > i || (end && i <= 2)) ? "done" : ""; return `<button type="button" class="${cls}" data-st="${s}" ${canDecide ? "" : "disabled"}>${STAGE_LABEL[s]}</button>`; }).join("")}${["waitlist", "rejected"].includes(a.stage) ? `<button type="button" class="${a.stage === "rejected" ? "end-bad" : "cur"}">${STAGE_LABEL[a.stage]}</button>` : ""}</div>
      </div>
      <div class="g g-main-l" style="margin-top:16px">
        <div class="card-a"><div class="atabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${tab === k}">${l}</button>`).join("")}</div><div class="card-b">${panels[tab]}</div></div>
        <div class="sticky-col">
          <div class="card-a"><div class="card-h"><h2>${mine ? "Your score" : "Score this application"}</h2><span class="sub">1 = weak · 5 = excellent</span></div><div class="card-b" id="rubric">
            ${rubric.map(r => `<div class="rubric-row"><div><b>${esc(r.name)}</b><small>${esc(r.hint)}</small></div><div class="stars" data-k="${r.key}" role="radiogroup" aria-label="${esc(r.name)}">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${mine && mine.scores[r.key] >= n ? "on" : ""}" data-n="${n}" role="radio" aria-checked="${mine && mine.scores[r.key] === n}">${n}</button>`).join("")}</div></div>`).join("")}
            <div class="total-score"><b id="my-total">${mine ? avgOf(mine).toFixed(1) : "–"}</b><span class="muted">your average</span><button class="btn btn-ink btn-sm" style="margin-left:auto" id="save-score">${mine ? "Update" : "Save"} score</button></div>
          </div></div>
          <div class="card-a"><div class="card-h"><h2>Reviews</h2><span class="sub">${a.reviews.length} of 2 required</span><div class="actions">${scoreHTML(avgScore(a))}</div></div><div class="card-b">
            ${a.reviews.length ? `<div class="reviewers">${a.reviews.map(r => `<div class="reviewer">${avatar(A.userName(r.by), "gray")}<div><b>${esc(A.userName(r.by))}</b><div class="small">${ago(r.at)}</div></div>${scoreHTML(avgOf(r))}</div>`).join("")}</div>` : '<p class="muted" style="margin:0">No reviews yet.</p>'}
            ${A.role() !== "Reviewer" ? `<div style="margin-top:14px">${field("Assigned reviewer", A.select("assigned", [["", "Unassigned"]].concat(reviewers().map(u => [u.id, u.name])), a.assigned || "", canDecide ? "" : "disabled"))}</div>` : ""}
          </div></div>
          ${canDecide && a.timeline.filter(t => t.type === "note").length ? `<div class="card-a"><div class="card-h"><h2>Latest note</h2></div><div class="card-b"><div class="feed"><div class="note" style="margin:0">${esc(a.timeline.filter(t => t.type === "note").pop().text)}</div></div></div></div>` : ""}
        </div>
      </div>`;

    $$("[data-tab]", v).forEach(b => b.onclick = () => setQuery({ tab: b.dataset.tab === "profile" ? "" : b.dataset.tab }));
    $("#star", v).onclick = () => { a.starred = !a.starred; A.save(); A.render(); };
    const em = $("#email", v); if (em) em.onclick = () => composeEmail([a], a.stage === "shortlist" ? "interview" : "received", () => A.render());
    const mv = $("#move", v); if (mv) mv.onclick = e => menu(e.currentTarget, STAGES.filter(s => s !== a.stage).map(s => `<button type="button" data-s="${s}">${stagePill(s)}</button>`).join(""), m => $$("[data-s]", m).forEach(x => x.onclick = () => moveWithEmail([a], x.dataset.s, () => A.render())));
    $$("[data-st]", v).forEach(b => b.onclick = () => { if (b.dataset.st !== a.stage && canDecide) moveWithEmail([a], b.dataset.st, () => A.render()); });
    $("#more", v).onclick = e => menu(e.currentTarget, `<button type="button" data-m="print">${icon("download", "i-sm")} Download as PDF dossier</button><button type="button" data-m="tag">${icon("tag", "i-sm")} Add tag</button><button type="button" data-m="public">${icon("external", "i-sm")} Open public form</button>${A.can("Users & roles", "F") ? `<hr><button type="button" class="danger" data-m="erase">${icon("trash", "i-sm")} Erase personal data (GDPR request)</button>` : ""}`, m => {
      $$("[data-m]", m).forEach(x => x.onclick = () => {
        const k = x.dataset.m;
        if (k === "print") { A.log("Downloaded PDF dossier", `${fullName(a)} · ${a.ref}`, "pii"); toast("Dossier prepared (prototype)"); }
        if (k === "public") window.open("../apply.html", "_blank");
        if (k === "tag") { const t = prompt("Tag name"); if (t) { a.tags.push(t); A.save(); A.render(); } }
        if (k === "erase") confirmBox({ title: "Erase this applicant's personal data?", text: `This removes all personal data, answers and documents for <b>${esc(fullName(a))}</b>, keeping only an anonymous record for statistics. This can't be undone.`, ok: "Erase permanently", danger: true, extra: `<div style="margin-top:14px">${field(`Type <b>${esc(a.ref)}</b> to confirm`, input("confirm", ""))}</div>`, onOk(el) { if ($("[name=confirm]", el).value.trim() !== a.ref) { $("[name=confirm]", el).closest(".field").classList.add("is-error"); return false; } S().apps.splice(S().apps.indexOf(a), 1); A.log("Erased applicant personal data (GDPR)", a.ref, "pii"); A.save(); A.refreshNav(); location.hash = "#/applications"; toast("Personal data erased"); } });
      });
    });
    const rv = $("[data-reveal]", v);
    if (rv) rv.onclick = () => modal({ title: "Reveal passport details", body: `<p style="margin-top:0">Passport data is encrypted. Revealing it is recorded in the audit log with your name and reason.</p>${field("Reason", A.select("why", ["Visa invitation letter for Strasbourg", "Travel booking (World Forum for Democracy)", "Identity check at interview", "Other"], ""))}`, foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>${icon("eye", "i-sm")} Reveal for this session</button>`,
      onMount(el, o) { $("[data-ok]", el).onclick = () => { A._revealed = A._revealed || {}; A._revealed[a.id] = true; a.timeline.push({ at: nowISO(), by: A.me().id, type: "pii", text: "Viewed passport details · " + $("[name=why]", el).value }); A.log("Viewed passport details", `${a.ref} · reason: ${$("[name=why]", el).value}`, "pii"); o.close(); A.render(); }; } });
    // scoring
    const draft = mine ? Object.assign({}, mine.scores) : {};
    $$("#rubric .stars", v).forEach(g => $$("button", g).forEach(b => b.onclick = () => {
      draft[g.dataset.k] = +b.dataset.n;
      $$("button", g).forEach(x => { x.classList.toggle("on", +x.dataset.n <= +b.dataset.n); x.setAttribute("aria-checked", x === b); });
      const vals = Object.values(draft); $("#my-total", v).textContent = vals.length ? (vals.reduce((s, x) => s + x, 0) / vals.length).toFixed(1) : "–";
    }));
    $("#save-score", v).onclick = () => {
      if (rubric.some(r => !draft[r.key])) { toast("Score all " + rubric.length + " criteria first"); return; }
      if (mine) { mine.scores = draft; mine.at = nowISO(); } else a.reviews.push({ by: A.me().id, at: nowISO(), scores: draft });
      a.timeline.push({ at: nowISO(), by: A.me().id, type: "score", text: `Scored ${avgOf({ scores: draft }).toFixed(1)} / 5` });
      if (a.stage === "new") setStage(a, "review", { silent: true });
      A.log("Scored application", `${a.ref} · ${avgOf({ scores: draft }).toFixed(1)}`, "sop"); A.save(); A.refreshNav(); toast("Score saved"); A.render();
    };
    const as = $("[name=assigned]", v); if (as) as.onchange = () => { a.assigned = as.value || null; a.timeline.push({ at: nowISO(), by: A.me().id, type: "assign", text: as.value ? "Assigned to " + A.userName(as.value) : "Unassigned" }); A.save(); toast(as.value ? "Assigned to " + A.userName(as.value) : "Unassigned"); };
    const an = $("#add-note", v); if (an) an.onclick = () => { const t = $("#note", v).value.trim(); if (!t) return $("#note", v).focus(); a.timeline.push({ at: nowISO(), by: A.me().id, type: "note", text: t }); A.save(); A.render(); toast("Note added"); };
    $$("[data-doc]", v).forEach(b => b.onclick = () => { const d = a.documents[+b.dataset.doc]; A.log("Viewed document", `${a.ref} · ${d.kind}`, "pii"); modal({ title: esc(d.kind) + ` <span class="muted" style="font-weight:500">· ${esc(d.name)}</span>`, wide: true, body: `<div style="background:var(--paper-2);border-radius:10px;padding:24px;display:grid;place-items:center"><div style="background:#fff;width:100%;max-width:460px;aspect-ratio:1/1.414;box-shadow:var(--shadow-card);padding:36px;font-size:.75rem;color:var(--slate)"><b style="font-family:var(--font-display);font-size:1.125rem;color:var(--ink)">${esc(d.kind === "CV" ? fullName(a) : d.kind)}</b><p style="margin-top:8px">${esc(a.f.email)} · ${esc(a.f.phone || "")}</p>${Array.from({ length: 9 }, (_, i) => `<div style="height:8px;background:var(--paper-2);border-radius:4px;margin:12px 0;width:${90 - (i * 17) % 40}%"></div>`).join("")}<p class="small" style="margin-top:24px">Prototype preview — the real build renders the uploaded file with the shared PDF viewer.</p></div></div>`, foot: `<button class="btn btn-secondary" data-close>Close</button><button class="btn btn-primary" data-close>${icon("download", "i-sm")} Download</button>` }); });
    $$("[data-dl]", v).forEach(b => b.onclick = () => { A.log("Downloaded document", `${a.ref} · ${a.documents[+b.dataset.dl].kind}`, "pii"); toast("Download started (prototype)"); });
    // keyboard j/k
    v.tabIndex = -1;
    const kh = e => { if (!document.body.contains(v) || e.target.closest("input,textarea,select,[contenteditable]")) return; if (e.key === "j" && next) location.hash = "#/applications/" + next.id; if (e.key === "k" && prev) location.hash = "#/applications/" + prev.id; };
    document.onkeyup = kh;
  });

  /* ---------- Cycles & form builder ---------- */
  route(/^\/cycles$/, (v, _, q) => {
    if (!A.can("Cycles & form builder")) { v.innerHTML = locked("application cycles"); return; }
    const c = S().cycle, edit = A.can("Cycles & form builder", "F"), tab = q.tab || "call";
    const tabs = [["call", "Call & dates"], ["questions", "Motivation questions"], ["fields", "Documents & options"], ["rubric", "Review rubric"], ["emails", "Email templates"], ["privacy", "Privacy & retention"]];
    const panel = {
      call: `<div class="g g-2">
          ${field("Generation", input("generation", c.generation, 'type="number" min="1"'))}${field("Programme year", input("year", c.year, 'type="number"'))}
          ${field("Status", A.select("status", ["Draft", "Open", "Closed"], c.status), { help: "Open shows the Apply form on the public site; Closed shows “Applications open soon”." })}${field("Seats", input("seats", c.seats, 'type="number" min="1"'))}
          ${field("Applications open", input("opens", c.opens, 'type="date"'))}${field("Applications close", input("closes", c.closes, 'type="date"'), { help: "The form stops accepting submissions at 23:59 Pristina time." })}
          ${field("Decisions communicated by", input("decisions", c.decisions, 'type="date"'))}${field("Programme starts", input("start", c.start, 'type="date"'))}
          ${field("Target number of applications", input("target", c.target, 'type="number"'), { help: "Only used for the dashboard progress bar." })}
        </div>`,
      questions: `<p class="muted" style="margin-top:0">Shown on step 6 of the public form. Albanian text is the original; English and Serbian are translations.</p>
        <div class="rep" id="qlist">${c.questions.map((qq, i) => `<div class="rep-item" data-id="${i}" style="align-items:start"><span class="handle" style="margin-top:10px">${icon("drag", "i-sm")}</span><div class="stack-2">
            ${field(`Question ${i + 1} · English`, `<textarea class="textarea" style="min-height:64px" data-qk="q" data-i="${i}">${esc(qq.q)}</textarea>`)}
            ${field("Albanian (SQ)", `<textarea class="textarea" style="min-height:56px" data-qk="sq" data-i="${i}">${esc(qq.sq || "")}</textarea>`)}
            <div class="row row-wrap" style="gap:16px">${field("Character limit", `<input class="input" type="number" style="width:120px" data-qk="limit" data-i="${i}" value="${qq.limit}">`)}<label class="toggle" style="margin-top:18px"><input type="checkbox" data-qk="required" data-i="${i}" ${qq.required ? "checked" : ""}><span>Required</span></label></div></div>
            <button class="icon-btn" type="button" data-delq="${i}" aria-label="Remove question">${icon("trash", "i-sm")}</button></div>`).join("")}
          <button class="rep-add" type="button" id="addq">${icon("plus", "i-sm")} Add question</button></div>
        <label class="toggle" style="margin-top:16px"><input type="checkbox" name="softLimit" ${c.softLimit ? "checked" : ""}><span>Soft limit <small>Show the counter but let applicants go over (spec recommendation — “don't cut people off mid-thought”).</small></span></label>`,
      fields: `<div class="g g-2"><div><h3 style="margin-bottom:8px">Required documents</h3><div class="rep" id="doclist">${c.documents.map((d, i) => `<div class="rep-item" data-id="${i}"><span class="handle">${icon("drag", "i-sm")}</span><input class="input" data-dk="name" data-i="${i}" value="${esc(d.name)}"><label class="toggle"><input type="checkbox" data-dk="required" data-i="${i}" ${d.required ? "checked" : ""}><span>Req.</span></label></div>`).join("")}<button class="rep-add" type="button" id="adddoc">${icon("plus", "i-sm")} Add document</button></div></div>
        <div><h3 style="margin-bottom:8px">“How did you hear about the programme?”</h3><div class="rep" id="heardlist">${c.heard.map((h, i) => `<div class="rep-item" data-id="${i}"><span class="handle">${icon("drag", "i-sm")}</span><input class="input" data-hk="${i}" value="${esc(h)}"><button class="icon-btn" type="button" data-delh="${i}" aria-label="Remove">${icon("x", "i-sm")}</button></div>`).join("")}<button class="rep-add" type="button" id="addh">${icon("plus", "i-sm")} Add option</button></div>
          <h3 style="margin:20px 0 8px">Languages asked</h3><div class="chips">${c.languages.map(l => `<span class="chip">${esc(l)}</span>`).join("")}<span class="chip" style="border-style:dashed">+ “Add other language” always shown</span></div></div></div>`,
      rubric: `<p class="muted" style="margin-top:0">Reviewers score each criterion 1–5. The average across reviewers sorts the list. Two reviews are required before shortlisting.</p><div class="rep" id="rublist">${c.rubric.map((r, i) => `<div class="rep-item" data-id="${i}"><span class="handle">${icon("drag", "i-sm")}</span><div class="g g-2" style="gap:8px"><input class="input" data-rk="name" data-i="${i}" value="${esc(r.name)}"><input class="input" data-rk="hint" data-i="${i}" value="${esc(r.hint)}"></div><button class="icon-btn" type="button" data-delr="${i}" aria-label="Remove">${icon("x", "i-sm")}</button></div>`).join("")}<button class="rep-add" type="button" id="addr">${icon("plus", "i-sm")} Add criterion</button></div>`,
      emails: `<div class="g" style="grid-template-columns:220px minmax(0,1fr)"><div class="seg" style="flex-direction:column;align-items:stretch" id="tpl-pick">${S().templates.map((t, i) => `<button type="button" data-t="${i}" aria-pressed="${i === (+q.t || 0)}" style="justify-content:flex-start">${esc(t.name)}${t.auto ? ' <span class="pill pill-ok no-dot" style="margin-left:auto">Auto</span>' : ""}</button>`).join("")}</div>
        <div>${(() => { const t = S().templates[+q.t || 0]; const nt = S().cycle.notifyTeam || (S().cycle.notifyTeam = { on: true, to: S().settings.email }); return `<div class="callout gold" style="margin-bottom:14px;flex-wrap:wrap">${icon("bell", "i-sm")}<span style="flex:1;min-width:200px"><b>Team notification</b> — email a summary of every new application to the team (the current site sends one to info@pips-ks.org).</span><label class="toggle"><input type="checkbox" id="nt-on" ${nt.on ? "checked" : ""}><span>On</span></label><input class="input" id="nt-to" value="${esc(nt.to)}" style="max-width:260px;min-height:34px" aria-label="Notification recipients"></div>
          ${field("Subject", `<input class="input" data-tk="subject" value="${esc(t.subject)}">`)}<div style="margin-top:12px">${field("Body", `<textarea class="textarea" data-tk="body" rows="12">${esc(t.body)}</textarea>`, { help: "Placeholders: {name} {ref} {gen} {closes} {decisions} {start} {slot}" })}</div>
          ${t.key === "received" ? `<div style="margin-top:12px">${toggle("tplauto", t.auto, "Send automatically when an application is submitted")}</div>` : ""}
          <h3 style="margin:18px 0 8px">Preview</h3><div class="email-preview"><header><b>${esc(fillTpl(t.subject, S().apps[0]))}</b><br>To: ${esc(S().apps[0].f.email)} · From: ${esc(S().settings.sopEmail)}</header><div class="body">${esc(fillTpl(t.body, S().apps[0]))}</div></div>`; })()}</div></div>`,
      privacy: `<div class="setting-row"><div class="txt"><b>Keep applicant data for</b><small>Rejected and waitlisted applications are erased automatically after this period. Accepted applicants move to the generation record.</small></div><div class="ctl">${A.select("retention", [["12", "12 months"], ["24", "24 months"], ["36", "36 months"]], String(S().settings.retention))}</div></div>
        <div class="setting-row"><div class="txt"><b>Encrypted fields</b><small>Stored encrypted at rest; masked in the admin until revealed with a reason.</small></div><div class="ctl"><div class="chips">${["Passport number", "Issuing authority", "Passport dates", "Date of birth", "Nationality", "Home address"].map(x => `<span class="chip" aria-pressed="true">${x}</span>`).join("")}</div></div></div>
        <div class="setting-row"><div class="txt"><b>Data-handling notice</b><small>Shown directly above the Submit button on the public form (required by the spec).</small></div></div>
        <textarea class="textarea" name="notice" rows="4">PIPS collects these details only to select participants for the School of Politics and to arrange travel for the Strasbourg study visit. Passport data is encrypted and seen only by the programme coordinator. We keep applications for ${S().settings.retention} months, then delete them. You can ask us to delete your data at any time: ${S().settings.sopEmail}.</textarea>`
    };
    v.innerHTML = `${pageHead("Cycles & application form", "One cycle per generation. The public Apply page and its 8-step form are generated from these settings.", `<a class="btn btn-secondary" href="../apply.html" target="_blank" rel="noopener">${icon("eye", "i-sm")} Preview form</a>${edit ? `<button class="btn btn-secondary" id="dup">${icon("copy", "i-sm")} Set up Generation ${c.generation + 1}</button>` : ""}`)}
      <div class="g g-main">
        <div class="card-a"><div class="card-h"><h2>Generation ${c.generation} · ${c.year}</h2>${A.statusPill(c.status)}<div class="actions">${edit ? `<button class="btn btn-sm ${c.status === "Open" ? "btn-danger" : "btn-primary"}" id="toggle-call">${c.status === "Open" ? "Close call now" : "Open call"}</button>` : ""}</div></div>
          <div class="atabs" style="padding:0 10px">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" aria-selected="${tab === k}">${l}</button>`).join("")}</div>
          <div class="card-b" id="cyc-form">${panel[tab]}</div>
          ${edit ? `<div class="card-f"><span class="small">Changes apply to the live form immediately after saving.</span><button class="btn btn-primary" style="margin-left:auto" id="save">${icon("check", "i-sm")} Save changes</button></div>` : ""}
        </div>
        <div>
          <div class="card-a"><div class="card-h"><h2>Live status</h2></div><div class="card-b"><dl class="kv" style="grid-template-columns:120px 1fr"><dt>Public page</dt><dd>${c.status === "Open" ? "Apply form is live" : "“Opens soon” notice"}</dd><dt>Closes</dt><dd>${fmtD(c.closes)} <span class="muted">(${daysTo(c.closes)} days)</span></dd><dt>Received</dt><dd>${S().apps.length}</dd><dt>Form steps</dt><dd>7 + review</dd></dl></div></div>
          <div class="card-a"><div class="card-h"><h2>Past cycles</h2></div><div class="card-b tight"><table class="tbl"><thead><tr><th>Gen</th><th>Call</th><th class="right">Apps</th><th class="right">Seats</th></tr></thead><tbody>${S().pastCycles.map(p => `<tr><td><b>${p.generation}</b> <span class="muted">· ${p.year}</span></td><td class="nowrap">${fmtD(p.opens).slice(0, -5)} – ${fmtD(p.closes)}</td><td class="right">${p.applications}</td><td class="right">${p.accepted}</td></tr>`).join("")}</tbody></table></div></div>
        </div>
      </div>`;
    $$("[data-tab]", v).forEach(b => b.onclick = () => setQuery({ tab: b.dataset.tab === "call" ? "" : b.dataset.tab, t: "" }));
    $$("#tpl-pick [data-t]", v).forEach(b => b.onclick = () => setQuery({ t: b.dataset.t }));
    if (!edit) $$("#cyc-form input, #cyc-form select, #cyc-form textarea", v).forEach(x => x.disabled = true);
    const f = $("#cyc-form", v);
    // live-bind list editors
    $$("[data-qk]", f).forEach(x => x.onchange = () => { const qq = c.questions[+x.dataset.i]; qq[x.dataset.qk] = x.type === "checkbox" ? x.checked : x.dataset.qk === "limit" ? +x.value : x.value; });
    $$("[data-dk]", f).forEach(x => x.onchange = () => { c.documents[+x.dataset.i][x.dataset.dk] = x.type === "checkbox" ? x.checked : x.value; });
    $$("[data-hk]", f).forEach(x => x.onchange = () => { c.heard[+x.dataset.hk] = x.value; });
    $$("[data-rk]", f).forEach(x => x.onchange = () => { c.rubric[+x.dataset.i][x.dataset.rk] = x.value; });
    $$("[data-tk]", f).forEach(x => x.onchange = () => { S().templates[+q.t || 0][x.dataset.tk] = x.value; });
    const tauto = $("[name=tplauto]", f); if (tauto) tauto.onchange = () => S().templates[+q.t || 0].auto = tauto.checked;
    const ntOn = $("#nt-on", f), ntTo = $("#nt-to", f);
    if (ntOn) { ntOn.onchange = () => { S().cycle.notifyTeam.on = ntOn.checked; A.save(); }; ntTo.onchange = () => { S().cycle.notifyTeam.to = ntTo.value; A.save(); }; }
    const add = (id, fn) => { const b = $("#" + id, f); if (b) b.onclick = () => { fn(); A.save(); A.render(); }; };
    add("addq", () => c.questions.push({ q: "New question", sq: "", limit: 1500, required: false }));
    add("adddoc", () => c.documents.push({ name: "New document", required: false }));
    add("addh", () => c.heard.push("New option"));
    add("addr", () => c.rubric.push({ key: "c" + Date.now(), name: "New criterion", hint: "" }));
    $$("[data-delq]", f).forEach(b => b.onclick = () => confirmBox({ title: "Remove question?", text: "Existing answers to this question stay on submitted applications.", ok: "Remove", danger: true, onOk() { c.questions.splice(+b.dataset.delq, 1); A.save(); A.render(); } }));
    $$("[data-delh]", f).forEach(b => b.onclick = () => { c.heard.splice(+b.dataset.delh, 1); A.save(); A.render(); });
    $$("[data-delr]", f).forEach(b => b.onclick = () => { c.rubric.splice(+b.dataset.delr, 1); A.save(); A.render(); });
    [["qlist", "questions"], ["doclist", "documents"], ["heardlist", "heard"], ["rublist", "rubric"]].forEach(([id, k]) => { const el = $("#" + id, f); if (el && edit) sortable(el, ".rep-item", ids => { c[k] = ids.map(i => c[k][+i]); A.save(); A.render(); }); });
    const sv = $("#save", v); if (sv) sv.onclick = () => {
      const d = formData(f);
      ["generation", "year", "seats", "target"].forEach(k => { if (d[k] != null && d[k] !== "") c[k] = +d[k]; });
      ["status", "opens", "closes", "decisions", "start"].forEach(k => { if (d[k]) c[k] = d[k]; });
      if ("softLimit" in d) c.softLimit = d.softLimit;
      if (d.retention) S().settings.retention = +d.retention;
      A.log("Updated application cycle", `Generation ${c.generation} · ${tabs.find(t => t[0] === tab)[1]}`, "sop"); A.save(); toast("Cycle settings saved"); A.render();
    };
    const tc = $("#toggle-call", v); if (tc) tc.onclick = () => confirmBox({ title: c.status === "Open" ? "Close the call now?" : "Open the call?", text: c.status === "Open" ? "The public form stops accepting new applications immediately. Applicants with saved drafts will see a “call closed” message." : `The Apply form goes live on pips-ks.org for Generation ${c.generation}.`, ok: c.status === "Open" ? "Close call" : "Open call", danger: c.status === "Open", onOk() { c.status = c.status === "Open" ? "Closed" : "Open"; A.log(c.status === "Open" ? "Opened application cycle" : "Closed application cycle", "Generation " + c.generation, "sop"); A.save(); A.render(); toast("Call " + c.status.toLowerCase()); } });
    const dp = $("#dup", v); if (dp) dp.onclick = () => confirmBox({ title: `Set up Generation ${c.generation + 1}?`, text: `Creates a <b>Draft</b> cycle for ${c.year + 1} with the same questions, documents, rubric and email templates. Generation ${c.generation} stays as it is until you archive it.`, ok: "Create draft", onOk() { toast(`Draft cycle for Generation ${c.generation + 1} created (prototype)`); A.log("Created draft cycle", "Generation " + (c.generation + 1), "sop"); } });
  });

  /* ---------- Generations ---------- */
  route(/^\/generations$/, (v) => {
    if (!A.can("Generations & alumni")) { v.innerHTML = locked("generations"); return; }
    const gens = S().generations.slice().sort((a, b) => b.n - a.n), edit = A.can("Generations & alumni", "F");
    const accepted = S().apps.filter(a => a.stage === "accepted" && (a.gen == null || a.gen === S().cycle.generation)).length;
    v.innerHTML = `${pageHead("Generations", "Each generation's participants and seminars feed the public School of Politics page, the Generations table on the homepage and the Alumni directory.", edit ? `<button class="btn btn-primary" id="newgen">${icon("plus", "i-sm")} New generation</button>` : "")}
      <div class="g g-4">
        <div class="card-a kpi"><div class="lbl">Generations</div><div class="val">${gens.length}</div><div class="delta">since 2003</div></div>
        <div class="card-a kpi"><div class="lbl">Participant lists complete</div><div class="val">${gens.filter(g => g.participants.length && !g.partial).length}<span class="muted" style="font-size:1rem"> / ${gens.length}</span></div><div class="delta">${gens.filter(g => !g.participants.length).length} still to be provided by PIPS</div></div>
        <div class="card-a kpi"><div class="lbl">Active generation</div><div class="val">24</div><div class="delta">${(gens.find(g => g.n === 24) || { participants: [] }).participants.length} participants · 2026</div></div>
        <div class="card-a kpi kpi-accent"><div class="lbl">Accepted for Gen ${S().cycle.generation}</div><div class="val">${accepted}<span style="font-size:1rem;color:var(--on-ink-muted)"> / ${S().cycle.seats}</span></div><div class="delta">from the current call</div></div>
      </div>
      <div class="card-a" style="margin-top:16px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Generation</th><th>Year</th>${hasGen() ? "<th>Applications</th>" : ""}<th>Participants</th><th>Seminars</th><th>Status</th><th>Data</th><th></th></tr></thead><tbody>
${S().source === "live" ? "" : `<tr class="is-click" data-new="1"><td><b class="t-title">Generation ${S().cycle.generation}</b><span class="t-sub">Being recruited — ${accepted} accepted so far</span></td><td>${S().cycle.year}</td><td>${accepted} / ${S().cycle.seats}</td><td>—</td><td>${pill("Recruiting", "gold")}</td><td><span class="muted">From applications</span></td><td class="right"><a class="btn btn-ghost btn-sm" href="#/applications?stage=accepted">Accepted ${icon("chev", "i-sm")}</a></td></tr>`}
        ${gens.map(g => `<tr class="is-click" data-g="${g.n}"><td><b class="t-title">Generation ${g.n}</b></td><td>${g.year}</td>${hasGen() ? `<td>${(n => n ? `<a href="#/applications?gen=${g.n}" onclick="event.stopPropagation()">${n}</a>` : '<span class="muted">—</span>')(S().apps.filter(a => a.gen === g.n).length)}</td>` : ""}<td>${g.participants.length || '<span class="muted">—</span>'}</td><td>${g.seminars.length || '<span class="muted">—</span>'}</td><td>${A.statusPill(g.status)}</td><td>${g.partial ? pill("Partial list", "warn") : g.participants.length ? pill("Complete", "ok") : pill("Missing", "gray")}</td><td class="right">${icon("chev", "i-sm muted")}</td></tr>`).join("")}
      </tbody></table></div></div>`;
    $$("[data-g]", v).forEach(tr => tr.onclick = () => genDrawer(S().generations.find(g => g.n === +tr.dataset.g)));
    const ng = $("#newgen", v); if (ng) ng.onclick = () => toast(`Generation ${S().cycle.generation} is created automatically from accepted applicants when the cycle closes.`);
  });
  function genDrawer(g) {
    const edit = A.can("Generations & alumni", "F");
    const draw = (el) => {
      $(".drawer-b", el).innerHTML = `${g.note ? `<div class="callout warn" style="margin-bottom:14px">${icon("info", "i-sm")}<span>${esc(g.note)}</span></div>` : ""}
        <div class="row" style="margin-bottom:10px"><h3>Participants <span class="muted" style="font-weight:500">${g.participants.length}</span></h3>${edit ? `<div class="row" style="margin-left:auto"><button class="btn btn-secondary btn-sm" data-imp>${icon("upload", "i-sm")} Import CSV</button><button class="btn btn-primary btn-sm" data-addp>${icon("plus", "i-sm")} Add</button></div>` : ""}</div>
        ${g.participants.length ? `<div class="card-a"><table class="tbl"><tbody>${g.participants.map((p, i) => `<tr><td><div class="person-cell">${avatar(p.name, "gray", p.photo)}<div><span class="t-title">${esc(p.name)}</span><span class="t-sub">${esc(p.role || "")}${p.org ? " · " + esc(p.org) : ""}</span></div></div></td><td class="right nowrap">${edit ? `<button class="icon-btn" data-ep="${i}" aria-label="Edit">${icon("edit", "i-sm")}</button><button class="icon-btn" data-dp="${i}" aria-label="Remove">${icon("trash", "i-sm")}</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<div class="card-a">${empty("No participants yet", "Add them one by one, import a CSV, or ask PIPS for the archived list.")}</div>`}
        <h3 style="margin:22px 0 10px">Seminars & events</h3>${g.seminars.length ? `<div class="card-a"><table class="tbl"><tbody>${g.seminars.map(s => `<tr><td><span class="t-title">${esc(s.title)}</span><span class="t-sub">${esc(s.date)}${s.place ? " · " + esc(s.place) : ""}</span></td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">None recorded.</p>'}
        ${edit && g.status === "Active" ? `<div class="callout gold" style="margin-top:18px">${icon("cap", "i-sm")}<span>When the programme ends, <b>graduate this generation</b> to move all ${g.participants.length} participants into the Alumni directory (they can opt out of being listed).</span></div>` : ""}`;
      const bind = (s, f) => $$(s, el).forEach(b => b.onclick = () => f(b));
      bind("[data-addp]", () => personForm(null, p => { g.participants.push(p); g.partial = g.partial; A.save(); draw(el); }));
      bind("[data-ep]", b => personForm(g.participants[+b.dataset.ep], p => { g.participants[+b.dataset.ep] = p; A.save(); draw(el); }));
      bind("[data-dp]", b => { const p = g.participants.splice(+b.dataset.dp, 1)[0]; A.save(); draw(el); toast("Removed " + p.name, () => { g.participants.splice(+b.dataset.dp, 0, p); A.save(); draw(el); }); });
      bind("[data-imp]", () => toast("CSV import: name, role, organisation, bio, photo URL (prototype)"));
    };
    drawer({ title: `Generation ${g.n} · ${g.year}`, wide: true, body: "", foot: `${edit && g.status === "Active" ? `<button class="btn btn-secondary" data-grad>${icon("cap", "i-sm")} Graduate generation</button>` : ""}<button class="btn btn-primary" data-close>Done</button>`,
      onMount(el) { draw(el); const gb = $("[data-grad]", el); if (gb) gb.onclick = () => confirmBox({ title: `Graduate Generation ${g.n}?`, text: `${g.participants.length} participants are added to the Alumni directory with generation ${g.n}. Each receives an email to confirm whether they want to appear publicly.`, ok: "Graduate", onOk() { g.participants.forEach(p => S().alumni.unshift({ id: uid("al"), name: p.name, generation: g.n, year: g.year, background: "Politics", role: p.role || "", visible: false, featured: false, consent: "Pending" })); g.status = "Graduated"; A.log("Graduated generation", `Generation ${g.n} → ${g.participants.length} alumni`, "sop"); A.save(); toast(`Generation ${g.n} graduated`); A.render(); } }); } });
  }
  function personForm(p, done) {
    p = p || { name: "", role: "", org: "", bio: "", photo: null };
    modal({ title: p.name ? "Edit participant" : "Add participant", body: `<div class="g g-2">${field("Full name", input("name", p.name), { req: true, span: true })}${field("Role / position", input("role", p.role))}${field("Organisation", input("org", p.org || ""))}</div><div style="margin-top:12px">${field("Short bio", `<textarea class="textarea" name="bio">${esc(p.bio || "")}</textarea>`, { help: "2–4 sentences, shown on the generation page." })}</div>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
      onMount(el, o) { $("[data-ok]", el).onclick = () => { const d = formData(el); if (!d.name.trim()) { $("[name=name]", el).closest(".field").classList.add("is-error"); return; } o.close(); done(Object.assign({}, p, d)); toast("Saved"); }; } });
  }

  /* ---------- Alumni ---------- */
  route(/^\/alumni$/, (v, _, q) => {
    if (!A.can("Generations & alumni")) { v.innerHTML = locked("alumni"); return; }
    const all = S().alumni, edit = A.can("Generations & alumni", "F"), bgs = S().taxonomies.alumniBackgrounds;
    const list = all.filter(a => (!q.gen || a.generation === +q.gen) && (!q.bg || a.background === q.bg) && (!q.q || a.name.toLowerCase().includes(q.q.toLowerCase())) && (!q.vis || (q.vis === "public" ? a.visible : !a.visible)));
    v.innerHTML = `${pageHead("Alumni", `${all.length} records here · the public page shows “800+” until the archive import is complete. Only alumni who gave consent appear publicly.`, edit ? `<button class="btn btn-secondary" id="imp">${icon("upload", "i-sm")} Import</button><button class="btn btn-primary" id="add">${icon("plus", "i-sm")} Add alumnus</button>` : "")}
      <div class="card-a"><div class="toolbar"><div class="search">${icon("search", "i-sm")}<input class="input" id="q" placeholder="Search alumni…" value="${esc(q.q || "")}"></div>
        ${A.select("gen", [["", "All generations"]].concat(Array.from({ length: 24 }, (_, i) => [String(24 - i), "Generation " + (24 - i)])), q.gen || "", 'data-f="gen"')}
        ${A.select("bg", [["", "All backgrounds"]].concat(bgs), q.bg || "", 'data-f="bg"')}
        ${A.select("vis", [["", "Public & hidden"], ["public", "Shown publicly"], ["hidden", "Hidden"]], q.vis || "", 'data-f="vis"')}<span class="muted" style="margin-left:auto;font-size:.75rem">${list.length} shown</span></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Generation</th><th>Background</th><th>Current role</th><th>Consent</th><th>Public</th><th>Featured story</th><th></th></tr></thead><tbody>
        ${list.map(a => `<tr data-id="${a.id}"><td><div class="person-cell">${avatar(a.name, "gray")}<span class="t-title">${esc(a.name)}</span></div></td><td>${a.generation} <span class="muted">· ${a.year}</span></td><td>${pill(a.background, "gray", true)}</td><td>${esc(a.role)}</td><td>${a.consent === "Given" ? pill("Given", "ok") : pill("Pending", "warn")}</td>
          <td><label class="toggle"><input type="checkbox" data-vis ${a.visible ? "checked" : ""} ${edit && a.consent === "Given" ? "" : "disabled"} aria-label="Show publicly"></label></td><td><label class="toggle"><input type="checkbox" data-feat ${a.featured ? "checked" : ""} ${edit ? "" : "disabled"} aria-label="Featured"></label></td>
          <td class="right">${edit ? `<button class="icon-btn" data-edit aria-label="Edit">${icon("edit", "i-sm")}</button>` : ""}</td></tr>`).join("")}</tbody></table></div></div>`;
    let qt; $("#q", v).oninput = e => { clearTimeout(qt); qt = setTimeout(() => { setQuery({ q: e.target.value }); const i = $("#q"); i.focus(); i.setSelectionRange(99, 99); }, 250); };
    $$("[data-f]", v).forEach(s => s.onchange = () => setQuery({ [s.dataset.f]: s.value }));
    $$("tr[data-id]", v).forEach(tr => { const a = all.find(x => x.id === tr.dataset.id);
      $("[data-vis]", tr).onchange = e => { a.visible = e.target.checked; A.save(); toast(a.visible ? "Shown on the public directory" : "Hidden from the public directory"); };
      $("[data-feat]", tr).onchange = e => { if (e.target.checked && all.filter(x => x.featured).length >= 3) { e.target.checked = false; toast("Up to 3 featured stories — unfeature one first"); return; } a.featured = e.target.checked; A.save(); };
      const ed = $("[data-edit]", tr); if (ed) ed.onclick = () => alumForm(a); });
    const ad = $("#add", v); if (ad) ad.onclick = () => alumForm(null);
    const im = $("#imp", v); if (im) im.onclick = () => modal({ title: "Import alumni", body: `<div class="dropzone" tabindex="0" role="button">${icon("upload", "i-lg")}<b>Drop a CSV or Excel file</b><p class="small">Columns: name, generation, background, current role, email, consent</p></div><p class="small" style="margin-top:12px">Imported alumni are hidden until they confirm consent via the email PIPS sends them.</p>`, foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-close>Import</button>` });
  });
  function alumForm(a) {
    const isNew = !a; a = a || { id: uid("al"), name: "", generation: 24, year: 2026, background: "Politics", role: "", visible: false, featured: false, consent: "Pending", story: "" };
    drawer({ title: isNew ? "Add alumnus" : "Edit alumnus", body: `<div class="g g-2">${field("Full name", input("name", a.name), { req: true, span: true })}${field("Generation", A.select("generation", Array.from({ length: 24 }, (_, i) => String(24 - i)), String(a.generation)))}${field("Background", A.select("background", S().taxonomies.alumniBackgrounds, a.background))}${field("Current role", input("role", a.role), { span: true })}${field("Consent to be listed", A.select("consent", ["Given", "Pending", "Declined"], a.consent))}</div>
      <div style="margin-top:14px">${field("Testimonial (for featured stories)", `<textarea class="textarea" name="story" rows="5">${esc(a.story || "")}</textarea>`)}</div>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
      onMount(el, o) { $("[data-ok]", el).onclick = () => { const d = formData(el); if (!d.name.trim()) { $("[name=name]", el).closest(".field").classList.add("is-error"); return; } Object.assign(a, d, { generation: +d.generation, year: 2002 + +d.generation }); if (a.consent !== "Given") a.visible = false; if (isNew) S().alumni.unshift(a); A.log(isNew ? "Added alumnus" : "Edited alumnus", a.name, "sop"); A.save(); o.close(); toast("Saved"); A.render(); }; } });
  }

  /* ---------- Program page ---------- */
  route(/^\/sop-page$/, (v) => {
    if (!A.can("Cycles & form builder")) { v.innerHTML = locked("the program page"); return; }
    const p = S().sopPage, edit = A.can("Cycles & form builder", "F");
    const sopDonors = S().donors.filter(d => d.sop);
    v.innerHTML = `${pageHead("School of Politics page", "Reviewed once per generation. Everything marked here replaces what was hard-coded on the old site.", `<a class="btn btn-secondary" href="../school-of-politics.html" target="_blank" rel="noopener">${icon("external", "i-sm")} View page</a>${edit ? `<button class="btn btn-primary" id="save">${icon("check", "i-sm")} Save & publish</button>` : ""}`)}
      <div class="g g-main"><div id="sp-form">
        <div class="card-a"><div class="card-h"><h2>1 · Hero</h2></div><div class="card-b g g-2">${field("Generation line", input("generationLabel", p.generationLabel))}${field("Apply status line", input("applyLabel", p.applyLabel), { help: `Tip: tracks the cycle — currently ${S().cycle.status} until ${fmtD(S().cycle.closes)}.` })}</div></div>
        <div class="card-a"><div class="card-h"><h2>3 · The year at a glance</h2><span class="sub">icon row</span></div><div class="card-b"><div class="rep" id="glance">${p.glance.map((g, i) => `<div class="rep-item" data-id="${i}"><span class="handle">${icon("drag", "i-sm")}</span><div class="row"><input class="input" style="width:80px" data-g="${i}" data-k="0" value="${esc(g[0])}"><input class="input grow" data-g="${i}" data-k="1" value="${esc(g[1])}"></div><button class="icon-btn" type="button" data-delg="${i}" aria-label="Remove">${icon("x", "i-sm")}</button></div>`).join("")}<button class="rep-add" id="addg" type="button">${icon("plus", "i-sm")} Add item</button></div></div></div>
        <div class="card-a"><div class="card-h"><h2>Seminar schedule ${S().cycle.year - 1}</h2><span class="sub">feeds the timeline on the page and Generation 24</span></div><div class="card-b tight"><table class="tbl"><tbody>${p.seminars.map((s, i) => `<tr><td style="width:150px"><input class="input" data-s="${i}" data-k="date" value="${esc(s.date)}"></td><td><input class="input" data-s="${i}" data-k="title" value="${esc(s.title)}"></td><td style="width:150px"><input class="input" data-s="${i}" data-k="place" value="${esc(s.place || "")}" placeholder="Place"></td></tr>`).join("")}</tbody></table><button class="rep-add" id="adds" type="button">${icon("plus", "i-sm")} Add seminar</button></div></div>
        <div class="card-a"><div class="card-h"><h2>5 · About the founder</h2><span class="open-item">${icon("info", "i-sm")} Copy pending from PIPS</span></div><div class="card-b">${A.rte("founder", p.founder || "<p></p>", 140)}</div></div>
      </div>
      <div>
        <div class="card-a"><div class="card-h"><h2>4 · Supported by</h2><a class="btn btn-ghost btn-sm" style="margin-left:auto" href="#/donors">Manage</a></div><div class="card-b">${sopDonors.map(d => `<div class="row" style="padding:6px 0">${d.logo ? `<img src="${esc(A.src(d.logo))}" alt="" style="width:56px;height:32px;object-fit:contain">` : `<span class="avatar gray">${esc(A.initials(d.short))}</span>`}<span>${esc(d.name)}</span></div>`).join("")}<p class="small" style="margin:8px 0 0">Donors flagged “School of Politics” on the Donors page appear here.</p></div></div>
        <div class="card-a"><div class="card-h"><h2>6 · Meet the Board</h2></div><div class="card-b"><div class="row">${S().board.slice(0, 4).map(b => avatar(b.name, "", b.photo)).join("")}</div><p class="small" style="margin:10px 0 0">Pulled automatically from People → Board (one source of truth, per the spec).</p></div></div>
      </div></div>`;
    A.bindRte(v);
    const f = $("#sp-form", v);
    if (!edit) $$("input,textarea", f).forEach(x => x.disabled = true);
    $$("[data-g]", f).forEach(x => x.onchange = () => p.glance[+x.dataset.g][+x.dataset.k] = x.value);
    $$("[data-s]", f).forEach(x => x.onchange = () => p.seminars[+x.dataset.s][x.dataset.k] = x.value);
    $$("[data-delg]", f).forEach(b => b.onclick = () => { p.glance.splice(+b.dataset.delg, 1); A.save(); A.render(); });
    $("#addg", f).onclick = () => { p.glance.push(["", ""]); A.save(); A.render(); };
    $("#adds", f).onclick = () => { p.seminars.push({ title: "", date: "", place: "" }); A.save(); A.render(); };
    if (edit) sortable($("#glance", f), ".rep-item", ids => { p.glance = ids.map(i => p.glance[+i]); A.save(); A.render(); });
    const sv = $("#save", v); if (sv) sv.onclick = () => { const d = formData(f); p.generationLabel = d.generationLabel; p.applyLabel = d.applyLabel; p.founder = $("[data-rte=founder] .rte-body", f).innerHTML; A.log("Published page", "School of Politics", "content"); A.save(); toast("School of Politics page published"); };
  });
})();
