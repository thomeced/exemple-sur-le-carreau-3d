"""Construit un candidat à partir d'une base Quaternius : vêtements tirés du corps, cheveux, pose, rendus, export GLB.

Usage (voir README.md) :
  blender -b -P candidat_blender.py -- fiches/amy.json      (Blender installé)
  python3 candidat_blender.py fiches/amy.json               (module bpy : pip install bpy, Python 3.13)
Le pack Quaternius « Universal Base Characters » n'est pas dans le dépôt : chemin dans la fiche (« pack »),
dans la variable QUATERNIUS_PACK, ou dossier « Universal Base Characters[Standard] » à côté de ce script."""
import bpy, bmesh, json, sys, math, os
from mathutils import Matrix, Vector

FICHE = os.path.abspath(sys.argv[-1])
F = json.load(open(FICHE, encoding="utf-8"))
ICI = os.path.dirname(os.path.abspath(__file__))
PACK = F.get("pack") or os.environ.get("QUATERNIUS_PACK") or os.path.join(ICI, "Universal Base Characters[Standard]")
NOM = os.path.splitext(os.path.basename(FICHE))[0]
OUT = F.get("out") or os.path.join(ICI, "sortie", NOM)
if F.get("glb") and not os.path.isabs(F["glb"]): F["glb"] = os.path.join(OUT, F["glb"])
os.makedirs(OUT, exist_ok=True)
fem = F["g"] == "f"

bpy.ops.wm.read_factory_settings(use_empty=True)
base = "Superhero_Female_FullBody" if fem else "Superhero_Male_FullBody"
bpy.ops.import_scene.gltf(filepath=f"{PACK}/Base Characters/Godot - UE/{base}.gltf")
for o in list(bpy.data.objects):
    if o.name.startswith("Icosphere"):
        bpy.data.objects.remove(o)
arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
body = [o for o in bpy.data.objects if o.type == "MESH" and o.name.lower().startswith("superhero")][0]
B = {b.name: (arm.matrix_world @ b.head_local) for b in arm.data.bones}

# ---------- matériaux ----------
def mat(name, color, rough=.85, sheen=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*hexrgb(color), 1)
    p.inputs["Roughness"].default_value = rough
    return m

def hexrgb(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]

# teinte de peau : texture claire multipliée par une couleur (Three.js fera pareil avec material.color)
bm_ = body.active_material
nt = bm_.node_tree
img = [n for n in nt.nodes if n.type == "TEX_IMAGE" and "BaseColor" in n.image.name or (n.type == "TEX_IMAGE" and "Dark" in n.image.name)]
light = f"{PACK}/Base Characters/Textures/T_Superhero_{'Female_Light_BaseColor' if fem else 'Male_Ligh'}.png"
for n in nt.nodes:
    if n.type == "TEX_IMAGE" and ("Dark" in n.image.name or "BaseColor" in n.image.name):
        n.image = bpy.data.images.load(light)
        mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1
        mix.inputs[7].default_value = (*hexrgb(F["peau"]), 1)
        out = [l.to_socket for l in n.outputs["Color"].links]
        for l in list(n.outputs["Color"].links): nt.links.remove(l)
        nt.links.new(n.outputs["Color"], mix.inputs[6])
        for s in out: nt.links.new(mix.outputs[2], s)

# ---------- proportions : bras moins musclés (base « superhero » → silhouette ordinaire) ----------
def bake_pose(scales):
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="POSE")
    for b in arm.data.bones:
        if b.name.startswith(("hand_", "thumb", "index", "middle", "ring", "pinky")): b.inherit_scale = "NONE"
    for n, sc_ in scales.items():
        arm.pose.bones[n].scale = sc_
    bpy.ops.object.mode_set(mode="OBJECT")
    for o in [o for o in bpy.data.objects if o.type == "MESH" and o.parent == arm and o.parent_type == "OBJECT"]:
        bpy.context.view_layer.objects.active = o
        m = [m for m in o.modifiers if m.type == "ARMATURE"][0]; name = m.name
        bpy.ops.object.modifier_apply(modifier=name)
        nm = o.modifiers.new("Armature", "ARMATURE"); nm.object = arm
    for pb in arm.pose.bones: pb.scale = (1, 1, 1)
    for b in arm.data.bones: b.inherit_scale = "FULL"
