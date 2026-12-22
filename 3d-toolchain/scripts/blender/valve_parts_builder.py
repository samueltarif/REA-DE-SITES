"""Constructs 9 physically separated valve components in Blender (meters, Z-up -> glTF Y-up)."""

from __future__ import annotations

import math
import bmesh
import bpy
from mathutils import Matrix


def _finish_mesh(obj: bpy.types.Object, angle_deg: float = 36.0) -> None:
    mesh = obj.data
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    for attr_name in ("sharp_edge", "sharp_face"):
        if attr_name in mesh.attributes:
            mesh.attributes.remove(mesh.attributes[attr_name])
    bpy.ops.object.shade_smooth()

    edge_split = obj.modifiers.new("EdgeSplit", type="EDGE_SPLIT")
    edge_split.split_angle = math.radians(angle_deg)
    edge_split.use_edge_angle = True
    bpy.ops.object.modifier_apply(modifier=edge_split.name)

    tri = obj.modifiers.new("Triangulate", type="TRIANGULATE")
    tri.quad_method = "BEAUTY"
    tri.ngon_method = "BEAUTY"
    bpy.ops.object.modifier_apply(modifier=tri.name)

    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(55.0), island_margin=0.015)
    bpy.ops.object.mode_set(mode="OBJECT")

def _new_obj_from_bm(name: str, bm: bmesh.types.BMesh, parent: bpy.types.Object) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _bool_cut(target: bpy.types.Object, cutter: bpy.types.Object) -> None:
    mod = target.modifiers.new("Cut", type="BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.select_all(action="DESELECT")
    target.select_set(True)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)

def _bool_union(target: bpy.types.Object, other: bpy.types.Object) -> None:
    mod = target.modifiers.new("Join", type="BOOLEAN")
    mod.operation = "UNION"
    mod.object = other
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.select_all(action="DESELECT")
    target.select_set(True)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(other, do_unlink=True)

def _make_cylinder(name: str, r: float, depth: float, loc: tuple[float, float, float], rot_euler: tuple[float, float, float], segs: int = 64, parent: bpy.types.Object | None = None) -> bpy.types.Object:
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r, radius2=r, depth=depth)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot_euler
    if parent:
        obj.parent = parent
    return obj

def _make_box(name: str, size: tuple[float, float, float], loc: tuple[float, float, float], parent: bpy.types.Object | None = None) -> bpy.types.Object:
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((size[0], size[1], size[2], 1.0)))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    if parent:
        obj.parent = parent
    return obj

def _bevel_all(obj: bpy.types.Object, width: float, segs: int = 2) -> None:
    mod = obj.modifiers.new("Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segs
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(32.0)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=mod.name)


