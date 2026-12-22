# Auditoria F3 (Claude Code): inspeção SOMENTE LEITURA de um .blend. Nunca salva o arquivo.
# Uso: blender.exe -b <arquivo.blend> --python inspect_blend.py -- <saida.json>
import bpy, json, sys, math

out_path = sys.argv[sys.argv.index("--") + 1]
objs = []
mesh_users = {}
for o in bpy.data.objects:
    rec = {
        "name": o.name, "type": o.type, "parent": o.parent.name if o.parent else None,
        "loc": [round(v, 4) for v in o.location], "rot": [round(v, 4) for v in o.rotation_euler],
        "scale": [round(v, 4) for v in o.scale],
        "negScale": any(v < 0 for v in o.scale),
        "modifiers": [m.type for m in o.modifiers],
    }
    if o.type == "MESH":
        me = o.data
        mesh_users[me.name] = mesh_users.get(me.name, 0) + 1
        rec.update({
            "mesh": me.name, "verts": len(me.vertices), "polys": len(me.polygons),
            "uvLayers": len(me.uv_layers), "materials": [m.name if m else None for m in me.materials],
            "nonUnitScale": any(abs(v - 1) > 1e-4 for v in o.scale),
        })
    objs.append(rec)
images = [{"name": i.name, "file": i.filepath, "size": list(i.size), "packed": bool(i.packed_file)} for i in bpy.data.images]
mats = [m.name for m in bpy.data.materials if m.users > 0]
dupe_mats = sorted({m.split(".")[0] for m in mats if "." in m})
summary = {
    "file": bpy.data.filepath, "blenderVersion": bpy.app.version_string,
    "objects": len(objs), "meshes": sum(1 for o in objs if o["type"] == "MESH"),
    "sharedMeshes": {k: v for k, v in mesh_users.items() if v > 1},
    "materialsInUse": len(mats), "duplicatedMaterialFamilies": dupe_mats,
    "negativeScale": [o["name"] for o in objs if o.get("negScale")],
    "nonUnitScaleMeshes": [o["name"] for o in objs if o.get("nonUnitScale")],
    "meshesWithoutUV": [o["name"] for o in objs if o["type"] == "MESH" and o["uvLayers"] == 0],
    "pivots": [o for o in objs if o["name"].startswith(("Pivot_", "Grupo_", "Produto_"))],
    "images": images,
    "renderEngine": bpy.context.scene.render.engine,
    "viewTransform": bpy.context.scene.view_settings.view_transform,
}
with open(out_path, "w", encoding="utf-8") as f:
    json.dump({"summary": summary, "objects": objs}, f, ensure_ascii=False, indent=1)
print("OK", out_path, summary["objects"], "objetos")
