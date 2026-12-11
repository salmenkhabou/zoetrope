// Screenshots the 3D site at several scroll positions.
// Usage: node tools/shoot.mjs <url> <outdir> [w] [h] [progress,progress,...]
let pw;
try { pw = await import("playwright"); } catch { pw = await import("playwright-core"); }
import { mkdirSync } from "node:fs";
const [url, out, w = "1280", h = "720", list = "0,0.03,0.12,0.24,0.33,0.40,0.43,0.52,0.80,0.92,0.99"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const opts = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
if (process.env.CHROME) opts.executablePath = process.env.CHROME;
const browser = await pw.chromium.launch(opts);
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const logs = [];
page.on("console", (m) => logs.push(m.type() + ": " + m.text()));
page.on("pageerror", (e) => logs.push("pageerror: " + e.message));
await page.goto(url, { waitUntil: "load" });
await page.waitForFunction(() => window.__zoe && window.__zoe.ready, null, { timeout: 60000 }).catch(() => logs.push("not ready"));
await page.waitForTimeout(1500);
for (const v of list.split(",").map(Number)) {
  await page.evaluate((v) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    window.scrollTo(0, v * max);
    window.__zoe.setProgress(v);
  }, v);
  await page.waitForTimeout(1400);
  await page.screenshot({ path: `${out}/p${String(v).replace(".", "_")}.jpg`, type: "jpeg", quality: 70 });
}
console.log(logs.slice(0, 20).join("\n"));
await browser.close();
