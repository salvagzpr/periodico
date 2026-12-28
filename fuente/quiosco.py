# Modela el quiosco, el televisor y el transistor y los convierte en imágenes. Uso: python3 quiosco.py <kiosco|tele|radio> <dia|tarde|noche> <ancho> <muestras>
import bpy, sys, math, random, json, os
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view as proj
QUE, LUZ, ANCHO, MUESTRAS = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
AQUI = os.path.dirname(os.path.abspath(__file__)); TEX = AQUI + '/tex/'; random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles
C.samples = MUESTRAS; C.use_denoising = True; C.max_bounces = 6; C.diffuse_bounces = 3; C.glossy_bounces = 3; C.caustics_reflective = C.caustics_refractive = False
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - High Contrast'; S.view_settings.exposure = {'dia': -.15, 'tarde': 0, 'noche': .1}[LUZ]
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True

def mat(n, col, rough=.5, metal=0, img=None, ruido=0, bump=0, emis=None, esc=8, coat=0, uv='UV'):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; L = t.links
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    if img:
        i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(TEX + img, check_existing=True); L.new(i.outputs[0], b.inputs['Base Color'])
        if emis: L.new(i.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emis
    elif emis: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emis
    if ruido:
        c = t.nodes.new('ShaderNodeTexCoord'); n1 = t.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = esc; n1.inputs['Detail'].default_value = 9; n1.inputs['Roughness'].default_value = .65; L.new(c.outputs['Object'], n1.inputs['Vector'])
        r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7
        k = 1 - ruido; r.color_ramp.elements[0].color = (*[v * k for v in col], 1); r.color_ramp.elements[1].color = (*[min(1, v * (1 + ruido * .6)) for v in col], 1)
        L.new(n1.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
        if bump: u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .01; L.new(n1.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    return m
def caja(x, y, z, a, f, h, m, bis=.004, rot=None):   # centro y medidas
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (a, f, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bis: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bis, a / 3, f / 3, h / 3); b.segments = 3; b.limit_method = 'ANGLE'; [setattr(p, 'use_smooth', False) for p in o.data.polygons]
    if rot: o.rotation_euler = rot
    o.data.materials.append(m); return o
def plano(q, m, uv=((0, 0), (1, 0), (1, 1), (0, 1))):   # esquinas: abajo izq., abajo der., arriba der., arriba izq.
    d = bpy.data.meshes.new('p'); d.from_pydata([tuple(v) for v in q], [], [(0, 1, 2, 3)]); l = d.uv_layers.new(); [setattr(l.data[i], 'uv', uv[i]) for i in range(4)]; d.materials.append(m)
    o = bpy.data.objects.new('p', d); S.collection.objects.link(o); return o
def tubo(a, b, r, m, r2=None):
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; o.data.materials.append(m); return o
def area(x, y, z, a, h, w, col, hacia): 
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size = a; l.size_y = h; l.energy = w; l.color = col; o = bpy.data.objects.new('l', l); o.location = (x, y, z); o.rotation_euler = (Vector(hacia) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o); return o
def camara(pos, hacia, lente, w, h):
    c = bpy.data.cameras.new('c'); c.lens = lente; o = bpy.data.objects.new('c', c); o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o); S.camera = o
    S.render.resolution_x = w; S.render.resolution_y = h; S.render.resolution_percentage = 100; bpy.context.view_layer.update(); return o
def cuad(cam, q): return [[round(v.x * 100, 3), round((1 - v.y) * 100, 3)] for v in (proj(S, cam, Vector(p)) for p in q)]

ALU = mat('alu', (.62, .63, .64), .32, 1, ruido=.12, esc=30); OSC = mat('osc', (.035, .037, .04), .55, .3, ruido=.4, esc=6); VERDE = mat('verde', (.006, .065, .038), .42, .1, ruido=.35, esc=5, bump=.08)
GRIS = mat('gris', (.19, .2, .2), .5, .4, ruido=.3, esc=4, bump=.05); BLANCO = mat('papel', (.86, .84, .78), .85, ruido=.05, esc=40); NEGRO = mat('negro', (.012, .012, .013), .32, coat=.3); PLAST = mat('plast', (.03, .03, .033), .45, ruido=.3, esc=60, bump=.04)
CRISTAL = mat('crt', (.006, .008, .009), .08, coat=1); CARTON = mat('carton', (.8, .78, .72), .8); CROMO = mat('cromo', (.8, .8, .82), .12, 1); ROJO = mat('rojo', (.7, .02, .02), .4)
SITIO = {}

def tele(M, det):   # frente en -y, centrada en el origen; 0,56 x 0,46
    antes = set(bpy.data.objects)
    caja(0, .0, 0, .56, .10, .46, PLAST, .022); caja(0, .17, .005, .49, .26, .39, PLAST, .05); caja(0, .33, 0, .30, .12, .24, PLAST, .05)
    caja(0, -.046, .032, .485, .02, .355, NEGRO, .02)
    # pantalla abombada
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=32, size=1); o = bpy.context.object
    for v in o.data.vertices:
        x, y = v.co.x * 2, v.co.y * 2; f = 1 - .035 * (y * y if abs(x) else 0); g = 1 - .035 * x * x; v.co = Vector((x * .218 * f, -.057 - .012 * (1 - (x * x + y * y) / 2), .032 + y * .158 * g))
    [setattr(p, 'use_smooth', True) for p in o.data.polygons]; o.data.materials.append(CRISTAL)
    for i in range(5): caja(.10 + i * .032, -.052, -.188, .020, .012, .011, ALU, .003)
    caja(.247, -.052, -.188, .010, .012, .010, ROJO, .003)
    for i in range(14): caja(-.235 + i * .013, -.0505, -.188, .004, .004, .024, NEGRO, 0)
    for a in (-1, 1): tubo((a * .02, .16, .20), (a * .24, .14, .52), .0035, CROMO, .002)
    caja(0, .16, .205, .10, .06, .025, PLAST, .01)
    # soporte de pared
    caja(0, .15, -.243, .50, .32, .018, OSC, .004); caja(0, -.005, -.228, .50, .012, .03, OSC, .003)
    tubo((0, .2, -.25), (0, .62, -.30), .022, OSC); tubo((0, .1, -.26), (0, .62, -.52), .014, OSC); caja(0, .63, -.38, .12, .02, .4, OSC, .004)
    for o in set(bpy.data.objects) - antes: o.matrix_world = M @ o.matrix_world
    return [M @ Vector(p) for p in ((-.206, -.066, -.116), (.206, -.066, -.116), (.206, -.066, .180), (-.206, -.066, .180))]
def radio(M):   # frente en -y; 0,34 x 0,195
    antes = set(bpy.data.objects); plata = mat('plata', (.6, .61, .62), .3, .85, ruido=.06, esc=90)
    caja(0, .035, 0, .34, .075, .195, plata, .012); plano([(-.163, -.0032, -.0905), (.163, -.0032, -.0905), (.163, -.0032, .0905), (-.163, -.0032, .0905)], mat('frente', (1, 1, 1), .34, .45, img='radio.png'))
    caja(.10, .035, .100, .05, .03, .008, plata, .003); 
    for i in range(3): caja(.03 + i * .022, .035, .099, .016, .02, .006, NEGRO, .002)
    tubo((.16, .055, .098), (.02, .055, .20), .0042, CROMO, .0036); tubo((.02, .055, .20), (-.09, .055, .28), .0032, CROMO, .0026); tubo((-.09, .055, .28), (-.17, .055, .338), .0022, CROMO, .0018); bpy.ops.mesh.primitive_uv_sphere_add(radius=.005, location=(-.172, .055, .34)); bpy.context.object.data.materials.append(CROMO)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.026, depth=.014, location=(.172, .04, .03), rotation=(0, math.pi / 2, 0)); bpy.context.object.data.materials.append(NEGRO)
    for o in set(bpy.data.objects) - antes: o.matrix_world = M @ o.matrix_world
    e = lambda x, z: M @ Vector((x, -.004, z)); X = lambda p: -.163 + .326 * p / 1500; Z = lambda p: .0905 - .181 * p / 860
    return [e(X(1010), Z(800)), e(X(1440), Z(800)), e(X(1440), Z(60)), e(X(1010), Z(60))]

