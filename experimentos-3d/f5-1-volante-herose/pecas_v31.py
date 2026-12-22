"""M-F5.1 - pecas revisadas da 01321.2533.002 para o Site 02 (as demais vem do cad-v2, intactas).

Medidas marcadas FOTO vem de medicao_foto.json (camera alinhada a foto da ficha CR_01321, +-0,4 mm). A foto e da
versao H 270; as alturas da regiao superior recebem +100 mm para a versao H 370 (.002) do projeto.
"""
from __future__ import annotations

import Part

import cad_corpo
from cad_castelo import _socket_head_bolt
from cad_util import (V, Z_AXIS, cyl_z, edges_at_z, helix_coil, hex_nut_z, rounded_rect_prism, safe_chamfer,
                      safe_fillet)

FOTO = {
    "padBottom": 29.9, "flangeBottom": 45.5, "flangeTop": 58.3, "ringTop": 73.0, "ringRadius": 14.05,
    "tubeRadius": 10.6, "grooveRadius": 8.6, "grooveBottom": 299.9, "grooveTop": 303.7, "scribe": 309.0,
    "nutBottom": 317.5, "nutTop": 334.0, "hubBase": 345.0, "hubBaseRadius": 8.75, "hubTopRadius": 12.2,
}
ESTIMADO = {"tubeBore": 8.6, "crimpBore": 6.9, "neckRadius": 23.5, "neckFillet": 4.5, "padFillet": 1.8, "gasket": 4.5}
BOLT_XY, STEM_R, HUB_FACE = 19.8, 6.0, 364.95


def _shell_v31() -> Part.Shape:
    """Mesma casca da v3 com a placa inferior mais espessa e pescoco curto em concordancia arredondada."""
    secs, f, e = cad_corpo.BOWL_SECTIONS, FOTO, ESTIMADO
    wires = [cad_corpo.ellipse_section(-x, ry, zt, zb) for (x, ry, zt, zb) in secs]
    wires += [cad_corpo.ellipse_section(x, ry, zt, zb) for (x, ry, zt, zb) in reversed(secs[:-1])]
    bowl = Part.makeLoft(wires, True, False)
    pad = rounded_rect_prism(32.0, 32.0, 7.5, f["padBottom"], 44.0 - f["padBottom"], r_edge=1.2)
    shell = bowl.fuse(cyl_z(e["neckRadius"], 28.0, 8.0)).fuse(pad).removeSplitter()
    joint = [x for x in shell.Edges if 14.0 < x.BoundBox.ZMin and x.BoundBox.ZMax < f["padBottom"] - 0.5
             and x.Length > 20.0 and max(x.BoundBox.XLength, x.BoundBox.YLength) < 60.0]
    for r in (e["neckFillet"], 4.0, 3.5, 3.0, 2.5):
        out = safe_fillet(shell, joint, r, f"pescoco-{r}")
        if out is not shell:
            print("FILETE pescoco", r, "arestas", len(joint))
            shell = out
            break
    ring = [x for x in edges_at_z(shell, f["padBottom"]) if x.Length < 160.0]
    for r in (e["padFillet"], 1.4, 1.0, 0.6):
        out = safe_fillet(shell, ring, r, f"placa-{r}")
        if out is not shell:
            print("FILETE placa", r, "arestas", len(ring))
            shell = out
            break
    ends = [x for x in shell.Edges if abs(abs(x.BoundBox.Center.x) - 57.5) < 0.2 and x.BoundBox.XLength < 0.3]
    return safe_chamfer(shell, ends, 1.0, "chanfro-solda")


def build_body() -> tuple[Part.Shape, Part.Shape]:
    cad_corpo._outer_shell = _shell_v31  # so neste processo: cavidade, sede e corte continuam os da v3
    core, cap, _ = cad_corpo.build_body_parts()
    return core, cap


