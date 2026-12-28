// 3D 封面範例：內建背景 6 種，標題與標籤都是可以編輯的文字，不需要 Blender。
//   node example_covers3d.js 3D封面範例.pptx
// 主題是虛構的。要換數量或畫玻璃柱（bars），用 scripts/render_cover.py 自己算一張。
const path = require("path");
const SKILL = process.env.DECK_STYLE_HOME || path.join(__dirname, "..");
const { makeDeck } = require(path.join(SKILL, "scripts", "lib.js"));
const D = makeDeck({ title: "3D 封面範例", author: "示範單位" });
const covers = [
  { render: "gates", labels: ["需求", "任務", "程式", "測試", "核准"], title: "交付檢查\n與簽核流程比較", sub: "一個看{內容對不對得上}，一個看{流程有沒有照走}" },
  { render: "stack", labels: ["入口", "服務", "資料", "維運"], title: "新一代借閱平台\n四層架構說明", sub: "每一層只管一件事，{換掉一層不影響其他層}" },
  { render: "core", labels: ["手機 App", "櫃台", "架位", "採購", "讀者帳號", "報表", "書目中心"], title: "書目中心整合計畫\n六個系統，一份資料", sub: "書目只在{一個地方}改，其他系統直接讀" },
  { render: "steps", labels: ["能查", "能借", "能帶路", "能推薦"], title: "數位服務三年策略\n從能查走到能推薦", sub: "四個等級，今年攻上第三級" },
  { render: "ring", labels: ["收回報", "挑三件", "動手改", "回頭問", "每月一圈"], title: "讀者回報處理\n每月走完一圈", sub: "一次只改三件，改完{一定回頭問}" },
  { render: "prism", labels: ["總館", "東區分館", "西區分館", "兒童分館", "一份報表"], title: "四個分館的資料\n併成一份報表", sub: "格式統一，{每晚自動更新}" },
];
covers.forEach((o) => D.page((n) => {
  const s = D.cover(n, Object.assign({ org: "示範單位", meta: ["示範單位主管會議", "內容皆虛構"] }, o));
  s.addNotes(`這份簡報的主題是${o.title.replace("\n", "，")}。${o.sub.replace(/[{}]/g, "")}。`);
}));
D.build(process.argv[2] || "3D封面範例.pptx").then((f) => console.log("wrote", f, D.total, "slides"));
