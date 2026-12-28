// deck-style-zh-tw 版型函式庫
// 白底、深藍標題、藍色重點字、橘色點綴；三色＋灰階。內容頁一律用 head() 開頭。
//
//   const { makeDeck, C } = require("<skill>/scripts/lib.js");
//   const D = makeDeck({ title: "簡報名稱", foot: "單位 · 簡報名稱" });
//   const { T, head, card, arrow, ... } = D;
//   D.sec("章節");                      // 換章節（PowerPoint 的 section）
//   D.page((n) => { const s = head(n, { kicker, title, sub }); ... });
//   D.build("out.pptx");                // 產生檔案並寫入主題色
const path = require("path");
const fs = require("fs");
const pptxgen = require("./need.js")("pptxgenjs", "產生 pptx");

const FONT = "Microsoft JhengHei", MONO = "Consolas";
const W = 13.333, H = 7.5;

// 三色：深藍 navy（標題、主結構）、藍 blue（重點、流程）、橘 orange（提醒、例外、要注意）＋灰階。
// purple、green 只是藍色系的深淺，不是另外的顏色；red 用深橘代替紅色。
const C = {
  navy: "16233A", ink: "1F2A3A", grey: "5D6B80", dim: "8A97AA", faint: "B5C2D3", line: "D9E1EC",
  tint: "EEF2F7", paper: "F7F9FC", white: "FFFFFF",
  blue: "1E6FBA", orange: "D9772B", purple: "5B8EC9", green: "2B4C7E", red: "C25E1F", wine: "16233A",
  sky: "6FB1E6", mist: "9FB4CE", deep: "1E3352", amber: "F5C77A",
  redTint: "FBEFE6", greenTint: "EAF0F7", blueTint: "EAF2FB", purpleTint: "EEF2F7", orangeTint: "FCF3EA",
  term: "1F2A3A",
};

const ASSETS = path.join(__dirname, "..", "assets");

function makeDeck({ title, foot = "", author = "", chips = null, artDir = null, iconDir = null, themeName = null }) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = title;
  if (author) { pres.author = author; pres.company = author.replace(/&/g, "&amp;"); }
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.defineSlideMaster({
    title: "CONTENT", background: { color: "FFFFFF" },
    objects: [
      { line: { x: 0.56, y: 7.0, w: W - 1.12, h: 0, line: { color: C.line, width: 0.75 } } },
      { text: { text: foot, options: { x: 0.56, y: 7.06, w: 8, h: 0.3, fontSize: 9.5, color: C.dim, fontFace: FONT, margin: 0, valign: "middle" } } },
    ],
  });
  pres.defineSlideMaster({ title: "DARK", background: { color: C.navy }, objects: [
    { rect: { x: 0, y: 0, w: 0.22, h: H, fill: { color: C.blue }, line: { color: C.blue, width: 0 } } },
  ] });

  const D = { pres, C, FONT, MONO, W, H, slides: [], section: "開場", chipsDef: chips, artDir, iconDir, nav: null,
    // boxes＝方塊頁（只有卡片、表格、直線）太多時提醒；seq、gantt、圖表、圖片與 figures.js 的構圖都算「有圖」
    // 版面檢查：notes＝每頁要有講稿、takeaway＝淺色內容頁要有頁底結論條；strict 或環境變數 DECK_STRICT=1 時有問題就中止
    lint: { notes: true, takeaway: true, boxes: true, strict: process.env.DECK_STRICT === "1" }, warnings: [], cur: {} };
  D.warn = (msg) => D.warnings.push(`p.${D.n || "?"}：${msg}`);
  D.sec = (t) => { D.section = t; D.pendingSection = t; };
  // 每頁先登記成函式，最後一次產生，才知道總頁數
  D.page = (fn) => D.slides.push({ fn, section: D.section, newSec: D.pendingSection || !D.slides.length ? (D.pendingSection = null, true) : false });
  // 某一章節的頁碼範圍，給簡報地圖用：range("A 安裝") → "p.4–7"
  D.range = (name) => {
    const idx = D.slides.map((s, i) => [s.section, i + 1]).filter(([s]) => s === name).map(([, i]) => i);
    if (!idx.length) throw new Error(`D.range：找不到章節「${name}」；章節名稱要和 D.sec() 一字不差`);
    return idx.length > 1 ? `p.${idx[0]}–${idx[idx.length - 1]}` : `p.${idx[0]}`;
  };
  D.build = async (file) => {
    D.total = D.slides.length;
    const kinds = [];
    D.slides.forEach((it, i) => {
      if (it.newSec) pres.addSection({ title: it.section });
      D.n = i + 1; D.cur = {};
      it.fn(i + 1, it.section);
      if (D.lint.notes && D.cur.slide && !D.cur.notes) D.warn("沒有講稿（s.addNotes）");
      if (D.lint.takeaway && D.cur.kind === "content" && !D.cur.takeaway) D.warn("淺色內容頁沒有頁底結論條（takeaway）");
      if (D.cur.kind === "content") kinds.push([i + 1, !!D.cur.figure]); else kinds.push([i + 1, true, true]);
    });
    if (D.lint.boxes) boxLint(kinds);
    if (D.warnings.length) {
      console.warn(`⚠ 版面檢查 ${D.warnings.length} 項（估算值，請轉 PDF 確認）：\n  ` + D.warnings.join("\n  "));
      if (D.lint.strict) throw new Error(`版面檢查有 ${D.warnings.length} 項問題（strict 模式）`);
    }
    await pres.writeFile({ fileName: file });
    await writeTheme(file, themeName || title);
    return file;
  };
  // 方塊頁檢查：連續三頁都是方塊，或內容頁有六成以上是方塊，就提醒換構圖
  function boxLint(kinds) {
    let run = [];
    const flush = () => { if (run.length >= 3) D.warnings.push(`p.${run[0]}–${run[run.length - 1]}：連續 ${run.length} 頁只有方塊或表格，挑一頁改用構圖元件（見 references/compositions.md）`); run = []; };
    kinds.forEach(([n, fig]) => { if (fig) flush(); else run.push(n); });
    flush();
    const body = kinds.filter((k) => !k[2]), plain = body.filter((k) => !k[1]);
    if (body.length >= 5 && plain.length / body.length >= 0.6) D.warnings.push(`整份：${body.length} 頁內容有 ${plain.length} 頁只有方塊或表格（p.${plain.map((k) => k[0]).join("、")}），請換掉一部分`);
  }
  Object.assign(D, helpers(D));
  return D;
}

