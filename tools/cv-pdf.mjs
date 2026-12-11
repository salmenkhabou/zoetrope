// Renders resume.html to assets/Salmen_Khabou_CV.pdf (A4). Usage: node tools/cv-pdf.mjs
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(join(root, "resume.html")).href, { waitUntil: "networkidle" });
await page.emulateMedia({ media: "print" });
await page.pdf({ path: join(root, "assets", "Salmen_Khabou_CV.pdf"), format: "A4", printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log("wrote assets/Salmen_Khabou_CV.pdf");
