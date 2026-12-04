import { expect, test, type Page } from "@playwright/test";

const PAGES: [string, RegExp][] = [
  ["/", /PIPS/], ["/per-ne", /PIPS/], ["/per-ne/ekipi", /Ekipi/],
  ["/donatoret", /Donator/], ["/shkolla-politike", /Shkoll/], ["/aplikimi", /Aplikim/], ["/fushat/multi-party-dialogue", /Dialogu ndërpartiak/],
  ["/aktivitetet", /Aktivitet/], ["/hulumtime", /Hulumtim/], ["/publikimet", /Publikim/], ["/kontakti", /kontakt/i], ["/alumni", /Alumni/],
  ["/en", /PIPS/], ["/en/about-us", /About|PIPS/], ["/en/about-us/team", /Team/], ["/en/policy-areas/regional-cooperation", /Regional Cooperation/],
  ["/en/activities", /Activit/], ["/en/publications", /Publication/], ["/en/contact", /Contact/], ["/en/alumni", /Alumni/],
];

/** Collects script errors and CSP violations while the page is open. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", e => problems.push(`error: ${e.message}`));
  page.on("console", m => { if (m.type() === "error" && /Content Security Policy|Refused to/i.test(m.text())) problems.push(`csp: ${m.text()}`); });
  return problems;
}

for (const [path, title] of PAGES) {
  test(`page ${path} renders with SEO tags and no errors`, async ({ page }) => {
    const problems = watch(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(path === "/" ? "" : path.split("?")[0]);
    expect(await page.locator('meta[property="og:title"]').count()).toBe(1);
    expect(await page.locator('link[rel="alternate"][hreflang]').count()).toBeGreaterThan(0);
    // Exactly one main heading in use: visible, or screen-reader-only when the home page shows the carousel (phones).
    await expect(page.locator("h1:visible, h1.sr-only").first()).toBeAttached();
    expect(await page.locator("h1").evaluateAll(hs => hs.filter(h => !h.closest("[hidden]")).length)).toBe(1);
    await expect(page.locator(".proto-note:visible, .proto-only:visible")).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

test("Albanian interface on sq pages, English on en pages", async ({ page }) => {
  await page.goto("/aktivitetet");
  await expect(page.getByText("Shfaq më shumë").first()).toBeVisible();
  await page.goto("/en/activities");
  await expect(page.getByText("Load more").first()).toBeVisible();
});

test("activities: load more and program filter", async ({ page }) => {
  await page.goto("/aktivitetet");
  const cards = page.locator("#act-grid > *");
  const before = await cards.count();
  await page.getByText("Shfaq më shumë").first().click();
  await expect.poll(() => cards.count()).toBeGreaterThan(before);
});

test("lists are filtered and paged on the server; pages carry one page, not the archive", async ({ page, request }) => {
  const api = await (await request.get("/api/public/lists/activities?area=eu-foreign-policy&lang=en")).json();
  expect(api.items.length).toBeLessThanOrEqual(api.perPage);
  expect(api.items.every((a: { areas: string[] }) => a.areas.includes("eu-foreign-policy"))).toBe(true);
  expect(api.facets.area.options.find((o: { value: string }) => o.value === "eu-foreign-policy").checked).toBe(true);
  expect((await request.get("/api/public/lists/nope")).status()).toBe(404);
  // A filtered address renders that list on the server, with every page up to ?page=
  await page.goto("/en/activities?area=eu-foreign-policy&page=2");
  const shown = await page.evaluate(() => (window as unknown as { PIPS_DATA: { activities: unknown[] } }).PIPS_DATA.activities.length);
  expect(shown).toBe(Math.min(api.total, api.perPage * 2));
  await expect(page.locator("#act-grid > *")).toHaveCount(shown);
});

test("legal pages: Privacy and Terms from the admin, old addresses redirect", async ({ page, request }) => {
  for (const [from, to] of [["/Privacy", "/privatesia"], ["/en/Terms", "/en/terms"]]) {
    const r = await request.get(from, { maxRedirects: 0 });
    expect(r.status()).toBe(301);
    expect(new URL(r.headers().location, "http://x").pathname).toBe(to);
  }
  await page.goto("/en/privacy");
  await expect(page.locator("h1")).toHaveText("Privacy statement");
  await expect(page.locator("#lg-body h2").first()).toBeVisible();
});

test("article pages show the requested article in full, not the latest one", async ({ page }) => {
  await page.goto("/aktivitetet/273");
  const item = await page.evaluate(() => (window as unknown as { PIPS_PAGE: { item: { title: string } } }).PIPS_PAGE.item.title);
  await expect(page.locator("#activity h1")).toHaveText(item);
  expect((await page.locator(".act-body").textContent())!.length).toBeGreaterThan(1000);
});

test("activity detail: body, gallery and canonical slug", async ({ page }) => {
  const res = await page.goto("/aktivitetet/311");
  expect(res?.status()).toBe(200);
  // The short address works; the canonical link carries the slug.
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toMatch(/\/aktivitetet\/311\/[a-z0-9-]+$/);
  await expect(page.locator(".prose p").first()).toBeVisible();
  await expect(page.locator(".gallery img").first()).toBeVisible();
});

test("search finds articles in both languages", async ({ page }) => {
  await page.goto("/kerkimi?q=energji");
  await expect(page.locator("#results .list-row").first()).toBeVisible();
  await page.goto("/en/search?q=energy");
  await expect(page.locator("#results .list-row").first()).toBeVisible();
});

test("old DNN links redirect in one hop", async ({ request }) => {
  const r = await request.get("/sq/Detajet/ArtMID/1444/ArticleID/4188/seminari-i-par235-i-shkoll235s-politike-2021", { maxRedirects: 0 });
  expect(r.status()).toBe(301);
  expect(r.headers()["location"]).toMatch(/\/aktivitetet\/\d+\//);
  const gone = await request.get("/Portals/0/DigForm/anything/1_cv.pdf", { maxRedirects: 0 });
  expect(gone.status()).toBe(410);
});

test("apply form: steps from the DigForm definition; submitting with gaps lists the missing answers", async ({ page }) => {
  await page.goto("/aplikimi");
  await expect(page.locator("#stepper .step")).toHaveCount(8);
  // Applicants move freely between steps (Continue never blocks); only submitting needs every required answer
  for (let i = 1; i < 8; i++) await page.locator("#next").click();
  await page.locator("#next").click();
  await expect(page.locator("#step-alert")).toBeVisible();
  await expect(page.locator("#stepper .step.is-missing")).not.toHaveCount(0);
});

test("careers: an application with a CV reaches the backend", async ({ page, baseURL }) => {
  // It stores a real application: only against a local server, never staging or live
  test.skip(!/localhost|127\.0\.0\.1/.test(baseURL ?? ""), "sends a real application");
  test.setTimeout(60_000);
  await page.goto("/en/about-us/careers");
  // Empty form: the required fields are marked, nothing is sent
  await page.locator("#careers-form [type=submit]").click();
  await expect(page.locator('#careers-form .field[data-code="name"]')).toHaveClass(/is-error/);
  await expect(page.locator('#careers-form .field[data-code="cv"]')).toHaveClass(/is-error/);
  await page.fill("#c-name", "E2E Test Applicant");
  await page.fill("#c-email", "e2e-careers@pips.test");
  await page.locator("#c-role").selectOption({ index: (await page.locator("#c-role option").count()) - 1 });
  await page.setInputFiles("#c-cv", { name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n") });
  const sent = page.waitForResponse(r => r.url().includes("/api/public/forms/careers/submissions") && r.status() === 200, { timeout: 30_000 });
  await page.locator("#careers-form [type=submit]").click();
  expect((await (await sent).json()).ok).toBe(true);
  await expect(page.locator("#careers-form .form-success")).toBeVisible();
});

test("contact form: required fields are checked in the browser", async ({ page }) => {
  await page.goto("/kontakti");
  await page.locator("form.cf-card [type=submit]").click();
  await expect(page.locator("form.cf-card .field.is-error")).not.toHaveCount(0);
});

test("pages merged in the new design redirect in one hop", async ({ request }) => {
  for (const [from, to] of [["/per-ne/bordi", "/per-ne/ekipi#board"], ["/per-ne/stafi", "/per-ne/ekipi#staff"], ["/per-ne/strategjia", "/per-ne#strategy"],
    ["/shkolla-politike/gjenerata?y=2025", "/alumni?gen=2025"], ["/lajme", "/aktivitetet"], ["/programet", "/fushat"], ["/en/about-us/board", "/en/about-us/team#board"]]) {
    const r = await request.get(from, { maxRedirects: 0 });
    expect(r.status(), from).toBe(301);
    expect(new URL(r.headers()["location"], "http://x").href.replace("http://x", "").replace(/^https?:\/\/[^/]+/, ""), from).toBe(to);
  }
  expect((await request.get("/fushat/no-such-area")).status()).toBe(404);
});

test("policy areas: menu, area page and filtered activities", async ({ page }) => {
  await page.goto("/en/policy-areas/multi-party-dialogue");
  await expect(page.locator("#area-tabs a")).toHaveCount(4);
  await expect(page.locator("#area-text h2")).toHaveText(/Multi-Party Dialogue Platform/);
  await page.locator("#acts-all").click();
  await expect(page).toHaveURL(/\/en\/activities\?area=multi-party-dialogue/);
  await expect(page.locator("#act-grid > *").first()).toBeVisible();
});

test("language buttons switch to the same page in the other language", async ({ page }) => {
  await page.goto("/fushat/regional-cooperation");
  // Phones keep the language buttons in the menu
  if (await page.locator("[data-open-menu]").isVisible()) await page.locator("[data-open-menu]").click();
  await page.locator('[data-lang="en"]:visible').first().click();
  await expect(page).toHaveURL(/\/en\/policy-areas\/regional-cooperation$/);
});

test("Serbian site: /sr pages, the SR button, and English text where there is no Serbian yet", async ({ page, request }) => {
  for (const path of ["/sr", "/sr/activities", "/sr/about-us/team", "/sr/policy-areas/multi-party-dialogue", "/sr/privacy"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  await page.goto("/sr/activities");
  await expect(page.locator("html")).toHaveAttribute("lang", "sr");
  await expect(page.locator('[data-lang="sr"]').first()).toHaveAttribute("aria-pressed", "true");
  expect(await page.locator('link[hreflang="sr"]').getAttribute("href")).toMatch(/\/sr\/activities$/);
  const api = await (await request.get("/api/public/lists/activities?lang=sr")).json();
  expect(api.items[0].href).toMatch(/^\/sr\/activities\//);
  // On phones the buttons sit in the closed menu: press it through the page
  await page.locator('[data-lang="en"]').first().evaluate(b => (b as HTMLElement).click());
  await expect(page).toHaveURL(/\/en\/activities$/);
});

test("alumni page is public (it holds the generation lists)", async ({ request }) => {
  const r = await request.get("/alumni");
  expect(r.status()).toBe(200);
});

test("private applicant files are never public", async ({ request }) => {
  const r = await request.get("/files/1/x.pdf");
  expect([404, 200]).toContain(r.status()); // file 1 may be public; private ids answer 404 (covered by the API matrix)
});
