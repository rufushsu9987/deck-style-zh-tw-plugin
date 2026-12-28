# 頁型目錄

**先看 `references/compositions.md`**：能用構圖說清楚的，就不要用方塊與表格。這份目錄收的是卡片、圖表與流程類的頁型。

先看內容是哪一種關係，再挑頁型。`templates/example_deck.js` 是 15 頁的完整範例（每頁都填滿到頁底結論條），
「範例第 N 頁」直接複製那一頁改內容；片段 1–10 是其他頁型的程式片段。所有片段都假設已經
`const s = head(n, {...})`，並從 `D` 取出需要的函式。

| 內容的關係 | 頁型 | 用哪個元件 | 範例或片段 |
|---|---|---|---|
| 整份的導覽 | 簡報地圖（一條路，每站標頁碼） | `road` | 範例第 2 頁 |
| 多個問題各有原因與解法 | 痛點卡（插圖＋原因／解法／對應層） | `storyCard` | 範例第 3 頁 |
| 同一情境的前後或連續場景 | 四格漫畫 | `panel` | 範例第 4 頁 |
| 幾個方案擇一 | 選項卡（字母、標籤、迷你流程、✓△✕、代價） | `optionCard` `miniFlow` | 範例第 5 頁 |
| 分層架構、各層有哪些元件 | 層級泳道＋判定框 | `lanes` `chipBox` `verdict` | 範例第 6 頁 |
| 多個角色之間一來一回 | 時序圖 | `seq` | 範例第 7 頁 |
| 多個面向打分比較 | 雷達圖＋分數卡 | `radar` `stat` | 範例第 8 頁 |
| 查詢用的清單 | 密集表格（模式欄上色） | `table` | 範例第 9 頁 |
| 幾條規則收斂到同一處 | 三卡 → 匯流條 → 三卡 | `card` `mark` `marks` `pill` | 範例第 10 頁 |
| 關鍵數字與趨勢 | 數字卡＋長條圖＋表格 | `stat` `bars` `table` | 範例第 11 頁 |
| 時程 | 甘特圖＋里程碑 | `gantt` `pills` | 範例第 12 頁 |
| 操作步驟與實際輸出 | howto＋終端機＋代碼 | `howto` `term` `deny` | 範例第 13 頁 |
| 結論 | 深色頁＋數字列 | `dark` | 範例第 14 頁 |
| 下一步 | 編號清單＋負責人與日期 | `numbered` `miniFlow` | 範例第 15 頁 |
| 依條件分岔 | 決策樹 | `box` `arrow` | 片段 1 |
| 依序判斷、任一不符就停 | 判斷階梯 | `box` `deny` | 片段 2 |
| 兩邊一一配對 | V 字配對 | | 片段 3 |
| 兩個集合取交集 | 交集圖 | | 片段 4 |
| 反覆做到通過 | 迴圈 | | 片段 5 |
| 多個角色各做什麼 | 泳道列表 | | 片段 6 |
| 很長的步驟清單 | 兩列蛇形管線 | | 片段 7 |
| 檔案改了哪些地方 | 文件示意＋橘框 | | 片段 8 |
| 設定檔或資料欄位對應原文 | 終端機＋標註箭頭 | `term` | 片段 9 |
| 與 AI 或系統的對話 | 對話畫面示意 | | 片段 10 |

## 讓頁面「滿」的元件

