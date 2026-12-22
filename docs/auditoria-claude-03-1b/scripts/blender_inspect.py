"""Auditoria 03.1B — inspeção somente leitura de um .blend (nunca salva).

Uso: blender.exe --background --factory-startup --disable-autoexec <arquivo.blend>
       --python blender_inspect.py -- <saida.json>
"""

from __future__ import annotations

import sys

sys.dont_write_bytecode = True

import json  # noqa: E402

import bmesh  # noqa: E402
import bpy  # noqa: E402


def _val(v):
    try:
        return [round(float(x), 4) for x in v]
    except TypeError:
        try:
            return round(float(v), 4)
        except (TypeError, ValueError):
            return str(v)


def node_graph(nt) -> dict:
    nodes = []
    for n in nt.nodes:
        rec = {"name": n.name, "type": n.bl_idname}
        if n.bl_idname == "ShaderNodeTexImage" and n.image:
            img = n.image
            rec.update(image=img.name, colorspace=img.colorspace_settings.name, size=list(img.size),
                       source=img.filepath, packed=bool(img.packed_file), projection=n.projection,
                       interpolation=n.interpolation)
        if n.bl_idname == "ShaderNodeMix":
            rec["data_type"] = n.data_type
            rec["blend_type"] = n.blend_type
        unlinked = {}
        for s in n.inputs:
            if not s.is_linked and hasattr(s, "default_value") and s.enabled:
                unlinked[s.identifier] = _val(s.default_value)
        if n.bl_idname in ("ShaderNodeBsdfPrincipled", "ShaderNodeMix", "ShaderNodeMapping",
                           "ShaderNodeMapRange", "ShaderNodeNormalMap", "ShaderNodeBackground",
                           "ShaderNodeBump", "ShaderNodeValToRGB"):
            rec["inputs"] = unlinked
        nodes.append(rec)
    links = [f"{lk.from_node.name}.{lk.from_socket.identifier} -> {lk.to_node.name}.{lk.to_socket.identifier}"
             for lk in nt.links]
    return {"nodes": nodes, "links": links}


def mesh_stats(obj) -> dict:
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    non_manifold = sum(1 for e in bm.edges if not e.is_manifold and not e.is_boundary)
    wire = sum(1 for e in bm.edges if e.is_wire)
    # ilhas conectadas
    seen, islands = set(), 0
    for v in bm.verts:
        if v.index in seen:
            continue
        islands += 1
        stack = [v]
        while stack:
            cur = stack.pop()
            if cur.index in seen:
                continue
            seen.add(cur.index)
            stack.extend(e.other_vert(cur) for e in cur.link_edges if e.other_vert(cur).index not in seen)
    tris = sum(len(f.verts) - 2 for f in bm.faces)
    bm.free()
    sharp_attr = me.attributes.get("sharp_edge")
    sharp = sum(1 for d in sharp_attr.data if d.value) if sharp_attr else 0
    smooth = sum(1 for p in me.polygons if p.use_smooth)
    return {
        "verts": len(me.vertices), "edges": len(me.edges), "faces": len(me.polygons), "tris": tris,
        "boundaryEdges": boundary, "nonManifoldEdges": non_manifold, "wireEdges": wire, "islands": islands,
        "smoothFacesPct": round(100.0 * smooth / max(1, len(me.polygons)), 1), "sharpEdges": sharp,
        "hasCustomNormals": bool(getattr(me, "has_custom_normals", False)),
        "uvLayers": [uv.name for uv in me.uv_layers], "materials": [m.name if m else None for m in me.materials],
        "modifiers": [(m.name, m.type) for m in obj.modifiers],
        "dimensions_m": _val(obj.dimensions), "scale": _val(obj.scale), "location": _val(obj.location),
    }


def main() -> None:
    out = sys.argv[sys.argv.index("--") + 1]
    sc = bpy.context.scene
    data = {
        "blend": bpy.data.filepath, "blenderVersion": bpy.app.version_string,
        "scene": {
            "engine": sc.render.engine, "viewTransform": sc.view_settings.view_transform,
            "look": sc.view_settings.look, "exposure": sc.view_settings.exposure, "gamma": sc.view_settings.gamma,
            "displayDevice": sc.display_settings.display_device, "unitScale": sc.unit_settings.scale_length,
            "resolution": [sc.render.resolution_x, sc.render.resolution_y],
            "filmTransparent": sc.render.film_transparent,
            "cyclesSamples": getattr(sc.cycles, "samples", None) if sc.render.engine == "CYCLES" else None,
        },
        "world": None, "objects": [], "lights": [], "cameras": [], "materials": {},
    }
    if sc.world and sc.world.use_nodes:
        data["world"] = {"name": sc.world.name, "graph": node_graph(sc.world.node_tree)}
    for obj in sc.objects:
        if obj.type == "MESH":
            data["objects"].append({"name": obj.name, "parent": obj.parent.name if obj.parent else None, **mesh_stats(obj)})
        elif obj.type == "LIGHT":
            L = obj.data
            data["lights"].append({"name": obj.name, "type": L.type, "energy_W": L.energy, "color": _val(L.color),
                                   "size": getattr(L, "size", None), "location": _val(obj.location)})
        elif obj.type == "CAMERA":
            c = obj.data
            data["cameras"].append({"name": obj.name, "lens_mm": c.lens, "sensor": c.sensor_width,
                                    "dof": c.dof.use_dof, "location": _val(obj.location), "active": sc.camera == obj})
    for m in bpy.data.materials:
        if m.users and m.use_nodes:
            data["materials"][m.name] = node_graph(m.node_tree)
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=1, ensure_ascii=False)
    print("INSPECT_OK", out, len(data["objects"]), "objetos")


main()
