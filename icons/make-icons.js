// 使い方: node icons/make-icons.js （Playwright が必要）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'icon.html'));
  for (const s of [180, 192, 512]) {
    await p.setViewportSize({ width: s, height: s });
    await p.screenshot({ path: path.join(__dirname, `icon-${s}.png`) });
  }
  await b.close();
})();
