// 封面主視覺：圖跟著簡報內容走。cover(n, { …, art: { kind, … } }) 使用，圖上的字都來自這份簡報。
//
// 右側型（左文右圖）：stack 分層、hub 樞紐、cycle 循環、number 關鍵數字
// 橫幅型（上文下圖）：road 旅程、peak 登頂、bridge 轉換、trend 成長、merge 匯流、iceberg 冰山
// 共同語言：滿版夜景（星點、月亮、山脊或水面）、發光的主角、偏左上的亮面。新增構圖時沿用下面的場景零件。
// 每種要給的資料見各函式上方；全部是 PowerPoint 原生圖形，畫在深藍底上。
module.exports = function covers(D, base, fig) {
  const { C, W, H } = D, { T, seg, icon, strW } = base;
  const { shape, poly, disc, spline, ribbon, curve, ringSeg, pin, flag } = fig;
  const WHITE = "FFFFFF", FAR = "1D2D49", MID = "24395C", LINE = "34507A";
  const lerp = (a, b, t) => a + (b - a) * t, rad = (d) => (d * Math.PI) / 180;
  const list = (kind, key, v, min, max) => {
    if (!Array.isArray(v) || v.length < min || v.length > max) throw new Error(`封面 ${kind} 的 ${key} 需要 ${min}–${max} 項，實際 ${Array.isArray(v) ? v.length : typeof v}`);
    return v.map(String);
  };
  // 圖上的短標籤：放不下就縮到 9.5pt，再放不下由版面檢查警告
  const tag = (s, t, x, y, w, o = {}) => {
    const base = o.fs || 13, wide = Math.max(...String(t).split("\n").map((l) => strW(l, base, true)));
    return T(s, t, x, y, w, o.h || 0.3, Object.assign({ bold: true, color: WHITE, valign: "middle", align: "center" }, o, { fontSize: wide > w ? Math.max(9.5, Math.floor(base * w / wide * 2) / 2) : base }));
  };

  // ── 場景零件 ──
  const tone = (hex, k) => [0, 2, 4].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16); return Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)).toString(16).padStart(2, "0"); }).join("").toUpperCase();
  // 星點：位置固定，每次產生都一樣；避開左上的標題區
  const stars = (s, x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const x = x0 + ((i * 0.618034 + 0.13) % 1) * (x1 - x0), y = y0 + ((i * 0.754878 + 0.37) % 1) * (y1 - y0); if (x > 7.4 || y > 3.5) disc(s, x, y, 0.012 + (i % 4) * 0.007, i % 5 ? "3F5A85" : C.sky); } };
  const glow = (s, x, y, r, col) => { disc(s, x, y, r * 1.7, col, { tr: 88 }); disc(s, x, y, r * 1.35, col, { tr: 76 }); };
  // 發光球：外暈、本體、亮面；給圖示就放中間
  const orb = (s, x, y, r, col, ic) => { glow(s, x, y, r, col); disc(s, x, y, r, col); disc(s, x - r * 0.12, y - r * 0.14, r * 0.78, WHITE, { tr: 86 }); if (ic) icon(s, ic, x - r * 0.52, y - r * 0.52, r * 1.04, "white"); };
  const moon = (s, x, y, r) => { disc(s, x, y, r * 1.9, C.amber, { tr: 93 }); disc(s, x, y, r * 1.45, C.amber, { tr: 87 }); disc(s, x, y, r, "F7DDAE"); disc(s, x - r * 0.3, y - r * 0.2, r * 0.2, "EBC98F"); disc(s, x + r * 0.28, y + r * 0.3, r * 0.27, "EBC98F"); disc(s, x + r * 0.3, y - r * 0.42, r * 0.12, "EBC98F"); };
  // 滿版地形：pts 是稜線（由左到右），smooth 時畫成緩丘或水面
  const terrain = (s, pts, col, smooth, o) => poly(s, [...(smooth ? spline(pts) : pts), [W, H], [0.22, H]], col, o);
  const named = (kind, key, v, min, max) => { list(kind, key, v, min, max); return v.map((e) => (Array.isArray(e) ? e : [e])); };

  const RIGHT = {
    // 分層架構、平台、技術堆疊。layers：由上到下的層名，或 ["層名", "圖示"]
    // 懸浮在夜空裡的發光平台，最上層是一座小城，光柱把每一層串起來
    stack(s, a) {
      const L = named("stack", "layers", a.layers, 2, 6), n = L.length, w = 3.7, h = 1.5, th = 0.17, cx = 9.95, gap = Math.min(1.05, 3.5 / (n - 1)), y0 = 3.75 - (gap * (n - 1) + h + th) / 2 + 0.2;
      const PAL = n < 4 ? [C.orange, C.blue, C.green] : [C.orange, C.purple, C.blue, "2F6BA8", C.green, "3A5279"];
      stars(s, 7.6, 0.3, 13.1, 6, 34);
      terrain(s, [[0.22, 7.15], [3.4, 6.95], [6.8, 6.75], [10, 6.55], [W, 6.75]], FAR, true);
      disc(s, cx, 6.72, 2.3, C.sky, { ry: 0.26, tr: 88 }); disc(s, cx, 6.72, 1.5, C.sky, { ry: 0.16, tr: 76 });
      const slab = (x, y, sw, sh, t, col) => {
        poly(s, [[x - sw / 2, y + sh / 2], [x, y + sh], [x, y + sh + t], [x - sw / 2, y + sh / 2 + t]], tone(col, -0.2));
        poly(s, [[x, y + sh], [x + sw / 2, y + sh / 2], [x + sw / 2, y + sh / 2 + t], [x, y + sh + t]], tone(col, -0.42));
        poly(s, [[x, y], [x + sw / 2, y + sh / 2], [x, y + sh], [x - sw / 2, y + sh / 2]], col);
      };
      const iso = (y, u, v) => [cx + (u - v) * w / 2, y + (u + v) * h / 2];              // u、v：0–1，平台上的座標
      for (let i = n - 1; i >= 0; i--) {
        const y = y0 + i * gap, col = PAL[i], line = tone(col, 0.35);
        slab(cx, y, w, h, th, col);
        [0.2, 0.4, 0.6, 0.8].forEach((k) => [[iso(y, k, 0.04), iso(y, k, 0.96)], [iso(y, 0.04, k), iso(y, 0.96, k)]].forEach(([p, q]) => seg(s, p[0], p[1], q[0], q[1], line, 0.5, { transparency: 45 })));
        const lt = [cx - w / 2, y + h / 2], bt = [cx, y + h], rt = [cx + w / 2, y + h / 2];
        seg(s, ...lt, ...bt, tone(col, 0.6), 1.75); seg(s, ...bt, ...rt, tone(col, 0.6), 1.75);
        [[0.93, 0.35], [0.93, 0.7], [0.35, 0.93], [0.7, 0.93]].forEach(([u, v]) => { const [px, py] = iso(y, u, v); disc(s, px, py, 0.09, WHITE, { ry: 0.045, tr: 70 }); disc(s, px, py, 0.045, WHITE, { ry: 0.024 }); });
        if (i) {                                                                        // 往上一層的光柱
          const up = Math.max(0.1, gap - th - 0.02);
          [[0.93, 0.35], [0.35, 0.93]].forEach(([u, v]) => { const [px, py] = iso(y, u, v); poly(s, [[px - 0.05, py], [px + 0.05, py], [px + 0.05, py - up], [px - 0.05, py - up]], C.sky, { tr: 60 }); });
        }
        const ly = y + h / 2 + th / 2, lx = cx + w / 2, [t, ic] = L[i];
        seg(s, lx + 0.08, ly, lx + 0.3, ly, C.mist, 1);
        if (ic) { orb(s, lx + 0.5, ly, 0.17, i === 0 ? C.orange : C.blue, ic); tag(s, t, lx + 0.78, ly - 0.15, W - lx - 0.86, { align: "left" }); }
        else tag(s, t, lx + 0.36, ly - 0.15, W - lx - 0.46, { align: "left" });
      }
      // 最上層的小城：由後往前畫
      [[0.22, 0.22, 0.62], [0.5, 0.18, 0.4], [0.18, 0.5, 0.86], [0.5, 0.5, 1.05], [0.8, 0.3, 0.34], [0.3, 0.8, 0.48], [0.76, 0.64, 0.6]].forEach(([u, v, z], k) => {
        const [px, py] = iso(y0, u, v), bw = 0.44, bh = 0.18, col = ["C9DCF2", "9FC3E8", "E6F0FB", WHITE, "9FC3E8", "C9DCF2", "E6F0FB"][k];
        slab(px, py - bh / 2 - z, bw, bh, z, col);
        for (let q = 0; q < Math.floor(z / 0.17) - 1; q++) [[-0.15, 0.06], [-0.07, 0.093]].forEach(([dx, dy]) => poly(s, [[px + dx - 0.022, py - z + dy + 0.12 + q * 0.17], [px + dx + 0.022, py - z + dy + 0.138 + q * 0.17], [px + dx + 0.022, py - z + dy + 0.208 + q * 0.17], [px + dx - 0.022, py - z + dy + 0.19 + q * 0.17]], (k + q) % 3 ? C.blue : C.orange));
      });
    },
    // 整合、生態系、一個主題連到多個對象。center、nodes（"名稱" 或 ["名稱", "圖示"]）、icon（中心圖示，可省略）
    // 像行星系：對象在兩圈傾斜的軌道上，大小與遠近錯開；光帶旋入中心，代表資料往中心匯集
    hub(s, a) {
      const N = (Array.isArray(a.nodes) ? a.nodes : []).map((e) => (Array.isArray(e) ? e : [e])), n = N.length, cx = 10.3, cy = 3.2, TILT = -24;
      list("hub", "nodes", a.nodes, 3, 7);
      const at = (k, deg) => { const g = rad(deg), x = 2.36 * k * Math.cos(g), y = 2.1 * k * Math.sin(g), c = Math.cos(rad(TILT)), q = Math.sin(rad(TILT)); return [cx + x * c - y * q, cy + x * q + y * c]; };
      const arc = (k, a1, a2) => Array.from({ length: 37 }, (_, i) => at(k, lerp(a1, a2, i / 36)));
      // 星點與軌道：後半圈暗、前半圈亮，看得出前後
      for (let i = 0; i < 34; i++) { const x = 7.7 + ((i * 0.618034) % 1) * 5.5, y = 0.35 + ((i * 0.754878) % 1) * 6.7; disc(s, x, y, 0.012 + (i % 4) * 0.007, i % 5 ? "3F5A85" : C.sky); }
      const land = (y0, y1, y2, col, o) => poly(s, [...spline([[0.22, y0], [3.4, lerp(y0, y1, 0.62)], [6.8, y1], [10.2, lerp(y1, y2, 0.38)], [W, y2]]), [W, H], [0.22, H]], col, o);
      land(7.02, 6.42, 6.5, C.sky, { tr: 88 }); land(7.12, 6.53, 6.61, C.sky, { tr: 72 }); land(7.2, 6.61, 6.69, C.blue); land(7.26, 6.67, 6.75, MID); land(7.45, 7.05, 7.12, FAR);
      [[1.02, 82], [0.78, 72], [0.55, 58]].forEach(([k, tr]) => poly(s, arc(k, 0, 360), "2A4D80", { tr }));
      [1.02, 0.72].forEach((k) => { shape(s, arc(k, 180, 360), null, { line: "3A5580", lw: 1, dash: "dash" }); shape(s, arc(k, 0, 180), null, { line: C.purple, lw: 1.5 }); });
      const PAL = [C.orange, C.blue, C.sky, C.purple, "2F7FD0", C.orange, C.blue], RAD = [0.52, 0.4, 0.46, 0.38, 0.5, 0.42, 0.4];
      const P = N.map((_, i) => { const k = i % 2 ? 0.76 : 1.02, deg = -78 + (i * 360) / n; return { k, deg, c: at(k, deg), r: RAD[i] * (n > 5 ? 0.92 : 1), col: PAL[i] }; });
      // 旋入中心的光帶與沿途的資料點
      P.forEach(({ k, deg, col }) => {
        const L = Array.from({ length: 22 }, (_, i) => at(lerp(k, 0.2, i / 21), deg + 62 * (i / 21)));
        ribbon(s, L, [0.05, 0.34], col, { tr: 45 });
        [9, 12, 15].forEach((q) => disc(s, L[q][0], L[q][1], 0.03 + q * 0.0016, WHITE));
      });
      // 中心球體：外暈、本體、偏左上的亮面
      disc(s, cx, cy, 1.16, C.sky, { tr: 82 }); disc(s, cx, cy, 1.0, C.sky, { tr: 65 });
      disc(s, cx, cy, 0.86, "17598F"); disc(s, cx - 0.05, cy - 0.05, 0.79, C.blue); disc(s, cx - 0.14, cy - 0.15, 0.62, "3C8AD6", { tr: 35 });
      if (a.icon) icon(s, a.icon, cx - 0.2, cy - 0.58, 0.4, "white");
      tag(s, a.center, cx - 0.76, cy - (a.icon ? 0.16 : 0.4), 1.52, { h: a.icon ? 0.6 : 0.8, fs: a.icon ? 15 : 18 });
      P.forEach(({ c: [x, y], r, col }, i) => {
        const [t, ic] = N[i];
        disc(s, x, y, r + 0.1, col, { tr: 72 }); disc(s, x, y, r, col); disc(s, x - r * 0.1, y - r * 0.12, r * 0.8, WHITE, { tr: 86 });
        if (ic) { icon(s, ic, x - r * 0.52, y - r * 0.52, r * 1.04, "white"); tag(s, t, x - 0.7, y + r + 0.09, 1.4, { fs: 12.5, h: 0.26 }); }
        else tag(s, t, x - r + 0.04, y - 0.25, 2 * r - 0.08, { h: 0.5 });
      });
    },
    // 持續改善、反覆進行。steps（"名稱" 或 ["名稱", "圖示"]）、center
    // 傾斜的立體環形軌道，每一步是一顆發光球，箭頭沿軌道前進
    cycle(s, a) {
      const N = named("cycle", "steps", a.steps, 3, 6), n = N.length, da = 360 / n, cx = 10.4, cy = 3.95, RX = 2.45, RY = 1.28, k = 0.7, PAL = [C.orange, C.blue, C.purple, "2F6BA8", C.blue, C.purple];
      const E = (f, d) => [cx + RX * f * Math.cos(rad(d)), cy + RY * f * Math.sin(rad(d))];
      const band = (a1, a2, dy, fill, f1 = k, f2 = 1, o) => { const m = 26, up = [], dn = []; for (let i = 0; i <= m; i++) { const d = lerp(a1, a2, i / m), [x1, y1] = E(f2, d), [x2, y2] = E(f1, d); up.push([x1, y1 + dy]); dn.unshift([x2, y2 + dy]); } poly(s, [...up, ...dn], fill, o); };
      stars(s, 7.6, 0.3, 13.1, 6.2, 38);
      terrain(s, [[0.22, 7.1], [3.4, 6.85], [6.8, 6.5], [10.2, 6.4], [W, 6.75]], MID, true); terrain(s, [[0.22, 7.35], [4, 7.2], [8, 6.95], [W, 7.1]], C.blue, true);
      [[1.18, 90], [1.08, 84]].forEach(([f, tr]) => disc(s, cx, cy + 0.22, RX * f, C.sky, { ry: RY * f, tr }));
      disc(s, cx, 6.28, 2.0, "0F1A2D", { ry: 0.17, tr: 45 });
      // 中心往上的光柱
      [[0.95, 90], [0.62, 84], [0.3, 76]].forEach(([q, tr]) => poly(s, [[cx - q, cy], [cx - q * 0.75, 0.9], [cx + q * 0.75, 0.9], [cx + q, cy]], C.sky, { tr }));
      disc(s, cx, cy, RX * k * 0.92, C.sky, { ry: RY * k * 0.92, tr: 84 });
      const a0 = -90;
      for (let i = 0; i < n; i++) band(a0 + i * da, a0 + (i + 1) * da, 0.24, tone(PAL[i], -0.48));
      for (let i = 0; i < n; i++) { band(a0 + i * da + 1, a0 + (i + 1) * da - 1, 0, PAL[i]); band(a0 + i * da + 1, a0 + (i + 1) * da - 1, 0, WHITE, 0.965, 1, { tr: 55 }); }
      // 分界處的箭頭
      for (let i = 0; i < n; i++) { const d = a0 + (i + 1) * da, p = 7; poly(s, [E(0.76, d - p), E(0.85, d - p + 4), E(0.94, d - p), E(0.94, d), E(0.85, d + 6), E(0.76, d)], WHITE); }
      const mids = N.map((e, i) => ({ e, i, d: a0 + (i + 0.5) * da })).sort((p, q) => Math.sin(rad(p.d)) - Math.sin(rad(q.d)));
      const station = ({ e: [t, ic], i, d }) => {
        const [x, y] = E(0.85, d), back = Math.sin(rad(d)) < 0.4, r = back ? 0.4 : 0.48, sy = y - (back ? 0.62 : 0.24);
        poly(s, [[x - 0.09, y], [x + 0.09, y], [x + 0.04, sy], [x - 0.04, sy]], WHITE, { tr: 45 }); disc(s, x, y, 0.17, WHITE, { ry: 0.08, tr: 35 });
        orb(s, x, sy, r, PAL[i], ic); if (!ic) tag(s, String(i + 1), x - r, sy - 0.2, 2 * r, { h: 0.4, fs: 18 });
        const lx = Math.min(Math.max(x, 8.5), 12.4);
        if (back) tag(s, t, lx - 0.85, sy - r - 0.47, 1.7, { fs: 14 }); else tag(s, t, lx - 0.85, y + 0.4, 1.7, { fs: 14 });
      };
      mids.filter((m) => Math.sin(rad(m.d)) < 0.4).forEach(station);
      if (a.center) tag(s, a.center, cx - 1.1, cy - 0.5, 2.2, { h: 0.9, fs: 22 });
      mids.filter((m) => Math.sin(rad(m.d)) >= 0.4).forEach(station);
    },
    // 一個數字就是主題。big、unit、icon（可省略）；pct（0–1，可省略）有給時，100 個光點亮起對應的點數
    number(s, a) {
      if (a.big == null) throw new Error("封面 number 需要 big（簡報裡真的有的數字）");
      if (a.pct != null && !(a.pct > 0 && a.pct <= 1)) throw new Error("封面 number 的 pct 要在 0–1 之間");
      const cx = 10.4, cy = 3.2, n = 100, r0 = 1.52, r1 = 2.72, lit = a.pct == null ? n : Math.round(a.pct * n);
      // 滿版山脊當地平線，光點像升起的太陽
      poly(s, [[0.22, 6.35], [1.6, 5.75], [2.9, 6.2], [4.6, 5.45], [6.2, 6.1], [7.6, 5.7], [8.9, 6.2], [10.6, 5.95], [12.1, 6.2], [W, 5.75], [W, H], [0.22, H]], FAR);
      poly(s, [[0.22, 6.85], [2.2, 6.55], [4.2, 6.85], [6.6, 6.3], [8.2, 6.6], [10.2, 6.25], [11.8, 6.5], [W, 6.2], [W, H], [0.22, H]], MID);
      poly(s, [...spline([[0.22, 7.25], [3, 7.1], [6.5, 7.2], [10, 6.95], [W, 7.05]]), [W, H], [0.22, H]], C.blue);
      disc(s, cx, cy, 2.6, "2A4D80", { tr: 82 }); disc(s, cx, cy, 2.05, "2A4D80", { tr: 68 }); disc(s, cx, cy, 1.42, "24508A", { tr: 40 });
      // 向日葵式排列；依角度排序後從 12 點鐘方向順時針點亮，仍讀得出比例
      const P = Array.from({ length: n }, (_, i) => { const f = (i + 0.5) / n, r = Math.sqrt(lerp(r0 * r0, r1 * r1, f)), g = (i * 137.508) % 360; return { r, f, g, x: cx + r * Math.sin(rad(g)), y: cy - r * Math.cos(rad(g)) }; }).sort((p, q) => p.g - q.g);
      const mix = (p, q, k) => [0, 2, 4].map((i) => Math.round(lerp(parseInt(p.slice(i, i + 2), 16), parseInt(q.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("").toUpperCase();
      P.forEach((d, i) => {
        const on = i < lit, z = lerp(0.075, 0.14, d.f), k = i / Math.max(1, lit - 1);
        if (on && i % 3 === 0) disc(s, d.x, d.y, z * 1.75, C.orange, { tr: 80 });
        disc(s, d.x, d.y, on ? z : z * 0.72, on ? mix(C.orange, C.amber, k) : "35517F");
      });
      if (a.icon) icon(s, a.icon, cx - 0.24, cy - 1.12, 0.48, "white");
      T(s, String(a.big), cx - 1.55, cy - 0.68, 3.1, 1.3, { fontSize: Math.min(76, Math.floor(2.45 / strW(a.big, 1, true))), bold: true, color: WHITE, align: "center", valign: "middle", lint: false });
      if (a.unit) tag(s, a.unit, cx - 1.05, cy + 0.6, 2.1, { fs: 16, h: 0.36, color: C.amber });
      if (a.pct != null) T(s, "每一點代表 1%", cx - 1.5, 6.62, 3, 0.26, { fontSize: 10.5, color: C.mist, align: "center", valign: "middle" });
    },
  };

  const WIDE = {
    // 揭露問題、隱藏成本、根因。top：看得到的；under：水面下的 1–4 項
    // 滿版海面切開畫面，月光照著冰山一角，水面下由淺到深列出隱藏的部分
    iceberg(s, a) {
      const U = list("iceberg", "under", a.under, 1, 4), wl = 3.95, cx = 9.9, X = (k) => cx + k;
      stars(s, 5.5, 1.1, 13.1, 3.6, 30); moon(s, 12.05, 2.1, 0.42);
      terrain(s, [[0.22, 3.8], [1.6, 3.55], [2.8, 3.78], [4.4, 3.5], [5.8, 3.8], [7.2, 3.66], [W, 3.9]], FAR);
      const sea = (y, amp, col) => terrain(s, Array.from({ length: 12 }, (_, i) => [lerp(0.22, W, i / 11), y + (i % 2 ? amp : -amp)]), col, true);
      sea(wl, 0.03, "1B4C7E"); sea(wl + 0.75, 0.06, "163F6B"); sea(wl + 1.65, 0.07, "123358"); sea(wl + 2.6, 0.07, "0F2745");
      // 水裡的光束
      [[-3.6, 0.5, 1.5], [-1.9, 0.35, 1.1], [2.5, 0.4, 1.2]].forEach(([k, q, e]) => poly(s, [[X(k), wl + 0.04], [X(k + q), wl + 0.04], [X(k + q - 0.4), H], [X(k - e), H]], C.sky, { tr: 91 }));
      // 冰山
      const B = [[X(-1.6), wl + 0.02], [X(1.75), wl + 0.02], [X(2.3), wl + 0.95], [X(1.75), wl + 2.0], [X(0.9), wl + 2.85], [X(0.1), wl + 3.4], [X(-0.95), wl + 2.75], [X(-1.8), wl + 1.95], [X(-2.15), wl + 0.9]];
      poly(s, B.map(([x, y]) => [cx + (x - cx) * 1.1, wl + (y - wl) * 1.03]), C.sky, { tr: 84 });
      poly(s, B, C.blue);
      poly(s, [B[0], [X(-0.45), wl + 0.02], [X(-0.75), wl + 1.25], B[7], B[8]], "4C93D8");
      poly(s, [B[1], B[2], B[3], B[4], [X(0.65), wl + 1.4]], "164F86");
      poly(s, [[X(-0.75), wl + 1.25], [X(0.65), wl + 1.4], B[4], B[5], B[6]], "1A5C9C");
      poly(s, [[X(-0.45), wl + 0.02], [X(0.7), wl + 0.02], [X(0.65), wl + 1.4], [X(-0.75), wl + 1.25]], "3180CB");
      poly(s, [[X(-1.2), wl], [X(-0.85), wl - 0.62], [X(-0.42), wl - 0.85], [X(-0.02), wl - 1.75], [X(0.42), wl - 1.0], [X(0.85), wl - 0.6], [X(1.3), wl]], WHITE);
      poly(s, [[X(-0.02), wl - 1.75], [X(-0.2), wl - 0.8], [X(-0.55), wl], [X(-1.2), wl], [X(-0.85), wl - 0.62], [X(-0.42), wl - 0.85]], "B7D2EE");
      poly(s, [[X(-0.02), wl - 1.75], [X(0.12), wl - 0.7], [X(-0.2), wl - 0.8]], "DCE9F7");
      [[-1.75, 0.7], [-1.45, 1.2], [1.5, 1.1], [1.75, 0.6]].forEach(([k, q], i) => seg(s, X(k), wl + 0.09 + (i % 2) * 0.09, X(k + (k < 0 ? -q : q)), wl + 0.09 + (i % 2) * 0.09, C.sky, 1.5, { transparency: 40 }));
      [[-2.7, 1.5, 0.05], [-2.55, 1.2, 0.035], [-2.8, 2.4, 0.06], [2.65, 1.7, 0.05], [2.8, 1.35, 0.035], [2.55, 2.5, 0.06]].forEach(([k, q, z]) => disc(s, X(k), wl + q, z, null, { line: C.sky, lw: 1 }));
      tag(s, a.top, X(-3.75), wl - 1.1, 2.2, { fs: 16, align: "right" }); seg(s, X(-1.42), wl - 0.95, X(-0.35), wl - 0.95, C.mist, 1);
      const st = 2.95 / U.length;
      U.forEach((t, i) => {
        const y = wl + 0.33 + st * (i + 0.5), f = (y - wl) / 3.4, e = f < 0.28 ? lerp(1.6, 2.1, f / 0.28) : f < 0.6 ? lerp(2.1, 1.75, (f - 0.28) / 0.32) : lerp(1.75, 0.2, (f - 0.6) / 0.4), x2 = X(-e + 0.35), x1 = 5.15 - i * 0.28;
        seg(s, x1, y, x2, y, i ? C.mist : C.amber, 1.25); disc(s, x2, y, 0.13, i ? WHITE : C.amber, { tr: 65 }); disc(s, x2, y, 0.065, i ? WHITE : C.amber);
        tag(s, t, x1 - 3.0, y - 0.2, 2.88, { fs: 18, h: 0.4, align: "right", color: i ? WHITE : C.amber });
      });
    },
    // 時程、計畫、教學旅程、章節多。stops
    // 發光的路蜿蜒過山谷，通往掛在地平線上的月亮
    road(s, a) {
      const N = list("road", "stops", a.stops, 2, 6), n = N.length, st = 16;
      stars(s, 0.6, 1.2, 13.1, 4.6, 46); moon(s, 9.5, 3.2, 0.58);
      terrain(s, [[0.22, 5.5], [1.5, 4.95], [2.7, 5.35], [4.3, 4.65], [5.7, 5.2], [7.3, 4.45], [8.7, 4.95], [10.1, 4.3], [11.4, 4.75], [12.4, 4.4], [W, 4.7]], FAR);
      terrain(s, [[0.22, 5.95], [2.6, 5.6], [5.2, 5.75], [8.2, 5.15], [10.8, 4.9], [W, 4.75]], "20345A", true);
      terrain(s, [[0.22, 6.6], [3.4, 6.1], [6.8, 6.35], [10, 5.45], [W, 5.35]], MID, true);
      const L = spline([[0.5, 7.85], [1.7, 7.0], [3.2, 6.5], [5.6, 6.65], [7.9, 5.75], [9.9, 5.85], [11.3, 5.15], [12.5, 4.85]], st);
      ribbon(s, L, [1.5, 0.34], C.sky, { tr: 88 }); ribbon(s, L, [1.05, 0.24], C.sky, { tr: 74 }); ribbon(s, L, [0.75, 0.16], C.blue);
      for (let i = 2; i < L.length - 6; i += 4) if (L[i][1] < H - 0.1) seg(s, L[i][0], L[i][1], L[i + 2][0], L[i + 2][1], WHITE, lerp(2.5, 0.75, i / L.length));
      // 路旁的小樹，越遠越小
      [[4.5, 7.15, 0.3], [4.95, 7.25, 0.22], [6.9, 6.85, 0.24], [7.35, 6.95, 0.18], [9.0, 6.5, 0.18], [11.2, 6.1, 0.14], [11.5, 6.16, 0.11], [12.7, 5.7, 0.11]].forEach(([x, y, z]) => { poly(s, [[x - z * 0.5, y], [x, y - z * 1.7], [x + z * 0.5, y]], C.green); poly(s, [[x, y - z * 1.7], [x + z * 0.5, y], [x, y]], "20406D"); });
      N.forEach((t, i) => {
        const f = lerp(0.24, 0.97, i / (n - 1)), [x, y] = L[Math.round(f * (L.length - 1))], z = lerp(0.29, 0.2, f), last = i === n - 1, w = Math.min(1.7, 10 / n), col = last ? C.orange : C.blue;
        disc(s, x, y, z * 1.1, WHITE, { ry: z * 0.4, tr: 60 }); glow(s, x, y - z * 1.75, z, last ? C.orange : C.sky);
        pin(s, x, y, i + 1, col, z);
        tag(s, t, Math.min(x - w / 2, 12.95 - w), y - z * 2.75 - 0.5, w, { fs: 14 });
      });
    },
    // 目標、策略、成熟度。levels：由下到上，最後一個是山頂
    peak(s, a) {
      const N = list("peak", "levels", a.levels, 2, 5), n = N.length, P = N.map((_, i) => [lerp(2.3, 11.2, i / (n - 1)), lerp(6.35, 4.35, i / (n - 1))]);
      poly(s, [[0.22, 6.2], [1.8, 5.3], [3.3, 6.0], [5.4, 4.75], [6.9, 5.4], [8.6, 4.4], [10.2, 5.2], [12.2, 4.6], [W, 5.2], [W, H], [0.22, H]], FAR);
      const ridge = [[0.22, 7.0]];
      P.forEach(([x, y], i) => { if (i) { const [p, q] = P[i - 1]; ridge.push([lerp(p, x, 0.4), lerp(q, y, 0.18)], [lerp(p, x, 0.65), lerp(q, y, 0.72)]); } ridge.push([x, y]); });
      const [px, py] = P[n - 1];
      poly(s, [...ridge, [12.2, py + 0.95], [W, py + 1.5], [W, H], [0.22, H]], C.blue);
      poly(s, [[px, py], [12.2, py + 0.95], [W, py + 1.5], [W, H], [px + 0.9, H], [px + 0.25, py + 1.5]], "17598F");
      poly(s, [[px, py], [px + 0.42, py + 0.4], [px + 0.2, py + 0.34], [px + 0.05, py + 0.55], [px - 0.2, py + 0.3], [px - 0.42, py + 0.33]], WHITE);
      P.forEach(([x, y], i) => {
        const last = i === n - 1, w = Math.min(2, 9.4 / n);
        if (last) flag(s, x, y, C.orange, 0.5, WHITE); else disc(s, x, y, 0.1, WHITE);
        tag(s, N[i], x - w / 2, y - (last ? 0.9 : 0.48), w, last ? { fs: 15, color: C.amber } : {});
      });
    },
    // 轉型、導入、遷移。from、to；works（可省略）是中間要做的事
    // 左岸昏暗的舊城，右岸燈火通明的新城，發光的吊橋跨過水面
    bridge(s, a) {
      if (!a.from || !a.to) throw new Error("封面 bridge 需要 from 與 to");
      const N = a.works ? list("bridge", "works", a.works, 1, 5) : [], dy = 5.95, l = 3.1, r = 10.4, top = 3.95;
      stars(s, 0.6, 1.2, 13.1, 5.2, 46); moon(s, 6.75, 4.55, 0.5);
      terrain(s, [[0.22, 5.6], [1.6, 5.1], [3.2, 5.5], [4.7, 5.15], [6.2, 5.6], [7.8, 5.2], [9.4, 5.55], [11, 5.05], [W, 5.4]], FAR);
      terrain(s, [[0.22, 6.5], [W, 6.5]], "14355D");
      [[6.75, 6.62, 1.5], [6.75, 6.74, 1.0], [6.75, 7.2, 1.3], [6.75, 7.34, 0.8]].forEach(([x, y, q]) => seg(s, x - q / 2, y, x + q / 2, y, C.amber, 1.75, { transparency: 55 }));
      [[4.2, 6.7, 0.7], [9, 6.68, 0.8], [4.6, 7.3, 1.0], [8.9, 7.28, 0.9]].forEach(([x, y, q]) => seg(s, x - q / 2, y, x + q / 2, y, C.sky, 1.25, { transparency: 55 }));
      const town = (x0, hs, bw, col, lit) => hs.forEach((q, i) => {
        const x = x0 + i * bw; poly(s, [[x, dy], [x, dy - q], [x + bw * 0.86, dy - q], [x + bw * 0.86, dy]], tone(col, (i % 3) * 0.1 - 0.05));
        for (let v = 0; v < Math.floor(q / 0.2) - 1; v++) for (let u = 0; u < 2; u++) if ((i * 3 + v * 2 + u) % 5 < lit) { const wx = x + bw * (0.2 + u * 0.3), wy = dy - q + 0.12 + v * 0.2; poly(s, [[wx, wy], [wx + bw * 0.17, wy], [wx + bw * 0.17, wy + 0.09], [wx, wy + 0.09]], C.amber); }
      });
      town(0.35, [0.45, 0.62, 0.38, 0.55, 0.42], 0.36, "34445E", 1);
      disc(s, 12.0, dy - 0.3, 1.9, C.sky, { ry: 1.5, tr: 91 });
      town(11.0, [0.75, 1.2, 0.95, 1.6, 1.3, 0.85], 0.37, C.blue, 4);
      poly(s, [[0.22, dy], [l, dy], [l - 0.15, 6.5], [l - 0.35, 6.9], [l - 0.4, H], [0.22, H]], "4A5B75"); poly(s, [[l, dy], [l - 0.15, 6.5], [l - 0.35, 6.9], [l - 0.4, H], [l - 0.7, H], [l - 0.5, 6.6]], "37465E");
      poly(s, [[W, dy], [r, dy], [r + 0.2, 6.5], [r + 0.3, 6.9], [r + 0.5, H], [W, H]], C.blue); poly(s, [[r, dy], [r + 0.2, 6.5], [r + 0.3, 6.9], [r + 0.5, H], [r + 0.8, H], [r + 0.5, 6.6]], "17598F");
      const t1 = l + 0.35, t2 = r - 0.35, cab = Array.from({ length: 33 }, (_, i) => { const x = lerp(t1, t2, i / 32), k = (x - (t1 + t2) / 2) / ((t2 - t1) / 2); return [x, top + (dy - 0.3 - top) * (1 - k * k)]; });
      cab.forEach(([x, y], i) => { if (i % 2 === 0 && i && i < 32) seg(s, x, y, x, dy, C.purple, 0.75); });
      ribbon(s, cab, 0.16, C.sky, { tr: 80 });
      curve(s, cab.filter((_, i) => i % 2 === 0), C.sky, 2.5); seg(s, t1, top, 2.35, dy, C.sky, 2.25); seg(s, t2, top, 10.98, dy, C.sky, 2.25);
      cab.forEach(([x, y], i) => { if (i % 4 === 0 && i && i < 32) disc(s, x, y, 0.045, C.amber); });
      [t1, t2].forEach((x) => { poly(s, [[x - 0.08, top - 0.08], [x + 0.08, top - 0.08], [x + 0.13, 6.62], [x - 0.13, 6.62]], WHITE); poly(s, [[x, top - 0.08], [x + 0.08, top - 0.08], [x + 0.13, 6.62], [x, 6.62]], "C4D6EC"); glow(s, x, top - 0.16, 0.1, C.orange); disc(s, x, top - 0.16, 0.07, C.orange); });
      poly(s, [[l - 0.1, dy - 0.1], [r + 0.1, dy - 0.1], [r + 0.1, dy + 0.16], [l - 0.1, dy + 0.16]], C.sky, { tr: 75 });
      poly(s, [[l - 0.1, dy - 0.05], [r + 0.1, dy - 0.05], [r + 0.1, dy + 0.1], [l - 0.1, dy + 0.1]], WHITE);
      tag(s, a.from, 0.5, 6.35, 2.1, { fs: 18, h: 0.5 }); tag(s, a.to, r + 0.65, 6.35, 2.05, { fs: 18, h: 0.5 });
      const sw = (r - l - 0.9) / (N.length || 1);
      N.forEach((t, i) => { const x = l + 0.45 + sw * (i + 0.5); glow(s, x, dy + 0.025, 0.16, C.orange); disc(s, x, dy + 0.025, 0.15, C.orange, { line: WHITE, lw: 1.75 }); tag(s, t, x - sw / 2 + 0.05, dy + 0.3, sw - 0.1, { fs: 14 }); });
    },
    // 績效、成長、數據回顧。points = [[標籤, 數值]]，只能放簡報裡真的有的數字；unit
    // 夜裡的天際線：每棟樓的高度就是數值，光線沿著樓頂往上爬
    trend(s, a) {
      list("trend", "points", a.points, 3, 12);
      const N = a.points, v = N.map((p) => p[1]), mx = Math.max(...v), n = N.length;
      if (v.some((q) => !(q >= 0)) || !(mx > 0)) throw new Error("封面 trend 的數值要是 0 以上的數字");
      const x0 = 1.04, bw = (12.5 - x0) / n, by = 7.0, hh = 2.75, hw = Math.min(0.62, bw * 0.31), P = v.map((q, i) => [x0 + bw * (i + 0.5), by - hh * q / mx]);
      stars(s, 0.6, 1.2, 13.1, 5.4, 46); moon(s, 3.6, 4.35, 0.42);
      terrain(s, [[0.22, 6.3], [1.7, 5.75], [3.2, 6.15], [5, 5.5], [6.7, 6.0], [8.4, 5.3], [10, 5.8], [11.6, 5.1], [W, 5.6]], FAR);
      for (let i = 0; i < 26; i++) { const x = 0.45 + i * 0.5, q = 0.35 + ((i * 0.618) % 1) * 0.75; poly(s, [[x, by], [x, by - q], [x + 0.4, by - q], [x + 0.4, by]], "20345A"); }        // 遠處的矮樓，只是背景
      terrain(s, [[0.22, by + 0.02], [W, by + 0.02]], "14233D", false, { tr: 45 });
      const last = P[n - 1]; disc(s, last[0], last[1] + 0.9, 1.6, C.orange, { tr: 91 }); disc(s, last[0], last[1] + 0.7, 1.05, C.orange, { tr: 86 });
      P.forEach(([x, y], i) => {
        const hot = i === n - 1, col = hot ? C.orange : i % 2 ? "2C66A6" : "2B5488";
        if (by - y > 0.01) { poly(s, [[x - hw, by], [x - hw, y], [x + hw * 0.45, y], [x + hw * 0.45, by]], col); poly(s, [[x + hw * 0.45, by], [x + hw * 0.45, y], [x + hw, y + Math.min(0.1, by - y)], [x + hw, by]], tone(col, -0.3)); }
        const cols = 3, rows = Math.floor((by - y - 0.12) / 0.2);
        for (let q = 0; q < rows; q++) for (let u = 0; u < cols; u++) { const wx = x - hw + hw * (0.18 + u * 0.42), wy = y + 0.13 + q * 0.2, on = (i * 7 + q * 3 + u * 5) % 4; if (on) poly(s, [[wx, wy], [wx + hw * 0.24, wy], [wx + hw * 0.24, wy + 0.09], [wx, wy + 0.09]], hot ? "FCE7C2" : on === 1 ? C.amber : "7FB2E4", hot || on === 1 ? {} : { tr: 35 }); }
        tag(s, N[i][0], x - bw / 2, by + 0.08, bw, { fs: 11, h: 0.26, color: C.mist });
      });
      ribbon(s, P.flatMap((p, i) => (i < n - 1 ? [p, [(p[0] + P[i + 1][0]) / 2, (p[1] + P[i + 1][1]) / 2]] : [p])).map(([x, y]) => [x, y - 0.12]), 0.12, C.sky, { tr: 72 });
      P.forEach(([x, y], i) => { if (i < n - 1) seg(s, x, y - 0.12, P[i + 1][0], P[i + 1][1] - 0.12, C.sky, 2.25); });
      P.forEach(([x, y], i) => {
        const hot = i === n - 1; glow(s, x, y - 0.12, hot ? 0.15 : 0.09, hot ? C.amber : C.sky); disc(s, x, y - 0.12, hot ? 0.12 : 0.07, hot ? C.amber : WHITE);
        if (hot || i === 0) { const w = Math.max(bw, 1.6), lx = Math.min(x - w / 2, 13.1 - w); tag(s, v[i].toLocaleString("en-US") + (a.unit || ""), lx, y - (hot ? 0.82 : 0.6), w, { fs: hot ? 24 : 14, h: hot ? 0.45 : 0.3, color: hot ? C.amber : WHITE }); }
      });
      seg(s, 0.22, by, W, by, C.purple, 1);
    },
    // 整併、資料匯整、多團隊合作。from（"名稱" 或 ["名稱", "圖示"]）：多個來源；to：匯成的一件事
    // 幾道光流越過地平線，匯進同一顆星球
    merge(s, a) {
      const N = named("merge", "from", a.from, 2, 6), n = N.length, PAL = [C.sky, C.orange, C.purple, "2F7FD0", C.mist, C.amber], tx = 10.75, ty = 5.05, R = 1.12, span = Math.min(3.15, 0.85 * n), g = span / n, r = Math.min(0.3, g * 0.36);
      stars(s, 0.6, 1.2, 13.1, 6.4, 60);
      terrain(s, [[0.22, 7.25], [3.4, 7.1], [6.8, 6.95], [10.2, 6.75], [W, 6.85]], C.sky, true, { tr: 80 }); terrain(s, [[0.22, 7.32], [3.4, 7.17], [6.8, 7.02], [10.2, 6.82], [W, 6.92]], C.blue, true); terrain(s, [[0.22, 7.38], [3.4, 7.23], [6.8, 7.08], [10.2, 6.88], [W, 6.98]], MID, true);
      [[2.3, 91], [1.75, 86]].forEach(([q, tr]) => disc(s, tx, ty, q, C.sky, { tr }));
      disc(s, tx, ty, 2.05, null, { ry: 0.62, line: C.purple, lw: 1.25 });
      N.forEach(([t, ic], i) => {
        const y = 5.12 - span / 2 + g * (i + 0.5), e = ty + (i - (n - 1) / 2) * (1.3 / n), x = 3.2, L = Array.from({ length: 41 }, (_, q) => { const k = q / 40, m = k * k * (3 - 2 * k); return [lerp(x, tx - 0.5, k), lerp(y, e, m) + Math.sin(k * Math.PI * 2 + i * 0.9) * 0.2 * Math.sin(k * Math.PI)]; });
        ribbon(s, L, [0.16, 1.7 / n], PAL[i], { tr: 82 }); ribbon(s, L, [0.07, 0.95 / n], PAL[i], { tr: 30 });
        [7, 13, 19, 25, 30].forEach((q, z) => { disc(s, L[q][0], L[q][1], 0.07 + z * 0.008, WHITE, { tr: 75 }); disc(s, L[q][0], L[q][1], 0.03 + z * 0.005, WHITE); });
        orb(s, x, y, r, PAL[i], ic); tag(s, t, 0.9, y - 0.18, x - r - 1.12, { align: "right", fs: 15, h: 0.36 });
      });
      disc(s, tx, ty, R, "17598F"); disc(s, tx - 0.06, ty - 0.06, R * 0.92, C.blue); disc(s, tx - 0.17, ty - 0.18, R * 0.72, "3C8AD6", { tr: 35 });
      // 星環的前半圈蓋在星球前面
      shape(s, Array.from({ length: 31 }, (_, q) => { const d = rad(180 - q * 6); return [tx + 2.05 * Math.cos(d), ty + 0.62 * Math.sin(d) ]; }).filter(([, y]) => y > ty + 0.3), null, { line: C.sky, lw: 2 });
      disc(s, tx + 1.78, ty + 0.31, 0.1, C.orange);
      tag(s, a.to, tx - 0.95, ty - 0.5, 1.9, { fs: 22, h: 0.95 });
    },
  };

  // 沒有指定 art 也沒有圖片時：用章節名稱畫一條路，至少封面上看得到這份簡報講什麼
  function autoArt() {
    const names = [...new Set(D.slides.map((p) => p.section))].filter((t) => t !== "開場");
    return names.length >= 2 ? { kind: "road", stops: names.slice(0, 6).map((t) => t.replace(/^[A-Z0-9]+\s+/, "")) } : null;
  }
  return {
    autoArt,
    layoutOf: (a) => { if (RIGHT[a.kind]) return "right"; if (WIDE[a.kind]) return "wide"; throw new Error(`封面沒有「${a.kind}」這種構圖；可用：${Object.keys({ ...RIGHT, ...WIDE }).join("、")}`); },
    draw: (s, a) => (RIGHT[a.kind] || WIDE[a.kind])(s, a),
  };
};
