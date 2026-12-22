"""Inspeciona o arquivo mestre Blender sem modifica-lo e gera diagnostico detalhado."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import json
import os
import bpy

BLEND_MASTER = RAIZ + "/experimentos-3d/f3-1a-realismo/blend/f3_2_identidade_A_mestre.blend"
OUT_JSON = RAIZ + "/experimentos-3d/f3-3-webgl/inspecao_mestre.json"


def inspect():
    bpy.ops.wm.open_mainfile(filepath=BLEND_MASTER)
    depsgraph = bpy.context.evaluated_depsgraph_get()
    items = []
    mesh_users = {}
    total_raw_tris = 0
    total_eval_tris = 0
    gummy_count = 0

    for obj in sorted(bpy.data.objects, key=lambda o: o.name):
        entry = {
            "name": obj.name,
            "type": obj.type,
            "parent": obj.parent.name if obj.parent else None,
            "location": [round(x, 4) for x in obj.location],
            "scale": [round(x, 4) for x in obj.scale],
            "modifiers": [f"{m.name}:{m.type}" for m in obj.modifiers],
            "materials": [m.name for m in obj.data.materials] if hasattr(obj.data, "materials") and obj.data.materials else [],
        }
        if obj.type == "MESH":
            me = obj.data
            mesh_users[me.name] = mesh_users.get(me.name, 0) + 1
            raw_tris = sum(max(1, len(p.vertices) - 2) for p in me.polygons)
            eval_obj = obj.evaluated_get(depsgraph)
            eval_me = eval_obj.to_mesh()
            eval_tris = sum(max(1, len(p.vertices) - 2) for p in eval_me.polygons)
            eval_obj.to_mesh_clear()

            entry.update({
                "mesh_data": me.name,
                "verts": len(me.vertices),
                "raw_tris": raw_tris,
                "eval_tris": eval_tris,
                "uv_layers": [u.name for u in me.uv_layers],
                "smooth_polys": sum(1 for p in me.polygons if p.use_smooth),
                "total_polys": len(me.polygons),
            })
            total_raw_tris += raw_tris
            total_eval_tris += eval_tris
            if obj.name.startswith("Goma_"):
                gummy_count += 1
        items.append(entry)

    imgs = [
        {"name": im.name, "size": list(im.size), "colorspace": im.colorspace_settings.name, "filepath": im.filepath}
        for im in bpy.data.images if im.size[0] > 0
    ]
    report = {
        "blend": BLEND_MASTER,
        "total_objects": len(items),
        "gummy_instances": gummy_count,
        "unique_meshes": len(mesh_users),
        "shared_meshes": {k: v for k, v in mesh_users.items() if v > 1},
        "total_raw_tris": total_raw_tris,
        "total_eval_tris": total_eval_tris,
        "images": imgs,
        "objects": items,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    print(f"INSPECT_OK objs={len(items)} raw_tris={total_raw_tris} eval_tris={total_eval_tris} gummies={gummy_count}")


if __name__ == "__main__":
    inspect()
