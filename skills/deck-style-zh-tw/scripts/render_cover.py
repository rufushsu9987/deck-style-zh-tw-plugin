"""3D 算圖封面：把簡報內容做成玻璃、發光體與光束的場景（Blender Cycles）。

    python render_cover.py spec.json cover3d.png        # pip install bpy（Python 版本要對得上 bpy 的 wheel）
    blender -b -P render_cover.py -- spec.json cover3d.png     # 已安裝 Blender 時

輸出 cover3d.png（1920×1080 背景，沒有字）與 cover3d.labels.json（每個標籤在畫面上的位置）。
lib.js 的 cover({ render: "cover3d.png" }) 會把標籤疊成可以編輯的 PowerPoint 文字。
spec.json 的格式見 references/compositions.md「3D 算圖封面」；--draft 用低解析度快速看構圖。
"""
import json, math, os, sys
try:
    import bpy
except ImportError:
    sys.exit("缺少 Blender。請執行 pip install bpy（目前的 wheel 需要 Python 3.13），或安裝 Blender 後用 blender -b -P render_cover.py -- spec.json out.png")
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

BLUE, SKY, ICE, ORANGE, AMBER = (0.012, 0.13, 0.62), (0.10, 0.42, 1.0), (0.62, 0.84, 1.0), (1.0, 0.27, 0.05), (1.0, 0.52, 0.20)
LABELS = []


# ── 材質 ──
def principled(name, color, rough=0.3, metal=0.0, trans=0.0, ior=1.45, emit=None, power=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal; b.inputs["Transmission Weight"].default_value = trans; b.inputs["IOR"].default_value = ior
    b.inputs["Coat Weight"].default_value = coat
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = power
    return m


def glass(tint=BLUE, glow=0.05, rough=0.04): return principled("glass", tuple(0.35 + 0.65 * min(1, c * 1.5) for c in tint), rough, trans=0.98, ior=1.32, emit=tint, power=glow * 2.2, coat=0.5)
def light(color, power): return principled("light", (0, 0, 0), 0.5, emit=color, power=power if min(color) > 0.6 else power * 0.55)   # 有顏色的光太強會洗成白色
def dark(): return principled("dark", (0.008, 0.012, 0.025), 0.28, metal=0.6, coat=0.6)


# ── 形狀 ──
def _spline(cu, pts):
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for p, (x, y) in zip(sp.points, pts): p.co = (x, y, 0, 1)


def rounded(w, h, r, cx=0, cy=0, n=8):
    r = max(0.001, min(r, w / 2 - 0.001, h / 2 - 0.001)); out = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); out.append((cx + sx * (w / 2 - r) + r * math.cos(a), cy + sy * (h / 2 - r) + r * math.sin(a)))
    return out


def plate(outer, holes, depth, mat, loc, rot=(math.pi / 2, 0, 0), bevel=0.018):
    """平面輪廓（可挖洞）擠出厚度；預設站立、面向鏡頭"""
    cu = bpy.data.curves.new("plate", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.extrude = depth / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 4; cu.offset = -bevel
    _spline(cu, outer)
    for h in holes: _spline(cu, h)
    ob = bpy.data.objects.new("plate", cu); ob.location = loc; ob.rotation_euler = rot; cu.materials.append(mat)
    bpy.context.collection.objects.link(ob); return ob


def box(size, loc, mat, rot=(0, 0, 0), bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); ob = bpy.context.object
    ob.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel: m = ob.modifiers.new("b", "BEVEL"); m.width = min(bevel, min(size) * 0.45); m.segments = 4; bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat); return ob


def sphere(r, loc, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=64, ring_count=32); ob = bpy.context.object
    bpy.ops.object.shade_smooth(); ob.data.materials.append(mat); return ob


