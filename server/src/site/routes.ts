// Public route table. Albanian (default language) at the root, English under /en.
// Paths stay close to the old DNN URLs. migration/src/config/site-map.ts uses the same paths for redirects.
export type Lang = "sq" | "en";

export interface PageRoute {
  key: string;
  template: string; // file in web/
  sq: string;
  en: string | null;
  requiredPermission?: string;
}

export const PAGES: PageRoute[] = [
  { key: "home", template: "index.html", sq: "/", en: "/en" },
  { key: "about", template: "about.html", sq: "/per-ne", en: "/en/about-us" },
  { key: "board", template: "board.html", sq: "/per-ne/bordi", en: "/en/about-us/board" },
  { key: "staff", template: "staff.html", sq: "/per-ne/stafi", en: "/en/about-us/staff" },
  { key: "strategy", template: "strategy.html", sq: "/per-ne/strategjia", en: "/en/about-us/strategy" },
  { key: "careers", template: "careers.html", sq: "/per-ne/karriera", en: "/en/about-us/careers" },
  { key: "donors", template: "donors.html", sq: "/donatoret", en: "/en/donors" },
  { key: "school-of-politics", template: "school-of-politics.html", sq: "/shkolla-politike", en: "/en/school-of-politics" },
  { key: "generation", template: "generation.html", sq: "/shkolla-politike/gjenerata", en: "/en/school-of-politics/generation" },
  { key: "apply", template: "apply.html", sq: "/aplikimi", en: "/en/apply" },
  { key: "programs", template: "programs.html", sq: "/programet", en: "/en/programs" },
  { key: "activities", template: "activities.html", sq: "/aktivitetet", en: "/en/activities" },
  { key: "research", template: "research.html", sq: "/hulumtime", en: "/en/research" },
  { key: "publications", template: "publications.html", sq: "/publikimet", en: "/en/publications" },
  { key: "alumni", template: "alumni.html", sq: "/alumni", en: null, requiredPermission: "page.alumni.view" },
  { key: "news", template: "news.html", sq: "/lajme", en: "/en/news" },
  { key: "contact", template: "contact.html", sq: "/kontakti", en: "/en/contact" },
  { key: "search", template: "search.html", sq: "/kerkimi", en: "/en/search" },
];

/** Prototype file names (web/*.html) → page keys; used to rewrite links and redirect old prototype URLs. */
export const FILE_TO_KEY: Record<string, string> = Object.fromEntries([
  ...PAGES.map(p => [p.template, p.key]),
  ["activity.html", "activity"], ["item.html", "item"],
]);

export function pagePath(key: string, lang: Lang): string {
  const p = PAGES.find(x => x.key === key);
  if (!p) return lang === "en" ? "/en" : "/";
  return (lang === "en" ? p.en : null) ?? p.sq;
}

export const articleSection = (kind: "activity" | "publication") => (kind === "activity" ? "activities" : "publications");

export function articlePath(kind: "activity" | "publication", lang: Lang, id: number, slug: string): string {
  return `${pagePath(articleSection(kind), lang)}/${id}/${slug}`;
}

/** Map "activity.html?id=5", "activities.html?program=x" … to a pretty path for the given language. */
export function prettyFromFile(file: string, query: string, lang: Lang): string | null {
  const key = FILE_TO_KEY[file];
  if (!key) return null;
  const qs = new URLSearchParams(query);
  if (key === "activity" || key === "item") {
    const id = qs.get("id");
    const base = pagePath(key === "activity" ? "activities" : "publications", lang);
    return id && /^\d+$/.test(id) ? `${base}/${id}` : base;
  }
  const q = qs.toString();
  return pagePath(key, lang) + (q ? `?${q}` : "");
}

/** Every public path → (route, lang, article id?). */
export function matchPath(path: string): { key: string; lang: Lang; articleId?: number; slug?: string } | null {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  for (const lang of ["en", "sq"] as const) {
    for (const p of PAGES) {
      const base = lang === "en" ? p.en : p.sq;
      if (!base) continue;
      if (clean === base) return { key: p.key, lang };
      if (p.key === "activities" || p.key === "publications") {
        const m = new RegExp(`^${base.replace(/\//g, "\\/")}\\/(\\d+)(?:\\/([^/]+))?$`).exec(clean);
        if (m) return { key: p.key === "activities" ? "activity" : "publication", lang, articleId: Number(m[1]), slug: m[2] };
      }
    }
  }
  return null;
}
