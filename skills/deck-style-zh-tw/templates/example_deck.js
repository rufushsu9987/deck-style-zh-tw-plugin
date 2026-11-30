// 範例簡報：15 頁，每一種常用頁型各一頁，每頁都填滿到頁底結論條。
//   node example_deck.js 範例.pptx
// 主題「客服中心導入 AI 助理評估」與裡面所有數字、人名、日期都是虛構的，只用來看版面；
// 做真的簡報時只放使用者提供或查證過的事實，內容不夠就縮卡片或併頁，不要補數字。
// 插圖在 templates/art/（由 art_specs.js 產生）。
//
// 複製到自己的資料夾使用時：設定環境變數 DECK_STYLE_HOME=<這個 skill 的資料夾>，
// 或把下面 SKILL 改成絕對路徑；artDir 改成自己插圖的資料夾。
const path = require("path");
const SKILL = process.env.DECK_STYLE_HOME || path.join(__dirname, "..");
const { makeDeck, C } = require(path.join(SKILL, "scripts", "lib.js"));

const D = makeDeck({ title: "版型範例：客服中心導入 AI 助理評估", foot: "示範單位 · 客服中心導入 AI 助理評估（範例）", author: "示範單位",
  artDir: path.join(SKILL, "templates", "art"),
  chips: [{ id: "L1", color: "8A97AA" }, { id: "L2", color: C.orange }, { id: "L3", color: C.purple }, { id: "L4", color: C.blue }, { id: "L5", color: C.green }] });
const { T, rect, seg, arrow, head, card, term, table, note, badge, deny, box, cover, dark, iconBox, cap, howto,
  pill, pills, marks, miniFlow, mark, optionCard, storyCard, lanes, chipBox, verdict, takeaway, stat, seq, radar, bars, gantt, panel, numbered } = D;
const X = 0.56, CW = 12.21;
const LAYER = { L1: "8A97AA", L2: C.orange, L3: C.purple, L4: C.blue, L5: C.green };

// ── 1 封面 ──
D.sec("開場");
D.page((n) => {
  const s = cover(n, {
    org: "示範單位　·　客服中心",
    title: "客服中心導入 AI 助理\n方案評估與分層整合",
    sub: "六個痛點、三個方案、五層架構，最後建議選哪一個",
    en: "Evaluating AI assistants for the contact center — pains, options, layers and roadmap",
    tags: ["痛點", "方案比較", "分層架構", "流程", "時程", "建議方案"],
    meta: [["範圍", "客服前台、知識庫、工單與報表；不含電話系統更換"], ["版本", "範例（內容與數字皆為虛構）　│　2026 年 11 月"]],
    image: "cover", logo: "CONTACT CENTER · AI",
  });
  s.addNotes("今天這份是客服中心導入 AI 助理的評估。先講結論：建議選混合方案，先找一組試點八週。接下來大約二十分鐘，依序看痛點、方案、架構和時程，最後請大家做三個決定。");
});

// ── 2 簡報地圖 ──
D.page((n) => {
  const s = head(n, { kicker: "簡報地圖", title: "四段看完，就能決定{選哪個方案}與試點日期", sub: "卡片下方的色塊是這一段涉及的層；之後每頁右上角都有同樣的標示。", on: "all" });
  const S = [["01", "為什麼要做", "六個痛點、導入前後", "痛點", "LuFlag", ["L1", "L2"], [["", "查資料要切五個系統"], ["", "夜間排隊、新人上手慢"], ["", "四格對照：導入前後"]]],
    ["02", "有哪些選擇", "三個方案、能力雷達、評分", "方案", "LuScanSearch", ["L2", "L3", "L4"], [["", "A 買現成、B 自建、C 混合"], ["", "五層各接哪些元件"], ["", "八個面向打分"]]],
    ["03", "怎麼接起來", "五層架構、一通對話的時序", "架構", "LuLayers", "all", [["", "十個步驟的資料流"], ["", "12 條介面與模式"], ["", "三條資料邊界"]]],
    ["04", "什麼時候做完", "時程、指標、建議", "時程", "LuClock", ["L4", "L5"], [["", "四個可量測指標"], ["", "三階段六個月"], ["", "試點前五項檢查"]]]];
  const w = (CW - 0.36) / 4;
  S.forEach(([no, t, d, sec, ic, on, items], i) => {
    const x = X + i * (w + 0.12);
    card(s, x, 1.62, w, 3.3, { top: C.blue });
    T(s, no, x + 0.16, 1.76, 1, 0.5, { fontSize: 26, bold: true, color: C.blue, valign: "middle" });
    iconBox(s, ic, x + w - 0.6, 1.8, 0.44, "blue");
    T(s, t, x + 0.16, 2.32, w - 0.3, 0.3, { fontSize: 13.5, bold: true, color: C.navy });
    T(s, d, x + 0.16, 2.64, w - 0.3, 0.3, { fontSize: 10.5, color: C.grey });
    marks(s, x + 0.16, 3.0, w - 0.3, 1.0, items, { fs: 10 });
    T(s, D.range(sec), x + 0.16, 4.12, 1.4, 0.26, { fontSize: 10.5, bold: true, color: C.dim });
    D.chips(s, x + 0.16, 4.48, on, { w: 0.4, h: 0.22 });
  });
  // 下：決策時間軸
  T(s, "這份簡報要支援的三個決定", X, 5.12, 6, 0.28, { fontSize: 12, bold: true, color: C.navy });
  [["12/05", "選方案", "A／B／C 擇一"], ["12/19", "核預算", "第一階段範圍"], ["01/09", "定上線日", "試點組別與指標"]].forEach(([d, t, sub], i) => {
    const x = X + i * 4.1;
    pill(s, x, 5.5, d, { color: i === 0 ? C.orange : C.navy, w: 0.7, h: 0.3, fs: 10 });
    T(s, t, x + 0.8, 5.46, 1.4, 0.36, { fontSize: 12, bold: true, color: C.navy, valign: "middle" });
    T(s, sub, x + 2.0, 5.46, 1.9, 0.36, { fontSize: 10, color: C.grey, valign: "middle" });
    if (i < 2) arrow(s, x + 3.6, 5.65, x + 4.05, 5.65, C.navy, 1.25);
  });
  seg(s, X, 5.98, X + CW, 5.98, C.line, 0.75);
  takeaway(s, "今天要決定：", "方案、預算、試點日期三件事；後面四段都在回答其中一件。", { color: C.blue, tint: C.blueTint });
  s.addNotes("整份分四段：為什麼要做、三個方案怎麼比、怎麼接到現有系統、時程和指標。卡片下面的色塊是這一段會動到的層，之後每頁右上角也有同樣的標示。今天要決定的三件事，日期都在下面這條時間軸上。");
});