k_ = F.get("bras", .8 if not fem else .92)
bake_pose({f"{b}_{s}": (k_, 1, k_) for b in ("upperarm", "lowerarm") for s in "lr"})

# ---------- vêtements tirés du corps ----------
me = body.data
gname = {g.index: g.name for g in body.vertex_groups}
def dom(v):
    if not v.groups: return ""
    g = max(v.groups, key=lambda g: g.weight); return gname[g.group]

V = [(body.matrix_world @ v.co, dom(v)) for v in me.vertices]
def side(n): return n[:-2] if n.endswith(("_l", "_r")) else n

zNeck = B["neck_01"].z + ((.004 if F["hautType"] == "pull" else -.012) if fem else .008)
zWaist = B["spine_01"].z + .005
zAnkle = B["foot_l"].z + .03
xSh = abs(B["upperarm_l"].x); xEl = abs(B["lowerarm_l"].x); xWr = abs(B["hand_l"].x)
H0 = max(v[0].z for v in V)

ty = F["hautType"]
hem = {"tshirt": zWaist - .11, "chemise": zWaist - .025, "tunique": zWaist - .25, "pull": B["thigh_l"].z + .012}[ty]
sleeve = {"tshirt": xSh + .11, "chemise": xEl + .08, "tunique": xEl + .03, "pull": xWr - .012}[ty]
TORSO = {"spine_01", "spine_02", "spine_03", "clavicle", "pelvis"}
ARM = {"upperarm", "lowerarm"}

def in_shirt(p, d):
    s = side(d)
    if s in ARM or (s in TORSO and abs(p.x) > xSh - .02): return abs(p.x) < sleeve and p.z > hem
    return (s in TORSO or (s == "neck_01" and p.z < zNeck - .015)) and hem < p.z < zNeck
def in_jeans(p, d):
    s = side(d)
    return s in {"pelvis", "thigh", "calf", "spine_01"} and zAnkle - .01 < p.z < (zWaist + .02 if ty == "pull" else min(zWaist + .02, hem + .04))
def in_shoe(p, d):
    return p.z < zAnkle + .015

