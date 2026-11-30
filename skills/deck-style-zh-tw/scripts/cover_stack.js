// 封面主視覺：等角堆疊（每層一個名稱），輸出 PNG 給 cover({ image }) 用
//   node cover_stack.js out.png "L1:入口" "L2:路由" "L3:流程" "L4:關卡"
// 顏色依層數在三色之間取（灰 → 橘 → 淺藍 → 藍 → 深藍）。需要 sharp。
const sharp = require("./need.js")("sharp", "把封面圖轉成 PNG");
const [out, ...items] = process.argv.slice(2);
if (!out || !items.length) { console.error('用法：node cover_stack.js out.png "L1:入口" "L2:路由" ...'); process.exit(2); }
const PAL = ["#8A97AA", "#D9772B", "#5B8EC9", "#1E6FBA", "#2B4C7E", "#16233A"];
const L = items.slice(0, 6).map((t, i) => { const [id, nm = ""] = t.split(":"); return [id, nm, PAL[i]]; });
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (c) => Math.max(0, Math.min(255, Math.round(f > 0 ? c + (255 - c) * f : c * (1 + f)))); return `rgb(${m(r)},${m(g)},${m(b)})`; }
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const WD = 640, HT = 640, cx = 360, w = 330, h = 165, t = 30, gap = Math.min(88, 420 / L.length), y0 = 40;
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WD} ${HT}" width="${WD * 2}" height="${HT * 2}">`;
for (let i = L.length - 1; i >= 0; i--) {
  const [id, nm, c] = L[i]; const y = y0 + i * gap;
  s += `<path d="M${cx - w / 2} ${y + h / 2} L${cx} ${y + h} L${cx} ${y + h + t} L${cx - w / 2} ${y + h / 2 + t} Z" fill="${shade(c, -0.25)}"/>`;
  s += `<path d="M${cx} ${y + h} L${cx + w / 2} ${y + h / 2} L${cx + w / 2} ${y + h / 2 + t} L${cx} ${y + h + t} Z" fill="${shade(c, -0.42)}"/>`;
  s += `<path d="M${cx} ${y} L${cx + w / 2} ${y + h / 2} L${cx} ${y + h} L${cx - w / 2} ${y + h / 2} Z" fill="${c}"/>`;
  s += `<path d="M${cx} ${y + 18} L${cx + w / 2 - 36} ${y + h / 2} L${cx} ${y + h - 18} L${cx - w / 2 + 36} ${y + h / 2} Z" fill="none" stroke="${shade(c, 0.35)}" stroke-width="1.5" opacity="0.7"/>`;
  const ly = y + h / 2 + t / 2;
  s += `<path d="M${cx - w / 2 - 6} ${ly} L${cx - w / 2 - 34} ${ly}" stroke="#9FB4CE" stroke-width="1.5"/>`;
  s += `<text x="${cx - w / 2 - 40}" y="${ly + 7}" text-anchor="end" font-size="24" font-weight="800" fill="#FFFFFF" font-family="Microsoft JhengHei,Noto Sans TC,Arial,sans-serif">${esc(id)}<tspan font-weight="500" fill="#9FB4CE" dx="6">${esc(nm)}</tspan></text>`;
}
s += "</svg>";
sharp(Buffer.from(s)).png().toFile(out).then(() => console.log("wrote", out));
