"""Executes real Blender MCP validation operations against local loopback 127.0.0.1:9876."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import shutil
import socket
import subprocess
import time
from pathlib import Path
from typing import Any

from mcp_stdio_client import McpStdioClient

ROOT = Path(RAIZ)
UVX_EXE = Path(shutil.which("uvx") or Path.home() / ".local/bin/uvx.exe")
BLENDER_EXE = ROOT / "blender.exe"
EVIDENCE_DIR = ROOT / "docs" / "missao-02-5" / "evidencias"
SOURCE_DIR = ROOT / "biblioteca-3d" / "modelos" / "flange-demo" / "source"
HOST = "127.0.0.1"
PORT = 9876


def port_open(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.4)
        return sock.connect_ex((host, port)) == 0


def ensure_blender_running() -> tuple[subprocess.Popen[str] | None, bool]:
    if port_open(HOST, PORT):
        return None, False
    proc = subprocess.Popen([str(BLENDER_EXE), "--factory-startup" if False else "--window-geometry", "50", "50", "960", "640"])
    deadline = time.monotonic() + 30.0
    while time.monotonic() < deadline:
        if port_open(HOST, PORT):
            time.sleep(0.5)
            return proc, True
        if proc.poll() is not None:
            raise RuntimeError(f"Blender process exited prematurely with code {proc.returncode}")
        time.sleep(0.5)
    proc.terminate()
    raise TimeoutError(f"Blender GUI did not expose MCP socket on {HOST}:{PORT} within 30s")


def text_of(resp: dict[str, Any]) -> str:
    content = resp.get("result", {}).get("content", [])
    parts = [c.get("text", "") for c in content if isinstance(c, dict) and c.get("type") == "text"]
    return "\n".join(parts)


def is_err(resp: dict[str, Any]) -> bool:
    txt = text_of(resp)
    return bool(
        resp.get("error")
        or resp.get("result", {}).get("isError")
        or txt.startswith("Error executing code:")
        or txt.startswith("Error:")
    )


def main() -> None:
    EVIDENCE_DIR.mkdir(parents=True, exist_ok=True)
    SOURCE_DIR.mkdir(parents=True, exist_ok=True)
    render_path = EVIDENCE_DIR / "blender-mcp-validation-render.png"
    blend_path = SOURCE_DIR / "mcp-validation-test.blend"
    glb_path = SOURCE_DIR / "mcp-validation-test.glb"
    for target in (render_path, blend_path, glb_path):
        if target.exists():
            target.unlink()

    blender_proc, started_here = ensure_blender_running()
    steps: list[dict[str, Any]] = []
    try:
        env = {"BLENDER_HOST": HOST, "BLENDER_PORT": str(PORT), "BLENDER_MCP_SAFE_MODE": "1"}
        with McpStdioClient([str(UVX_EXE), "mcp-for-blender==2.6.6"], env) as client:
            init_resp = client.initialize()
            tools = client.list_tools()
            steps.append({"step": "initialize_and_tools", "ok": "execute_blender_code" in tools, "tools": tools, "server": init_resp.get("result", {}).get("serverInfo")})

            status = client.call_tool("get_addon_status", {})
            steps.append({"step": "0_addon_status", "ok": not is_err(status), "detail": text_of(status)[:400]})

            scene0 = client.call_tool("get_scene_info", {})
            steps.append({"step": "1_get_scene_info", "ok": not is_err(scene0), "detail": text_of(scene0)[:400]})

            steps_code = [
                ("2_create_test_object", "import bpy, bmesh\nbpy.ops.wm.read_homefile(use_empty=True)\nmesh = bpy.data.meshes.new('MCP_Test_Mesh')\nbm = bmesh.new()\nbmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=48, radius1=0.04, radius2=0.04, depth=0.03)\nbm.to_mesh(mesh)\nbm.free()\nobj = bpy.data.objects.new('MCP_Test_Cylinder', mesh)\nbpy.context.scene.collection.objects.link(obj)\nprint('CREATED:', obj.name)"),
                ("3_resize_dimensions", "import bpy\nobj = bpy.data.objects['MCP_Test_Cylinder']\nobj.dimensions = (0.09, 0.09, 0.04)\nbpy.context.view_layer.update()\nprint('DIMS:', tuple(round(v, 4) for v in obj.dimensions))"),
                ("4_metallic_material", "import bpy\nobj = bpy.data.objects['MCP_Test_Cylinder']\nmat = bpy.data.materials.new('MCP_Test_Metal')\nmat.use_nodes = True\nbsdf = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')\nbsdf.inputs['Base Color'].default_value = (0.80, 0.82, 0.85, 1.0)\nbsdf.inputs['Metallic'].default_value = 1.0\nbsdf.inputs['Roughness'].default_value = 0.22\nobj.data.materials.append(mat)\nprint('MAT:', mat.name)"),
                ("5_move_and_rotate", "import bpy, math\nobj = bpy.data.objects['MCP_Test_Cylinder']\nobj.location = (0.0, 0.0, 0.02)\nobj.rotation_euler = (math.radians(12), math.radians(-8), math.radians(24))\nbpy.context.view_layer.update()\nprint('LOC:', tuple(obj.location))"),
                ("6_camera_and_lighting", "import bpy, math\nscene = bpy.context.scene\ncam_data = bpy.data.cameras.new('MCP_Cam')\ncam = bpy.data.objects.new('MCP_Cam', cam_data)\nscene.collection.objects.link(cam)\ncam.location = (0.18, -0.18, 0.14)\ncam.rotation_euler = (math.radians(60), 0.0, math.radians(45))\nscene.camera = cam\nlight_data = bpy.data.lights.new('MCP_KeyLight', type='AREA')\nlight_data.energy = 12.0\nlight_data.size = 0.25\nlight = bpy.data.objects.new('MCP_KeyLight', light_data)\nscene.collection.objects.link(light)\nlight.location = (0.22, -0.14, 0.28)\nworld = bpy.data.worlds.new('MCP_Studio')\nworld.use_nodes = True\nnt = world.node_tree\nnt.nodes.clear()\nbg = nt.nodes.new('ShaderNodeBackground')\nbg.inputs['Color'].default_value = (0.04, 0.045, 0.055, 1.0)\nbg.inputs['Strength'].default_value = 1.2\nout = nt.nodes.new('ShaderNodeOutputWorld')\nnt.links.new(bg.outputs['Background'], out.inputs['Surface'])\nscene.world = world\nprint('CAM_AND_LIGHT_OK')"),
                ("7_render_png", f"import bpy\ns = bpy.context.scene\ns.render.engine = 'BLENDER_EEVEE'\ns.render.resolution_x = 800\ns.render.resolution_y = 500\ns.render.filepath = r'{render_path}'\nbpy.ops.render.render(write_still=True)\nprint('RENDERED')"),
                ("8_save_blend", f"import bpy\nbpy.ops.wm.save_as_mainfile(filepath=r'{blend_path}')\nprint('SAVED_BLEND')"),
                ("9_export_glb", f"import bpy\nbpy.ops.object.select_all(action='DESELECT')\nbpy.data.objects['MCP_Test_Cylinder'].select_set(True)\nbpy.ops.export_scene.gltf(filepath=r'{glb_path}', export_format='GLB', use_selection=True, export_yup=True)\nprint('EXPORTED_GLB')"),
            ]
            for name, code in steps_code:
                resp = client.call_tool("execute_blender_code", {"code": code}, timeout=60.0)
                steps.append({"step": name, "ok": not is_err(resp), "detail": text_of(resp)[:400]})

            look_resp = client.call_tool("look", {"what": "camera"}, timeout=30.0)
            has_img = any(isinstance(c, dict) and c.get("type") == "image" for c in look_resp.get("result", {}).get("content", []))
            steps.append({"step": "7b_mcp_look_camera", "ok": (not is_err(look_resp)) and has_img, "hasImage": has_img})

            files_ok = {
                "renderPng": {"exists": render_path.exists(), "bytes": render_path.stat().st_size if render_path.exists() else 0},
                "blendFile": {"exists": blend_path.exists(), "bytes": blend_path.stat().st_size if blend_path.exists() else 0},
                "glbFile": {"exists": glb_path.exists(), "bytes": glb_path.stat().st_size if glb_path.exists() else 0},
            }
            steps.append({"step": "10_verify_files", "ok": all(v["exists"] and v["bytes"] > 0 for v in files_ok.values()), "files": files_ok})
    finally:
        if started_here and blender_proc is not None:
            blender_proc.terminate()
            try:
                blender_proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                blender_proc.kill()

    report = {
        "host": HOST,
        "port": PORT,
        "safeMode": True,
        "startedDisposableBlender": started_here,
        "allStepsOk": all(s["ok"] for s in steps),
        "steps": steps,
    }
    out_json = EVIDENCE_DIR / "blender-mcp-validation.json"
    out_json.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))
    if not report["allStepsOk"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
