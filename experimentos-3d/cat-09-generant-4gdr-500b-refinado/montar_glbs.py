"""Versao visual refinada. Monta materiais PBR, pivos, plaqueta e oclusao no Blender e exporta os GLBs (computador, celular e corte). Unidade glTF: metro.

Uso: blender -b --factory-startup --python montar_glbs.py
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import json
import math
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

AQUI, S = Path(RAIZ + "/experimentos-3d/cat-09-generant-4gdr-500b-refinado"), 0.001
MAN = json.loads((AQUI / "cad/manifesto_cad.json").read_text(encoding="utf-8"))
APROVADA = AQUI.with_name("cat-09-generant-4gdr-500b")  # texturas e plaqueta reaproveitadas sem copia
C, CODIGO, TEX = MAN["cad"], "4GDR-500B-V-C", APROVADA / "texturas"
FUNDO = -C["fundo"]
# cor linear, rugosidade, metal, conjunto de textura, ladrilho em mm, forca da normal
MATS = {"Latao_Forjado": (None, 1, 1, "latao_forjado", 26, 0.9), "Latao_Usinado": (None, 1, 1, "latao_usinado", 14, 0.8),
        "Inox_Usinado": ((0.60, 0.60, 0.60), 1, 1, "inox", 12, 0.8), "Aco_Zincado": ((0.53, 0.56, 0.60), 0.9, 1, "inox", 12, 0.6),
        "Aco_Mola": ((0.30, 0.31, 0.33), 0.34, 1, None, 1, 0), "Elastomero": ((0.018, 0.018, 0.02), 0.72, 0, None, 1, 0),
        "Secao_Latao": ((0.82, 0.62, 0.31), 1, 1, "secao", 22, 0.7), "Secao_Aco": ((0.56, 0.58, 0.61), 1, 1, "secao", 22, 0.7),
        "Plaqueta_Base": ((0.03, 0.033, 0.04), 0.45, 0, None, 1, 0), "Plaqueta_Texto": ((0.86, 0.87, 0.88), 0.4, 0, None, 1, 0)}
TOM_SECAO = {"Corpo": 1.0, "Camara_Superior": 0.92, "Tampa_Inferior": 0.68, "Bucha_Guia": 0.6, "Obturador": 0.8, "Inserto_Roscado": 0.6}


def imagem(arq, dados):
    i = bpy.data.images.load(str(TEX / arq), check_existing=True)
    if dados:
        i.colorspace_settings.name = "Non-Color"
    return i


def material(nome):
    m = bpy.data.materials.get("Mat_" + nome)
    if m:
        return m
    cor, rug, met, tex, _, forca = MATS[nome]
    m = bpy.data.materials.new("Mat_" + nome)
    m.use_nodes = True
    nt = m.node_tree
    b, liga = nt.nodes["Principled BSDF"], nt.links.new
    b.inputs["Base Color"].default_value = (*(cor or (1, 1, 1)), 1)
    b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = rug, met
    if tex:
        def no(arq, dados):
            n = nt.nodes.new("ShaderNodeTexImage")
            n.image = imagem(arq, dados)
            return n
        if cor is None:
            liga(no(tex + "_cor.jpg", False).outputs[0], b.inputs["Base Color"])
        sep, orm = nt.nodes.new("ShaderNodeSeparateColor"), no(tex + "_orm.jpg", True)
        liga(orm.outputs[0], sep.inputs[0])
        liga(sep.outputs[1], b.inputs["Roughness"])
        liga(sep.outputs[2], b.inputs["Metallic"])
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = forca
        liga(no(tex + "_normal.png", True).outputs[0], nm.inputs["Color"])
        liga(nm.outputs[0], b.inputs["Normal"])
    return m


def ler(p, nivel):
    return dict(np.load(AQUI / f"cad/malhas/{p['nome']}-{nivel}.npz"))


def objeto(p, d, nome):
    me = bpy.data.meshes.new(nome)
    v = d["v"].copy()
    v[:, 2] -= p["pivoZ"]
    me.from_pydata((v * S).tolist(), [], d["t"].tolist())
    slots = ["Latao_Forjado", p["material"], "Secao_Latao" if "Latao" in p["material"] else "Secao_Aco" if p["material"] != "Elastomero" else "Elastomero"]
    usados = sorted(set(d["m"].tolist()))
    lad = np.ones(len(d["m"]))
    for i in usados:
        me.materials.append(material(slots[i]))
        lad[d["m"] == i] = MATS[slots[i]][4]
    me.polygons.foreach_set("material_index", np.searchsorted(usados, d["m"]).astype(np.int32))
    uv = me.uv_layers.new(name="UVMap")
    uv.data.foreach_set("uv", (d["uv"] / lad[:, None, None]).reshape(-1).astype(np.float32))
    me.polygons.foreach_set("use_smooth", np.ones(len(d["t"]), bool))
    me.normals_split_custom_set(d["n"].reshape(-1, 3).tolist())
    o = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def oclusao(o, d, p, cena, raios=40, alcance=16.0):
    """Sombra de contato por vertice, em COLOR_0; a secao recebe um tom por peca para separar os componentes."""
    rng = np.random.default_rng(7)
    k = np.arange(raios) + 0.5
    ph, th = np.arccos(1 - k / raios), math.pi * (1 + 5 ** 0.5) * k
    hemi = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)
    t, n = d["t"].reshape(-1), d["n"].reshape(-1, 3)
    chave = np.concatenate([t[:, None], np.round(n * 4).astype(int)], 1)
    _, prim, inv = np.unique(chave, axis=0, return_index=True, return_inverse=True)
    val = np.ones(len(prim))
    for j, c in enumerate(prim):
        w = Vector(n[c])
        q = Vector((0, 0, 1)).rotation_difference(w) if w.z > -0.9999 else Matrix.Rotation(math.pi, 3, "X").to_quaternion()
        base, s = Vector(d["v"][t[c]]) + w * 0.06, 0.0
        for h in hemi[rng.integers(0, 2)::2]:
            r = cena.ray_cast(base, q @ Vector(h), alcance)
            s += 1.0 if r[0] is None else min(1.0, r[3] / alcance) ** 0.6
        val[j] = s / len(hemi[::2])
    a = 0.30 + 0.70 * np.clip(val, 0, 1)[inv.reshape(-1)]
    sec = np.repeat(d["m"] == 2, 3)
    a[sec] = TOM_SECAO.get(p["nome"], 0.8)
    cor = o.data.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
    cor.data.foreach_set("color", np.stack([a, a, a, np.ones_like(a)], 1).reshape(-1).astype(np.float32))


def cena_bvh(nivel):
    vs, ts, b = [], [], 0
    for p in MAN["pecas"]:
        d = ler(p, nivel if nivel != "corte" or p["corte"] else "celular")
        for x, y in MAN["parafusosXY"] if p["nome"] == "Parafuso" else [(0, 0)]:
            if p["nome"] == "Tampao" or (nivel == "corte" and y < -1):
                continue
            vs.append(d["v"] + (x, y, 0))
            ts.append(d["t"] + b)
            b += len(d["v"])
    return BVHTree.FromPolygons(np.concatenate(vs).tolist(), np.concatenate(ts).tolist())


def montar(nivel):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    raiz = bpy.data.objects.new("GENERANT_4GDR_500B_V_C", None)
    bpy.context.scene.collection.objects.link(raiz)
    raiz.location.z = FUNDO * S
    raiz["codigo"], raiz["unidadesPorMm"] = CODIGO, S
    bvh = cena_bvh(nivel)
    for p in MAN["pecas"]:
        nome = p["nome"]
        if nivel == "corte" and not p["corte"]:
            continue
        d = ler(p, nivel)
        o = objeto(p, d, nome)
        oclusao(o, d, p, bvh)
        o["origem"] = p["origem"]
        lugares = [Matrix.Translation((0, 0, p["pivoZ"] * S))]
        if nome == "Parafuso":
            lugares = [Matrix.Translation((x * S, y * S, 0)) for x, y in MAN["parafusosXY"]]
        if nome == "Tampao":
            lugares = [Matrix.Translation((0, 32.0 * S, C["eixoBocas"] * S)) @ Matrix.Rotation(math.radians(-90), 4, "X")]
        for i, m in enumerate(lugares):
            q = o if i == 0 else o.copy()
            if i:
                bpy.context.scene.collection.objects.link(q)
            q.name = nome if len(lugares) == 1 else f"{nome}_{i + 1}"
            q.parent, q.matrix_local = raiz, m
    if nivel != "corte":
        import plaqueta
        plaqueta.criar(CODIGO, material, S)


def main():
    import sys
    sys.path.insert(0, str(APROVADA))
    (AQUI / "glb").mkdir(exist_ok=True)
    for nivel in ("computador", "celular", "corte"):
        montar(nivel)
        if nivel == "computador":
            bpy.ops.file.pack_all()
            bpy.ops.wm.save_as_mainfile(filepath=str(AQUI / "generant-4gdr-500b-v-c-refinado.blend"))
        alvo = AQUI / f"glb/generant-4gdr-500b-v-c-refinado-{nivel}.glb"
        bpy.ops.export_scene.gltf(filepath=str(alvo), export_format="GLB", export_yup=True, export_apply=False, export_tangents=False,
                                  export_image_format="AUTO", export_vertex_color="ACTIVE", export_extras=True)
        print("EXPORTADO", nivel, alvo.stat().st_size, sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"), flush=True)


main()