def mundo(col, f): b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = f
def sol(f, col, rx, rz, ang): l = bpy.data.lights.new('s', 'SUN'); l.energy = f; l.color = col; l.angle = ang; o = bpy.data.objects.new('s', l); o.rotation_euler = (rx, 0, rz); S.collection.objects.link(o)

if QUE == 'kiosco':
    rev = [mat('rev%d' % i, (1, 1, 1), .35, img='revistas.png', coat=.3) for i in range(1)][0]
    def uvr(k): k %= 48; x, y = (k % 8) / 8, 1 - (k // 8 + 1) / 6; return ((x, y), (x + 1 / 8, y), (x + 1 / 8, y + 1 / 6), (x, y + 1 / 6))
    # calle y edificio
    suelo = mat('suelo', (.2, .195, .185), .8, ruido=.3, esc=14, bump=.25); t = suelo.node_tree; br = t.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1; br.inputs['Mortar Size'].default_value = .012; br.inputs['Brick Width'].default_value = .6; br.inputs['Row Height'].default_value = .4
    br.inputs['Color1'].default_value = (.23, .22, .205, 1); br.inputs['Color2'].default_value = (.17, .165, .155, 1); br.inputs['Mortar'].default_value = (.05, .05, .048, 1); tc = t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'], br.inputs['Vector']); mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .7
    rampa = [n for n in t.nodes if n.type == 'VALTORGB'][0]; rampa.color_ramp.elements[0].color = (.55, .55, .55, 1); rampa.color_ramp.elements[1].color = (1.1, 1.1, 1.08, 1); t.links.new(br.outputs[0], mx.inputs[6]); t.links.new(rampa.outputs[0], mx.inputs[7]); t.links.new(mx.outputs[2], t.nodes['Principled BSDF'].inputs['Base Color'])
    plano([(-12, -9, 0), (12, -9, 0), (12, 6, 0), (-12, 6, 0)], suelo)
    pared = mat('pared', (.42, .36, .28), .9, ruido=.25, esc=3, bump=.2)
    for i in range(-5, 6):
        for k in range(5): caja(i * 1.3 + (k % 2) * .65, 4.3, .5 + k * .95, 1.285, .3, .935, pared, .02)
    for s in (-1, 1): caja(s * 3.1, 4.08, 1.7, 1.1, .1, 2.5, OSC, .02); caja(s * 3.1, 4.02, 1.7, .95, .03, 2.3, mat('cri', (.02, .03, .04), .05, coat=1), .01)
    # cuerpo
    caja(0, .75, .06, 4.24, 1.9, .12, OSC, .01); caja(0, 1.62, 1.45, 4.1, .06, 2.8, GRIS, .01)
    for s in (-1, 1): caja(s * 2.05, .75, 1.45, .08, 1.7, 2.8, GRIS, .01); caja(s * 2.03, -.08, 1.47, .10, .10, 2.72, ALU, .012)
    caja(0, .7, 2.90, 4.5, 2.2, .14, GRIS, .02); caja(0, -.42, 2.97, 4.5, .06, .30, VERDE, .012)
    plano([(-1.45, -.4525, 2.855), (1.45, -.4525, 2.855), (1.45, -.4525, 3.085), (-1.45, -.4525, 3.085)], mat('rot', (1, 1, 1), .4, img='rotulo.png', emis={'dia': .05, 'tarde': .5, 'noche': 1.6}[LUZ]))
    # toldo con caída y ondas
    lona = mat('lona', (.004, .06, .034), .85, ruido=.3, esc=9, bump=.1); d = bpy.data.meshes.new('t'); N = 180; v = []; f = []
    for i in range(N + 1):
        x = -2.22 + 4.44 * i / N; o_ = .012 * math.sin(i * .9) + .006 * math.sin(i * .37)
        v += [(x, -.40, 2.86), (x, -.95, 2.74 + o_), (x, -.965, 2.61 + o_ * .6 + .018 * abs(math.sin(i * math.pi / 9)))]
        if i < N: k = i * 3; f += [(k, k + 1, k + 4, k + 3), (k + 1, k + 2, k + 5, k + 4)]
    d.from_pydata(v, [], f); d.materials.append(lona); o = bpy.data.objects.new('t', d); S.collection.objects.link(o); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .006; [setattr(p, 'use_smooth', True) for p in d.polygons]
    for s in (-1, 1): tubo((s * 2.0, -.02, 2.2), (s * 2.1, -.94, 2.73), .012, ALU)
    tubo((-2.24, -.95, 2.74), (2.24, -.95, 2.74), .016, ALU)
    # baldas escalonadas con montones de periódicos
    SITIO['papel'] = []; SITIO['rail'] = []
    for b in range(3):
        y0, z0 = -.30 - b * .22, .97 - b * .36; dy, dz = .155, .285; largo = math.hypot(dy, dz); u = Vector((0, dy / largo, dz / largo)); n = Vector((0, -dz / largo, dy / largo))
        plano([(-1.97, y0, z0), (1.97, y0, z0), (1.97, y0 + dy + .02, z0 + dz + .035), (-1.97, y0 + dy + .02, z0 + dz + .035)], OSC)
        caja(0, y0 - .036, z0 - .012, 3.96, .085, .012, ALU, .003); caja(0, y0 - .078, z0 - .035, 3.96, .012, .078, VERDE, .004)
        for s in (0, 1): x0 = -1.90 + s * 1.93; SITIO['rail'].append([(x0, y0 - .085, z0 - .068), (x0 + 1.87, y0 - .085, z0 - .068), (x0 + 1.87, y0 - .085, z0 - .004), (x0, y0 - .085, z0 - .004)])
        for i in range(10):
            xc = -1.90 + .185 + i * .374 + (.06 if i > 4 else 0); g = random.uniform(.022, .055); a, h = .345, .292; capas = max(4, int(g / .0055)); base = Vector((xc, y0, z0)) + u * .004
            for c in range(capas + 1):
                gi = random.uniform(-.011, .011) if c < capas else random.uniform(-.008, .008); e = Matrix.Translation(base + n * (g * (c + .5) / capas) + u * (h / 2) + Vector((random.uniform(-.005, .005), 0, 0))) @ Matrix((( 1, 0, 0, 0), (0, u.y, n.y, 0), (0, u.z, n.z, 0), (0, 0, 0, 1))) @ Matrix.Rotation(gi, 4, 'Z')
                bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.data.materials.append(BLANCO); o.matrix_world = e @ Matrix.Diagonal((a, h, g / capas * .82, 1)); 
                if c == capas: SITIO['papel'].append([e @ Vector((sx * a / 2, sy * h / 2, g / capas * .42)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    # revistas asomando detrás de cada balda y costados
    k = 0
    for z in (1.30,):
        for i in range(17): x = -1.86 + i * .232; plano([(x, -.10, z), (x + .2, -.10, z), (x + .2, -.05, z + .25), (x, -.05, z + .25)], rev, uvr(k)); k += 1
    caja(0, -.16, 1.292, 3.96, .12, .02, ALU, .004)
    # mostrador e interior
    caja(0, .02, 1.565, 3.98, .34, .035, ALU, .006); caja(0, .55, 1.75, 1.5, .02, .02, OSC, 0)
    for s in (-1, 1): caja(s * .70, .06, 2.15, .05, .1, 1.18, ALU, .006)
    fondo = mat('fondo', (.10, .075, .05), .7, ruido=.3, esc=5); caja(0, 1.0, 2.15, 1.5, .03, 1.3, fondo, 0)
    for f_ in range(3):
        z = 1.66 + f_ * .27; caja(0, .88, z, 1.4, .2, .015, ALU, .002); x = -.68
        while x < .62: a = random.uniform(.05, .11); h = random.uniform(.09, .2); caja(x + a / 2, .85, z + .008 + h / 2, a * .92, .08, h, mat('c%d%d' % (f_, int(x * 100)), random.choice([(.6, .05, .05), (.75, .5, .05), (.05, .2, .45), (.7, .7, .68), (.05, .3, .15), (.5, .1, .3), (.8, .3, .05)]), .35, coat=.4), .004); x += a
    for i in range(7): x = -.66 + i * .19; plano([(x, .0, 2.34), (x + .165, .0, 2.34), (x + .165, .0, 2.56), (x, .0, 2.56)], rev, uvr(20 + i))
    tubo((-.7, 0, 2.57), (.7, 0, 2.57), .006, ALU)
    for i, c in enumerate([(.75, .1, .1), (.1, .4, .2), (.8, .6, .1), (.15, .25, .6), (.8, .8, .78)]):   # botes de caramelos
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.042, depth=.11, location=(-.60 + i * .095, .02, 1.64)); bpy.context.object.data.materials.append(mat('b%d' % i, c, .25, coat=.8)); bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.044, depth=.02, location=(-.60 + i * .095, .02, 1.705)); bpy.context.object.data.materials.append(ALU)
    # izquierda: discos; derecha: películas y televisor en alto
    for s in (-1, 1): caja(s * 1.36, .10, 2.15, 1.27, .03, 1.2, OSC, .004)
    SITIO['disco'] = []; SITIO['peli'] = []
    for f_ in range(3):
        z = 1.60 + f_ * .315; caja(-1.36, .03, z - .008, 1.26, .10, .012, ALU, .002)
        for i in range(4): x = -1.955 + i * .302; q = [(x, .035, z), (x + .28, .035, z), (x + .28, .075, z + .28), (x, .075, z + .28)]; caja(x + .14, .064, z + .141, .284, .008, .284, NEGRO, .002, rot=(-.142, 0, 0)); q = [(p[0], p[1] - .012, p[2]) for p in q]; plano(q, CARTON); SITIO['disco'].append(q)
    for f_ in range(2):
        z = 1.60 + f_ * .235; caja(1.36, .03, z - .008, 1.26, .10, .012, ALU, .002)
        for i in range(3 - f_): x = .752 + i * .407; q = [(x, .03, z), (x + .385, .03, z), (x + .385, .06, z + .205), (x, .06, z + .205)]; plano(q, CARTON); SITIO['peli'].append(q)
    SITIO['tele'] = [tele(Matrix.Translation((1.60, -.34, 2.225)) @ Matrix.Rotation(-.24, 4, 'Z') @ Matrix.Rotation(.16, 4, 'X') @ Matrix.Scale(.92, 4), 1)]
    SITIO['radio'] = [radio(Matrix.Translation((.36, -.03, 1.69)) @ Matrix.Rotation(-.12, 4, 'Z') @ Matrix.Scale(1.05, 4))]
    # luz
    tubo((-1.9, -.25, 2.72), (1.9, -.25, 2.72), .012, mat('fluor', (1, .93, .8), .5, emis={'dia': 1.5, 'tarde': 9, 'noche': 16}[LUZ]))
    if LUZ == 'dia': mundo((.62, .76, 1), 1.0); sol(3.6, (1, .95, .86), math.radians(40), math.radians(-30), .03); area(0, -4.2, 1.6, 5, 2, 62, (1, .97, .92), (0, 0, 1.2)); area(0, -.3, 2.68, 3.6, .1, 16, (1, .92, .8), (0, 0, 1.4))
    if LUZ == 'tarde': mundo((.55, .42, .5), .42); sol(3.0, (1, .52, .22), math.radians(66), math.radians(-42), .02); area(0, -3.6, 1.3, 5, 2, 55, (1, .8, .62), (0, 0, 1.0)); area(0, -.32, 2.68, 3.7, .12, 42, (1, .84, .62), (0, -.2, .9))
    if LUZ == 'noche': mundo((.05, .08, .2), .35); area(-5, -5, 5, 1, 1, 160, (1, .62, .3), (0, 0, .8)); area(0, -3.4, 1.4, 5, 2, 26, (1, .86, .68), (0, 0, 1.0)); area(0, -.36, 2.68, 3.7, .14, 62, (1, .87, .68), (0, -.25, .8)); area(0, .3, 2.5, 1.2, .3, 9, (1, .8, .55), (0, .9, 1.8))
    cam = camara((0, -11.5, 1.66), (0, 0, 1.56), 36 / 4.62 * 11.05, ANCHO, round(ANCHO * .76))
elif QUE == 'tele':
    yeso = mat('yeso', (.55, .47, .34), .9, ruido=.14, esc=2.5, bump=.12); azul = mat('azulejo', (.05, .13, .3), .18, ruido=.25, esc=20, coat=.6)
    plano([(-2, .72, -2), (.62, .72, -2), (.62, .72, 2), (-2, .72, 2)], yeso); plano([(.62, .72, -2), (.62, -2, -2), (.62, -2, 2), (.62, .72, 2)], yeso); plano([(-2, .72, .62), (2, .72, .62), (2, -2, .62), (-2, -2, .62)], mat('techo', (.6, .55, .46), .9, ruido=.1, esc=3))
    for i in range(18):
        for k in range(2): caja(-1.9 + i * .145, .712, -.72 - k * .145, .139, .014, .139, azul, .003)
    SITIO['tele'] = [tele(Matrix.Rotation(-.10, 4, 'Z') @ Matrix.Rotation(.05, 4, 'X'), 1)]
    tubo((.2, .4, -.1), (.55, .70, .3), .004, NEGRO); mundo((.4, .42, .48), .6); area(-1.3, -1.6, .55, .8, .5, 60, (1, .85, .64), (0, 0, 0)); area(1.2, -1.8, -.6, 1.2, .8, 26, (.7, .8, 1), (0, 0, 0)); area(-.2, -.9, -1.1, .8, .3, 4, (1, .8, .6), (0, .5, -.2))
    cam = camara((0, -3.2, -.06), (0, 0, .0), 36 / .80 * 3.14, ANCHO, round(ANCHO * .98))
else:
    zinc = mat('zinc', (.5, .5, .5), .28, .9, ruido=.22, esc=11, bump=.05); plano([(-3, -3, -.102), (3, -3, -.102), (3, 1.2, -.102), (-3, 1.2, -.102)], zinc)
    rev = mat('rev', (1, 1, 1), .4, img='revistas.png'); 
    for i in range(9): x = -.62 + i * .14; k = 9 + i; a, b = (k % 8) / 8, 1 - (k // 8 + 1) / 6; plano([(x, .42, -.10), (x + .132, .42, -.10), (x + .132, .50, .09), (x, .50, .09)], rev, ((a, b), (a + 1 / 8, b), (a + 1 / 8, b + 1 / 6), (a, b + 1 / 6)))
    plano([(-3, .56, -.2), (3, .56, -.2), (3, .56, 2), (-3, .56, 2)], mat('f', (.05, .1, .075), .6, ruido=.3, esc=6))
    SITIO['radio'] = [radio(Matrix.Identity(4))]; mundo((.5, .55, .65), .7); area(-.8, -1.1, 1.0, .7, .5, 34, (1, .9, .75), (0, 0, 0)); area(1.0, -1.3, .4, .5, .9, 14, (.8, .88, 1), (0, 0, 0))
    cam = camara((0, -2.6, .17), (0, 0, .062), 36 / .43 * 2.6, ANCHO, round(ANCHO * .98))
bpy.context.view_layer.update(); json.dump({k: [cuad(cam, q) for q in v] for k, v in SITIO.items()}, open(AQUI + '/' + QUE + '.json', 'w'))
S.render.image_settings.file_format = 'PNG'; CERCA = len(sys.argv) > 5
if CERCA:   # solo las baldas de prensa, para verlas de cerca: franja del 57 % al 92 % de la altura
    S.render.use_border = S.render.use_crop_to_border = True; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = 0, 1, .08, .43
S.render.filepath = AQUI + '/salida/' + QUE + ('-cerca-' if CERCA else '-') + LUZ + '.png'; S.render.threads_mode = 'AUTO'; bpy.ops.render.render(write_still=True)
