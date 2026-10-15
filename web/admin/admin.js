/* PIPS Admin — core: store, auth, router, shell, overlays, dashboard.
   Prototype only: no server. State lives in localStorage ("pips-admin-v1"). */
(function () {
  "use strict";
  const D = window.PIPS_DATA, S0 = window.PIPS_ADMIN_SEED;
  const KEY = "pips-admin-v1", SESSION = "pips-admin-session";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const src = p => !p ? "" : /^(https?:|data:|blob:|\.\.\/)/.test(p) ? p : "../" + p;
  const slugify = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  const initials = n => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const uid = p => (p || "x") + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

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
  const TODAY = new Date(S0.TODAY);
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const toD = s => s instanceof Date ? s : new Date(String(s).length <= 10 ? s + "T12:00" : s);
  const fmtD = s => { if (!s) return "—"; const d = toD(s); return isNaN(d) ? esc(s) : `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtDT = s => { if (!s) return "—"; const d = toD(s); return `${d.getDate()} ${MON[d.getMonth()]}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const ago = s => {
    if (!s) return "never";
    const d = toD(s), m = Math.round((TODAY - d) / 60000);
    if (m < 1) return "just now"; if (m < 60) return m + " min ago";
    const h = Math.round(m / 60); if (h < 24) return h + " h ago";
    const dd = Math.round(h / 24); if (dd === 1) return "yesterday"; if (dd < 30) return dd + " days ago";
    return fmtD(s);
  };
  const daysTo = s => Math.ceil((toD(s) - TODAY) / 86400000);
  const nowISO = () => { const d = new Date(TODAY.getTime() + (Date.now() - BOOT)); return d.toISOString().slice(0, 16); };
  const BOOT = Date.now();

  /* ---------- Initial state ---------- */
  const PHOTOS = ["2024-12-graduation-ceremony-gen22.jpg", "2025-10-school-seminar-v-transitional-justice.jpg", "2025-11-world-forum-democracy-strasbourg-gen23.jpg", "2025-12-policy-pitch-night.jpg", "2026-04-meeting-24th-generation.jpg", "2026-04-school-seminar-i-democracy-statehood.jpg", "2026-06-regional-seminar-transitional-justice.jpg", "2026-06-school-seminar-ii-public-policy-brezovica.jpg", "2026-07-roundtable-responsible-reporting.jpg", "2026-07-school-seminar-iii-peace-diplomacy-security.jpg", "2026-09-finnish-delegation-dialogue.jpg", "2026-09-multiparty-youth-dialogue-gjakova.jpg", "2026-09-school-seminar-iv-political-communication.jpg"];

  function langMeta(i, type) {
    // Deterministic translation status so the demo shows a realistic mix.
    const sq = i % 5 === 3 ? "part" : i % 7 === 6 ? "off" : "on";
    const sr = i < 2 ? "part" : i % 4 === 0 ? "on" : "off";
    return { en: "on", sq, sr };
  }
  function meta(item, i, type) {
    const by = ["u2", "u2", "u1", "u3"][i % 4];
    return Object.assign({}, item, {
      id: item.id || slugify(item.title), status: "Published", langs: langMeta(i, type), by,
      updated: item.iso ? item.iso + "T10:00" : "2026-01-01T10:00", views: Math.max(40, 2400 - i * 97 + (i * 37) % 300),
      featured: type === "activities" && i < 3, newsFeatured: type === "activities" && (item.category === "Press" || i < 2)
    });
  }

  function initialState(source) {
    const acts = D.activities.map((a, i) => meta(a, i, "activities"));
    // two drafts / scheduled to show states
    acts.unshift(Object.assign(meta({
      id: "sop-seminar-v-2026", title: "School of Politics Seminar V: Political Communication and the Challenges of Populism and Disinformation",
      category: "Seminar", program: "sop", date: "9 Oct 2026", iso: "2026-10-09", year: 2026, location: "Pristina",
      excerpt: "Generation 24's final seminar of the year looked at populism, disinformation and how political communication can strengthen rather than erode trust.",
      body: ["Generation 24 met for the fifth and final seminar of the 2026 programme, focused on political communication and the challenges of populism and disinformation.", "Draft — photos from the seminar to be added before publishing."],
      image: "assets/img/photos/2026-09-school-seminar-iv-political-communication.jpg", gallery: [], donors: ["Council of Europe", "Demo Finland", "Konrad-Adenauer-Stiftung"]
    }, 0, "activities"), { status: "Draft", langs: { en: "on", sq: "off", sr: "off" }, updated: "2026-10-10T17:20", by: "u2", views: 0 }));
    const res = D.research.map((r, i) => meta(r, i, "research"));
    const pubs = D.publications.map((p, i) => meta(p, i, "publications"));
    pubs.unshift(Object.assign(meta({ id: "annual-report-2025", title: "PIPS Annual Report 2025", kind: "Annual Report", year: 2025, date: "Nov 2026", iso: "2026-11-02", summary: "A year of the School of Politics, quality governance monitoring and regional dialogue, with audited financial statements.", pdf: null, cover: null }, 0, "publications"), { status: "Scheduled", publishAt: "2026-11-02T09:00", langs: { en: "on", sq: "on", sr: "off" }, by: "u1", views: 0 }));

    const media = [];
    PHOTOS.forEach((f, i) => media.push({ id: "md" + i, name: f, url: "assets/img/photos/" + f, type: "image", size: (1.1 + (i % 5) * .37).toFixed(1) + " MB", dims: "1600 × 1067", folder: f.slice(0, 7), alt: i % 4 === 2 ? "" : f.replace(/^\d{4}-\d{2}-/, "").replace(/\.\w+$/, "").replace(/-/g, " ").replace(/^./, c => c.toUpperCase()), uploaded: f.slice(0, 7) + "-15", by: "u2" }));
    D.donors.filter(d => d.logo).forEach((d, i) => media.push({ id: "ml" + i, name: d.logo.split("/").pop(), url: d.logo, type: "logo", size: (40 + i * 13) + " KB", dims: "—", folder: "partners", alt: d.name + " logo", uploaded: "2026-08-01", by: "u5" }));
    D.research.concat(D.publications).filter(r => r.pdf).slice(0, 10).forEach((r, i) => media.push({ id: "mp" + i, name: slugify(r.title).slice(0, 40) + ".pdf", url: r.pdf, type: "pdf", size: (0.6 + (i % 4) * .5).toFixed(1) + " MB", dims: (8 + i * 3) + " pages", folder: "documents", alt: r.title, uploaded: r.iso, by: "u2" }));

    const s = {
      v: 1,
      apps: clone(S0.applications), cycle: clone(S0.cycle), pastCycles: clone(S0.pastCycles), templates: clone(S0.templates),
      content: { activities: acts, research: res, publications: pubs },
      generations: clone(D.generations).map(g => Object.assign(g, { status: g.year === 2026 ? "Active" : g.year === 2027 ? "Recruiting" : "Graduated" })),
      staff: clone(D.staff).map((p, i) => Object.assign({ id: "st" + i, visible: true }, p)),
      board: clone(D.board).map((p, i) => Object.assign({ id: "bd" + i, visible: true, bio: null }, p)),
      associates: clone(D.associates).map((p, i) => Object.assign({ id: "as" + i, visible: true }, p)),
      donors: clone(D.donors).map((d, i) => Object.assign({ id: "dn" + i, visible: true, sop: ["Council of Europe – Schools of Political Studies", "Demo Finland", "Konrad-Adenauer-Stiftung Kosovo"].includes(d.name) }, d)),
      positions: clone(S0.positions), jobApps: clone(S0.jobApps), messages: clone(S0.messages), subscribers: clone(S0.subscribers), subscriberTotal: S0.subscriberTotal,
      alumni: clone(S0.alumni), users: clone(S0.users), audit: clone(S0.audit), notifications: clone(S0.notifications), media,
      taxonomies: {
        researchTopics: ["Energy", "Transitional Justice", "Rule of Law", "EU Integration", "Digital Governance", "Gender & Disinformation", "Governance"],
        researchTypes: ["Policy Brief", "Research Paper", "Report"],
        activityCategories: ["Seminar", "Regional Event", "Press"],
        publicationTypes: ["Annual Report", "Brochure", "Newsletter Archive", "Strategy", "Open Call"],
        alumniBackgrounds: clone(S0.alumniBackgrounds),
        programs: D.programs.map(p => p.name)
      },
      home: {
        hero: "rings", headline: "24 generations of Kosovo's leaders. One table.",
        lede: "PIPS is an independent institute in Prishtina. We bring young politicians from every party to the same table through the School of Politics, and publish research on Kosovo's democracy, energy and European future.",
        ctaLabel: "Apply to the School of Politics", ctaLink: "/school-of-politics/apply",
        stats: [["2004", "Independent institute in Prishtina since"], ["24", "Generations of the School of Politics"], ["800+", "Alumni across parties, media and civil society"], ["30", "Seats at the table, every generation"]],
        sections: [["Hero", true], ["Impact ledger", true], ["Latest activities", true], ["Research & publications", true], ["School of Politics teaser", true], ["Donor strip", true], ["Newsletter band", true]],
        banner: { on: true, text: "Applications for Generation 25 are open until 15 November 2026.", link: "/school-of-politics/apply" }
      },
      sopPage: {
        generationLabel: "Generation 24, active since 2003", applyLabel: "Applications for Generation 25 open until 15 Nov 2026",
        glance: [["5", "seminars this year"], ["1", "study visit to Strasbourg (World Forum for Democracy)"], ["30", "participants from every party and sector"]],
        founder: "", seminars: clone((D.generations.find(g => g.year === 2026) || {}).seminars || [])
      },
      settings: {
        siteName: "Prishtina Institute for Political Studies", address: D.contact.address, phone: D.contact.phone, email: D.contact.emails[0], sopEmail: D.contact.emails[1],
        facebook: D.contact.facebook, twitter: D.contact.twitter, linkedin: "", instagram: "",
        languages: { en: true, sq: true, sr: true }, defaultLang: "en", serbianScript: "Latin", fallback: true,
        newsletter: "Brevo", newsletterConnected: true, maps: "Google Maps embed", analytics: "Plausible (cookieless)", captcha: "Cloudflare Turnstile",
        careersAutoArchive: true, newsSource: "flag", retention: 24, maintenance: false, require2fa: true, sessionHours: 8
      }
    };
    s.source = "demo";
    return s;
  }

  let state;
  function load() {
    try { state = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { state = null; }
    if (!state || state.v !== 1) state = initialState();
    importPublicSubmissions();
  }
  let saveT, warned = false;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch (e) { if (!warned) { warned = true; toast("Couldn't save changes in this browser (storage full)"); } }
    }, 120);
  }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) {} state = initialState(); save(); }

  /* Applications submitted on the public prototype (apply.html) land here. */
  function importPublicSubmissions() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem("pips-public-submissions") || "[]"); } catch (e) {}
    let added = 0;
    list.forEach(sub => {
      if (state.apps.some(a => a.ref === sub.ref)) return;
      const f = sub.fields || {}, g = sub.groups || {};
      const edu = [];
      [["edu_phd", "PhD"], ["edu_post", "Postgraduate"], ["edu_bachelor", "Bachelor's"]].forEach(([k, lvl]) => (g[k] || []).forEach(e => { if (Object.values(e).some(Boolean)) edu.push({ level: lvl, institution: e.institution, field: e.field, title: e.title, start: e.start, end: e.end || "Ongoing" }); }));
      const langs = {};
      ["English", "Albanian", "Serbian", "Turkish"].forEach(l => { const v = f["lang_" + l.toLowerCase()]; langs[l] = v && v !== "None" ? v : ""; });
      (g.lang_other || []).forEach(o => { if (o.language) langs[o.language] = o.level || ""; });
      state.apps.unshift({
        id: uid("a"), ref: sub.ref, stage: "new", starred: false, unread: true, submitted: sub.at || nowISO(), assigned: null, tags: ["From public site"], sector: "—",
        f: { name: f.name, surname: f.surname, dob: f.dob, pob: f.pob, nationality: f.nationality, gender: f.gender || "Prefer not to say", passport: f.passport, passport_authority: f.passport_authority, passport_issue: f.passport_issue, passport_expiry: f.passport_expiry, address: f.address, city: f.city, state: f.state, phone: f.phone, email: f.email, heard: f.heard },
        education: edu, work: (g.work || []).filter(w => w.place || w.position).map(w => ({ org: w.place, position: w.position, years: w.years, period: [w.start, w.end].filter(Boolean).join(" – ") })),
        activities: (g.act || []).filter(a => a.org || a.role), languages: langs, answers: [f.q0, f.q1, f.q2, f.q3].map(x => x || ""),
        documents: (sub.files || []).map(x => ({ kind: x.kind, name: x.name, size: x.size || "" })), reviews: [],
        timeline: [{ at: sub.at || nowISO(), by: null, type: "submitted", text: "Application submitted on pips-ks.org (public prototype)" }]
      });
      added++;
    });
    if (added) { state.notifications.unshift({ at: nowISO(), text: `${added} application${added > 1 ? "s" : ""} received from the public site`, link: "#/applications?stage=new", unread: true, icon: "file" }); save(); }
  }

  /* ---------- Session & permissions ---------- */
  const ROLE_COL = { "Administrator": 1, "SOP Coordinator": 2, "Editor": 3, "Reviewer": 4, "Developer": 5 };
  let session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION) || "null"); } catch (e) {}
  const me = () => state.users.find(u => u.id === (session && session.uid)) || state.users[0];
  const role = () => (session && session.role) || me().role;
  function can(row, need = "R") {
    const r = S0.permissions.find(p => p[0] === row); if (!r) return true;
    const v = r[ROLE_COL[role()] || 1];
    return need === "F" ? v === "F" : v !== "-";
  }
  const userName = id => { const u = state.users.find(x => x.id === id); return u ? u.name : id ? "Unknown" : "Applicant"; };
  function log(action, target, kind = "content") { state.audit.unshift({ at: nowISO(), by: me().id, action, target, kind }); save(); }

  /* ---------- UI primitives ---------- */
  let toastT;
  function toast(msg, undo) {
    let t = $("#a-toast");
    if (!t) { t = document.createElement("div"); t.id = "a-toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = `${icon("check")}<span>${esc(msg)}</span>${undo ? '<button class="btn btn-sm btn-on-ink" type="button" style="margin-left:8px">Undo</button>' : ""}`;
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
  const STATUS_KIND = { Published: "ok", Draft: "gray", Scheduled: "info", Archived: "gray", Open: "ok", Closed: "gray", Active: "ok", Invited: "warn", Recruiting: "gold", Graduated: "gray", Subscribed: "ok", Unsubscribed: "gray", Bounced: "bad", New: "gold", Shortlisted: "info", "Talent pool": "gray", Rejected: "bad", Hired: "ok", new: "gold", open: "info", replied: "ok", spam: "bad", archived: "gray" };
  const statusPill = s => pill(String(s).charAt(0).toUpperCase() + String(s).slice(1), STATUS_KIND[s] || "gray");
  const langs = l => `<span class="langs" title="Translations: EN ${l.en}, SQ ${l.sq}, SR ${l.sr}">${["en", "sq", "sr"].map(k => `<span class="${l[k] === "on" ? "on" : l[k] === "part" ? "part" : ""}">${k.toUpperCase()}</span>`).join("")}</span>`;
  const avatar = (name, cls = "", img) => `<span class="avatar ${cls}">${img ? `<img src="${esc(src(img))}" alt="">` : esc(initials(name))}</span>`;
  const field = (label, inner, opts = {}) => `<div class="field ${opts.span ? "field-span" : ""}">${label ? `<label${opts.for ? ` for="${opts.for}"` : ""}>${label}${opts.req ? '<span class="req">*</span>' : ""}</label>` : ""}${inner}${opts.help ? `<span class="help">${opts.help}</span>` : ""}</div>`;
  const input = (name, val, attrs = "") => `<input class="input" name="${name}" value="${esc(val == null ? "" : val)}" ${attrs}>`;
  const select = (name, opts, val, attrs = "") => `<select class="select" name="${name}" ${attrs}>${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`; }).join("")}</select>`;
  const toggle = (name, on, label, sub) => `<label class="toggle"><input type="checkbox" name="${name}" ${on ? "checked" : ""}><span>${label}${sub ? `<small>${sub}</small>` : ""}</span></label>`;
  const formData = root => { const o = {}; $$("[name]", root).forEach(el => { o[el.name] = el.type === "checkbox" ? el.checked : el.value; }); return o; };
  const empty = (title, text, action = "") => `<div class="empty-big"><svg class="ring" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="30" stroke="#E0E0DE" stroke-width="2"/><circle cx="32" cy="32" r="20" stroke="#E0E0DE" stroke-width="2"/><circle cx="32" cy="32" r="8" fill="#FFCC02"/></svg><h3>${title}</h3><p>${text}</p>${action}</div>`;
  const pageHead = (title, sub, actions = "", crumbs) => `<div class="page-head"><div>${crumbs ? `<div class="crumb">${crumbs.map(c => Array.isArray(c) ? `<a href="${c[1]}">${esc(c[0])}</a>` : esc(c)).join(icon("chev", "i-sm"))}</div>` : ""}<h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</div>${actions ? `<div class="actions">${actions}</div>` : ""}</div>`;
  const locked = what => `<div class="card-a">${empty("You don't have access to " + esc(what), `Your role (<b>${esc(role())}</b>) can't open this area. Ask an Administrator to change your role, or switch role from the user menu for this demo.`, `<a class="btn btn-secondary" href="#/">Back to dashboard</a>`)}</div>`;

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
      <div class="rte-foot"><span data-wc>0 words</span><span>Autosaved locally</span></div></div>`;
  }
  function bindRte(root) {
    $$("[data-rte]", root).forEach(r => {
      const body = $(".rte-body", r), wc = $("[data-wc]", r);
      const upd = () => { const n = (body.innerText.trim().match(/\S+/g) || []).length; wc.textContent = n + " words · " + Math.max(1, Math.round(n / 220)) + " min read"; };
      upd(); body.addEventListener("input", upd);
      $$("[data-cmd]", r).forEach(b => b.addEventListener("mousedown", e => {
        e.preventDefault(); const c = b.dataset.cmd;
        if (c === "createLink") { const u = prompt("Link URL"); if (u) document.execCommand(c, false, u); return; }
        if (c === "insertImage") { A.pickMedia(m => { body.focus(); document.execCommand("insertHTML", false, `<img src="${esc(src(m.url))}" alt="${esc(m.alt)}" style="max-width:100%;border-radius:8px">`); }); return; }
        document.execCommand(c, false, b.dataset.val ? `<${b.dataset.val}>` : null);
      }));
    });
  }

  /* ---------- Router ---------- */
  const routes = [];
  const route = (re, fn) => routes.push([re, fn]);
  function parseHash() {
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = h.split("?");
    const q = {}; (qs || "").split("&").filter(Boolean).forEach(p => { const [k, v] = p.split("="); q[decodeURIComponent(k)] = decodeURIComponent(v || ""); });
    return { path, q };
  }
  function setQuery(patch, replace = true) {
    const { path, q } = parseHash(); Object.assign(q, patch);
    Object.keys(q).forEach(k => (q[k] === "" || q[k] == null) && delete q[k]);
    const qs = Object.entries(q).map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&");
    const h = "#" + path + (qs ? "?" + qs : "");
    if (replace) { history.replaceState(null, "", h); render(); } else location.hash = h;
  }
  let lastPath = null;
  function render() {
    closeMenu();
    if (!session) return renderLogin();
    if (!$(".shell")) renderShell();
    const { path, q } = parseHash();
    for (const [re, fn] of routes) {
      const m = path.match(re);
      if (m) {
        const view = $("#view");
        const keepScroll = lastPath === path;
        const y = scrollY;
        view.innerHTML = "";
        fn(view, m.slice(1), q);
        markNav(path);
        if (!keepScroll) scrollTo(0, 0); else scrollTo(0, y);
        lastPath = path;
        const h1 = $$("h1, .title-input", view).map(h => (h.value || h.textContent).trim()).find(Boolean);
        document.title = (h1 ? h1.split(" · ")[0].slice(0, 60) + " · " : "") + "PIPS Admin";
        return;
      }
    }
    $("#view").innerHTML = `<div class="card-a">${empty("Page not found", "This admin page doesn't exist in the prototype.", `<a class="btn btn-secondary" href="#/">Dashboard</a>`)}</div>`;
  }
  window.addEventListener("hashchange", render);

  /* ---------- Login ---------- */
  function renderLogin() {
    document.body.className = "admin";
    const rings = Array.from({ length: 9 }, (_, i) => `<circle cx="280" cy="280" r="${40 + i * 30}" class="${i === 5 ? "g" : ""}" stroke-width="${i === 5 ? 2 : 1}"/>`).join("");
    document.body.innerHTML = `<div class="login">
      <div class="login-art">
        <a href="../index.html" aria-label="Back to the public site"><img class="logo" src="../assets/img/logo-pips-white.png" alt="PIPS"></a>
        <div><h1>Run the site. Run the School. <em>One place.</em></h1><p>Back office for pips-ks.org: content in three languages, School of Politics applications, people, donors and everything in between.</p></div>
        <p class="small" style="color:var(--on-ink-faint)">Prototype · data stays in this browser · ${esc(fmtD(TODAY))}</p>
        <svg class="login-rings" viewBox="0 0 560 560" aria-hidden="true">${rings}</svg>
      </div>
      <div class="login-form"><div class="login-card" id="login-card"></div></div></div>`;
    stepPassword();
  }
  let pendingRole = "Administrator";
  function stepPassword() {
    const c = $("#login-card");
    const roleUser = { "Administrator": "u1", "SOP Coordinator": "u3", "Editor": "u2", "Reviewer": "u4", "Developer": "u5" };
    c.innerHTML = `<h2>Sign in</h2><p class="muted">Staff accounts only. All access to applicant data is logged.</p>
      <form id="lf" novalidate>
        ${field("Email", `<input class="input" id="l-email" type="email" autocomplete="username" value="${esc(state.users.find(u => u.id === roleUser[pendingRole]).email)}" required>`, { for: "l-email" })}
        ${field("Password", `<input class="input" id="l-pass" type="password" autocomplete="current-password" value="demo-password" required>`, { for: "l-pass" })}
        <div class="row" style="justify-content:space-between"><label class="check"><input type="checkbox" checked> Keep me signed in on this device</label><a href="#" id="forgot" class="small">Forgot password?</a></div>
        <button class="btn btn-primary btn-block" type="submit">Continue ${icon("chev")}</button>
      </form>
      <div class="demo-box"><b>Prototype:</b> any email and password work. Choose which role to sign in as — the menus, data and actions change with permissions.
        <div class="role-pick">${Object.keys(roleUser).map(r => `<button type="button" data-role="${r}" aria-pressed="${r === pendingRole}"><b>${r}</b>${esc(state.users.find(u => u.id === roleUser[r]).name)}</button>`).join("")}</div></div>`;
    $$("[data-role]", c).forEach(b => b.onclick = () => { pendingRole = b.dataset.role; stepPassword(); });
    $("#forgot").onclick = e => { e.preventDefault(); toast("A reset link would be emailed. (Prototype)"); };
    $("#lf").onsubmit = e => {
      e.preventDefault();
      const em = $("#l-email").value.trim();
      if (!/^\S+@\S+\.\S+$/.test(em)) { $("#l-email").closest(".field").classList.add("is-error"); $("#l-email").focus(); return; }
      stepOtp(roleUser[pendingRole]);
    };
  }
  function stepOtp(uidv) {
    const c = $("#login-card");
    c.innerHTML = `<button class="btn btn-ghost btn-sm" type="button" id="back" style="margin-left:-12px">${icon("chevl")} Back</button>
      <h2 style="margin-top:8px">Two-step verification</h2><p class="muted">Enter the 6-digit code from your authenticator app. Required for every account that can see applicant data.</p>
      <form id="of"><div class="otp" role="group" aria-label="6-digit code">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" maxlength="1" aria-label="Digit ${i + 1}" value="">`).join("")}</div>
      <label class="check"><input type="checkbox"> Trust this device for 30 days</label>
      <button class="btn btn-primary btn-block" type="submit">Verify and sign in</button></form>
      <div class="demo-box"><b>Prototype:</b> any 6 digits work. <button type="button" class="reveal-btn" id="fill">Fill a code for me</button></div>`;
    const ins = $$(".otp input", c);
    ins.forEach((inp, i) => {
      inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); if (ins.every(x => x.value)) $("#of").requestSubmit(); });
      inp.addEventListener("keydown", e => { if (e.key === "Backspace" && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
      inp.addEventListener("paste", e => { const t = (e.clipboardData.getData("text") || "").replace(/\D/g, ""); if (t.length >= 6) { e.preventDefault(); ins.forEach((x, k) => x.value = t[k]); $("#of").requestSubmit(); } });
    });
    ins[0].focus();
    $("#back").onclick = stepPassword;
    $("#fill").onclick = () => { ins.forEach((x, k) => x.value = "482913"[k]); $("#of").requestSubmit(); };
    $("#of").onsubmit = e => {
      e.preventDefault();
      if (!ins.every(x => x.value)) { ins.find(x => !x.value).focus(); return; }
      session = { uid: uidv, role: state.users.find(u => u.id === uidv).role, at: nowISO() };
      try { localStorage.setItem(SESSION, JSON.stringify(session)); } catch (er) {}
      log("Signed in", "2FA · this browser", "auth");
      document.body.innerHTML = "";
      if (!location.hash || location.hash === "#") location.hash = "#/";
      render();
    };
  }
  function signOut() {
    log("Signed out", "", "auth");
    session = null; try { localStorage.removeItem(SESSION); } catch (e) {}
    history.replaceState(null, "", location.pathname);
    document.body.innerHTML = ""; render();
  }

  /* ---------- Shell ---------- */
  const NAV = [
    { label: null, items: [["#/", "home", "Dashboard", "Dashboard"]] },
    { label: "School of Politics", items: [
      ["#/applications", "inbox", "Applications", "Applications — read", () => state.apps.filter(a => a.stage === "new").length],
      ["#/cycles", "cycle", "Cycles & form", "Cycles & form builder"],
      ["#/generations", "rings", "Generations", "Generations & alumni"],
      ["#/alumni", "cap", "Alumni", "Generations & alumni"],
      ["#/sop-page", "layout", "Program page", "Cycles & form builder"]
    ] },
    { label: "Website content", items: [
      ["#/content/activities", "calendar", "Activities", "Activities, research, publications", () => state.content.activities.filter(a => a.status === "Draft").length, true],
      ["#/content/research", "book", "Research", "Activities, research, publications"],
      ["#/content/publications", "doc", "Publications", "Activities, research, publications"],
      ["#/news", "news", "News & newsletter", "Activities, research, publications"],
      ["#/pages", "layout", "Pages & homepage", "Pages & homepage"],
      ["#/media", "image", "Media library", "Media library"],
      ["#/taxonomies", "tag", "Topics & categories", "Activities, research, publications"]
    ] },
    { label: "Organisation", items: [
      ["#/people", "users", "People", "People, donors, careers"],
      ["#/donors", "heart", "Donors & partners", "People, donors, careers"],
      ["#/careers", "brief", "Careers", "People, donors, careers", () => state.jobApps.filter(j => j.status === "New").length],
      ["#/inbox", "mail", "Inbox", "Inbox & subscribers", () => state.messages.filter(m => m.status === "new").length],
      ["#/subscribers", "send", "Subscribers", "Inbox & subscribers"]
    ] },
    { label: "System", items: [
      ["#/users", "shield", "Users & roles", "Users & roles"],
      ["#/settings", "cog", "Settings", "Settings & integrations"],
      ["#/audit", "history", "Audit log", "Audit log"]
    ] }
  ];
  function navHTML() {
    return NAV.map(g => `<div class="side-group">${g.label ? `<div class="side-label">${g.label}</div>` : ""}${g.items.map(([href, ic, label, perm, count, quiet]) => {
      const ok = can(perm); const n = ok && count ? count() : 0;
      return `<a class="side-link ${ok ? "" : "is-locked"}" href="${href}" data-nav="${href}">${icon(ic)}<span>${label}</span>${n ? `<span class="count ${quiet ? "quiet" : ""}">${n}</span>` : ""}</a>`;
    }).join("")}</div>`).join("");
  }
  function renderShell() {
    document.body.className = "admin";
    const u = me();
    document.body.innerHTML = `<div class="shell">
      <aside class="side" id="side" aria-label="Admin navigation">
        <a class="side-brand" href="#/"><img src="../assets/img/logo-pips-white.png" alt="PIPS"><span>Admin</span></a>
        <nav class="side-nav" id="side-nav">${navHTML()}</nav>
        <div class="side-foot"><a href="../index.html" target="_blank" rel="noopener">${icon("external")}<span>View public site</span></a></div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="icon-btn top-burger" id="burger" aria-label="Open menu">${icon("menu")}</button>
          <button class="top-search" id="open-cmdk" type="button">${icon("search")}<span>Search applicants, content, people…</span><kbd>⌘K</kbd></button>
          <div class="top-actions">
            <a class="btn btn-primary btn-sm hide-sm" href="#/content/activities/new" id="quick-new">${icon("plus", "i-sm")} New</a>
            <button class="icon-btn" id="bell" aria-label="Notifications">${icon("bell")}<span class="dot" ${state.notifications.some(n => n.unread) ? "" : "hidden"}></span></button>
            <button class="me" id="me" aria-label="Account menu">${avatar(u.name, "ink")}<div><b>${esc(u.name)}</b><small>${esc(role())}</small></div>${icon("chevd", "i-sm")}</button>
          </div>
        </header>
        <main class="content" id="main"><div class="content-in" id="view"></div></main>
      </div></div>`;
    $("#burger").onclick = () => { $("#side").classList.add("is-open"); scrim(true, () => { $("#side").classList.remove("is-open"); scrim(false); }); };
    $("#side-nav").addEventListener("click", e => { if (e.target.closest("a") && innerWidth <= 1024) { $("#side").classList.remove("is-open"); scrim(false); } });
    $("#open-cmdk").onclick = openCmdk;
    $("#bell").onclick = e => openNotifs(e.currentTarget);
    $("#me").onclick = e => openMe(e.currentTarget);
    $("#quick-new").onclick = e => { e.preventDefault(); openNewMenu(e.currentTarget); };
  }
  function refreshNav() { const n = $("#side-nav"); if (n) { n.innerHTML = navHTML(); markNav(parseHash().path); } const d = $("#bell .dot"); if (d) d.hidden = !state.notifications.some(x => x.unread); }
  function markNav(path) {
    let best = null;
    $$("[data-nav]").forEach(a => { const h = a.dataset.nav.slice(1); if ((h === "/" && path === "/") || (h !== "/" && (path === h || path.startsWith(h + "/")))) if (!best || h.length > best.dataset.nav.length - 1) best = a; });
    $$("[data-nav]").forEach(a => a.classList.toggle("is-active", a === best));
    if (best) best.setAttribute("aria-current", "page");
  }
  function openNewMenu(anchor) {
    const items = [];
    if (can("Activities, research, publications", "F")) items.push(["#/content/activities/new", "calendar", "Activity"], ["#/content/research/new", "book", "Research paper"], ["#/content/publications/new", "doc", "Publication"]);
    if (can("Media library", "F")) items.push(["#/media?upload=1", "upload", "Upload media"]);
    if (can("People, donors, careers", "F")) items.push(["#/careers?new=1", "brief", "Job opening"], ["#/people?new=1", "user", "Person"]);
    if (can("Users & roles", "F")) items.push(["#/users?invite=1", "shield", "Invite user"]);
    if (!items.length) { toast("Your role can't create content."); return; }
    menu(anchor, `<div class="lbl">Create new</div>` + items.map(([h, i, l]) => `<a href="${h}">${icon(i, "i-sm")} ${l}</a>`).join(""));
  }
  function openNotifs(anchor) {
    const m = menu(anchor, `<div class="notif"><header><b>Notifications</b><button type="button" id="mark-all">Mark all as read</button></header>${state.notifications.slice(0, 8).map((n, i) => `<a class="n-item ${n.unread ? "unread" : ""}" href="${n.link}" data-i="${i}">${icon(n.icon || "bell", "i-sm")}<span>${esc(n.text)}<small>${ago(n.at)}</small></span></a>`).join("")}</div>`);
    m.style.padding = "0";
    $("#mark-all", m).onclick = () => { state.notifications.forEach(n => n.unread = false); save(); refreshNav(); };
    $$("[data-i]", m).forEach(a => a.addEventListener("click", () => { state.notifications[+a.dataset.i].unread = false; save(); refreshNav(); }));
  }
  function openMe(anchor) {
    const u = me();
    const m = menu(anchor, `<div class="lbl">${esc(u.email)}</div><a href="#/users?me=1">${icon("user", "i-sm")} My profile & 2FA</a><hr>
      <div class="lbl">Demo: view as role</div>${Object.keys(ROLE_COL).map(r => `<button type="button" data-r="${r}">${r === role() ? icon("check", "i-sm") : `<span style="width:15px"></span>`} ${r}</button>`).join("")}
      <hr><button type="button" id="reset">${icon("refresh", "i-sm")} Reset ${state.source === "live" ? "my changes to live data" : "demo data"}</button><button type="button" class="danger" id="out">${icon("logout", "i-sm")} Sign out</button>`);
    $$("[data-r]", m).forEach(b => b.onclick = () => { session.role = b.dataset.r; try { localStorage.setItem(SESSION, JSON.stringify(session)); } catch (e) {} renderShell(); render(); toast("Now viewing as " + b.dataset.r); });
    $("#reset", m).onclick = () => confirmBox({ title: state.source === "live" ? "Reset your changes to live data?" : "Reset demo data?", text: state.source === "live" ? "Stages, scores, notes and tags you added in this browser are removed. The live records themselves come from the local extract and are untouched." : "Everything you changed in this prototype (applications, content, settings) goes back to the original demo data. Applications sent from the public form are re-imported.", ok: "Reset", danger: true, onOk() { reset(); importPublicSubmissions(); renderShell(); render(); toast("Reset done"); } });
    $("#out", m).onclick = signOut;
  }

  /* ---------- Command palette ---------- */
  function openCmdk() {
    let el = $("#cmdk");
    if (!el) { el = document.createElement("div"); el.id = "cmdk"; el.className = "cmdk"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Search"); document.body.appendChild(el); }
    el.innerHTML = `<div class="cmdk-in">${icon("search")}<input id="cmdk-q" placeholder="Search applicants, activities, research, people, pages…" autocomplete="off"><kbd>Esc</kbd></div><div class="cmdk-list" id="cmdk-list"></div>`;
    el.classList.add("is-on"); scrim(true, closeCmdk);
    const q = $("#cmdk-q"), list = $("#cmdk-list");
    let active = 0, items = [];
    const draw = () => {
      const t = q.value.trim().toLowerCase();
      const res = [];
      const add = (sec, label, sub, href, ic) => res.push({ sec, label, sub, href, ic });
      NAV.forEach(g => g.items.forEach(([h, ic, l, perm]) => { if (can(perm) && (!t || l.toLowerCase().includes(t))) add("Go to", l, "", h, ic); }));
      if (t) {
        if (can("Applications — read")) state.apps.filter(a => (a.f.name + " " + a.f.surname + " " + a.ref + " " + a.f.email).toLowerCase().includes(t)).slice(0, 6).forEach(a => add("Applicants", `${a.f.name} ${a.f.surname}`, a.ref + " · " + STAGE_LABEL[a.stage], "#/applications/" + a.id, "user"));
        ["activities", "research", "publications"].forEach(k => { if (can("Activities, research, publications")) state.content[k].filter(c => c.title.toLowerCase().includes(t)).slice(0, 4).forEach(c => add(k[0].toUpperCase() + k.slice(1), c.title, c.status + " · " + (c.date || ""), `#/content/${k}/${c.id}`, k === "activities" ? "calendar" : k === "research" ? "book" : "doc")); });
        state.staff.concat(state.board, state.associates).filter(p => p.name.toLowerCase().includes(t)).slice(0, 4).forEach(p => add("People", p.name, p.role, "#/people", "user"));
        state.donors.filter(d => d.name.toLowerCase().includes(t)).slice(0, 3).forEach(d => add("Donors", d.name, d.current ? "Current" : "Past", "#/donors", "heart"));
        state.messages.filter(m => (m.subject + m.name).toLowerCase().includes(t)).slice(0, 3).forEach(m => add("Inbox", m.subject, m.name, "#/inbox?m=" + m.id, "mail"));
      }
      items = res.slice(0, 40); active = Math.min(active, Math.max(0, items.length - 1));
      let sec = "";
      list.innerHTML = items.length ? items.map((r, i) => { const h = r.sec !== sec ? `<div class="cmdk-sec">${esc(r.sec)}</div>` : ""; sec = r.sec; return h + `<a class="cmdk-item ${i === active ? "is-active" : ""}" href="${r.href}" data-i="${i}">${icon(r.ic, "i-sm")}<span>${esc(r.label)}</span><small>${esc(r.sub)}</small></a>`; }).join("") : `<div class="tbl-empty">No results for “${esc(q.value)}”</div>`;
    };
    draw(); q.focus();
    q.oninput = () => { active = 0; draw(); };
    q.onkeydown = e => {
      if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(items.length - 1, active + 1); draw(); $(".cmdk-item.is-active", list)?.scrollIntoView({ block: "nearest" }); }
      if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(0, active - 1); draw(); $(".cmdk-item.is-active", list)?.scrollIntoView({ block: "nearest" }); }
      if (e.key === "Enter" && items[active]) { location.hash = items[active].href; closeCmdk(); }
    };
    list.onclick = e => { if (e.target.closest("a")) closeCmdk(); };
  }
  function closeCmdk() { const el = $("#cmdk"); if (el) el.classList.remove("is-on"); if (!overlayStack.length) scrim(false); }
  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && session) { e.preventDefault(); openCmdk(); }
    if (e.key === "Escape") { if ($("#cmdk.is-on")) closeCmdk(); else if (openMenu) closeMenu(); else closeTop(); }
  });

  /* ---------- Media picker (shared) ---------- */
  function pickMedia(cb, type = "image") {
    const items = state.media.filter(m => type === "any" || m.type === type || (type === "image" && m.type === "logo"));
    drawer({ title: "Choose from media library", wide: true,
      body: `<div class="dropzone" style="margin-bottom:14px" tabindex="0" role="button">${icon("upload", "i-lg")}<b>Drop files to upload, or click to browse</b><p class="small">JPG, PNG, WebP or PDF · max 20 MB · alt text required for images</p><input type="file" multiple></div>
        <div class="media-grid" style="padding:0">${items.map(m => `<button class="m-item" type="button" data-id="${m.id}"><div class="ph ${m.type === "logo" ? "contain" : ""}">${m.type === "pdf" ? '<span class="ext">PDF</span>' : `<img src="${esc(src(m.url))}" alt="" loading="lazy">`}</div><div class="cap"><b>${esc(m.name)}</b><small>${esc(m.size)}</small></div></button>`).join("")}</div>`,
      onMount(el, o) {
        $$(".m-item", el).forEach(b => b.onclick = () => { cb(state.media.find(m => m.id === b.dataset.id)); o.close(); });
        const dz = $(".dropzone", el), fi = $("input", dz);
        dz.onclick = () => fi.click();
        fi.onchange = () => { const f = fi.files[0]; if (!f) return; const m = addUpload(f); cb(m); o.close(); };
      } });
  }
  function addUpload(f) {
    const isImg = /^image\//.test(f.type);
    const m = { id: uid("md"), name: f.name, url: isImg ? URL.createObjectURL(f) : "", type: isImg ? "image" : "pdf", size: f.size > 1e6 ? (f.size / 1e6).toFixed(1) + " MB" : Math.round(f.size / 1e3) + " KB", dims: "—", folder: "uploads", alt: "", uploaded: nowISO().slice(0, 10), by: me().id, temp: true };
    state.media.unshift(m); save(); log("Uploaded file", f.name, "content");
    return m;
  }

  /* ---------- Dashboard ---------- */
  const STAGE_LABEL = { new: "New", review: "In review", shortlist: "Shortlisted", interview: "Interview", accepted: "Accepted", waitlist: "Waitlist", rejected: "Not selected", archived: "No decision recorded" };
  const STAGE_KIND = { new: "gold", review: "info", shortlist: "info", interview: "ink", accepted: "ok", waitlist: "warn", rejected: "bad", archived: "gray" };
  // Applications of the cycle shown on the dashboard (live data spans several generations).
  const cycleApps = () => state.apps.filter(a => a.gen == null || a.gen === state.cycle.generation);

  route(/^\/$/, (v) => {
    const u = me(), c = state.cycle, apps = cycleApps();
    const hr = TODAY.getHours(), greet = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
    const sop = can("Applications — read"), cms = can("Activities, research, publications"), inbox = can("Inbox & subscribers");
    const left = daysTo(c.closes), elapsed = Math.max(0, Math.min(100, Math.round((TODAY - toD(c.opens)) / (toD(c.closes) - toD(c.opens)) * 100)));
    const cnt = k => apps.filter(a => a.stage === k).length;
    const today = apps.filter(a => daysTo(a.submitted.slice(0, 10)) >= 0 || (TODAY - toD(a.submitted)) < 86400000).length;
    const unscored = apps.filter(a => a.stage === "review" && a.reviews.length < 2).length;
    const newMsgs = state.messages.filter(m => m.status === "new").length;
    const drafts = Object.values(state.content).flat().filter(x => x.status === "Draft").length;
    const missingSq = Object.values(state.content).flat().filter(x => x.status === "Published" && x.langs.sq !== "on").length;
    const missingAlt = state.media.filter(m => m.type === "image" && !m.alt).length;
    const openJob = state.positions.find(p => p.status === "Open");

    // per-day series (last 27 days)
    const endD = state.source === "live" ? toD(c.closes) : TODAY;
    const days = state.source === "live" ? Math.min(150, Math.max(14, Math.round((toD(c.closes) - toD(c.opens)) / 86400000) + 1)) : 27;
    const series = Array.from({ length: days }, (_, i) => { const d = new Date(endD); d.setDate(d.getDate() - (days - 1 - i)); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; return { d, n: apps.filter(a => a.submitted.slice(0, 10) === k).length }; });
    const maxN = Math.max(3, ...series.map(s => s.n));
    const bw = 600 / days, gap = Math.min(6, bw * 0.3);
    const spark = `<svg class="spark" viewBox="0 0 600 150" preserveAspectRatio="none" role="img" aria-label="Applications per day over the last ${days} days">
      ${[0, .5, 1].map(f => `<line class="grid" x1="0" x2="600" y1="${10 + 110 * f}" y2="${10 + 110 * f}"/>`).join("")}
      ${series.map((s, i) => `<rect class="bar ${i === days - 1 ? "today" : ""}" x="${i * bw + gap / 2}" y="${120 - (s.n / maxN) * 110}" width="${Math.max(1, bw - gap)}" height="${Math.max(1, (s.n / maxN) * 110)}" rx="3"><title>${fmtD(s.d)}: ${s.n}</title></rect>`).join("")}
      ${series.map((s, i) => i % Math.max(6, Math.ceil(days / 9)) === 0 || i === days - 1 ? `<text x="${i * bw + bw / 2}" y="142" text-anchor="middle">${s.d.getDate()} ${MON[s.d.getMonth()]}</text>` : "").join("")}
    </svg>`;
    const funnel = [["Received", apps.length], ["Reviewed", apps.filter(a => a.reviews.length).length], ["Shortlisted", cnt("shortlist") + cnt("interview") + cnt("accepted")], ["Interview", cnt("interview") + cnt("accepted")], ["Accepted", cnt("accepted")]];
    const sectors = {}; apps.forEach(a => sectors[a.sector] = (sectors[a.sector] || 0) + 1);
    const secArr = Object.entries(sectors).sort((a, b) => b[1] - a[1]);
    const COLORS = ["#111111", "#FFCC02", "#1B2A4A", "#6B6B6B", "#E6B800", "#B5B5AF", "#3A4F7A", "#DADAD5"];
    let acc = 0; const tot = apps.length || 1;
    const donut = `<svg class="donut" viewBox="0 0 42 42" role="img" aria-label="Applicants by sector">${secArr.map(([k, n], i) => { const pct = n / tot * 100; const s = `<circle cx="21" cy="21" r="15.9" fill="none" stroke="${COLORS[i % COLORS.length]}" stroke-width="6" stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="${25 - acc}"><title>${esc(k)}: ${n}</title></circle>`; acc += pct; return s; }).join("")}<text x="21" y="22.5" text-anchor="middle" font-size="7" font-weight="800" font-family="Archivo" fill="#111">${apps.length}</text></svg>`;
    const fem = apps.filter(a => a.f.gender === "Female").length;
    const nonMaj = apps.filter(a => /ović|ić$|Yıldız|Demir|Kaya|Hodžić|Begović|Mehić/.test(a.f.surname)).length;

    const tasks = [];
    if (sop && cnt("new")) tasks.push(["#/applications?stage=new", "inbox", "gold", `${cnt("new")} new applications to screen`, "Move to review or flag missing documents"]);
    if (sop && unscored) tasks.push(["#/applications?stage=review", "star", "", `${unscored} applications need a second score`, "Each application needs two reviewers before shortlisting"]);
    if (sop && apps.some(a => a.tags.includes("Missing document"))) tasks.push(["#/applications?tag=Missing%20document", "alert", "warn", `${apps.filter(a => a.tags.includes("Missing document")).length} applicants with missing documents`, "Send a reminder before the call closes"]);
    if (inbox && newMsgs) tasks.push(["#/inbox", "mail", "", `${newMsgs} unanswered messages`, "From the contact form"]);
    if (openJob && can("People, donors, careers")) tasks.push(["#/careers", "brief", daysTo(openJob.deadline) <= 10 ? "warn" : "", `${openJob.title} closes in ${daysTo(openJob.deadline)} days`, `${state.jobApps.filter(j => j.role === openJob.title).length} applicants · auto-archives after the deadline`]);
    if (cms && drafts) tasks.push(["#/content/activities?status=Draft", "edit", "", `${drafts} draft${drafts > 1 ? "s" : ""} waiting to be published`, "Seminar V write-up is missing photos"]);
    if (cms && missingSq) tasks.push(["#/content/activities?lang=sq", "globe", "", `${missingSq} published items missing a full Albanian version`, "Serbian versions: see translation status below"]);
    if (can("Media library") && missingAlt) tasks.push(["#/media?alt=missing", "image", "bad", `${missingAlt} images without alt text`, "Required for accessibility before use on the site"]);

    const langCount = l => { const all = Object.values(state.content).flat().filter(x => x.status === "Published"); return [all.filter(x => x.langs[l] === "on").length, all.length]; };

    v.innerHTML = `
      ${pageHead(`${greet}, ${esc(u.name.split(" ")[0])}`, `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][TODAY.getDay()]}, ${fmtD(TODAY)} · Here's what needs you today.`,
        sop ? `<a class="btn btn-secondary" href="../apply.html" target="_blank" rel="noopener">${icon("external", "i-sm")} Public application form</a><a class="btn btn-primary" href="#/applications">${icon("inbox", "i-sm")} Review applications</a>` : cms ? `<a class="btn btn-primary" href="#/content/activities/new">${icon("plus", "i-sm")} New activity</a>` : "")}
      ${sop ? `<div class="cycle-banner">
        <div><span class="pill pill-gold" style="margin-bottom:10px">${esc(c.status)} · Generation ${c.generation}</span><h2>School of Politics ${c.year}: applications ${c.status === "Open" ? "close on " + fmtD(c.closes) : c.status.toLowerCase()}</h2><p>Opened ${fmtD(c.opens)} · Decisions by ${fmtD(c.decisions)} · ${c.seats} seats · target ${c.target} applications</p></div>
        <div class="count"><div><b>${left > 0 ? left : 0}</b><small>days left</small></div><div><b>${apps.length}</b><small>received</small></div><div><b>${Math.round(apps.length / c.target * 100)}%</b><small>of target</small></div></div>
        <div class="progress" title="${elapsed}% of the call period elapsed"><i style="width:${elapsed}%"></i></div></div>` : ""}
      <div class="g g-kpi" style="margin-top:16px">
        ${sop ? `<a class="card-a kpi" href="#/applications"><div class="lbl">${icon("inbox", "i-sm")} Applications</div><div class="val">${apps.length}</div><div class="delta"><b>+${today}</b> in the last 24 h</div></a>
        <a class="card-a kpi" href="#/applications?stage=new"><div class="lbl">${icon("clock", "i-sm")} Awaiting screening</div><div class="val">${cnt("new")}</div><div class="delta">${cnt("review")} in review · ${cnt("shortlist")} shortlisted</div></a>` : ""}
        ${cms ? `<a class="card-a kpi" href="#/content/activities"><div class="lbl">${icon("calendar", "i-sm")} Published this year</div><div class="val">${Object.values(state.content).flat().filter(x => x.status === "Published" && String(x.year || x.iso || "").includes("2026")).length}</div><div class="delta">${drafts} drafts · ${Object.values(state.content).flat().filter(x => x.status === "Scheduled").length} scheduled</div></a>` : ""}
        ${inbox ? `<a class="card-a kpi" href="#/inbox"><div class="lbl">${icon("mail", "i-sm")} Unread messages</div><div class="val">${newMsgs}</div><div class="delta">Avg. first reply 1.4 days</div></a>
        <a class="card-a kpi kpi-accent" href="#/subscribers"><div class="lbl">${icon("send", "i-sm")} Newsletter subscribers</div><div class="val">${state.subscriberTotal.toLocaleString("en")}</div><div class="delta"><b style="color:var(--gold)">+23</b> this month · synced to ${esc(state.settings.newsletter)}</div></a>` : ""}
      </div>
      <div class="g g-main" style="margin-top:16px">
        <div>
          ${sop ? `<div class="card-a"><div class="card-h"><h2>Applications per day</h2><span class="sub">Generation ${c.generation} call</span><div class="actions"><a class="btn btn-ghost btn-sm" href="#/applications">Open list ${icon("chev", "i-sm")}</a></div></div>
            <div class="card-b">${spark}</div></div>
          <div class="g g-2" style="margin-top:16px">
            <div class="card-a"><div class="card-h"><h2>Selection funnel</h2></div><div class="card-b"><div class="funnel">${funnel.map((f, i) => `<div class="funnel-row ${i === funnel.length - 1 ? "gold" : ""}"><span>${f[0]}</span><div class="track"><i style="width:${Math.max(2, f[1] / (funnel[0][1] || 1) * 100)}%"></i></div><b>${f[1]}</b></div>`).join("")}</div>
              <p class="small" style="margin:12px 0 0">${c.seats} seats · ${cnt("waitlist")} on waitlist · ${cnt("rejected")} not selected</p></div></div>
            <div class="card-a"><div class="card-h"><h2>Applicant mix</h2><span class="sub">for cohort balance</span></div><div class="card-b"><div class="donut-wrap">${donut}<div class="legend" style="flex:1">${secArr.slice(0, 6).map(([k, n], i) => `<span><i style="background:${COLORS[i]}"></i>${esc(k)}<b>${n}</b></span>`).join("")}</div></div>
              <div class="row" style="margin-top:14px;gap:16px;font-size:.75rem"><span><b style="color:var(--ink)">${Math.round(fem / tot * 100)}%</b> <span class="muted">women</span></span><span><b style="color:var(--ink)">${nonMaj}</b> <span class="muted">non-majority communities</span></span><span><b style="color:var(--ink)">${new Set(apps.map(a => a.f.city)).size}</b> <span class="muted">municipalities</span></span></div></div></div>
          </div>` : ""}
          ${cms ? `<div class="card-a" style="margin-top:16px"><div class="card-h"><h2>Translation coverage</h2><span class="sub">published items</span><div class="actions"><span class="open-item">${icon("info", "i-sm")} SR script: ${esc(state.settings.serbianScript)}</span></div></div><div class="card-b">
            ${[["en", "English"], ["sq", "Albanian"], ["sr", "Serbian"]].map(([k, l]) => { const [a, b] = langCount(k); return `<div class="lang-bar"><span>${l}</span><div class="track"><i style="width:${b ? a / b * 100 : 0}%"></i></div><b class="right">${a} / ${b}</b></div>`; }).join("")}
          </div></div>` : ""}
        </div>
        <div>
          <div class="card-a"><div class="card-h"><h2>Needs your attention</h2><span class="sub">${tasks.length}</span></div><div class="card-b tight">${tasks.length ? tasks.map(t => `<a class="task" href="${t[0]}"><span class="ti ${t[2]}">${icon(t[1], "i-sm")}</span><span><b>${t[3]}</b><small>${t[4]}</small></span><span class="go">${icon("chev", "i-sm")}</span></a>`).join("") : `<div class="tbl-empty">All clear.</div>`}</div></div>
          <div class="card-a"><div class="card-h"><h2>Recent activity</h2>${can("Audit log") ? `<div class="actions"><a class="btn btn-ghost btn-sm" href="#/audit">Audit log</a></div>` : ""}</div><div class="card-b"><ul class="feed">${state.audit.slice(0, 6).map(a => `<li><span class="fi ${a.kind === "pii" ? "gold" : ""}">${icon(a.kind === "pii" ? "lock" : a.kind === "auth" ? "key" : a.kind === "sop" ? "rings" : a.kind === "users" ? "shield" : "edit")}</span><div><p><b>${esc(userName(a.by))}</b> ${esc(a.action.charAt(0).toLowerCase() + a.action.slice(1))}</p><small>${esc(a.target)} · ${ago(a.at)}</small></div></li>`).join("")}</ul></div></div>
        </div>
      </div>`;
  });

  /* ---------- Expose ---------- */
  window.A = {
    get state() { return state; }, save, log, can, me, role, userName,
    $, $$, esc, clone, src, slugify, initials, uid, icon, pill, statusPill, langs, avatar, field, input, select, toggle, formData, empty, pageHead, locked,
    toast, drawer, modal, confirmBox, menu, closeMenu, sortable, rte, bindRte, route, render, setQuery, parseHash, refreshNav, pickMedia, addUpload,
    fmtD, fmtDT, ago, daysTo, nowISO, toD, TODAY, STAGE_LABEL, STAGE_KIND, STATUS_KIND, SEED: S0, DATA: D
  };
  load();
  document.addEventListener("DOMContentLoaded", () => setTimeout(render, 0));
})();
