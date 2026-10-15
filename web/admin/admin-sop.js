/* PIPS Admin — School of Politics applications (DigForm parity): results, application view (masked passport
   fields, reveal with a reason), edit, print, export, delete, statistics, and the form builder. */
(function () {
  "use strict";
  const { $, $$, esc, icon, pill, field, input, select, toggle, empty, pageHead, locked, loading, pager, toast, drawer, modal, confirmBox, sortable, rte, bindRte, rteHtml, route, setQuery, api, apiFail, can, fmtD, fmtDT, fmtSize } = A;
  const TYPE_LABEL = { TEXT: "Text", TEXTAREA: "Long text", DATE: "Date", EMAIL: "Email", DROPDOWN: "Dropdown", RADIO: "Choice", FILE: "File", HEADING: "Heading" };
  const SENS = { NONE: ["Normal", "gray"], PII: ["Personal", "info"], ENCRYPTED: ["Encrypted", "gold"] };

  async function formsList() { return A.S.lookups.forms.length ? A.S.lookups.forms : api("GET", "/forms"); }
  const defaultForm = forms => (forms.find(f => f.isOpen && !f.isBackup && f.lang === "sq") || forms.find(f => !f.isBackup) || forms[0]);

  /** Asks for the reason staff must give before decrypting passport data. */
  function askReason(title, text, onOk) {
    modal({ title, body: `<p style="margin-top:0">${text}</p>${field("Reason", `<textarea class="textarea" name="reason" rows="2" maxlength="500" placeholder="e.g. Visa letters for the Strasbourg study visit"></textarea>`, { req: true, help: "Saved in the audit log with your name." })}`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>${icon("eye", "i-sm")} Continue</button>`,
      onMount(el, o) { $("[data-ok]", el).onclick = () => { const r = $("[name=reason]", el).value.trim(); if (r.length < 5) return $("[name=reason]", el).closest(".field").classList.add("is-error"); o.close(); onOk(r); }; } });
  }

  /* ---------- Results ---------- */
  route(/^\/applications$/, async (v, _, q, live) => {
    if (!can("applications.view")) { v.innerHTML = locked("applications"); return; }
    loading(v);
    const forms = await formsList();
    const form = forms.find(f => f.id === +q.form) || defaultForm(forms);
    if (!form) { v.innerHTML = `${pageHead("Applications", "")}<div class="card-a">${empty("No forms", "No application forms were imported.")}</div>`; return; }
    const params = new URLSearchParams({ page: q.page || 1, pageSize: 50 });
    if (q.q) params.set("q", q.q);
    if (q.sort) params.set("sort", q.sort);
    const d = await api("GET", `/forms/${form.id}/submissions?${params}`);
    if (!live()) return;
    const pg = pager(d, p => setQuery({ page: p }));
    const fv = x => x == null ? "" : typeof x === "object" ? (x.encrypted ? `<span class="mask">••••</span>` : x.file ? esc(x.file.name) : "") : esc(x);
    v.innerHTML = `${pageHead("Applications", "School of Politics applications. Opening, printing, exporting and revealing applicant data is recorded in the audit log.",
        `${can("applications.export") ? `<button class="btn btn-secondary" id="exp">${icon("download", "i-sm")} Export</button>` : ""}<a class="btn btn-secondary" href="#/applications/stats?form=${form.id}">${icon("chart", "i-sm")} Statistics</a>${can("applications.delete") ? `<button class="btn btn-ghost" id="del-all">${icon("trash", "i-sm")} Delete all</button>` : ""}`)}
      <div class="card-a">
        <div class="toolbar"><div class="seg" role="group" aria-label="Form">${forms.map(f => `<button type="button" data-form="${f.id}" aria-pressed="${f.id === form.id}">${esc(f.title)}${f.isBackup ? " (backup)" : ""}</button>`).join("")}</div></div>
        <div class="toolbar"><form class="search" id="sq">${icon("search", "i-sm")}<input class="input" type="search" name="q" value="${esc(q.q || "")}" placeholder="Search names, emails, answers…"></form>
          ${select("sort", [["", "Newest first"], ["oldest", "Oldest first"]], q.sort || "", 'data-f="sort"')}
          <span class="small" style="margin-left:auto">${form.isOpen ? pill("Open", "ok") : pill("Closed", "gray")} ${d.total.toLocaleString("en")} applications</span></div>
        ${d.items.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>No.</th><th>Submitted</th>${d.columns.map(c => `<th>${esc(c.label)}</th>`).join("")}<th>Consent</th></tr></thead><tbody>
          ${d.items.map(s => `<tr class="is-click" data-s="${s.id}"><td class="num">${s.legacyItemId || s.id}</td><td class="nowrap">${fmtDT(s.createdAt)}</td>${d.columns.map(c => `<td>${fv(s.values[c.code])}</td>`).join("")}<td>${s.consentSource === "FORM" ? pill("Given", "ok") : pill("Before consent", "gray", true)}</td></tr>`).join("")}
        </tbody></table></div>${pg.html}` : `<div class="card-b">${empty("No applications", q.q ? "Nothing matches this search." : "This form has no applications yet.")}</div>`}
      </div>`;
    pg.bind(v);
    $$("[data-form]", v).forEach(b => b.onclick = () => setQuery({ form: b.dataset.form, page: "", q: "" }));
    $("[data-f=sort]", v).onchange = e => setQuery({ sort: e.target.value, page: "" });
    $("#sq", v).onsubmit = e => { e.preventDefault(); setQuery({ q: e.target.q.value.trim(), page: "" }); };
    $$("[data-s]", v).forEach(tr => tr.onclick = () => { location.hash = "#/applications/" + tr.dataset.s; });
    const exp = $("#exp", v); if (exp) exp.onclick = () => modal({ title: "Export applications", body: `<div class="form-stack">
        ${field("Format", select("format", [["tsv", "Tab-separated text (as DNN “Export TAB”)"], ["csv", "CSV for Excel"]], "csv"))}
        ${can("applications.reveal") ? toggle("sensitive", false, "Include passport details", "Needs a reason; recorded in the audit log.") : ""}
        <p class="small" style="margin:0">All ${d.total} applications of “${esc(form.title)}”, every field.</p></div>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>${icon("download", "i-sm")} Download</button>`,
      onMount(el, o) {
        $("[data-ok]", el).onclick = () => {
          const fmt = $("[name=format]", el).value, sens = $("[name=sensitive]", el) && $("[name=sensitive]", el).checked;
          const go = reason => { o.close(); download(`/forms/${form.id}/export?format=${fmt}${sens ? `&sensitive=1&reason=${encodeURIComponent(reason)}` : ""}`); };
          if (sens) askReason("Why do you need passport details?", "The export will contain decrypted passport numbers and dates.", go); else go();
        };
      } });
    const da = $("#del-all", v); if (da) da.onclick = () => confirmBox({ title: `Delete all ${d.total} applications?`, danger: true, ok: "Delete all",
      text: `Every application of “${esc(form.title)}” is removed from the list (as DNN “Delete All”). Type the form key <b class="code">${esc(form.key)}</b> to confirm.`,
      extra: `<div style="margin-top:12px">${input("confirm", "", 'autocomplete="off"')}</div>`,
      onOk(el) { const c = $("[name=confirm]", el).value.trim(); if (c !== form.key) { $("[name=confirm]", el).classList.add("is-error"); return false; } api("POST", `/forms/${form.id}/submissions/delete-all`, { confirm: c }).then(r => { toast(`${r.deleted} applications deleted`); A.render(); }, apiFail); } });
  });

  /** Downloads an API file with the session cookie (exports). */
  async function download(path) {
    try {
      const res = await api("GET", path, undefined, { raw: true });
      const blob = await res.blob(), name = (/filename="([^"]+)"/.exec(res.headers.get("content-disposition") || "") || [])[1] || "export.csv";
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      toast("Export downloaded");
    } catch (ex) { apiFail(ex, "Export failed"); }
  }

  /* ---------- Statistics (DigForm “Statistics”) ---------- */
  route(/^\/applications\/stats$/, async (v, _, q, live) => {
    if (!can("applications.view")) { v.innerHTML = locked("applications"); return; }
    loading(v);
    const forms = await formsList();
    const form = forms.find(f => f.id === +q.form) || defaultForm(forms);
    const s = await api("GET", `/forms/${form.id}/statistics`);
    if (!live()) return;
    const byYear = {}; s.byMonth.forEach(m => { byYear[m.month.slice(0, 4)] = (byYear[m.month.slice(0, 4)] || 0) + m.count; });
    const maxY = Math.max(1, ...Object.values(byYear));
    v.innerHTML = `${pageHead("Statistics", esc(form.title), "", [["Applications", `#/applications?form=${form.id}`], "Statistics"])}
      <div class="stats"><div class="stat"><b class="num">${s.total.toLocaleString("en")}</b><span>Applications</span></div></div>
      <div class="g g-2" style="margin-top:16px">
        <div class="card-a"><div class="card-h"><h2>Per year</h2></div><div class="card-b">${Object.entries(byYear).map(([y, n]) => `<div class="stat-row"><span>${y}</span><div class="bar"><i style="width:${n / maxY * 100}%"></i></div><b class="num right">${n}</b></div>`).join("") || "—"}</div></div>
        ${s.fields.map(f => { const tot = f.counts.reduce((a, c) => a + c.count, 0) || 1; return `<div class="card-a"><div class="card-h"><h2>${esc(f.label)}</h2></div><div class="card-b">${f.counts.map(c => `<div class="stat-row"><span>${esc(c.value || "(empty)")}</span><div class="bar"><i style="width:${c.count / tot * 100}%"></i></div><b class="num right">${c.count}</b></div>`).join("") || "—"}</div></div>`; }).join("")}
      </div>`;
  });

  /* ---------- One application ---------- */
  route(/^\/applications\/(\d+)$/, async (v, [id], q, live) => {
    if (!can("applications.view")) { v.innerHTML = locked("applications"); return; }
    loading(v);
    const s = await api("GET", `/submissions/${id}`);
    if (!live()) return;
    let revealed = null, editing = false;
    const fieldsOf = () => s.steps.flatMap(st => st.sections.flatMap(sec => sec.fields));
    const fileUrl = (f, extra = "") => `/api/admin/submissions/${s.id}/files/${f.id}${extra}`;
    const valueHtml = f => {
      const x = f.value;
      if (f.sensitivity === "ENCRYPTED") {
        if (!x) return `<span class="small">—</span>`;
        return revealed && f.code in revealed ? `<b>${esc(revealed[f.code])}</b>` : `<span class="reveal-row"><span class="mask">••••••••</span>${can("applications.reveal") ? `<button class="reveal-btn no-print" data-reveal>${icon("eye", "i-sm")} Reveal</button>` : ""}</span>`;
      }
      if (f.type === "FILE") {
        if (!x || !x.file) return `<span class="small">—</span>`;
        if (x.file.missing) return `${esc(x.file.name)} <span class="small">(file missing on the old server)</span>`;
        const img = /^image\//.test(x.file.mime || "");
        return `${img ? `<img src="${fileUrl(f, "?variant=w400")}" alt="" style="max-width:160px;border-radius:8px;display:block;margin-bottom:6px">` : ""}<a href="${fileUrl(f)}" target="_blank" rel="noopener">${icon(img ? "image" : "doc", "i-sm")} ${esc(x.file.name)}</a> <span class="small">${fmtSize(x.file.size)}</span>`;
      }
      if (x == null || x === "") return `<span class="small">—</span>`;
      return f.type === "DATE" ? fmtD(x) : `<span style="white-space:pre-wrap">${esc(x)}</span>`;
    };
    const editHtml = f => {
      const cur = f.sensitivity === "ENCRYPTED" ? (revealed ? revealed[f.code] || "" : null) : f.value;
      if (f.type === "FILE") return valueHtml(f);
      if (f.sensitivity === "ENCRYPTED" && cur === null) return `<span class="small">Reveal passport details first to edit them.</span>`;
      const name = `v.${f.code}`;
      if (f.type === "TEXTAREA") return `<textarea class="textarea" name="${esc(name)}" rows="5">${esc(cur || "")}</textarea>`;
      if (f.type === "DATE") return `<input class="input" type="date" name="${esc(name)}" value="${esc((cur || "").slice(0, 10))}">`;
      if ((f.type === "DROPDOWN" || f.type === "RADIO") && Array.isArray(f.options)) return select(name, [["", "—"], ...f.options, ...(cur && !f.options.includes(cur) ? [cur] : [])], cur || "");
      return input(name, cur || "", f.type === "EMAIL" ? 'type="email"' : "");
    };
    const draw = () => {
      v.innerHTML = `${pageHead(`Application no. ${s.legacyItemId || s.id}`, `${esc(s.form.title)} · submitted ${fmtDT(s.createdAt)}${s.updatedAt && +new Date(s.updatedAt) - +new Date(s.createdAt) > 60000 ? ` · edited ${fmtDT(s.updatedAt)}` : ""}`,
          editing ? `<button class="btn btn-ghost" id="cancel">Cancel</button><button class="btn btn-primary" id="save">${icon("check", "i-sm")} Save changes</button>`
            : `${can("applications.reveal") && fieldsOf().some(f => f.sensitivity === "ENCRYPTED" && f.value) && !revealed ? `<button class="btn btn-secondary" data-reveal>${icon("eye", "i-sm")} Reveal passport</button>` : ""}<button class="btn btn-secondary" id="print">${icon("doc", "i-sm")} Print</button>${can("applications.edit") ? `<button class="btn btn-secondary" id="edit">${icon("edit", "i-sm")} Edit</button>` : ""}${can("applications.delete") ? `<button class="btn btn-ghost" id="del">${icon("trash", "i-sm")} Delete</button>` : ""}`,
          [["Applications", `#/applications?form=${s.form.id}`], "No. " + (s.legacyItemId || s.id)])}
        <div class="card-a"><div class="card-b">
          <div class="callout no-print" style="margin-bottom:12px">${icon("lock", "i-sm")}<span>${s.consent.source === "FORM" ? `Consent given on ${fmtDT(s.consent.at)} (notice v${s.consent.notice ? s.consent.notice.version : "?"}, ${s.consent.notice ? s.consent.notice.lang.toUpperCase() : ""}).` : "Submitted on the old site, before the consent notice existed."} Viewing this page is recorded.</span></div>
          ${s.steps.map(st => `<section class="app-section">${st.sections.map((sec, k) => `${(k === 0 ? st.title : sec.title) ? `<h3>${esc(k === 0 ? st.title : sec.title)}</h3>` : ""}${sec.fields.length ? `<dl class="kv">${sec.fields.map(f => `<dt>${esc(f.label)}${f.sensitivity === "ENCRYPTED" ? ` ${icon("lock", "i-sm")}` : ""}</dt><dd>${editing ? editHtml(f) : valueHtml(f)}</dd>`).join("")}</dl>` : ""}`).join("")}</section>`).join("")}
        </div></div>`;
      $$("[data-reveal]", v).forEach(b => b.onclick = () => askReason("Reveal passport details?", "Passport details are stored encrypted. Revealing them is recorded in the audit log with your reason.", async reason => {
        try { revealed = (await api("POST", `/submissions/${s.id}/reveal`, { reason })).values; draw(); } catch (ex) { apiFail(ex); }
      }));
      const pr = $("#print", v); if (pr) pr.onclick = async () => { try { await api("GET", `/submissions/${s.id}?purpose=print`); } catch (ex) { /* still print */ } window.print(); };
      const ed = $("#edit", v); if (ed) ed.onclick = () => { editing = true; draw(); };
      const cc = $("#cancel", v); if (cc) cc.onclick = () => { editing = false; draw(); };
      const sv = $("#save", v); if (sv) sv.onclick = async () => {
        const values = {};
        fieldsOf().forEach(f => {
          const el = $(`[name="v.${CSS.escape(f.code)}"]`, v); if (!el) return;
          const before = f.sensitivity === "ENCRYPTED" ? (revealed ? revealed[f.code] || "" : null) : (f.value == null ? "" : String(f.value).slice(0, f.type === "DATE" ? 10 : undefined));
          if (el.value !== before) values[f.code] = el.value || null;
        });
        if (!Object.keys(values).length) { editing = false; return draw(); }
        sv.disabled = true;
        try {
          await api("PUT", `/submissions/${s.id}`, { values });
          toast("Changes saved");
          Object.assign(s, await api("GET", `/submissions/${s.id}`));
          revealed = null; // decrypt again only on an explicit Reveal
          editing = false; draw();
        } catch (ex) {
          sv.disabled = false;
          if (ex.body && ex.body.errors) { Object.keys(ex.body.errors).forEach(code => { const el = $(`[name="v.${CSS.escape(code)}"]`, v); if (el) el.classList.add("is-error"); }); toast("Some values are not valid.", null, "bad"); } else apiFail(ex);
        }
      };
      const dl = $("#del", v); if (dl) dl.onclick = () => confirmBox({ title: "Delete this application?", text: "It is removed from the results and exports.", ok: "Delete", danger: true, async onOk() { try { await api("DELETE", `/submissions/${s.id}`); toast("Deleted"); location.hash = `#/applications?form=${s.form.id}`; } catch (ex) { apiFail(ex); } } });
    };
    draw();
  });

  /* ---------- Forms (field builder, settings, email actions, consent) ---------- */
  route(/^\/forms$/, async (v, _, __, live) => {
    if (!can("forms.manage")) { v.innerHTML = locked("application forms"); return; }
    loading(v);
    const forms = await api("GET", "/forms");
    if (!live()) return;
    v.innerHTML = `${pageHead("Application forms", "The DigForm forms of the old site. The Albanian and Serbian forms are the ones on the website; the other two are DNN's backup and draft copies.")}
      <div class="card-a"><table class="tbl"><thead><tr><th>Form</th><th>Language</th><th>Status</th><th class="right">Applications</th><th>Latest</th><th></th></tr></thead><tbody>
        ${forms.map(f => `<tr class="is-click" data-f="${f.id}"><td><span class="t-title">${esc(f.title)}</span><span class="t-sub code">${esc(f.key)}</span></td><td>${f.lang.toUpperCase()}</td><td>${f.isBackup ? pill("Backup copy", "gray") : f.isOpen ? pill("Open", "ok") : pill("Closed", "warn")}</td><td class="right num">${f.submissions}</td><td>${f.lastSubmissionAt ? fmtD(f.lastSubmissionAt) : "—"}</td><td class="right">${icon("chev", "i-sm")}</td></tr>`).join("")}
      </tbody></table></div>`;
    $$("[data-f]", v).forEach(tr => tr.onclick = () => { location.hash = "#/forms/" + tr.dataset.f; });
  });

  route(/^\/forms\/(\d+)$/, async (v, [id], q, live) => {
    if (!can("forms.manage")) { v.innerHTML = locked("application forms"); return; }
    loading(v);
    const f = await api("GET", "/forms/" + id);
    if (!live()) return;
    const tab = q.tab || "fields";
    const st = f.settings || {};
    const headings = f.fields.filter(x => x.type === "HEADING");
    const stepStarts = new Set((st.steps && st.steps.length ? st.steps : headings.map(h => [h.code])).map(g => g[0]));
    v.innerHTML = `${pageHead(esc(f.title), `${f.lang.toUpperCase()} · <span class="code">${esc(f.key)}</span>${f.isBackup ? " · backup copy (not on the site)" : ""}`, `<a class="btn btn-secondary" href="#/applications?form=${f.id}">${icon("inbox", "i-sm")} Applications</a>`, [["Application forms", "#/forms"], f.title])}
      <div class="card-a"><div class="atabs">${[["fields", "Fields", f.fields.length], ["settings", "Settings"], ["actions", "Emails", f.actions.length], ["consent", "Consent notice"]].map(([k, l, n]) => `<button type="button" data-tab="${k}" aria-selected="${tab === k}">${l}${n != null ? `<span class="n">${n}</span>` : ""}</button>`).join("")}</div>
      <div id="tab"></div></div>`;
    $$("[data-tab]", v).forEach(b => b.onclick = () => setQuery({ tab: b.dataset.tab === "fields" ? "" : b.dataset.tab }));
    const box = $("#tab", v);

    if (tab === "fields") {
      box.innerHTML = `<div class="toolbar"><span class="small">Drag rows to reorder. Fields with answers can be renamed but not removed or changed in type.</span><button class="btn btn-secondary btn-sm" id="add" style="margin-left:auto">${icon("plus", "i-sm")} Add field</button></div>
        <table class="tbl"><thead><tr><th style="width:28px"></th><th>Label</th><th>Type</th><th>Code</th><th>Required</th><th>Data</th><th class="right">Answers</th></tr></thead><tbody id="rows">
        ${f.fields.map(x => `<tr class="is-click" data-id="${x.id}" ${x.type === "HEADING" ? 'style="background:var(--paper)"' : ""}><td>${icon("drag", "i-sm")}</td><td><span class="t-title" ${x.type === "HEADING" ? 'style="text-transform:uppercase;font-size:.75rem;letter-spacing:.05em"' : ""}>${esc(x.label.replace(/\s*\*\s*$/, ""))}</span>${x.help ? `<span class="t-sub">${esc(x.help)}</span>` : ""}</td><td>${TYPE_LABEL[x.type]}</td><td class="code">${esc(x.code)}</td><td>${x.type === "HEADING" ? "" : x.required ? "Yes" : "No"}</td><td>${x.type === "HEADING" ? "" : pill(SENS[x.sensitivity][0], SENS[x.sensitivity][1], true)}</td><td class="right num">${x.type === "HEADING" ? "" : x.values}</td></tr>`).join("")}
        </tbody></table>`;
      sortable($("#rows", box), "tr", async ids => { try { await api("PUT", `/forms/${f.id}/fields-order`, { ids: ids.map(Number) }); toast("Order saved"); } catch (ex) { apiFail(ex); } });
      const fieldForm = x => drawer({ title: x ? "Edit field" : "New field", body: `<div class="form-stack">
          ${field("Label", input("label", x ? x.label : "", 'maxlength="2000"'), { req: true, help: "As shown to applicants, in the form's language." })}
          ${x ? "" : field("Code", input("code", "", 'maxlength="60" placeholder="e.g. Qyteti"'), { req: true, help: "Short name used in exports. Letters, digits, _ and -." })}
          ${field("Type", select("type", Object.entries(TYPE_LABEL), x ? x.type : "TEXT", x && x.values ? "disabled" : ""))}
          ${field("Help text", input("help", x ? x.help : "", 'maxlength="2000"'))}
          <div data-show="HEADING">${field("Text under the heading", rte("info", x && x.info || "", 100))}</div>
          <div data-show="DROPDOWN RADIO">${field("Options", `<textarea class="textarea" name="options" rows="6">${esc(((x && x.options) || []).join("\n"))}</textarea>`, { help: "One per line." })}</div>
          <div data-show="TEXT TEXTAREA EMAIL">${field("Maximum length", input("maxLength", x && x.properties ? x.properties.FP_MaxLength || "" : "", 'type="number" min="1" max="20000"'))}</div>
          <div data-show="FILE">${field("Accepted files", select("accept", [["application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document", "PDF or Word"], ["image/*", "Images"], ["application/pdf,image/*", "PDF or image"]], x && x.properties ? x.properties.FP_FileExtension || "" : ""))}</div>
          <div data-hide="HEADING">${toggle("required", x ? x.required : false, "Required")}</div>
          <div data-hide="HEADING">${field("Data protection", select("sensitivity", [["NONE", "Normal"], ["PII", "Personal data"], ["ENCRYPTED", "Encrypted (passport, ID)"]], x ? x.sensitivity : "NONE", x && x.values ? "disabled" : ""), { help: x && x.values ? "Fixed once there are answers." : "Encrypted fields are masked in the admin and never sent by email." })}</div>
        </div>`,
        foot: `${x && !x.values ? `<button class="btn btn-ghost" data-del style="margin-right:auto">${icon("trash", "i-sm")} Delete</button>` : ""}<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
        onMount(el, o) {
          bindRte(el);
          const sync = () => { const t = $("[name=type]", el).value; $$("[data-show]", el).forEach(d => { d.hidden = !d.dataset.show.split(" ").includes(t); }); $$("[data-hide]", el).forEach(d => { d.hidden = d.dataset.hide === t; }); };
          $("[name=type]", el).onchange = sync; sync();
          $("[data-ok]", el).onclick = async () => {
            const d = A.formData(el), type = d.type;
            if (!d.label.trim()) return $("[name=label]", el).closest(".field").classList.add("is-error");
            const props = Object.assign({}, x && x.properties || {});
            if (["TEXT", "TEXTAREA", "EMAIL"].includes(type)) { if (d.maxLength) props.FP_MaxLength = String(+d.maxLength); else delete props.FP_MaxLength; }
            if (type === "FILE") { props.FP_FileExtension = d.accept; props.FP_ValidateFileExtension = "1"; }
            const body = { label: d.label.trim(), help: d.help.trim() || null, required: type !== "HEADING" && !!d.required, properties: props,
              ...(x && x.values ? {} : { type, sensitivity: type === "HEADING" ? "NONE" : d.sensitivity }),
              options: ["DROPDOWN", "RADIO"].includes(type) ? d.options.split("\n").map(s => s.trim()).filter(Boolean) : null,
              info: type === "HEADING" ? (rteHtml(el, "info") || null) : null };
            if (!x) { if (!/^[\p{L}\w-]{1,60}$/u.test(d.code.trim())) return $("[name=code]", el).closest(".field").classList.add("is-error"); body.code = d.code.trim(); }
            try { await api(x ? "PUT" : "POST", x ? `/forms/${f.id}/fields/${x.id}` : `/forms/${f.id}/fields`, body); o.close(); toast("Saved"); A.render(); } catch (ex) { apiFail(ex); }
          };
          const del = $("[data-del]", el); if (del) del.onclick = async () => { try { await api("DELETE", `/forms/${f.id}/fields/${x.id}`); o.close(); toast("Field deleted"); A.render(); } catch (ex) { apiFail(ex); } };
        } });
      $("#add", box).onclick = () => fieldForm(null);
      $$("tr[data-id]", box).forEach(tr => tr.onclick = e => { if (e.target.closest(".i")) return; fieldForm(f.fields.find(x => x.id === +tr.dataset.id)); });
    }

    if (tab === "settings") {
      const cols = new Set(st.resultColumns || []);
      box.innerHTML = `<div class="card-b form-stack" style="max-width:760px">
        ${field("Title", input("title", f.title, 'maxlength="300"'), { req: true })}
        ${toggle("isOpen", f.isOpen, "Open for applications", "When closed, the apply page says applications are closed.")}
        ${field("Submit button text", input("submitButtonText", st.submitButtonText || "", 'maxlength="100"'))}
        ${field("Thank-you message", rte("thankYouHtml", st.thankYouHtml || "", 140), { help: "Shown after an application is sent." })}
        ${field("Columns in the results list", `<div class="check-list">${f.fields.filter(x => x.type !== "HEADING" && x.sensitivity !== "ENCRYPTED" && x.type !== "FILE").map(x => `<label class="check"><input type="checkbox" name="col" value="${esc(x.code)}" ${cols.has(x.code) ? "checked" : ""}> ${esc(x.label.replace(/\s*\*\s*$/, ""))}</label>`).join("")}</div>`, { help: "Up to 10." })}
        ${field("Wizard steps", `<div class="check-list">${headings.map(h => `<label class="check"><input type="checkbox" name="step" value="${esc(h.code)}" ${stepStarts.has(h.code) ? "checked" : ""}> ${esc(h.label)}</label>`).join("")}</div>`, { help: "Tick the headings that start a new step on the apply page. Unticked headings continue the previous step." })}
        <div><button class="btn btn-primary" id="save">${icon("check", "i-sm")} Save settings</button></div></div>`;
      bindRte(box);
      $("#save", box).onclick = async () => {
        const d = A.formData(box);
        const columns = $$("[name=col]:checked", box).map(x => x.value).slice(0, 10);
        const starts = new Set($$("[name=step]:checked", box).map(x => x.value));
        const steps = []; headings.forEach((h, i) => { if (starts.has(h.code) || i === 0) steps.push([h.code]); else steps[steps.length - 1].push(h.code); });
        try { await api("PUT", `/forms/${f.id}`, { title: d.title.trim(), isOpen: d.isOpen, settings: { submitButtonText: d.submitButtonText.trim() || null, thankYouHtml: rteHtml(box, "thankYouHtml") || null, resultColumns: columns, steps } }); toast("Settings saved"); await A.boot(); A.render(); } catch (ex) { apiFail(ex); }
      };
    }

    if (tab === "actions") {
      box.innerHTML = `<div class="toolbar"><span class="small">DigForm “submit actions”: emails sent after each application. Passport fields are never included. Switched off until the site goes live.</span><button class="btn btn-secondary btn-sm" id="add" style="margin-left:auto">${icon("plus", "i-sm")} Add email</button></div>
        ${f.actions.length ? `<table class="tbl"><thead><tr><th>Email</th><th>To</th><th>Subject</th><th>Status</th></tr></thead><tbody>${f.actions.map(a => `<tr class="is-click" data-a="${a.id}"><td>${a.kind === "NOTIFY" ? "Notify PIPS" : "Confirm to applicant"}</td><td>${esc(a.kind === "NOTIFY" ? a.toAddresses || "—" : `field ${a.toFieldCode || "—"}`)}</td><td>${esc(a.subject)}</td><td>${a.enabled ? pill("On", "ok") : pill("Off", "gray")}</td></tr>`).join("")}</tbody></table>` : `<div class="card-b">${empty("No emails", "No email is sent after an application.")}</div>`}`;
      const emailFields = f.fields.filter(x => x.type === "EMAIL");
      const actForm = a => drawer({ title: a ? "Edit email" : "New email", body: `<div class="form-stack">
          ${field("Type", select("kind", [["NOTIFY", "Notify PIPS (all answers except passport fields)"], ["CONFIRM", "Confirmation to the applicant"]], a ? a.kind : "NOTIFY"))}
          <div data-k="NOTIFY">${field("Send to", input("toAddresses", a ? a.toAddresses : "", 'placeholder="info@pips-ks.org, …"'), { help: "Comma-separated addresses." })}</div>
          <div data-k="CONFIRM">${field("Applicant's email field", select("toFieldCode", emailFields.map(x => [x.code, x.label]), a ? a.toFieldCode : (emailFields[0] || {}).code))}</div>
          ${field("Subject", input("subject", a ? a.subject : "", 'maxlength="300"'), { req: true })}
          ${field("Message", rte("bodyHtml", a ? a.bodyHtml : "", 160), { help: "You can insert answers with [Code], e.g. [Emri]. Encrypted fields stay empty." })}
          ${toggle("enabled", a ? a.enabled : false, "Send this email")}</div>`,
        foot: `${a ? `<button class="btn btn-ghost" data-del style="margin-right:auto">${icon("trash", "i-sm")} Delete</button>` : ""}<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
        onMount(el, o) {
          bindRte(el);
          const sync = () => { const k = $("[name=kind]", el).value; $$("[data-k]", el).forEach(d => { d.hidden = d.dataset.k !== k; }); };
          $("[name=kind]", el).onchange = sync; sync();
          $("[data-ok]", el).onclick = async () => {
            const d = A.formData(el);
            if (!d.subject.trim()) return $("[name=subject]", el).closest(".field").classList.add("is-error");
            const body = { kind: d.kind, toAddresses: d.kind === "NOTIFY" ? d.toAddresses.trim() || null : null, toFieldCode: d.kind === "CONFIRM" ? d.toFieldCode || null : null, subject: d.subject.trim(), bodyHtml: rteHtml(el, "bodyHtml") || "", enabled: d.enabled };
            try { await api(a ? "PUT" : "POST", a ? `/forms/${f.id}/actions/${a.id}` : `/forms/${f.id}/actions`, body); o.close(); toast("Saved"); A.render(); } catch (ex) { apiFail(ex); }
          };
          const del = $("[data-del]", el); if (del) del.onclick = async () => { try { await api("DELETE", `/forms/${f.id}/actions/${a.id}`); o.close(); toast("Deleted"); A.render(); } catch (ex) { apiFail(ex); } };
        } });
      $("#add", box).onclick = () => actForm(null);
      $$("[data-a]", box).forEach(tr => tr.onclick = () => actForm(f.actions.find(a => a.id === +tr.dataset.a)));
    }

    if (tab === "consent") {
      const cur = f.notices.find(n => n.lang === f.lang);
      box.innerHTML = `<div class="card-b form-stack" style="max-width:760px">
        <p class="small" style="margin:0">Applicants must accept this notice to apply. Every application stores the version it accepted, so changing the text publishes a new version.</p>
        ${field(`Notice (${f.lang.toUpperCase()})${cur ? ` · current version ${cur.version}, ${fmtD(cur.publishedAt)}` : ""}`, `<textarea class="textarea" name="text" rows="7">${esc(cur ? cur.text : "")}</textarea>`)}
        <div><button class="btn btn-primary" id="pub">${icon("send", "i-sm")} Publish new version</button></div>
        ${f.notices.length > 1 ? `<h3 style="margin:12px 0 0;font-size:.9rem">Earlier versions</h3><ul class="rev-list">${f.notices.filter(n => n !== cur).map(n => `<li><b>v${n.version}</b> ${n.lang.toUpperCase()} · ${fmtD(n.publishedAt)}<span class="small grow" style="margin-left:8px">${esc(n.text.slice(0, 120))}…</span></li>`).join("")}</ul>` : ""}</div>`;
      $("#pub", box).onclick = async () => {
        const text = $("[name=text]", box).value.trim();
        if (cur && text === cur.text) return toast("The text has not changed.");
        if (text.length < 20) return $("[name=text]", box).closest(".field").classList.add("is-error");
        try { const r = await api("POST", `/forms/${f.id}/notices`, { lang: f.lang, text }); toast(`Version ${r.version} published`); A.render(); } catch (ex) { apiFail(ex); }
      };
    }
  });
})();