BODY_SRC = body.data.copy()   # maillage d'origine : les indices de V restent valables même après avoir masqué la peau
def garment(name, test, off, m, extra=None, smooth=0, edge=None):
    o = body.copy(); o.data = BODY_SRC.copy(); o.name = name; o.data.name = name
    bpy.context.collection.objects.link(o)
    bmg = bmesh.new(); bmg.from_mesh(o.data); bmg.verts.ensure_lookup_table()
    keep = [test(V[v.index][0], V[v.index][1]) for v in bmg.verts]
    dead = [f for f in bmg.faces if sum(keep[v.index] for v in f.verts) < len(f.verts)]
    bmesh.ops.delete(bmg, geom=dead, context="FACES")
    bmesh.ops.delete(bmg, geom=[v for v in bmg.verts if not v.link_faces], context="VERTS")
    bmesh.ops.remove_doubles(bmg, verts=bmg.verts, dist=1e-4)
    inner = [v for v in bmg.verts if not v.is_boundary]
    bmg.normal_update()
    orig = {v: (v.co.copy(), v.normal.copy()) for v in bmg.verts}
    for _ in range(smooth):
        bmesh.ops.smooth_vert(bmg, verts=inner, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bmg.normal_update()
    for v in bmg.verts:
        v.co += v.normal * off
        o0, n0 = orig[v]; d = (v.co - o0).dot(n0)
        if d < .004: v.co += n0 * (.004 - d)   # le lissage ne doit jamais faire rentrer le tissu dans la peau
        if edge and v.is_boundary: edge(v)
        if extra: extra(v)
    bmg.to_mesh(o.data); bmg.free()
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

mShirt = mat("Haut", F["haut"], .88)
mJeans = mat("Bas", F["bas"], .9)
boots = F["chaussures"] == "boots"
mShoe = mat("Chaussures", "#6b4026" if boots else "#efede8", .55 if boots else .7)

def shirt_edge(v):
    if v.co.z < hem + .06 and abs(v.co.x) < xSh: v.co.z = hem + .012          # ourlet droit
    elif abs(v.co.x) > sleeve - .07: v.co.x = math.copysign(sleeve - .015, v.co.x)  # bas de manche droit
zChest = B["spine_03"].z - .02
CH = [p for p, d in V if abs(p.z - zChest) < .015 and abs(p.x) < xSh - .03]
chx = max(abs(p.x) for p in CH); chy0 = min(p.y for p in CH); chy1 = max(p.y for p in CH); chc = (chy0 + chy1) / 2; chy = (chy1 - chy0) / 2
def boxy(v):
    if ty != "pull" or v.co.z > zChest or abs(v.co.x) > xSh + .01: return
    t = min(1, (zChest - v.co.z) / .1)
    side = abs(v.co.x) / (chx + .02)
    if side > .55:   # flancs : on les redresse vers la largeur de la poitrine
        tx = (chx + .025) * min(1, side + .1)
        if abs(v.co.x) < tx: v.co.x = math.copysign(abs(v.co.x) + (tx - abs(v.co.x)) * t, v.co.x)
shirt = garment("Haut_" + ty, in_shirt, .028 if ty == "pull" else .014, mShirt, boxy, smooth=30 if ty == "pull" else 18, edge=shirt_edge)
zKnee = B["calf_l"].z
LARGE = F.get("jeanLarge", False)
rLeg = (.068 if LARGE else .056) if fem else .062
zStr = zKnee + (.3 if LARGE else .12)
def straight(v):
    # jambe droite : sous le genou, le jean ne colle plus au mollet
    if v.co.z > zStr: return
    cx = math.copysign(abs(B["calf_l"].x), v.co.x); cy = .045
    d = Vector((v.co.x - cx, v.co.y - cy, 0)); r = d.length
    t = min(1, (zStr - v.co.z) / .2)
    tgt = rLeg * (1 + .06 * (1 - t))
    if r < tgt and r > 1e-4:
        nr = r + (tgt - r) * t
        d.normalize(); v.co.x = cx + d.x * nr; v.co.y = cy + d.y * nr
def jeans_edge(v):
    if v.co.z < zAnkle + .06: v.co.z = zAnkle + .004
jeans = garment("Bas_jean", in_jeans, .01, mJeans, straight, smooth=10, edge=jeans_edge)
def shoe_shape(v):
    v.co.x = math.copysign(abs(B["foot_l"].x) + (abs(v.co.x) - abs(B["foot_l"].x)) * 1.12, v.co.x)
    if v.co.y < 0: v.co.y *= 1.06
    if v.co.z < .025: v.co.z = 0 if v.co.z < .012 else v.co.z
# chaussures modelées : tige arrondie + semelle, calées sur la boîte englobante de chaque pied
mSole = mat("Semelle", "#2a1d14" if boots else "#d9d5cc", .8)
shoes = []
for sd, sg in (("l", 1), ("r", -1)):
    pts = [p for p, d in V if p.z < zAnkle + .02 and p.x * sg > .03]
    x0, x1 = min(p.x for p in pts), max(p.x for p in pts); y0, y1 = min(p.y for p in pts), max(p.y for p in pts)
    cx, cy, L, W = (x0 + x1) / 2, (y0 + y1) / 2, (y1 - y0) + .03, (x1 - x0) + .022
    hh = (zAnkle + (.1 if boots else .035))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cx, cy - .006, hh / 2 + .012))
    up = bpy.context.object; up.name = f"Chaussure_{sd}"; up.scale = (W, L, hh)
    bpy.ops.object.transform_apply(scale=True)
    bv = up.modifiers.new("b", "BEVEL"); bv.width = min(W, hh) * .45; bv.segments = 6; bv.limit_method = "NONE"
    sub = up.modifiers.new("s", "SUBSURF"); sub.levels = 1
    bpy.context.view_layer.objects.active = up
    bpy.ops.object.modifier_apply(modifier="b"); bpy.ops.object.modifier_apply(modifier="s")
    # bout plus bas que le talon : on abaisse le dessus vers l'avant
    for v in up.data.vertices:
        f = max(0, (cy - v.co.y) / (L / 2))
        if v.co.z > .03: v.co.z -= (v.co.z - .03) * .45 * f
    up.data.materials.append(mShoe)
    so = up.copy(); so.data = up.data.copy(); so.name = f"Semelle_{sd}"; bpy.context.collection.objects.link(so)
    for v in so.data.vertices:
        v.co.z = min(v.co.z, .02); v.co.x = cx + (v.co.x - cx) * 1.04; v.co.y = cy + (v.co.y - cy) * 1.03
    so.data.materials.clear(); so.data.materials.append(mSole)
    bpy.context.view_layer.update()
    for o in (up, so):
        for p in o.data.polygons: p.use_smooth = True
        mw = o.matrix_world.copy(); o.parent = arm; o.parent_type = "BONE"; o.parent_bone = f"foot_{sd}"; o.matrix_world = mw
        shoes.append(o)