// ── 3 六個痛點 ──
D.sec("痛點");
D.page((n) => {
  const s = head(n, { kicker: "序 · 痛點地圖", kc: C.orange, title: "六個痛點、一個根因：{客服資料散在五個系統}，每個人自己拼答案", sub: "整理自第一線回饋（示範內容）；每一格標出它落在哪一層。", on: "all" });
  const P = [["回覆標準不一", "pain1", "範本 7 版並存，各組自己改", "知識庫統一版本，助理只引用核定內容", ["L3"]],
    ["查資料切五個系統", "pain2", "訂單、物流、帳單各一個畫面", "助理一次查完，結果整理成一張卡", ["L4"]],
    ["夜間排隊", "pain3", "22 點後只有 2 人值班", "常見問題先由助理回覆，複雜的轉人", ["L2"]],
    ["新人上手慢", "pain4", "三個月才能獨立接線", "建議回覆＋出處，新人邊做邊學", ["L2", "L3"]],
    ["客訴轉單沒追蹤", "pain5", "轉單靠口頭與群組訊息", "轉單寫入工單系統，逾時自動提醒", ["L4"]],
    ["月報手動做", "pain6", "每月一人花一整天拉資料", "對話與工單自動彙整成月報", ["L5"]]];
  const w = (CW - 0.24) / 3, h = 2.36;
  P.forEach(([t, im, cause, fix, tags], i) => {
    const x = X + (i % 3) * (w + 0.12), y = 1.6 + Math.floor(i / 3) * (h + 0.1);
    storyCard(s, x, y, w, h, { n: i + 1, title: t, image: im, cause, fix, badge: "痛點 " + (i + 1), tags: tags.map((l) => [l, LAYER[l]]) });
  });
  takeaway(s, "根因：", "每個痛點各自修都只是補洞；把查詢、回覆、轉單都收進同一個助理入口，六個痛點才會一起改善。");
  s.addNotes("這六個痛點看起來各不相同，原因其實是同一個：資料散在五個系統，每個人只能自己拼答案。所以單獨修任何一個都只是補洞，要從入口一起改。每一格右下角標的是它落在哪一層。");
});

// ── 4 導入後四格 ──
D.page((n) => {
  const s = head(n, { kicker: "序 · 導入之後", kc: C.orange, title: "同樣四個情境，{有了助理}結局不一樣", sub: "以痛點 1、2、3、6 為例；插圖是情境示意。", on: ["L2", "L3", "L4", "L5"] });
  const A = [["after1", "L3：回覆{有出處}", "週一"], ["after2", "L4：查詢{一次完成}", "週二"], ["after3", "L2：夜間{先接再轉}", "週三"], ["after4", "L5：月報{自動寄出}", "月初"]];
  const w = (CW - 0.36) / 4;
  A.forEach(([im, cap0, tag], i) => panel(s, X + i * (w + 0.12), 1.62, w, 4.6, im, cap0, { tag }));
  takeaway(s, "共同點：", "每一格都是同一個入口、同一套知識、同一份紀錄；差別只在哪一層出手。", { color: C.blue, tint: C.blueTint });
  s.addNotes("同樣的四個情境，有了助理之後結局不一樣。週一回覆有出處，週二一個畫面就查完，週三夜間先由助理接，月初報表自動寄出。四格的差別只在哪一層出手。");
});

