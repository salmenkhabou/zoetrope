// Full-page captures of project sites, 1280px wide.
// Usage: node tools/capture.mjs <out_dir> <id>=<url> [<id>=<url> ...]
// Then: python3 tools/prep.py <out_dir>/<id>.png <id>   (writes the wall, HD and full-page textures)
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const [out, ...pairs] = process.argv.slice(2);
if (!out || !pairs.length) { console.error("usage: node tools/capture.mjs <out_dir> <id>=<url> ..."); process.exit(1); }
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const pair of pairs) {
  const i = pair.indexOf("="); const id = pair.slice(0, i), url = pair.slice(i + 1);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 }).catch(() => page.waitForTimeout(3000));
    await page.waitForTimeout(1500);
    // scroll through once so lazy images and reveal animations load
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(h, 4000); y += 400) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(250); }
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/${id}.png`, fullPage: true, timeout: 60000 });
    console.log("ok", id, h);
  } catch (e) { console.log("fail", id, e.message.slice(0, 160)); }
  await ctx.close();
}
await browser.close();
