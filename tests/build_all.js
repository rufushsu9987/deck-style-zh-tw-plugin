// 冒煙測試（Windows、Mac、Linux 都能跑）：
//   1. 範例簡報：15 頁、版面檢查零警告（每頁有講稿、淺色頁有結論條、沒有超框）
//      構圖範例：12 種構圖各一頁，同樣零警告
//      封面範例：10 種主視覺各一頁，同樣零警告；3D 封面用內建背景（不需要 Blender）
//   2. 範例複製到別的資料夾，用 DECK_STYLE_HOME 指回 skill，仍然能產生
//   3. page-patterns.md 的每個程式片段各放一頁，確認都能執行
//   4. 有裝 playwright 時，把 art_specs.js 複製到別處跑一次插圖流程
//   node tests/build_all.js <輸出資料夾>
const path = require("path"), fs = require("fs"), os = require("os"), { execFileSync } = require("child_process");
const SK = path.join(__dirname, "..", "skills", "deck-style-zh-tw");
const out = path.resolve(process.argv[2] || "test-out"); fs.mkdirSync(out, { recursive: true });
const run = (args, env = {}, cwd) => execFileSync(process.execPath, args, { stdio: "inherit", cwd, env: Object.assign({}, process.env, env) });
let failed = 0;
const step = (name, fn) => { try { fn(); console.log("✓", name); } catch (e) { failed++; console.error("✗", name, "—", e.message.split("\n")[0]); } };

step("範例簡報（strict）", () => run([path.join(SK, "templates", "example_deck.js"), path.join(out, "example.pptx")], { DECK_STRICT: "1" }));

step("構圖範例（strict）", () => run([path.join(SK, "templates", "example_figures.js"), path.join(out, "figures.pptx")], { DECK_STRICT: "1" }));

step("封面範例（strict）", () => run([path.join(SK, "templates", "example_covers.js"), path.join(out, "covers.pptx")], { DECK_STRICT: "1" }));

step("3D 封面範例（strict）", () => run([path.join(SK, "templates", "example_covers3d.js"), path.join(out, "covers3d.pptx")], { DECK_STRICT: "1" }));

step("3D 封面：標籤可換、數量不對會報錯", () => {
  const { makeDeck } = require(path.join(SK, "scripts", "lib.js"));
  const D = makeDeck({ title: "t" }); let s; D.lint.notes = false;
  D.page((n) => { s = D.cover(n, { title: "標題", sub: "看{甲}也看{乙}", render: "stack", labels: ["一層", "二層", "三層", ""] }); });
  D.build(path.join(out, "cover3d-tmp.pptx")).catch(() => {});
  const j = JSON.stringify(s._slideObjects);
  if (!/三層/.test(j) || /[{}](甲|乙)|入口/.test(j)) throw new Error("標籤或副標沒有換好");
  const B = makeDeck({ title: "t" }); B.page((n) => B.cover(n, { title: "標題", render: "stack", labels: ["一層"] }));
  const bad = (m) => { failed++; console.error("✗ 3D 封面：標籤數量不對應該報錯 —", m); };
  B.build(path.join(out, "cover3d-bad.pptx")).then(() => bad("沒有報錯"), (e) => { if (!/4 個位置/.test(e.message)) bad(e.message); });
});

step("封面：預設用章節名稱、art: false 只放文字", () => {
  const { makeDeck } = require(path.join(SK, "scripts", "lib.js"));
  const texts = (o) => {
    const D = makeDeck({ title: "t" }); let s; D.lint.notes = false;
    D.page((n) => { s = D.cover(n, Object.assign({ title: "標題" }, o)); });
    ["A 安裝", "B 設定"].forEach((t) => { D.sec(t); D.page((n) => D.dark(n, t)); });
    D.build(path.join(out, "cover-tmp.pptx")).catch(() => {});
    return JSON.stringify(s._slideObjects);
  };
  if (!/安裝/.test(texts({}))) throw new Error("預設封面沒有章節名稱");
  if (/安裝/.test(texts({ art: false }))) throw new Error("art: false 仍然畫了圖");
});

