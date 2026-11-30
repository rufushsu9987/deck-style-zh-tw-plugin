// 扁平風情境插畫（SVG，viewBox 480 x 320）：人物坐在桌前、對話框、螢幕內容。
// 用法：在 specs.js 裡 scene({ say, screen, so, p, ... })，再用 render_html.js 轉成 PNG。
//   say      對話框文字（\n 換行，最多兩行、每行 10 字內）
//   screen   螢幕：chat | chat-ok | term-red | term-green | pr-green | pr-red | doc | code | board
//   so       螢幕選項：chat {app, cmd}；term {prompt, rows:[…]}；pr {prTitle, checks, bad, mergeText}；doc {title, stamp}；code {mark}
//   p        人物：{ mood: happy|worry|think|shock|annoyed|proud|neutral, pose: thumb|head|chin|point, shirt, hair, hairStyle: side|long|bun|bald, skin, glasses }
//   p2       第二個人物（選用）；calendar "28"；night true；shelf、papers、steam、mugC 等背景小物
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const SKIN = ["#F2C9A5", "#E8B48C", "#D9A07A", "#F5D3B8"];
const HAIR = ["#2B2522", "#3B2A20", "#1E1E24", "#5A3A26", "#6B6B6B"];

function screen(kind, x, y, w, h, o = {}) {
  let s = "";
  const line = (lx, ly, lw, c, hh = 4) => `<rect x="${lx}" y="${ly}" width="${lw}" height="${hh}" rx="2" fill="${c}"/>`;
  if (kind === "chat" || kind === "chat-ok") {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1F2430"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="12" fill="#2B3242"/>`;
    s += `<text x="${x + 6}" y="${y + 9}" font-size="7" fill="#AEB8CC" font-family="Inter,Arial">${esc(o.app || "CHAT")}</text>`;
    s += `<rect x="${x + w - 92}" y="${y + 18}" width="84" height="18" rx="5" fill="#2F6FD6"/>`;
    s += `<text x="${x + w - 86}" y="${y + 30}" font-size="7.5" fill="#fff" font-family="Consolas,monospace">${esc(o.cmd || "送出")}</text>`;
    s += `<rect x="${x + 8}" y="${y + 42}" width="${w - 40}" height="${h - 52}" rx="5" fill="#2B3242"/>`;
    for (let i = 0; i < 4; i++) s += line(x + 15, y + 50 + i * 9, (w - 60) * [0.9, 0.7, 0.8, 0.5][i], "#56607A");
    if (kind === "chat-ok") s += `<text x="${x + 15}" y="${y + h - 16}" font-size="9" fill="#8FC1F0" font-family="Inter,Arial" font-weight="700">✓ 完成</text>`;
  } else if (kind === "term-red" || kind === "term-green") {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#151922"/>`;
    s += `<circle cx="${x + 8}" cy="${y + 7}" r="2.5" fill="#FF5F57"/><circle cx="${x + 16}" cy="${y + 7}" r="2.5" fill="#FEBC2E"/><circle cx="${x + 24}" cy="${y + 7}" r="2.5" fill="#28C840"/>`;
    s += `<text x="${x + 7}" y="${y + 26}" font-size="7" fill="#C9D1E0" font-family="Consolas,monospace">${esc(o.prompt || "% status")}</text>`;
    const red = kind === "term-red";
    const rows = o.rows || (red ? ["ERROR TEST_RESULT_STALE", "ERROR FR_TASKS_MISSING"] : ["passed", "exit 0"]);
    rows.forEach((r, i) => (s += `<text x="${x + 7}" y="${y + 44 + i * 16}" font-size="11.5" fill="${red ? "#F5A05A" : "#8FC1F0"}" font-family="Consolas,monospace" font-weight="700">${esc(r)}</text>`));
    s += line(x + 7, y + h - 16, 40, "#3A4255");
  } else if (kind === "pr-green" || kind === "pr-red") {
    const red = kind === "pr-red";
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFFFFF"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="12" fill="#24292F"/>`;
    s += `<text x="${x + 6}" y="${y + 9}" font-size="7" fill="#fff" font-family="Inter,Arial">${esc(o.prTitle || "Pull request #42")}</text>`;
    const g = o.checks || ["G1", "G2", "G3", "G4", "G5", "G6"];
    if (!g.length) s += `<text x="${x + 10}" y="${y + 30}" font-size="8.5" fill="#59636E" font-family="'Noto Sans TC',Arial">沒有設必要檢查</text><text x="${x + 10}" y="${y + 44}" font-size="7.5" fill="#8C959F" font-family="Inter,Arial">0 required checks</text>`;
    g.forEach((c, i) => {
      const bad = red && (o.bad || [3]).includes(i);
      const cx = x + 10 + (i % 3) * ((w - 16) / 3), cy = y + 22 + Math.floor(i / 3) * 16;
      s += `<circle cx="${cx}" cy="${cy}" r="5" fill="${bad ? "#D9772B" : "#1E6FBA"}"/>`;
      s += `<text x="${cx - 2.6}" y="${cy + 2.6}" font-size="7" fill="#fff" font-family="Arial" font-weight="700">${bad ? "×" : "✓"}</text>`;
      s += `<text x="${cx + 8}" y="${cy + 3}" font-size="7" fill="#24292F" font-family="Inter,Arial">${c}</text>`;
    });
    s += `<rect x="${x + 8}" y="${y + h - 22}" width="${w - 16}" height="15" rx="3" fill="${o.merge === "free" ? "#1E6FBA" : red ? "#EAEEF2" : "#1E6FBA"}"/>`;
    s += `<text x="${x + w / 2}" y="${y + h - 11.5}" font-size="7.5" text-anchor="middle" fill="${red && o.merge !== "free" ? "#8C959F" : "#fff"}" font-family="Inter,Arial" font-weight="700">${esc(o.mergeText || (red ? "Merge blocked" : "Merge pull request"))}</text>`;
  } else if (kind === "doc") {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FBFAF7"/>`;
    s += `<text x="${x + 10}" y="${y + 16}" font-size="8.5" fill="#16233A" font-family="Inter,Arial" font-weight="700">${esc(o.title || "需求文件")}</text>`;
    for (let i = 0; i < 6; i++) s += line(x + 10, y + 24 + i * 9, (w - 30) * [0.95, 0.8, 0.9, 0.6, 0.85, 0.5][i], "#C9D2DE", 3.5);
    if (o.stamp) s += `<g transform="rotate(-12 ${x + w - 34} ${y + h - 22})"><rect x="${x + w - 62}" y="${y + h - 32}" width="56" height="20" rx="3" fill="none" stroke="#D9772B" stroke-width="2"/><text x="${x + w - 34}" y="${y + h - 18}" text-anchor="middle" font-size="9" fill="#D9772B" font-family="Inter,Arial" font-weight="800">${esc(o.stamp)}</text></g>`;
  } else if (kind === "code") {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1F2430"/>`;
    const cs = ["#C792EA", "#82AAFF", "#C3E88D", "#F78C6C", "#89DDFF"];
    for (let i = 0; i < 8; i++) s += line(x + 8 + (i % 3) * 8, y + 8 + i * 9, 30 + ((i * 37) % 80), cs[i % 5], 3.5);
    if (o.mark) s += `<rect x="${x + 4}" y="${y + 8 + o.mark * 9 - 3}" width="${w - 8}" height="10" fill="none" stroke="#F5A05A" stroke-width="1.5" rx="2"/>`;
  } else if (kind === "board") {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#F3F5F9"/>`;
    const cols = o.cols || ["#8A97AA", "#D9772B", "#5B8EC9", "#1E6FBA", "#2B4C7E"];
    cols.forEach((c, i) => { s += `<rect x="${x + 8}" y="${y + 8 + i * ((h - 12) / cols.length)}" width="${w - 16}" height="${(h - 12) / cols.length - 4}" rx="3" fill="${c}" opacity="${o.dim && o.dim.includes(i) ? 0.25 : 1}"/>`; });
  }
  return s;
}

