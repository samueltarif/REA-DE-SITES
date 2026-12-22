"""Monta a 01331.2533.000 no Blender, exporta GLBs (computador e celular) e a fonte .blend. Unidade: 1 mm = 0,0045, como no projeto.

Uso: blender.exe -b --factory-startup --python montar_glbs.py
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

AQUI = Path(RAIZ + "/experimentos-3d/cat-02-herose-01331")
sys.path.insert(0, RAIZ + "/experimentos-3d/f4-criogenico/blender")
import build_cryo_glbs as v1  # noqa: E402  (so leitura: materiais PBR e limpeza de malha)
import build_cryo_glbs_v2 as v2  # noqa: E402

S, CODIGO = v1.MM_TO_DISPLAY, "01331.2533.000"
MAN = json.loads((AQUI / "cad/manifesto_cad.json").read_text(encoding="utf-8"))
F, RECUO, FUNDO = MAN["foto"], MAN["estimadas"]["rebaixoCubo"], 30.2
DESK = {"Haste_Inox": 0.6}
ARO, CONCAVO, MEIO_LADO, LADO_CURTO = 1.07, 4.5, math.radians(17.5), math.radians(-30)  # fator de altura, mm, angulos
MOB = {"Haste_Inox": 0.3, "Corpo_Inox_CF8": 0.45, "Castelo_Bronze": 0.5}


def vazio(nome, pai=None, z=0.0):
    o = bpy.data.objects.new(nome, None)
    bpy.context.scene.collection.objects.link(o)
    o.parent, o.location.z = pai, z * S
    return o


def suave(a, b, r):
    t = min(1.0, max(0.0, (r - a) / (b - a)))
    return t * t * (3 - 2 * t)


def ajustar_volante(malha):
    """Aproxima a copia da foto da 01331: cubo recuado, aro mais alto por baixo e lados curtos mais concavos. B = 100 nao muda."""
    raio0, raio1, cone = F["cuboRaioBase"], F["cuboRaioTopo"], MAN["faceCubo"] - 7.0 - F["cuboBase"]
    base = F["cuboBase"] - (F["aroTopo"] - 5.0)
    for v in malha.vertices:
        r, ang = math.hypot(v.co.x, v.co.y), math.atan2(v.co.y, v.co.x)
        fora = suave(13.0, 27.0, r)
        v.co.z = 5.0 - (5.0 - v.co.z) * (1 + (ARO - 1) * fora) - RECUO * (1 - fora)
        d = min(abs((ang - LADO_CURTO - k * 2 * math.pi / 3 + math.pi) % (2 * math.pi) - math.pi) for k in range(3)) / MEIO_LADO
        if d < 1:
            novo = r - CONCAVO * suave(18.0, 34.0, r) * (1 - d * d)
            v.co.x, v.co.y, r = v.co.x * novo / r, v.co.y * novo / r, novo
        lim = raio0 + (raio1 - raio0) * (v.co.z - base) / cone - 0.15
        if r > 6 and v.co.z < base + cone - 0.3 and r > lim:  # cubo original fica dentro do cone, sem degrau
            v.co.x, v.co.y = v.co.x * lim / r, v.co.y * lim / r


def volante(pai):
    """Copia da malha aprovada na M-F5.1, com as gravacoes HEROSE e o ajuste a foto da 01331; o original nao e tocado."""
    bpy.ops.import_scene.gltf(filepath=RAIZ + "/experimentos-3d/f5-1-volante-herose/origem/Volante-HEROSE-Aluminio.glb")
    o = next(x for x in bpy.context.selected_objects if x.type == "MESH")
    o.data.transform(Matrix.Rotation(math.radians(270), 4, "Z") @ Matrix.Scale(1000, 4) @ o.matrix_world)
    o.parent, o.matrix_world = None, Matrix.Identity(4)
    ent = next(m for m in o.data.materials)
    if o.data.has_custom_normals:
        bpy.context.view_layer.objects.active = o
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    ajustar_volante(o.data)
    o.data.transform(Matrix.Scale(S, 4) @ Matrix.Translation((0, 0, F["aroTopo"] - 5.0)))
    bpy.ops.wm.obj_import(filepath=next(str(AQUI / "cad" / p["obj"]) for p in MAN["pecas"] if p["nome"] == "Saia_Cubo"), forward_axis="Y", up_axis="Z")
    saia = bpy.context.selected_objects[0]
    saia.scale = (S, S, S)
    v1.clean_mesh_and_uv(saia)
    v2.decimate({"s": saia}, {"s": 0.3})
    v1.finalize_sharp_edges_and_uv(saia)
    saia.data.materials.clear()
    saia.data.materials.append(ent)
    cor = o.data.color_attributes[0]
    saia.data.uv_layers[0].name = o.data.uv_layers[0].name
    novo = saia.data.color_attributes.new(name=cor.name, type=cor.data_type, domain=cor.domain)
    for c in novo.data:
        c.color = (1, 1, 1, 1)
    bpy.ops.object.select_all(action="DESELECT")
    saia.select_set(True)
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.join()
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    o.name = o.data.name = "Volante_Aluminio"
    o.data.color_attributes.active_color_index = 0
    pivo(o, F["cuboBase"], pai)
    return o


def pivo(o, z, pai):
    o.data.transform(Matrix.Translation((0, 0, -z * S)))
    o.parent, o.location = pai, (0, 0, z * S)


def liso(nome, cor, rug, met):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = (*cor, 1), rug, met
    return m


def plaqueta():
    """Plaqueta de apoio, fora da valvula: base inclinada com o codigo em alto-relevo. Um unico no para remover ou ocultar."""
    no = vazio("Plaqueta_Codigo")
    no.location = (0, -66 * S, 0)
    bpy.ops.mesh.primitive_cube_add(size=1)
    base = bpy.context.active_object
    base.data.transform(Matrix.Diagonal((78 * S, 3 * S, 17 * S, 1)))
    bpy.ops.object.text_add()
    txt = bpy.context.active_object
    c = txt.data
    c.body, c.font = CODIGO, bpy.data.fonts.load(r"C:\Windows\Fonts\arialbd.ttf")
    c.size, c.extrude, c.bevel_depth, c.bevel_resolution, c.resolution_u = 11.2 * S, 0.55 * S, 0.05 * S, 1, 5
    c.align_x, c.align_y = "CENTER", "CENTER"
    bpy.ops.object.convert(target="MESH")
    txt.data.transform(Matrix.Translation((0, -1.85 * S, 0)) @ Matrix.Rotation(math.radians(90), 4, "X"))
    mod = base.modifiers.new("Chanfro", "BEVEL")
    mod.width, mod.segments = 0.7 * S, 3
    bpy.context.view_layer.objects.active = base
    bpy.ops.object.modifier_apply(modifier=mod.name)
    giro = Matrix.Translation((0, 0, 9.0 * S)) @ Matrix.Rotation(math.radians(-18), 4, "X")
    for o, nome, mat in ((base, "Plaqueta_Base", liso("Mat_Plaqueta_Base", (0.035, 0.04, 0.05), 0.45, 0.0)), (txt, "Plaqueta_Texto", liso("Mat_Plaqueta_Texto", (0.86, 0.88, 0.9), 0.4, 0.0))):
        o.data.transform(giro)
        o.name = o.data.name = nome
        o.data.materials.clear()
        o.data.materials.append(mat)
        o.parent = no
        v1.finalize_sharp_edges_and_uv(o)
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    no["removivel"] = True


def montar(razoes, salvar):
    v1.reset_scene()
    mats = {k: v1.build_pbr_material(k, v1.MAT_SPECS[k]) for k in {p["material"] for p in MAN["pecas"]} if k in v1.MAT_SPECS}
    raiz = vazio("HEROSE_01331_2533_000", z=FUNDO)
    grupos = {"fixo": raiz, "gira": vazio("Conjunto_Haste_Volante", raiz), "sobe": vazio("Conjunto_Obturador", raiz)}
    raiz["codigo"], raiz["unidadesPorMm"], raiz["cursoMm"] = CODIGO, S, MAN["cursoMm"]
    raiz["alturaFechadaMm"], raiz["alturaAbertaMm"], raiz["passoRoscaMm"] = F["aroTopo"], MAN["documentadas"]["H"], MAN["estimadas"]["passoRosca"]
    for p in MAN["pecas"]:
        if p["nome"] == "Saia_Cubo":
            continue
        bpy.ops.wm.obj_import(filepath=str(AQUI / "cad" / p["obj"]), forward_axis="Y", up_axis="Z")
        o = bpy.context.selected_objects[0]
        o.scale = (S, S, S)
        v1.clean_mesh_and_uv(o)
        o.data.materials.clear()
        o.data.materials.append(mats[p["material"]])
        v2.decimate({p["nome"]: o}, {k: v for k, v in razoes.items() if k == p["nome"]})  # antes de separar arestas: malha fechada
        v1.finalize_sharp_edges_and_uv(o)
        o.name = o.data.name = p["nome"]
        pivo(o, p["pivoZ"], grupos[p["grupo"]])
        if p["nome"] == "Parafuso_Castelo":
            o.name, xy = "Parafuso_Castelo_1", F["parafusoXY"]
            for i, (x, y) in enumerate(((-xy, -xy), (xy, -xy), (xy, xy), (-xy, xy))):
                q = o if i == 0 else o.copy()
                if i:
                    q.name = f"Parafuso_Castelo_{i + 1}"
                    bpy.context.scene.collection.objects.link(q)
                q.location = (x * S, y * S, F["placaBronzeTopo"] * S)
    volante(grupos["gira"])
    plaqueta()
    for o in list(bpy.data.objects):
        if o.type != "MESH" and not o.children:
            bpy.data.objects.remove(o)
    if salvar:
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=str(AQUI / "herose-01331-2533-000.blend"))


(AQUI / "glb").mkdir(exist_ok=True)
for razoes, nome in ((DESK, "desktop"), (MOB, "mobile")):
    montar(razoes, nome == "desktop")
    alvo = AQUI / f"glb/herose-01331-2533-000-{nome}.glb"
    bpy.ops.export_scene.gltf(filepath=str(alvo), export_format="GLB", export_yup=True, export_apply=True, export_tangents=False,
                              export_image_format="WEBP", export_image_quality=80, export_vertex_color="ACTIVE", export_extras=True)
    print("EXPORTADO", nome, alvo.stat().st_size, sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"))
