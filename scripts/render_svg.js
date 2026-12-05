// 사용법: node scripts/render_svg.js <svg가 있는 폴더>
// 폴더 안의 모든 .svg를 같은 이름의 .png로 변환한다 (Playwright + Chromium 사용, 무료).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const dir = process.argv[2];
  if (!dir) { console.error('사용법: node scripts/render_svg.js <폴더>'); process.exit(1); }
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg'));
  const browser = await chromium.launch();
  for (const f of files) {
    const svg = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
    const w = m ? Math.round(+m[1]) : 1200;
    const h = m ? Math.round(+m[2]) : 800;
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await page.locator('svg').first().screenshot({ path: path.join(dir, f.replace(/\.svg$/, '.png')) });
    await page.close();
    console.log('rendered', f);
  }
  await browser.close();
})();
