/* PIPS prototype — shared behaviour
   Injects the global header/footer, wires navigation, instant search,
   language switcher, the generations ring table, PDF viewer, filters,
   load-more, tabs, galleries and small feedback states. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  const D = window.PIPS_DATA || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------------- Icons (single stroke family, 24px grid) ---------------- */
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "arrow-left": '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5z"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>',
    xsocial: '<path d="M4 4h4.5L20 20h-4.5zM19.5 4l-6.6 7.3M11.1 12.7 4.5 20"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M19 19v2H6"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    dialog: '<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>',
    star: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    rss: '<path d="M5 5a14 14 0 0 1 14 14M5 11a8 8 0 0 1 8 8"/><circle cx="6" cy="18" r="1.2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'
  };
  const icon = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;
  function hydrateIcons(root = document) {
    $$("[data-icon]", root).forEach(el => { el.outerHTML = icon(el.dataset.icon, el.className || ""); });
  }

  /* ---------------- Logo: the official PIPS files ---------------- */
  const LOGO = '<img class="brand-logo" src="assets/img/logo-pips-gold.png" alt="PIPS, Prishtina Institute for Political Studies" width="900" height="445">';
  const LOGO_WHITE = '<img class="brand-logo" src="assets/img/logo-pips-white.png" alt="PIPS, Prishtina Institute for Political Studies" width="240" height="166">';

  /* ---------------- i18n (structure preview) ---------------- */
  const I18N = {
    en: { about: "About", sop: "School of Politics", programs: "Programs", research: "Research", publications: "Publications", alumni: "Alumni", contact: "Contact", apply: "Apply now", search: "Search", newsletter: "Newsletter", home: "Home",
      who: "Who We Are", board: "Board Members", staff: "Staff", strategy: "Strategy 2025–2030", careers: "Careers", donors: "Donors & Partners",
      allActs: "All Activities", fp: "Foreign Policy", energy: "Energy & Environment", eu: "European Integration", gov: "Quality Governance",
      overview: "Overview", meetBoard: "Meet the Board", alumniNet: "Alumni network", allGens: "All generations", theSchool: "The School", generations: "Generations", gen: "Gen", generation: "Generation",
      news: "News", activities: "Activities", resources: "Resources", subscribe: "Subscribe", yourEmail: "Your email", allDonors: "All donors", privacy: "Privacy", terms: "Terms", designSystem: "Design system",
      mission: "An independent institute building democratic political leadership and policy research in Kosovo since 2004.",
      searchPh: "Search research, publications, activities, people…",
      dWho: "Mission, history and focus", dBoard: "Governance of the institute", dStaff: "The day-to-day PIPS team", dStrategy: "Our organisational strategy", dCareers: "Open positions & open call", dDonors: "Who makes the work possible",
      dAllActs: "Seminars, regional events, press", dFp: "Foreign Policy Analysis Program", dEnergy: "Regional public dialogue since 2012", dEu: "Monitoring the reform agenda", dGov: "Government Program monitoring",
      dOverview: "Generation {n} · active since 2003", dApply: "Online application, 8 short steps", dMeetBoard: "Lives under About Us", dAlumni: "800+ alumni across 24 generations" },
    sq: { about: "Për Ne", sop: "Shkolla Politike", programs: "Programet", research: "Hulumtime", publications: "Publikime", alumni: "Alumni", contact: "Kontakt", apply: "Apliko tani", search: "Kërko", newsletter: "Buletini", home: "Ballina",
      who: "Kush jemi", board: "Bordi drejtues", staff: "Stafi", strategy: "Strategjia 2025–2030", careers: "Karriera", donors: "Donatorët & partnerët",
      allActs: "Të gjitha aktivitetet", fp: "Politika e jashtme", energy: "Energjia & mjedisi", eu: "Integrimi evropian", gov: "Qeverisja cilësore",
      overview: "Përmbledhje", meetBoard: "Njihuni me bordin", alumniNet: "Rrjeti i alumnëve", allGens: "Të gjitha gjeneratat", theSchool: "Shkolla", generations: "Gjeneratat", gen: "Gjen.", generation: "Gjenerata",
      news: "Lajme", activities: "Aktivitete", resources: "Burime", subscribe: "Abonohu", yourEmail: "Email-i juaj", allDonors: "Të gjithë donatorët", privacy: "Privatësia", terms: "Kushtet", designSystem: "Sistemi i dizajnit",
      mission: "Institut i pavarur që ndërton lidership politik demokratik dhe hulumtim të politikave në Kosovë që nga viti 2004.",
      searchPh: "Kërko hulumtime, publikime, aktivitete, njerëz…",
      dWho: "Misioni, historia dhe fokusi", dBoard: "Qeverisja e institutit", dStaff: "Ekipi i përditshëm i PIPS", dStrategy: "Strategjia jonë organizative", dCareers: "Pozita të hapura & thirrje e hapur", dDonors: "Kush e bën të mundur punën",
      dAllActs: "Seminare, ngjarje rajonale, media", dFp: "Programi i analizës së politikës së jashtme", dEnergy: "Dialog publik rajonal që nga 2012", dEu: "Monitorimi i agjendës së reformave", dGov: "Monitorimi i Programit të Qeverisë",
      dOverview: "Gjenerata {n} · aktive që nga 2003", dApply: "Aplikim online, 8 hapa të shkurtër", dMeetBoard: "Gjendet te Për Ne", dAlumni: "800+ alumnë në 24 gjenerata" },
    sr: { about: "O nama", sop: "Politička škola", programs: "Programi", research: "Istraživanja", publications: "Publikacije", alumni: "Alumni", contact: "Kontakt", apply: "Prijavi se", search: "Pretraga", newsletter: "Bilten", home: "Početna",
      who: "Ko smo", board: "Upravni odbor", staff: "Osoblje", strategy: "Strategija 2025–2030", careers: "Karijera", donors: "Donatori i partneri",
      allActs: "Sve aktivnosti", fp: "Spoljna politika", energy: "Energija i životna sredina", eu: "Evropske integracije", gov: "Kvalitetno upravljanje",
      overview: "Pregled", meetBoard: "Upoznajte odbor", alumniNet: "Alumni mreža", allGens: "Sve generacije", theSchool: "Škola", generations: "Generacije", gen: "Gen.", generation: "Generacija",
      news: "Vesti", activities: "Aktivnosti", resources: "Resursi", subscribe: "Pretplati se", yourEmail: "Vaš email", allDonors: "Svi donatori", privacy: "Privatnost", terms: "Uslovi", designSystem: "Dizajn sistem",
      mission: "Nezavisni institut koji od 2004. gradi demokratsko političko liderstvo i istraživanje politika na Kosovu.",
      searchPh: "Pretražite istraživanja, publikacije, aktivnosti, ljude…",
      dWho: "Misija, istorija i fokus", dBoard: "Upravljanje institutom", dStaff: "Svakodnevni tim PIPS-a", dStrategy: "Naša organizaciona strategija", dCareers: "Otvorene pozicije i otvoreni poziv", dDonors: "Ko omogućava naš rad",
      dAllActs: "Seminari, regionalni događaji, mediji", dFp: "Program analize spoljne politike", dEnergy: "Regionalni javni dijalog od 2012.", dEu: "Praćenje agende reformi", dGov: "Praćenje Programa Vlade",
      dOverview: "Generacija {n} · aktivna od 2003.", dApply: "Online prijava, 8 kratkih koraka", dMeetBoard: "Nalazi se pod O nama", dAlumni: "800+ alumnista kroz 24 generacije" }
  };
  const PAGE = window.PIPS_PAGE || null; // set by the server for real pages
  const LANGS = PAGE ? ["sq", "en"] : ["en", "sq", "sr"];
  let lang = "en";
  try { lang = localStorage.getItem("pips-lang") || "en"; } catch (e) {}
  if (PAGE && PAGE.lang) lang = PAGE.lang;
  const HOVER_HINT = matchMedia("(hover: none)").matches ? "Tap a ring to open its year" : "Click a ring to open its year";
  const t = (k, n) => String((I18N[lang] && I18N[lang][k]) || I18N.en[k] || k).replace("{n}", n == null ? "" : n);
  /* L(): a translatable label. Every label rendered through it is re-translated when the language changes. */
  const L = (k, n) => `<span data-i18n="${k}"${n != null ? ` data-i18n-n="${n}"` : ""}>${t(k, n)}</span>`;

  /* ---------------- Navigation model ---------------- */
  const page = document.body.dataset.page || "";
  const section = document.body.dataset.section || page;
  const gens = (D.generations || []).slice().sort((a, b) => b.year - a.year);
  const curGen = gens[0] || { year: 2026, n: 24 };

  const NAV = [
    { key: "about", href: "about.html", drop: [
      ["about.html", "who", "dWho"],
      ["board.html", "board", "dBoard"],
      ["staff.html", "staff", "dStaff"],
      ["strategy.html", "strategy", "dStrategy"],
      ["careers.html", "careers", "dCareers"],
      ["donors.html", "donors", "dDonors"]
    ]},
    { key: "sop", href: "school-of-politics.html", mega: true },
    { key: "programs", href: "activities.html", drop: [
      ["activities.html", "allActs", "dAllActs"],
      ["activities.html?program=foreign-policy", "fp", "dFp"],
      ["activities.html?program=energy", "energy", "dEnergy"],
      ["activities.html?program=eu", "eu", "dEu"],
      ["activities.html?program=governance", "gov", "dGov"]
    ]},
    { key: "research", href: "research.html" },
    { key: "publications", href: "publications.html" },
    { key: "alumni", href: "alumni.html" },
    { key: "contact", href: "contact.html" }
  ];

  function megaSOP() {
    const genLinks = gens.slice(0, 4).map((g, i) => `
      <a href="generation.html?y=${g.year}" class="${i === 0 ? "is-current" : ""}">
        <span class="row" style="gap:10px"><span class="ring-mark ${i === 0 ? "" : ""}" style="width:10px;height:10px;color:${i === 0 ? "var(--gold-dark)" : "var(--hairline-strong)"}"></span><span>${L("sop")} ${g.year}</span></span>
        <span class="gen-n num">${L("gen")} ${g.n}</span></a>`).join("");
    return `<div class="dropdown dropdown--mega" role="menu">
      <div class="mega-col">
        <div class="mega-title">${L("theSchool")}</div>
        <a href="school-of-politics.html">${L("overview")}<small>${L("dOverview", curGen.n)}</small></a>
        <a href="apply.html">${L("apply")}<small>${L("dApply")}</small></a>
        <a href="board.html">${L("meetBoard")}<small>${L("dMeetBoard")}</small></a>
        <a href="alumni.html">${L("alumniNet")}<small>${L("dAlumni")}</small></a>
      </div>
      <div class="mega-col">
        <div class="mega-title">${L("generations")}</div>
        <div class="gen-links">${genLinks}</div>
        <a href="school-of-politics.html#generations" style="margin-top:4px">${L("allGens")} →</a>
      </div>
    </div>`;
  }

  function headerHTML() {
    const items = NAV.map(it => {
      const active = section === it.key;
      const hasDrop = it.drop || it.mega;
      const drop = it.mega ? megaSOP() : it.drop ? `<div class="dropdown" role="menu">${it.drop.map(d => `<a href="${d[0]}">${L(d[1])}<small>${L(d[2])}</small></a>`).join("")}</div>` : "";
      return `<li${hasDrop ? ' class="has-drop"' : ""}>
        <a class="nav-link" href="${it.href}" ${active ? 'aria-current="page"' : ""} ${hasDrop ? 'aria-haspopup="true" aria-expanded="false"' : ""}>${L(it.key)}${hasDrop ? icon("down") : ""}</a>${drop}</li>`;
    }).join("");
    const langBtns = LANGS.map(l => `<button type="button" data-lang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join("");
    return `
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="topbar on-ink">
      <div class="container topbar-in">
        <div class="lang" role="group" aria-label="Language">${langBtns}</div>
        <button class="topbar-search" type="button" data-open-search>${icon("search", "i-sm")}<span class="ts-label">${L("searchPh")}</span><kbd>⌘K</kbd></button>
      </div>
    </div>
    <header class="site-header" id="site-header">
      <div class="nav-shell"><div class="nav-bar">
        <a class="brand" href="index.html" aria-label="PIPS, Prishtina Institute for Political Studies, home">
          ${LOGO}
        </a>
        <ul class="nav" role="list">${items}</ul>
        <div class="nav-actions">
          <button class="icon-btn search-mobile" type="button" data-open-search aria-label="Search">${icon("search")}</button>
          <a class="btn btn-primary nav-cta" href="apply.html">${L("apply")}</a>
          <button class="icon-btn burger" type="button" aria-label="Open menu" aria-expanded="false" data-open-menu>${icon("menu")}</button>
        </div>
      </div></div>
    </header>
    ${mobileMenuHTML(langBtns)}
    ${searchHTML()}
    <div class="toast" role="status" aria-live="polite"><span class="ring-mark"></span><span class="toast-msg"></span></div>`;
  }

  function mobileMenuHTML(langBtns) {
    const blocks = NAV.map(it => {
      if (it.mega) {
        return `<details><summary>${L("sop")} ${icon("down")}</summary><div>
          <a href="school-of-politics.html">${L("overview")}</a><a href="apply.html">${L("apply")}</a>
          ${gens.slice(0, 4).map(g => `<a href="generation.html?y=${g.year}">${L("sop")} ${g.year} · ${L("gen")} ${g.n}</a>`).join("")}
          <a href="school-of-politics.html#generations">${L("allGens")}</a></div></details>`;
      }
      if (it.drop) return `<details><summary>${L(it.key)} ${icon("down")}</summary><div>${it.drop.map(d => `<a href="${d[0]}">${L(d[1])}</a>`).join("")}</div></details>`;
      return `<a class="mm-link" href="${it.href}">${L(it.key)} ${icon("arrow")}</a>`;
    }).join("");
    return `<div class="mobile-menu" id="mobile-menu" aria-hidden="true">
      <div class="mm-top">
        <a class="brand" href="index.html" aria-label="PIPS home">${LOGO_WHITE}</a>
        <button class="icon-btn" type="button" aria-label="Close menu" data-close-menu>${icon("x")}</button>
      </div>
      <nav aria-label="Mobile">${`<a class="mm-link" href="index.html">${L("home")} ${icon("arrow")}</a>` + blocks}</nav>
      <div class="mm-bottom">
        <div class="lang" role="group" aria-label="Language">${langBtns}</div>
        <a class="btn btn-primary btn-sm" href="apply.html">${L("apply")}</a>
      </div>
    </div>`;
  }

  function searchHTML() {
    return `<div class="search-overlay" id="search" role="dialog" aria-modal="true" aria-label="Search PIPS">
      <div class="search-panel">
        <div class="search-field">${icon("search", "i-lg")}<input type="search" placeholder="${t("searchPh")}" data-i18n-ph="searchPh" aria-label="Search" autocomplete="off"><kbd>Esc</kbd></div>
        <div class="search-scopes" role="group" aria-label="Filter results">
          ${["All", "Research", "Publications", "Activities", "People", "Pages"].map((s, i) => `<button class="scope" type="button" data-scope="${s}" aria-pressed="${i === 0}">${s}</button>`).join("")}
        </div>
        <div class="search-results" role="listbox"></div>
        <div class="search-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open</span><span class="proto-only">Indexed across EN · SQ · SR</span></div>
      </div>
    </div>`;
  }

  function footerHTML() {
    const donors = (D.donors || []).filter(d => d.current).slice(0, 8);
    return `<footer class="site-footer on-ink">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand footer-logo" href="index.html" aria-label="PIPS home">${LOGO_WHITE}</a>
            <p>${L("mission")}</p>
            <div class="footer-contact">
              <span>${icon("pin")} Str. Rexhep Luci 15/5, 10000 Prishtina</span>
              <a href="tel:+38338224577">${icon("phone")} +383 (0)38 224 577</a>
              <a href="mailto:info@pips-ks.org">${icon("mail")} info@pips-ks.org</a>
            </div>
          </div>
          <div><h4>${L("about")}</h4><ul>
            <li><a href="about.html">${L("who")}</a></li><li><a href="board.html">${L("board")}</a></li><li><a href="staff.html">${L("staff")}</a></li>
            <li><a href="strategy.html">${L("strategy")}</a></li><li><a href="careers.html">${L("careers")}</a></li><li><a href="contact.html">${L("contact")}</a></li></ul></div>
          <div><h4>${L("sop")}</h4><ul>
            <li><a href="school-of-politics.html">${L("overview")}</a></li><li><a href="apply.html">${L("apply")}</a></li>
            ${gens.slice(0, 3).map(g => `<li><a href="generation.html?y=${g.year}">${L("generation")} ${g.year}</a></li>`).join("")}
            <li><a href="alumni.html">${L("alumni")}</a></li></ul></div>
          <div class="footer-sub"><h4>${L("resources")}</h4><ul style="margin-bottom:22px">
            <li><a href="research.html">${L("research")}</a></li><li><a href="publications.html">${L("publications")}</a></li><li><a href="news.html">${L("news")}</a></li><li><a href="activities.html">${L("activities")}</a></li></ul>
            <form class="subscribe" data-subscribe><label class="sr-only" for="f-email">Email</label><input id="f-email" class="input" type="email" placeholder="${t("yourEmail")}" data-i18n-ph="yourEmail" required><button class="btn btn-primary" type="submit">${L("subscribe")}</button></form>
          </div>
        </div>
        <div class="footer-donors" aria-label="Donors and partners">
          ${donors.map(d => `<a href="${d.url}" target="_blank" rel="noopener"><span>${d.short || d.name}</span></a>`).join("")}
          <a href="donors.html" class="small" style="margin-left:auto;color:var(--on-ink-muted)">${L("allDonors")} →</a>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} PIPS · <a href="#">${L("privacy")}</a> · <a href="#">${L("terms")}</a> · <a href="design-system.html">${L("designSystem")}</a> · <a href="admin/index.html">Staff login</a></span>
          <div class="lang" role="group" aria-label="Language">${LANGS.map(l => `<button type="button" data-lang="${l}" aria-pressed="${l === lang}" style="background:none;border:0">${l.toUpperCase()}</button>`).join("")}</div>
          <div class="socials">
            <a href="https://www.facebook.com/" aria-label="Facebook">${icon("facebook")}</a><a href="https://www.linkedin.com/" aria-label="LinkedIn">${icon("linkedin")}</a>
            <a href="https://www.instagram.com/" aria-label="Instagram">${icon("instagram")}</a><a href="https://x.com/" aria-label="X">${icon("xsocial")}</a>
          </div>
        </div>
      </div>
    </footer>`;
  }

  /* ---------------- Mount header/footer ---------------- */
  const hMount = $("#site-header-mount");
  if (hMount) hMount.outerHTML = headerHTML();
  const fMount = $("#site-footer-mount");
  if (fMount) fMount.outerHTML = footerHTML();
  hydrateIcons();

  /* Compact header on scroll */
  const header = $("#site-header");
  const onScroll = () => header && header.classList.toggle("is-compact", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Dropdowns: hover on desktop + click/keyboard */
  $$(".nav > li.has-drop").forEach(li => {
    const a = li.querySelector(".nav-link");
    let timer;
    li.addEventListener("mouseenter", () => { clearTimeout(timer); li.classList.add("is-open"); a.setAttribute("aria-expanded", "true"); });
    li.addEventListener("mouseleave", () => { timer = setTimeout(() => { li.classList.remove("is-open"); a.setAttribute("aria-expanded", "false"); }, 120); });
    a.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); li.classList.add("is-open"); a.setAttribute("aria-expanded", "true"); const f = li.querySelector(".dropdown a"); f && f.focus(); }
      if (e.key === "Escape") { li.classList.remove("is-open"); a.setAttribute("aria-expanded", "false"); }
    });
    li.addEventListener("focusout", e => { if (!li.contains(e.relatedTarget)) { li.classList.remove("is-open"); a.setAttribute("aria-expanded", "false"); } });
  });

  /* Mobile menu */
  const mm = $("#mobile-menu");
  $$("[data-open-menu]").forEach(b => b.addEventListener("click", () => { mm.classList.add("is-open"); mm.setAttribute("aria-hidden", "false"); b.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; }));
  $$("[data-close-menu]").forEach(b => b.addEventListener("click", closeMenu));
  function closeMenu() { if (!mm) return; mm.classList.remove("is-open"); mm.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }

  /* Language switcher */
  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n, el.dataset.i18nN); });
    $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  }
  if (lang !== "en") applyLang();
  $$("[data-lang]").forEach(b => b.addEventListener("click", () => {
    const l = b.dataset.lang;
    if (PAGE) { // real site: go to this page in the other language
      const alt = (PAGE.alternates || {})[l];
      location.href = alt || (l === "en" ? "/en" : "/");
      return;
    }
    try { localStorage.setItem("pips-lang", l); } catch (e) {}
    lang = l;
    $$("[data-lang]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.lang === l)));
    applyLang();
    const names = { en: "English", sq: "Shqip", sr: "Srpski" };
    toast(l === "en" ? "Showing English — the approved master language." : `${names[l]}: menu preview only. Full ${names[l]} copy follows after the English structure is approved.`);
  }));

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function toast(msg) {
    const el = $(".toast"); if (!el) return;
    el.querySelector(".toast-msg").textContent = msg;
    el.classList.add("is-on"); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), 3600);
  }

  /* ---------------- Subscribe forms ---------------- */
  const PIPS_ICON_CHECK = icon("check");
  $$("[data-subscribe]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    // Real site: the old site had no newsletter sign-up, so this form stays off until PIPS chooses a newsletter tool.
    if (PAGE) { toast("Newsletter sign-up is not available yet. Follow PIPS on Facebook for news."); return; }
    const inp = f.querySelector("input[type=email]");
    const btn = f.querySelector("button");
    const label = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = '<span class="loader loader--gold" style="width:18px;height:18px"></span>';
    setTimeout(() => { btn.disabled = false; btn.innerHTML = PIPS_ICON_CHECK; inp.value = ""; toast("Thanks — check your inbox to confirm your subscription."); setTimeout(() => { btn.innerHTML = label; }, 2500); }, 700);
  }));

  /* ---------------- Instant search ---------------- */
  const S = $("#search");
  const index = [];
  (D.research || []).forEach(r => index.push({ type: "Research", title: r.title, sub: `${r.kind} · ${r.topic} · ${r.date}`, href: `item.html?type=research&id=${r.id}`, ic: "file", text: `${r.title} ${r.topic} ${r.kind} ${r.summary || ""} ${(r.authors || []).join(" ")}` }));
  (D.publications || []).forEach(r => index.push({ type: "Publications", title: r.title, sub: `${r.kind} · ${r.year}`, href: `item.html?type=publication&id=${r.id}`, ic: "book", text: `${r.title} ${r.kind} ${r.summary || ""}` }));
  (D.activities || []).forEach(r => index.push({ type: "Activities", title: r.title, sub: `${r.category} · ${r.date}`, href: `activity.html?id=${r.id}`, ic: "calendar", text: `${r.title} ${r.category} ${r.excerpt || ""} ${r.program || ""}` }));
  [...(D.staff || []), ...(D.board || [])].forEach(p => index.push({ type: "People", title: p.name, sub: p.role, href: (D.board || []).includes(p) ? "board.html" : "staff.html", ic: "user", text: `${p.name} ${p.role}` }));
  [["School of Politics", "school-of-politics.html", "Flagship program · since 2003"], ["Apply to the School of Politics", "apply.html", "Online application"], ["About PIPS", "about.html", "Who we are"], ["Strategy 2025–2030", "strategy.html", "Organisational strategy"], ["Careers", "careers.html", "Open positions"], ["Donors & Partners", "donors.html", "Who supports PIPS"], ["Contact", "contact.html", "Address, phone, email"], ["Alumni", "alumni.html", "800+ alumni"], ["News & Newsletter", "news.html", "Latest news"], ["Design System", "design-system.html", "Tokens & components"]]
    .forEach(p => index.push({ type: "Pages", title: p[0], sub: p[2], href: p[1], ic: "arrow", text: p.join(" ") }));
  gens.forEach(g => index.push({ type: "Pages", title: `School of Politics ${g.year} — Generation ${g.n}`, sub: "Participants of the generation", href: `generation.html?y=${g.year}`, ic: "users", text: `shkolla politike school of politics ${g.year} generation ${g.n} gjenerata` }));

  let scope = "All", activeIdx = 0, current = [];
  const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function hl(s, q) {
    if (!q) return esc(s);
    const i = norm(s).indexOf(norm(q));
    if (i < 0) return esc(s);
    return esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + q.length)) + "</mark>" + esc(s.slice(i + q.length));
  }
  // Real site: articles come from the search API (full text, both languages); pages and people stay local.
  let apiSeq = 0, apiTimer = null, apiHits = [];
  function apiSearch(q) {
    clearTimeout(apiTimer);
    const seq = ++apiSeq;
    apiTimer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/public/search?${new URLSearchParams({ q, lang: PAGE.lang || "sq" })}`).then(x => x.json());
        if (seq !== apiSeq) return;
        apiHits = r.items.map(i => ({ type: i.kind === "activity" ? "Activities" : "Publications", title: i.title, sub: i.date, href: i.href, ic: i.kind === "activity" ? "calendar" : "book", text: i.title, api: true }));
        runSearch(true);
      } catch (e) { /* offline: local results only */ }
    }, 180);
  }
  function runSearch(fromApi) {
    if (!S) return;
    const q = S.querySelector("input").value.trim();
    const box = S.querySelector(".search-results");
    if (PAGE && fromApi !== true) { apiHits = []; if (q) apiSearch(q); }
    let res = [...index, ...apiHits].filter(r => scope === "All" || r.type === scope || (scope === "Research" && r.type === "Publications" && r.api));
    if (q) {
      const words = norm(q).split(/\s+/);
      res = res.map(r => { if (r.api) return { r, sc: 2 }; const tx = norm(r.title + " " + r.text); let sc = 0; for (const w of words) { if (!tx.includes(w)) return null; sc += norm(r.title).includes(w) ? 3 : 1; } return { r, sc }; })
        .filter(Boolean).sort((a, b) => b.sc - a.sc).map(x => x.r);
    } else {
      res = res.filter(r => r.type !== "People").slice(0, 7);
    }
    current = res.slice(0, 24); activeIdx = 0;
    if (!current.length) { box.innerHTML = `<div class="sr-empty"><div class="ring-stack" style="width:48px;height:48px;border-radius:50%;margin:0 auto 12px;border:1px solid var(--hairline-strong);box-shadow:0 0 0 6px #fff,0 0 0 7px var(--hairline)"></div>No results for “${esc(q)}”.<br><span class="small">Try a topic like “energy”, “EU” or a year like “2025”.</span></div>`; return; }
    const groups = {};
    current.forEach(r => (groups[r.type] = groups[r.type] || []).push(r));
    let i = 0;
    box.innerHTML = (q ? "" : '<div class="sr-group">Suggested</div>') + Object.entries(groups).map(([g, items]) =>
      (q ? `<div class="sr-group">${g} <span style="font-weight:500;letter-spacing:0">· ${items.length}</span></div>` : "") +
      items.map(r => `<a class="sr-item${i === 0 ? " is-active" : ""}" data-i="${i++}" href="${r.href}" role="option"><span class="sr-ico">${icon(r.ic)}</span><span><b>${hl(r.title, q)}</b><span>${esc(r.sub)}</span></span>${icon("arrow", "i-sm")}</a>`).join("")
    ).join("");
  }
  function openSearch(prefill) {
    if (!S) return;
    S.classList.add("is-open"); document.body.style.overflow = "hidden";
    const inp = S.querySelector("input"); if (typeof prefill === "string") inp.value = prefill;
    runSearch(); setTimeout(() => inp.focus(), 50);
  }
  function closeSearch() { if (!S) return; S.classList.remove("is-open"); document.body.style.overflow = ""; }
  if (S) {
    S.querySelector("input").addEventListener("input", runSearch);
    S.addEventListener("click", e => { if (e.target === S) closeSearch(); });
    $$(".scope", S).forEach(b => b.addEventListener("click", () => { scope = b.dataset.scope; $$(".scope", S).forEach(x => x.setAttribute("aria-pressed", String(x === b))); runSearch(); S.querySelector("input").focus(); }));
    S.addEventListener("keydown", e => {
      const items = $$(".sr-item", S);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); activeIdx = (activeIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach((x, i) => x.classList.toggle("is-active", i === activeIdx)); items[activeIdx] && items[activeIdx].scrollIntoView({ block: "nearest" });
      }
      if (e.key === "Enter" && items[activeIdx] && document.activeElement.tagName === "INPUT") { e.preventDefault(); location.href = items[activeIdx].href; }
    });
  }
  $$("[data-open-search]").forEach(b => b.addEventListener("click", () => openSearch(b.dataset.query)));
  document.addEventListener("keydown", e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); openSearch(); }
    if (e.key === "Escape") { closeSearch(); closeMenu(); closeLightbox(); }
  });

  /* ---------------- Generations ring table ---------------- */
  function genTable(el) {
    const all = (D.generations || []).slice().sort((a, b) => a.n - b.n);
    const N = all.length ? all[all.length - 1].n : 24;
    const C = 320, rIn = 118, rOut = 304, step = (rOut - rIn) / (N - 1);
    const seatsPer = 30;
    let rings = "", seats = "", hits = "";
    const seededRand = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let n = 1; n <= N; n++) {
      const r = rIn + (n - 1) * step;
      const isCur = n === N;
      rings += `<circle class="ring${isCur ? " is-current" : ""}" data-n="${n}" cx="${C}" cy="${C}" r="${r.toFixed(2)}"/>`;
      // seats: a round table of up to 30 places per generation
      const rand = seededRand(n * 97);
      const count = isCur ? seatsPer : 18 + Math.floor(rand() * 12);
      const off = rand() * Math.PI * 2;
      let g = "";
      for (let s = 0; s < count; s++) {
        const a = off + (s / count) * Math.PI * 2;
        g += `<circle class="seat${isCur ? " is-current" : ""}" data-n="${n}" cx="${(C + r * Math.cos(a)).toFixed(1)}" cy="${(C + r * Math.sin(a)).toFixed(1)}" r="${isCur ? 4.2 : 2.3}"/>`;
      }
      seats += isCur ? `<g class="seats-current">${g}</g>` : g;
      hits += `<circle class="ring-hit" data-n="${n}" cx="${C}" cy="${C}" r="${r.toFixed(2)}"/>`;
    }
    el.innerHTML = `
      <svg class="gen-table" viewBox="0 0 640 640" role="img" aria-labelledby="gt-title">
        <title id="gt-title">24 generations of the School of Politics, 2003 to ${2002 + N}, drawn as concentric rings around one table</title>
        ${rings}${seats}${hits}
      </svg>
      <div class="table-readout" aria-live="polite">
        <div class="ro-year num">${2002 + N}</div>
        <div class="ro-gen">Generation ${N} · now</div>
        <div class="ro-hint">${HOVER_HINT}</div>
      </div>
      <nav class="sr-only" aria-label="Generations">${all.slice().reverse().map(g => `<a href="generation.html?y=${g.year}">School of Politics ${g.year}, generation ${g.n}</a>`).join("")}</nav>`;
    const svg = el.querySelector("svg");
    const ro = el.querySelector(".table-readout");
    const set = n => {
      svg.classList.toggle("is-focusing", !!n);
      $$(".is-focus", svg).forEach(x => x.classList.remove("is-focus"));
      const show = n || N;
      if (n) $$(`[data-n="${n}"]`, svg).forEach(x => x.classList.add("is-focus"));
      const g = all.find(x => x.n === show) || { year: 2002 + show, n: show };
      ro.querySelector(".ro-year").textContent = g.year;
      ro.querySelector(".ro-gen").textContent = `Generation ${show}${show === N ? " · now" : ""}`;
      ro.querySelector(".ro-hint").textContent = n ? (g.participants ? `${g.participants.length} participants · click to open` : "Click to open the archive") : HOVER_HINT;
    };
    $$(".ring-hit", svg).forEach(h => {
      h.addEventListener("mouseenter", () => set(+h.dataset.n));
      h.addEventListener("click", () => {
        const n = +h.dataset.n, g = all.find(x => x.n === n), year = g ? g.year : 2002 + n;
        set(n);
        // click feedback: the ring flashes gold and sends a ripple outward, then the year opens
        const ring = svg.querySelector(`.ring[data-n="${n}"]`);
        ring.classList.add("is-pressed");
        const rr = ring.r.baseVal.value;
        const rip = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        rip.setAttribute("class", "ring-ripple"); rip.setAttribute("cx", C); rip.setAttribute("cy", C); rip.setAttribute("r", rr);
        svg.appendChild(rip);
        rip.animate([{ r: rr, strokeWidth: 8, opacity: .9 }, { r: rr + 46, strokeWidth: 1, opacity: 0 }], { duration: 520, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
        ro.querySelector(".ro-hint").textContent = `Opening ${year}…`;
        ro.classList.add("is-opening");
        setTimeout(() => { location.href = `generation.html?y=${year}`; }, 430);
      });
    });
    svg.addEventListener("mouseleave", () => set(0));
    // touch: tap once to focus, tap again to open
    let lastTap = 0;
    svg.addEventListener("touchstart", e => {
      const tgt = e.target.closest(".ring-hit"); if (!tgt) return;
      const n = +tgt.dataset.n;
      if (lastTap !== n) { e.preventDefault(); set(n); lastTap = n; }
    }, { passive: false });
    // entrance: rings draw from the centre outward
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      $$(".ring", svg).forEach((c, i) => {
        const len = 2 * Math.PI * c.r.baseVal.value;
        c.style.strokeDasharray = len; c.style.strokeDashoffset = len;
        c.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1100, delay: 120 + i * 38, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
      });
      $$(".seat", svg).forEach(s => s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 900 + (+s.dataset.n) * 30, fill: "backwards" }));
    }
  }
  $$("[data-gen-table]").forEach(genTable);

  /* Arc decorations for page headers */
  $$("[data-arcs]").forEach(el => {
    const n = +el.dataset.arcs || 9;
    let s = "";
    for (let i = 0; i < n; i++) s += `<circle cx="310" cy="310" r="${(300 - i * (220 / n)).toFixed(1)}" class="${i === 0 ? "is-gold" : ""}"/>`;
    el.outerHTML = `<svg class="arcs" viewBox="0 0 620 620" aria-hidden="true">${s}</svg>`;
  });

  /* ---------------- Tabs (hash-persisted) ---------------- */
  function initTabs(root) { $$("[data-tabs]:not([data-ready])", root || document).forEach(tl => {
    tl.dataset.ready = "1";
    const tabs = $$('[role="tab"]', tl);
    const activate = (tab, push) => {
      tabs.forEach(x => { const on = x === tab; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = !on; });
      if (push && tab.dataset.hash) history.replaceState(null, "", "#" + tab.dataset.hash);
    };
    tabs.forEach((x, i) => {
      x.addEventListener("click", () => activate(x, true));
      x.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); activate(n, true); } });
    });
    const fromHash = tabs.find(x => x.dataset.hash && "#" + x.dataset.hash === location.hash);
    activate(fromHash || tabs[0], false);
  }); }
  initTabs();

  /* ---------------- Load more ---------------- */
  window.PIPS_loadMore = function (container, items, render, per = 12) {
    let shown = 0;
    const wrap = container.parentElement.querySelector(".load-more") || (() => { const d = document.createElement("div"); d.className = "load-more"; container.after(d); return d; })();
    function draw(reset) {
      if (reset) { shown = 0; container.innerHTML = ""; }
      const next = items.slice(shown, shown + per);
      container.insertAdjacentHTML("beforeend", next.map(render).join(""));
      hydrateIcons(container);
      $$(".reveal:not(.is-in)", container).forEach((el, i) => setTimeout(() => el.classList.add("is-in"), 40 * i));
      shown += next.length;
      const pct = items.length ? Math.round((shown / items.length) * 100) : 100;
      wrap.innerHTML = items.length === 0 ? "" : `<div class="progress-line"><i style="width:${pct}%"></i></div><p class="small num">Showing ${shown} of ${items.length}</p>` + (shown < items.length ? `<button class="btn btn-secondary" type="button">Load more</button>` : "");
      const b = wrap.querySelector("button");
      if (b) b.addEventListener("click", () => { b.innerHTML = '<span class="loader" style="width:18px;height:18px"></span>'; setTimeout(() => draw(false), 450); });
    }
    draw(true);
    return { update(newItems) { items = newItems; draw(true); } };
  };

  /* ---------------- Mobile filters panel ---------------- */
  $$("[data-filters-toggle]").forEach(b => {
    const panel = document.getElementById(b.getAttribute("aria-controls"));
    let scrim = $(".filters-scrim");
    if (!scrim) { scrim = document.createElement("div"); scrim.className = "filters-scrim"; document.body.appendChild(scrim); }
    const close = () => { panel.classList.remove("is-open"); scrim.classList.remove("is-open"); b.setAttribute("aria-expanded", "false"); };
    b.addEventListener("click", () => { panel.classList.add("is-open"); scrim.classList.add("is-open"); b.setAttribute("aria-expanded", "true"); });
    scrim.addEventListener("click", close);
    $$("[data-filters-close]", panel).forEach(x => x.addEventListener("click", close));
  });

  /* ---------------- PDF viewer ---------------- */
  function initPdf(root) { $$("[data-pdf]:not([data-ready])", root || document).forEach(v => {
    v.dataset.ready = "1";
    const stage = v.querySelector(".pdf-stage");
    const pages = $$(".pdf-page", v);
    const pg = v.querySelector(".pg");
    let zoom = 1, cur = 1;
    const upd = () => { pg.textContent = `${cur} / ${pages.length}`; };
    const go = n => { cur = Math.max(1, Math.min(pages.length, n)); stage.scrollTo({ top: pages[cur - 1].offsetTop - stage.offsetTop - 20, behavior: "smooth" }); upd(); };
    v.querySelector("[data-prev]").addEventListener("click", () => go(cur - 1));
    v.querySelector("[data-next]").addEventListener("click", () => go(cur + 1));
    v.querySelector("[data-zin]").addEventListener("click", () => { zoom = Math.min(1.6, zoom + .15); stage.style.setProperty("--zoom", zoom); v.querySelector(".zm").textContent = Math.round(zoom * 100) + "%"; });
    v.querySelector("[data-zout]").addEventListener("click", () => { zoom = Math.max(.6, zoom - .15); stage.style.setProperty("--zoom", zoom); v.querySelector(".zm").textContent = Math.round(zoom * 100) + "%"; });
    const fs = v.querySelector("[data-fs]"); if (fs) fs.addEventListener("click", () => { if (document.fullscreenElement) document.exitFullscreen(); else v.requestFullscreen && v.requestFullscreen(); });
    stage.addEventListener("scroll", () => {
      const mid = stage.scrollTop + stage.clientHeight / 3;
      let n = 1; pages.forEach((p, i) => { if (p.offsetTop - stage.offsetTop <= mid) n = i + 1; });
      if (n !== cur) { cur = n; upd(); }
    }, { passive: true });
    upd();
  }); }
  initPdf();

  /* ---------------- Lightbox ---------------- */
  let lb;
  function closeLightbox() { lb && lb.classList.remove("is-open"); }
  function initLightbox(root) { $$("[data-lightbox] button:not([data-ready])", root || document).forEach(b => { b.dataset.ready = "1"; b.addEventListener("click", () => {
    if (!lb) { lb = document.createElement("div"); lb.className = "lightbox"; lb.innerHTML = `<img alt=""><button class="icon-btn" aria-label="Close">${icon("x")}</button>`; document.body.appendChild(lb); lb.addEventListener("click", closeLightbox); }
    const img = b.querySelector("img"); lb.querySelector("img").src = img.src; lb.querySelector("img").alt = img.alt; lb.classList.add("is-open");
  }); }); }
  initLightbox();

  /* ---------------- Drop zones ---------------- */
  window.PIPS_dropzone = function (dz) {
    const input = dz.querySelector("input[type=file]");
    const out = dz.nextElementSibling && dz.nextElementSibling.classList.contains("file-out") ? dz.nextElementSibling : null;
    const show = f => {
      if (!out) return;
      const ext = (f.name.split(".").pop() || "").toUpperCase().slice(0, 4);
      out.innerHTML = `<div class="file-pill"><span class="file-ico">${ext}</span><div><b>${esc(f.name)}</b><span class="num">${(f.size / 1024 / 1024).toFixed(2)} MB</span></div><button class="icon-btn" type="button" aria-label="Remove file">${icon("x")}</button></div>`;
      dz.hidden = true;
      out.querySelector("button").addEventListener("click", () => { out.innerHTML = ""; dz.hidden = false; input.value = ""; });
    };
    dz.addEventListener("click", () => input.click());
    dz.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
    input.addEventListener("change", () => input.files[0] && show(input.files[0]));
    ["dragenter", "dragover"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove("is-over"); }));
    dz.addEventListener("drop", e => {
      const f = e.dataTransfer.files[0];
      if (!f) return;
      try { input.files = e.dataTransfer.files; } catch (err) { /* older browsers: use the file picker */ }
      show(f); input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  };
  $$(".dropzone").forEach(window.PIPS_dropzone);

  /* ---------------- Generic demo forms ---------------- */
  $$("form[data-demo]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    // Real site: forms without a backend in DNN (careers) are off; people write to info@ instead.
    if (PAGE) { toast("This form is not active yet. Please write to info@pips-ks.org."); return; }
    let ok = true;
    $$("[required]", f).forEach(inp => { const fld = inp.closest(".field"); const bad = !inp.value.trim() || (inp.type === "email" && !/^\S+@\S+\.\S+$/.test(inp.value)); if (fld) fld.classList.toggle("is-error", bad); if (bad) ok = false; });
    if (!ok) { const first = f.querySelector(".is-error input, .is-error textarea, .is-error select"); first && first.focus(); return; }
    const btn = f.querySelector("[type=submit]"); const label = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = '<span class="loader" style="width:18px;height:18px;border-top-color:var(--ink)"></span> Sending';
    setTimeout(() => { btn.disabled = false; btn.innerHTML = label; const ok = f.querySelector(".form-success"); if (ok) { ok.hidden = false; ok.scrollIntoView({ block: "nearest", behavior: "smooth" }); } toast(f.dataset.demo || "Sent."); f.reset(); }, 900);
  }));

  /* ---------------- Reveal on scroll ---------------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  window.PIPS_observe = root => $$(".reveal:not(.is-in)", root || document).forEach(el => io ? io.observe(el) : el.classList.add("is-in"));
  window.PIPS_observe();

  /* Expose helpers */
  window.PIPS = { icon, toast, hydrateIcons, esc, openSearch, t, initPdf, initLightbox, initTabs, genTable };
})();