def build_valve_assembly(root_name: str = "Valve_Demo_Assembly") -> tuple[bpy.types.Object, dict[str, bpy.types.Object]]:
    root = bpy.data.objects.new(root_name, None)
    root.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(root)

    # 1. Body Core (split cleanly along Y = -0.002 so CutawayCap mates seamlessly)
    body = _make_cylinder("Valve_BodyCore", 0.044, 0.088, (0, 0, 0), (0, 0, 0), 72, root)
    x_barrel = _make_cylinder("tmp_barrel", 0.029, 0.162, (0, 0, 0), (0, math.pi / 2, 0), 64)
    neck = _make_cylinder("tmp_neck", 0.024, 0.062, (0, 0, 0.036), (0, 0, 0), 48)
    _bool_union(body, x_barrel)
    _bool_union(body, neck)
    _bool_cut(body, _make_cylinder("cut_bore", 0.0175, 0.20, (0, 0, 0), (0, math.pi / 2, 0), 48))
    _bool_cut(body, _make_cylinder("cut_chamber", 0.032, 0.062, (0, 0, 0), (0, 0, 0), 64))
    _bool_cut(body, _make_cylinder("cut_stem", 0.012, 0.08, (0, 0, 0.044), (0, 0, 0), 32))
    _bool_cut(body, _make_box("cut_front_half", (0.168, 0.060, 0.14), (0, -0.032, 0)))
    _bevel_all(body, 0.0014, 2)
    _finish_mesh(body)

    # 2. Front Cutaway Inspection Cap (exact Y <= -0.002 complement)
    cap = _make_cylinder("Valve_CutawayCap", 0.044, 0.088, (0, 0, 0), (0, 0, 0), 72, root)
    cap_wing = _make_cylinder("tmp_wing", 0.029, 0.162, (0, 0, 0), (0, math.pi / 2, 0), 64)
    _bool_union(cap, cap_wing)
    _bool_cut(cap, _make_box("cut_back_keep_front", (0.20, 0.10, 0.14), (0, 0.048, 0)))
    _bool_cut(cap, _make_cylinder("cut_cap_bore", 0.0175, 0.20, (0, 0, 0), (0, math.pi / 2, 0), 48))
    _bool_cut(cap, _make_cylinder("cut_cap_ch", 0.032, 0.062, (0, 0, 0), (0, 0, 0), 64))
    _bevel_all(cap, 0.0014, 2)
    _finish_mesh(cap)

    # 3 & 4. Inlet (-X) and Outlet (+X) bolted flanges (48 mm radius proportional to body)
    flanges: dict[str, bpy.types.Object] = {}
    for key, x_pos in (("Valve_InletFlange", -0.088), ("Valve_OutletFlange", 0.088)):
        fl = _make_cylinder(key, 0.048, 0.016, (x_pos, 0, 0), (0, math.pi / 2, 0), 64, root)
        _bool_cut(fl, _make_cylinder("cut_fl_bore", 0.0175, 0.03, (x_pos, 0, 0), (0, math.pi / 2, 0), 48))
        for a_deg in (45, 135, 225, 315):
            rad = math.radians(a_deg)
            by, bz = 0.036 * math.cos(rad), 0.036 * math.sin(rad)
            _bool_cut(fl, _make_cylinder("cut_bolt", 0.0048, 0.03, (x_pos, by, bz), (0, math.pi / 2, 0), 20))
            bolt = _make_cylinder("tmp_bolt", 0.0064, 0.007, (x_pos + (0.011 if x_pos > 0 else -0.011), by, bz), (0, math.pi / 2, 0), 6)
            _bool_union(fl, bolt)
        _bevel_all(fl, 0.0014, 2)
        _finish_mesh(fl)
        flanges[key] = fl

    # 5. Twin Seat Seal Rings inside chamber
    bm_s = bmesh.new()
    for sx in (-0.022, 0.022):
        ret = bmesh.ops.create_cone(bm_s, cap_ends=True, cap_tris=False, segments=48, radius1=0.026, radius2=0.026, depth=0.007)
        bmesh.ops.rotate(bm_s, verts=ret["verts"], cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
        bmesh.ops.translate(bm_s, verts=ret["verts"], vec=(sx, 0, 0))
    seal = _new_obj_from_bm("Valve_SeatSeal", bm_s, root)
    _bool_cut(seal, _make_cylinder("cut_seal_bore", 0.0175, 0.08, (0, 0, 0), (0, math.pi / 2, 0), 48))
    _bevel_all(seal, 0.0008, 2)
    _finish_mesh(seal)

    # 6. Control Ball (origin 0,0,0) with through-bore coaxial with X
    bm_b = bmesh.new()
    bmesh.ops.create_uvsphere(bm_b, u_segments=64, v_segments=32, radius=0.0245)
    ball = _new_obj_from_bm("Valve_ControlBall", bm_b, root)
    _bool_cut(ball, _make_cylinder("cut_ball_bore", 0.0145, 0.06, (0, 0, 0), (0, math.pi / 2, 0), 48))
    _finish_mesh(ball)

    # 7. Bonnet Gland Hex Nut & Collar
    bonnet = _make_cylinder("Valve_BonnetGland", 0.027, 0.018, (0, 0, 0.068), (0, 0, 0), 6, root)
    collar = _make_cylinder("tmp_collar", 0.022, 0.014, (0, 0, 0.056), (0, 0, 0), 48)
    _bool_union(bonnet, collar)
    _bool_cut(bonnet, _make_cylinder("cut_b_stem", 0.009, 0.05, (0, 0, 0.062), (0, 0, 0), 32))
    _bevel_all(bonnet, 0.0014, 2)
    _finish_mesh(bonnet)

    # 8. Control Stem (pivot 0,0,0)
    stem = _make_cylinder("Valve_ControlStem", 0.0078, 0.088, (0, 0, 0.058), (0, 0, 0), 48, root)
    _bevel_all(stem, 0.001, 2)
    _finish_mesh(stem)

    # 9. Actuator Lever Handle (pivot 0,0,0 at stem axis)
    lever = _make_box("Valve_ActuatorWheel", (0.115, 0.018, 0.012), (0.042, 0, 0.106), root)
    hub = _make_cylinder("tmp_hub", 0.016, 0.016, (0, 0, 0.104), (0, 0, 0), 48)
    _bool_union(lever, hub)
    _bevel_all(lever, 0.0028, 3)
    _finish_mesh(lever)

    parts = {
        "Valve_BodyCore": body, "Valve_CutawayCap": cap,
        "Valve_InletFlange": flanges["Valve_InletFlange"], "Valve_OutletFlange": flanges["Valve_OutletFlange"],
        "Valve_SeatSeal": seal, "Valve_ControlBall": ball,
        "Valve_BonnetGland": bonnet, "Valve_ControlStem": stem, "Valve_ActuatorWheel": lever,
    }
    return root, parts