def ring_at(obj, z, dz=.012, xmax=.3):
    pts = [obj.matrix_world @ v.co for v in obj.data.vertices if abs((obj.matrix_world @ v.co).z - z) < dz and abs((obj.matrix_world @ v.co).x) < xmax]
    cx = sum(p.x for p in pts) / len(pts); cy = sum(p.y for p in pts) / len(pts)
    return cx, cy, max(abs(p.x - cx) for p in pts), max(abs(p.y - cy) for p in pts)
extras = []
if ty == "pull":
    for sd, sg in (("l", 1), ("r", -1)):
        xc = sg * (sleeve - .022)
        pts = [shirt.matrix_world @ v.co for v in shirt.data.vertices if abs((shirt.matrix_world @ v.co).x - xc) < .012]
        cy = sum(p.y for p in pts) / len(pts); cz = sum(p.z for p in pts) / len(pts)
        ry = max(abs(p.y - cy) for p in pts); rz = max(abs(p.z - cz) for p in pts)
        bpy.ops.mesh.primitive_torus_add(major_radius=rz, minor_radius=.011, major_segments=32, minor_segments=8, location=(xc, cy, cz), rotation=(0, math.pi / 2, 0))
        cuff = bpy.context.object; cuff.name = f"Poignet_{sd}"; cuff.scale = (1, ry / rz, 1); cuff.data.materials.append(mShirt); extras.append(cuff)
if ty != "chemise":
    cx, cy, rx, ry = ring_at(shirt, zNeck - .008, .008, .1)
    bpy.ops.mesh.primitive_torus_add(major_radius=rx, minor_radius=.008, major_segments=40, minor_segments=8, location=(cx, cy, zNeck - .01))
    rib = bpy.context.object; rib.name = "Encolure"; rib.scale = (1, ry / rx, 1); rib.data.materials.append(mShirt); extras.append(rib)
if ty == "chemise":
    cx, cy, rx, ry = ring_at(jeans, zWaist - .005)
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.018, major_segments=48, minor_segments=8, location=(cx, cy, zWaist - .012))
    belt = bpy.context.object; belt.name = "Ceinture"; belt.scale = (rx + .006, ry + .006, 1.1)
    belt.data.materials.append(mat("Cuir", "#5a3820", .55)); extras.append(belt)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cx, cy - ry - .012, zWaist - .012))
    bk = bpy.context.object; bk.name = "Boucle"; bk.scale = (.034, .006, .026)
    m = mat("Metal", "#c9c6c0", .3); m.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 1
    bk.data.materials.append(m); extras.append(bk)
    # boutons sur la ligne du milieu, posés sur la chemise
    mb = mat("Bouton", "#f2f0ea", .4)
    front = [shirt.matrix_world @ v.co for v in shirt.data.vertices if abs(v.co.x) < .012]
    for z in [zWaist + .04 + i * .075 for i in range(5)]:
        c = [p for p in front if abs(p.z - z) < .02 and p.y < 0]
        if not c: continue
        p = min(c, key=lambda p: p.y)
        bpy.ops.mesh.primitive_cylinder_add(radius=.0065, depth=.004, location=(0, p.y - .002, z), rotation=(math.pi / 2, 0, 0))
        b_ = bpy.context.object; b_.data.materials.append(mb); extras.append(b_)
    # col : anneau aplati autour du cou, ouvert devant
    cx, cy, rx, ry = ring_at(shirt, zNeck - .008, .008, .1)
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.02, major_segments=40, minor_segments=8, location=(cx, cy + .005, zNeck - .002))
    col = bpy.context.object; col.name = "Col"; col.scale = (rx + .004, ry + .004, .8)
    bmc = bmesh.new(); bmc.from_mesh(col.data)
    bmesh.ops.delete(bmc, geom=[f for f in bmc.faces if f.calc_center_median().y < -.75 and abs(f.calc_center_median().x) < .4], context="FACES")
    bmc.to_mesh(col.data); bmc.free(); col.data.materials.append(mShirt); extras.append(col)
