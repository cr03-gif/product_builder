// 사용법: node scripts/render_images.js <이미지 폴더>
// 폴더 안의 .html(권장) / .svg 를 같은 이름의 .png로 변환한다 (Playwright + Chromium, 무료).
// .html은 <html data-w="1200" data-h="675"> 로 크기를 지정한다. 없으면 1200x800.
// .svg는 viewBox 크기를 사용한다.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const dir = process.argv[2];
  if (!dir) { console.error('사용법: node scripts/render_images.js <폴더>'); process.exit(1); }
  const files = fs.readdirSync(dir).filter(f => /\.(html|svg)$/.test(f));
  const browser = await chromium.launch();
  let bad = 0;
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    let w = 1200, h = 800;
    if (f.endsWith('.html')) {
      const m = src.match(/data-w="(\d+)"[^>]*data-h="(\d+)"|data-h="(\d+)"[^>]*data-w="(\d+)"/);
      if (m) { w = +(m[1] || m[4]); h = +(m[2] || m[3]); }
    } else {
      const m = src.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
      if (m) { w = Math.round(+m[1]); h = Math.round(+m[2]); }
    }
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    if (f.endsWith('.html')) await page.setContent(src, { waitUntil: 'load' });
    else await page.setContent(`<html><body style="margin:0">${src}</body></html>`);
    // 내용이 캔버스를 넘치면 경고 (글자 잘림 방지)
    const overflow = await page.evaluate(() => {
      const d = document.documentElement;
      return { sw: d.scrollWidth, sh: d.scrollHeight };
    });
    if (f.endsWith('.html') && (overflow.sw > w + 1 || overflow.sh > h + 1)) {
      console.warn(`WARN ${f}: 내용이 ${w}x${h}를 넘침 (${overflow.sw}x${overflow.sh}) - 글자 크기나 여백을 줄이세요`);
      bad++;
    }
    await page.screenshot({ path: path.join(dir, f.replace(/\.(html|svg)$/, '.png')), clip: { x: 0, y: 0, width: w, height: h } });
    await page.close();
    console.log('rendered', f, `${w}x${h}`);
  }
  await browser.close();
  if (bad) process.exitCode = 2;
})();
