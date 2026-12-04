// List pages (Activities, Publications, Research): filters, counts, sorting and paging happen here, on the server.
// The page and /api/public/lists/:list both use listPage(), so a filtered address renders the same list the API returns.

type Item = Record<string, unknown> & { id: string; iso?: string; year?: number };
type Area = { key: string; name: string };
export const LISTS = ["activities", "publications", "research"] as const;
export type ListKey = (typeof LISTS)[number];
export const PER_PAGE = 12;

// Activity types and publication types PIPS uses; a filter only offers the ones the content has (research kinds always show)
const ACTIVITY_TYPES = ["Seminar", "Regional Event", "Roundtable", "Conference", "Press"];
const PUBLICATION_TYPES = ["Annual Report", "Brochure", "Strategy", "Newsletter", "Open Call"];
const RESEARCH_KINDS = ["Policy Brief", "Research Paper", "Report"];
const RESEARCH_TOPICS = ["Energy", "Transitional Justice", "Rule of Law", "EU Integration", "Digital Governance", "Gender & Disinformation"];

interface Facet { key: string; param: string; values: (x: Item) => string[]; options: (all: Item[], areas: Area[]) => string[]; label?: (v: string, areas: Area[]) => string }
const str = (v: unknown) => (v == null ? [] : [String(v)]);
const areaFacet: Facet = {
  key: "area", param: "area", values: x => (x.areas as string[] | undefined) ?? [],
  options: (_all, areas) => areas.map(a => a.key), label: (v, areas) => areas.find(a => a.key === v)?.name ?? v,
};
const yearFacet: Facet = { key: "year", param: "year", values: x => str(x.year), options: all => [...new Set(all.map(x => String(x.year)))].sort((a, b) => Number(b) - Number(a)) };
const present = (known: string[], all: Item[], field: string) =>
  [...known, ...new Set(all.map(x => String(x[field] ?? "")))].filter((t, i, arr) => t && arr.indexOf(t) === i && all.some(x => x[field] === t));

const DEFS: Record<ListKey, { facets: Facet[]; search: boolean; sort: boolean; feature: boolean }> = {
  activities: {
    facets: [{ key: "category", param: "category", values: x => str(x.category), options: all => ACTIVITY_TYPES.filter(c => all.some(a => a.category === c)) }, areaFacet, yearFacet],
    search: true, sort: true, feature: false,
  },
  publications: {
    facets: [{ key: "type", param: "type", values: x => str(x.kind), options: all => present(PUBLICATION_TYPES, all, "kind") }, yearFacet, areaFacet],
    search: true, sort: false, feature: true,
  },
  research: {
    facets: [
      { key: "kind", param: "type", values: x => str(x.kind), options: () => RESEARCH_KINDS },
      yearFacet,
      { key: "topic", param: "topic", values: topicsOf, options: all => [...RESEARCH_TOPICS, ...new Set(all.flatMap(topicsOf))].filter((t, i, arr) => arr.indexOf(t) === i) },
      areaFacet,
    ],
    search: true, sort: false, feature: true,
  },
};
function topicsOf(x: Item): string[] { const t = x.topics as string[] | undefined; return t?.length ? t : str(x.topic); }

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const haystack = (x: Item) => norm([x.title, x.summary, x.excerpt, x.kind, x.category, topicsOf(x).join(" "), ((x.authors as string[] | undefined) ?? []).join(" "), x.year].join(" "));

export type ListQuery = Record<string, unknown>;
const listParam = (q: ListQuery, k: string) => String(q[k] ?? "").split(",").map(s => s.trim()).filter(Boolean).slice(0, 30);

/** One page of a list, plus the counts each filter option would give (with the other filters applied). */
export function listPage(list: ListKey, all: Item[], areas: Area[], query: ListQuery, opts: { upTo?: boolean } = {}) {
  const def = DEFS[list];
  const chosen: Record<string, Set<string>> = {};
  for (const f of def.facets) chosen[f.key] = new Set(listParam(query, f.param));
  // Old ?program= links: a programme that became a policy area filters by that area
  if (def.facets.includes(areaFacet)) listParam(query, "program").filter(p => areas.some(a => a.key === p)).forEach(p => chosen.area.add(p));
  const q = def.search ? String(query.q ?? "").trim().slice(0, 200) : "";
  const words = norm(q).split(/\s+/).filter(Boolean);
  const sort = def.sort && query.sort === "old" ? "old" : "new";

  const byDate = all.slice().sort((a, b) => (sort === "new" ? (b.iso ?? "").localeCompare(a.iso ?? "") : (a.iso ?? "").localeCompare(b.iso ?? "")));
  const matchQ = (x: Item) => !words.length || words.every(w => haystack(x).includes(w));
  const match = (x: Item, skip?: string) => matchQ(x) && def.facets.every(f => f.key === skip || !chosen[f.key].size || f.values(x).some(v => chosen[f.key].has(v)));

  const filtering = !!q || Object.values(chosen).some(s => s.size > 0);
  // Publications and Research lead with their latest item while nothing is filtered; it is left out of the list below it
  const featured = def.feature && !filtering ? byDate[0] ?? null : null;
  const results = byDate.filter(x => match(x) && x !== featured);
  const page = Math.max(1, Math.min(Number(query.page) || 1, 1000));
  // A page address (?page=3) renders pages 1–3 together, so "Load more" carries on from where the reader is
  const items = results.slice(opts.upTo ? 0 : (page - 1) * PER_PAGE, page * PER_PAGE);

  const facets = Object.fromEntries(def.facets.map(f => {
    const base = byDate.filter(x => match(x, f.key));
    return [f.key, {
      param: f.param,
      options: f.options(all, areas).map(v => ({ value: v, label: f.label ? f.label(v, areas) : v, count: base.filter(x => f.values(x).includes(v)).length, checked: chosen[f.key].has(v) })),
    }];
  }));
  return {
    list, q, sort, page, perPage: PER_PAGE, filtering,
    total: results.length, totalAll: all.length, pages: Math.max(1, Math.ceil(results.length / PER_PAGE)),
    featured, items, facets,
    filters: Object.fromEntries(Object.entries(chosen).map(([k, v]) => [k, [...v]])),
  };
}
export type ListPage = ReturnType<typeof listPage>;
