import { usersStep, settingsStep } from "./01-02-users-settings.js";
import { categoriesStep, programsStep } from "./03-04-taxonomy.js";
import { articlesStep, linksStep, documentsStep, galleryStep, revisionsStep } from "./08-12-articles.js";
import { htmlBlocksStep, pagesStep } from "./13-14-pages.js";
import { contactStep, finalizeStep, verifyStep } from "./17-19-contact-finalize.js";
import type { Step } from "./types.js";

// Ordered import. Files (05–07) and forms/submissions (15–16) are added in phases P2 and P3.
export const STEPS: Step[] = [
  usersStep, settingsStep, categoriesStep, programsStep,
  articlesStep, linksStep, documentsStep, galleryStep, revisionsStep,
  htmlBlocksStep, pagesStep, contactStep, finalizeStep, verifyStep,
];