| 元件 | 呼叫方式 | 畫出什麼 |
|---|---|---|
| `takeaway` | `takeaway(s, "結論：", "一句話", { color, tint })` | 頁底結論條（y 6.45）。**每一張淺色內容頁都要有** |
| `pill` / `pills` | `pill(s, x, y, "文字", { color, solid, fs, h })` | 圓角小標籤；`solid: false` 是淡底。回傳寬度 |
| `marks` | `marks(s, x, y, w, h, [["ok","…"],["part","…"],["no","…"],["","…"]])` | ✓ △ ✕ ・ 清單，符號自動上色 |
| `miniFlow` | `miniFlow(s, x, y, w, ["A", ["B", 顏色], "C"])` | 一排小方塊加箭頭，放在卡片裡當主線 |
| `mark` | `mark(s, x, y, "A", 顏色)` | 圓形字母徽章 |
| `optionCard` | `optionCard(s, x, y, w, h, { letter, title, tag, color, flow, fit, cost })` | 方案卡：字母、標題、右上標籤、迷你流程、適用清單、底部代價 |
| `storyCard` | `storyCard(s, x, y, w, h, { n, title, image, cause, fix, badge, tags })` | 痛點卡：左插圖、右原因／解法／對應層 |
| `lanes` | `const R = lanes(s, x, y, w, [{ id, name, color }], { rowH })` | 左側彩色層級標籤＋右側淡底列；回傳每列內框 `{x,y,w,h}` |
| `chipBox` | `chipBox(s, x, y, w, h, "元件", "ok"/"part"/"no", "小字")` | 實線（確認）／橘虛線（待談）／灰虛線（不採用）元件框 |
| `verdict` | `verdict(s, x, y, w, h, "標題", "說明")` | 深藍判定框 |
| `stat` | `stat(s, x, y, w, h, "30 分", "標籤", "小字", { color, fs })` | 數字卡（上色條＋大數字） |
| `seq` | `seq(s, x, y, w, h, [[名, 副, 色]], [[從, 到, "訊息", { dash }]])` | 時序圖，自動編 ①②…；從＝到時畫自呼叫 |
| `radar` | `radar(s, x, y, w, h, 面向, [{ name, values, color }])` | 原生雷達圖（PowerPoint 裡可以改數字） |
| `bars` | `bars(s, x, y, w, h, 標籤, 數值, { title, colors, format: "0.0" })` | 原生長條圖 |
| `gantt` | `gantt(s, x, y, w, h, 月份, [["工作", [[起, 迄, "標籤", 色]]]], { today })` | 甘特圖，虛線標今天 |
| `panel` | `panel(s, x, y, w, h, "after1", "L3：回覆{有出處}", { tag: "週一" })` | 漫畫格＋圖說，大括號內變藍 |
| `numbered` | `numbered(s, x, y, w, [["標題", "說明", [["負責人", 色], ["12/05", 色]]]])` | 01、02… 編號清單，右側可放標籤 |

### 容量（超過就拆頁或縮字數）

| 元件 | 建議上限 |
|---|---|
| `head` 標題 | 一行、約 30 字；大括號重點最多兩處 |
| `optionCard`（寬 4″、高 2.8″） | 標題 12 字、`fit` 4 項（每項 18 字）、`cost` 一行約 28 字 |
| `storyCard`（寬 4″、高 2.3″） | 原因、解法各 20 字內，`tags` 3 個 |
| `chipBox`（寬 2″） | 名稱 8 字、小字 8 字；寬度除以 0.15″ 大約就是一行可放的字數 |
| `stat`（寬 3″） | 數字 8 個字元，例如「6.2 → 4.3 分」 |
| `seq` | 參與者 6 個、訊息 12 則（超過 15 則會警告）；訊息文字 14 字 |
| `gantt` | 7–8 列；`h` 是最大高度，列高最多 0.42″；起訖欄是 [開始, 結束)，可用小數 |
| `numbered` | 5–6 項；說明一行 |
| `takeaway` | 一行約 45 字 |

`D.build()` 會估算每個文字框，發現「可能超出框」「最後一行只剩一個字」「超出內容區」「沒有講稿」「沒有結論條」時印出警告和頁碼。
估算以正黑體字寬計算，仍要轉 PDF 逐頁看。設定 `D.lint.strict = true`（或環境變數 `DECK_STRICT=1`）時有警告就停止產生。

插圖（`storyCard`、`panel` 用的圖）用 `scripts/scene.js` 產生，見 `templates/art_specs.js`：
每一格是「人物＋桌上螢幕＋對話框」，改 `say`（對話）、`screen`（螢幕內容）、`mood` 即可，
再用 `node <skill>/scripts/render_html.js art_specs.js <輸出資料夾>` 畫成 PNG，`makeDeck({ artDir })` 指向那個資料夾。
對話框每行 10 字內、最多兩行；寫錯 `screen` 名稱或字太多會直接報錯。圖片也可以換成任何 PNG：放進 `artDir`，用檔名（可省略 .png）指定。

---

## 片段 1：決策樹