// ── 5 三個方案 ──
D.sec("方案");
D.page((n) => {
  const s = head(n, { kicker: "方案 1 · 三個選擇", title: "三個方案：{買現成最快}、自建最彈性、混合兼顧兩者", sub: "同樣以「客服 → 助理 → 既有系統」為主線比較；橘色是各方案要付出的代價。", on: ["L2", "L3", "L4"] });
  const O = [
    { letter: "A", title: "買現成客服 AI", tag: "上線最快", color: C.navy, flow: ["客服", ["SaaS 助理", C.navy], "既有系統"],
      fit: [["ok", "四週內可試點"], ["ok", "內建報表與管理介面"], ["part", "知識庫要搬到對方平台"], ["no", "查詢內部系統要另外開 API"]], cost: "資料放在外部；客製要等原廠排程" },
    { letter: "B", title: "自建助理", tag: "最彈性", color: C.blue, flow: ["客服", ["自建助理", C.blue], "既有系統"],
      fit: [["ok", "直接查內部系統，不必搬資料"], ["ok", "回覆規則完全自訂"], ["part", "需要 3 人團隊長期維護"], ["no", "第一版至少三個月"]], cost: "上線慢；人力與維運成本最高" },
    { letter: "C", title: "混合：現成前台＋自建查詢", tag: "建議", color: C.orange, flow: ["客服", ["SaaS 前台", C.navy], ["自建查詢層", C.orange]],
      fit: [["ok", "前台四週可用，查詢層並行開發"], ["ok", "內部資料不出網"], ["ok", "之後可替換前台"], ["part", "兩邊介面要先定好"]], cost: "要管兩個供應來源；介面規格要先談定" },
  ];
  const w = (CW - 0.24) / 3;
  O.forEach((o, i) => optionCard(s, X + i * (w + 0.12), 1.6, w, 2.78, o));
  T(s, "不管選哪一個，都要具備這四項", X, 4.52, 6, 0.28, { fontSize: 12, bold: true, color: C.navy });
  [["身分驗證", "LuShieldCheck", "沿用公司帳號，不另設密碼", "驗收：12 人都能單一登入"], ["回覆有出處", "LuBookOpen", "每則建議回覆附知識庫連結", "驗收：抽 50 則，出處 100%"], ["轉人一鍵", "LuUsers", "任何時候都能轉給真人", "驗收：轉接 3 秒內接通"], ["完整紀錄", "LuFileText", "對話、轉單、修改都留存", "驗收：保存 1 年可查詢"]].forEach(([t, ic, d, acc], i) => {
    const w4 = (CW - 0.36) / 4, x = X + i * (w4 + 0.12);
    card(s, x, 4.86, w4, 1.44);
    iconBox(s, ic, x + 0.14, 4.98, 0.4, "blue");
    T(s, t, x + 0.64, 4.98, w4 - 0.78, 0.4, { fontSize: 11.5, bold: true, color: C.navy, valign: "middle" });
    T(s, d, x + 0.14, 5.46, w4 - 0.28, 0.3, { fontSize: 10, color: C.ink });
    pill(s, x + 0.14, 5.86, acc, { color: C.blue, solid: false, fs: 8.5, h: 0.26 });
  });
  takeaway(s, "建議：", "選 C。前台先用現成產品四週試點，查詢層自建，內部資料不出網，之後前台還能換。");
  s.addNotes("三個方案各有代價。買現成最快，但資料要放在外面；自建最彈性，但第一版至少三個月，還要有人長期維護。我們建議 C：前台先用現成的，查詢層自己做，資料不出網，之後前台也能換。不管選哪個，下面四項都是必要條件。");
});

