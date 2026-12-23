/**
 * Capture full-page screenshots of public routes at desktop and phone widths.
 *
 * Usage:
 *   node scripts/dev/capture-page-shots.mjs <baseUrl> <outDir> '<json pages>'
 *
 * pages: [{ "name": "home", "path": "/" }, ...]
 */
import puppeteer from 'puppeteer';
import fs from 'node:fs';

const base = process.argv[2];
const outDir = process.argv[3];
const pages = JSON.parse(process.argv[4]);
if (!base || !outDir || !Array.isArray(pages)) {
  console.error(
    'Usage: node scripts/dev/capture-page-shots.mjs <baseUrl> <outDir> \'[{"name":"home","path":"/"}]\'',
  );
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
});

for (const page of pages) {
  for (const vp of [
    { name: '1440', width: 1440, height: 900 },
    { name: '390', width: 390, height: 844 },
  ]) {
    const tab = await browser.newPage();
    await tab.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    try {
      await tab.goto(base + page.path, { waitUntil: 'networkidle2', timeout: 60000 });
      await tab.evaluate(() => {
        try {
          localStorage.setItem('cookie_consent', 'accepted');
          window.dispatchEvent(new StorageEvent('storage'));
        } catch {
          // ignore
        }
      });
      await tab.reload({ waitUntil: 'networkidle2', timeout: 60000 });
      await new Promise((r) => setTimeout(r, 1200));
      const file = `${outDir}/${page.name}-${vp.name}.png`;
      await tab.screenshot({ path: file, fullPage: true });
      console.log('saved', file);
    } catch (err) {
      console.error('fail', page.path, vp.name, err instanceof Error ? err.message : err);
    }
    await tab.close();
  }
}

await browser.close();
