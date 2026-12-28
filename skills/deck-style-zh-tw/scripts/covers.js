// 封面主視覺：圖跟著簡報內容走。cover(n, { …, art: { kind, … } }) 使用，圖上的字都來自這份簡報。
//
// 右側型（左文右圖）：stack 分層、hub 樞紐、cycle 循環、iceberg 冰山、number 關鍵數字
// 橫幅型（上文下圖）：road 旅程、peak 登頂、bridge 轉換、trend 成長、merge 匯流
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
  const CX = 10.52, CY = 3.72;                    // 右側型的圖心

  const RIGHT = {
    // 分層架構、平台、技術堆疊。layers：由上到下的層名
    stack(s, a) {
      const L = list("stack", "layers", a.layers, 2, 6), n = L.length, w = 3.5, h = 1.6, th = 0.24, cx = 10.15, gap = Math.min(0.95, 3.6 / (n - 1)), y0 = CY - (gap * (n - 1) + h + th) / 2;
      const PAL = n < 4 ? [C.orange, C.blue, C.green] : ["8A97AA", C.orange, C.purple, C.blue, C.green, "3A5279"];
      const dk = (hex, f) => [0, 2, 4].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("").toUpperCase();
      for (let i = n - 1; i >= 0; i--) {
        const y = y0 + i * gap, col = PAL[i], l = cx - w / 2, r = cx + w / 2;
        poly(s, [[l, y + h / 2], [cx, y + h], [cx, y + h + th], [l, y + h / 2 + th]], dk(col, 0.78));
        poly(s, [[cx, y + h], [r, y + h / 2], [r, y + h / 2 + th], [cx, y + h + th]], dk(col, 0.6));
        poly(s, [[cx, y], [r, y + h / 2], [cx, y + h], [l, y + h / 2]], col);
        const ly = y + h / 2 + th / 2;
        seg(s, r + 0.06, ly, r + 0.26, ly, C.mist, 1);
        tag(s, L[i], r + 0.32, ly - 0.15, 1.1, { align: "left" });
      }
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
    // 持續改善、反覆進行。steps、center
    cycle(s, a) {
      const N = list("cycle", "steps", a.steps, 3, 6), n = N.length, da = 360 / n, PAL = [C.orange, C.blue, C.green, C.purple, C.blue, C.green];
      disc(s, CX, CY, 2.75, FAR);
      N.forEach((t, i) => {
        const a1 = -90 + i * da, m = rad(a1 + da / 2 + 4);
        ringSeg(s, CX, CY, 1.32, 2.35, a1 + 1, a1 + da - 1, PAL[i], { tip: 10 });
        tag(s, t, CX + 1.84 * Math.cos(m) - 0.46, CY + 1.84 * Math.sin(m) - 0.25, 0.92, { h: 0.5, fs: 14 });
      });
      if (a.center) tag(s, a.center, CX - 1, CY - 0.45, 2, { h: 0.9, fs: 22 });
    },
    // 揭露問題、隱藏成本、根因。top：看得到的；under：水面下的 1–4 項
    iceberg(s, a) {
      const U = list("iceberg", "under", a.under, 1, 4), R = 2.75, wl = CY - 0.85, g = Math.asin((CY - wl) / R) * 180 / Math.PI, X = (k) => CX + k;
      disc(s, CX, CY, R, "2A4468");
      const sea = []; for (let i = 0; i <= 40; i++) { const t = rad(lerp(-g, 180 + g, i / 40)); sea.push([CX + R * Math.cos(t), CY + R * Math.sin(t)]); }
      poly(s, sea, "123B66");
      poly(s, [[X(-0.95), wl], [X(-0.6), wl - 0.6], [X(-0.2), wl - 0.85], [X(0.1), wl - 1.5], [X(0.5), wl - 0.8], [X(0.95), wl]], "DCE9F7");
      poly(s, [[X(0.1), wl - 1.5], [X(0.5), wl - 0.8], [X(0.95), wl], [X(0.2), wl], [X(0), wl - 0.6]], "A9C8E8");
      poly(s, [[X(-1.35), wl], [X(1.4), wl], [X(1.8), wl + 0.9], [X(1.3), wl + 2.1], [X(0.15), wl + 3.2], [X(-1.1), wl + 2.2], [X(-1.75), wl + 0.95]], C.blue);
      poly(s, [[X(0.4), wl], [X(1.4), wl], [X(1.8), wl + 0.9], [X(1.3), wl + 2.1], [X(0.15), wl + 3.2], [X(0.75), wl + 1.2]], "17598F");
      tag(s, a.top, X(-2.3), wl - 0.42, 1.4, { fs: 12, align: "left" });
      const st = Math.min(0.55, 1.9 / U.length), y0 = wl + 1.2 - (st * U.length) / 2;
      U.forEach((t, i) => tag(s, t, X(-1.1), y0 + i * st, 2.2, { fs: 15, h: st, color: i === 0 ? C.amber : WHITE }));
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
    // 時程、計畫、教學旅程、章節多。stops
    road(s, a) {
      const N = list("road", "stops", a.stops, 2, 6), n = N.length, st = 16;
      poly(s, [...spline([[0.22, 5.75], [2.6, 5.35], [5.2, 5.6], [8.2, 4.95], [10.8, 4.75], [W, 4.4]]), [W, H], [0.22, H]], FAR);
      poly(s, [...spline([[0.22, 6.5], [3.4, 6.0], [6.8, 6.3], [10, 5.35], [W, 5.3]]), [W, H], [0.22, H]], MID);
      const L = spline([[0.5, 7.85], [1.7, 7.0], [3.2, 6.5], [5.6, 6.65], [7.9, 5.75], [9.9, 5.85], [11.3, 5.15], [12.5, 4.85]], st);
      ribbon(s, L, [0.75, 0.16], C.blue);
      for (let i = 2; i < L.length - 6; i += 4) if (L[i][1] < H - 0.1) seg(s, L[i][0], L[i][1], L[i + 2][0], L[i + 2][1], WHITE, lerp(2.5, 0.75, i / L.length));
      N.forEach((t, i) => {
        const f = lerp(0.24, 0.97, i / (n - 1)), [x, y] = L[Math.round(f * (L.length - 1))], z = lerp(0.27, 0.19, f), last = i === n - 1, w = Math.min(1.7, 10 / n);
        pin(s, x, y, i + 1, last ? C.orange : C.green, z);
        tag(s, t, Math.min(x - w / 2, 12.95 - w), y - z * 2.75 - 0.36, w);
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
    bridge(s, a) {
      if (!a.from || !a.to) throw new Error("封面 bridge 需要 from 與 to");
      const N = a.works ? list("bridge", "works", a.works, 1, 5) : [], dy = 5.95, l = 3.1, r = 10.4, top = 4.2;
      poly(s, [...spline([[0.22, 7.1], [3, 7.0], [6, 7.12], [9, 7.0], [W, 7.1]]), [W, H], [0.22, H]], "123B66");
      poly(s, [[0.22, dy], [l, dy], [l - 0.15, 6.5], [l - 0.35, 6.9], [l - 0.4, H], [0.22, H]], "4A5B75"); poly(s, [[W, dy], [r, dy], [r + 0.2, 6.5], [r + 0.3, 6.9], [r + 0.5, H], [W, H]], C.blue);
      const t1 = l + 0.35, t2 = r - 0.35, cab = Array.from({ length: 25 }, (_, i) => { const x = lerp(t1, t2, i / 24), k = (x - (t1 + t2) / 2) / ((t2 - t1) / 2); return [x, top + (dy - 0.3 - top) * (1 - k * k)]; });
      cab.forEach(([x, y], i) => { if (i % 2 === 0 && i && i < 24) seg(s, x, y, x, dy, LINE, 1); });
      curve(s, cab.filter((_, i) => i % 2 === 0), C.sky, 2.25); seg(s, t1, top, 1.3, dy, C.sky, 2.25); seg(s, t2, top, 12.2, dy, C.sky, 2.25);
      [t1, t2].forEach((x) => poly(s, [[x - 0.07, top - 0.08], [x + 0.07, top - 0.08], [x + 0.11, dy + 0.1], [x - 0.11, dy + 0.1]], WHITE));
      poly(s, [[l - 0.1, dy - 0.05], [r + 0.1, dy - 0.05], [r + 0.1, dy + 0.1], [l - 0.1, dy + 0.1]], WHITE);
      tag(s, a.from, 0.5, 6.25, 2.1, { fs: 17, h: 0.5 }); tag(s, a.to, r + 0.65, 6.25, 2.05, { fs: 17, h: 0.5 });
      const sw = (r - l) / (N.length || 1);
      N.forEach((t, i) => { const x = l + sw * (i + 0.5); disc(s, x, dy + 0.025, 0.13, C.orange, { line: WHITE, lw: 1.5 }); tag(s, t, x - sw / 2 + 0.05, dy + 0.3, sw - 0.1); });
    },
    // 績效、成長、數據回顧。points = [[標籤, 數值]]，只能放簡報裡真的有的數字；unit
    trend(s, a) {
      list("trend", "points", a.points, 3, 12);
      const N = a.points, v = N.map((p) => p[1]), mx = Math.max(...v), n = N.length;
      if (v.some((q) => !(q >= 0)) || !(mx > 0)) throw new Error("封面 trend 的數值要是 0 以上的數字");
      const x0 = 1.04, bw = (12.5 - x0) / n, by = 7.0, hh = 2.2, P = v.map((q, i) => [x0 + bw * (i + 0.5), by - 0.02 - hh * q / mx]);
      P.forEach(([x, y], i) => {
        const last = i === n - 1;
        poly(s, [[x - bw * 0.3, y], [x + bw * 0.3, y], [x + bw * 0.3, by], [x - bw * 0.3, by]], last ? C.orange : i % 2 ? "2B5C94" : C.green);
        tag(s, N[i][0], x - bw / 2, by + 0.06, bw, { fs: 10.5, h: 0.26, color: C.mist });
        if (last || i === 0) tag(s, v[i].toLocaleString("en-US") + (a.unit || ""), x - Math.max(bw, 1.4) / 2, y - (last ? 0.58 : 0.44), Math.max(bw, 1.4), { fs: last ? 20 : 13, h: last ? 0.42 : 0.3, color: last ? C.amber : WHITE });
      });
      seg(s, x0, by, 12.5, by, LINE, 1);
    },
    // 整併、資料匯整、多團隊合作。from：多個來源；to：匯成的一件事
    merge(s, a) {
      const N = list("merge", "from", a.from, 2, 6), n = N.length, PAL = [C.sky, C.orange, C.purple, C.blue, C.mist, "2F6BA8"], cy = 5.75, g = 2.7 / n, bh = 1.3 / n;
      N.forEach((t, i) => {
        const y = 4.4 + g * (i + 0.5), e = cy - 0.65 + bh * (i + 0.5), th = Math.min(0.34, g * 0.6) / 2, x = 3.1, x2 = 9.6;
        shape(s, [[x, y - th], [6.6, y - th, 6.2, e - bh / 2, x2, e - bh / 2], [x2, e + bh / 2], [6.2, e + bh / 2, 6.6, y + th, x, y + th], "Z"], PAL[i], { tr: 15 });
        tag(s, t, 1.04, y - 0.15, 1.9, { align: "right" });
      });
      disc(s, 10.55, cy, 1.12, WHITE); tag(s, a.to, 9.62, cy - 0.5, 1.86, { fs: 20, h: 1.0, color: C.navy });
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