// ── 6 分層泳道 ──
D.page((n) => {
  const s = head(n, { kicker: "方案 2 · 各層怎麼接", title: "{核心元件都已確認}，三項待談的要在 12/19 前定案", sub: "以方案 C 為例。實線＝已確認　橘色虛線＝要再談　灰色虛線＝不採用；右欄是驗收重點。", on: "all" });
  const rows = [{ id: "L1", name: "入口", color: LAYER.L1 }, { id: "L2", name: "助理", color: LAYER.L2 }, { id: "L3", name: "知識", color: LAYER.L3 }, { id: "L4", name: "系統", color: LAYER.L4 }, { id: "L5", name: "管理", color: LAYER.L5 }];
  const R = lanes(s, X, 1.6, 9.0, rows, { rowH: 0.8, gap: 0.08 });
  const items = [
    [["網頁客服視窗", "ok", "既有"], ["LINE 官方帳號", "ok", "既有"], ["電話語音轉文字", "no", "本期不做"]],
    [["SaaS 助理前台", "ok", "建議回覆、轉人"], ["夜間自動回覆", "part", "範圍待定"]],
    [["知識庫（核定版）", "ok", "唯一來源"], ["FAQ 自動擷取", "part", "要人審"], ["舊範本 7 版", "no", "停用"]],
    [["自建查詢層", "ok", "訂單、物流、帳單"], ["工單系統 API", "ok", "轉單、提醒"], ["會員資料", "part", "需資安審查"]],
    [["對話紀錄", "ok", "保存 1 年"], ["自動月報", "ok", "每月 1 日寄出"]],
  ];
  R.forEach((r, i) => {
    const k = items[i].length, bw = (r.w - 0.12 * (k - 1)) / k;
    items[i].forEach(([t, kind, sub], j) => chipBox(s, r.x + j * (bw + 0.12), r.y, bw, r.h, t, kind, sub));
  });
  card(s, 9.75, 1.6, 3.02, 3.38, { top: C.navy });
  T(s, "驗收重點", 9.9, 1.7, 2.8, 0.28, { fontSize: 12, bold: true, color: C.navy });
  marks(s, 9.9, 2.04, 2.75, 2.9, [["ok", "L1 兩個入口都能開助理"], ["ok", "L2 轉人 3 秒內接通"], ["ok", "L3 每則回覆有出處"], ["ok", "L4 查詢 2 秒內回應"], ["ok", "L5 月報數字與工單一致"], ["part", "會員資料待資安審查"]], { fs: 9.5, gap: 5 });
  verdict(s, 9.75, 5.1, 3.02, 1.22, "採用：方案 C", "前台現成、查詢自建；知識庫只留核定版，舊範本停用。");
  takeaway(s, "怎麼讀：", "同一列從左到右是同一層的元件；橘色虛線的項目要在 12/19 前談定，否則移到第二階段。");
  s.addNotes("這頁用方案 C 把五層攤開。實線框是已經確認的元件，橘色虛線是還要再談的，灰色是這期不做。橘色的三項：夜間自動回覆、FAQ 自動擷取、會員資料，要在 12/19 前談定，不然就移到第二階段。");
});

// ── 7 雷達圖 ──
D.page((n) => {
  const s = head(n, { kicker: "方案 3 · 能力雷達", title: "八個面向打分：{C 沒有明顯短板}，A 輸在資料、B 輸在時程", sub: "1–5 分，越外圈越好；分數是示範用。", on: ["L2", "L3", "L4"] });
  const L = ["上線速度", "查詢內部系統", "資料不出網", "回覆品質", "維運人力", "可替換性", "成本", "報表"];
  radar(s, X, 1.55, 6.4, 4.8, L, [{ name: "A 現成", values: [5, 2, 2, 4, 5, 2, 4, 4], color: C.navy }, { name: "B 自建", values: [1, 5, 5, 3, 2, 4, 2, 3], color: C.purple }, { name: "C 混合", values: [4, 4, 4, 4, 3, 4, 3, 4], color: C.orange }], { fs: 10 });
  const sc = [["A 現成", "28", C.navy, "速度與人力最好；資料與替換性最弱"], ["B 自建", "25", C.purple, "資料與彈性最好；上線最慢"], ["C 混合", "30", C.orange, "八項都在 3 分以上"]];
  sc.forEach(([t, v, col, d], i) => stat(s, 7.2, 1.6 + i * 1.28, 5.57, 1.16, v + " 分", t, d, { color: col, fs: 24 }));
  note(s, 7.2, 5.5, 5.57, 0.8, "評分方式：", "每項 1–5 分，八項加總滿分 40；在 PowerPoint 點兩下圖表就能改分數。", C.blue);
  takeaway(s, "結論：", "沒有一個方案每項都最好；C 的意思是「不選最強的，選沒有短板的」。");
  s.addNotes("八個面向打分，越外圈越好。A 在資料不出網和可替換性很弱，B 在上線速度和人力很弱，C 每一項都在 3 分以上。所以選 C 不是因為它最強，是因為它沒有短板。分數可以在圖表裡直接改。");
});

