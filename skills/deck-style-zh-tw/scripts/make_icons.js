// 產生 lucide 圖示 PNG（每個名稱 × 11 種版型色）
//   node make_icons.js <輸出資料夾> LuRocket LuCalendar ...
// 需要 react、react-dom、react-icons、sharp。名稱查 https://react-icons.github.io/react-icons/icons/lu/
const need = require("./need.js");
const React = need("react", "畫圖示");
const { renderToStaticMarkup } = need("react-dom/server", "畫圖示");
const sharp = need("sharp", "把圖示轉成 PNG");
const fs = require("fs");
const path = require("path");
const lu = need("react-icons/lu", "lucide 圖示");
const [out, ...names] = process.argv.slice(2);
if (!out || !names.length) { console.error("用法：node make_icons.js <輸出資料夾> LuRocket [LuXxx ...]"); process.exit(2); }
const cols = { navy: "#16233A", grey: "#5D6B80", blue: "#1E6FBA", orange: "#D9772B", purple: "#5B8EC9", green: "#2B4C7E", red: "#C25E1F", wine: "#16233A", white: "#FFFFFF", sky: "#6FB1E6", amber: "#F5C77A" };
fs.mkdirSync(out, { recursive: true });
(async () => {
  const missing = [];
  for (const n of names) {
    if (!lu[n]) { missing.push(n); continue; }
    for (const [ck, c] of Object.entries(cols)) {
      const svg = renderToStaticMarkup(React.createElement(lu[n], { size: 256, color: c, strokeWidth: 2 }));
      await sharp(Buffer.from(svg)).png().toFile(path.join(out, `${n}-${ck}.png`));
    }
  }
  console.log(missing.length ? `找不到：${missing.join(", ")}` : `完成 ${names.length} 個圖示`);
  process.exit(missing.length ? 1 : 0);
})();
