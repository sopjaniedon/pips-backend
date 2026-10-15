// Migration CLI. Phase P0 provides `baseline`: counts in the legacy DB that every later import step is verified against.
// Usage: pnpm migrate baseline
import { select, closeLegacy } from "./legacy/mssql.js";

export const BASELINE_QUERIES: Record<string, string> = {
  articles: "SELECT COUNT(*) n FROM EasyDNNNews",
  articlesActive: "SELECT COUNT(*) n FROM EasyDNNNews WHERE Active = 1",
  translationsEn: "SELECT COUNT(*) n FROM EasyDNNNewsContentLocalization WHERE LocaleCode = 'en-GB'",
  categories: "SELECT COUNT(*) n FROM EasyDNNNewsCategoryList",
  articleCategories: "SELECT COUNT(*) n FROM EasyDNNNewsCategories",
  programYearValues: "SELECT COUNT(*) n FROM EasyDNNfieldsMultiSelected",
  documents: "SELECT COUNT(*) n FROM EasyDNNNewsDocuments",
  galleryPictures: "SELECT COUNT(*) n FROM EasyGalleryPictures",
  articleRevisions: "SELECT COUNT(*) n FROM EasyDNNNewsArchive",
  htmlVersions: "SELECT COUNT(*) n FROM HtmlText",
  htmlModules: "SELECT COUNT(DISTINCT ModuleID) n FROM HtmlText",
  formFields: "SELECT COUNT(*) n FROM DigFormField",
  submissions: "SELECT COUNT(*) n FROM DigFormItem",
  submissionValues: "SELECT COUNT(*) n FROM DigFormItemData",
  contactMessages: "SELECT COUNT(*) n FROM Feedback",
  users: "SELECT COUNT(*) n FROM Users",
  urlProviderRows: "SELECT COUNT(*) n FROM EasyDNNnewsUrlNewProviderData",
  tabUrls: "SELECT COUNT(*) n FROM TabUrls",
};

async function baseline() {
  const out: Record<string, number> = {};
  for (const [k, q] of Object.entries(BASELINE_QUERIES)) out[k] = (await select<{ n: number }>(q))[0].n;
  // Prove the connection really is read-only (the DB is READ_ONLY and the login is db_datareader).
  const ro = await select<{ ro: number }>("SELECT CAST(DATABASEPROPERTYEX('PipsLegacy','Updateability') AS nvarchar(20)) AS ro");
  console.log(JSON.stringify({ updateability: ro[0].ro, counts: out }, null, 2));
}

const cmd = process.argv[2];
try {
  if (cmd === "baseline") await baseline();
  else {
    console.error("usage: migrate baseline");
    process.exitCode = 1;
  }
} finally {
  await closeLegacy();
}
