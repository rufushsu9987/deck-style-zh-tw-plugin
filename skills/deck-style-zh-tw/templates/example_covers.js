// 封面範例：10 種主視覺，各對應一種簡報內容。圖上的字都取自那份簡報，不是裝飾。
//   node example_covers.js 封面範例.pptx
// 主題與數字都是虛構的。
const path = require("path");
const SKILL = process.env.DECK_STYLE_HOME || path.join(__dirname, "..");
const { makeDeck } = require(path.join(SKILL, "scripts", "lib.js"));
const D = makeDeck({ title: "封面範例", author: "示範單位" });
const meta = [["對象", "示範單位主管會議"], ["版本", "範例（內容皆虛構）"]];
const covers = [
  ["分層架構", { title: "新一代借閱平台\n四層架構說明", sub: "每一層只管一件事，換掉一層不影響其他層", tags: ["入口", "服務", "資料", "維運"], art: { kind: "stack", layers: [["入口", "LuMonitor"], ["服務", "LuWorkflow"], ["資料", "LuDatabase"], ["維運", "LuShieldCheck"]] } }],
  ["年度時程", { title: "圖書館數位化\n一年五站走完", sub: "從盤點館藏到全館上線", tags: ["時程", "分工", "預算"], art: { kind: "road", stops: ["盤點館藏", "手機借書證", "架位導引", "自動續借", "全館上線"] } }],
  ["系統整合", { title: "書目中心整合計畫\n六個系統，一份資料", sub: "書目只在一個地方改，其他系統直接讀", tags: ["現況", "介面", "切換"], art: { kind: "hub", center: "書目中心", icon: "LuDatabase", nodes: [["手機 App", "LuMonitor"], ["櫃台", "LuScanSearch"], ["架位", "LuMap"], ["採購", "LuPackage"], ["讀者帳號", "LuUsers"], ["報表", "LuGauge"]] } }],
  ["策略目標", { title: "數位服務三年策略\n從能查走到能推薦", sub: "四個等級，今年攻上第三級", tags: ["目標", "條件", "資源"], art: { kind: "peak", levels: ["能查", "能借", "能帶路", "能推薦"] } }],
  ["持續改善", { title: "讀者回報處理\n每月走完一圈", sub: "一次只改三件，改完一定回頭問", tags: ["流程", "分工", "案例"], art: { kind: "cycle", steps: [["收回報", "LuMessageSquare"], ["挑三件", "LuListChecks"], ["動手改", "LuWrench"], ["回頭問", "LuUsers"]], center: "每月\n一圈" } }],
  ["轉型導入", { title: "實體卡換手機借書證\n導入計畫", sub: "四件事做完，讀者才能順利過橋", tags: ["現況", "做法", "配套"], art: { kind: "bridge", from: "實體卡", to: "手機借書", works: ["合併帳號", "手機條碼", "種子館員", "保留卡片"] } }],
  ["問題揭露", { title: "一支 App 背後\n看不見的準備工作", sub: "時程與預算要照水面下的工作估", tags: ["成本", "風險", "人力"], art: { kind: "iceberg", top: "借書 App", under: ["書目清理", "架位校正", "帳號合併", "館員訓練"] } }],
  ["成效回顧", { title: "手機借閱半年回顧\n每月借閱量持續上升", sub: "七月上線以來的借閱次數", tags: ["數據", "原因", "下一步"], art: { kind: "trend", points: [["7 月", 320], ["8 月", 410], ["9 月", 560], ["10 月", 640], ["11 月", 790], ["12 月", 930]], unit: " 次" } }],
  ["單一結論", { title: "讀者換了入口\n服務要跟上", sub: "六成二的借閱從手機開始", tags: ["行為", "影響", "建議"], art: { kind: "number", big: "62%", unit: "從手機借閱", pct: 0.62, icon: "LuBookOpen" } }],
  ["資料匯整", { title: "四個分館的資料\n併成一份報表", sub: "格式統一，每晚自動更新", tags: ["來源", "規則", "時程"], art: { kind: "merge", from: [["總館", "LuDatabase"], ["東區分館", "LuBookOpen"], ["西區分館", "LuMap"], ["兒童分館", "LuPuzzle"]], to: "一份\n報表" } }],
];
covers.forEach(([kind, o]) => D.page((n) => {
  const s = D.cover(n, Object.assign({ org: `示範單位　·　${kind}`, meta }, o));
  s.addNotes(`這份簡報的主題是${o.title.replace("\n", "，")}。${o.sub}。`);
}));
D.build(process.argv[2] || "封面範例.pptx").then((f) => console.log("wrote", f, D.total, "slides"));
