/* School of Politics application: a wizard over the DigForm definition the server embeds (PIPS_PAGE.form).
   Steps and sections follow the form's headings; labels and options are PIPS's own (Albanian or Serbian) and
   are never machine-translated (data-no-i18n). Interface text is English and translated on sq pages. */
(function () {
  const P = window.PIPS, esc = P.esc, icon = P.icon;
  const PG = window.PIPS_PAGE || {};
  const F = PG.form;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const form = $("#wizard");
  const MAX_FILE = 10 * 1024 * 1024;
  const MSG = {
    required: "This field is required.",
    email: "Enter a valid email, like name@example.com.",
    date: "Enter a valid date.",
    option: "Choose one of the options.",
    tooLong: "This answer is too long.",
    format: "Check the format of this answer.",
    fileType: "This file type is not accepted.",
    fileSize: "The file is larger than 10 MB.",
  };

  if (!F) { form.hidden = true; $("#closed").hidden = false; return; }
  if (!F.open) { form.hidden = true; $("#closed").hidden = false; $("#stepper").hidden = true; P.hydrateIcons(); return; }

  let token = PG.formToken;
  const fields = F.steps.flatMap(s => s.sections.flatMap(x => x.fields));
  const byCode = Object.fromEntries(fields.map(f => [f.code, f]));
  const req = f => f.required ? `<span class="req">${esc(F.requiredText || "*")}</span>` : "";
  const fileHint = a => /image/.test(a || "") && !/pdf|word/.test(a || "") ? "JPG, PNG or HEIC, up to 10 MB" : "PDF or Word, up to 10 MB";
  const acceptAttr = a => (a || "").split(",").map(s => s.trim()).map(m => m === "application/msword" ? ".doc" : /wordprocessingml/.test(m) ? ".docx" : m === "application/pdf" ? ".pdf" : m).join(",");

  /* ---------- Render ---------- */
  function fieldHtml(f) {
    const id = "f-" + f.id, lab = `<label for="${id}"><span data-no-i18n>${esc(f.label)}</span>${req(f)}</label>`;
    const help = f.help ? `<span class="help" data-no-i18n>${esc(f.help)}</span>` : "";
    const enc = f.encrypted ? `<span class="enc">${icon("lock")}<span>Stored encrypted.</span></span>` : "";
    const err = `<span class="err-msg" hidden></span>`;
    const ml = f.maxLength ? ` maxlength="${f.maxLength}"` : "";
    const r = f.required ? " required" : "";
    switch (f.type) {
      case "TEXTAREA":
        return `<div class="field field-span q-block" data-code="${esc(f.code)}">${lab}${help}<textarea class="textarea" id="${id}" name="${esc(f.code)}" rows="6"${ml}${r}></textarea>
          <div class="row" style="justify-content:space-between">${err}<span class="counter num" style="margin-left:auto">0${f.maxLength ? " / " + f.maxLength.toLocaleString("en") : ""}</span></div></div>`;
      case "DROPDOWN":
        return `<div class="field" data-code="${esc(f.code)}">${lab}<select class="select" id="${id}" name="${esc(f.code)}"${r}><option value="">Choose one…</option>${(f.options || []).map(o => `<option data-no-i18n>${esc(o)}</option>`).join("")}</select>${help}${err}</div>`;
      case "RADIO":
        return `<div class="field" data-code="${esc(f.code)}"><span class="label" id="${id}-l"><span data-no-i18n>${esc(f.label)}</span>${req(f)}</span>
          <div class="levels" role="radiogroup" aria-labelledby="${id}-l">${(f.options || []).map((o, k) => `<label><input type="radio" name="${esc(f.code)}" value="${esc(o)}" id="${id}-${k}"${r}><span data-no-i18n>${esc(o)}</span></label>`).join("")}</div>${help}${err}</div>`;
      case "FILE":
        return `<div class="field field-span doc-field" data-code="${esc(f.code)}" data-file><span class="label"><span data-no-i18n>${esc(f.label)}</span>${req(f)}</span>
          <div class="dropzone" tabindex="0" role="button" aria-label="${esc(f.label)}"><span data-icon="upload" class="i-lg"></span><b>Drop the file here or click to browse</b><p class="small">${fileHint(f.accept)}</p>
          <input type="file" name="${esc(f.code)}" accept="${esc(acceptAttr(f.accept))}"></div><div class="file-out"></div>${help}${err}</div>`;
      default: {
        const type = f.type === "EMAIL" ? "email" : f.type === "DATE" ? "date" : "text";
        const ac = f.type === "EMAIL" ? ' autocomplete="email"' : f.encrypted ? ' autocomplete="off"' : "";
        return `<div class="field" data-code="${esc(f.code)}">${lab}<input class="input" id="${id}" name="${esc(f.code)}" type="${type}"${ml}${r}${ac}>${help}${enc}${err}</div>`;
      }
    }
  }
  $("#steps").innerHTML = F.steps.map((s, i) => `<fieldset class="wstep" data-step="${i + 1}" hidden>
      <legend class="wstep-title" data-no-i18n>${esc(s.title)}</legend>
      ${s.sections.map((sec, k) => `${k && sec.title ? `<h3 class="sub-h" data-no-i18n>${esc(sec.title)}</h3>` : ""}${sec.info ? `<div class="section-info" data-no-i18n>${sec.info}</div>` : ""}
        ${sec.fields.length ? `<div class="field-row">${sec.fields.map(fieldHtml).join("")}</div>` : ""}`).join("")}
    </fieldset>`).join("");
  const steps = [...$$(".wstep[data-step]", form), $("[data-review]", form)];
  const TOTAL = steps.length;
  const titles = [...F.steps.map(s => s.title), "Review & submit"];
  $$(".dropzone", form).forEach(window.PIPS_dropzone);
  if (F.consent) {
    $("#notice-text").textContent = F.consent.text;
    $("#notice-box").hidden = false; $("#consent-row").hidden = false;
  }
  if (F.submitText) $("#next").dataset.submit = F.submitText;

  /* ---------- Errors ---------- */
  function setError(fld, key) {
    if (!fld) return;
    fld.classList.toggle("is-error", !!key);
    const m = $(".err-msg", fld);
    if (m) { m.hidden = !key; m.textContent = key ? (MSG[key] || MSG.format) : ""; }
  }
  form.addEventListener("input", e => {
    const fld = e.target.closest(".field");
    if (fld && fld.classList.contains("is-error")) setError(fld, null);
    if (e.target.tagName === "TEXTAREA") { const c = $(".counter", fld); if (c) c.textContent = e.target.value.length.toLocaleString("en") + (e.target.maxLength > 0 ? " / " + e.target.maxLength.toLocaleString("en") : ""); }
    dirty = true;
  });
  form.addEventListener("change", e => {
    if (e.target.type !== "file") return;
    const fld = e.target.closest(".field"), file = e.target.files[0];
    setError(fld, file && file.size > MAX_FILE ? "fileSize" : null);
    dirty = true;
  });
  // The drop zone's remove button clears the input; clear a stale error with it.
  form.addEventListener("click", e => { if (e.target.closest(".file-pill .icon-btn")) setError(e.target.closest(".field"), null); });

  function checkField(fld) {
    const f = byCode[fld.dataset.code];
    if (!f) return null;
    if (f.type === "FILE") {
      const file = $("input[type=file]", fld).files[0];
      if (!file) return f.required ? "required" : null;
      return file.size > MAX_FILE ? "fileSize" : null;
    }
    if (f.type === "RADIO") return f.required && !$("input:checked", fld) ? "required" : null;
    const el = $("input,select,textarea", fld), v = el.value.trim();
    if (!v) return f.required ? "required" : null;
    if (f.type === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "email";
    if (f.type === "DATE" && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return "date";
    if (f.maxLength && v.length > f.maxLength) return "tooLong";
    return null;
  }
  function validateStep(n) {
    let first = null;
    $$(".field[data-code]", steps[n - 1]).forEach(fld => { const e = checkField(fld); setError(fld, e); if (e && !first) first = fld; });
    if (n === TOTAL && F.consent && !$("#consent").checked) { $(".consent-help").hidden = false; first = first || $("#consent-row"); }
    if (first) { const el = $("input,select,textarea,.dropzone", first) || first; el.focus({ preventScroll: true }); first.scrollIntoView({ block: "center", behavior: "smooth" }); }
    return !first;
  }
  $("#consent").addEventListener("change", e => { if (e.target.checked) $(".consent-help").hidden = true; });

  /* ---------- Stepper ---------- */
  let cur = 1, dirty = false, sent = false;
  function drawStepper() {
    $("#stepper").innerHTML = titles.map((t, i) => {
      const n = i + 1, st = n < cur ? "is-done" : n === cur ? "is-current" : "";
      return `<button type="button" class="step ${st}" role="listitem" data-go="${n}" ${n > cur ? 'aria-disabled="true"' : ""} ${n === cur ? 'aria-current="step"' : ""}>
        <span class="step-dot num">${n < cur ? icon("check", "i-sm") : n}</span><span class="step-name"${n < TOTAL ? " data-no-i18n" : ""}>${esc(t)}</span></button>`;
    }).join("");
    $$("[data-go]").forEach(b => b.addEventListener("click", () => { const n = +b.dataset.go; if (n < cur) go(n); }));
    const cs = $("#stepper .is-current"); if (cs) $("#stepper").scrollTo({ left: cs.offsetLeft - 16, behavior: "smooth" });
    const pct = Math.round(((cur - 1) / (TOTAL - 1)) * 100);
    $("#prog-pct").textContent = pct + "%";
    $("#prog-bar").style.strokeDashoffset = 169.6 * (1 - pct / 100);
    $("#step-of").textContent = `Step ${cur} of ${TOTAL}`;
  }
  function go(n, focus = true) {
    cur = n;
    steps.forEach((s, i) => s.hidden = i + 1 !== cur);
    $("#back").style.visibility = cur === 1 ? "hidden" : "visible";
    const nx = $("#next");
    nx.innerHTML = cur === TOTAL ? `<span data-no-i18n>${esc(nx.dataset.submit || "")}</span>${nx.dataset.submit ? "" : "Submit application"} ${icon("check")}` : `Continue ${icon("arrow", "i-arrow")}`;
    if (cur === TOTAL) buildReview();
    $("#form-error").hidden = true;
    drawStepper();
    if (focus) {
      const top = $("#stepper").getBoundingClientRect().top + scrollY - 90;
      if (scrollY > top) scrollTo({ top, behavior: "smooth" });
      const lg = steps[cur - 1]; lg.tabIndex = -1; lg.focus({ preventScroll: true });
    }
  }

  /* ---------- Review ---------- */
  function display(f) {
    const fld = $(`.field[data-code="${CSS.escape(f.code)}"]`, form);
    if (!fld) return "";
    if (f.type === "FILE") { const file = $("input[type=file]", fld).files[0]; return file ? file.name : ""; }
    if (f.type === "RADIO") { const c = $("input:checked", fld); return c ? c.value : ""; }
    const v = $("input,select,textarea", fld).value.trim();
    return f.type === "TEXTAREA" && v.length > 220 ? v.slice(0, 220) + "…" : v;
  }
  function buildReview() {
    $("#review").innerHTML = F.steps.map((s, i) => `<section class="review-block"><header><h4><span>${i + 1}.</span> <span data-no-i18n>${esc(s.title)}</span></h4><button class="edit" type="button" data-edit="${i + 1}">Edit</button></header>
      <dl>${s.sections.flatMap(x => x.fields).map(f => { const v = display(f); return `<dt data-no-i18n>${esc(f.label)}</dt><dd data-no-i18n>${v ? esc(v) : '<span class="muted">—</span>'}</dd>`; }).join("")}</dl></section>`).join("");
    $$("[data-edit]").forEach(b => b.addEventListener("click", () => go(+b.dataset.edit)));
  }

  /* ---------- Submit ---------- */
  const GLOBAL = {
    consent: "Please confirm the data-processing consent to submit.",
    tooFast: "Please wait a moment and submit again.",
    expired: "This page has expired. Please reload it and submit again.",
    closed: "Applications are closed at the moment.",
    tooManyParts: "Something went wrong with the upload. Please try again.",
    network: "The application could not be sent. Check your connection and try again.",
    rate: "Too many attempts. Please try again in an hour.",
  };
  function payload() {
    const fd = new FormData();
    fields.forEach(f => {
      const fld = $(`.field[data-code="${CSS.escape(f.code)}"]`, form);
      if (!fld) return;
      if (f.type === "FILE") { const file = $("input[type=file]", fld).files[0]; if (file) fd.append(f.code, file, file.name); }
      else if (f.type === "RADIO") { const c = $("input:checked", fld); if (c) fd.append(f.code, c.value); }
      else fd.append(f.code, $("input,select,textarea", fld).value);
    });
    fd.append("website", $("#hp-website").value);
    fd.append("_t", token || "");
    if (F.consent) { fd.append("_consent", $("#consent").checked ? "1" : ""); fd.append("_notice", String(F.consent.id)); }
    return fd;
  }
  function send(onProgress) {
    return new Promise(resolve => {
      const x = new XMLHttpRequest();
      x.open("POST", `/api/public/forms/${encodeURIComponent(F.key)}/submissions`);
      x.upload.onprogress = e => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
      x.onload = () => { let body = {}; try { body = JSON.parse(x.responseText); } catch (e) { /* empty */ } resolve({ status: x.status, body }); };
      x.onerror = () => resolve({ status: 0, body: {} });
      x.send(payload());
    });
  }
  async function submit() {
    const nx = $("#next"), label = nx.innerHTML;
    nx.disabled = true;
    const busy = p => { nx.innerHTML = `<span class="loader" style="width:18px;height:18px;border-top-color:var(--ink)"></span> <span>Sending</span> <span class="num">${p}%</span>`; };
    busy(0);
    let r = await send(busy);
    if (r.status === 400 && (r.body.error === "tooFast" || r.body.error === "expired")) {
      // Get a fresh token (and wait out the minimum time if needed), then try once more.
      if (r.body.error === "tooFast") await new Promise(res => setTimeout(res, 3000));
      try { token = (await (await fetch(`/api/public/forms/${encodeURIComponent(F.key)}`, { cache: "no-store" })).json()).token; } catch (e) { /* keep */ }
      if (r.body.error === "tooFast") await new Promise(res => setTimeout(res, 3200));
      r = await send(busy);
    }
    nx.disabled = false; nx.innerHTML = label;
    if (r.status === 200 && r.body.ok) return done(r.body);
    if ((r.status === 422 || r.status === 413) && r.body.errors) {
      let firstStep = null;
      Object.entries(r.body.errors).forEach(([code, key]) => {
        const fld = $(`.field[data-code="${CSS.escape(code)}"]`, form);
        setError(fld, key);
        const st = fld && fld.closest(".wstep[data-step]");
        if (st && (firstStep == null || +st.dataset.step < firstStep)) firstStep = +st.dataset.step;
      });
      if (firstStep) { go(firstStep); const fe = $(".field.is-error", steps[firstStep - 1]); fe && fe.scrollIntoView({ block: "center", behavior: "smooth" }); }
      return;
    }
    const key = r.status === 0 ? "network" : r.status === 429 ? "rate" : r.status === 410 ? "closed" : GLOBAL[r.body.error] ? r.body.error : "network";
    if (key === "consent") $(".consent-help").hidden = false;
    const fe = $("#form-error"); fe.textContent = GLOBAL[key]; fe.hidden = false;
  }
  function done(body) {
    sent = true;
    form.hidden = true; $("#stepper").hidden = true;
    $("#done-text").innerHTML = body.thankYouHtml || "";
    if (body.ref) { $("#done-ref").textContent = body.ref; $("#done-ref-row").hidden = false; }
    const d = $("#done"); d.hidden = false; d.focus();
    $("#prog-pct").textContent = "100%"; $("#prog-bar").style.strokeDashoffset = 0;
    scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Nav ---------- */
  $("#back").addEventListener("click", () => go(Math.max(1, cur - 1)));
  $("#next").addEventListener("click", () => {
    if (!validateStep(cur)) return;
    if (cur < TOTAL) return go(cur + 1);
    submit();
  });
  // Nothing is stored on the device (passport details must not stay in the browser): warn before leaving.
  addEventListener("beforeunload", e => { if (dirty && !sent) { e.preventDefault(); e.returnValue = ""; } });

  go(1, false);
  P.hydrateIcons();
})();