step("範例複製到別的資料夾", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "deck-copy-"));
  fs.copyFileSync(path.join(SK, "templates", "example_deck.js"), path.join(tmp, "build_deck.js"));
  run([path.join(tmp, "build_deck.js"), path.join(out, "copied.pptx")], { DECK_STYLE_HOME: SK, DECK_STRICT: "1" }, tmp);
});

step("頁型片段", () => {
  const { makeDeck, C } = require(path.join(SK, "scripts", "lib.js"));
  const md = fs.readFileSync(path.join(SK, "references", "page-patterns.md"), "utf8");
  const blocks = [...md.matchAll(/## (片段 \d+：[^\n]+)\n\n```js\n([\s\S]*?)```/g)];
  if (blocks.length < 10) throw new Error(`只找到 ${blocks.length} 個片段`);
  const D = makeDeck({ title: "頁型測試", foot: "頁型測試" });
  D.lint.notes = false; D.lint.takeaway = false; D.lint.boxes = false;          // 片段只示範圖，不檢查講稿與結論條
  const API = Object.keys(D).filter((k) => typeof D[k] === "function" && /^[a-zA-Z]+$/.test(k));
  blocks.forEach(([, name, code]) => D.page((n) => {
    const s = D.head(n, { kicker: name, title: `{${name}}`, sub: "references/page-patterns.md" });
    new Function("s", "D", "C", `const { ${API.join(", ")} } = D;\n${code}`)(s, D, C);
  }));
  D.build(path.join(out, "patterns.pptx")).catch((e) => { failed++; console.error("✗ 頁型片段 —", e.message); });
});

step("svgPath 與方塊頁檢查", () => {
  const { makeDeck } = require(path.join(SK, "scripts", "lib.js"));
  const D = makeDeck({ title: "t" }), got = [];
  D.svgPath({ addShape: (_, o) => got.push(o) }, "M10 10h20v20q-10 10 -20 0z M50,50 L60 60", "1E6FBA", { x: 1, y: 1, scale: 0.1 });
  const p = got[0].points;
  if (p.length !== 7 || !p[0].moveTo || !p[3].curve || !p[4].close || !p[5].moveTo) throw new Error("svgPath 解析結果不對：" + JSON.stringify(p));
  let threw = false; try { D.svgPath({ addShape() {} }, "M0 0 A5 5 0 0 1 9 9", "1E6FBA"); } catch { threw = true; }
  if (!threw) throw new Error("svgPath 遇到不支援的指令應該報錯");
  const B = makeDeck({ title: "t" }); B.lint.notes = B.lint.takeaway = false;
  for (let i = 0; i < 3; i++) B.page((n) => B.card(B.head(n, { kicker: "k", title: "t" }), 1, 2, 3, 1));
  const warn = console.warn; console.warn = () => {};
  B.build(path.join(out, "boxes.pptx")).finally(() => { console.warn = warn; });
  if (!B.warnings.some((w) => w.includes("連續 3 頁"))) throw new Error("連續三頁方塊沒有警告");
});

let hasPW = true;
try { require.resolve("playwright", { paths: [path.join(SK, "scripts"), ...(process.env.NODE_PATH || "").split(path.delimiter).filter(Boolean)] }); } catch { hasPW = false; }
if (hasPW) step("插圖流程（複製到別處）", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "deck-art-"));
  fs.copyFileSync(path.join(SK, "templates", "art_specs.js"), path.join(tmp, "art_specs.js"));
  run([path.join(SK, "scripts", "render_html.js"), "art_specs.js", path.join(tmp, "art")], {}, tmp);
  const n = fs.readdirSync(path.join(tmp, "art")).filter((f) => f.endsWith(".png")).length;
  if (n !== 10) throw new Error(`插圖應有 10 張，實際 ${n} 張`);
});
else console.log("－ 插圖流程：沒有裝 playwright，略過");

process.on("exit", () => {
  if (!fs.existsSync(path.join(out, "patterns.pptx"))) { failed++; console.error("✗ patterns.pptx 沒有產生"); }
  if (failed) { console.error(`${failed} 項失敗`); process.exitCode = 1; } else console.log("全部通過"); });