// ── 8 時序圖 ──
D.sec("架構");
D.page((n) => {
  const s = head(n, { kicker: "架構 1 · 一通對話", kc: C.purple, title: "一通對話的十個步驟：{助理只建議，送出由客服決定}", sub: "實線＝請求　虛線＝回應；以「查訂單物流」為例。", on: ["L1", "L2", "L3", "L4"] });
  seq(s, X, 1.6, 9.2, 4.7, [["顧客", "網頁／LINE", LAYER.L1], ["客服", "前台", C.navy], ["助理", "SaaS", LAYER.L2], ["知識庫", "核定版", LAYER.L3], ["查詢層", "自建", LAYER.L4], ["工單", "既有", C.green]], [
    [0, 1, "提問：我的包裹到哪了"], [1, 2, "開啟助理、帶入對話"], [2, 4, "查訂單＋物流（會員編號）"], [4, 2, "物流狀態、預計到貨", { dash: true }],
    [2, 3, "找對應話術"], [3, 2, "話術＋出處連結", { dash: true }], [2, 1, "建議回覆", { dash: true }], [1, 1, "客服確認、修改"],
    [1, 0, "送出回覆"], [1, 5, "需要時一鍵轉單"]]);
  card(s, 9.95, 1.6, 2.82, 4.7, { top: C.purple });
  T(s, "三個設計決定", 10.1, 1.7, 2.6, 0.28, { fontSize: 12, bold: true, color: C.purple });
  [["⑦ 只建議", "助理不直接回顧客；送出前一定經過客服。"], ["③ 查詢走自建層", "會員編號不送到外部平台。"], ["⑥ 回覆附出處", "客服看得到話術來自哪一條知識。"]].forEach(([t, d], i) => {
    const y = 2.1 + i * 1.38;
    T(s, t, 10.1, y, 2.6, 0.28, { fontSize: 11, bold: true, color: C.navy });
    T(s, d, 10.1, y + 0.32, 2.6, 0.9, { fontSize: 10, color: C.ink });
    if (i < 2) seg(s, 10.1, y + 1.24, 12.6, y + 1.24, C.line, 0.75);
  });
  takeaway(s, "重點：", "第 ⑦、⑧ 步是人工把關；指標裡的「採用率」就是量客服在這兩步接受了多少建議。", { color: C.purple, tint: C.blueTint });
  s.addNotes("以查訂單物流為例，一通對話會走十步。重點在第七、第八步：助理只給建議，送出前一定經過客服確認。另外，查詢走我們自建的查詢層，會員編號不會送到外部平台。");
});

// ── 9 密集代碼表 ──
D.page((n) => {
  const s = head(n, { kicker: "架構 2 · 介面清單", kc: C.purple, title: "12 條介面、3 種模式：{查詢走同步}，轉單與報表走非同步", sub: "編號對應上一頁的時序步驟；藍＝同步（等結果）　橘＝非同步（排隊處理）　灰＝批次。", on: ["L2", "L3", "L4", "L5"] });
  const mode = (m) => ({ text: m, o: { bold: true, color: "FFFFFF", fill: { color: { 同步: C.blue, 非同步: C.orange, 批次: C.grey }[m] }, align: "center" } });
  const rows = [["#", "來源 → 目標", "協定", "模式", "時機", "失敗時"],
    ["①", "網頁視窗 → 前台", "WebSocket", mode("同步"), "每則訊息", "顯示重新連線"],
    ["②", "前台 → 助理", "HTTPS", mode("同步"), "開啟助理", "隱藏建議區"],
    ["③", "助理 → 查詢層", "HTTPS／內網", mode("同步"), "每次查詢", "回「暫時查不到」"],
    ["④", "查詢層 → 訂單系統", "REST", mode("同步"), "每次查詢", "改查快取（5 分鐘）"],
    ["④", "查詢層 → 物流系統", "REST", mode("同步"), "每次查詢", "顯示最後更新時間"],
    ["⑤", "助理 → 知識庫", "搜尋 API", mode("同步"), "每次建議", "不給建議"],
    ["10", "前台 → 工單系統", "REST", mode("非同步"), "一鍵轉單", "排隊重送 3 次"],
    ["10", "工單 → 通知", "Webhook", mode("非同步"), "逾時 30 分", "改發 Email"],
    ["—", "前台 → 紀錄庫", "訊息佇列", mode("非同步"), "每則訊息", "本機暫存後補送"],
    ["—", "知識庫 → 助理索引", "匯出檔", mode("批次"), "每晚 02:00", "沿用前一版"],
    ["—", "紀錄庫 → 月報", "SQL", mode("批次"), "每月 1 日", "寄出失敗通知"],
    ["—", "工單 → 月報", "SQL", mode("批次"), "每月 1 日", "標註資料不完整"]];
  table(s, rows, X, 1.6, CW, [0.5, 3.0, 1.7, 1.2, 1.9, 3.91], { fs: 10, rowH: 0.34, colColor: [C.blue, C.navy] });
  takeaway(s, "原則：", "顧客在等的走同步、要 2 秒內回；其他一律非同步或批次，失敗時有明確的退路。", { color: C.purple, tint: C.blueTint });
  s.addNotes("這張表列出十二條介面，編號對應上一頁的步驟。原則很簡單：顧客在等的走同步，兩秒內要回；轉單、紀錄、報表走非同步或批次。每一條都寫了失敗時怎麼退，一個系統出問題，不會整條線停擺。");
});

