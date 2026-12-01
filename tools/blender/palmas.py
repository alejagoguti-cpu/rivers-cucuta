"""
Palmas realistas para impostores (Blender CLI, Cycles):
  blender -b --python tools/blender/palmas.py -- <salida_dir> <especie[,especie]>
Especies: palma_real (Roystonea regia), cocotero (Cocos nucifera), areca (Dypsis lutescens).
Geometría real: tronco con anillos (displace), capitel, raquis curvo y CADA foliolo como lámina
estrecha con su pliegue (V), color variado por foliolo, hoja translúcida (subsurface/transmisión).
Render: 4 vistas laterales (0, 45, 90, 135°) + cenital + 4 rebanadas cenitales, ortográficas, fondo transparente.
"""
import bpy, bmesh, math, random, sys, os, json
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = argv[0]
ESPECIES = argv[1].split(',')
RES = 1024

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat_hoja(nombre, base, var):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    # color por foliolo: atributo 'var' (0..1) mezcla dos verdes reales
    attr = nt.nodes.new('ShaderNodeAttribute'); attr.attribute_name = 'var'
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*base, 1)
    ramp.color_ramp.elements[1].color = (*var, 1)
    nt.links.new(attr.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.42
    for k in ('Transmission Weight', 'Transmission'):
        if k in b.inputs: b.inputs[k].default_value = 0.18
    for k in ('Subsurface Weight', 'Subsurface'):
        if k in b.inputs: b.inputs[k].default_value = 0.12
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = 0.45
    return m

def mat_simple(nombre, col, rough=0.8, ruido=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value = rough
    if ruido > 0:
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = 18; nz.inputs['Detail'].default_value = 6
        rp = nt.nodes.new('ShaderNodeValToRGB')
        rp.color_ramp.elements[0].color = tuple(max(0, c * (1 - ruido)) for c in col) + (1,)
        rp.color_ramp.elements[1].color = tuple(min(1, c * (1 + ruido)) for c in col) + (1,)
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], rp.inputs['Fac'])
        nt.links.new(rp.outputs['Color'], b.inputs['Base Color'])
    else:
        b.inputs['Base Color'].default_value = (*col, 1)
    return m

def tronco(bm, puntos, radios, lados=14, anillos=0.0):
    """tubo a lo largo de puntos (Vector) con radios; anillos: ondulación de los anillos foliares"""
    capas = []
    for i, p in enumerate(puntos):
        d = (puntos[min(i + 1, len(puntos) - 1)] - puntos[max(i - 1, 0)]).normalized()
        x = d.cross(Vector((0, 1, 0)) if abs(d.y) < 0.9 else Vector((1, 0, 0))).normalized(); y = d.cross(x)
        r = radios[i] * (1 + anillos * (0.5 + 0.5 * math.sin(i * 2.7)))
        capas.append([bm.verts.new(p + (x * math.cos(a) + y * math.sin(a)) * r) for a in [k / lados * 2 * math.pi for k in range(lados)]])
    for a, b in zip(capas, capas[1:]):
        for k in range(lados):
            bm.faces.new((a[k], a[(k + 1) % lados], b[(k + 1) % lados], b[k]))

def hoja_pinnada(bm, var_layer, base, direc, largo, elev, caida, n_fol, fol_largo, fol_ancho, v_ang, cuelgue, rnd):
    """raquis curvo + foliolos a ambos lados como láminas plegadas"""
    lat = Vector((-direc.y, direc.x, 0)).normalized()
    segs = 24
    pts = [base.copy()]; p = base.copy()
    for k in range(1, segs + 1):
        f = k / segs; ang = elev - f * f * caida
        p = p + (Vector((direc.x, direc.y, 0)) * math.cos(ang) + Vector((0, 0, 1)) * math.sin(ang)) * (largo / segs)
        pts.append(p.copy())
    # raquis
    tronco(bm, pts, [0.045 * (1 - 0.8 * k / segs) + 0.008 for k in range(segs + 1)], lados=5)
    for i in range(n_fol):
        f = 0.08 + 0.92 * i / n_fol
        idx = f * segs; k0 = int(idx); t = idx - k0
        q = pts[min(k0, segs)].lerp(pts[min(k0 + 1, segs)], t)
        tang = (pts[min(k0 + 1, segs)] - pts[min(k0, segs)]).normalized()
        L = fol_largo * math.sin(min(1.0, f * 1.15) * math.pi * 0.92) * rnd.uniform(0.85, 1.1)
        if L < 0.08: continue
        for lado in (-1, 1):
            # dirección del foliolo: hacia afuera, adelantado, levantado en V y luego colgando
            ang_v = math.radians(v_ang) * rnd.uniform(0.7, 1.2)
            d = (lat * lado * math.cos(ang_v) + Vector((0, 0, 1)) * math.sin(ang_v) * (1 if rnd.random() > 0.25 else -1) + tang * 0.55).normalized()
            vv = rnd.random()
            prev = None
            n_s = 4
            for s in range(n_s + 1):
                u = s / n_s
                c = q + d * L * u - Vector((0, 0, 1)) * cuelgue * L * u * u
                w = fol_ancho * math.sin(math.pi * min(1, u * 1.1 + 0.05)) + 0.002
                side = d.cross(Vector((0, 0, 1))).normalized()
                a = bm.verts.new(c - side * w * 0.5); b = bm.verts.new(c + side * w * 0.5)
                m = bm.verts.new(c + Vector((0, 0, w * 0.18)))  # pliegue central
                if prev:
                    for f2 in ((prev[0], prev[2], m, a), (prev[2], prev[1], b, m)):
                        fc = bm.faces.new(f2); fc[var_layer] = vv
                prev = (a, b, m)

