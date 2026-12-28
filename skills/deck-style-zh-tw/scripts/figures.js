// 構圖元件：用曲線、環、山形、冰山這類「形狀本身就在說事情」的圖，取代方塊與表格。
// 全部是 PowerPoint 原生圖形（自訂幾何），在 PowerPoint 裡可以改色、移動、編輯端點。
// 由 lib.js 掛到 makeDeck() 的回傳值上，直接 const { road, arch, … } = D 使用。
//
// 每個元件的 o 都可以傳 { x, y, w, h } 改變範圍，預設是整個內容區（y 1.6–6.35）。
module.exports = function figures(D, base) {
  const { C, FONT, W, H } = D, S = D.pres.shapes;
  const { T, seg, icon, runs, track, fitSize, strW } = base;
  const AREA = { x: 0.56, y: 1.6, w: 12.21, h: 4.75 };
  const area = (o = {}) => ({ x: o.x ?? AREA.x, y: o.y ?? AREA.y, w: o.w ?? AREA.w, h: o.h ?? AREA.h });
  const rad = (d) => (d * Math.PI) / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const used = () => { D.cur.figure = true; };
  const need = (name, list, min, max) => {
    if (!Array.isArray(list) || list.length < min || list.length > max) throw new Error(`p.${D.n || "?"}：${name} 需要 ${min}–${max} 項，實際 ${Array.isArray(list) ? list.length : typeof list}`);
  };
  // 顏色深淺：f > 0 變亮、f < 0 變暗
  const shade = (hex, f) => [0, 2, 4].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16); return Math.round(f > 0 ? c + (255 - c) * f : c * (1 + f)).toString(16).padStart(2, "0"); }).join("").toUpperCase();

  // ───────── 畫筆：沒有現成元件時，用這幾個自由組合 ─────────
  // 自由形狀。cmds：[x, y] 直線到、[x1, y1, x2, y2, x, y] 三次曲線到、"M" 之後接新起點、"Z" 封閉；座標是投影片上的英吋
  function shape(s, cmds, fill, o = {}) {
    used();
    const xs = [], ys = [];
    cmds.forEach((c) => { if (Array.isArray(c)) for (let i = 0; i < c.length; i += 2) { xs.push(c[i]); ys.push(c[i + 1]); } });
    const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    let move = true;
    const points = [];
    cmds.forEach((c) => {
      if (c === "M") { move = true; return; }
      if (c === "Z") { points.push({ close: true }); return; }
      const n = c.length;
      const p = { x: c[n - 2] - x, y: c[n - 1] - y };
      if (move) { p.moveTo = true; move = false; } else if (n === 6) p.curve = { type: "cubic", x1: c[0] - x, y1: c[1] - y, x2: c[2] - x, y2: c[3] - y };
      points.push(p);
    });
    const opt = { x, y, w: Math.max(w, 0.001), h: Math.max(h, 0.001), points };
    if (fill) opt.fill = { color: fill, transparency: o.tr || 0 };
    if (o.line) opt.line = { color: o.line, width: o.lw ?? 1, dashType: o.dash || "solid", endArrowType: o.arrow ? "triangle" : undefined };
    s.addShape(S.CUSTOM_GEOMETRY, opt);
  }
  const poly = (s, pts, fill, o) => shape(s, [...pts, "Z"], fill, o);
  // SVG 路徑（M L H V C Q Z，大小寫皆可）直接畫成原生圖形；o.x、o.y 是左上角，o.scale 是一單位等於幾英吋
  function svgPath(s, d, fill, o = {}) {
    const k = o.scale ?? 0.01, ox = o.x || 0, oy = o.y || 0;
    const tok = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g) || [];
    const LEN = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, Z: 0 }, out = [];
    let i = 0, cmd = "", cx = 0, cy = 0, sx = 0, sy = 0;
    const P = (x, y) => [ox + x * k, oy + y * k];
    while (i < tok.length) {
      if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
      const U = cmd.toUpperCase(), rel = cmd !== U;
      if (!(U in LEN)) throw new Error(`svgPath 不支援「${cmd}」指令，請改用 M L H V C Q Z`);
      if (U === "Z") { out.push("Z"); cx = sx; cy = sy; cmd = ""; if (i < tok.length && !/[a-zA-Z]/.test(tok[i])) throw new Error("svgPath：Z 後面要接指令"); continue; }
      const v = tok.slice(i, i + LEN[U]).map(Number); i += LEN[U];
      if (v.length < LEN[U] || v.some(Number.isNaN)) throw new Error(`svgPath：「${cmd}」後面的數字不夠`);
      if (U === "H") { cx = rel ? cx + v[0] : v[0]; out.push(P(cx, cy)); continue; }
      if (U === "V") { cy = rel ? cy + v[0] : v[0]; out.push(P(cx, cy)); continue; }
      const a = v.map((n, j) => (rel ? n + (j % 2 ? cy : cx) : n));
      if (U === "Q") out.push([...P(cx + (a[0] - cx) * 2 / 3, cy + (a[1] - cy) * 2 / 3), ...P(a[2] + (a[0] - a[2]) * 2 / 3, a[3] + (a[1] - a[3]) * 2 / 3), ...P(a[2], a[3])]);
      else if (U === "C") out.push([...P(a[0], a[1]), ...P(a[2], a[3]), ...P(a[4], a[5])]);
      else { if (U === "M") { out.push("M"); sx = a[0]; sy = a[1]; cmd = rel ? "l" : "L"; } out.push(P(a[0], a[1])); }
      cx = a[a.length - 2]; cy = a[a.length - 1];
    }
    shape(s, out, fill, o);
  }
  // 圓
  function disc(s, cx, cy, r, fill, o = {}) {
    used();
    s.addShape(S.OVAL, { x: cx - r, y: cy - (o.ry ?? r), w: 2 * r, h: 2 * (o.ry ?? r), fill: fill ? { color: fill, transparency: o.tr || 0 } : { type: "none" }, line: { color: o.line || fill || C.line, width: o.line ? o.lw ?? 1 : 0, dashType: o.dash || "solid" } });
  }
  // 圓形編號或短字
  function dot(s, cx, cy, r, t, fill = C.navy, o = {}) {
    disc(s, cx, cy, r, fill, o);
    T(s, String(t), cx - r, cy - r, 2 * r, 2 * r, { fontSize: o.fs || Math.round(r * 44), bold: true, color: o.color || "FFFFFF", align: "center", valign: "middle", lint: false });
  }
  // 通過一串點的平滑曲線，取樣成密集的點
  function spline(pts, step = 14) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (let k = 0; k < step; k++) {
        const t = k / step, f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  // 緞帶：沿著點畫一條有寬度的帶子；width 是數字或 [起點寬, 終點寬]
  function ribbon(s, line, width, fill, o = {}) {
    const [a, b] = Array.isArray(width) ? width : [width, width], up = [], dn = [];
    line.forEach(([x, y], i) => {
      const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)];
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, r = lerp(a, b, i / (line.length - 1)) / 2;
      up.push([x + nx * r, y + ny * r]); dn.unshift([x - nx * r, y - ny * r]);
    });
    poly(s, [...up, ...dn], fill, o);
  }
  // 曲線（只有線條）；o.arrow 加箭頭、o.dash 虛線
  const curve = (s, pts, color = C.navy, width = 1.25, o = {}) => shape(s, spline(pts), null, Object.assign({ line: color, lw: width }, o));
  // 環的一段：角度 0° 在右邊、順時針增加；tip 是箭頭尖端的角度（循環圖用）
  function ringSeg(s, cx, cy, r1, r2, a1, a2, fill, o = {}) {
    const n = Math.max(4, Math.ceil(Math.abs(a2 - a1) / 4)), tip = o.tip || 0, P = (r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
    const outer = [], inner = [];
    for (let i = 0; i <= n; i++) { outer.push(P(r2, lerp(a1, a2, i / n))); inner.unshift(P(r1, lerp(a1, a2, i / n))); }
    const m = (r1 + r2) / 2;
    poly(s, tip ? [...outer, P(m, a2 + tip), ...inner, P(m, a1 + tip)] : [...outer, ...inner], fill, o);
  }
  // 沒有框的說明文字：粗標題＋一段小字。構圖靠位置和引線連到圖上，不用再包一張卡片
  function label(s, x, y, w, t, d, o = {}) {
    const fs = o.fs || 13, th = fs / 72 * 1.35, al = o.align || "left";
    T(s, runs(String(t), { bold: true, color: o.color || C.navy }), x, y, w, th, { fontSize: fs, bold: true, align: al, valign: "middle" });
    if (d) T(s, d, x, y + th + 0.03, w, (o.h || 0.85) - th - 0.03, { fontSize: o.dfs || 10.5, color: o.dcolor || C.grey, align: al });
  }
  // 引線：細線＋端點小圓
  function leader(s, x1, y1, x2, y2, color = C.dim) { seg(s, x1, y1, x2, y2, color, 0.75); disc(s, x2, y2, 0.04, color); }
  // 立在 (x, y) 上的圖釘
  function pin(s, x, y, t, color = C.blue, z = 0.27) {
    const cy = y - z * 1.75, k = z * 0.55;
    shape(s, [[x, y], [x - z * 0.35, y - z * 0.6, x - z, cy + z * 0.65, x - z, cy], [x - z, cy - k, x - k, cy - z, x, cy - z], [x + k, cy - z, x + z, cy - k, x + z, cy], [x + z, cy + z * 0.65, x + z * 0.35, y - z * 0.6, x, y], "Z"], color, { line: "FFFFFF", lw: 1.25 });
    T(s, String(t), x - z, cy - z, 2 * z, 2 * z, { fontSize: Math.round(z * 46), bold: true, color: "FFFFFF", align: "center", valign: "middle", lint: false });
  }
  function flag(s, x, y, color = C.orange, h = 0.5, pole = C.navy) {
    seg(s, x, y - h, x, y, pole, 1.75);
    shape(s, [[x, y - h], [x + h * 0.25, y - h - 0.05, x + h * 0.4, y - h + 0.1, x + h * 0.75, y - h + 0.03], [x + h * 0.75, y - h * 0.55], [x + h * 0.4, y - h * 0.48, x + h * 0.25, y - h * 0.65, x, y - h * 0.56], "Z"], color);
  }

  // ───────── 構圖元件 ─────────
  // 路：時程、章節、旅程。stops = [["第一季", "標題", "說明"]]；o.now = 目前走到第幾站（之前的路變藍）
  function road(s, stops, o = {}) {
    need("road", stops, 3, 6);
    const a = area(o), n = stops.length, cw = a.w / n, mid = a.y + a.h * 0.5, amp = 0.42;
    const P = stops.map((_, i) => [a.x + cw * (i + 0.5), mid + (i % 2 ? amp : -amp)]);
    const step = 16, line = spline([[a.x + 0.15, mid + 0.1], ...P, [a.x + a.w - 0.15, mid + (n % 2 ? 0.1 : -0.1)]], step);
    if (a.h < 4.2) D.warn("road 的高度小於 4.2，說明會壓到圖釘");
    ribbon(s, line, 0.6, C.navy);
    if (o.now != null) ribbon(s, line.slice(0, (o.now + 1) * step + 1), 0.6, C.blue);
    curve(s, line.filter((_, i) => i % 4 === 0), "FFFFFF", 1.5, { dash: "dash" });
    stops.forEach(([when, t, d], i) => {
      const [x, y] = P[i], up = i % 2 === 0, hot = o.now === i, lx = x - cw / 2 + 0.1, lw = cw - 0.2, ly = up ? a.y : y + 0.44;
      pin(s, x, y, i + 1, hot || (o.now == null && i === n - 1) ? C.orange : C.blue);
      T(s, when, lx, ly, lw, 0.24, { fontSize: 10.5, bold: true, color: C.blue, align: "center", valign: "middle" });
      label(s, lx, ly + 0.25, lw, t, d, { align: "center", h: Math.min(a.h * 0.24, 1.05) });
    });
  }
  // 拱：同一條開發線上，兩件事各自涵蓋多長。cols 是由左到右的階段；outer/inner = [{ t, d, span }]，off: true 表示不涵蓋
  // o.left／o.right 是左右上角的說明，o.center 是拱心的結論
  function arch(s, cols, outer, inner, o = {}) {
    need("arch 的階段", cols, 3, 8);
    [outer, inner].forEach((r, i) => { const sum = r.reduce((q, e) => q + (e.span || 1), 0); if (sum !== cols.length) throw new Error(`p.${D.n || "?"}：arch ${i ? "內" : "外"}圈的 span 加起來是 ${sum}，要等於階段數 ${cols.length}`); });
    const a = area(o), cx = a.x + a.w / 2, cy = a.y + a.h, R = Math.min(a.h - 0.3, a.w / 2 - 1.2), da = 180 / cols.length, th = R * 0.285;
    const at = (r, ang) => [cx + r * Math.cos(rad(ang)), cy + r * Math.sin(rad(ang))];
    cols.forEach((c, i) => {
      const ang = 180 + (i + 0.5) * da, [x, y] = at(R + 0.17, ang), k = Math.cos(rad(ang)), w = 1.5;
      T(s, c, k < -0.25 ? x - w : k > 0.25 ? x : x - w / 2, y - 0.13, w, 0.24, { fontSize: 10.5, bold: true, color: C.grey, align: k < -0.25 ? "right" : k > 0.25 ? "left" : "center", valign: "middle" });
    });
    const ring = (list, r1, r2, col, fs) => {
      let k = 0;
      list.forEach((e) => {
        const sp = e.span || 1, a1 = 180 + k * da + 0.7, a2 = 180 + (k + sp) * da - 0.7, m = (a1 + a2) / 2, rm = (r1 + r2) / 2; k += sp;
        ringSeg(s, cx, cy, r1, r2, a1, a2, e.off ? "FFFFFF" : e.color || col, e.off ? { line: C.faint, lw: 1, dash: "dash" } : {});
        const [x, y] = at(rm, m), w = Math.min(2 * rm * Math.sin(rad(Math.min(sp * da, 120) / 2)) * (sp > 1 ? 0.86 : 0.92), 3), fg = e.off ? C.grey : "FFFFFF";
        const txt = e.d ? [{ text: e.t, options: { bold: true, color: fg, breakLine: true } }, { text: e.d, options: { color: e.off ? C.grey : "DCE7F5", fontSize: fs - 2.5 } }] : [{ text: e.t, options: { bold: !e.off, color: fg } }];
        T(s, txt, x - w / 2, y - 0.4, w, 0.8, { fontSize: fs, align: "center", valign: "middle" });
      });
    };
    ring(outer, R - th, R, C.navy, 13);
    ring(inner, R - 2 * th - 0.07, R - th - 0.07, C.blue, 11.5);
    if (o.center) {
      const r = R - 2 * th - 0.2;
      T(s, runs(o.center[0], { bold: true, color: C.navy }), cx - r * 0.8, cy - r * 0.62, r * 1.6, 0.4, { fontSize: 17, bold: true, align: "center", valign: "middle" });
      if (o.center[1]) T(s, o.center[1], cx - r * 0.86, cy - r * 0.62 + 0.42, r * 1.72, 0.6, { fontSize: 10.5, color: C.grey, align: "center" });
    }
    const lw = Math.max(1.6, a.w / 2 - R * 0.74);
    if (o.left) label(s, a.x, a.y + 0.05, lw, o.left[0], o.left[1], { h: 1.25 });
    if (o.right) label(s, a.x + a.w - lw, a.y + 0.05, lw, o.right[0], o.right[1], { h: 1.25, align: "right" });
  }
  // 冰山：看得到的少、底下的多。top = [標題, 說明]；under = [[標題, 說明]] 2–6 項，左右交錯
  function iceberg(s, top, under, o = {}) {
    need("iceberg 水面下", under, 2, 6);
    const a = area(o), cx = a.x + a.w / 2, wl = a.y + a.h * 0.32, b = a.y + a.h, X = (k) => cx + k, Y = (k) => lerp(wl, b, k);
    const wave = (y, amp) => spline(Array.from({ length: 13 }, (_, i) => [a.x + a.w * i / 12, y + (i % 2 ? amp : -amp)]), 5);
    poly(s, [...wave(wl, 0.035), [a.x + a.w, b], [a.x, b]], "EAF2FB");
    poly(s, [...wave(Y(0.5), 0.05), [a.x + a.w, b], [a.x, b]], "D8E7F6");
    // 水面上
    poly(s, [[X(-1.15), wl], [X(-0.75), wl - 0.62], [X(-0.3), wl - 0.85], [X(0.05), a.y + 0.08], [X(0.5), wl - 0.75], [X(0.85), wl - 0.45], [X(1.2), wl]], C.purple);
    poly(s, [[X(-1.15), wl], [X(-0.75), wl - 0.62], [X(-0.3), wl - 0.85], [X(0.05), a.y + 0.08], [X(-0.1), wl - 0.5], [X(-0.35), wl]], "B9D3EE");
    // 水面下：主體加三個切面
    poly(s, [[X(-1.5), wl + 0.05], [X(1.55), wl + 0.05], [X(2.15), Y(0.27)], [X(1.75), Y(0.58)], [X(0.95), Y(0.82)], [X(0.15), Y(0.98)], [X(-0.85), Y(0.8)], [X(-1.8), Y(0.55)], [X(-2.1), Y(0.24)]], C.blue);
    poly(s, [[X(-1.5), wl + 0.05], [X(-0.4), wl + 0.05], [X(-0.7), Y(0.36)], [X(-1.8), Y(0.55)], [X(-2.1), Y(0.24)]], "3F86CC");
    poly(s, [[X(1.55), wl + 0.05], [X(2.15), Y(0.27)], [X(1.75), Y(0.58)], [X(0.95), Y(0.82)], [X(0.15), Y(0.98)], [X(0.6), Y(0.45)]], C.green);
    poly(s, [[X(-0.7), Y(0.36)], [X(0.6), Y(0.45)], [X(0.15), Y(0.98)], [X(-0.85), Y(0.8)]], "185A98");
    const lw = a.w / 2 - 2.75;
    leader(s, X(2.45), a.y + 0.55, X(0.22), a.y + 0.55, C.dim);
    label(s, X(2.55), a.y + 0.28, lw + 0.15, top[0], top[1], { fs: 15, h: 1.0 });
    T(s, o.above || "看得到的", a.x + 0.05, wl - 0.36, 2.4, 0.26, { fontSize: 10.5, bold: true, color: C.blue });
    T(s, o.below || "水面下的", a.x + 0.12, wl + 0.1, 2.4, 0.26, { fontSize: 10.5, bold: true, color: C.navy });
    const L = under.filter((_, i) => i % 2 === 0), R = under.filter((_, i) => i % 2);
    [[L, -1], [R, 1]].forEach(([list, dir]) => list.forEach(([t, d], i) => {
      const y0 = wl + 0.48, gh = (b - y0 - 0.05) / list.length, y = y0 + i * gh, ly = y + 0.14, f = (ly - wl) / (b - wl);
      const edge = f < 0.27 ? lerp(1.55, 2.0, f / 0.27) : f < 0.58 ? lerp(2.0, 1.6, (f - 0.27) / 0.31) : lerp(1.6, 0.35, (f - 0.58) / 0.4);
      leader(s, X(dir * 2.45), ly, X(dir * (edge - 0.3)), ly, C.navy);
      label(s, dir < 0 ? a.x + 0.12 : X(2.55), y, lw, t, d, { align: dir < 0 ? "right" : "left", h: gh - 0.05, dcolor: C.ink });
    }));
  }
  // 登山：成熟度、分級、一關比一關難。levels = [[標題, 說明, 山腹裡的條件?]]，最後一項是山頂；o.now = 目前位置
  function climb(s, levels, o = {}) {
    need("climb", levels, 3, 5);
    const a = area(o), n = levels.length, b = a.y + a.h, cw = a.w / (n + 0.12), y1 = b - 0.95, yn = a.y + 1.5;
    const P = levels.map((_, i) => [a.x + cw * (i + 0.42), lerp(y1, yn, i / (n - 1))]);
    const far = [[a.x, b], [a.x, b - 1.3], [a.x + a.w * 0.14, b - 2.0], [a.x + a.w * 0.27, b - 1.5], [a.x + a.w * 0.47, b - 3.0], [a.x + a.w * 0.6, b - 2.3], [a.x + a.w * 0.8, b - 3.2], [a.x + a.w, b - 2.1], [a.x + a.w, b]];
    poly(s, far, C.tint);
    const ridge = [[a.x, b - 0.35]];
    P.forEach(([x, y], i) => { if (i) { const q = P[i - 1]; ridge.push([lerp(q[0], x, 0.42), lerp(q[1], y, 0.24)], [lerp(q[0], x, 0.62), lerp(q[1], y, 0.7)]); } ridge.push([x, y]); });
    const [sx, sy] = P[n - 1];
    poly(s, [...ridge, [lerp(sx, a.x + a.w, 0.45), sy + 0.75], [lerp(sx, a.x + a.w, 0.62), sy + 0.85], [a.x + a.w, sy + 2.1], [a.x + a.w, b], [a.x, b]], C.navy);
    poly(s, [[sx, sy], [lerp(sx, a.x + a.w, 0.45), sy + 0.75], [lerp(sx, a.x + a.w, 0.62), sy + 0.85], [a.x + a.w, sy + 2.1], [a.x + a.w, b], [sx + 0.55, b], [sx + 0.2, sy + 1.4]], C.green);
    curve(s, ridge.slice(0), C.sky, 2, { dash: "dash" });
    levels.forEach(([t, d, cond], i) => {
      const [x, y] = P[i], last = i === n - 1, lw = cw - 0.25, lx = Math.min(x - 0.24, a.x + a.w - lw);
      if (last) flag(s, x, y, C.orange, 0.5); else dot(s, x, y, 0.2, i + 1, i === o.now ? C.orange : C.blue, { line: "FFFFFF", lw: 1.5 });
      if (i === o.now) T(s, o.nowLabel || "目前在這裡", lx, y - 1.47, lw, 0.24, { fontSize: 10.5, bold: true, color: C.orange });
      label(s, lx, y - (last ? 1.45 : 1.2), lw, t, d, { fs: last ? 15 : 13, h: 0.88 });
      if (cond) T(s, cond, lx, y + 0.3, last ? lw * 0.62 : lw * 0.92, 0.6, { fontSize: 10, color: "DCE7F5" });
    });
  }
  // 樞紐：一個中心連到多個對象，線越粗越重要。nodes = [{ t, d, icon, w: 1–5, color }] 3–8 個
  function hub(s, center, nodes, o = {}) {
    need("hub", nodes, 3, 8);
    const a = area(o), cx = a.x + a.w / 2, cy = a.y + a.h / 2, rx = Math.min(3.1, a.w * 0.26), ry = a.h / 2 - 0.45;
    disc(s, cx, cy, 1.45, C.blueTint);
    const left = nodes.slice(Math.ceil(nodes.length / 2)), right = nodes.slice(0, Math.ceil(nodes.length / 2));
    [[right, 1], [left, -1]].forEach(([list, dir]) => list.forEach((e, i) => {
      const m = list.length, f = m === 1 ? 0 : lerp(-1, 1, i / (m - 1)), y = cy + f * ry * 0.86, x = cx + dir * rx * Math.sqrt(1 - (f * 0.86) ** 2), col = e.color || C.blue, r = 0.34;
      const line = spline([[cx + dir * 0.7, cy + f * 0.55], [lerp(cx, x, 0.62), cy + f * ry * 0.62], [x, y]], 12);
      ribbon(s, line, [0.05 + (e.w || 2) * 0.05, 0.02 + (e.w || 2) * 0.03], col, { tr: 45 });
      disc(s, x, y, r, col, { line: "FFFFFF", lw: 2 });
      if (e.icon) icon(s, e.icon, x - r * 0.55, y - r * 0.55, r * 1.1, "white");
      else T(s, String(i + 1 + (dir < 0 ? right.length : 0)), x - r, y - r, 2 * r, 2 * r, { fontSize: 14, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
      const lh = Math.min(0.95, m > 1 ? ry * 1.72 / (m - 1) - 0.05 : 1.2), tx = dir > 0 ? x + r + 0.14 : a.x, tw = dir > 0 ? a.x + a.w - tx : x - r - 0.14 - a.x;
      label(s, tx, y - 0.27, tw, e.t, e.d, { align: dir > 0 ? "left" : "right", h: lh });
    }));
    disc(s, cx, cy, 1.02, C.navy);
    T(s, [{ text: center[0], options: { bold: true, color: "FFFFFF", breakLine: !!center[1] } }, ...(center[1] ? [{ text: center[1], options: { color: C.mist, fontSize: 10 } }] : [])], cx - 0.88, cy - 0.6, 1.76, 1.2, { fontSize: 16, align: "center", valign: "middle" });
  }
  // 循環：反覆進行的步驟。steps = [[標題, 說明, 圖示?]] 3–6 個；o.center = [標題, 說明]
  function cycle(s, steps, o = {}) {
    need("cycle", steps, 3, 6);
    const a = area(o), n = steps.length, cx = a.x + a.w / 2, cy = a.y + a.h / 2, R = a.h / 2 - 0.08, r = R * 0.64, da = 360 / n, a0 = n % 2 ? -90 - 90 / n : -90, PAL = [C.navy, C.green, C.blue, C.purple, C.green, C.blue];
    steps.forEach(([t, d, ic], i) => {
      const a1 = a0 + i * da, m = a1 + da / 2, k = Math.cos(rad(m)), dir = k >= 0 ? 1 : -1, hot = o.hot === i;
      ringSeg(s, cx, cy, r, R, a1 + 1, a1 + da - 1, hot ? C.orange : PAL[i], { tip: 9 });
      const rm = (r + R) / 2, x = cx + rm * Math.cos(rad(m + 4)), y = cy + rm * Math.sin(rad(m + 4)), z = 0.36;
      if (ic) icon(s, ic, x - z / 2, y - z / 2, z, "white");
      else T(s, String(i + 1), x - 0.25, y - 0.25, 0.5, 0.5, { fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
      const ex = cx + R * Math.cos(rad(m)), ey = cy + R * Math.sin(rad(m)), lx = cx + dir * (R + 0.5), ly = Math.max(a.y + 0.15, Math.min(a.y + a.h - 0.95, ey)), tx = dir > 0 ? lx + 0.12 : a.x, tw = dir > 0 ? a.x + a.w - tx : lx - 0.12 - a.x;
      leader(s, lx, ly, ex, ey, C.dim);
      label(s, tx, ly - 0.14, tw, ic ? `${i + 1}　${t}` : t, d, { align: dir > 0 ? "left" : "right", fs: 14, h: 1.0, color: hot ? C.orange : C.navy });
    });
    if (o.center) label(s, cx - r * 0.78, cy - 0.42, r * 1.56, o.center[0], o.center[1], { align: "center", fs: 17, h: 1.05 });
  }
  // 漏斗：逐關變少，寬度照數值比例。stages = [[名稱, 數值, 說明]]；o.unit 單位；右側自動算出每關留下的比例
  function funnel(s, stages, o = {}) {
    need("funnel", stages, 3, 6);
    stages.forEach(([t, v], i) => { if (!(v > 0) || (i && v > stages[i - 1][1])) throw new Error(`p.${D.n || "?"}：funnel「${t}」的數值要大於 0，而且不能比前一關多`); });
    const a = area(o), n = stages.length, MW = a.w * 0.5, cx = a.x + MW / 2, g = 0.07, h = (a.h - g * (n - 1)) / n, PAL = [C.navy, C.green, C.blue, "3F86CC", C.purple];
    const wd = (i) => Math.max(0.5, MW * stages[Math.min(i, n - 1)][1] / stages[0][1]);
    stages.forEach(([t, v, d], i) => {
      const y = a.y + i * (h + g), w1 = wd(i) / 2, w2 = (i === n - 1 ? wd(i) * 0.86 : lerp(wd(i), wd(i + 1), 0.92)) / 2, col = i === n - 1 ? C.orange : PAL[i];
      shape(s, [[cx - w1, y], [cx + w1, y], [cx + w1, y + h * 0.55, cx + w2, y + h * 0.45, cx + w2, y + h], [cx - w2, y + h], [cx - w2, y + h * 0.45, cx - w1, y + h * 0.55, cx - w1, y], "Z"], col);
      const vt = v.toLocaleString("en-US") + (o.unit ? " " + o.unit : ""), fits = strW(vt, 18, true) < 2 * w2 - 0.1;
      if (fits) T(s, vt, cx - w2, y, 2 * w2, h, { fontSize: 18, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
      const lx = a.x + MW + 0.75, x0 = cx + (w1 + w2) / 2 + 0.06;
      seg(s, x0, y + h / 2, lx - 0.12, y + h / 2, C.faint, 0.75, { dashType: "dash" });
      label(s, lx, y + h / 2 - Math.min(0.34, h / 2), a.w - MW - 2.1, fits ? t : `${t}　${vt}`, d, { h: Math.min(0.95, h) });
      if (i) { T(s, Math.round(v / stages[i - 1][1] * 100) + "%", a.x + a.w - 1.25, y + h / 2 - 0.3, 1.25, 0.4, { fontSize: 20, bold: true, color: i === o.hot ? C.orange : C.blue, align: "right", valign: "middle" });
        T(s, "前一關留下", a.x + a.w - 1.25, y + h / 2 + 0.1, 1.25, 0.2, { fontSize: 9, color: C.grey, align: "right" }); }
    });
  }
  // 流量：左邊的來源分到右邊的去處，帶子粗細照數值。flows = [[左索引, 右索引, 數值, 顏色?]]
  function flow(s, left, right, flows, o = {}) {
    need("flow 左側", left, 1, 6); need("flow 右側", right, 1, 6);
    flows.forEach(([i, j, v]) => { if (!left[i] || !right[j] || !(v > 0)) throw new Error(`p.${D.n || "?"}：flow 的 [${i}, ${j}, ${v}] 索引不存在或數值不大於 0`); });
    const a = area(o), lw = o.labelW || 2.7, x1 = a.x + lw + 0.15, x2 = a.x + a.w - lw - 0.15, total = flows.reduce((q, f) => q + f[2], 0), g = 0.28, PAL = [C.navy, C.blue, C.purple, C.green, C.dim, C.sky];
    const k = (a.h - g * (Math.max(left.length, right.length) - 1)) / total;
    const side = (list, idx) => {
      const sums = list.map((_, i) => flows.filter((f) => f[idx] === i).reduce((q, f) => q + f[2], 0));
      let y = a.y + (a.h - total * k - g * (list.length - 1)) / 2;
      return sums.map((v) => { const r = { y, h: v * k, v, at: y }; y += v * k + g; return r; });
    };
    const A = side(left, 0), B = side(right, 1);
    [...flows].sort((p, q) => p[0] - q[0] || p[1] - q[1]).forEach(([i, j, v, col]) => {
      const h = v * k, ya = A[i].at, yb = B[j].at, m = (x1 + x2) / 2; A[i].at += h; B[j].at += h;
      shape(s, [[x1 + 0.16, ya], [m, ya, m, yb, x2 - 0.16, yb], [x2 - 0.16, yb + h], [m, yb + h, m, ya + h, x1 + 0.16, ya + h], "Z"], col || PAL[i], { tr: col ? 35 : 55 });
    });
    const unit = o.unit ? " " + o.unit : "";
    [[left, A, x1, "right"], [right, B, x2 - 0.16, "left"]].forEach(([list, Q, x, al]) => list.forEach((e, i) => {
      const [t, d, col] = Array.isArray(e) ? e : [e], q = Q[i];
      poly(s, [[x, q.y], [x + 0.16, q.y], [x + 0.16, q.y + q.h], [x, q.y + q.h]], col || (al === "right" ? PAL[i] : C.navy));
      label(s, al === "right" ? a.x : x + 0.3, q.y + q.h / 2 - (d ? 0.3 : 0.13), lw, `${t}　{${q.v.toLocaleString("en-US")}${unit}}`, d, { align: al, h: 0.72 });
    }));
  }
  // 等角堆疊：分層架構。layers（由上到下）= [{ t, d, items: ["元件", …], color }]；層上的小方塊數量＝元件數
  function iso(s, layers, o = {}) {
    need("iso", layers, 2, 5);
    const a = area(o), n = layers.length, cx = a.x + a.w / 2, w = Math.min(4.9, a.w * 0.42), th = 0.2, h = Math.min(w * 0.42, a.h * 0.42), gap = n > 1 ? (a.h - h - th - 0.12) / (n - 1) : 0, PAL = [C.dim, C.orange, C.purple, C.blue, C.green];
    const slab = (x, y, sw, sh, t, col) => {
      poly(s, [[x - sw / 2, y + sh / 2], [x, y + sh], [x, y + sh + t], [x - sw / 2, y + sh / 2 + t]], shade(col, -0.22));
      poly(s, [[x, y + sh], [x + sw / 2, y + sh / 2], [x + sw / 2, y + sh / 2 + t], [x, y + sh + t]], shade(col, -0.4));
      poly(s, [[x, y], [x + sw / 2, y + sh / 2], [x, y + sh], [x - sw / 2, y + sh / 2]], col);
    };
    for (let i = n - 1; i >= 0; i--) {
      const e = layers[i], y = a.y + 0.12 + i * gap, col = e.color || PAL[i], items = e.items || [];
      slab(cx, y, w, h, th, col);
      const m = items.length; if (m > 5) D.warn(`iso「${e.t}」的元件超過 5 個，右側會放不下`);
      items.forEach((_, j) => {               // 沿著前緣由左到右排
        const f = (j + 1) / (m + 1), px = cx + (f - 0.5) * w * 0.8, py = y + h - Math.abs(f - 0.5) * h * 0.8 - 0.3;
        slab(px, py - 0.16, 0.42, 0.18, 0.16, shade(col, 0.45));
      });
      const ly = y + h / 2 + th / 2;
      leader(s, a.x + 3.0, ly, cx - w / 2, ly, C.dim); leader(s, a.x + a.w - 3.0, ly, cx + w / 2, ly, C.dim);
      label(s, a.x, ly - 0.3, 2.9, e.t, e.d, { align: "right", fs: 14, h: Math.min(0.85, gap || 0.85), color: col === C.dim ? C.grey : col });
      if (m) T(s, items.join("\n"), a.x + a.w - 2.9, ly - Math.min(0.5, gap / 2 || 0.5), 2.9, Math.min(1.0, gap || 1), { fontSize: 10.5, color: C.ink, valign: "middle" });
    }
  }
  // 象限：兩個軸定位多個選項，泡泡大小是第三個量。items = [{ t, d, x: 0–1, y: 0–1, size: 1–5, hot }]
  function quadrant(s, axes, items, o = {}) {
    need("quadrant", items, 2, 9);
    const a = area(o), px = a.x + 0.05, pw = a.w - 0.05, ph = a.h - 0.35, by = a.y + ph;
    // 右上角的目標區：一圈一圈往外淡
    [[0.95, 75], [0.7, 65], [0.42, 50]].forEach(([k, tr]) => { const R = k * ph, z = 0.5523 * R, x = px + pw, y = a.y, RX = R * 1.55, zx = 0.5523 * RX;
      shape(s, [[x, y], [x - RX, y], [x - RX, y + z, x - zx, y + R, x, y + R], "Z"], "BBD6F0", { tr }); });
    seg(s, px, by, px + pw, by, C.navy, 1.5, { endArrowType: "triangle" }); seg(s, px, by, px, a.y, C.navy, 1.5, { endArrowType: "triangle" });
    seg(s, px + pw / 2, a.y + 0.1, px + pw / 2, by, C.faint, 0.75, { dashType: "dash" }); seg(s, px, a.y + ph / 2, px + pw - 0.1, a.y + ph / 2, C.faint, 0.75, { dashType: "dash" });
    const ax = { fontSize: 10.5, bold: true, color: C.grey, valign: "middle" };
    T(s, axes.x[0], px, by + 0.08, 3, 0.25, ax); T(s, axes.x[1], px + pw - 3, by + 0.08, 3, 0.25, Object.assign({ align: "right" }, ax));
    T(s, axes.y[1], px + 0.14, a.y, 2.4, 0.25, ax); T(s, axes.y[0], px + 0.14, by - 0.32, 2.4, 0.25, ax);
    if (o.goal) T(s, o.goal, px + pw - 2.6, a.y + 0.08, 2.5, 0.26, { fontSize: 10.5, bold: true, color: C.blue, align: "right" });
    items.forEach((e) => {
      const r = 0.14 + (e.size || 2) * 0.09, x = px + e.x * pw, y = by - e.y * ph, col = e.color || (e.hot ? C.orange : C.blue), flip = x + r + 2.3 > px + pw, lw = 2.1;
      if (e.x < 0 || e.x > 1 || e.y < 0 || e.y > 1) throw new Error(`p.${D.n || "?"}：quadrant「${e.t}」的 x、y 要在 0–1 之間`);
      disc(s, x, y, r, col, { tr: e.hot ? 0 : 20, line: "FFFFFF", lw: 1.5 });
      label(s, flip ? x - r - 0.1 - lw : x + r + 0.1, y - (e.d ? 0.28 : 0.13), lw, e.t, e.d, { align: flip ? "right" : "left", h: 0.7, dfs: 10, color: e.hot ? C.orange : C.navy });
    });
  }
  // 橋：從現況走到目標，中間要做哪幾件事。from/to = [標題, 說明]；works = [[標題, 說明]] 2–5 件；o.gap 是橋下的風險
  function bridge(s, from, to, works, o = {}) {
    need("bridge", works, 2, 5);
    const a = area(o), b = a.y + a.h, dy = a.y + a.h * 0.46, cw = 2.35, xl = a.x + cw, xr = a.x + a.w - cw, n = works.length, sw = (xr - xl) / n, top = a.y + 0.2;
    const wave = spline(Array.from({ length: 11 }, (_, i) => [lerp(xl - 0.5, xr + 0.5, i / 10), b - 0.42 + (i % 2 ? 0.05 : -0.05)]), 5);
    poly(s, [...wave, [xr + 0.5, b], [xl - 0.5, b]], "D8E7F6");
    poly(s, [[a.x, dy], [xl, dy], [xl - 0.12, dy + 0.7], [xl - 0.3, dy + 1.1], [xl - 0.22, dy + 1.7], [xl - 0.45, b], [a.x, b]], C.grey);
    poly(s, [[xl, dy], [xl - 0.12, dy + 0.7], [xl - 0.3, dy + 1.1], [xl - 0.22, dy + 1.7], [xl - 0.45, b], [xl - 0.8, b], [xl - 0.55, dy + 0.9], [xl - 0.4, dy]], shade(C.grey, -0.25));
    poly(s, [[a.x + a.w, dy], [xr, dy], [xr + 0.15, dy + 0.6], [xr + 0.28, dy + 1.2], [xr + 0.2, dy + 1.8], [xr + 0.45, b], [a.x + a.w, b]], C.blue);
    poly(s, [[xr, dy], [xr + 0.15, dy + 0.6], [xr + 0.28, dy + 1.2], [xr + 0.2, dy + 1.8], [xr + 0.45, b], [xr + 0.8, b], [xr + 0.6, dy + 0.9], [xr + 0.42, dy]], shade(C.blue, -0.25));
    // 主纜與吊索
    const t1 = xl + 0.1, t2 = xr - 0.1, sag = (x) => top + 0.05 + (dy - top - 0.3) * (1 - ((x - (t1 + t2) / 2) / ((t2 - t1) / 2)) ** 2);
    const N = 26, cab = Array.from({ length: N + 1 }, (_, i) => { const x = lerp(t1, t2, i / N); return [x, sag(x)]; });
    cab.forEach(([x, y], i) => { if (i % 2 === 0 && i && i < N) seg(s, x, y, x, dy, C.faint, 0.75); });
    curve(s, cab.filter((_, i) => i % 2 === 0), C.navy, 2.25);
    seg(s, t1, top + 0.05, a.x + 0.9, dy, C.navy, 2.25); seg(s, t2, top + 0.05, a.x + a.w - 0.9, dy, C.navy, 2.25);
    [t1, t2].forEach((x) => poly(s, [[x - 0.07, top], [x + 0.07, top], [x + 0.1, dy + 0.1], [x - 0.1, dy + 0.1]], C.navy));
    poly(s, [[xl - 0.1, dy - 0.02], [xr + 0.1, dy - 0.02], [xr + 0.1, dy + 0.14], [xl - 0.1, dy + 0.14]], C.navy);
    works.forEach(([t, d], i) => {
      const x = xl + sw * (i + 0.5);
      dot(s, x, dy + 0.06, 0.21, i + 1, i === o.hot ? C.orange : C.blue, { line: "FFFFFF", lw: 1.5 });
      label(s, x - sw / 2 + 0.12, dy + 0.36, sw - 0.24, t, d, { align: "center", h: 1.2 });
    });
    [[from, a.x + 0.15, C.grey], [to, xr + 0.75, C.blue]].forEach(([[t, d], x]) => label(s, x, dy + 0.35, 1.5, t, d, { color: "FFFFFF", dcolor: "FFFFFF", fs: 15, h: 1.85 }));
    if (o.gap) T(s, o.gap, xl, b - 0.34, xr - xl, 0.28, { fontSize: 10.5, bold: true, color: C.green, align: "center", valign: "middle" });
  }
  // 大字頁：左邊深藍曲面放一個關鍵數字，右邊沿著曲線排 2–4 個重點。取代 head()，整頁滿版
  function hero(n, { kicker, big, unit, title, sub, points, source }) {
    need("hero 的重點", points, 2, 4);
    const s = track(D.pres.addSlide({ masterName: "CONTENT", sectionTitle: D.slides[n - 1].section }), "hero");
    const edge = (y) => 6.1 + 0.95 * Math.sin((y / H) * Math.PI);
    const side = (dx) => Array.from({ length: 31 }, (_, i) => { const y = H * i / 30; return [edge(y) + dx, y]; });
    poly(s, [[0, 0], ...side(0.32), [0, H]], C.blueTint); poly(s, [[0, 0], ...side(0.14), [0, H]], C.blue); poly(s, [[0, 0], ...side(0), [0, H]], C.navy);
    T(s, kicker, 0.8, 0.8, 5, 0.3, { fontSize: 12.5, bold: true, color: C.sky, valign: "middle" });
    const max = Math.floor(5.2 / strW(big, 1, true)), fs = Math.min(130, max);
    T(s, big, 0.8, 1.45, 5.6, 2.1, { fontSize: fs, bold: true, color: "FFFFFF", valign: "middle", lint: false });
    if (unit) T(s, unit, 0.85, 3.6, 5.4, 0.4, { fontSize: 18, bold: true, color: C.amber, valign: "middle" });
    T(s, runs(title, { bold: true, color: "FFFFFF" }, C.sky), 0.85, 4.2, 5.3, 1.0, { fontSize: 22, bold: true });
    if (sub) T(s, sub, 0.85, 5.3, 5.0, 0.8, { fontSize: 12, color: C.mist });
    if (source) T(s, source, 0.85, 6.75, 4.9, 0.26, { fontSize: 9.5, color: C.mist });
    const m = points.length;
    points.forEach(([t, d, ic], i) => {
      const y = H / 2 + (i - (m - 1) / 2) * Math.min(1.65, 5.2 / m), x = edge(y) + 0.14;
      disc(s, x, y, 0.36, i === 0 ? C.orange : C.blue, { line: "FFFFFF", lw: 2.5 });
      if (ic) icon(s, ic, x - 0.19, y - 0.19, 0.38, "white"); else T(s, String(i + 1), x - 0.36, y - 0.36, 0.72, 0.72, { fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
      label(s, x + 0.62, y - 0.32, 12.77 - x - 0.62, t, d, { fs: 17, dfs: 12, h: 1.15 });
    });
    T(s, `${n} / ${D.total}`, W - 2.56, 7.06, 2, 0.3, { fontSize: 9.5, color: C.dim, align: "right", valign: "middle" });
    return s;
  }
  return { shape, poly, svgPath, disc, dot, spline, ribbon, curve, ringSeg, label, leader, pin, flag,
    road, arch, iceberg, climb, hub, cycle, funnel, flow, iso, quadrant, bridge, hero };
};
