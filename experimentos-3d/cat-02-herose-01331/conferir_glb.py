"""Confere o GLB exportado, reimportado em cena limpa: escala, FF, H, B, normais, pivos, giro e hierarquia. Uso: blender -b --python conferir_glb.py"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import json
import math
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils.bvhtree import BVHTree

AQUI, S = Path(RAIZ + "/experimentos-3d/cat-02-herose-01331"), 0.0045
rel = {}


def pontos(o):
    m = np.array(o.matrix_world)
    v = np.array([p.co[:] for p in o.data.vertices])
    return (v @ m[:3, :3].T + m[:3, 3]) / S


for nome in ("desktop", "mobile"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    arq = AQUI / f"glb/herose-01331-2533-000-{nome}.glb"
    bpy.ops.import_scene.gltf(filepath=str(arq))
    O = {o.name: o for o in bpy.data.objects}
    raiz, giro = O["HEROSE_01331_2533_000"], O["Conjunto_Haste_Volante"]
    z0, r = raiz.matrix_world.translation.z / S, {}
    corpo, vol = pontos(O["Corpo_Inox_CF8"]), pontos(O["Volante_Aluminio"])
    r["FF"] = round(float(np.ptp(corpo[:, 0])), 2)
    r["RA"] = round(float(np.ptp(corpo[corpo[:, 0] > 57.0, 1])), 2)
    r["B_giro"] = round(2 * float(np.hypot(vol[:, 0], vol[:, 1]).max()), 2)
    r["altura_fechada"] = round(float(vol[:, 2].max() - z0), 2)
    porca = pontos(O["Porca_Prensa_Gaxeta"])
    r["S2"] = round(float(np.ptp(porca[:, 1])), 2)
    giro.location.z += raiz["cursoMm"] * S
    giro.rotation_mode = "XYZ"
    giro.rotation_euler.z = raiz["cursoMm"] / raiz["passoRoscaMm"] * 2 * math.pi
    bpy.context.view_layer.update()
    fixas = [o for o in O.values() if o.type == "MESH" and o.parent == raiz]

    def arvore(o):
        return BVHTree.FromPolygons([o.matrix_world @ v.co for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons])

    fix, toques = {o.name: arvore(o) for o in fixas}, set()
    z_ab, giros = giro.location.z, 24
    for k in range(giros + 1):  # volante e porca contra tudo que e fixo, da posicao fechada a aberta
        giro.location.z = z_ab - raiz["cursoMm"] * S * (1 - k / giros)
        giro.rotation_euler.z = k / giros * raiz["cursoMm"] / raiz["passoRoscaMm"] * 2 * math.pi
        bpy.context.view_layer.update()
        for n in ("Volante_Aluminio", "Porca_Volante", "Arruela_Volante"):
            toques |= {f"{n} x {f}" for f, a in fix.items() if arvore(O[n]).overlap(a)}
    r["pecas_fixas_testadas"], r["colisoes_no_giro"] = len(fix), sorted(toques)
    ab = pontos(O["Volante_Aluminio"])
    r["H_aberta"] = round(float(ab[:, 2].max() - z0), 2)
    r["B_apos_giro"] = round(2 * float(np.hypot(ab[:, 0], ab[:, 1]).max()), 2)
    r["voltas"] = round(raiz["cursoMm"] / raiz["passoRoscaMm"], 2)
    r["pivos_no_eixo"] = all(abs(o.matrix_world.translation.x) < 1e-6 and abs(o.matrix_world.translation.y) < 1e-6 for n, o in O.items() if not n.startswith(("Parafuso", "Plaqueta")))
    r["escala_unitaria"] = all(abs(c - 1) < 1e-6 for o in O.values() for c in o.scale)
    malhas, inv = [o for o in O.values() if o.type == "MESH"], {}
    for o in malhas:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-6)
        abertas, vol3 = sum(1 for e in bm.edges if not e.is_manifold), bm.calc_volume(signed=True)
        n = np.array([l.normal[:] for l in o.data.loops])
        inv[o.name] = [abertas, vol3 > 0, bool(np.isfinite(n).all() and abs(np.linalg.norm(n, axis=1) - 1).max() < 1e-3)]
        bm.free()
    r["arestas_nao_fechadas"] = {k: v[0] for k, v in inv.items() if v[0]}
    r["normais_para_fora"], r["normais_unitarias"] = all(v[1] for v in inv.values()), all(v[2] for v in inv.values())
    volcm = sum(1 for _ in malhas)
    r["malhas"], r["triangulos"], r["bytes"] = volcm, sum(len(o.data.polygons) for o in malhas), arq.stat().st_size
    bm = bmesh.new(); bm.from_mesh(O["Volante_Aluminio"].data); r["volanteKg_2.7"] = round(abs(bm.calc_volume()) / S**3 * 2.7e-6, 3); bm.free()
    r["COLOR_0"], r["plaqueta_independente"] = bool(O["Volante_Aluminio"].data.color_attributes), O["Plaqueta_Codigo"].parent is None
    rel[nome] = r
(AQUI / "comparacao/conferencia_glb.json").write_text(json.dumps(rel, indent=1, ensure_ascii=False), encoding="utf-8")
print("CONFERE", json.dumps(rel, ensure_ascii=False))