function person(cx, baseY, o) {
  const skin = o.skin || SKIN[0], hair = o.hair || HAIR[0], shirt = o.shirt || "#1E6FBA";
  let s = "";
  // chair back
  s += `<rect x="${cx - 40}" y="${baseY - 92}" width="80" height="96" rx="14" fill="#3A4558"/>`;
  // torso
  s += `<path d="M${cx - 38} ${baseY} L${cx - 34} ${baseY - 52} Q${cx} ${baseY - 70} ${cx + 34} ${baseY - 52} L${cx + 38} ${baseY} Z" fill="${shirt}"/>`;
  if (o.collar !== false) s += `<path d="M${cx - 10} ${baseY - 62} L${cx} ${baseY - 50} L${cx + 10} ${baseY - 62}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round" opacity="0.85"/>`;
  if (o.lanyard) s += `<path d="M${cx - 9} ${baseY - 60} L${cx - 3} ${baseY - 30} M${cx + 9} ${baseY - 60} L${cx + 3} ${baseY - 30}" stroke="#D9772B" stroke-width="2"/><rect x="${cx - 8}" y="${baseY - 31}" width="16" height="11" rx="1.5" fill="#fff"/>`;
  // neck
  s += `<rect x="${cx - 8}" y="${baseY - 72}" width="16" height="14" fill="${skin}"/>`;
  const hy = baseY - 96; // head center
  // long hair back
  if (o.hairStyle === "long") s += `<path d="M${cx - 27} ${hy - 6} Q${cx - 32} ${hy + 30} ${cx - 22} ${hy + 40} L${cx + 22} ${hy + 40} Q${cx + 32} ${hy + 30} ${cx + 27} ${hy - 6} Z" fill="${hair}"/>`;
  // head
  s += `<ellipse cx="${cx}" cy="${hy}" rx="24" ry="27" fill="${skin}"/>`;
  s += `<ellipse cx="${cx - 24}" cy="${hy + 3}" rx="4" ry="6" fill="${skin}"/><ellipse cx="${cx + 24}" cy="${hy + 3}" rx="4" ry="6" fill="${skin}"/>`;
  // hair top
  if (o.hairStyle === "bun") s += `<circle cx="${cx}" cy="${hy - 30}" r="10" fill="${hair}"/>`;
  if (o.hairStyle === "bald") s += `<path d="M${cx - 24} ${hy - 2} Q${cx - 25} ${hy - 14} ${cx - 18} ${hy - 12} M${cx + 24} ${hy - 2} Q${cx + 25} ${hy - 14} ${cx + 18} ${hy - 12}" stroke="${hair}" stroke-width="5" fill="none"/>`;
  else s += `<path d="M${cx - 25} ${hy - 2} Q${cx - 27} ${hy - 30} ${cx} ${hy - 30} Q${cx + 27} ${hy - 30} ${cx + 25} ${hy - 2} Q${cx + 16} ${hy - 18} ${cx + (o.hairStyle === "side" ? -4 : 2)} ${hy - 16} Q${cx - 14} ${hy - 18} ${cx - 25} ${hy - 2} Z" fill="${hair}"/>`;
  // face
  const m = o.mood || "neutral";
  const ey = hy + 2;
  if (m === "happy" || m === "proud") {
    s += `<path d="M${cx - 13} ${ey} q4 -5 8 0 M${cx + 5} ${ey} q4 -5 8 0" stroke="#2B2522" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  } else {
    s += `<ellipse cx="${cx - 9}" cy="${ey}" rx="2.6" ry="${m === "shock" ? 3.6 : 3}" fill="#2B2522"/><ellipse cx="${cx + 9}" cy="${ey}" rx="2.6" ry="${m === "shock" ? 3.6 : 3}" fill="#2B2522"/>`;
  }
  // brows
  const bw = { neutral: [0, 0], happy: [-2, -2], proud: [-2, -2], worry: [3, -3], shock: [-4, -4], annoyed: [-3, 3], think: [-3, 0] }[m] || [0, 0];
  s += `<path d="M${cx - 15} ${ey - 9 + bw[0]} L${cx - 4} ${ey - 9 + bw[1]}" stroke="#2B2522" stroke-width="2" stroke-linecap="round"/>`;
  s += `<path d="M${cx + 4} ${ey - 9 + bw[1]} L${cx + 15} ${ey - 9 + bw[0]}" stroke="#2B2522" stroke-width="2" stroke-linecap="round"/>`;
  if (o.glasses) s += `<g fill="none" stroke="#2B2522" stroke-width="1.6"><rect x="${cx - 16}" y="${ey - 6}" width="13" height="11" rx="3"/><rect x="${cx + 3}" y="${ey - 6}" width="13" height="11" rx="3"/><path d="M${cx - 3} ${ey - 1} L${cx + 3} ${ey - 1}"/></g>`;
  const my = hy + 14;
  const mouth = {
    neutral: `<path d="M${cx - 5} ${my} L${cx + 5} ${my}" stroke="#7A3B2E" stroke-width="2" stroke-linecap="round"/>`,
    happy: `<path d="M${cx - 8} ${my - 2} Q${cx} ${my + 8} ${cx + 8} ${my - 2} Z" fill="#7A3B2E"/>`,
    proud: `<path d="M${cx - 7} ${my - 1} Q${cx} ${my + 5} ${cx + 7} ${my - 1}" stroke="#7A3B2E" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    worry: `<path d="M${cx - 6} ${my + 2} Q${cx} ${my - 3} ${cx + 6} ${my + 2}" stroke="#7A3B2E" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    shock: `<ellipse cx="${cx}" cy="${my + 1}" rx="4" ry="5" fill="#7A3B2E"/>`,
    annoyed: `<path d="M${cx - 6} ${my} L${cx + 6} ${my - 2}" stroke="#7A3B2E" stroke-width="2" stroke-linecap="round"/>`,
    think: `<path d="M${cx - 2} ${my} L${cx + 6} ${my - 1}" stroke="#7A3B2E" stroke-width="2" stroke-linecap="round"/>`,
  }[m];
  s += mouth;
  if (m === "happy" || m === "proud") s += `<ellipse cx="${cx - 15}" cy="${hy + 10}" rx="4" ry="2.5" fill="#F09A8A" opacity="0.55"/><ellipse cx="${cx + 15}" cy="${hy + 10}" rx="4" ry="2.5" fill="#F09A8A" opacity="0.55"/>`;
  if (m === "worry" || m === "shock") s += `<path d="M${cx + 27} ${hy - 16} q4 7 0 10 q-4 -3 0 -10 Z" fill="#7CC4F2"/>`;
  // arms
  if (o.pose === "thumb") {
    s += `<path d="M${cx + 30} ${baseY - 44} Q${cx + 52} ${baseY - 50} ${cx + 52} ${baseY - 76}" stroke="${shirt}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="${cx + 52}" cy="${baseY - 82}" r="8" fill="${skin}"/><rect x="${cx + 49}" y="${baseY - 98}" width="6" height="12" rx="3" fill="${skin}"/>`;
  } else if (o.pose === "head") {
    s += `<path d="M${cx - 30} ${baseY - 44} Q${cx - 50} ${baseY - 70} ${cx - 30} ${hy - 14}" stroke="${shirt}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="${cx - 26}" cy="${hy - 16}" r="7.5" fill="${skin}"/>`;
  } else if (o.pose === "chin") {
    s += `<path d="M${cx + 28} ${baseY - 30} Q${cx + 30} ${baseY - 46} ${cx + 10} ${hy + 30}" stroke="${shirt}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="${cx + 8}" cy="${hy + 27}" r="7" fill="${skin}"/>`;
  } else if (o.pose === "point") {
    s += `<path d="M${cx - 30} ${baseY - 44} Q${cx - 60} ${baseY - 50} ${cx - 76} ${baseY - 62}" stroke="${shirt}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="${cx - 80}" cy="${baseY - 64}" r="7" fill="${skin}"/><rect x="${cx - 98}" y="${baseY - 67}" width="16" height="5" rx="2.5" fill="${skin}"/>`;
  }
  return s;
}

