"""Confere os GLBs reimportados: cotas, pivos, malha fechada, colisao no curso e desvio em relacao ao CAD oficial da Generant.

Uso: blender -b --factory-startup --python conferir_glb.py
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import json
import math
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

AQUI, S = Path(RAIZ + "/experimentos-3d/cat-09-generant-4gdr-500b-refinado"), 0.001
OFICIAL = Path(RAIZ + "/biblioteca-3d/modelos/fabricantes/generant-4gdr-500b/4GDR-500B.glb")
EXTERNAS = ("Corpo", "Camara_Superior", "Tampa_Inferior", "Diafragma", "Parafuso_", "Porca_Trava", "Parafuso_Regulagem", "Barra_T", "Inserto_Roscado")
rel = {}


def malha(o, m=None):
    m = np.array(m or o.matrix_world)
    v = np.array([p.co[:] for p in o.data.vertices])
    o.data.calc_loop_triangles()
    return (v @ m[:3, :3].T + m[:3, 3]) / S, np.array([t.vertices[:] for t in o.data.loop_triangles])


def arvore(pares):
    vs, ts, b = [], [], 0
    for v, t in pares:
        vs.append(v)
        ts.append(t + b)
        b += len(v)
    return BVHTree.FromPolygons(np.concatenate(vs).tolist(), np.concatenate(ts).tolist())


def abertas(o):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-6)
    n = sum(1 for e in bm.edges if len(e.link_faces) != 2)
    bm.free()
    return n


for nivel in ("computador", "celular"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(AQUI / f"glb/generant-4gdr-500b-v-c-refinado-{nivel}.glb"))
    O = {o.name: o for o in bpy.data.objects if o.type == "MESH"}
    M = {n: malha(o) for n, o in O.items() if not n.startswith("Plaqueta")}
    fora = [M[n] for n in M if n.startswith(EXTERNAS)]
    todos = np.concatenate([v for v, _ in fora])
    r = {"altura": round(float(np.ptp(todos[:, 2])), 2), "flange": round(float(np.ptp(M["Camara_Superior"][0][:, 1])), 2),
         "base_no_piso": round(float(todos[:, 2].min()), 3), "triangulos": int(sum(len(t) for _, t in M.values()))}
    r["pivos_no_eixo"] = {n: [round(c * 1000, 3) for c in O[n].matrix_world.translation[:2]] for n in ("Parafuso_Regulagem", "Barra_T", "Mola_Regulagem", "Mola_Obturador", "Obturador")}
    r["arestas_abertas"] = {n: a for n, a in ((n, abertas(O[n])) for n in M) if a}
    r["normais_invertidas"] = [n for n in M if (lambda bm: (bm.from_mesh(O[n].data), bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-6), bm.calc_volume(signed=True) < 0)[2])(bmesh.new())]
    # colisao: cruzamento de triangulos entre moveis e fixas ao longo do curso
    fixas = {n: arvore([M[n]]) for n in ("Corpo", "Tampa_Inferior", "Bucha_Guia", "Tubo_Sensor")}
    cruza = []
    for k in range(9):
        for n in ("Obturador", "Disco_Vedacao", "Haste_Acionadora"):
            v, t = M[n]
            a = arvore([(v - (0, 0, 0.02 + 1.6 * k / 8), t)])
            cruza += [(k, n, f, len(q)) for f, b in fixas.items() if (q := a.overlap(b))]
        ang = -5 * k / 8 / 1.27 * 2 * math.pi
        g = Matrix.Rotation(ang, 4, "Z")
        for n in ("Parafuso_Regulagem", "Barra_T"):
            v, t = M[n]
            a = arvore([((v @ np.array(g)[:3, :3].T) - (0, 0, 5 * k / 8), t)])
            cruza += [(k, n, f, len(q)) for f in ("Camara_Superior", "Inserto_Roscado") if (q := a.overlap(arvore([M[f]])))]
    r["cruzamentos"] = cruza
    # desvio em relacao ao CAD oficial: vertices do arquivo do fabricante ate a superficie do modelo
    meu = arvore(fora + [M[n] for n in M if n.startswith("Tampao")])
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(OFICIAL))
    d = []
    for o in set(bpy.data.objects) - antes:
        if o.type == "MESH":
            v, _ = malha(o)
            v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1) if np.ptp(v[:, 2]) < 100 else v
            v[:, 2] -= v[:, 2].min()
            rr = np.hypot(v[:, 0], v[:, 1])
            dist = np.array([meu.find_nearest(Vector(p))[3] for p in v])
            d.append((v, dist, rr))
    v, dist = np.concatenate([x[0] for x in d]), np.concatenate([x[1] for x in d])
    x, y, z = v.T
    areas = {"I_saliencia": (x > 16) & (abs(y) < 13.3) & (z > 60.9) & (z < 96), "II_ressalto": (np.hypot(x, y) < 14.8) & (z > 107) & (z < 110.7),
             "III_porta": (y < -12) & (abs(x) < 8.2) & (abs(z - 32.54) < 8.2)}
    r["desvio_por_area_mm"] = {n: {"vertices": int(m.sum()), "max": round(float(dist[m].max()), 2)} for n, m in areas.items()}
    fica = ~np.any(list(areas.values()), axis=0)
    r["desvio_fora_das_areas_mm"] = {"vertices": int(fica.sum()), "mediana": round(float(np.median(dist[fica])), 4), "p99": round(float(np.percentile(dist[fica], 99)), 3), "acima_0_2": int((dist[fica] > 0.2).sum())}
    r["desvio_cad_mm"] = {"vertices": len(dist), "mediana": round(float(np.median(dist)), 4), "p95": round(float(np.percentile(dist, 95)), 4), "p99": round(float(np.percentile(dist, 99)), 3), "max": round(float(dist.max()), 2),
                          "acima_0_2": int((dist > 0.2).sum()), "onde": [[round(float(c), 1) for c in p] + [round(float(q), 2)] for p, q in sorted(zip(v.tolist(), dist.tolist()), key=lambda x: -x[1])[:400:50]]}
    rel[nivel] = r
(AQUI / "validador").mkdir(exist_ok=True)
(AQUI / "validador/conferencia_glb.json").write_text(json.dumps(rel, indent=1, ensure_ascii=False), encoding="utf-8")
print("RESULTADO", json.dumps(rel, ensure_ascii=False))
