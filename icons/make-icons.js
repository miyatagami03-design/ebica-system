// 使い方: node icons/make-icons.js （Playwright が必要）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'icon.html'));
  await p.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@700&display=block' }).catch(() => {});
  for (const s of [180, 192, 512]) {
    await p.setViewportSize({ width: s, height: s });
    await p.evaluate(async () => { await document.fonts.load('700 40px "BIZ UDPGothic"', '予約表作成'); await document.fonts.ready; });
    await p.screenshot({ path: path.join(__dirname, `icon-${s}.png`) });
  }
  await b.close();
})();
