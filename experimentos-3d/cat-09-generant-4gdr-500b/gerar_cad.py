"""Gera FCStd, STEP, malhas (computador, celular e corte) e o manifesto da 4GDR-500B, com conferencia de cotas e encaixes.

Uso: "<raiz>/FreeCAD 26.3/bin/freecadcmd.exe" gerar_cad.py
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import json
import sys
import traceback
from pathlib import Path

AQUI = Path(RAIZ + "/experimentos-3d/cat-09-generant-4gdr-500b")
sys.path.insert(0, str(AQUI))

import FreeCAD  # noqa: E402
import Part  # noqa: E402

import malha  # noqa: E402
import medidas as md  # noqa: E402
import pecas as pc  # noqa: E402

V, SAIDA = FreeCAD.Vector, AQUI / "cad"
C, E = md.CAD, md.EST
# nome: (material usinado, densidade g/cm3, pivo z, grupo, origem, cortar)
L, A, B, I = "Latao_Usinado", "Inox_Usinado", "Elastomero", "ilustrativa"
INFO = {
    "Corpo": (L, 8.4, 0, "fixo", "cad", 1), "Tampa_Inferior": (L, 8.4, 0, "fixo", "cad", 1), "Camara_Superior": (L, 8.4, 0, "fixo", "cad", 1),
    "Inserto_Roscado": (L, 8.4, 0, "fixo", I, 1), "Diafragma": (B, 1.9, 0, "fixo", "cad", 1), "Parafuso": (A, 7.9, 0, "fixo", "cad", 0),
    "Porca_Trava": ("Aco_Zincado", 7.8, 0, "fixo", "cad", 0), "Parafuso_Regulagem": (L, 8.4, 0, "regula", "cad", 0), "Barra_T": (A, 7.9, 80.1, "regula", "cad", 0),
    "Prato_Superior": ("Aco_Zincado", 7.8, 0, "empurra", I, 1), "Mola_Regulagem": ("Aco_Mola", 7.8, md.CORTE["molaBase"], "fixo", I, 0),
    "Prato_Inferior": ("Aco_Zincado", 7.8, 0, "aciona", I, 1), "Haste_Acionadora": (A, 7.9, 0, "aciona", I, 0), "Bucha_Guia": (L, 8.4, 0, "fixo", I, 1),
    "Obturador": (L, 8.4, 0, "aciona", I, 1), "Disco_Vedacao": (B, 1.9, 0, "aciona", I, 1), "Anel_Obturador": (B, 1.9, 0, "aciona", I, 1),
    "Mola_Obturador": ("Aco_Mola", 7.8, -44.1, "fixo", I, 0), "Tubo_Sensor": (A, 7.9, 0, "fixo", I, 1), "Anel_Tampa": (B, 1.9, 0, "fixo", I, 1),
    "Tampao": (L, 8.4, 0, "fixo", "estimada", 0),
}
SUAVES = ("Mola_Regulagem", "Mola_Obturador")


def precisao(nome, nivel):
    if nivel == "celular":
        return (0.09, 0.42) if nome in ("Corpo", "Camara_Superior") else (0.08, 0.5)
    if nome in ("Corpo", "Camara_Superior"):
        return 0.03, 0.2
    return (0.03, 0.3) if nome not in SUAVES else (0.05, 0.42)


def conferir(P):
    f = P["Corpo"].fuse([P["Tampa_Inferior"], P["Camara_Superior"], P["Diafragma"], P["Parafuso_Regulagem"], P["Barra_T"], P["Porca_Trava"]]).BoundBox
    flange = P["Camara_Superior"].BoundBox
    med = {"alturaTotal": f.ZLength, "diametroFlange": flange.YLength, "larguraCorpo": pc.faixa(P["Corpo"], -30, -10).BoundBox.XLength,
           "eixoBocasAoFundo": C["eixoBocas"] - f.ZMin}
    for k, v in med.items():
        alvo = md.DOC.get(k, md.DOC["alturaMaxima"])
        print(f"COTA {k} {v:.2f} ficha {alvo:.2f} dif {v - alvo:+.2f}")
    return {k: round(v, 3) for k, v in med.items()}


def encaixes(P):
    """Interferencia entre todas as pecas, fechado e com o obturador aberto. Molas ficam fora: deformam na simulacao."""
    fixas = {k: v for k, v in P.items() if INFO[k][3] in ("fixo", "empurra") and k not in SUAVES + ("Parafuso", "Tampao")}
    fixas["Parafusos"] = Part.makeCompound([P["Parafuso"].translated(V(x, y, 0)) for x, y in pc.parafusos_xy()])
    ruim, nomes = [], list(fixas)
    for i, a in enumerate(nomes):
        ruim += [("montado", a, b, round(fixas[a].common(fixas[b]).Volume, 3)) for b in nomes[i + 1:]]
    for d in (0.0, E["cursoObturador"]):
        for a in [k for k in P if INFO[k][3] == "aciona"]:
            m = P[a].translated(V(0, 0, -d))
            ruim += [(f"desce {d}", a, b, round(m.common(f).Volume, 3)) for b, f in fixas.items() if not (b == "Diafragma" and d)]
    for d in (0.0, E["descidaParafuso"]):
        for a in ("Parafuso_Regulagem", "Barra_T"):
            m = P[a].translated(V(0, 0, -d))
            ruim += [(f"regula {d}", a, b, round(m.common(f).Volume, 3)) for b, f in fixas.items() if b != "Prato_Superior"]
    return [r for r in ruim if r[3] > 0.02]


def main():
    (SAIDA / "malhas").mkdir(parents=True, exist_ok=True)
    P, massa, lista = pc.pecas(), 0.0, []
    frente = Part.makeBox(200, 100, 300, V(-100, -100, -100))
    doc, objs = FreeCAD.newDocument("GDR500B"), []
    for nome, forma in P.items():
        mat, dens, piv, grupo, origem, cortar = INFO[nome]
        n = {"Parafuso": 6, "Tampao": 2}.get(nome, 1)
        massa += forma.Volume * dens * n / 1e6
        d = {}
        for nivel in ("computador", "celular"):
            d[nivel], nan = malha.exportar(nome, forma, str(SAIDA / f"malhas/{nome}-{nivel}.npz"), *precisao(nome, nivel))
        if cortar:
            meia = forma.cut(frente)
            d["corte"], _ = malha.exportar(nome, meia, str(SAIDA / f"malhas/{nome}-corte.npz"), *precisao(nome, "computador"), corte=True)
        print(f"PECA {nome}: valida={forma.isValid()} solidos={len(forma.Solids)} faces={len(forma.Faces)} tri={d} nan={nan}", flush=True)
        lista.append({"nome": nome, "material": mat, "pivoZ": piv, "grupo": grupo, "origem": origem, "corte": bool(cortar), "qtd": n,
                      "volumeMm3": round(forma.Volume, 1), "valida": bool(forma.isValid()), "solidos": len(forma.Solids), "triangulos": d})
        for i in range(n):
            o = doc.addObject("Part::Feature", nome if n == 1 else f"{nome}_{i + 1}")
            o.Shape = forma
            if nome == "Parafuso":
                o.Placement.Base = V(*pc.parafusos_xy()[i], 0)
            if nome == "Tampao":
                o.Placement = FreeCAD.Placement(V(0, (-32.0, 32.0)[i], C["eixoBocas"]), FreeCAD.Rotation(V(1, 0, 0), (90, -90)[i]))
            objs.append(o)
    med, conf = conferir(P), encaixes(P)
    print("MASSA kg", round(massa, 3))
    print("CONFLITOS", conf or "nenhum")
    man = {"modelo": "Generant 4GDR-500B-V-C", "unidade": "mm", "documentadas": md.DOC, "cad": md.CAD, "corte": md.CORTE, "estimadas": md.EST,
           "medido": med, "massaKg": round(massa, 3), "conflitos": conf, "parafusosXY": pc.parafusos_xy(), "pecas": lista}
    (SAIDA / "manifesto_cad.json").write_text(json.dumps(man, indent=1, ensure_ascii=False), encoding="utf-8")
    doc.recompute()
    doc.saveAs(str(SAIDA / "generant-4gdr-500b-v-c.FCStd"))
    Part.export(objs, str(SAIDA / "generant-4gdr-500b-v-c.step"))
    print("CONCLUIDO")


try:
    main()
except Exception:  # freecadcmd engole a pilha
    traceback.print_exc()
    print("FALHOU")
