// 載入套件；沒裝時印出安裝方法再結束，不丟出看不懂的 MODULE_NOT_FOUND
module.exports = function need(name, why) {
  try {
    return require(name);
  } catch (e) {
    if (e && e.code === "MODULE_NOT_FOUND" && String(e.message).includes(`'${name}'`)) {
      const extra = name === "playwright" ? "，第一次還要執行 npx playwright install chromium" : "";
      console.error(`缺少套件 ${name}（${why}）。請在 ${__dirname} 執行：npm install ${name}${extra}`);
      process.exit(2);
    }
    throw e;
  }
};