def tube(pts, r, mat, cyclic=False, beam=False):
    cu = bpy.data.curves.new("tube", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = cyclic
    for p, c in zip(sp.points, pts): p.co = (*c, 1)
    ob = bpy.data.objects.new("tube", cu); ob["set"] = int(beam); cu.materials.append(mat); bpy.context.collection.objects.link(ob); return ob


def area(loc, target, size, color, power):
    d = bpy.data.lights.new("area", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.color = color; d.energy = power
    ob = bpy.data.objects.new("area", d); ob.location = loc; ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    ob.visible_camera = False; ob.visible_glossy = False; bpy.context.collection.objects.link(ob); return ob


def label(text, loc, size=1.0, tone="white", align="center"):
    LABELS.append((str(text), Vector(loc), size, tone, align))


# ── 共用環境：深藍空間、反光地板、左側留暗給標題 ──
def stage(cam, target, lens=42, shift=-0.17):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND"); bg.inputs[0].default_value = (0.006, 0.03, 0.10, 1); bg.inputs[1].default_value = 1.0
    bpy.ops.mesh.primitive_plane_add(size=120); bpy.context.object.data.materials.append(principled("floor", (0.004, 0.012, 0.04), 0.23, coat=0.3))
    # 後牆：主角後方一圈藍色光暈，也讓玻璃與地板有東西可以反射
    bpy.ops.mesh.primitive_plane_add(size=2, location=(5, 24, 8), rotation=(math.pi / 2, 0, 0)); wl = bpy.context.object; wl.scale = (60, 40, 1)
    m = principled("wall", (0.002, 0.008, 0.03), 0.9, emit=(0.006, 0.075, 0.36), power=1.0); wl.data.materials.append(m); nt = m.node_tree
    tc, mp, gr, mu = (nt.nodes.new("ShaderNode" + k) for k in ("TexCoord", "Mapping", "TexGradient", "Math")); gr.gradient_type = "QUADRATIC_SPHERE"
    mp.inputs["Scale"].default_value = (2.4, 3.6, 1); mu.operation = "MULTIPLY_ADD"; mu.inputs[1].default_value = 1.0; mu.inputs[2].default_value = 0.05
    nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], gr.inputs[0]); nt.links.new(gr.outputs["Fac" if "Fac" in gr.outputs else 1], mu.inputs[0])
    nt.links.new(mu.outputs[0], next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED").inputs["Emission Strength"])
    for o in list(bpy.context.scene.objects): o["set"] = 1                                # 佈景不算進取景範圍
    c = bpy.data.cameras.new("c"); c.lens = lens; c.shift_x = shift; ob = bpy.data.objects.new("c", c)
    ob.location = cam; ob.rotation_euler = (Vector(target) - Vector(cam)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(ob); bpy.context.scene.camera = ob


def names(spec, key, lo, hi):
    v = spec.get(key)
    if not isinstance(v, list) or not lo <= len(v) <= hi: sys.exit(f"{spec['kind']} 的 {key} 需要 {lo}–{hi} 項")
    return v


# ── 場景 ──
def gates(spec):
    """光束穿過一道道玻璃關卡；給 against 時，右後方多一排發光門框當對照"""
    N = names(spec, "stages", 2, 6); G = spec.get("against") or []; n = len(N)
    if len(G) > 5: sys.exit("gates 的 against 最多 5 項")
    stage((0.3, -7.0, 2.75), (0.8, 0, 1.6), 34, -0.2)
    k = min(1, 3.6 / n); rz = math.radians(-12); dx, dy = -0.95 * k, 1.9 * k; hole = 0.34; ring = light(ICE, 3.0); P = []
    for i, t in enumerate(N):
        x, y = 1.75 + dx * i, -1.9 + dy * i; P.append((x, y)); rot = (math.pi / 2, 0, rz)
        plate(rounded(2.0, 2.6, 0.05), [rounded(hole, hole, 0.02)], 0.10, glass(), (x, y, 1.34), rot)
        plate(rounded(hole + 0.07, hole + 0.07, 0.02), [rounded(hole + 0.02, hole + 0.02, 0.015)], 0.12, ring, (x, y, 1.34), rot, 0.004)
        label(t, (x - 0.62, y - 0.1, 2.28), 1.0)
    a = Vector((P[0][0], P[0][1], 1.34)); b = Vector((P[-1][0], P[-1][1], 1.34)); d = (b - a).normalized()
    tube([a - d * 7, b + d * 0.6], 0.045, light((0.72, 0.88, 1.0), 12), beam=True)
    for i, t in enumerate(G):
        x, y = 4.6 - 0.42 * i, 0.3 + 2.2 * i
        plate(rounded(2.1, 3.0, 0.03), [rounded(1.6, 2.74, 0.02, 0, -0.15)], 0.42, dark(), (x, y, 1.5), (math.pi / 2, 0, rz))
        s = light(ORANGE, 9); c, q = math.cos(rz), math.sin(rz); f = lambda u, z: (x + u * c + 0.2 * q, y + u * q - 0.2 * c, z)
        tube([f(-0.76, 0.03), f(-0.76, 2.68), f(0.76, 2.68), f(0.76, 0.03)], 0.02, s)
        if t: label(t, (x - 0.1, y - 0.3, 2.3), 0.85, "orange")
    area((-1, -3, 6), (1.5, 1, 1), (5, 2), SKY, 500); area((0, 9, 5), (1, 0, 1), (7, 3), (0.05, 0.25, 1.0), 900)
    if G: area((8, 4, 4), (3.5, 0, 1), (3, 3), ORANGE, 380)


def stack(spec):
    """懸浮的玻璃層，中央一道光柱貫穿。layers 由上到下"""
    N = names(spec, "layers", 2, 6); n = len(N); stage((0.2, -10.2, 5.0), (0.5, 0, 1.75), 42, -0.2)
    gap = min(0.95, 3.3 / (n - 1)); rz = math.radians(38); cx = 1.55
    for i, t in enumerate(N):
        z = 0.42 + gap * (n - 1 - i); top = i == 0; col = ORANGE if top else BLUE
        plate(rounded(2.7, 2.7, 0.14), [rounded(0.42, 0.42, 0.05)], 0.13, glass(col, 0.1 if top else 0.05), (cx, 0, z), (0, 0, rz))
        plate(rounded(2.62, 2.62, 0.13), [rounded(2.58, 2.58, 0.12)], 0.012, light(ORANGE if top else SKY, 5 if top else 3), (cx, 0, z + 0.075), (0, 0, rz), 0.002)
        for u, v in ((-0.8, -0.8), (0.8, -0.8), (0.8, 0.8), (-0.8, 0.8)):
            q = Vector((u * math.cos(rz) - v * math.sin(rz), u * math.sin(rz) + v * math.cos(rz), 0)); box((0.3, 0.3, 0.12 + 0.08 * ((i + int(u > 0)) % 3)), (cx + q.x, q.y, z + 0.14), dark(), (0, 0, rz))
        label(t, (cx + 2.25, -0.2, z + 0.02), 1.15, "orange" if top else "white", "left")
    tube([(cx, 0, 0.0), (cx, 0, 6.5)], 0.055, light((0.72, 0.88, 1.0), 12), beam=True)
    area((-2, -4, 7), (cx, 0, 1.5), (5, 3), SKY, 650); area((1, 7, 4), (cx, 0, 1), (7, 3), (0.05, 0.25, 1.0), 900); area((6, 1, 6), (cx, 0, 2), (2, 2), ORANGE, 260)


def core(spec):
    """發光核心與環繞的玻璃方塊，地面光路相連。center、nodes"""
    N = names(spec, "nodes", 3, 7); n = len(N); stage((0.2, -10.2, 5.2), (0.5, 0, 1.0), 42, -0.2); cx, cy = 1.75, 0.3
    box((1.5, 1.5, 1.5), (cx, cy, 1.0), glass(BLUE, 0.04), (0, 0, math.radians(28)), 0.08); sphere(0.42, (cx, cy, 1.0), light((0.25, 0.55, 1.0), 6))
    box((2.1, 2.1, 0.12), (cx, cy, 0.06), dark(), (0, 0, math.radians(28)))
    for i, t in enumerate(N):
        a = math.radians(-62 + 360 * i / n); x, y = cx + 2.75 * math.cos(a), cy + 2.9 * math.sin(a); hot = i == 0; col = ORANGE if hot else SKY
        box((0.86, 0.86, 0.86), (x, y, 0.55), glass(ORANGE if hot else BLUE, 0.08), (0, 0, a), 0.06); box((0.3, 0.3, 0.3), (x, y, 0.55), light(col, 7), (0, 0, a + 0.6))
        d = Vector((cx - x, cy - y, 0)).normalized(); tube([(x + d.x * 0.5, y + d.y * 0.5, 0.03), (cx - d.x * 1.1, cy - d.y * 1.1, 0.03)], 0.022, light(col, 8))
        label(t, (x, y - 0.75, -0.1) if y < cy - 1 else (x, y, 1.42), 1.0, "orange" if hot else "white")   # 前排標在方塊下方，避開光路
    if spec.get("center"): label(spec["center"], (cx, cy, 2.25), 1.35)
    area((-2, -5, 7), (cx, 0, 0.5), (5, 3), SKY, 600); area((1, 8, 4), (cx, 0, 1), (7, 3), (0.05, 0.25, 1.0), 900)


def bars(spec):
    """高度照數值的玻璃柱，內有光芯，最後一根是橘色。points = [[標籤, 數值]]"""
    N = names(spec, "points", 3, 8); v = [p[1] for p in N]; mx = max(v); n = len(N)
    if min(v) < 0 or mx <= 0: sys.exit("bars 的數值要是 0 以上")
    stage((0.0, -10.4, 3.0), (0.5, 0, 1.7), 42, -0.2); st = min(0.95, 5.0 / n); w = st * 0.66
    for i, (t, q) in enumerate(N):
        x, y = 4.05 - st * (n - 1 - i), -0.9 + 0.3 * (n - 1 - i); h = max(0.02, 3.1 * q / mx); hot = i == n - 1; col = ORANGE if hot else SKY
        ph = 0.42; box((w * 1.12, w * 1.12, ph), (x, y, ph / 2), dark(), (0, 0, math.radians(-14)), 0.02)      # 底座放標籤
        box((w, w, h), (x, y, ph + h / 2 + 0.02), glass(ORANGE if hot else BLUE, 0.07), (0, 0, math.radians(-14)), 0.035)
        if h > 0.4: box((w * 0.2, w * 0.2, h - 0.24), (x, y, ph + h / 2 + 0.02), light(col, 9 if hot else 4), (0, 0, math.radians(-14)), 0.02)
        label(t, (x - w * 0.1, y - w * 0.62, ph / 2), 0.85)
        if i in (0, n - 1): label(f"{q:,}{spec.get('unit', '')}", (x, y, ph + h + 0.28), 1.6 if hot else 0.95, "orange" if hot else "white")
    area((-2, -5, 7), (2, 0, 1), (5, 3), SKY, 600); area((1, 8, 4), (2, 0, 1), (7, 3), (0.05, 0.25, 1.0), 900); area((7, -2, 5), (4, 0, 2), (2, 2), ORANGE, 260)


def steps(spec):
    """一階階往上，頂端是發光的門。levels 由下到上，最後一個是目標"""
    N = names(spec, "levels", 2, 5); n = len(N); stage((-0.2, -10.2, 3.6), (0.5, 0, 1.75), 42, -0.2); st = min(1.25, 5.2 / n); up = min(0.55, 1.7 / n)
    for i, t in enumerate(N):
        x, y, h = 3.6 - st * (n - 1 - i), -0.6 + 0.55 * i, up * (i + 1); last = i == n - 1
        box((st * 0.98, 2.4, h), (x, y, h / 2), dark(), (0, 0, 0), 0.02); box((st * 0.98, 2.4, 0.07), (x, y, h + 0.04), glass(ORANGE if last else BLUE, 0.08), (0, 0, 0), 0.02)
        box((st * 0.94, 0.025, 0.025), (x, y - 1.21, h + 0.02), light(ORANGE if last else SKY, 8), (0, 0, 0), 0)
        if last:
            plate(rounded(st * 0.9, 2.0, 0.03), [rounded(st * 0.9 - 0.24, 1.88, 0.02, 0, -0.08)], 0.3, dark(), (x, y + 0.4, h + 1.06))
            u = st * 0.45 - 0.13; tube([(x - u, y + 0.24, h + 0.08), (x - u, y + 0.24, h + 1.9), (x + u, y + 0.24, h + 1.9), (x + u, y + 0.24, h + 0.08)], 0.022, light(ORANGE, 11))
            box((2 * u, 0.02, 1.8), (x, y + 0.52, h + 1.0), light((1.0, 0.42, 0.14), 1.6), (0, 0, 0), 0); label(t, (x, y + 0.2, h + 2.3), 1.35, "orange")
        else: label(t, (x, y - 1.25, h - 0.24 if up > 0.4 else h - up / 2), 0.95)
    area((-3, -5, 7), (2, 0, 1), (5, 3), SKY, 700); area((0, 8, 4), (2, 0, 1), (7, 3), (0.05, 0.25, 1.0), 900)


def ring(spec):
    """立體光環，每一步是環上的玻璃牌。steps、center"""
    N = names(spec, "steps", 3, 6); n = len(N); stage((0.2, -10.2, 4.8), (0.5, 0, 1.0), 42, -0.2); cx, cy, R = 1.75, 0.2, 2.45
    P = lambda a, r=R: (cx + r * math.cos(a), cy + r * math.sin(a))
    circ = lambda r: [(r * math.cos(math.tau * i / 128), r * math.sin(math.tau * i / 128)) for i in range(128)]
    plate(circ(R + 0.34), [circ(R - 0.34)], 0.14, dark(), (cx, cy, 0.1), (0, 0, 0)); plate(circ(R - 0.42), [], 0.05, glass(BLUE, 0.04), (cx, cy, 0.08), (0, 0, 0))
    a0 = math.radians(-60); da = math.tau / n
    for i, t in enumerate(N):
        a = a0 - i * da; hot = i == 0; col = ORANGE if hot else SKY; x, y = P(a)
        tube([(*P(a - 0.16 - (da - 0.32) * k / 40), 0.2) for k in range(41)], 0.035, light(col, 9))
        plate(rounded(0.95, 1.15, 0.07), [], 0.1, glass(ORANGE if hot else BLUE, 0.09), (x, y, 0.8), (math.pi / 2, 0, math.radians(-8))); box((0.95, 0.12, 0.03), (x, y, 0.2), light(col, 8), (0, 0, math.radians(-8)), 0)
        label(t, (x, y - 0.1, 0.84), 1.0)
    sphere(0.3, (cx, cy, 0.62), light((0.45, 0.72, 1.0), 9))
    if spec.get("center"): label(spec["center"], (cx, cy, 1.22), 1.35)
    area((-2, -5, 7), (cx, 0, 0.5), (5, 3), SKY, 600); area((1, 8, 4), (cx, 0, 1), (7, 3), (0.05, 0.25, 1.0), 900)


def prism(spec):
    """幾道光進入玻璃稜鏡，匯成一道。sources、to"""
    N = names(spec, "sources", 2, 6); n = len(N); stage((0.0, -10.2, 3.2), (0.5, 0, 1.6), 42, -0.2); cx = 2.35; gap = min(0.85, 4.2 / n); z0 = max(1.5, gap * (n - 1) / 2 + 0.25)
    tri = [(1.25 * math.cos(math.radians(90 + 120 * i)), 1.25 * math.sin(math.radians(90 + 120 * i)) - 0.1) for i in range(3)]
    plate(tri, [], 1.1, glass(BLUE, 0.03, 0.02), (cx, 0, z0), (math.pi / 2, 0, math.radians(-16)), 0.04)
    pal = [SKY, ORANGE, (0.35, 0.3, 1.0), AMBER, (0.1, 0.75, 0.9), ICE]
    for i, t in enumerate(N):
        z = z0 + (0.5 * (n - 1) - i) * gap; y = -0.3 + 0.35 * i
        box((0.34, 0.34, 0.34), (-1.45, y, z), glass(pal[i], 0.08), (0, 0, 0.5), 0.03); sphere(0.08, (-1.45, y, z), light(pal[i], 12))
        tube([(-1.45, y, z), (cx - 0.1, 0, z0 + (z - z0) * 0.12)], 0.028, light(pal[i], 9)); label(t, (-1.45, y - 0.1, z + 0.3), 0.85)
    tube([(cx, 0, z0), (cx + 6, -1.6, z0 + 0.15)], 0.075, light((0.8, 0.92, 1.0), 13), beam=True); label(spec.get("to", ""), (cx + 0.05, -0.3, z0 + 1.6), 1.4)
    area((-2, -5, 7), (1.5, 0, 1), (5, 3), SKY, 550); area((1, 8, 4), (2, 0, 1), (7, 3), (0.05, 0.25, 1.0), 1000)


SCENES = {"gates": gates, "stack": stack, "core": core, "bars": bars, "steps": steps, "ring": ring, "prism": prism}


# ── 輸出 ──
REGION = {"gates": (0.47, 1.05, 0.22, 0.90), "steps": (0.45, 0.93, 0.12, 0.88), "prism": (0.46, 0.93, 0.16, 0.82)}   # 主角在畫面上的範圍；gates 讓門框稍微出血
def fit(sc, region):
    """自動取景：不論項目多寡，主角都放進畫面右側，左側留給標題"""
    cam = sc.camera; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); pts = [p for _, p, *_ in LABELS]
    for o in sc.objects:
        if o.type in ("MESH", "CURVE") and not o.get("set"): e = o.evaluated_get(dg); me = e.to_mesh(); pts += [e.matrix_world @ v.co for v in list(me.vertices)[::3]]; e.to_mesh_clear()
    x0, x1, y0, y1 = region
    for _ in range(6):
        q = [world_to_camera_view(sc, cam, p) for p in pts]; a, b = min(c.x for c in q), max(c.x for c in q); c_, d = 1 - max(c.y for c in q), 1 - min(c.y for c in q)
        k = min((x1 - x0) / (b - a), (y1 - y0) / (d - c_)); cam.data.lens *= k
        bpy.context.view_layer.update(); q = [world_to_camera_view(sc, cam, p) for p in pts]; a, b = min(c.x for c in q), max(c.x for c in q); c_, d = 1 - max(c.y for c in q), 1 - min(c.y for c in q)
        cam.data.shift_x += (a + b) / 2 - (x0 + x1) / 2; cam.data.shift_y += ((y0 + y1) / 2 - (c_ + d) / 2) * 9 / 16; bpy.context.view_layer.update()


def bloom(sc):
    """發光處加一點光暈。各版 Blender 的合成器介面不同，做不到時略過，不影響算圖"""
    try:
        if hasattr(sc, "compositing_node_group"):
            t = bpy.data.node_groups.new("comp", "CompositorNodeTree"); sc.compositing_node_group = t
            t.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor"); out = t.nodes.new("NodeGroupOutput")
        else:
            sc.use_nodes = True; t = sc.node_tree; t.nodes.clear(); out = t.nodes.new("CompositorNodeComposite")
        r = t.nodes.new("CompositorNodeRLayers"); g = t.nodes.new("CompositorNodeGlare")
        if "Type" in g.inputs: g.inputs["Type"].default_value = "Bloom"
        else: g.glare_type = "BLOOM"
        for k, v in (("Threshold", 1.2), ("Strength", 0.35), ("Size", 0.55)):
            if k in g.inputs: g.inputs[k].default_value = v
        t.links.new(r.outputs[0], g.inputs[0]); t.links.new(g.outputs[0], out.inputs[0])
    except Exception as e: print("略過光暈：", e)


def main(argv):
    draft = "--draft" in argv; argv = [a for a in argv if a != "--draft"]
    if len(argv) != 2: sys.exit("用法：python render_cover.py spec.json out.png [--draft]")
    spec = json.load(open(argv[0], encoding="utf-8")); out = os.path.abspath(argv[1])
    if spec.get("kind") not in SCENES: sys.exit(f"沒有「{spec.get('kind')}」這種場景；可用：{'、'.join(SCENES)}")
    SCENES[spec["kind"]](spec)
    sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = 1920, 1080; fit(sc, REGION.get(spec["kind"], (0.45, 0.965, 0.13, 0.88))); sc.render.engine = "CYCLES"; cy = sc.cycles
    cy.samples = 12 if draft else spec.get("samples", 64); cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03; cy.use_denoising = True; cy.max_bounces = 14; cy.transmission_bounces = 12; cy.sample_clamp_indirect = 6; cy.caustics_refractive = False
    sc.render.resolution_percentage = 34 if draft else 100
    for v in ("AgX", "Filmic", "Standard"):
        try: sc.view_settings.view_transform = v; break
        except TypeError: pass
    try: sc.view_settings.look = "AgX - Medium High Contrast"
    except TypeError: pass
    bloom(sc)
    sc.render.image_settings.file_format = "JPEG" if out.lower().endswith((".jpg", ".jpeg")) else "PNG"; sc.render.image_settings.quality = 90; sc.render.filepath = out; bpy.context.view_layer.update()
    items = []
    for text, p, size, tone, align in LABELS:
        c = world_to_camera_view(sc, sc.camera, p)
        items.append({"text": text, "x": round(c.x, 4), "y": round(1 - c.y, 4), "scale": round(size * 9 / c.z * sc.camera.data.lens / 42, 3), "tone": tone, "align": align})
    json.dump({"kind": spec["kind"], "labels": items}, open(os.path.splitext(out)[0] + ".labels.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    bpy.ops.render.render(write_still=True); print("wrote", out)


if __name__ == "__main__":
    main(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:])