// ── 10 三個邊界 ──
D.page((n) => {
  const s = head(n, { kicker: "架構 3 · 三條資料邊界", kc: C.purple, title: "三條資料邊界：{個資不出網}、話術可外送、紀錄只留內部", sub: "每一條邊界都寫清楚可以送什麼、不可以送什麼；上面三張卡會收斂到中間的查詢層。", on: ["L3", "L4"] });
  const B = [["A", "邊界 A｜顧客 → 前台", "對話內容", [["ok", "可送：問題文字、訂單編號"], ["no", "不送：身分證號、卡號（前台遮罩）"]]],
    ["B", "邊界 B｜前台 → 外部助理", "SaaS 平台", [["ok", "可送：去識別後的問題、話術"], ["no", "不送：姓名、電話、地址"]]],
    ["C", "邊界 C｜助理 → 查詢層", "內網", [["ok", "可送：會員編號（內網）"], ["no", "不送：查詢結果原文回外部"]]]];
  const w = (CW - 0.24) / 3;
  B.forEach(([L, t, sub, it], i) => {
    const x = X + i * (w + 0.12);
    card(s, x, 1.6, w, 1.86, { top: C.navy });
    mark(s, x + 0.14, 1.74, L, C.navy);
    T(s, t, x + 0.48, 1.7, w - 0.6, 0.34, { fontSize: 11.5, bold: true, color: C.navy, valign: "middle" });
    box(s, x + 0.14, 2.14, w - 0.28, 0.36, sub, { fill: C.paper, line: C.line, fs: 10, align: "left", margin: 6 });
    marks(s, x + 0.14, 2.6, w - 0.28, 0.8, it, { fs: 10, gap: 4 });
    arrow(s, x + w / 2, 3.48, x + w / 2, 3.78, C.navy, 1.5);
  });
  rect(s, X, 3.82, CW, 0.5, C.purple, C.purple, { lw: 0 });
  T(s, [{ text: "自建查詢層　", options: { bold: true, color: "FFFFFF" } }, { text: "三條邊界都經過這一層：外部只拿到去識別後的結果；所有存取寫入紀錄庫。", options: { color: "FFFFFF" } }], X + 0.2, 3.82, CW - 0.4, 0.5, { fontSize: 11, valign: "middle" });
  const D3 = [["客服代查", "客服在前台按「查詢」", [["", "會員編號只在內網流動"], ["", "助理拿到的是去識別結果"], ["ok", "回應 2 秒內"]]], ["夜間自助", "顧客自己問", [["", "只能查自己的訂單"], ["", "需要個資時轉人"], ["part", "身分驗證方式待定"]]], ["主管稽核", "每週抽查 50 則", [["", "比對紀錄庫與對話"], ["", "確認沒有個資外送"], ["ok", "結果寫入月報"]]]];
  T(s, "三種使用情境各自怎麼守", X, 4.38, 6, 0.24, { fontSize: 10.5, bold: true, color: C.navy, valign: "middle" });
  D3.forEach(([t, sub, d], i) => {
    const x = X + i * (w + 0.12);
    card(s, x, 4.64, w, 1.66, { top: C.purple });
    T(s, t, x + 0.14, 4.74, w - 0.28, 0.3, { fontSize: 12, bold: true, color: C.navy });
    pill(s, x + 0.14, 5.08, sub, { color: C.purple, solid: false });
    marks(s, x + 0.14, 5.38, w - 0.28, 0.86, d, { fs: 10, gap: 2 });
  });
  takeaway(s, "要談定的：", "邊界 B 的遮罩規則要寫進合約；外部平台若要保存對話，只能存去識別後的版本。");
  s.addNotes("資料邊界有三條。邊界 A 在前台就把身分證號和卡號遮掉；邊界 B 送到外部助理，只能送去識別後的內容；邊界 C 在內網。三條都經過查詢層，下面是三種使用情境各自怎麼守。合約一定要寫清楚邊界 B 的遮罩規則。");
});