function bubble(x, y, w, h, tx, ty, text, o = {}) {
  const lines = String(text).split("\n");
  const fs = o.fs || 15;
  let s = `<path d="M${x + 10} ${y} H${x + w - 10} Q${x + w} ${y} ${x + w} ${y + 10} V${y + h - 10} Q${x + w} ${y + h} ${x + w - 10} ${y + h} H${Math.min(tx + 14, x + w - 16)} L${tx} ${ty} L${Math.max(tx - 2, x + 16)} ${y + h} H${x + 10} Q${x} ${y + h} ${x} ${y + h - 10} V${y + 10} Q${x} ${y} ${x + 10} ${y} Z" fill="#FFFFFF" stroke="#16233A" stroke-width="2.2" stroke-linejoin="round"/>`;
  const lh = fs * 1.3, y0 = y + h / 2 - ((lines.length - 1) * lh) / 2 + fs * 0.35;
  lines.forEach((l, i) => (s += `<text x="${x + w / 2}" y="${y0 + i * lh}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${o.color || "#16233A"}" font-family="'Noto Sans TC','Microsoft JhengHei',sans-serif">${esc(l)}</text>`));
  return s;
}

const SCREENS = ["chat", "chat-ok", "term-red", "term-green", "pr-green", "pr-red", "doc", "code", "board"];
function scene(o) {
  // 先檢查規格，錯了直接說哪裡錯，不要畫出空白螢幕或爆框的對話
  if (o.screen && !SCREENS.includes(o.screen)) throw new Error(`scene：screen「${o.screen}」不存在，可用 ${SCREENS.join(" / ")}`);
  const sayLines = String(o.say || "").split("\n");
  if (sayLines.length > 2 || sayLines.some((l) => [...l].length > 10)) throw new Error(`scene：對話框最多兩行、每行 10 字內：「${o.say}」`);
  const W = 480, H = o.H || 290;
  const wall = o.wall || "#E9EEF5";
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">`;
  s += `<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="0"/></clipPath><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.night ? "#24304A" : "#BFD9F2"}"/><stop offset="1" stop-color="${o.night ? "#46557A" : "#E8F1FA"}"/></linearGradient></defs><g clip-path="url(#c)">`;
  s += `<rect width="${W}" height="${H}" fill="${wall}"/>`;
  // window
  const wx = o.windowX ?? 330;
  if (o.window !== false) {
    s += `<rect x="${wx}" y="70" width="130" height="110" fill="url(#sky)" stroke="#C3CEDC" stroke-width="6"/>`;
    for (let i = 0; i < 6; i++) { const bh = 20 + ((i * 29) % 50); s += `<rect x="${wx + 6 + i * 21}" y="${180 - bh}" width="16" height="${bh}" fill="${o.night ? "#1A2238" : "#A9BDD3"}"/>`; if (o.night) s += `<rect x="${wx + 10 + i * 21}" y="${186 - bh}" width="3" height="3" fill="#FFD66B"/>`; }
    s += `<path d="M${wx + 65} 70 V180 M${wx} 125 H${wx + 130}" stroke="#C3CEDC" stroke-width="4"/>`;
  }
  // wall items
  if (o.calendar) s += `<rect x="${o.calX ?? 400}" y="16" width="54" height="56" rx="4" fill="#fff" stroke="#C9D2DE" stroke-width="1.5"/><rect x="${o.calX ?? 400}" y="16" width="54" height="15" rx="4" fill="${o.accent || "#1E6FBA"}"/><text x="${(o.calX ?? 400) + 27}" y="27.5" font-size="9.5" text-anchor="middle" fill="#fff" font-weight="700" font-family="'Noto Sans TC',sans-serif">NOV</text><text x="${(o.calX ?? 400) + 27}" y="59" font-size="20" text-anchor="middle" fill="#16233A" font-weight="800" font-family="'Noto Sans TC',sans-serif">${esc(o.calendar)}</text>`;
  if (o.clock) s += `<circle cx="${o.clockX ?? 280}" cy="62" r="20" fill="#fff" stroke="#16233A" stroke-width="2.5"/><path d="M${o.clockX ?? 280} 62 V48 M${o.clockX ?? 280} 62 L${(o.clockX ?? 280) + 10} 66" stroke="#16233A" stroke-width="2.5" stroke-linecap="round"/>`;
  if (o.shelf) { s += `<rect x="20" y="96" width="120" height="6" fill="#B08A68"/>`; ["#1E6FBA", "#9FB4CE", "#D9772B", "#C9D2DE", "#16233A"].forEach((c, i) => (s += `<rect x="${28 + i * 15}" y="${66 + (i % 2) * 6}" width="11" height="${30 - (i % 2) * 6}" fill="${c}"/>`)); s += `<path d="M110 96 q0 -24 10 -26 q10 2 8 26 Z" fill="#9FB4CE"/>`; }
  if (o.sticky) o.sticky.forEach(([sx, sy, c, t]) => (s += `<g transform="rotate(${((sx * 7) % 9) - 4} ${sx + 18} ${sy + 18})"><rect x="${sx}" y="${sy}" width="38" height="34" fill="${c}"/><text x="${sx + 19}" y="${sy + 21}" font-size="9" text-anchor="middle" fill="#16233A" font-weight="700" font-family="'Noto Sans TC',sans-serif">${esc(t)}</text></g>`));
  // person (behind desk)
  const px = o.personX ?? 300;
  if (o.p2) s += person(o.p2X ?? 400, 262, o.p2);
  s += person(px, 262, o.p || {});
  // desk
  s += `<rect x="0" y="246" width="${W}" height="16" fill="#C9A27E"/><rect x="0" y="262" width="${W}" height="${H - 262}" fill="#A9825F"/>`;
  // monitor
  const mx = o.monX ?? 40, my = 120, mw = o.monW ?? 190, mh = 118;
  s += `<rect x="${mx + mw / 2 - 10}" y="${my + mh}" width="20" height="16" fill="#3A4558"/><rect x="${mx + mw / 2 - 34}" y="${my + mh + 12}" width="68" height="7" rx="3" fill="#3A4558"/>`;
  s += `<rect x="${mx - 6}" y="${my - 6}" width="${mw + 12}" height="${mh + 12}" rx="7" fill="#2A3140"/>`;
  s += screen(o.screen || "chat", mx, my, mw, mh, o.so || {});
  if (o.monSticky) s += `<rect x="${mx + mw - 6}" y="${my - 10}" width="26" height="24" fill="#FFD66B" transform="rotate(8 ${mx + mw + 6} ${my})"/>`;
  // props
  if (o.mug !== false) s += `<rect x="${o.mugX ?? 420}" y="222" width="24" height="28" rx="4" fill="${o.mugC || "#D9772B"}"/><path d="M${(o.mugX ?? 420) + 24} 228 q10 0 10 9 q0 9 -10 9" stroke="${o.mugC || "#D9772B"}" stroke-width="4" fill="none"/>${o.steam ? `<path d="M${(o.mugX ?? 420) + 8} 214 q-4 -6 0 -12 M${(o.mugX ?? 420) + 16} 214 q-4 -6 0 -12" stroke="#9AA6B8" stroke-width="2" fill="none"/>` : ""}`;
  if (o.papers) s += `<rect x="236" y="236" width="50" height="12" fill="#fff" stroke="#C9D2DE"/><rect x="240" y="230" width="50" height="8" fill="#F6F8FB" stroke="#C9D2DE"/>`;
  s += `<rect x="${mx + mw / 2 - 50}" y="249" width="100" height="9" rx="3" fill="#E4E9F0"/>`;
  // badge (layer chip) top-left
  if (o.tag) s += `<rect x="14" y="14" width="${o.tag.length * 9 + 22}" height="24" rx="4" fill="${o.tagC || "#16233A"}"/><text x="25" y="30.5" font-size="13" fill="#fff" font-weight="800" font-family="'Noto Sans TC',sans-serif">${esc(o.tag)}</text>`;
  // speech bubble
  if (o.say) { const b = o.bubble || {}; s += bubble(b.x ?? 70, b.y ?? 8, b.w ?? 318, b.h ?? 86, b.tx ?? px - 20, b.ty ?? 134, o.say, { fs: b.fs || 25 }); }
  // overlay result tag
  if (o.overlay) s += `<rect x="${W - 150}" y="${H - 44}" width="136" height="30" rx="5" fill="${o.overlayC || "#D9772B"}"/><text x="${W - 82}" y="${H - 24}" text-anchor="middle" font-size="13" fill="#fff" font-weight="800" font-family="Consolas,'Noto Sans TC',monospace">${esc(o.overlay)}</text>`;
  s += `</g></svg>`;
  return s;
}

module.exports = { scene, screen };