def palma(nombre, o):
    rnd = random.Random(o['seed'])
    mh = mat_hoja('hoja', o['verde1'], o['verde2'])
    mt = mat_simple('tronco', o['tronco'], 0.85, 0.35)
    mc = mat_simple('capitel', o['col_capitel'], 0.45, 0.12)
    for t in range(o['tallos']):
        bm = bmesh.new(); var = bm.faces.layers.float.new('var')
        bmt = bmesh.new()
        ang0 = rnd.uniform(0, 6.28); off = Vector((math.cos(ang0), math.sin(ang0), 0)) * (rnd.uniform(0.1, 0.7) if o['tallos'] > 1 else 0)
        H = o['alto'] * rnd.uniform(0.75, 1.05); curva = o['curva'] * rnd.uniform(0.6, 1.2); dc = rnd.uniform(0, 6.28)
        pts = [off + Vector((math.cos(dc) * curva * (k / 30) ** 2, math.sin(dc) * curva * (k / 30) ** 2, H * k / 30)) for k in range(31)]
        radios = [o['r'] * (1.25 - 0.35 * k / 30 + (0.12 * math.exp(-((k / 30 - 0.3) ** 2) / 0.02) if o.get('bulbo') else 0)) for k in range(31)]
        tronco(bmt, pts, radios, lados=16, anillos=o.get('anillos', 0.02))
        top = pts[-1]
        corona = top
        if o.get('capitel'):
            bmc = bmesh.new(); cp = [top + Vector((0, 0, 1.5 * k / 8)) for k in range(9)]
            tronco(bmc, cp, [o['r'] * (0.95 + 0.08 * math.sin(k / 8 * math.pi) - 0.25 * k / 8) for k in range(9)], lados=16)
            me = bpy.data.meshes.new('capitel'); bmc.to_mesh(me); ob = bpy.data.objects.new('capitel', me); ob.data.materials.append(mc); bpy.context.collection.objects.link(ob)
            corona = cp[-1]
        if o.get('cocos'):
            for c in range(o['cocos']):
                a = rnd.uniform(0, 6.28); bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14, location=corona + Vector((math.cos(a) * 0.32, math.sin(a) * 0.32, -0.35)))
                bpy.context.object.data.materials.append(mc)
        for h in range(o['hojas']):
            az = h / o['hojas'] * 2 * math.pi + rnd.uniform(-0.2, 0.2)
            joven = h % 3 == 0
            elev = rnd.uniform(0.6, 1.25) if joven else rnd.uniform(-0.15, 0.7)
            hoja_pinnada(bm, var, corona, Vector((math.cos(az), math.sin(az), 0)), o['largo'] * rnd.uniform(0.8, 1.08), elev, o['caida'] * rnd.uniform(0.8, 1.2),
                         o['foliolos'], o['fol_largo'], o['fol_ancho'], o['v'], o['cuelgue'], rnd)
        for b2, nm, mat in ((bm, 'hojas', mh), (bmt, 'tronco', mt)):
            me = bpy.data.meshes.new(nm); b2.to_mesh(me); b2.free()
            for poly in me.polygons: poly.use_smooth = True
            ob = bpy.data.objects.new(nm, me); ob.data.materials.append(mat); bpy.context.collection.objects.link(ob)