```js
// 根節點 → 兩個分支 → 結果；分支線上寫條件
box(s, 0.56, 1.7, 3.0, 0.6, "要裝進既有 repo？", { fill: C.navy, line: C.navy, color: "FFFFFF", bold: true, round: 0.06 });
[["是", 2.6, "先 --dry-run 預覽", C.blue], ["否", 4.2, "先建立 repo", C.orange]].forEach(([cond, y, result, col]) => {
  seg(s, 2.06, 2.3, 2.06, y + 0.3, C.navy, 1.5);            // 主幹往下
  arrow(s, 2.06, y + 0.3, 4.0, y + 0.3, col, 1.5);          // 分支往右
  T(s, cond, 2.2, y, 1.0, 0.28, { fontSize: 10.5, bold: true, color: col });
  box(s, 4.05, y, 3.2, 0.6, result, { fill: "FFFFFF", line: col, color: col, bold: true, round: 0.06 });
});
```

## 片段 2：判斷階梯＋失敗代碼

```js
const Q = [["檔案在嗎？", "說明", "FILE_MISSING", "停在這裡"], ["內容對嗎？", "說明", "CONTENT_INVALID", ""]];
Q.forEach(([q, d, code, stop], i) => {
  const y = 1.95 + i * 0.86;
  box(s, 5.8, y, 0.42, 0.42, String(i + 1), { fill: C.navy, line: C.navy, color: "FFFFFF", bold: true, fs: 12, round: 0.5 });
  T(s, q, 6.34, y - 0.04, 3.4, 0.3, { fontSize: 11.5, bold: true, color: C.navy });
  T(s, d, 6.34, y + 0.25, 3.45, 0.5, { fontSize: 9, color: C.grey });
  arrow(s, 9.82, y + 0.21, 10.12, y + 0.21, C.red, 1.25);
  box(s, 10.16, y + 0.03, 2.61, 0.36, code, { fill: C.orangeTint, line: C.orangeTint, color: C.red, bold: true, fs: 8, font: D.MONO, round: 0.04 });
  if (stop) T(s, "否：" + stop, 10.16, y + 0.41, 2.61, 0.22, { fontSize: 8.5, color: C.grey });
  if (i < Q.length - 1) seg(s, 6.01, y + 0.44, 6.01, y + 0.84, C.line, 1.5);   // 階梯直線
});
```

## 片段 3：V 字配對（左往下、右往上，中間虛線配對）

```js
const L = [["需求", "REQ", "驗收測試", "ATP"], ["系統設計", "SYS", "系統測試", "STP"], ["模組設計", "MOD", "單元測試", "UTP"]];
const bw = 2.2, bh = 0.7, step = 0.45;
L.forEach(([lc, lp, rc, rp], i) => {
  const y = 1.7 + i * 0.95, lx = 0.56 + i * step, rx = 9.0 - bw - i * step;
  [[lx, lc, lp, C.navy], [rx, rc, rp, C.blue]].forEach(([x, c, p, col]) => {
    card(s, x, y, bw, bh, { line: col });
    T(s, c, x + 0.1, y + 0.05, bw - 0.2, 0.32, { fontSize: 11, bold: true, color: col, align: "center" });
    T(s, p, x + 0.1, y + 0.37, bw - 0.2, 0.26, { fontSize: 10, color: C.grey, align: "center" });
  });
  arrow(s, lx + bw + 0.04, y + bh / 2, rx - 0.04, y + bh / 2, C.orange, 1.25, "dash");   // 配對
  if (i < L.length - 1) {
    arrow(s, lx + 0.4, y + bh + 0.02, lx + step + 0.4, y + 0.93, C.navy, 1.5);            // 左臂往下
    arrow(s, rx + bw - 0.4 - step, y + 0.93, rx + bw - 0.4, y + bh + 0.02, C.blue, 1.5);  // 右臂往上
  }
});
// 底部放「實作」方框，左臂最後一格指進來、右臂第一格從這裡出去
```

## 片段 4：交集圖

```js
s.addShape(D.pres.shapes.OVAL, { x: 4.75, y: 1.75, w: 2.6, h: 2.5, fill: { color: C.blue, transparency: 82 }, line: { color: C.blue, width: 1.5 } });
s.addShape(D.pres.shapes.OVAL, { x: 6.35, y: 1.75, w: 2.6, h: 2.5, fill: { color: C.navy, transparency: 85 }, line: { color: C.navy, width: 1.5 } });
T(s, "集合 A", 4.9, 2.7, 1.35, 0.3, { fontSize: 11.5, bold: true, color: C.blue });
T(s, "集合 B", 7.3, 3.1, 1.45, 0.3, { fontSize: 11, bold: true, color: C.navy, align: "center" });
T(s, "實際\n處理", 6.4, 2.72, 0.9, 0.56, { fontSize: 11, bold: true, color: C.orange, align: "center" });
// 左邊來源卡片用箭頭指向左圓；交集用橘色箭頭指向右邊的處理步驟
```