bpy.context.view_layer.update()
for e in extras:
    for p in e.data.polygons: p.use_smooth = True
    mw = e.matrix_world.copy(); e.parent = arm; e.parent_type = "BONE"
    e.parent_bone = ("lowerarm_l" if e.name.endswith("_l") else "lowerarm_r") if e.name.startswith("Poignet") else ("pelvis" if e.name.startswith("BasPull") else ("spine_01" if e.name.startswith(("Ceinture", "Boucle")) else "spine_03")); e.matrix_world = mw

# masquer la peau sous les vêtements (évite qu'elle traverse)
bmb = bmesh.new(); bmb.from_mesh(me); bmb.verts.ensure_lookup_table()
cov = [in_shirt(*V[i]) or in_jeans(*V[i]) or in_shoe(*V[i]) for i in range(len(V))]
inner = [cov[v.index] and all(all(cov[w.index] for w in f.verts) for f in v.link_faces) for v in bmb.verts]
dead = [f for f in bmb.faces if all(inner[v.index] for v in f.verts)]
bmesh.ops.delete(bmb, geom=dead, context="FACES")
bmb.to_mesh(me); bmb.free()

# ---------- cheveux ----------
HD = f"{PACK}/Hairstyles/Origin at 0/glTF (Godot)"
TINTED = set()
def tint(m, color, gain=1):
    if m.name in TINTED: return
    TINTED.add(m.name); nt = m.node_tree
    for n in list(nt.nodes):
        if n.type == "TEX_IMAGE" and "BaseColor" in n.image.name:
            mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1
            mix.inputs[7].default_value = (*[min(1, c * gain) for c in hexrgb(color)], 1)
            out = [l.to_socket for l in n.outputs["Color"].links]
            for l in list(n.outputs["Color"].links): nt.links.remove(l)
            nt.links.new(n.outputs["Color"], mix.inputs[6])
            for s_ in out: nt.links.new(mix.outputs[2], s_)
def attach(fname):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f"{HD}/{fname}.gltf")
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type != "MESH": continue
        mw = o.matrix_world.copy()
        o.parent = arm; o.parent_type = "BONE"; o.parent_bone = "Head"; o.matrix_world = mw
        for m in o.data.materials: tint(m, F["cheveuxC"], 1.7)
        for p in o.data.polygons: p.use_smooth = True
    return new
for o in list(bpy.data.objects):
    if o.name.startswith("Eyebrows"):
        for m in o.data.materials: tint(m, F["cheveuxC"], 1.5)
def to_head(o):
    for p in o.data.polygons: p.use_smooth = True
    bpy.context.view_layer.update()
    mw = o.matrix_world.copy(); o.parent = arm; o.parent_type = "BONE"; o.parent_bone = "Head"; o.matrix_world = mw
eyes = [o for o in bpy.data.objects if o.name.startswith("Eyes")][0]
EV = [eyes.matrix_world @ v.co for v in eyes.data.vertices]
EYE = {sg: Vector([sum(c) / len(c) for c in zip(*[(p.x, p.y, p.z) for p in EV if p.x * sg > 0])]) for sg in (1, -1)}
zEye = EYE[1].z; yEyeF = min(p.y for p in EV)
HV = [p for p, d in V if d == "Head"]
zTop = max(p.z for p in HV); yBack = max(p.y for p in HV); yFront = min(p.y for p in HV)
xHead = max(abs(p.x) for p in HV if abs(p.z - zEye) < .03)
yMid = (yBack + yFront) / 2

