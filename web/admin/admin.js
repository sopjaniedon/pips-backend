/* PIPS Admin — core: API client, sign-in, router, shell, overlays, dashboard.
   Talks to the PIPS API (/api/admin). Nothing is stored in the browser except the session cookie. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const src = p => p || "";
  const slugify = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  const initials = n => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();

  /* ---------- Icons (same stroke style as the public site) ---------- */
  const P = {
    home: '<path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    inbox: '<path d="M4 13h4l2 3h4l2-3h4"/><path d="M5 5h14l1 8v6H4v-6z"/>',
    kanban: '<rect x="4" y="4" width="4" height="16" rx="1"/><rect x="10" y="4" width="4" height="10" rx="1"/><rect x="16" y="4" width="4" height="13" rx="1"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    cycle: '<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    rings: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    cap: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M19 19v2H6"/>',
    doc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    chev: '<path d="m9 18 6-6-6-6"/>',
    chevl: '<path d="m15 18-6-6 6-6"/>',
    chevd: '<path d="m6 9 6 6 6-6"/>',
    sort: '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.01"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    drag: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
    logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
    reply: '<path d="M10 9V5l-7 7 7 7v-4c5 0 8 1.5 11 5-1-6-4-11-11-11z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
    bolt: '<path d="M13 3 4 14h7l-1 7 9-11h-7z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
    italic: '<path d="M11 5h6M7 19h6M14 5l-4 14"/>',
    quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6"/>',
    ul: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    dot: '<circle cx="12" cy="12" r="4"/>'
  };
  const icon = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;

  /* ---------- Dates ---------- */
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const toD = s => s instanceof Date ? s : new Date(s);
  const fmtD = s => { if (!s) return "—"; const d = toD(s); return isNaN(d) ? esc(s) : `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtDT = s => { if (!s) return "—"; const d = toD(s); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const ago = s => {
    if (!s) return "—";
    const m = Math.round((Date.now() - toD(s)) / 60000);
    if (m < 1) return "just now"; if (m < 60) return m + " min ago";
    const h = Math.round(m / 60); if (h < 24) return h + " h ago";
    const d = Math.round(h / 24); return d < 30 ? d + " d ago" : fmtD(s);
  };
  /** Value for <input type="datetime-local"> in local time. */
  const toLocalInput = s => { if (!s) return ""; const d = toD(s); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  const fmtSize = n => n == null ? "" : n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1) + " MB";

  /* ---------- API ---------- */
  let S = null; // bootstrap: user, permissions, csrf, flags, lookups
  class ApiError extends Error { constructor(status, body) { super((body && body.error) || "HTTP " + status); this.status = status; this.body = body || {}; } }
  async function api(method, url, body, opts = {}) {
    const headers = { Accept: "application/json" };
    if (S && S.csrf && method !== "GET") headers["x-csrf-token"] = S.csrf;
    let payload;
    if (body instanceof FormData) payload = body;
    else if (body !== undefined && method !== "GET") { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
    let res;
    try { res = await fetch("/api/admin" + url, { method, headers, body: payload, credentials: "same-origin", cache: "no-store" }); }
    catch (e) { toast("Network error. Check your connection.", null, "bad"); throw new ApiError(0, { error: "network" }); }
    if (opts.raw) { if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => ({}))); return res; }
    const data = res.status === 204 ? null : await res.json().catch(() => ({}));
    if (res.status === 401 && !opts.public) { S = null; renderLogin("Your session has ended. Please sign in again."); throw new ApiError(401, data); }
    if (!res.ok) throw new ApiError(res.status, data);
    return data;
  }
  /** Shows a readable message for common API errors; returns true when handled. */
  function apiFail(e, what = "Could not save") {
    if (!(e instanceof ApiError) || e.status === 401 || e.status === 0) return true;
    const b = e.body || {};
    const msg = e.status === 403 ? "You don't have permission for this." : e.status === 404 ? "Not found (it may have been deleted)."
      : b.error === "inUse" ? "It is still in use, so it can't be deleted." : b.error === "hasValues" ? `Applicants have answered this field (${b.values}), so it can't be changed or removed.`
      : b.error === "exists" || b.error === "codeExists" ? "That already exists." : b.error === "fileType" ? "This file type is not accepted."
      : e.status === 413 ? "The file is too large." : e.status === 429 ? "Too many attempts. Try again later." : `${what} (${b.error || e.status}).`;
    toast(msg, null, "bad");
    return true;
  }
  const can = need => !!S && (Array.isArray(need) ? need : [need]).some(p => S.permissions.includes(p));
  const flag = k => !!(S && S.flags[k]);
  const me = () => S && S.user;
  async function boot() {
    try { S = await api("GET", "/bootstrap", undefined, { public: true }); } catch (e) { S = null; }
    return S;
  }
  const catName = id => { const c = S.lookups.categories.find(x => x.id === id); return c ? (c.name.sq || c.name.en || "#" + id) : "#" + id; };
  const progName = id => { const p = S.lookups.programs.find(x => x.id === id); return p ? (p.name.sq || p.key) : "#" + id; };
  const catByLegacy = l => S.lookups.categories.find(c => c.legacyId === l);

  /* ---------- UI primitives ---------- */
  let toastT;
  function toast(msg, undo, kind) {
    let t = $("#a-toast");
    if (!t) { t = document.createElement("div"); t.id = "a-toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.classList.toggle("is-bad", kind === "bad");
    t.innerHTML = `${icon(kind === "bad" ? "alert" : "check")}<span>${esc(msg)}</span>${undo ? '<button class="btn btn-sm btn-on-ink" type="button" style="margin-left:8px">Undo</button>' : ""}`;
    if (undo) t.querySelector("button").onclick = () => { undo(); t.classList.remove("is-on"); };
    t.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), undo ? 6000 : 3200);
  }
  function scrim(on, onClick) {
    let s = $("#a-scrim");
    if (!s) { s = document.createElement("div"); s.id = "a-scrim"; s.className = "scrim"; document.body.appendChild(s); }
    s.classList.toggle("is-on", on); s.onclick = onClick || null;
  }
  let overlayStack = [];
  function closeTop() { const o = overlayStack.pop(); if (o) o.close(); }
  function overlay(kind, { title, body, foot, wide, onMount, onClose }) {
    const el = document.createElement("div");
    el.className = kind + (wide ? " wide" : ""); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", title.replace(/<[^>]+>/g, ""));
    el.innerHTML = `<div class="drawer-h"><h2>${title}</h2><button class="icon-btn" type="button" data-x aria-label="Close">${icon("x")}</button></div><div class="drawer-b">${body}</div>${foot ? `<div class="drawer-f">${foot}</div>` : ""}`;
    document.body.appendChild(el);
    const prev = document.activeElement;
    const o = { el, close() { el.classList.remove("is-on"); setTimeout(() => el.remove(), 260); overlayStack = overlayStack.filter(x => x !== o); if (!overlayStack.length) scrim(false); onClose && onClose(); prev && prev.focus && prev.focus(); } };
    overlayStack.push(o);
    scrim(true, closeTop);
    requestAnimationFrame(() => { el.classList.add("is-on"); const f = el.querySelector("input:not([type=hidden]),textarea,select,button.btn-primary"); (f || el.querySelector("[data-x]")).focus(); });
    el.querySelector("[data-x]").onclick = () => o.close();
    $$("[data-close]", el).forEach(b => b.onclick = () => o.close());
    onMount && onMount(el, o);
    return o;
  }
  const drawer = opts => overlay("drawer", opts);
  const modal = opts => overlay("modal", opts);
  function confirmBox({ title, text, ok = "Confirm", danger, onOk, extra = "" }) {
    modal({ title, body: `<p style="margin:0;color:var(--text)">${text}</p>${extra}`, foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-ok>${esc(ok)}</button>`,
      onMount(el, o) { el.querySelector("[data-ok]").onclick = () => { const r = onOk && onOk(el); if (r !== false) o.close(); }; } });
  }
  let openMenu = null;
  function menu(anchor, html, onMount) {
    closeMenu();
    const m = document.createElement("div"); m.className = "menu"; m.innerHTML = html; document.body.appendChild(m);
    const r = anchor.getBoundingClientRect();
    const w = m.offsetWidth;
    m.style.top = (r.bottom + scrollY + 6) + "px";
    m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w + scrollX)) + "px";
    openMenu = m; onMount && onMount(m);
    setTimeout(() => document.addEventListener("click", outside, true), 0);
    function outside(e) { if (!m.contains(e.target)) { closeMenu(); document.removeEventListener("click", outside, true); } }
    m.addEventListener("click", e => { if (e.target.closest("button,a")) setTimeout(closeMenu, 0); });
    return m;
  }
  function closeMenu() { if (openMenu) { openMenu.remove(); openMenu = null; } }

  const pill = (text, kind = "gray", nodot) => `<span class="pill pill-${kind}${nodot ? " no-dot" : ""}">${esc(text)}</span>`;
  const STATUS_KIND = { PUBLISHED: "ok", DRAFT: "gray", ACTIVE: "ok", INVITED: "warn", DISABLED: "bad",  Published: "ok", Draft: "gray", Scheduled: "info", Archived: "gray", Open: "ok", Closed: "gray", Active: "ok", Invited: "warn", Recruiting: "gold", Graduated: "gray", Subscribed: "ok", Unsubscribed: "gray", Bounced: "bad", New: "gold", Shortlisted: "info", "Talent pool": "gray", Rejected: "bad", Hired: "ok", new: "gold", open: "info", replied: "ok", spam: "bad", archived: "gray" };
  const statusPill = s => pill(String(s).charAt(0).toUpperCase() + String(s).slice(1).toLowerCase(), STATUS_KIND[s] || "gray");
  const langs = l => `<span class="langs" title="Translations: EN ${l.en}, SQ ${l.sq}, SR ${l.sr}">${["en", "sq", "sr"].map(k => `<span class="${l[k] === "on" ? "on" : l[k] === "part" ? "part" : ""}">${k.toUpperCase()}</span>`).join("")}</span>`;
  const avatar = (name, cls = "", img) => `<span class="avatar ${cls}">${img ? `<img src="${esc(src(img))}" alt="">` : esc(initials(name))}</span>`;
  const field = (label, inner, opts = {}) => `<div class="field ${opts.span ? "field-span" : ""}">${label ? `<label${opts.for ? ` for="${opts.for}"` : ""}>${label}${opts.req ? '<span class="req">*</span>' : ""}</label>` : ""}${inner}${opts.help ? `<span class="help">${opts.help}</span>` : ""}</div>`;
  const input = (name, val, attrs = "") => `<input class="input" name="${name}" value="${esc(val == null ? "" : val)}" ${attrs}>`;
  const select = (name, opts, val, attrs = "") => `<select class="select" name="${name}" ${attrs}>${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`; }).join("")}</select>`;
  const toggle = (name, on, label, sub) => `<label class="toggle"><input type="checkbox" name="${name}" ${on ? "checked" : ""}><span>${label}${sub ? `<small>${sub}</small>` : ""}</span></label>`;
  const formData = root => { const o = {}; $$("[name]", root).forEach(el => { o[el.name] = el.type === "checkbox" ? el.checked : el.value; }); return o; };
  const empty = (title, text, action = "") => `<div class="empty-big"><svg class="ring" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="30" stroke="#E0E0DE" stroke-width="2"/><circle cx="32" cy="32" r="20" stroke="#E0E0DE" stroke-width="2"/><circle cx="32" cy="32" r="8" fill="#FFCC02"/></svg><h3>${title}</h3><p>${text}</p>${action}</div>`;
  const pageHead = (title, sub, actions = "", crumbs) => `<div class="page-head"><div>${crumbs ? `<div class="crumb">${crumbs.map(c => Array.isArray(c) ? `<a href="${c[1]}">${esc(c[0])}</a>` : esc(c)).join(icon("chev", "i-sm"))}</div>` : ""}<h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</div>${actions ? `<div class="actions">${actions}</div>` : ""}</div>`;
  const locked = what => `<div class="card-a">${empty("You don't have access to " + esc(what), "Your role can't open this area. An Administrator can change your role under Users.", `<a class="btn btn-secondary" href="#/">Dashboard</a>`)}</div>`;

  /* Sortable lists by drag (HTML5) */
  function sortable(container, itemSel, onDone) {
    let dragEl = null;
    $$(itemSel, container).forEach(it => {
      it.draggable = true;
      it.addEventListener("dragstart", e => { dragEl = it; it.classList.add("is-drag"); e.dataTransfer.effectAllowed = "move"; });
      it.addEventListener("dragend", () => { it.classList.remove("is-drag"); dragEl = null; onDone($$(itemSel, container).map(x => x.dataset.id)); });
      it.addEventListener("dragover", e => {
        e.preventDefault(); if (!dragEl || dragEl === it) return;
        const r = it.getBoundingClientRect();
        const after = container.classList.contains("people-grid") ? (e.clientX - r.left) > r.width / 2 : (e.clientY - r.top) > r.height / 2;
        it.parentNode.insertBefore(dragEl, after ? it.nextSibling : it);
      });
    });
  }

  /* Tiny RTE (contenteditable) */
  function rte(name, html, minH) {
    return `<div class="rte" data-rte="${name}"><div class="rte-bar" role="toolbar" aria-label="Formatting">
      <button type="button" data-cmd="formatBlock" data-val="p" title="Paragraph">P</button><button type="button" data-cmd="formatBlock" data-val="h2" title="Heading">H2</button><span class="sep"></span>
      <button type="button" data-cmd="bold" title="Bold">${icon("bold", "i-sm")}</button><button type="button" data-cmd="italic" title="Italic">${icon("italic", "i-sm")}</button>
      <button type="button" data-cmd="insertUnorderedList" title="Bulleted list">${icon("ul", "i-sm")}</button><button type="button" data-cmd="formatBlock" data-val="blockquote" title="Quote">${icon("quote", "i-sm")}</button>
      <button type="button" data-cmd="createLink" title="Link">${icon("link", "i-sm")}</button><span class="sep"></span>
      <button type="button" data-cmd="insertImage" title="Insert image from library">${icon("image", "i-sm")}</button></div>
      <div class="rte-body" contenteditable="true" style="${minH ? "min-height:" + minH + "px" : ""}">${html}</div>
      <div class="rte-foot"><span data-wc>0 words</span><button type="button" class="reveal-btn" data-src>HTML</button></div></div>`;
  }
  function bindRte(root) {
    $$("[data-rte]", root).forEach(r => {
      const body = $(".rte-body", r), wc = $("[data-wc]", r);
      const upd = () => { const n = (body.innerText.trim().match(/\S+/g) || []).length; wc.textContent = n + " words · " + Math.max(1, Math.round(n / 220)) + " min read"; };
      upd(); body.addEventListener("input", upd);
      // Source view: legacy blocks carry tables, iframes and classes that are easier to edit as HTML.
      const srcBtn = $("[data-src]", r);
      if (srcBtn) srcBtn.onclick = () => {
        let ta = $("textarea.rte-src", r);
        if (ta) { body.innerHTML = ta.value; ta.remove(); body.hidden = false; srcBtn.textContent = "HTML"; upd(); return; }
        ta = document.createElement("textarea"); ta.className = "textarea rte-src"; ta.rows = 16; ta.spellcheck = false; ta.value = body.innerHTML;
        ta.style.cssText = "font-family:ui-monospace,monospace;font-size:.8rem;border:0;border-radius:0;min-height:" + Math.max(240, body.offsetHeight) + "px";
        body.hidden = true; body.after(ta); srcBtn.textContent = "Visual";
      };
      $$("[data-cmd]", r).forEach(b => b.addEventListener("mousedown", e => {
        e.preventDefault(); const c = b.dataset.cmd;
        if (c === "createLink") { const u = prompt("Link URL"); if (u) document.execCommand(c, false, u); return; }
        if (c === "insertImage") { A.pickMedia(m => { body.focus(); document.execCommand("insertHTML", false, `<img src="${esc(m.url)}" alt="${esc(m.name)}">`); }); return; }
        document.execCommand(c, false, b.dataset.val ? `<${b.dataset.val}>` : null);
      }));
    });
  }

  /** Current HTML of a rich-text editor (visual or HTML source mode). */
  const rteHtml = (root, name) => { const r = $(`[data-rte="${name}"]`, root); if (!r) return null; const ta = $("textarea.rte-src", r); return ta ? ta.value : $(".rte-body", r).innerHTML; };
  const pager = (d, onGo) => {
    const pages = Math.max(1, Math.ceil(d.total / d.pageSize));
    const html = `<div class="pager"><span class="small">${d.total ? `${(d.page - 1) * d.pageSize + 1}–${Math.min(d.total, d.page * d.pageSize)} of ${d.total.toLocaleString("en")}` : "0 results"}</span>
      <div class="row"><button class="btn btn-ghost btn-sm" data-pg="${d.page - 1}" ${d.page <= 1 ? "disabled" : ""}>${icon("chevl", "i-sm")} Previous</button><button class="btn btn-ghost btn-sm" data-pg="${d.page + 1}" ${d.page >= pages ? "disabled" : ""}>Next ${icon("chev", "i-sm")}</button></div></div>`;
    return { html, bind: root => $$("[data-pg]", root).forEach(b => b.onclick = () => onGo(+b.dataset.pg)) };
  };
  const loading = v => { v.innerHTML = `<div class="card-a"><div class="card-b" style="padding:48px;text-align:center"><span class="loader" style="width:22px;height:22px;display:inline-block"></span></div></div>`; };

  /* ---------- Router ---------- */
  const routes = [];
  const route = (re, fn) => routes.push([re, fn]);
  function parseHash() {
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = h.split("?");
    const q = {}; (qs || "").split("&").filter(Boolean).forEach(p => { const [k, v] = p.split("="); q[decodeURIComponent(k)] = decodeURIComponent((v || "").replace(/\+/g, " ")); });
    return { path, q };
  }
  function setQuery(patch, replace = true) {
    const { path, q } = parseHash(); Object.assign(q, patch);
    Object.keys(q).forEach(k => (q[k] === "" || q[k] == null) && delete q[k]);
    const qs = Object.entries(q).map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&");
    const h = "#" + path + (qs ? "?" + qs : "");
    if (replace) { history.replaceState(null, "", h); render(); } else location.hash = h;
  }
  let lastPath = null, renderSeq = 0;
  async function render() {
    closeMenu();
    const { path, q } = parseHash();
    if (path === "/reset") return renderReset(q.token);
    if (!S) return renderLogin();
    if (path === "/login") { location.replace(q.next && /^\/[^/]/.test(q.next) ? q.next : "#/"); return; }
    if (!$(".shell")) renderShell();
    for (const [re, fn] of routes) {
      const m = path.match(re);
      if (!m) continue;
      const view = $("#view"), seq = ++renderSeq;
      const keepScroll = lastPath === path, y = scrollY;
      markNav(path);
      try { await fn(view, m.slice(1), q, () => seq === renderSeq); }
      catch (e) { if (e instanceof ApiError && e.status === 404) view.innerHTML = `<div class="card-a">${empty("Not found", "It may have been deleted.", `<a class="btn btn-secondary" href="#/">Dashboard</a>`)}</div>`; else if (!(e instanceof ApiError)) { console.error(e); view.innerHTML = `<div class="card-a">${empty("Something went wrong", esc(e.message))}</div>`; } }
      if (seq !== renderSeq) return;
      if (!keepScroll) scrollTo(0, 0); else scrollTo(0, y);
      lastPath = path;
      const h1 = $$("h1", view).map(h => h.textContent.trim()).find(Boolean);
      document.title = (h1 ? h1.slice(0, 60) + " · " : "") + "PIPS Admin";
      return;
    }
    $("#view").innerHTML = `<div class="card-a">${empty("Page not found", "This admin page doesn't exist.", `<a class="btn btn-secondary" href="#/">Dashboard</a>`)}</div>`;
  }
  window.addEventListener("hashchange", render);

  /* ---------- Sign in, forgotten password, reset ---------- */
  function loginFrame(inner) {
    document.body.className = "admin";
    const rings = Array.from({ length: 9 }, (_, i) => `<circle cx="280" cy="280" r="${40 + i * 30}" class="${i === 5 ? "g" : ""}" stroke-width="${i === 5 ? 2 : 1}"/>`).join("");
    document.body.innerHTML = `<div class="login">
      <div class="login-art">
        <a href="/" aria-label="Back to the public site"><img class="logo" src="../assets/img/logo-pips-white.png" alt="PIPS"></a>
        <div><h1>PIPS <em>admin</em></h1><p>Website content, School of Politics applications and the contact inbox of pips-ks.org.</p></div>
        <p class="small" style="color:var(--on-ink-faint)">Every access to applicant data is recorded.</p>
        <svg class="login-rings" viewBox="0 0 560 560" aria-hidden="true">${rings}</svg>
      </div>
      <div class="login-form"><div class="login-card" id="login-card">${inner}</div></div></div>`;
    return $("#login-card");
  }
  function renderLogin(notice) {
    const c = loginFrame(`<h2>Sign in</h2><p class="muted">Staff accounts only.</p>
      ${notice ? `<div class="callout warn" style="margin-bottom:14px">${icon("alert", "i-sm")}<span>${esc(notice)}</span></div>` : ""}
      <form id="lf" novalidate>
        ${field("Email or username", `<input class="input" id="l-login" autocomplete="username" required>`, { for: "l-login" })}
        ${field("Password", `<input class="input" id="l-pass" type="password" autocomplete="current-password" required>`, { for: "l-pass" })}
        <p class="help err" id="l-err" hidden style="color:var(--red)"></p>
        <div class="row" style="justify-content:flex-end"><a href="#" id="forgot" class="small">Forgot password?</a></div>
        <button class="btn btn-primary btn-block" type="submit">Sign in ${icon("chev")}</button>
      </form>`);
    $("#forgot").onclick = e => { e.preventDefault(); renderForgot(); };
    $("#l-login").focus();
    $("#lf").onsubmit = async e => {
      e.preventDefault();
      const login = $("#l-login").value.trim(), password = $("#l-pass").value, err = $("#l-err");
      if (!login || !password) { err.textContent = "Enter your email and password."; err.hidden = false; return; }
      const btn = $("#lf button[type=submit]"); btn.disabled = true;
      try {
        await api("POST", "/auth/login", { login, password }, { public: true });
        await boot();
        document.body.innerHTML = "";
        const { path, q } = parseHash();
        if (path === "/login" && q.next && /^\/[^/]/.test(q.next)) { location.href = q.next; return; }
        if (!location.hash || location.hash === "#" || path === "/login") history.replaceState(null, "", "#/");
        render();
      } catch (ex) {
        btn.disabled = false;
        err.textContent = ex.status === 429 ? "Too many attempts. Wait 15 minutes and try again." : "Email or password is not correct, or the account is not active yet.";
        err.hidden = false; $("#l-pass").value = ""; $("#l-pass").focus();
      }
    };
  }
  function renderForgot() {
    const c = loginFrame(`<button class="btn btn-ghost btn-sm" type="button" id="back" style="margin-left:-12px">${icon("chevl")} Back</button>
      <h2 style="margin-top:8px">Reset your password</h2><p class="muted">We'll email you a link to set a new password. The link is valid for one hour.</p>
      <form id="ff" novalidate>${field("Email", `<input class="input" id="f-email" type="email" autocomplete="email" required>`, { for: "f-email" })}
      <button class="btn btn-primary btn-block" type="submit">Send link</button></form><div id="f-done"></div>`);
    $("#back").onclick = () => renderLogin();
    $("#ff").onsubmit = async e => {
      e.preventDefault();
      const email = $("#f-email").value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) { $("#f-email").closest(".field").classList.add("is-error"); return; }
      try { await api("POST", "/auth/forgot", { email }, { public: true }); } catch (ex) { /* same answer either way */ }
      $("#ff").hidden = true;
      $("#f-done", c).innerHTML = `<div class="callout">${icon("mail", "i-sm")}<span>If an account exists for <b>${esc(email)}</b>, a link is on its way.</span></div>`;
    };
  }
  const PW_REASON = { tooShort: "Use at least 12 characters.", tooLong: "Use at most 200 characters.", containsName: "Don't use your name or email in the password.", weak: "Choose a less predictable password." };
  function renderReset(token) {
    const c = loginFrame(`<h2>Choose a password</h2><p class="muted">At least 12 characters. A short sentence works well.</p>
      <form id="rf" novalidate>
        ${field("New password", `<input class="input" id="r-p1" type="password" autocomplete="new-password" required>`, { for: "r-p1" })}
        ${field("Repeat password", `<input class="input" id="r-p2" type="password" autocomplete="new-password" required>`, { for: "r-p2" })}
        <p class="help err" id="r-err" hidden style="color:var(--red)"></p>
        <button class="btn btn-primary btn-block" type="submit">Save password</button></form>`);
    $("#r-p1").focus();
    $("#rf").onsubmit = async e => {
      e.preventDefault();
      const p1 = $("#r-p1").value, p2 = $("#r-p2").value, err = $("#r-err");
      const fail = m => { err.textContent = m; err.hidden = false; };
      if (p1.length < 12) return fail(PW_REASON.tooShort);
      if (p1 !== p2) return fail("The two passwords are different.");
      try {
        await api("POST", "/auth/reset", { token: token || "", password: p1 }, { public: true });
        history.replaceState(null, "", "#/");
        renderLogin(); $(".login-card h2").insertAdjacentHTML("afterend", `<div class="callout" style="margin:8px 0 14px">${icon("check", "i-sm")}<span>Password saved. Sign in with it now.</span></div>`);
      } catch (ex) {
        if (ex.body && ex.body.error === "password") return fail(PW_REASON[ex.body.reason] || "Choose another password.");
        fail("This link is invalid or has expired. Ask for a new one from the sign-in page.");
      }
    };
  }
  async function signOut() {
    try { await api("POST", "/auth/logout"); } catch (e) { /* already signed out */ }
    S = null; history.replaceState(null, "", location.pathname);
    document.body.innerHTML = ""; renderLogin();
  }

  /* ---------- Shell ---------- */
  // [href, icon, label, permission(s), flag]
  const NAV = [
    { label: null, items: [["#/", "home", "Dashboard", null]] },
    { label: "School of Politics", items: [
      ["#/applications", "inbox", "Applications", "applications.view"],
      ["#/forms", "list", "Application forms", "forms.manage"],
      ["#/extra/stages", "kanban", "Stages", "applications.view", "applications.stages"],
      ["#/extra/generations", "rings", "Generations & alumni", "content.edit", "sop.generations"],
    ] },
    { label: "Website content", items: [
      ["#/articles", "doc", "Articles", ["content.edit", "content.translate_en"]],
      ["#/blocks", "layout", "Text blocks", ["content.edit", "content.translate_en"]],
      ["#/categories", "tag", "Categories & programs", "content.edit"],
      ["#/media", "image", "Media library", "content.edit"],
      ["#/extra/newsletter", "send", "Newsletter", "content.edit", "newsletter"],
      ["#/extra/careers", "brief", "Careers", "content.edit", "careers"],
    ] },
    { label: "Organisation", items: [
      ["#/inbox", "mail", "Inbox", "contact.view", null, () => (S.counts && S.counts.inbox) || 0],
    ] },
    { label: "System", items: [
      ["#/users", "shield", "Users & roles", "users.manage"],
      ["#/settings", "cog", "Settings", ["settings.manage", "redirects.manage"]],
      ["#/audit", "history", "Audit log", "audit.view"],
      ["#/flags", "flag", "Feature flags", "flags.manage"],
    ] },
  ];
  const navVisible = it => (it[3] == null || can(it[3])) && (!it[4] || flag(it[4]));
  function navHTML() {
    return NAV.map(g => { const items = g.items.filter(navVisible); return items.length ? `<div class="side-group">${g.label ? `<div class="side-label">${g.label}</div>` : ""}${items.map(([href, ic, label, , , count]) => {
      const n = count ? count() : 0;
      return `<a class="side-link" href="${href}" data-nav="${href}">${icon(ic)}<span>${label}</span>${n ? `<span class="count">${n}</span>` : ""}</a>`;
    }).join("")}</div>` : ""; }).join("");
  }
  const ROLE_NAME = { administrator: "Administrator", editor: "Editor", translator_en: "Translator (English)" };
  const roleLabel = () => me().isSuperUser ? "Host" : me().roles.map(r => ROLE_NAME[r] || r).join(", ") || "No role";
  function renderShell() {
    document.body.className = "admin";
    const u = me();
    document.body.innerHTML = `<div class="shell">
      <aside class="side" id="side" aria-label="Admin navigation">
        <a class="side-brand" href="#/"><img src="../assets/img/logo-pips-white.png" alt="PIPS"><span>Admin</span></a>
        <nav class="side-nav" id="side-nav">${navHTML()}</nav>
        <div class="side-foot"><a href="/" target="_blank" rel="noopener">${icon("external")}<span>View public site</span></a></div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="icon-btn top-burger" id="burger" aria-label="Open menu">${icon("menu")}</button>
          ${can(["content.edit", "content.translate_en"]) ? `<form class="top-search" id="top-search" role="search">${icon("search")}<input type="search" placeholder="Search articles…" aria-label="Search articles" style="border:0;background:none;outline:none;flex:1;min-width:0;font:inherit;color:inherit"></form>` : `<span class="grow"></span>`}
          <div class="top-actions">
            ${can("content.edit") ? `<a class="btn btn-primary btn-sm hide-sm" href="#/articles/new">${icon("plus", "i-sm")} New article</a>` : ""}
            <button class="me" id="me" aria-label="Account menu">${avatar(u.displayName, "ink")}<div><b>${esc(u.displayName)}</b><small>${esc(roleLabel())}</small></div>${icon("chevd", "i-sm")}</button>
          </div>
        </header>
        <main class="content" id="main"><div class="content-in" id="view"></div></main>
      </div></div>`;
    $("#burger").onclick = () => { $("#side").classList.add("is-open"); scrim(true, () => { $("#side").classList.remove("is-open"); scrim(false); }); };
    $("#side-nav").addEventListener("click", e => { if (e.target.closest("a") && innerWidth <= 1024) { $("#side").classList.remove("is-open"); scrim(false); } });
    const ts = $("#top-search"); if (ts) ts.onsubmit = e => { e.preventDefault(); const v = $("input", ts).value.trim(); location.hash = "#/articles" + (v ? "?q=" + encodeURIComponent(v) : ""); };
    $("#me").onclick = e => menu(e.currentTarget, `<div class="menu-h"><b>${esc(u.displayName)}</b><small>${esc(u.email)}</small></div>
      <a href="#/account">${icon("key", "i-sm")} My account</a><a href="/" target="_blank" rel="noopener">${icon("external", "i-sm")} View public site</a>
      <button type="button" data-out>${icon("logout", "i-sm")} Sign out</button>`, m => { $("[data-out]", m).onclick = signOut; });
    refreshCounts();
  }
  async function refreshCounts() {
    if (!can("contact.view")) return;
    try { const d = await api("GET", "/dashboard"); S.counts = { inbox: d.inbox ? d.inbox.unread : 0 }; refreshNav(); } catch (e) { /* ignore */ }
  }
  function refreshNav() { const n = $("#side-nav"); if (n) { n.innerHTML = navHTML(); markNav(parseHash().path); } }
  function markNav(path) {
    let best = null;
    $$("[data-nav]").forEach(a => { const h = a.dataset.nav.slice(1); if ((h === "/" && path === "/") || (h !== "/" && (path === h || path.startsWith(h + "/")))) if (!best || h.length > best.dataset.nav.length - 1) best = a; });
    $$("[data-nav]").forEach(a => { a.classList.toggle("is-active", a === best); if (a === best) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }

  /* ---------- Media picker (images from the library, with upload) ---------- */
  function pickMedia(cb, type = "image") {
    modal({ title: "Choose an image", wide: true, body: `<div class="toolbar" style="padding:0 0 12px"><input class="input" id="mp-q" type="search" placeholder="Search file names…" style="max-width:280px"><label class="btn btn-secondary btn-sm" style="margin-left:auto">${icon("upload", "i-sm")} Upload<input type="file" id="mp-up" accept="image/*" multiple hidden></label></div><div class="media-grid" id="mp-grid"></div>`,
      async onMount(el, o) {
        const load = async () => {
          const d = await api("GET", `/media?type=${type}&pageSize=60&q=${encodeURIComponent($("#mp-q", el).value)}`);
          $("#mp-grid", el).innerHTML = d.items.map(m => `<button type="button" class="media-tile" data-id="${m.id}">${m.thumb ? `<img src="${esc(m.thumb)}" alt="" loading="lazy">` : icon("doc")}<span>${esc(m.name)}</span></button>`).join("") || empty("No images", "Upload one with the button above.");
          $$("[data-id]", el).forEach(b => b.onclick = () => { const m = d.items.find(x => x.id === +b.dataset.id); o.close(); cb(m); });
        };
        let t; $("#mp-q", el).oninput = () => { clearTimeout(t); t = setTimeout(load, 250); };
        $("#mp-up", el).onchange = async e => { const fd = new FormData(); [...e.target.files].forEach(f => fd.append("files", f, f.name)); try { await api("POST", "/media", fd); toast("Uploaded"); load(); } catch (ex) { apiFail(ex, "Upload failed"); } };
        load();
      } });
  }

  /* ---------- Dashboard ---------- */
  route(/^\/$/, async (v, _, __, live) => {
    loading(v);
    const d = await api("GET", "/dashboard");
    if (!live()) return;
    if (d.inbox) { S.counts = { inbox: d.inbox.unread }; refreshNav(); }
    const stat = (n, l, href) => `<a class="stat" href="${href}"><b class="num">${Number(n).toLocaleString("en")}</b><span>${l}</span></a>`;
    v.innerHTML = `${pageHead(`Welcome, ${esc(me().displayName.split(" ")[0])}`, esc(roleLabel()))}
      <div class="stats">${[
        ...(d.applications || []).filter(f => f.isOpen).map(f => stat(f.total, `${esc(f.title)} · ${f.last30} in the last 30 days`, `#/applications?form=${f.id}`)),
        d.inbox ? stat(d.inbox.unread, "Unread messages", "#/inbox") : "",
        d.content ? stat(d.content.published, "Published articles", "#/articles?status=PUBLISHED") : "",
        d.content ? stat(d.content.drafts, "Drafts", "#/articles?status=DRAFT") : "",
        d.content ? stat(d.content.missingEnglish, "Published without English", "#/articles?missing=en") : "",
      ].join("")}</div>
      <div class="g g-2" style="margin-top:20px">
        ${d.content ? `<div class="card-a"><div class="card-h"><h2>Recently edited</h2><div class="actions"><a class="btn btn-ghost btn-sm" href="#/articles">All articles</a></div></div><div class="card-b tight">${d.content.recent.map(a => `<a class="task" href="#/articles/${a.id}"><span class="ti">${icon("doc", "i-sm")}</span><span><b>${esc(a.title.sq || a.title.en || "#" + a.id)}</b><small>${a.status === "DRAFT" ? "Draft · " : ""}${ago(a.updatedAt)}</small></span><span class="go">${icon("chev", "i-sm")}</span></a>`).join("")}</div></div>` : ""}
        ${d.audit ? `<div class="card-a"><div class="card-h"><h2>Recent activity</h2><div class="actions"><a class="btn btn-ghost btn-sm" href="#/audit">Audit log</a></div></div><div class="card-b"><ul class="feed">${d.audit.map(a => `<li><span class="fi ${/^submission\.(reveal|export|file)/.test(a.action) ? "gold" : ""}">${icon(/^submission/.test(a.action) ? "lock" : /^auth/.test(a.action) ? "key" : "edit")}</span><div><p><b>${esc(a.actor || "System")}</b> ${esc(auditLabel(a.action))}</p><small>${esc(a.entityType)}${a.entityId ? " #" + esc(a.entityId) : ""} · ${ago(a.at)}</small></div></li>`).join("")}</ul></div></div>` : ""}
      </div>`;
  });

  const AUDIT_LABEL = {
    "auth.login": "signed in", "auth.logout": "signed out", "auth.login_failed": "failed to sign in", "auth.password_set": "set a password", "auth.password_changed": "changed the password", "auth.reset_requested": "asked for a password reset",
    "submission.view": "viewed an application", "submission.print": "printed an application", "submission.list": "listed applications", "submission.reveal": "revealed passport details", "submission.export": "exported applications",
    "submission.file": "opened an applicant's file", "submission.edit": "edited an application", "submission.delete": "deleted an application", "submission.delete_all": "deleted all applications", "submission.create": "submitted an application",
    "article.create": "created an article", "article.update": "edited an article", "article.translation": "edited a translation", "article.delete": "deleted an article", "article.restore": "restored an article version", "article.cover": "changed a cover image",
    "contact.create": "sent a contact message", "contact.view": "read a message", "htmlblock.update": "edited a text block", "htmlblock.restore": "restored a text block",
  };
  const auditLabel = a => AUDIT_LABEL[a] || a.replace(/[._]/g, " ");

  /* ---------- Features that are not part of this version (flags) ---------- */
  route(/^\/extra\/([\w-]+)$/, (v) => {
    v.innerHTML = `${pageHead("Not part of this version", "")}<div class="card-a">${empty("This feature is switched on but not built yet", "It was shown in the design prototype only. The old site (DNN) did not have it, and this release keeps exactly the old functions. Switch the flag off under Feature flags.", can("flags.manage") ? `<a class="btn btn-secondary" href="#/flags">Feature flags</a>` : "")}</div>`;
  });

  /* ---------- Expose ---------- */
  window.A = {
    get S() { return S; }, api, apiFail, ApiError, can, flag, me, boot, catName, progName, catByLegacy, roleLabel, ROLE_NAME, auditLabel,
    $, $$, esc, src, slugify, initials, icon, pill, statusPill, avatar, field, input, select, toggle, formData, empty, pageHead, locked, loading, pager,
    toast, drawer, modal, confirmBox, menu, closeMenu, sortable, rte, bindRte, rteHtml, route, render, setQuery, parseHash, refreshNav, refreshCounts, pickMedia,
    fmtD, fmtDT, ago, toD, toLocalInput, fmtSize, STATUS_KIND,
  };
  document.addEventListener("DOMContentLoaded", async () => { await boot(); render(); });
})();