## 片段 5：迴圈

```js
const N = [["① 執行", 3.2, 1.62], ["② 讀結果", 5.4, 3.0], ["③ 修正", 3.2, 4.38], ["④ 重跑", 1.0, 3.0]];
N.forEach(([t, x, y]) => { card(s, x, y, 2.2, 1.0, { top: C.blue }); T(s, t, x + 0.12, y + 0.08, 1.96, 0.3, { fontSize: 12, bold: true, color: C.blue }); });
arrow(s, 5.42, 2.12, 6.2, 2.98, C.navy, 1.5);   // ①→②
arrow(s, 6.2, 4.02, 5.42, 4.86, C.navy, 1.5);   // ②→③
arrow(s, 3.18, 4.86, 2.1, 4.02, C.navy, 1.5);   // ③→④
arrow(s, 2.1, 2.98, 3.18, 2.12, C.navy, 1.5);   // ④→①
box(s, 3.4, 3.15, 1.8, 0.7, "通過\n→ 下一步", { fill: C.navy, line: C.navy, color: "FFFFFF", bold: true, round: 0.5 });
// 右側 x 7.9 起放「怎麼分辨」卡片；下方放「不可以這樣做」的橘框標籤
```

## 片段 6：泳道列表（每個角色一列：誰 → 做什麼 → 為什麼）

```js
const R = [["角色 A", "說明", "LuUser", ["指令一", "指令二"], "什麼時候做"]];
R.forEach(([who, kind, ic, cmds, why], i) => {
  const y = 1.62 + i * 0.86;
  card(s, 0.56, y, 12.21, 0.74, { fill: i % 2 ? C.paper : "FFFFFF" });
  iconBox(s, ic, 0.7, y + 0.15, 0.44, "navy");
  T(s, who, 1.26, y + 0.07, 2.7, 0.32, { fontSize: 11.5, bold: true, color: C.navy });
  T(s, kind, 1.26, y + 0.39, 2.7, 0.26, { fontSize: 9.5, color: C.grey });
  arrow(s, 3.95, y + 0.37, 4.25, y + 0.37, C.navy, 1.5);
  cmds.forEach((c, j) => {
    const h = cmds.length > 1 ? 0.3 : 0.44, yy = cmds.length > 1 ? y + 0.06 + j * 0.33 : y + 0.15;
    rect(s, 4.3, yy, 4.35, h, C.term, C.term, { round: 0.04 });
    T(s, c, 4.4, yy, 4.2, h, { fontSize: 8.5, color: "E6EDF5", fontFace: D.MONO, valign: "middle" });
  });
  T(s, why, 8.85, y + 0.05, 3.8, 0.64, { fontSize: 9.5, valign: "middle" });
});
```

## 片段 7：兩列蛇形管線（一定執行＝實線框，選用＝橘色虛線框）

```js
const ST = [["步驟", "說明", true], /* …最多 8 個… */];
const w = 2.82, h = 1.22, g = 0.31;
ST.forEach(([t, d, always], i) => {
  const row = Math.floor(i / 4), k = i % 4, x = 0.56 + k * (w + g), y = 1.62 + row * 1.58;
  card(s, x, y, w, h, { fill: always ? "FFFFFF" : C.paper, line: always ? C.navy : C.orange, dash: always ? undefined : "dash" });
  T(s, t, x + 0.12, y + 0.06, w - 1.0, 0.3, { fontSize: 11.5, bold: true, color: always ? C.navy : C.orange });
  box(s, x + w - 0.95, y + 0.1, 0.85, 0.24, always ? "一定跑" : "參數開啟", { fill: always ? C.tint : C.orangeTint, line: always ? C.tint : C.orangeTint, color: always ? C.grey : C.orange, bold: true, fs: 8, round: 0.05 });
  T(s, d, x + 0.12, y + 0.4, w - 0.22, 0.78, { fontSize: 8.5, fontFace: D.MONO });
  if (k < 3) arrow(s, x + w + 0.02, y + h / 2, x + w + g - 0.02, y + h / 2, C.navy, 1.5);
});
// 第一列最後一格接回第二列第一格：
const xe = 0.56 + 3 * (w + g) + w / 2, xs = 0.56 + w / 2;
seg(s, xe, 1.62 + h, xe, 3.02, C.navy, 1.5); seg(s, xe, 3.02, xs, 3.02, C.navy, 1.5); arrow(s, xs, 3.02, xs, 3.18, C.navy, 1.5);
```