def chignon_boucle():
    # calotte : le crâne de la base, décalé et lissé, au-dessus de la ligne du front et derrière les oreilles
    def scalp(p, d):
        if d not in ("Head", "neck_01"): return False
        if p.y < yMid - .02: return p.z > zEye + .062 - (abs(p.x) / xHead) * .035   # front dégagé, tempes un peu plus basses
        return p.z > zEye - .07
    cap = garment("Cheveux_calotte", scalp, .009, mHairC, smooth=6)   # reste lié au squelette comme un vêtement
    # petites boucles en surface de la calotte, pour casser le lisse
    import random; random.seed(4)
    cv = [cap.matrix_world @ v.co for v in cap.data.vertices]
    curls = []
    for p in random.sample(cv, min(90, len(cv))):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=random.uniform(.005, .008), location=p)
        curls.append(bpy.context.object)
    # chignon haut, en boules bouclées
    bmc = bmesh.new(); bmc.from_mesh(cap.data)
    edge = [cap.matrix_world @ v.co for v in bmc.verts if v.is_boundary and (cap.matrix_world @ v.co).y < yMid]
    bmc.free()
    for p in edge[::2]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=random.uniform(.006, .01), location=p + Vector((0, .004, .002)))
        curls.append(bpy.context.object)
    cb = Vector((0, yMid + .035, zTop - .005))
    for i in range(55):
        d = Vector((random.gauss(0, 1), random.gauss(0, .9), random.gauss(0, .6))).normalized() * random.uniform(.0, .04)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=random.uniform(.013, .021), location=cb + d)
        curls.append(bpy.context.object)
    # mèches bouclées qui tombent : tempes et nuque
    for (x, y, z, ln) in [(xHead - .004, yFront + .05, zEye + .03, .075), (-(xHead - .006), yFront + .055, zEye + .025, .065),
                          (.015, yBack - .012, zEye - .055, .05)]:
        cu = bpy.data.curves.new("meche", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .003; cu.bevel_resolution = 2
        sp = cu.splines.new("NURBS"); n = 24; sp.points.add(n - 1)
        for k in range(n):
            a = k * .9; t = k / (n - 1)
            sp.points[k].co = (x + math.cos(a * 1.3) * .005 * (1 + t), y + math.sin(a * 1.3) * .005 * (1 + t), z - t * ln, 1)
        sp.order_u = 4; sp.use_endpoint_u = True
        ob = bpy.data.objects.new("Meche", cu); bpy.context.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        bpy.ops.object.convert(target="MESH"); curls.append(bpy.context.object)
    bpy.ops.object.select_all(action="DESELECT")
    for o in curls: o.select_set(True)
    bpy.context.view_layer.objects.active = curls[0]; bpy.ops.object.join()
    hair = bpy.context.object; hair.name = "Cheveux_boucles"
    hair.data.materials.clear(); hair.data.materials.append(mHairC); to_head(hair)

if F.get("cheveux") == "chignon_boucle":
    mHairC = mat("CheveuxPerso", F["cheveuxC"], .55)
    chignon_boucle()
elif F.get("cheveux"): attach(F["cheveux"])

if F.get("lunettes") == "rondes":
    mG = mat("Monture", F.get("monture", "#1e1512"), .55)
    parts = []
    R_ = F.get("verre", .024)
    for sg in (1, -1):
        c = EYE[sg]; loc = (c.x + sg * .002, yEyeF - .014, c.z + .003)
        bpy.ops.mesh.primitive_torus_add(major_radius=R_, minor_radius=.0017, major_segments=48, minor_segments=8, location=loc, rotation=(math.pi / 2, 0, 0))
        parts.append(bpy.context.object)
        # branche : du bord extérieur du verre vers l'oreille
        a = Vector((c.x + sg * (R_ + .002), yEyeF - .012, c.z + .006)); b = Vector((sg * (xHead + .004), yMid + .03, zEye + .0))
        mid = (a + b) / 2; L = (b - a).length
        bpy.ops.mesh.primitive_cylinder_add(radius=.0016, depth=L, location=mid)
        br = bpy.context.object; br.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler(); parts.append(br)
    bx = abs(EYE[1].x) - R_ + .002
    bpy.ops.mesh.primitive_cylinder_add(radius=.0016, depth=2 * bx + .006, location=(0, yEyeF - .016, EYE[1].z + .008), rotation=(0, math.pi / 2, 0))
    parts.append(bpy.context.object)
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    g = bpy.context.object; g.name = "Lunettes"; g.data.materials.clear(); g.data.materials.append(mG); to_head(g)

if F.get("creoles"):
    mGold = mat("Or", "#d8a948", .25); mGold.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 1
    for sg in (1, -1):
        ear = [p for p in HV if p.x * sg > xHead - .012 and zEye - .06 < p.z < zEye - .01]
        lobe = min(ear, key=lambda p: p.z) if ear else Vector((sg * xHead, yMid, zEye - .045))
        bpy.ops.mesh.primitive_torus_add(major_radius=.014, minor_radius=.0028, major_segments=40, minor_segments=10,
                                         location=(lobe.x + sg * .004, lobe.y, lobe.z - .012), rotation=(0, math.pi / 2, 0))
        h = bpy.context.object; h.name = "Creole"; h.data.materials.append(mGold); to_head(h)
if F.get("barbe"): attach("Hair_Beard")

# ---------- pose d'attente (bras le long du corps) ----------
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="POSE")
def rot(bone, axis, deg):
    pb = arm.pose.bones[bone]; h = arm.data.bones[bone].head_local
    R = Matrix.Rotation(math.radians(deg), 4, axis)
    pb.matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ pb.matrix
    bpy.context.view_layer.update()