// ── 11 指標 ──
D.sec("時程");
D.page((n) => {
  const s = head(n, { kicker: "時程 1 · 指標", kc: C.green, title: "四個指標看成效：{平均處理時間降 30%} 是第一階段的門檻", sub: "基準值取 2026 年 9–10 月（示範數字）；試點第 8 週量測，看是否達到目標值。", on: ["L5"] });
  [["6.2 → 4.3 分", "平均處理時間", "門檻：降 30%", C.blue], ["45% → 60%", "首次解決率", "不用轉單就結案", C.blue], ["12 → 5 分", "夜間等候", "22:00–08:00", C.orange], ["—  → 50%", "建議採用率", "客服送出時沿用建議", C.navy]]
    .forEach(([v, l, d, col], i) => stat(s, X + i * ((CW - 0.36) / 4 + 0.12), 1.6, (CW - 0.36) / 4, 1.45, v, l, d, { color: col, fs: 22 }));
  bars(s, X, 3.2, 6.6, 3.1, ["第1週", "第2週", "第3週", "第4週", "第5週", "第6週", "第7週", "第8週"], [6.1, 5.8, 5.4, 5.1, 4.9, 4.6, 4.4, 4.3], { title: "平均處理時間（分鐘，目標值示意）", colors: [C.blue], format: "0.0" });
  table(s, [["指標", "資料來源", "誰看", "頻率"], ["平均處理時間", "工單系統", "組長", "每週"], ["首次解決率", "工單＋對話", "組長", "每週"], ["夜間等候", "排隊紀錄", "值班主管", "每天"], ["建議採用率", "前台紀錄", "專案組", "每週"]], 7.4, 3.25, 5.37, [1.55, 1.42, 1.2, 1.2], { fs: 10, rowH: 0.42, colColor: [C.navy] });
  cap(s, "圖中週數值為目標軌跡示意，不是實測", 7.4, 5.5, 5.37);
  takeaway(s, "門檻：", "第 8 週平均處理時間沒有降到 4.3 分以下，就不擴大到全中心，先回頭調整知識庫。", { color: C.green, tint: C.greenTint });
  s.addNotes("成效看四個指標，第一階段的門檻是平均處理時間降三成，從 6.2 分鐘降到 4.3 分鐘。長條圖是目標軌跡，不是實測。第八週沒到門檻，就先不擴大，回頭調整知識庫。");
});

// ── 12 甘特圖 ──
D.page((n) => {
  const s = head(n, { kicker: "時程 2 · 路線圖", kc: C.green, title: "六個月走完：{先試點一組}，確認指標過門檻再擴大", sub: "藍＝開發　深藍＝導入　橘＝決策點；虛線是今天。", on: "all" });
  gantt(s, X, 1.6, CW, 4.2, ["11月", "12月", "1月", "2月", "3月", "4月"], [
    ["選定方案與合約", [[0, 1.5, "評估", C.navy], [1.5, 2, "決定", C.orange]]],
    ["前台 SaaS 設定", [[1.5, 2.5, "設定與遮罩", C.blue]]],
    ["自建查詢層", [[1, 3.5, "訂單、物流、帳單 API", C.blue]]],
    ["知識庫整理", [[0.5, 2.5, "核定 300 條", C.purple]]],
    ["試點：第二組 12 人", [[2.5, 4.5, "試點 8 週", C.navy]]],
    ["指標檢討", [[4.5, 5, "門檻", C.orange]]],
    ["全中心導入", [[5, 6, "分三批", C.navy]]],
  ], { labelW: 2.3, today: 0.9 });
  pills(s, X, 5.9, [["12/05 選方案", C.orange], ["12/19 核預算", C.orange], ["01/09 試點開始", C.navy], ["03/06 門檻檢討", C.orange]], { fs: 9.5, h: 0.28 });
  takeaway(s, "關鍵路徑：", "查詢層是最長的一條；若 1 月底前訂單與物流 API 沒好，試點只能先用知識庫回覆。", { color: C.green, tint: C.greenTint });
  s.addNotes("時程分三段：先評估和簽約，再做前台設定和查詢層，一月九日開始第二組試點八週，三月檢討門檻，四月才全中心導入。最長的是查詢層，一月底前訂單和物流 API 一定要好。");
});

// ── 13 操作步驟 ──
D.page((n) => {
  const s = howto(n, { k: "時程 3 · 試點前檢查", kc: C.green, title: "試點開始前跑一次檢查：{五項全部通過}才開放給客服", sub: "由專案組在試點前一天執行；任何一項失敗就延後一天。", on: ["L4", "L5"], when: "試點開始前、每次知識庫大改版後。",
    steps: [["帳號", "12 位客服都能用公司帳號登入前台", "check accounts --group 第二組"], ["遮罩", "測試 20 則含個資的訊息，外送內容都已遮罩", "check masking --samples 20"], ["查詢", "訂單、物流、帳單各查 10 筆，2 秒內回應", "check query --p95 2s"], ["知識庫", "核定版 300 條都已索引", "check kb --expect 300"], ["轉單", "一鍵轉單建立工單並收到通知", "check handoff"]] });
  term(s, 8.1, 1.98, 4.67, 2.9, "zsh — 試點前檢查（示意）", ["% check all --group 第二組", "  accounts   12/12   passed", "  masking    20/20   passed", "  query      p95 1.4s passed", "  kb         298/300 FAIL", "    → 2 條缺少出處連結", "  handoff    passed", "", "% check kb --expect 300   # 補上出處後重跑", "  kb         300/300 passed"], { fs: 9.5 });
  T(s, "失敗時看到的代碼", 8.1, 5.0, 4.6, 0.28, { fontSize: 11, bold: true, color: C.navy });
  [["KB_SOURCE_MISSING", "知識缺出處"], ["MASK_LEAK", "個資沒遮"], ["QUERY_SLOW", "查詢太慢"]].forEach(([c, d], i) => {
    deny(s, 8.1 + i * 1.57, 5.32, 1.5, c);
    T(s, d, 8.1 + i * 1.57, 5.6, 1.5, 0.24, { fontSize: 9, color: C.ink, align: "center" });
  });
  cap(s, "畫面示意：指令與代碼為範例", 8.1, 5.9, 4.6);
  takeaway(s, "原則：", "檢查不過就延後，不要「先上線再修」；延一天的成本遠小於客服第一天就不信任助理。", { color: C.green, tint: C.greenTint });
  s.addNotes("試點前一天跑一次檢查，五項全部通過才開放給客服。右邊的示意畫面裡，知識庫有兩條缺出處，補完重跑才通過。寧可晚一天，也不要客服第一天就不信任助理。");
});