def build_bonnet() -> dict[str, Part.Shape]:
    f = FOTO
    gasket = cyl_z(23.0, ESTIMADO["gasket"], 41.0).cut(cyl_z(19.0, 6.0, 40.5))
    flange = rounded_rect_prism(32.0, 32.0, 7.5, f["flangeBottom"], f["flangeTop"] - f["flangeBottom"], r_edge=1.0)
    ring = cyl_z(f["ringRadius"], f["ringTop"] - f["flangeTop"] + 1.0, f["flangeTop"] - 1.0)
    # Ressalto de apoio entre as placas: fecha a fresta por dentro, escura como na foto.
    land = cyl_z(29.0, f["flangeBottom"] - 44.0 + 0.5, 44.0).cut(cyl_z(23.2, 4.0, 43.0))
    bonnet = flange.fuse(land).cut(cyl_z(23.2, 1.5, 44.0)).fuse(cyl_z(18.4, 13.0, 33.0)).fuse(ring).removeSplitter()
    foot = [e for e in edges_at_z(bonnet, f["flangeTop"]) if 80.0 < e.Length < 95.0]
    bonnet = safe_fillet(bonnet, foot, 2.6, "anel-base")
    bonnet = safe_fillet(bonnet, edges_at_z(bonnet, f["ringTop"]), 1.2, "anel-topo")
    # Rebaixo para o obturador aberto (na v3 ele entrava 3,8 mm no castelo no fim do curso).
    bonnet = bonnet.cut(cyl_z(9.2, 60.0, 31.0)).cut(cyl_z(12.0, 6.0, 32.0)).cut(cyl_z(f["tubeRadius"] + 0.05, 13.0, 62.0))
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            bonnet = bonnet.cut(cyl_z(5.4, 20.0, 42.0, sx * BOLT_XY, sy * BOLT_XY))
    bonnet = safe_chamfer(bonnet, edges_at_z(bonnet, 33.0, min_r=18.0), 0.8, "espiga")
    bolts = Part.makeCompound([_socket_head_bolt(sx * BOLT_XY, sy * BOLT_XY) for sx in (-1, 1) for sy in (-1, 1)])
    bolts.translate(V(0, 0, f["flangeTop"] - 56.0))
    return {"Junta_Castelo_PTFE": gasket, "Castelo_Bronze": bonnet, "Parafusos_Castelo": bolts}


def build_extension() -> dict[str, Part.Shape]:
    f, e = FOTO, ESTIMADO
    rt, g0, g1, top = f["tubeRadius"], f["grooveBottom"], f["grooveTop"], 330.0
    lower = safe_chamfer(cyl_z(rt, g0 - 62.0, 62.0), [], 0, "")
    lower = safe_chamfer(lower, edges_at_z(lower, g0), 0.35, "degrau-inferior")
    collar = cyl_z(rt, top - g1, g1)
    collar = safe_chamfer(collar, edges_at_z(collar, g1), 0.35, "degrau-colar")
    collar = safe_chamfer(collar, edges_at_z(collar, top), 0.6, "tubo-topo")
    line = cyl_z(rt + 0.1, 0.35, f["scribe"]).cut(cyl_z(rt - 0.14, 1.0, f["scribe"] - 0.3))
    tube = lower.fuse(cyl_z(f["grooveRadius"], g1 - g0 + 1.0, g0 - 0.5)).fuse(collar).cut(line).removeSplitter()
    # Furo com estrangulamento no rebaixo, como no corte da ficha (apoia a mola e a gaxeta).
    tube = tube.cut(cyl_z(e["tubeBore"], g0 - 1.0 - 61.0, 61.0)).cut(cyl_z(e["crimpBore"], 12.0, g0 - 4.0))
    tube = tube.cut(cyl_z(e["tubeBore"], top + 1.0 - (g1 + 0.8), g1 + 0.8))
    spring = helix_coil(7.45, 0.7, 6.6, 3.0, g1 + 1.6)
    rings = [cyl_z(8.4, 4.8, 313.0 + i * 5.1).cut(cyl_z(STEM_R + 0.15, 5.5, 312.6 + i * 5.1)) for i in range(3)]
    nut = hex_nut_z(30.0, f["nutTop"] - f["nutBottom"], f["nutBottom"], chamfer_deg=16.0)
    nut = nut.cut(cyl_z(rt + 0.05, 13.0, f["nutBottom"] - 0.2)).cut(cyl_z(STEM_R + 0.3, 30.0, f["nutBottom"] - 1.0))
    return {"Tubo_Extensao_Inox": tube, "Mola_Prensa_Gaxeta": spring, "Gaxeta_Grafite_PTFE": Part.makeCompound(rings),
            "Porca_Prensa_Gaxeta": nut}


def build_wheel_mount() -> dict[str, Part.Shape]:
    f = FOTO
    z1 = HUB_FACE - 7.2
    skirt = Part.makeCone(f["hubBaseRadius"], f["hubTopRadius"], z1 - f["hubBase"], V(0, 0, f["hubBase"]), Z_AXIS)
    skirt = safe_fillet(skirt, edges_at_z(skirt, f["hubBase"]), 0.7, "saia-base")
    skirt = skirt.cut(Part.makeBox(7.0, 7.0, 40.0, V(-3.5, -3.5, 340.0)))
    washer = cyl_z(6.6, 0.8, HUB_FACE).cut(cyl_z(3.1, 2.0, HUB_FACE - 0.5))
    washer = safe_chamfer(washer, edges_at_z(washer, HUB_FACE + 0.8, min_r=6.0), 0.2, "arruela")
    nut = hex_nut_z(10.0, 3.6, HUB_FACE + 0.8).cut(cyl_z(3.0, 6.0, HUB_FACE))
    return {"Saia_Cubo": skirt, "Porca_Volante_Inox": Part.makeCompound([washer, nut])}
