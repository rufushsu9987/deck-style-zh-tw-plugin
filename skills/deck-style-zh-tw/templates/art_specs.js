// 範例插圖規格。複製到自己的資料夾後照樣能跑（scene 由 render_html.js 傳進來）：
//   node <skill>/scripts/render_html.js art_specs.js <輸出資料夾>
// 每一格改 say（對話，最多兩行、每行 10 字內）、screen（doc / board / chat / chat-ok / code / term-red / term-green / pr-green / pr-red）、p（人物）。
module.exports = ({ scene }) => {
const SK = ["#F2C9A5", "#E8B48C", "#D9A07A", "#F5D3B8"];
const S = (name, o) => [name, scene(o), 960, 580];
return [
  S("pain1", { say: "同一個問題，\n三個人三種答案？", screen: "doc", so: { title: "回覆範本 v7" }, p: { mood: "worry", pose: "head", shirt: "#5D6B80", hairStyle: "side" }, shelf: true }),
  S("pain2", { say: "查一筆訂單\n要切五個系統。", screen: "board", so: {}, p: { mood: "annoyed", pose: "chin", shirt: "#D9772B", hairStyle: "long", hair: "#3B2A20", skin: SK[3] }, papers: true }),
  S("pain3", { say: "晚上十點，\n還有 40 通排隊。", calendar: "28", screen: "term-red", so: { prompt: "% 排隊狀況", rows: ["排隊 40 通", "等候 12 分"] }, p: { mood: "shock", shirt: "#1E6FBA", hairStyle: "bun", hair: "#1E1E24", skin: SK[1] }, night: true }),
  S("pain4", { say: "新人三個月\n才能獨立接線。", screen: "doc", so: { title: "教育訓練手冊", stamp: "第 3 版" }, p: { mood: "think", pose: "chin", shirt: "#16233A", hairStyle: "side", hair: "#5A3A26", skin: SK[2], glasses: true }, shelf: true }),
  S("pain5", { say: "客訴轉給誰了？\n沒人知道。", screen: "chat", so: { app: "工單系統", cmd: "轉單 #1842" }, p: { mood: "worry", pose: "head", shirt: "#2B4C7E", hairStyle: "long", hair: "#2B2522", skin: SK[0] } }),
  S("pain6", { say: "月報又要\n手動拉一整天。", calendar: "30", screen: "code", so: { mark: 3 }, p: { mood: "annoyed", pose: "chin", shirt: "#5D6B80", hairStyle: "bald", hair: "#6B6B6B" }, steam: true }),
  S("after1", { say: "建議回覆直接帶出，\n我確認就送。", screen: "chat-ok", so: { app: "客服助理", cmd: "建議回覆" }, p: { mood: "happy", pose: "thumb", shirt: "#5D6B80", hairStyle: "side" }, shelf: true }),
  S("after2", { say: "訂單、物流、帳單\n一個畫面看完。", screen: "board", so: {}, p: { mood: "proud", pose: "point", shirt: "#D9772B", hairStyle: "long", hair: "#3B2A20", skin: SK[3] } }),
  S("after3", { say: "夜間先由助理接，\n複雜的再轉人。", screen: "chat-ok", so: { app: "客服助理", cmd: "夜間模式" }, p: { mood: "happy", shirt: "#1E6FBA", hairStyle: "bun", hair: "#1E1E24", skin: SK[1] }, night: true }),
  S("after4", { say: "月報早上\n自動寄到信箱。", calendar: "1", screen: "doc", so: { title: "11 月客服月報", stamp: "已寄出" }, p: { mood: "happy", pose: "thumb", shirt: "#5D6B80", hairStyle: "bald", hair: "#6B6B6B" }, steam: true }),
];
};
