---
name: deck-style-zh-tw
description: |
  用固定的三色版型（深藍、藍、橘＋灰階，白底內容頁、深藍封面）製作繁體中文 PowerPoint 簡報：
  結論式標題、右上章節導覽、12 種有畫面感的構圖（路、拱、冰山、登山、樞紐、循環、漏斗、流量、
  等角堆疊、象限、橋、大字頁）、方案卡、層級泳道、時序圖、雷達圖、甘特圖、
  漫畫插圖、終端機畫面、操作步驟頁，每頁內容排滿到頁底結論條。內附版型函式庫（pptxgenjs）、
  插圖產生器、46 個圖示、15 頁範例簡報與頁型目錄。使用者說「用我的簡報版型」「照之前的簡報風格」
  「做成我們的樣式」「做一份介紹／操作／技術簡報」，或要把現有內容改成這個版型時使用。
  只產生 .pptx（可再轉 PDF）；不負責查證內容，內容事實由使用者或原始資料提供。
allowed-tools:
  - Read
  - Write
  - Edit
  - Bash
  - Glob
---

# 三色簡報版型（deck-style-zh-tw）

這個 skill 把一套已定稿的簡報風格做成可以重複用的程式。每次做簡報都用同一個函式庫，
外觀就會一致；你只需要決定每一頁講什麼、用哪一種圖。

## 檔案

| 路徑 | 用途 |
|---|---|
| `scripts/lib.js` | 版型函式庫：`makeDeck()` 與所有畫圖函式 |
| `templates/example_deck.js` | 15 頁範例，每頁都填滿；新簡報從這裡複製 |
| `scripts/figures.js` | 構圖元件與自由畫筆（曲線、環、任意 SVG 路徑），全部是可編輯的原生圖形 |
| `templates/example_figures.js` | 12 頁構圖範例，每種構圖一頁 |
| `scripts/covers.js` | 10 種封面主視覺，圖上的字取自簡報內容 |
| `templates/example_covers.js` | 10 種封面範例 |
| `scripts/render_cover.py` | 3D 算圖封面的背景（7 種場景，需要 Blender 或 bpy） |
| `templates/example_covers3d.js` | 3D 封面範例，用內建背景，不用裝 Blender |
| `templates/art/` | 範例用的插圖（痛點 6 張、導入後 4 張、封面） |
| `templates/art_specs.js` | 插圖的規格；改對話與螢幕內容後重跑即可產生自己的插圖 |
| `scripts/scene.js` | 漫畫插圖產生器（人物＋螢幕＋對話框，HTML） |
| `references/style-guide.md` | 配色、字型、版面座標、文字規則（**動手前先讀**） |
| `references/compositions.md` | 構圖目錄：這件事像什麼 → 用哪種構圖（**選頁型先看這份**） |
| `references/page-patterns.md` | 頁型目錄：什麼內容用什麼圖，附程式片段 |
| `references/qa-checklist.md` | 交付前逐頁檢查清單 |
| `assets/icons/` | 46 個 lucide 圖示 × 11 種版型色 PNG |
| `scripts/make_icons.js` | 產生其他圖示 |
| `scripts/cover_stack.js` | 把等角堆疊輸出成 PNG（需要圖檔時才用；封面直接用 `art: { kind: "stack" }`） |
| `scripts/render_html.js` | 把 HTML 畫成 PNG（畫面示意、插圖），需要 Playwright |
| `scripts/need.js` | 缺套件時印出安裝指令 |

## 環境

本 skill 的資料夾在 plugin 裡的 `skills/deck-style-zh-tw/`；以 plugin 安裝時路徑是 `${CLAUDE_PLUGIN_ROOT}/skills/deck-style-zh-tw`，下面寫成 `<skill>`。

1. Node.js 18 以上。第一次使用時在 `<skill>/scripts/` 執行 `npm install --omit=optional`（只裝 pptxgenjs、jszip）。要做圖示、封面圖或插圖時再執行 `npm install`（加裝 sharp、react-icons、playwright），插圖第一次還要 `npx playwright install chromium`。缺套件時程式會印出要裝什麼。plugin 更新後要重裝一次。
2. 若環境已經有 pptxgenjs（例如其他 pptx skill 已安裝），可以用 `NODE_PATH=<那個 node_modules>` 代替安裝。
3. 字型用 Microsoft JhengHei（內文）與 Consolas（程式碼），Windows 與 Office 內建。

## 工作流程

1. **確認內容來源與對象**：這份簡報給誰看、要他們做什麼決定或學會什麼、報告多久（大約每頁 1–2 分鐘）。內容只用使用者提供或實際查證過的事實；沒驗證過的不寫，也不寫「尚未驗證」的章節。
2. **讀 `references/style-guide.md`**，再看 `references/compositions.md` 選構圖；沒有合適的，才到 `references/page-patterns.md` 挑卡片、圖表類頁型。
3. **先列大綱**：章節（`D.sec`）→ 每頁一句結論式標題，後面註明「這件事像什麼、用哪種構圖」。相鄰兩頁不要用同一種圖，方塊與表格頁不要連續三頁。最後決定封面：整份最重要的關係是什麼，就選對應的 `art`（見 `compositions.md`「封面」），不要沿用範例的封面。使用者要質感、立體、很潮的封面時用 3D 算圖（同一份的「3D 算圖封面」）；要能在 PowerPoint 裡改圖形時用 `art`。
4. **複製 `templates/example_deck.js`** 到工作資料夾，把開頭的 `SKILL` 改成 `<skill>` 的絕對路徑（或執行時設定環境變數 `DECK_STYLE_HOME`），`artDir` 改成自己插圖的資料夾，逐頁改寫。範例的數字都是虛構的，一個都不要留。Windows 路徑在 JS 字串裡要寫成 `/` 或 `\\`。
5. **插圖（需要時）**：複製 `templates/art_specs.js`，改每一格的對話（`say`）與螢幕內容，`node scripts/render_html.js art_specs.js <輸出資料夾>` 產生 PNG，`makeDeck({ artDir })` 指向那個資料夾。需要 Playwright。
6. **產生**：`node build_deck.js 輸出.pptx`。`D.build()` 會自動寫入主題色，並印出版面警告（文字可能超出框、最後一行只剩一個字、超出內容區、沒有講稿、沒有結論條、方塊頁太多），全部處理掉再往下。
7. **轉 PDF 逐頁看**：有 LibreOffice 時 `soffice --headless --convert-to pdf 輸出.pptx`，再轉圖片逐頁檢查；照 `references/qa-checklist.md` 修到沒有問題。
8. **文字潤飾**：若有安裝 `humanizer-zh-tw` plugin，交付前用它把標題、內文與講稿去 AI 味、改台灣用語。
9. **交付**：pptx＋pdf，並把產生程式（build_deck.js）放在一起，之後改內容直接重跑。