## 片段 8：文件示意，橘框標出新增的部分

```js
const doc = (x, w, file, lines) => {
  rect(s, x, 1.6, w, 4.55, "FFFFFF", C.line, { shadow: true });
  rect(s, x, 1.6, w, 0.4, C.paper, C.line, { lw: 0.5 });
  T(s, file, x + 0.14, 1.6, w - 0.28, 0.4, { fontSize: 11, bold: true, color: C.navy, fontFace: D.MONO, valign: "middle" });
  let y = 2.12;
  lines.forEach(([t, kind, hh = 0.3]) => {          // kind: "h" 標題、"add" 新增、"code" 程式、"" 一般
    if (kind === "add") rect(s, x + 0.1, y - 0.02, w - 0.2, hh + 0.04, C.orangeTint, C.orange, { lw: 1 });
    T(s, t, x + 0.18, y, w - 0.36, hh, { fontSize: kind === "h" ? 11 : 9, bold: kind === "h" || kind === "add",
      color: kind === "add" ? C.orange : kind === "h" ? C.navy : C.ink, fontFace: kind === "code" ? D.MONO : D.FONT, valign: "middle" });
    y += hh + 0.1;
  });
};
doc(0.56, 3.95, "spec.md", [["## 新增的段落（必填）", "add"], ["一般內容", ""], ["## 原本的標題", "h"]]);
```

## 片段 9：原文 → 設定檔，用箭頭標出對應

```js
// 左：原始文件示意，要引用的那段用橘框
rect(s, 0.56, 1.6, 3.9, 3.7, "FFFFFF", C.line, { shadow: true });
rect(s, 0.66, 2.44, 3.7, 0.56, C.orangeTint, C.orange, { lw: 1 });
// 中：term() 顯示 JSON；終端機每行約 0.165 英吋（fs 9），第 i 行 y ≈ y0 + 0.42 + i × 0.165
term(s, 4.75, 1.6, 4.1, 3.7, "config.json", ['"quote": "…原文…",'], { fs: 9 });
arrow(s, 4.38, 2.72, 4.73, 2.1, C.orange, 1.5);   // 原文 → 對應欄位
// 右：欄位的可選值，用實色小標籤＋說明
```

## 片段 10：對話畫面示意

```js
rect(s, 0.56, 1.6, 5.6, 4.62, C.paper, C.line, { shadow: true });
rect(s, 0.56, 1.6, 5.6, 0.38, C.navy, C.navy, { lw: 0 });
T(s, "Chat　Agent", 0.72, 1.6, 4, 0.38, { fontSize: 10.5, bold: true, color: "FFFFFF", valign: "middle" });
box(s, 1.5, 2.12, 4.5, 1.0, "使用者輸入的那句話", { fill: C.blueTint, line: C.blueTint, fs: 10, align: "left", round: 0.06, margin: 8 });
["第一步", "第二步", "第三步"].forEach((t, i) => {
  const y = 3.45 + i * 0.36;
  s.addShape(D.pres.shapes.OVAL, { x: 0.8, y: y + 0.08, w: 0.14, h: 0.14, fill: { color: C.blue }, line: { color: C.blue, width: 0 } });
  T(s, t, 1.05, y, 4.9, 0.3, { fontSize: 10, valign: "middle" });
});
cap(s, "畫面示意：依實測過程整理", 0.56, 6.28, 5.6);
```

---

## 選擇頁型的提醒

- 一頁只講一件事；放不下就拆成兩頁，不要縮字。
- 頁面要「滿」：內容一路排到頁底結論條上方（y 6.35），卡片裡用 `marks`、`pill`、`miniFlow` 補足細節，不要留一大塊空白。但**內容不夠就縮卡片或併頁，不補數字**。
- 一頁最好同時有「圖」和「字」：主圖（流程、雷達、甘特、插圖）＋旁邊一欄重點卡或數字卡。
- 同一章節裡至少換兩種頁型；只有方塊或表格的頁面不要連續三頁（`D.build()` 會警告）。
- 有「誰會擋下」「錯誤代碼」時，用 `deny()` 標籤列出，旁邊寫一句白話。
- 實測結果：寫日期與環境（「2026-11-26 在 Windows 的 VS Code 實測」），用數字卡呈現。