// ── 14 結論 ──
D.sec("結論");
D.page((n) => {
  const s = dark(n, "結論：選方案 C，先試點一組", "Recommendation — hybrid option, pilot first");
  [["01", "選方案 C", "前台現成、查詢自建；資料不出網，之後前台可換。"], ["02", "先試點一組（12 人）", "8 週後看平均處理時間是否降 30%。"], ["03", "知識庫先整理", "只留核定版 300 條，每條附出處。"]].forEach(([no, t, d], i) => {
    const x = 1.04 + i * 3.85;
    rect(s, x, 2.5, 3.6, 2.2, C.deep, "34507A");
    T(s, no, x + 0.22, 2.64, 1, 0.5, { fontSize: 24, bold: true, color: C.amber });
    T(s, t, x + 0.22, 3.2, 3.2, 0.42, { fontSize: 16, bold: true, color: "FFFFFF" });
    T(s, d, x + 0.22, 3.68, 3.2, 0.9, { fontSize: 11, color: C.mist });
  });
  [["30／40", "方案 C 評分"], ["8 週", "試點長度"], ["−30%", "處理時間門檻"], ["0 筆", "個資外送容許"]].forEach(([v, l], i) => {
    const x = 1.04 + i * 2.9;
    T(s, v, x, 5.9, 2.6, 0.5, { fontSize: 22, bold: true, color: C.amber });
    T(s, l, x, 6.4, 2.6, 0.3, { fontSize: 10.5, color: C.mist });
  });
  rect(s, 1.04, 5.1, 11.25, 0.6, C.blue, C.blue, { lw: 0 });
  T(s, [{ text: "需要決定　", options: { bold: true, color: "FFFFFF" } }, { text: "12/05 方案　→　12/19 預算　→　01/09 試點開始", options: { color: "FFFFFF" } }], 1.24, 5.1, 11, 0.6, { fontSize: 13, valign: "middle" });
  s.addNotes("結論三點：選方案 C、先試點一組、知識庫先整理好。需要大家決定的有三個日期：十二月五日定方案、十九日核預算、一月九日開始試點。");
});

// ── 15 下一步 ──
D.page((n) => {
  const s = head(n, { kicker: "結論 · 下一步", kc: C.orange, title: "{五件事}在 12/19 前完成，試點才能如期開始", sub: "負責人與完成日為示範內容。", on: [] });
  numbered(s, X, 1.65, CW, [["確認方案 C", "主管會議決議；資料不出網列為必要條件", [["主管會議", C.navy], ["12/05", C.orange]]], ["談定邊界 B 遮罩", "外部平台合約加入遮罩與保存條款", [["法務", C.navy], ["12/12", C.orange]]], ["查詢層規格", "訂單、物流、帳單 API 欄位與回應時間", [["資訊組", C.navy], ["12/12", C.orange]]], ["知識庫盤點", "300 條核定版與出處，舊範本停用", [["客服訓練組", C.navy], ["12/19", C.orange]]], ["試點名單與指標", "第二組（12 人）、四個指標的基準值", [["專案組", C.navy], ["12/19", C.orange]]]], { rowH: 0.8 });
  T(s, "依賴關係", X, 5.8, 1.2, 0.3, { fontSize: 10.5, bold: true, color: C.navy, valign: "middle" });
  miniFlow(s, X + 1.25, 5.8, 5.4, ["01 方案", "02 遮罩", "05 試點"], { h: 0.3, fs: 9 });
  T(s, "03 規格、04 知識庫可同時進行，12/19 前完成即可", X + 6.85, 5.8, 5.3, 0.3, { fontSize: 9.5, color: C.grey, valign: "middle" });
  takeaway(s, "提醒：", "任何一件延誤，試點日就往後順延，不壓縮試點的 8 週。");
  s.addNotes("接下來有五件事，每一件都有負責單位和日期。一、二、五是一條線，前一件沒完成，後一件就動不了；規格和知識庫可以同時進行。任何一件延誤，試點就順延，不壓縮八週。");
});

D.build(process.argv[2] || "版型範例.pptx").then((f) => console.log("wrote", f, D.total, "slides"));