## 核心規則（摘要，細節見 style-guide）

- **三色**：深藍 `16233A`（標題、結構）、藍 `1E6FBA`（重點、流程）、橘 `D9772B`（提醒、例外）＋灰階。不要彩虹配色；錯誤用深橘 `C25E1F`，不用紅色。
- **標題是結論**：「安裝器八步：{先驗證、再還原}，任何衝突都停在寫入之前」，大括號內自動變藍。不要只寫「安裝流程」。
- **構圖先於方塊**：先想這件事像什麼（路、山、冰山、橋、漏斗…），用形狀本身說事情；文字用 `label()` 直接放在圖旁邊，不必包卡片。
- **圖比表格好讀**：判斷用決策樹或階梯、對照用拱或左右欄。表格只留給查表（代碼表、名詞對照、指令速查）。
- **每個箭頭都有意思**：只連有先後或因果的兩件事；實線＝執行順序，虛線＝讀寫或參考。沒有裝飾用的箭頭。
- **畫面示意要標明**：自己畫的介面或對話框，下方用 `cap()` 寫「畫面示意：…」。終端機輸出盡量用實際跑出來的結果。
- **頁面要滿，但不捏造**：每張淺色內容頁用 `takeaway()` 收尾；內容排到結論條上方，卡片裡用 ✓△✕、標籤、迷你流程補細節。內容不夠就縮卡片或併頁，**不要補數字、人數、日期或「已確認」這類說法**。
- **元件有容量**：每個元件放得下多少字，見 `references/page-patterns.md` 的「容量」表；超過就拆頁。
- **每頁都有講稿**：`s.addNotes()`，口語、30–60 秒，講這頁要聽眾記住什麼；不是版面說明。
- **不寫工具與模型名稱**來交代「這是 AI 做的」，除非使用者要求。

## 常用 API（完整說明見 lib.js 註解）

```js
const { makeDeck, C } = require("<skill>/scripts/lib.js");
const D = makeDeck({ title, foot, author, chips /* 可選：右上分類標籤 */, artDir /* 可選：自己的圖 */, iconDir /* 可選：自己產生的圖示 */ });
D.nav = [["A", "A 安裝"], ...];             // 可選：右上章節導覽
D.sec("A 安裝");
D.page((n) => { const s = D.head(n, { kicker: "A1 · 安裝", title: "…{重點}…", sub: "…" }); ... });
await D.build("out.pptx");
```

畫圖函式：`T` 文字、`rect`、`seg` 線、`arrow`、`box` 節點、`card` 卡片、`note` 提示框、`badge` 編號、
`deny` 代碼標籤、`term` 終端機、`table`、`iconBox`／`icon`、`img`、`cap` 圖說、`howto` 操作步驟頁、
`cover` 封面、`dark` 深色頁、`D.range(章節)` 頁碼範圍。

構圖元件（用法見 `references/compositions.md`）：
`road` 路、`arch` 拱、`iceberg` 冰山、`climb` 登山、`hub` 樞紐、`cycle` 循環、`funnel` 漏斗、`flow` 流量、`iso` 等角堆疊、
`quadrant` 象限、`bridge` 橋、`hero` 大字頁；自由畫筆：`shape`、`svgPath`、`ribbon`、`curve`、`ringSeg`、`disc`、`label`、`leader`、`pin`、`flag`。

讓頁面豐富的元件（用法見 `references/page-patterns.md`「讓頁面滿的元件」）：
`takeaway` 頁底結論條、`pill`／`pills` 標籤、`marks` ✓△✕ 清單、`miniFlow` 迷你流程、`mark` 字母徽章、
`optionCard` 方案卡、`storyCard` 痛點卡、`lanes`＋`chipBox`＋`verdict` 層級泳道、`stat` 數字卡、
`seq` 時序圖、`radar` 雷達圖、`bars` 長條圖、`gantt` 甘特圖、`panel` 漫畫格、`numbered` 編號清單。

`head()` 的參數：`kicker` 分類小標、`kc` 小標顏色（每一章用一個固定顏色）、`title`、`sub`、`on` 右上亮起哪些分類標籤（`"all"` 或 `["L1","L2"]`）。
`howto()` 的小標參數叫 `k`，其他同 `head()`。`cover()` 的參數見範例第 1 頁：`org`、`title`（`\n` 分兩行）、`sub`、`en`、`tags`、`meta`、`art`（跟著內容的主視覺）、`image`（自己的 PNG）、`logo`；3D 封面用 `render`、`labels`。

畫布 13.333 × 7.5 英吋；內容區 x 0.56–12.77、y 1.6–6.35；頁底結論條 y 6.45–6.85；y 7.0 以下是頁尾。
