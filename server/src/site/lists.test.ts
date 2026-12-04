import { describe, expect, it } from "vitest";
import { PER_PAGE, listPage } from "./lists.js";

const areas = [{ key: "eu", name: "EU" }, { key: "gov", name: "Governance" }];
const acts = Array.from({ length: 30 }, (_, i) => ({
  id: String(i), title: `Activity ${i}`, iso: `20${10 + (i % 10)}-01-${String(1 + (i % 28)).padStart(2, "0")}`, year: 2010 + (i % 10),
  category: "Activity", areas: i % 3 === 0 ? ["eu", "gov"] : ["gov"],
}));
const research = [
  { id: "a", title: "Energy prices", summary: "", kind: "Policy Brief", topics: ["Energy"], areas: ["eu"], iso: "2025-05-01", year: 2025 },
  { id: "b", title: "Rule of law", summary: "Courts and énergie", kind: "Report", topics: ["Rule of Law"], areas: [], iso: "2026-01-01", year: 2026 },
  { id: "c", title: "Older paper", summary: "", kind: "Report", topics: [], topic: "General", areas: ["gov"], iso: "2020-01-01", year: 2020 },
];

describe("server lists", () => {
  it("pages the full list, newest first", () => {
    const r = listPage("activities", acts, areas, {});
    expect(r.total).toBe(30);
    expect(r.items).toHaveLength(PER_PAGE);
    expect(r.pages).toBe(3);
    expect(r.items[0].iso! >= r.items[1].iso!).toBe(true);
  });
  it("filters by area and counts the other options with the other filters on", () => {
    const r = listPage("activities", acts, areas, { area: "eu", year: "2010" });
    expect(r.items.every(x => (x.areas as string[]).includes("eu") && x.year === 2010)).toBe(true);
    expect(r.facets.area.options.find(o => o.value === "gov")!.count).toBe(3); // 2010 has items 0, 10, 20; all in gov
    expect(r.facets.area.options.find(o => o.value === "eu")!.checked).toBe(true);
  });
  it("returns the requested page, or every page up to it", () => {
    expect(listPage("activities", acts, areas, { page: "3" }).items).toHaveLength(6);
    expect(listPage("activities", acts, areas, { page: "2" }, { upTo: true }).items).toHaveLength(24);
  });
  it("maps old ?program= links to the area of the same key", () => {
    expect(listPage("activities", acts, areas, { program: "eu,unknown" }).filters.area).toEqual(["eu"]);
  });
  it("features the latest research only while nothing is filtered", () => {
    const r = listPage("research", research, areas, {});
    expect(r.featured?.id).toBe("b");
    expect(r.items.map(x => x.id)).toEqual(["a", "c"]);
    expect(listPage("research", research, areas, { type: "Report" }).featured).toBeNull();
  });
  it("searches activities and publications by a word too", () => {
    expect(listPage("activities", acts, areas, { q: "activity" }).total).toBe(30);
    expect(listPage("activities", acts, areas, { q: "seminar" }).total).toBe(0);
    expect(listPage("publications", research, areas, { q: "courts" }).items.map(x => x.id)).toEqual(["b"]);
  });
  it("searches research words without accents", () => {
    expect(listPage("research", research, areas, { q: "energie" }).items.map(x => x.id)).toEqual(["b"]);
    expect(listPage("research", research, areas, { q: "energy" }).items.map(x => x.id)).toEqual(["a"]);
  });
});