// pptxgenjs 寫入的是 Office 預設色票；這裡把主題色改成本版型的三色，PowerPoint 裡改色時才會看到同一組顏色。
async function writeTheme(file, name) {
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const part = "ppt/theme/theme1.xml";
  const xml = await zip.file(part).async("string");
  const esc = String(name).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const slots = { dk1: C.navy, lt1: "FFFFFF", dk2: C.ink, lt2: C.tint, accent1: C.blue, accent2: C.orange, accent3: C.purple,
    accent4: C.green, accent5: C.red, accent6: C.grey, hlink: C.blue, folHlink: C.purple };
  const scheme = `<a:clrScheme name="${esc}">` + Object.entries(slots).map(([k, v]) => `<a:${k}><a:srgbClr val="${v}"/></a:${k}>`).join("") + "</a:clrScheme>";
  const out = xml.replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, () => scheme)
    .replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, (_, h) => `${h}${esc}"`);
  zip.file(part, out);
  // 拿掉資料夾項目：有些雲端服務遇到資料夾項目會開不起來
  Object.keys(zip.files).filter((k) => zip.files[k].dir).forEach((k) => { delete zip.files[k]; });
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

function helpers(D) {
  const { pres } = D;
  const S = pres.shapes;
  // 文字：預設無內距、靠上；text 可以是字串或 [{ text, options }]
  const T = (s, text, x, y, w, h, o = {}) => {
    const opt = Object.assign({ x, y, w, h, fontSize: 12, color: C.ink, margin: 0, valign: "top", isTextBox: true, fontFace: FONT, paraSpaceAfter: 0 }, o);
    lintText(text, opt);
    return s.addText(text, opt);
  };
  // ── 版面檢查（估算）：文字超出框、最後一行只剩一個字、超出內容區 ──
  const isWide = (ch) => ch.charCodeAt(0) > 0x2000;
  const strW = (t, fs, bold) => [...String(t)].reduce((a, ch) => a + (isWide(ch) ? 1 : 0.58), 0) * fs / 72 * (bold ? 1.04 : 1);
  const paras = (text, fs, bold) => {
    // 回傳每一段的 [寬度, 字型大小]；runs 的 breakLine 與 \n 都算換段
    const out = [[0, fs]];
    const add = (str, f, b) => String(str).split("\n").forEach((piece, i) => { if (i) out.push([0, f]); const last = out[out.length - 1]; last[0] += strW(piece, f, b); last[1] = Math.max(last[1], f); });
    if (Array.isArray(text)) text.forEach((r) => { const ro = r.options || {}; add(r.text, ro.fontSize || fs, ro.bold ?? bold); if (ro.breakLine) out.push([0, fs]); });
    else add(text, fs, bold);
    return out;
  };
  function lintText(text, o) {
    if (o.lint === false) return;
    const m = (typeof o.margin === "number" ? o.margin : 0) / 72, innerW = o.w - 2 * m, fs = o.fontSize || 12;
    if (innerW <= 0.05) return;
    const ps = paras(text, fs, !!o.bold);
    let need = 0, orphan = false;
    ps.forEach(([pw, f]) => {
      const lines = Math.max(1, Math.ceil(pw / innerW - 0.02));
      need += lines * f * 1.2 / 72 * (o.lineSpacingMultiple || 1);
      if (lines > 1 && pw - (lines - 1) * innerW < f / 72 * 1.1) orphan = true;
    });
    const snip = (Array.isArray(text) ? text.map((r) => r.text).join("") : String(text)).replace(/\s+/g, " ").slice(0, 18);
    if (need + 2 * m > o.h + 0.08) D.warn(`文字可能超出框（需要約 ${(need + 2 * m).toFixed(2)}″，框高 ${o.h.toFixed(2)}″）：「${snip}」`);
    else if (orphan) D.warn(`最後一行可能只剩一個字：「${snip}」`);
    if (D.cur.kind === "content" && o.y < 7.0 && o.y + o.h > 6.9) D.warn(`超出內容區（y ${o.y.toFixed(2)}＋${o.h.toFixed(2)} > 6.85）：「${snip}」`);
    if (D.cur.kind === "content" && o.x + o.w > W - 0.5 && o.y < 7.0) D.warn(`超出右邊界（x ${o.x.toFixed(2)}＋${o.w.toFixed(2)} > 12.83）：「${snip}」`);
  }
  // 標題字級：放得下就用 base，放不下等比縮小（不靠 PowerPoint 的自動縮字，因為它不一定生效）
  function fitSize(lines, width, base, min, bold = true) {
    const widest = Math.max(...lines.map((l) => strW(l.replace(/[{}]/g, ""), base, bold)));
    const fs = widest > width ? Math.max(min, Math.floor(base * width / widest * 2) / 2) : base;
    if (strW(lines.reduce((a, b) => (a.length > b.length ? a : b), "").replace(/[{}]/g, ""), fs, bold) > width + 0.05) D.warn(`標題太長，縮到 ${min}pt 仍放不下，請縮短：「${lines[0].slice(0, 18)}」`);
    return fs;
  }
  // 矩形：o.round 圓角、o.shadow 陰影、o.dash 虛線、o.lw 線寬、o.tr 透明度
  const rect = (s, x, y, w, h, fill, line, o = {}) => s.addShape(o.round ? S.ROUNDED_RECTANGLE : S.RECTANGLE, Object.assign({ x, y, w, h,
    fill: { color: fill, transparency: o.tr || 0 }, line: { color: line || fill, width: o.lw ?? 0.75, dashType: o.dash || "solid" } }, o.round ? { rectRadius: o.round } : {}, o.shadow ? { shadow: { type: "outer", color: "8A97AA", opacity: 0.18, blur: 4, offset: 1.5, angle: 90 } } : {}));
  // 線段：任意方向都能畫（自動處理翻轉）
  function seg(s, x1, y1, x2, y2, color = C.grey, width = 1, extra = {}) {
    const dx = x2 - x1, dy = y2 - y1;
    s.addShape(S.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(dx), h: Math.abs(dy), flipH: dx < 0 && dy === 0, flipV: dx * dy < 0 || (dx === 0 && dy < 0), line: Object.assign({ color, width }, extra) });
  }
  // 箭頭：從 (x1,y1) 指到 (x2,y2)；dash 給 "dash" 表示「讀寫／參考」而非執行順序
  const arrow = (s, x1, y1, x2, y2, color = C.navy, width = 1.25, dash) => seg(s, x1, y1, x2, y2, color, width, Object.assign({ endArrowType: "triangle" }, dash ? { dashType: dash } : {}));
  // "先{看懂}，再…" → 大括號內文字變藍
  const runs = (str, base = {}, hi = C.blue) => str.split(/(\{[^}]*\})/).filter(Boolean).map((p) =>
    p.startsWith("{") ? { text: p.slice(1, -1), options: Object.assign({}, base, { color: hi }) } : { text: p, options: Object.assign({}, base) });

  // 右上角分類標籤（需要在 makeDeck 傳 chips：[{ id, color }]）；on = ["L1","L2"] 或 "all"
  function chips(s, x, y, on, o = {}) {
    const list = D.chipsDef || [];
    const w = o.w || 0.36, h = o.h || 0.22, g = o.g ?? 0.05;
    list.forEach((l, i) => {
      const hit = on === "all" || on.includes(l.id);
      s.addText(l.id, { x: x + i * (w + g), y, w, h, fontSize: o.fs || 9, bold: true, align: "center", valign: "middle", margin: 0, fontFace: FONT,
        color: hit ? "FFFFFF" : C.faint, fill: { color: hit ? l.color : C.tint }, line: { color: hit ? l.color : C.tint, width: 0 }, shape: S.ROUNDED_RECTANGLE, rectRadius: 0.04 });
    });
    return list.length * (w + g) - g;
  }
  // 單一色塊標籤：id 可以是 chips 裡的 id 或六碼色
  function chip(s, x, y, id, o = {}) {
    const w = o.w || 0.36, h = o.h || 0.22;
    const col = ((D.chipsDef || []).find((l) => l.id === id) || {}).color || id;
    s.addText(o.label || id, { x, y, w, h, fontSize: o.fs || 9, bold: true, align: "center", valign: "middle", margin: 0, fontFace: FONT,
      color: "FFFFFF", fill: { color: col }, line: { color: col, width: 0 }, shape: S.ROUNDED_RECTANGLE, rectRadius: 0.04 });
  }
  // 登記目前這一頁（給版面檢查用），並記錄是否寫了講稿
  function track(s, kind) {
    D.cur.slide = s; D.cur.kind = kind;
    const orig = s.addNotes.bind(s);
    s.addNotes = (t) => { if (String(t || "").trim()) D.cur.notes = true; return orig(t); };
    return s;
  }
  // 內容頁標頭：小方塊＋分類小標、結論式標題（{} 內變藍）、一行說明、右上導覽或分類標籤、頁碼
  function head(n, { kicker, kc = C.blue, title, sub, on = [] }) {
    const s = track(pres.addSlide({ masterName: "CONTENT", sectionTitle: D.slides[n - 1].section }), "content");
    rect(s, 0.56, 0.42, 0.13, 0.13, kc);
    T(s, kicker, 0.78, 0.33, 8.6, 0.3, { fontSize: 12.5, bold: true, color: kc, valign: "middle" });
    if (D.nav) {
      // D.nav = [["A", "A 安裝"], ...]：第一欄是標籤，第二欄是 D.sec() 用的章節名稱；目前章節變藍
      const cur = D.slides[n - 1].section, w = 0.36, g = 0.05;
      D.nav.forEach(([lab, sec], i) => {
        const hit = sec === cur, x = W - 0.56 - D.nav.length * (w + g) + g + i * (w + g);
        s.addText(lab, { x, y: 0.36, w, h: 0.22, fontSize: 9, bold: true, align: "center", valign: "middle", margin: 0, fontFace: FONT,
          color: hit ? "FFFFFF" : C.faint, fill: { color: hit ? C.blue : C.tint }, line: { color: hit ? C.blue : C.tint, width: 0 }, shape: S.ROUNDED_RECTANGLE, rectRadius: 0.04 });
      });
    } else if (D.chipsDef && on && on.length) chips(s, W - 0.56 - (D.chipsDef.length * 0.41 - 0.05), 0.36, on);
    T(s, runs(title, { bold: true, color: C.navy }), 0.56, 0.64, W - 1.12, 0.5, { fontSize: fitSize([title], W - 1.12, 23, 17), valign: "middle", lint: false });
    if ((title.match(/\{/g) || []).length > 2) D.warn("標題的大括號重點超過兩處");
    if (sub) T(s, sub, 0.56, 1.13, W - 1.12, 0.3, { fontSize: 12.5, color: C.grey, valign: "middle" });
    T(s, `${n} / ${D.total}`, W - 2.56, 7.06, 2, 0.3, { fontSize: 9.5, color: C.dim, align: "right", valign: "middle" });
    return s;
  }
  // 卡片：白底細框、淡陰影；o.top 上緣色條、o.dash 虛線框（表示選用／參數開啟）
  function card(s, x, y, w, h, o = {}) {
    rect(s, x, y, w, h, o.fill || "FFFFFF", o.line || C.line, { shadow: o.shadow !== false, dash: o.dash, lw: o.lw });
    if (o.top) rect(s, x, y, w, 0.055, o.top, o.top, { lw: 0 });
  }
  // 深色終端機視窗（macOS 樣式）；以 % 開頭的行是指令；ERROR／passed 等字會自動上色
  function term(s, x, y, w, h, title, lines, o = {}) {
    rect(s, x, y, w, h, C.term, C.term, { round: 0.06 });
    ["8A97AA", "8A97AA", "8A97AA"].forEach((c, i) => s.addShape(S.OVAL, { x: x + 0.16 + i * 0.18, y: y + 0.13, w: 0.11, h: 0.11, fill: { color: c }, line: { color: c, width: 0 } }));
    T(s, title, x + 0.75, y + 0.06, w - 0.9, 0.26, { fontSize: 9.5, color: C.mist, valign: "middle" });
    const fs = o.fs || 10.5;
    const arr = lines.map((ln, i) => {
      let color = "C9D4E3";
      if (/^%/.test(ln)) color = "FFFFFF";
      else if (/ERROR|failed|stopped|FAIL/.test(ln)) color = "F5B27A";
      else if (/passed|"ok"|status: ok|PASS/.test(ln)) color = "9CC4EE";
      else if (/^\s*#/.test(ln)) color = "8A97AA";
      return { text: ln, options: { color, breakLine: i < lines.length - 1 } };
    });
    T(s, arr, x + 0.18, y + 0.4, w - 0.3, h - 0.5, { fontFace: MONO, fontSize: fs, lineSpacingMultiple: 1.05 });
  }
  // 表格：深藍表頭、斑馬紋；cell 可以是 { text, o: {...} }。只給查表用的內容（代碼表、名詞對照）
  function table(s, rows, x, y, w, colW, o = {}) {
    const fs = o.fs || 11;
    const data = rows.map((r, ri) => r.map((cell, ci) => {
      const hd = ri === 0 && o.header !== false;
      const opt = { fontFace: FONT, fontSize: fs, bold: hd || (o.boldCol0 && ci === 0), color: hd ? "FFFFFF" : (o.colColor && o.colColor[ci]) || C.ink,
        fill: { color: hd ? C.navy : (ri % 2 === 0 ? C.paper : "FFFFFF") }, valign: "middle", margin: [3, 5, 3, 5], border: { type: "solid", pt: 0.5, color: C.line } };
      if (typeof cell === "object" && cell !== null && !Array.isArray(cell)) return { text: cell.text, options: Object.assign(opt, cell.o || {}) };
      return { text: String(cell), options: opt };
    }));
    s.addTable(data, { x, y, w, colW, rowH: o.rowH || 0.3, autoPage: false });
  }
  // 提示框：淺底、左側色條、粗體開頭
  function note(s, x, y, w, h, lead, text, color = C.blue, tint = C.paper) {
    rect(s, x, y, w, h, tint, tint, { lw: 0 });
    rect(s, x, y, 0.06, h, color, color, { lw: 0 });
    T(s, [{ text: lead + "　", options: { bold: true, color: C.navy } }, { text, options: { color: C.ink } }], x + 0.2, y + 0.04, w - 0.3, h - 0.08, { fontSize: 11.5, valign: "middle" });
  }
  // 編號小方塊
  function badge(s, x, y, t, color = C.navy, o = {}) {
    const z = o.z || 0.3;
    s.addText(String(t), { x, y, w: z, h: z, fontSize: o.fs || 11, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, fontFace: FONT,
      fill: { color }, line: { color, width: 0 }, shape: S.ROUNDED_RECTANGLE, rectRadius: 0.05 });
  }
  // 錯誤代碼小標（字級自動縮到放得下）；ok=true 時改成通過色
  function deny(s, x, y, w, t, ok) {
    const units = [...t].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 1.7 : 1), 0);
    const fs = Math.min(9.5, Math.floor(((w - 0.14) * 72 / (units * 0.62)) * 2) / 2);
    s.addText(t, { x, y, w, h: 0.24, fontSize: fs, bold: true, color: ok ? C.green : C.red, align: "center", valign: "middle", margin: 0, fontFace: MONO,
      fill: { color: ok ? C.greenTint : C.redTint }, line: { color: ok ? C.greenTint : C.redTint, width: 0 }, shape: S.ROUNDED_RECTANGLE, rectRadius: 0.1 });
  }
  // 有框的文字方塊（流程圖節點）：o.fill/line/color/bold/fs/font/round/align/dash/margin
  function box(s, x, y, w, h, t, o = {}) {
    lintText(t, { x, y, w, h, fontSize: o.fs || 11, bold: o.bold, margin: o.margin ?? 4, lineSpacingMultiple: 1.05, lint: o.lint });
    s.addText(t, { x, y, w, h, fontSize: o.fs || 11, bold: o.bold ?? false, color: o.color || C.ink, align: o.align || "center", valign: o.valign || "middle", margin: o.margin ?? 4, fontFace: o.font || FONT,
      fill: { color: o.fill || "FFFFFF" }, line: { color: o.line || C.line, width: o.lw ?? 0.75, dashType: o.dash || "solid" }, shape: o.round ? S.ROUNDED_RECTANGLE : S.RECTANGLE, rectRadius: o.round || 0, lineSpacingMultiple: 1.05 });
  }
  // 封面：深藍底。title 用 \n 分兩行（第二行淺藍）
  //   art：跟著內容走的主視覺 { kind, … }，見 covers.js；右側型是左文右圖，橫幅型是上文下圖
  //   image：自己的 PNG（放右側）；兩者都沒給時用章節名稱畫一條路；art: false 只放文字
  // 3D 封面：背景是算好的圖，標題與標籤是疊上去、可以編輯的文字
  //   render：render_cover.py 產生的圖，或內建背景名稱（templates/art/3d/ 底下）；labels：換掉標籤文字，順序與場景相同
  function cover3d(s, o) {
    const preset = path.join(__dirname, "..", "templates", "art", "3d", o.render + ".jpg");
    const file = !/[\\/.]/.test(o.render) && fs.existsSync(preset) ? preset : imgPath(o.render), side = file.replace(/\.[^.]+$/, "") + ".labels.json";
    const L = fs.existsSync(side) ? JSON.parse(fs.readFileSync(side, "utf8")).labels : [];
    if (o.labels && o.labels.length !== L.length) throw new Error(`cover 的 labels 有 ${o.labels.length} 個，這張 3D 背景有 ${L.length} 個位置（${L.map((l) => l.text).join("、") || "找不到 .labels.json"}）`);
    s.addImage({ path: file, x: 0, y: 0, w: W, h: H, altText: o.imageAlt || "封面 3D 場景" });
    L.forEach((l, i) => {
      const t = o.labels ? o.labels[i] : l.text, fs_ = Math.round(Math.max(10.5, Math.min(26, 13 * l.scale)) * 2) / 2, w = strW(t, fs_) + 0.3, h = fs_ / 72 * 1.5;
      const x = Math.min(W - w - 0.05, l.x * W - (l.align === "left" ? 0.05 : w / 2));
      if (t) T(s, t, x, l.y * H - h / 2, w, h, { fontSize: fs_, bold: true, color: { orange: "FFB48A", mist: C.mist }[l.tone] || "FFFFFF", align: l.align === "left" ? "left" : "center", valign: "middle", lint: false });
    });
    const X = 0.82, TW = 5.55, [ta, tb] = String(o.title).split("\n"), hot = ["8CC8FF", "FFAA7A"]; let k = 0;
    if (o.org) T(s, o.org, X, 0.62, TW, 0.3, { fontSize: 12.5, color: C.mist, valign: "middle" });
    T(s, [ta, tb].filter(Boolean).map((t, i, a) => ({ text: t, options: { color: "FFFFFF", breakLine: i < a.length - 1 } })), X, 1.25, TW, tb ? 1.6 : 0.9, { fontSize: fitSize([ta, tb || ""], TW, 38, 24), bold: true, valign: "top", lineSpacingMultiple: 1.08, lint: false });
    // 副標：一句話，{第一個重點} 用藍、{第二個重點} 用橘，呼應場景的兩種光
    const sub = String(o.sub || "").split("\n"), plain = sub.map((l) => l.replace(/[{}]/g, ""));
    if (o.sub) T(s, sub.flatMap((l, i) => l.split(/(\{[^}]*\})/).filter(Boolean).map((p, j, a) => ({ text: p.replace(/[{}]/g, ""), options: { color: p[0] === "{" ? hot[k++ % 2] : "D5DEEC", breakLine: j === a.length - 1 && i < sub.length - 1 } }))),
      X, tb ? 3.05 : 2.3, TW, 0.42 * sub.length, { fontSize: fitSize(plain, TW, 17, 12), valign: "top", lineSpacingMultiple: 1.25, lint: false });
    const meta = (o.meta || []).map((m) => Array.isArray(m) ? m.join(" ") : m).join("　|　");
    if (meta) T(s, meta, X, 6.55, TW, 0.3, { fontSize: fitSize([meta], TW, 11, 9), color: C.mist, valign: "middle", lint: false });
    return s;
  }
  function cover(n, o) {
    const s = track(pres.addSlide({ masterName: "DARK", sectionTitle: D.slides[n - 1].section }), "cover");
    if (o.render) return cover3d(s, o);
    const art = o.art === false || o.image ? null : o.art || coverArt.autoArt();
    const wide = art && coverArt.layoutOf(art) === "wide", side = o.image || (art && !wide);
    if (art) coverArt.draw(s, art);                    // 先畫圖，文字疊在上面
    const LW = side ? 6.6 : 10.5, TW = side ? 7.0 : 11.1, dy = wide ? -0.62 : 0;
    rect(s, 1.04, 1.12 + dy, 0.5, 0.05, C.amber, C.amber, { lw: 0 });
    if (o.org) T(s, o.org, 1.04, 1.24 + dy, wide ? 5 : LW, 0.3, { fontSize: 12.5, color: C.mist, valign: "middle" });
    const [ta, tb] = String(o.title).split("\n");
    const ty = wide ? 0.98 : 1.7, th = wide ? (tb ? 1.4 : 0.8) : 1.6, sy = wide ? ty + th + 0.08 : 3.42;
    T(s, tb ? [{ text: ta, options: { color: "FFFFFF", breakLine: true } }, { text: tb, options: { color: C.sky } }] : [{ text: ta, options: { color: "FFFFFF" } }], 1.04, ty, TW, th, { fontSize: fitSize([ta, tb || ""], TW, wide ? 36 : 40, 26), bold: true, valign: "middle", lineSpacingMultiple: 1.05, lint: false });
    if (o.sub) T(s, o.sub, 1.04, sy, LW, 0.42, { fontSize: fitSize([o.sub], LW, wide ? 16 : 18, 13), bold: true, color: "FFFFFF", valign: "middle", lint: false });
    if (o.en) T(s, o.en, 1.04, sy + 0.44, LW, wide ? 0.28 : 0.5, { fontSize: 11, italic: true, color: C.mist, valign: "top" });
    let x = 1.04, y = wide ? sy + (o.en ? 0.8 : 0.52) : 4.55;
    (o.tags || []).forEach((t, i) => {
      const w = 0.3 + [...t].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2000 ? 0.16 : 0.085), 0);
      if (x + w > 1.04 + LW) { x = 1.04; y += 0.44; }
      const hi = i === o.tags.length - 1 && o.hiLast !== false;
      s.addText(t, { x, y, w, h: 0.34, fontSize: 11, bold: true, color: hi ? C.amber : "FFFFFF", align: "center", valign: "middle", margin: 0, fontFace: FONT,
        fill: { color: hi ? "3A3420" : C.deep }, line: { color: hi ? "E39A2A" : "34507A", width: 0.75 }, shape: S.ROUNDED_RECTANGLE, rectRadius: 0.05 });
      x += w + 0.1;
    });
    const meta = (o.meta || []).slice(0, 2), mr = ([a, b]) => [{ text: a + "　", options: { bold: true, color: "FFFFFF" } }, { text: b, options: { color: C.mist } }];
    if (wide) meta.forEach((m, i) => T(s, mr(m), 6.3, 0.46 + i * 0.27, 6.45, 0.26, { fontSize: 10.5, align: "right", valign: "middle" }));
    else {
      seg(s, 1.04, 5.72, 1.04 + LW, 5.72, "34476A", 0.75);
      meta.forEach((m, i) => T(s, mr(m), 1.04, 5.85 + i * 0.57, LW, 0.5, { fontSize: 11.5, valign: "top" }));
    }
    if (o.image) s.addImage({ path: imgPath(o.image), x: 8.45, y: 1.0, w: 4.5, h: 4.5, altText: o.imageAlt || "封面主視覺" });
    if (o.logo && !wide) T(s, o.logo, 8.45, o.image ? 5.72 : 6.62, 4.5, 0.3, { fontSize: 12, bold: true, color: C.mist, align: "center", charSpacing: 1 });
    return s;
  }
  // 深色頁（章節頁、結論頁）
  function dark(n, title, en) {
    const s = track(pres.addSlide({ masterName: "DARK", sectionTitle: D.slides[n - 1].section }), "dark");
    T(s, title, 1.04, 1.2, 11, 0.6, { fontSize: 30, bold: true, color: "FFFFFF", valign: "middle" });
    if (en) T(s, en, 1.04, 1.82, 11, 0.3, { fontSize: 13, italic: true, color: C.mist });
    return s;
  }
  // 圖片：name 是 PNG 的路徑，或 artDir 底下的檔名（不含 .png）；h 省略時依比例
  // 找圖順序：絕對路徑 → artDir 底下（可省略 .png）→ 目前資料夾；Windows 的反斜線也可以
  const imgPath = (name) => {
    const n = String(name).replace(/\\/g, "/");
    if (path.isAbsolute(n) || /^[A-Za-z]:\//.test(n)) return n;
    const cands = [];
    if (D.artDir) cands.push(path.join(D.artDir, n), path.join(D.artDir, n + ".png"));
    cands.push(path.resolve(n), path.resolve(n + ".png"));
    const hit = cands.find((p) => fs.existsSync(p));
    if (!hit) throw new Error(`p.${D.n || "?"}：找不到圖片「${name}」（找過：${cands.join("、")}）`);
    return hit;
  };
  function imgSize(name) { const b = fs.readFileSync(imgPath(name)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }
  function img(s, name, x, y, w, h, o = {}) {
    D.cur.figure = true;
    if (h == null) { const [pw, ph] = imgSize(name); h = w * ph / pw; }
    if (o.frame !== false) rect(s, x - 0.02, y - 0.02, w + 0.04, h + 0.04, "FFFFFF", o.line || C.line, { lw: 0.75, shadow: o.shadow });
    s.addImage({ path: imgPath(name), x, y, w, h, altText: o.alt || name });
    return h;
  }
  // 圖示（lucide，react-icons 的 Lu 開頭名稱）：color 為 navy/grey/blue/orange/purple/green/red/wine/white/sky/amber
  // 內附 46 個；要別的圖示先跑 scripts/make_icons.js 產生到 D.iconDir
  function icon(s, name, x, y, z, color = "blue") {
    let p = path.join(ASSETS, "icons", `${name}-${color}.png`);
    if (!fs.existsSync(p) && D.iconDir) p = path.join(D.iconDir, `${name}-${color}.png`);
    if (!fs.existsSync(p)) throw new Error(`p.${D.n || "?"}：找不到圖示 ${name}-${color}.png。用 node scripts/make_icons.js <資料夾> ${name} 產生，再在 makeDeck() 傳 iconDir: "<資料夾>"`);
    s.addImage({ path: p, x, y, w: z, h: z, altText: name });
  }
  const tintOf = { blue: C.blueTint, orange: C.orangeTint, purple: C.purpleTint, green: C.greenTint, red: C.redTint, wine: C.redTint, grey: C.tint, navy: C.tint };
  // 淡色底方塊裡放一個圖示；o.solid 改成實色底白圖示
  function iconBox(s, name, x, y, z, color = "blue", o = {}) {
    const solid = o.solid;
    rect(s, x, y, z, z, solid ? C[color] : tintOf[color] || C.tint, solid ? C[color] : tintOf[color] || C.tint, { round: 0.08, lw: 0 });
    icon(s, name, x + z * 0.2, y + z * 0.2, z * 0.6, solid ? "white" : color);
  }
  // 圖說小字（斜體淡灰），例如「畫面示意：…」
  const cap = (s, t, x, y, w, o = {}) => T(s, t, x, y, w, 0.22, Object.assign({ fontSize: 9.5, color: C.dim, italic: true }, o));
  // 操作頁：左邊編號步驟（標題、說明、可選指令），右邊 x≥8.1 留給補充
  function howto(n, { k, kc = C.navy, title, sub, on, when, steps }) {
    const s = head(n, { kicker: k, kc, title, sub, on });
    T(s, [{ text: "適用　", options: { bold: true, color: kc } }, { text: when, options: { color: C.ink } }], 0.56, 1.55, 12.2, 0.3, { fontSize: 12, valign: "middle" });
    const h = Math.min(0.78, 4.85 / steps.length - 0.08);
    steps.forEach(([t, d, cmd], i) => {
      const y = 1.98 + i * (h + 0.08);
      card(s, 0.56, y, 7.3, h);
      badge(s, 0.7, y + (h - 0.3) / 2, i + 1, kc);
      T(s, t, 1.12, y + 0.05, 2.0, h - 0.1, { fontSize: 12.5, bold: true, color: C.navy, valign: "middle" });
      T(s, cmd ? [{ text: d, options: { color: C.ink, breakLine: true } }, { text: cmd, options: { color: C.blue, fontFace: MONO, fontSize: 10 } }] : d, 3.1, y + 0.04, 4.7, h - 0.08, { fontSize: 11, valign: "middle", color: C.ink });
    });
    return s;
  }


  // ───────── 讓頁面「滿」的元件（參考簡報常用） ─────────
  // 字寬估算（中文 1 字寬、英數約半字），給自動寬度用
  const textW = (t, fs, bold = true) => strW(t, fs, bold) + 0.2;
  const tintFor = (col) => ({ [C.blue]: C.blueTint, [C.orange]: C.orangeTint, [C.navy]: C.tint, [C.red]: C.redTint, [C.grey]: C.tint, [C.purple]: C.blueTint, [C.green]: C.tint }[col] || C.tint);
  // 小標籤：實色（預設）或 solid:false 淡色；回傳寬度，方便一個接一個排
  function pill(s, x, y, t, o = {}) {
    const fs = o.fs || 8.5, h = o.h || 0.22, w = o.w || textW(t, fs), col = o.color || C.blue, solid = o.solid !== false;
    s.addText(t, { x, y, w, h, fontSize: fs, bold: true, align: "center", valign: "middle", margin: 0, fontFace: o.mono ? MONO : FONT,
      color: solid ? "FFFFFF" : col, fill: { color: solid ? col : tintFor(col) }, line: { color: solid ? col : tintFor(col), width: 0 }, shape: S.ROUNDED_RECTANGLE, rectRadius: 0.04 });
    return w;
  }
  // 一排標籤：items = ["L1", "L2"] 或 [["L1", 顏色], ...]；回傳總寬
  function pills(s, x, y, items, o = {}) {
    let cx = x;
    items.forEach((it) => { const [t, col] = Array.isArray(it) ? it : [it, o.color]; cx += pill(s, cx, y, t, Object.assign({}, o, { color: col || o.color })) + (o.gap ?? 0.06); });
    return cx - x;
  }
  // ✓ ✕ △ 清單：items = [["ok", "文字"], ["no", "文字"], ["part", "文字"], ["", "一般條列"]]
  function marks(s, x, y, w, h, items, o = {}) {
    const sym = { ok: ["✓", C.blue], no: ["✕", C.red], part: ["△", C.orange], "": ["・", C.grey] };
    const arr = [];
    items.forEach(([k, t], i) => {
      arr.push({ text: sym[k][0] + " ", options: { bold: true, color: sym[k][1] } });
      arr.push({ text: t, options: { color: o.color || C.ink, bold: !!o.bold, breakLine: i < items.length - 1 } });
    });
    T(s, arr, x, y, w, h, { fontSize: o.fs || 9.5, paraSpaceAfter: o.gap ?? 3, valign: o.valign || "top" });
  }
  // 卡片內的小流程：labels = ["Client", ["閘道", C.orange], "服務"]，平均排滿寬度
  function miniFlow(s, x, y, w, labels, o = {}) {
    const h = o.h || 0.3, g = o.gap || 0.26, n = labels.length, bw = (w - g * (n - 1)) / n;
    labels.forEach((it, i) => {
      const [t, col] = Array.isArray(it) ? it : [it, i === n - 1 ? C.blue : C.navy];
      box(s, x + i * (bw + g), y, bw, h, t, { fill: col, line: col, color: "FFFFFF", bold: true, fs: o.fs || 8.5, round: 0.04, margin: 1 });
      if (i < n - 1) arrow(s, x + i * (bw + g) + bw + 0.02, y + h / 2, x + (i + 1) * (bw + g) - 0.02, y + h / 2, C.navy, 1.25);
    });
  }
  // 圓角字母或數字標記（卡片標題前）
  const mark = (s, x, y, t, col = C.blue, z = 0.26) => s.addText(String(t), { x, y, w: z, h: z, fontSize: Math.round(z * 38), bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, fontFace: FONT,
    fill: { color: col }, line: { color: col, width: 0 }, shape: S.ROUNDED_RECTANGLE, rectRadius: z / 2 });
  // 方案卡：字母、標題、右上標籤、小流程、適用清單、底部代價
  function optionCard(s, x, y, w, h, o) {
    const col = o.color || C.blue;
    card(s, x, y, w, h, { top: col });
    mark(s, x + 0.14, y + 0.17, o.letter, col);
    const tagW = o.tag ? textW(o.tag, 8.5) : 0;
    T(s, o.title, x + 0.48, y + 0.13, w - 0.66 - tagW, 0.34, { fontSize: 12, bold: true, color: C.navy, valign: "middle" });
    if (o.tag) pill(s, x + w - 0.12 - tagW, y + 0.19, o.tag, { color: col });
    let cy = y + 0.6;
    if (o.flow) { miniFlow(s, x + 0.14, cy, w - 0.28, o.flow); cy += 0.46; }
    if (o.fit) {
      T(s, o.fitLabel || "適用", x + 0.14, cy, 2, 0.24, { fontSize: 9.5, bold: true, color: C.grey });
      marks(s, x + 0.14, cy + 0.26, w - 0.28, h - (cy - y) - 0.85, o.fit, { fs: 9.5 });
    }
    if (o.cost) T(s, [{ text: (o.costLabel || "代價") + "：", options: { bold: true, color: C.red } }, { text: o.cost, options: { color: C.red } }], x + 0.14, y + h - 0.52, w - 0.28, 0.44, { fontSize: 9.5, valign: "bottom" });
  }
  // 情境卡：編號、標題、插圖、原因／解法、對應標籤
  function storyCard(s, x, y, w, h, o) {
    card(s, x, y, w, h);
    mark(s, x + 0.12, y + 0.12, o.n, o.color || C.red, 0.28);
    T(s, o.title, x + 0.48, y + 0.1, w - 0.6, 0.32, { fontSize: 12, bold: true, color: C.navy, valign: "middle" });
    const iw = w * 0.42, ih = Math.min(h - 0.6, iw * 580 / 960);
    if (o.image) img(s, o.image, x + 0.12, y + 0.5, iw, ih, { frame: false });
    if (o.badge) {
      const bw = textW(o.badge, 8.5) + 0.06;
      rect(s, x + 0.12, y + 0.5 + ih - 0.26, bw, 0.26, C.navy, C.navy, { lw: 0 });
      T(s, o.badge, x + 0.12, y + 0.5 + ih - 0.26, bw, 0.26, { fontSize: 8.5, bold: true, color: "FFFFFF", valign: "middle", align: "center" });
    }
    const tx = x + 0.12 + iw + 0.14, tw = w - iw - 0.38;
    T(s, "原因", tx, y + 0.48, tw, 0.22, { fontSize: 9, bold: true, color: C.grey });
    T(s, o.cause, tx, y + 0.7, tw, 0.5, { fontSize: 9, color: C.ink });
    T(s, o.fixLabel || "解法", tx, y + 1.2, tw, 0.22, { fontSize: 9, bold: true, color: C.blue });
    T(s, o.fix, tx, y + 1.42, tw, h - 1.85, { fontSize: 9, bold: true, color: C.navy });
    if (o.tags) { T(s, "對應", tx, y + h - 0.34, 0.45, 0.22, { fontSize: 8.5, color: C.grey, valign: "middle" }); pills(s, tx + 0.42, y + h - 0.34, o.tags, { fs: 8, h: 0.22 }); }
  }
  // 分層泳道：左邊色塊標籤，右邊淺色帶；回傳每一列的內容區 { x, y, w, h }
  function lanes(s, x, y, w, rows, o = {}) {
    const lw = o.labelW || 0.9, rh = o.rowH || 0.82, g = o.gap ?? 0.08;
    return rows.map((r, i) => {
      const ry = y + i * (rh + g), col = r.color || C.navy;
      box(s, x, ry, lw, rh, r.name ? r.id + "\n" + r.name : r.id, { fill: col, line: col, color: "FFFFFF", bold: true, fs: 10, round: 0.04 });
      rect(s, x + lw + 0.06, ry, w - lw - 0.06, rh, C.paper, C.line, { lw: 0.5, dash: r.dash });
      return { x: x + lw + 0.16, y: ry + 0.08, w: w - lw - 0.26, h: rh - 0.16 };
    });
  }
  // 泳道裡的元件框：kind ok=藍框✓、part=橘虛線△、no=灰虛線✕；sub 是第二行小字
  function chipBox(s, x, y, w, h, t, kind = "ok", sub) {
    const col = { ok: C.blue, part: C.orange, no: C.dim }[kind], sym = { ok: "✓ ", part: "△ ", no: "✕ " }[kind];
    rect(s, x, y, w, h, kind === "ok" ? C.blueTint : "FFFFFF", col, { lw: 1, dash: kind === "ok" ? undefined : "dash" });
    const arr = [{ text: sym + t, options: { bold: true, color: kind === "no" ? C.grey : C.navy, breakLine: !!sub } }];
    if (sub) arr.push({ text: sub, options: { fontSize: 8, color: C.grey } });
    T(s, arr, x + 0.04, y, w - 0.08, h, { fontSize: 9.5, align: "center", valign: "middle" });
  }
  // 結論黑框
  function verdict(s, x, y, w, h, title, text) {
    rect(s, x, y, w, h, C.navy, C.navy, { lw: 0 });
    T(s, [{ text: title, options: { bold: true, color: "FFFFFF", fontSize: 11.5, breakLine: true } }, { text, options: { color: C.mist, fontSize: 9.5 } }], x + 0.16, y + 0.06, w - 0.3, h - 0.12, { valign: "middle" });
  }
  // 頁底結論條：每頁最後一句話（預設 y 6.45，高 0.4）
  function takeaway(s, lead, text, o = {}) {
    D.cur.takeaway = true;
    const y = o.y ?? 6.45, h = o.h ?? 0.4, col = o.color || C.orange, tint = o.tint || C.orangeTint;
    rect(s, 0.56, y, W - 1.12, h, tint, tint, { lw: 0 });
    rect(s, 0.56, y, 0.07, h, col, col, { lw: 0 });
    T(s, [{ text: lead + "　", options: { bold: true, color: C.navy } }, { text, options: { color: C.ink } }], 0.76, y, W - 1.42, h, { fontSize: 11, valign: "middle" });
  }
  // 大數字卡：value 大字、label 粗體、sub 小字
  function stat(s, x, y, w, h, value, label, sub, o = {}) {
    const col = o.color || C.blue, al = o.align || "left";
    card(s, x, y, w, h, { top: col });
    T(s, value, x + 0.12, y + 0.08, w - 0.24, h * 0.48, { fontSize: o.fs || 28, bold: true, color: col, valign: "middle", align: al });
    T(s, label, x + 0.12, y + h * 0.55, w - 0.24, 0.26, { fontSize: 10.5, bold: true, color: C.navy, align: al });
    if (sub) T(s, sub, x + 0.12, y + h * 0.55 + 0.27, w - 0.24, h * 0.45 - 0.3, { fontSize: 8.5, color: C.grey, align: al });
  }
  // 時序圖：actors = [["名稱", "副標", 顏色]]；msgs = [[from, to, "文字", { dash, color }]]，from/to 為 actors 索引
  function seq(s, x, y, w, h, actors, msgs, o = {}) {
    D.cur.figure = true;
    const n = actors.length, aw = (w - 0.1 * (n - 1)) / n, hh = 0.46, cx = (i) => x + i * (aw + 0.1) + aw / 2;
    actors.forEach(([t, sub, col], i) => {
      box(s, x + i * (aw + 0.1), y, aw, hh, sub ? t + "\n" + sub : t, { fill: col || C.navy, line: col || C.navy, color: "FFFFFF", bold: true, fs: 9, round: 0.04, margin: 1 });
      seg(s, cx(i), y + hh, cx(i), y + h, C.faint, 0.75, { dashType: "dash" });
    });
    const NUM = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮", step = (h - hh - 0.3) / msgs.length;
    if (msgs.length > 15) D.warn("時序圖訊息超過 15 則，請拆成兩頁");
    msgs.forEach(([a, b, t, mo = {}], k) => {
      const yy = y + hh + 0.38 + k * step, col = mo.color || (mo.dash ? C.grey : C.blue), label = (NUM[k] || String(k + 1)) + " " + t;
      if (a === b) {
        seg(s, cx(a), yy, cx(a) + 0.3, yy, col, 1); seg(s, cx(a) + 0.3, yy, cx(a) + 0.3, yy + step * 0.45, col, 1);
        arrow(s, cx(a) + 0.3, yy + step * 0.45, cx(a) + 0.03, yy + step * 0.45, col, 1);
        T(s, label, cx(a) + 0.36, yy - 0.1, 2.6, 0.2, { fontSize: o.fs || 8.5, color: C.navy });
      } else {
        arrow(s, cx(a), yy, cx(b), yy, col, 1.25, mo.dash ? "dash" : undefined);
        T(s, label, Math.min(cx(a), cx(b)) + 0.08, yy - 0.22, Math.max(Math.abs(cx(b) - cx(a)) - 0.1, 2.2), 0.2, { fontSize: o.fs || 8.5, color: mo.dash ? C.grey : C.navy });
      }
    });
  }
  // 雷達圖（PowerPoint 原生圖表，可在 PowerPoint 裡改數字）：series = [{ name, values, color }]
  function radar(s, x, y, w, h, labels, series, o = {}) {
    D.cur.figure = true;
    s.addChart(pres.ChartType.radar, series.map((r) => ({ name: r.name, labels, values: r.values })), {
      x, y, w, h, radarStyle: o.filled ? "filled" : "marker", chartColors: series.map((r) => r.color || C.blue),
      showLegend: o.legend !== false, legendPos: "b", legendFontSize: 9, legendFontFace: FONT, legendColor: C.ink,
      catAxisLabelFontSize: o.fs || 9, catAxisLabelFontFace: FONT, catAxisLabelColor: C.ink,
      valAxisMaxVal: o.max || 5, valAxisMinVal: 0, valAxisMajorUnit: 1, valAxisLabelFontSize: 7, valAxisLabelColor: C.dim,
      valGridLine: { color: "D9E1EC", size: 0.5 }, lineSize: 1.5, lineDataSymbolSize: 5,
      showTitle: !!o.title, title: o.title || "", titleFontSize: 11, titleColor: C.navy, titleFontFace: FONT });
  }
  // 長條圖（原生）：values 一組；o.horizontal 改橫條
  function bars(s, x, y, w, h, labels, values, o = {}) {
    D.cur.figure = true;
    s.addChart(pres.ChartType.bar, [{ name: o.name || "數值", labels, values }], {
      x, y, w, h, barDir: o.horizontal ? "bar" : "col", chartColors: o.colors || [C.blue], showValue: true, dataLabelPosition: "outEnd",
      dataLabelFontSize: 9, dataLabelColor: C.navy, dataLabelFontFace: FONT, dataLabelFormatCode: o.format || "General", showLegend: false,
      catAxisLabelFontSize: 9, catAxisLabelFontFace: FONT, catAxisLabelColor: C.ink, valAxisHidden: true,
      valGridLine: { style: "none" }, catGridLine: { style: "none" }, barGapWidthPct: 60,
      showTitle: !!o.title, title: o.title || "", titleFontSize: 11, titleColor: C.navy, titleFontFace: FONT });
  }
  // 甘特圖：cols = ["11月", "12月", ...]；rows = [["工作", [[開始欄, 結束欄(不含), "標籤", 顏色], ...]]]
  function gantt(s, x, y, w, h, cols, rows, o = {}) {
    D.cur.figure = true;
    const lw = o.labelW || 2.0, cw = (w - lw) / cols.length, rh = Math.min(0.42, (h - 0.6) / rows.length), bottom = y + 0.34 + rows.length * rh;
    cols.forEach((c, i) => {
      box(s, x + lw + i * cw, y, cw - 0.03, 0.3, c, { fill: C.navy, line: C.navy, color: "FFFFFF", bold: true, fs: 9, margin: 0 });
      if (i) seg(s, x + lw + i * cw, y + 0.32, x + lw + i * cw, bottom, C.line, 0.5);
    });
    rows.forEach(([t, bs], r) => {
      const ry = y + 0.34 + r * rh;
      if (r % 2 === 0) rect(s, x, ry, w, rh, C.paper, C.paper, { lw: 0 });
      T(s, t, x + 0.08, ry, lw - 0.12, rh, { fontSize: 9.5, bold: true, color: C.navy, valign: "middle" });
      bs.forEach(([a, b, lab, col]) => box(s, x + lw + a * cw + 0.03, ry + rh * 0.16, (b - a) * cw - 0.06, rh * 0.68, lab || "", { fill: col || C.blue, line: col || C.blue, color: "FFFFFF", bold: true, fs: 8, round: 0.05, margin: 1 }));
    });
    if (o.today != null) {
      const tx = x + lw + o.today * cw;
      seg(s, tx, y + 0.3, tx, bottom, C.orange, 1.5, { dashType: "dash" });
      pill(s, tx - 0.3, bottom + 0.04, o.todayLabel || "今天", { color: C.orange });
    }
  }
  // 漫畫格：插圖＋左下標籤＋下方說明（{} 內變藍）＋底線
  function panel(s, x, y, w, h, image, caption, o = {}) {
    const ih = h - 0.55;
    img(s, image, x, y, w, ih, { line: C.navy });
    if (o.tag) { const tw = textW(o.tag, 9) + 0.06; rect(s, x, y + ih - 0.28, tw, 0.28, C.navy, C.navy, { lw: 0 }); T(s, o.tag, x, y + ih - 0.28, tw, 0.28, { fontSize: 9, bold: true, color: "FFFFFF", valign: "middle", align: "center" }); }
    T(s, runs(caption, { bold: true, color: C.navy }), x, y + ih + 0.06, w, 0.34, { fontSize: 11, align: "center", valign: "middle" });
    seg(s, x + w * 0.12, y + ih + 0.46, x + w * 0.88, y + ih + 0.46, o.color || C.blue, 2.5);
  }
  // 編號清單列（結論頁、下一步）：大號碼＋標題＋說明
  function numbered(s, x, y, w, items, o = {}) {
    const rh = o.rowH || 0.62;
    // items = [[標題, 說明, 右側標籤?[[文字, 顏色], ...]], ...]
    items.forEach(([t, d, tags], i) => {
      const yy = y + i * rh;
      let tw = 0;
      if (tags && tags.length) {
        tw = tags.reduce((a, [tt]) => a + textW(tt, 9.5) + 0.06, 0) - 0.06;
        pills(s, x + w - tw, yy + (rh - 0.08) / 2 - 0.14, tags, { fs: 9.5, h: 0.28 });
      }
      T(s, String(i + 1).padStart(2, "0"), x, yy, 0.6, rh - 0.08, { fontSize: 20, bold: true, color: o.color || C.orange, valign: "middle" });
      T(s, t, x + 0.68, yy, 3.4, rh - 0.08, { fontSize: 12, bold: true, color: C.navy, valign: "middle" });
      T(s, d, x + 4.1, yy, w - 4.1 - tw - 0.1, rh - 0.08, { fontSize: 10, color: C.ink, valign: "middle" });
      seg(s, x, yy + rh - 0.04, x + w, yy + rh - 0.04, C.line, 0.75);
    });
  }
  const fig = require("./figures.js")(D, { T, seg, icon, runs, track, fitSize, strW });
  const coverArt = require("./covers.js")(D, { T, seg, icon, strW }, fig);
  return { ...fig, T, rect, seg, arrow, runs, chips, chip, head, card, term, table, note, badge, deny, box, cover, dark, img, imgSize, icon, iconBox, cap, howto,
    textW, pill, pills, marks, miniFlow, mark, optionCard, storyCard, lanes, chipBox, verdict, takeaway, stat, seq, radar, bars, gantt, panel, numbered };
}

module.exports = { makeDeck, C, FONT, MONO, W, H, ASSETS };
