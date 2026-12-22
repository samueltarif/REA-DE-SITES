"""Gera FCStd, STEP, OBJ e manifesto da 01331.2533.000 e confere cotas, encaixes, curso e massa.

Uso: "<raiz>/FreeCAD 26.3/bin/freecadcmd.exe" gerar_cad.py
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import json
import sys
from pathlib import Path

AQUI = Path(RAIZ + "/experimentos-3d/cat-02-herose-01331")
sys.path.insert(0, str(AQUI))

import FreeCAD  # noqa: E402
import MeshPart  # noqa: E402
import Part  # noqa: E402

import pecas_01331 as p  # noqa: E402

SAIDA = AQUI / "cad"
# material, densidade (g/cm3), pivo Z (mm), grupo de movimento
INFO = {
    "Corpo_Inox_CF8": ("Mat_Inox_CF8_Fundido", 7.75, 0, "fixo"), "Castelo_Bronze": ("Mat_Bronze_Castelo", 8.8, 44.3, "fixo"),
    "Junta_Castelo": ("Mat_PTFE_Carbono", 2.2, 43.3, "fixo"), "Parafuso_Castelo": ("Mat_Inox_Polido", 7.9, 0, "fixo"),
    "Porca_Prensa_Gaxeta": ("Mat_Latao_Usinado", 8.4, 75.7, "fixo"), "Bucha_Gaxeta": ("Mat_Latao_Usinado", 8.4, 83.8, "fixo"),
    "Mola_Prato": ("Mat_Inox_Polido", 7.9, 90.2, "fixo"), "Gaxeta_PTFE": ("Mat_PTFE_Natural", 2.2, 75.3, "fixo"),
    "Haste_Inox": ("Mat_Inox_Usinado", 7.9, 0, "gira"), "Obturador_Latao": ("Mat_Latao_Usinado", 8.4, 2.9, "sobe"),
    "Vedacao_Obturador": ("Mat_PTFE_Carbono", 2.2, 2.9, "sobe"), "Fixador_Obturador": ("Mat_Inox_Polido", 7.9, 1.4, "sobe"),
    "Saia_Cubo": ("Aluminio acetinado", 2.7, 0, "gira"), "Arruela_Volante": ("Mat_Inox_Polido", 7.9, p.FACE_CUBO, "gira"),
    "Porca_Volante": ("Mat_Inox_Polido", 7.9, p.FACE_CUBO + 0.8, "gira"),
}


def malha(nome, forma):
    fina = nome in ("Corpo_Inox_CF8", "Castelo_Bronze")
    m = MeshPart.meshFromShape(Shape=forma, LinearDeflection=0.05 if fina else 0.04, AngularDeflection=0.14 if fina else 0.16, Relative=False)
    if nome == "Haste_Inox":
        m = MeshPart.meshFromShape(Shape=forma, LinearDeflection=0.07, AngularDeflection=0.3, Relative=False)
    destino = SAIDA / "meshes" / f"{nome}.obj"
    m.write(str(destino))
    return destino, m.CountFacets


def main():
    (SAIDA / "meshes").mkdir(parents=True, exist_ok=True)
    formas = {"Corpo_Inox_CF8": p.corpo()}
    for fn in (p.castelo, p.vedacao_haste, p.moveis, p.fixacao_volante):
        formas.update(fn())
    doc, objs, pecas, massa = FreeCAD.newDocument("HEROSE_01331_2533_000"), [], [], 0.0
    xy, zt = p.FOTO["parafusoXY"], p.FOTO["placaBronzeTopo"]
    for nome, forma in formas.items():
        mat, dens, piv, grupo = INFO[nome]
        n = 4 if nome == "Parafuso_Castelo" else 1
        massa += forma.Volume * dens * n / 1e6
        for i in range(n):
            o = doc.addObject("Part::Feature", nome if n == 1 else f"{nome}_{i + 1}")
            o.Shape = forma
            if n > 1:
                o.Placement.Base = FreeCAD.Vector((-1, 1, 1, -1)[i] * xy, (-1, -1, 1, 1)[i] * xy, zt)
            objs.append(o)
        obj, faces = malha(nome, forma)
        bb = forma.BoundBox
        pecas.append({"nome": nome, "material": mat, "pivoZ": piv, "grupo": grupo, "obj": obj.relative_to(SAIDA).as_posix(), "faces": faces, "valida": bool(forma.isValid()),
                      "solidos": len(forma.Solids), "z": [round(bb.ZMin, 2), round(bb.ZMax, 2)], "volumeMm3": round(forma.Volume, 1)})
        print(f"PECA {nome}: valida={forma.isValid()} solidos={len(forma.Solids)} faces={faces} z=[{bb.ZMin:.2f},{bb.ZMax:.2f}]")
    bb = formas["Corpo_Inox_CF8"].BoundBox
    print(f"FF {bb.XLength:.2f} | largura {bb.YLength:.2f} | fundo {bb.ZMin:.2f} | massa sem o volante {massa:.2f} kg | curso {p.CURSO}")
    paraf = []
    for i in range(4):
        s = formas["Parafuso_Castelo"].copy()
        s.translate(FreeCAD.Vector((-1, 1, 1, -1)[i] * xy, (-1, -1, 1, 1)[i] * xy, zt))
        paraf.append(s)
    fixas = {k: v for k, v in formas.items() if INFO[k][3] == "fixo" and k != "Parafuso_Castelo"} | {"Parafusos": Part.makeCompound(paraf)}
    moveis = {k: v for k, v in formas.items() if INFO[k][3] != "fixo"}
    conflitos = []
    for curso in (0.0, p.CURSO / 2, p.CURSO):
        for a, fa in moveis.items():
            m = fa.copy()
            m.translate(FreeCAD.Vector(0, 0, curso))
            conflitos += [(curso, a, b, round(m.common(fb).Volume, 3)) for b, fb in fixas.items() if m.common(fb).Volume > 0.01]
    for grupo in (fixas, moveis):
        n = list(grupo)
        conflitos += [("montado", a, b, round(grupo[a].common(grupo[b]).Volume, 3)) for i, a in enumerate(n) for b in n[i + 1:] if grupo[a].common(grupo[b]).Volume > 0.01]
    print("CONFLITOS", conflitos or "nenhum")
    man = {"modelo": "HEROSE 01331.2533.000", "unidade": "mm", "documentadas": p.DOC, "foto": p.FOTO, "corte": p.CORTE, "estimadas": p.EST, "corpo": p.CORPO,
           "cursoMm": p.CURSO, "faceCubo": p.FACE_CUBO, "massaSemVolanteKg": round(massa, 3), "FFmedido": round(bb.XLength, 3), "conflitos": conflitos, "pecas": pecas}
    (SAIDA / "manifesto_cad.json").write_text(json.dumps(man, indent=1, ensure_ascii=False), encoding="utf-8")
    doc.recompute()
    doc.saveAs(str(SAIDA / "herose-01331-2533-000.FCStd"))
    Part.export(objs, str(SAIDA / "herose-01331-2533-000.step"))
    print("CONCLUIDO")


try:
    main()
except Exception:  # freecadcmd engole a pilha
    import traceback
    traceback.print_exc()
    print("FALHOU")