for s, sg in (("l", 1), ("r", -1)):
    rot(f"upperarm_{s}", "Y", sg * 72)
    rot(f"lowerarm_{s}", "Y", sg * 8)
    rot(f"lowerarm_{s}", "Z", -sg * 10)
bpy.ops.object.mode_set(mode="OBJECT")

# ---------- scène de rendu ----------
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.samples = F.get("samples", 48); sc.cycles.use_denoising = True
sc.cycles.device = "CPU"
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Punchy"
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (.012, .01, .02, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 1
bpy.ops.mesh.primitive_plane_add(size=8); fl = bpy.context.object
fl.data.materials.append(mat("Sol", "#1c1826", .9))
def light(name, loc, energy, color, size):
    L = bpy.data.lights.new(name, "AREA"); L.energy = energy; L.color = color; L.size = size
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.1)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
light("key", (1.6, -2.6, 2.6), 380, (1, .95, .9), 1.6)
light("fill", (-2.2, -1.8, 1.6), 120, (.8, .85, 1), 2)
light("rim", (-1, 2.2, 2.4), 420, (.6, .45, 1), 1.2)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam

def shot(fn, loc, look, lens, rx, ry):
    cam.location = loc; cam.data.lens = lens
    cam.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    sc.render.resolution_x, sc.render.resolution_y = rx, ry
    sc.render.filepath = f"{OUT}/{fn}.png"; bpy.ops.render.render(write_still=True)

for s in F.get("shots", ["face", "trois_quarts", "visage"]):
    if s == "face": shot("face", (0, -4.2, 1.0), (0, 0, .9), 50, 520, 820)
    if s == "trois_quarts": shot("trois_quarts", (2.4, -3.4, 1.15), (0, 0, .92), 50, 520, 820)
    if s == "visage": shot("visage", (.25, -1.0, H0 - .1), (0, 0, H0 - .14), 70, 520, 520)
bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/candidat.blend")

# ---------- export GLB pour Three.js ----------
if F.get("glb"):
    for pb in arm.pose.bones: pb.matrix_basis.identity()
    # la teinte (peau, cheveux) sera appliquée par Three.js (material.color) : on rebranche la texture seule
    for m in bpy.data.materials:
        if not m.node_tree: continue
        nt = m.node_tree
        for n in list(nt.nodes):
            if n.type == "MIX" and n.blend_type == "MULTIPLY":
                src = n.inputs[6].links[0].from_socket; outs = [l.to_socket for l in n.outputs[2].links]
                nt.nodes.remove(n)
                for o_ in outs: nt.links.new(src, o_)
    for im in bpy.data.images:
        if im.size[0] > 1024: im.scale(1024, 1024)
    bpy.ops.object.select_all(action="DESELECT")
    keep = [o for o in bpy.data.objects if o == arm or o.parent == arm]
    for o in keep: o.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(filepath=F["glb"], use_selection=True, export_format="GLB", export_image_format="JPEG", export_jpeg_quality=85,
                              export_animations=False, export_skins=True, export_apply=False)
    print("GLB", os.path.getsize(F["glb"]))
print("DONE", {o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"})