ESP = {
    'palma_real': dict(seed=7, tallos=1, alto=10.5, curva=0.15, r=0.27, bulbo=True, anillos=0.015, capitel=True, hojas=16, largo=4.1, caida=1.55,
                       foliolos=70, fol_largo=0.85, fol_ancho=0.04, v=55, cuelgue=0.4, verde1=(0.022, 0.065, 0.012), verde2=(0.055, 0.12, 0.022),
                       tronco=(0.40, 0.39, 0.36), col_capitel=(0.07, 0.14, 0.03)),
    'cocotero': dict(seed=11, tallos=1, alto=10.5, curva=2.4, r=0.18, anillos=0.05, hojas=20, largo=4.6, caida=2.4, cocos=7,
                     foliolos=80, fol_largo=0.95, fol_ancho=0.04, v=12, cuelgue=0.35, verde1=(0.035, 0.08, 0.015), verde2=(0.09, 0.15, 0.03),
                     tronco=(0.36, 0.30, 0.22), col_capitel=(0.30, 0.34, 0.10)),
    'areca': dict(seed=19, tallos=9, alto=4.6, curva=0.9, r=0.055, anillos=0.08, hojas=7, largo=2.2, caida=1.6,
                  foliolos=42, fol_largo=0.45, fol_ancho=0.025, v=30, cuelgue=0.4, verde1=(0.07, 0.14, 0.02), verde2=(0.15, 0.24, 0.04),
                  tronco=(0.42, 0.46, 0.18), col_capitel=(0.40, 0.44, 0.16)),
}

def render(nombre):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    try:
        sc.cycles.device = 'GPU'
    except Exception: pass
    sc.cycles.samples = 64; sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = RES
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
    # cielo y sol
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs['Color'].default_value = (0.75, 0.82, 0.95, 1); bg.inputs['Strength'].default_value = 0.6
    sol = bpy.data.lights.new('sol', 'SUN'); sol.energy = 3.2; sol.angle = math.radians(1.5)
    so = bpy.data.objects.new('sol', sol); sc.collection.objects.link(so)
    obs = [o for o in sc.objects if o.type == 'MESH']
    mn = Vector((1e9, 1e9, 1e9)); mx = Vector((-1e9, -1e9, -1e9))
    for o in obs:
        for v in o.bound_box:
            p = o.matrix_world @ Vector(v); mn = Vector(map(min, mn, p)); mx = Vector(map(max, mx, p))
    H = mx.z - mn.z; rad = max(abs(mn.x), abs(mx.x), abs(mn.y), abs(mx.y))
    S = max(H, 2 * rad) * 1.04; T = 2 * rad * 1.06
    cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'; cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
    piv = bpy.data.objects.new('piv', None); sc.collection.objects.link(piv)
    for o in obs: o.parent = piv
    os.makedirs(os.path.join(OUT, nombre), exist_ok=True)
    for k, ang in (('side', 0), ('side45', 45), ('side2', 90), ('side135', 135)):
        piv.rotation_euler = (0, 0, math.radians(-ang))
        cam_d.ortho_scale = S; cam.location = (0, -100, mn.z + S / 2); cam.rotation_euler = (math.radians(90), 0, 0)
        cam_d.shift_y = 0
        so.rotation_euler = (math.radians(50), 0, math.radians(-35))
        sc.render.filepath = os.path.join(OUT, nombre, k + '.png'); bpy.ops.render.render(write_still=True)
    piv.rotation_euler = (0, 0, 0)
    cam_d.ortho_scale = T; cam.location = (0, 0, mx.z + 50); cam.rotation_euler = (0, 0, 0)
    sc.render.filepath = os.path.join(OUT, nombre, 'top.png'); bpy.ops.render.render(write_still=True)
    SL = [[0.35, 0.55], [0.55, 0.70], [0.70, 0.85], [0.85, 1.0]]
    for i in range(4):
        sc.render.filepath = os.path.join(OUT, nombre, 'slice%d.png' % i); bpy.ops.render.render(write_still=True)
    return {'height_m': round(H, 3), 'half_width_m': round(S / 2, 3), 'frame_size_m': round(S, 3), 'top_frame_size_m': round(T, 3),
            'canopy_radius_m': round(rad, 3), 'trunk_x': 0, 'trunk_z': 0, 'slices': [[round(a * H, 3), round(b * H, 3)] for a, b in SL]}

meta_p = os.path.join(OUT, 'meta.json')
meta = json.load(open(meta_p)) if os.path.exists(meta_p) else {}
for e in ESPECIES:
    limpiar()
    palma(e, ESP[e])
    meta[e] = render(e)
    print('LISTO', e, meta[e])
json.dump(meta, open(meta_p, 'w'), indent=1)
