# deck-style-zh-tw

繁體中文簡報版型 plugin。把一套定稿的簡報風格（白底內容頁、深藍封面，深藍／藍／橘三色＋灰階）
做成可以重複使用的程式，讓 AI 每次產生的簡報外觀一致。

## 內容

```
.claude-plugin/          plugin 與 marketplace 設定
commands/deck.md         /deck 指令
skills/deck-style-zh-tw/
  SKILL.md               工作流程與核心規則
  scripts/lib.js         版型函式庫（pptxgenjs）
  scripts/figures.js     12 種構圖元件與自由畫筆（路、拱、冰山、登山、漏斗…）
  scripts/make_icons.js  產生其他 lucide 圖示
  scripts/covers.js      10 種封面主視覺，跟著簡報內容選
  scripts/render_cover.py  3D 算圖封面背景：玻璃、發光體、光束（選用，需要 Blender 或 bpy）
  scripts/cover_stack.js 把等角堆疊輸出成 PNG
  scripts/render_html.js HTML 轉 PNG（畫面示意、插圖用，需要 Playwright）
  scripts/need.js        缺套件時印出安裝指令
  scripts/scene.js       漫畫插圖產生器（人物＋螢幕＋對話框）
  templates/example_deck.js  15 頁範例，每頁都排滿（方案卡、泳道、時序圖、雷達、甘特、漫畫…）
  templates/example_figures.js  12 頁構圖範例
  templates/example_covers.js  10 種封面範例
  templates/example_covers3d.js  3D 封面範例
  templates/art/         範例插圖；art_specs.js 是插圖規格
  references/            風格指南、構圖目錄、頁型目錄（10 個程式片段）、交付前檢查清單
  assets/icons/          46 個圖示 × 11 種版型色
tests/build_all.js       冒煙測試：產生範例與所有頁型
```

## 安裝

在 Claude Code：

```
/plugin marketplace add rufushsu9987/deck-style-zh-tw-plugin
/plugin install deck-style-zh-tw@deck-style-zh-tw
```

第一次使用前，在 `skills/deck-style-zh-tw/scripts/` 執行 `npm install --omit=optional`；要做圖示、封面圖或插圖再執行 `npm install`（插圖另外要 `npx playwright install chromium`）。缺套件時程式會直接告訴你要裝什麼。

## 使用

- 直接說「用我的簡報版型做一份 ○○ 的介紹簡報」，或
- `/deck 主題或來源檔案 對象 頁數`

## 測試

```
cd skills/deck-style-zh-tw/scripts
npm install --omit=optional
cd ../../..
node tests/build_all.js test-out
```

會產生 `test-out/example.pptx`（15 頁，版面檢查零警告）、`test-out/figures.pptx`（12 頁構圖）、`test-out/covers.pptx`（10 種封面）、`test-out/covers3d.pptx`（3D 封面）、`test-out/patterns.pptx`（10 頁），並測試範例複製到別的資料夾後能不能跑；有裝 Playwright 時也會跑一次插圖流程。

## 搭配

交付前建議用 [humanizer-zh-tw](https://github.com/rufushsu9987/humanizer-zh-tw-plugin) 潤飾文字。
