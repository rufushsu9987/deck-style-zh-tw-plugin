// 把 HTML 片段截成透明背景 PNG（畫面示意、情境插圖用）。需要 playwright。
//   node render_html.js specs.js <輸出資料夾>
// specs.js 匯出陣列：[["檔名", "<div style='width:600px'>…</div>", 寬, 高], ...]
//   或匯出函式 ({ scene, screen }) => 上面的陣列（templates/art_specs.js 就是這種）
const { chromium } = require("./need.js")("playwright", "把 HTML 畫成 PNG");
const path = require("path"), fs = require("fs");
(async () => {
  if (!process.argv[3]) { console.error("用法：node render_html.js <規格檔.js> <輸出資料夾>"); process.exit(2); }
  // 規格檔可以匯出陣列，或匯出函式 ({ scene, screen }) => 陣列（插圖用，這樣複製到哪裡都能跑）
  let specs = require(path.resolve(process.argv[2]));
  if (typeof specs === "function") specs = specs(require("./scene.js"));
  const out = path.resolve(process.argv[3]); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ deviceScaleFactor: 2 });
  for (const [name, html, w, h] of specs) {
    await pg.setViewportSize({ width: w + 40, height: h + 200 });
    await pg.setContent(`<html><head><style>html,body{margin:0;padding:0;background:transparent}*{font-family:'Microsoft JhengHei','Noto Sans TC',sans-serif}</style></head><body>${html}</body></html>`);
    await pg.evaluate(() => document.fonts.ready);
    const el = await pg.$("body > *");
    await el.screenshot({ path: path.join(out, name + ".png"), omitBackground: true });
  }
  await b.close(); console.log("rendered", specs.length);
})();
