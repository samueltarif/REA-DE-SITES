"""Auditoria 03.1B — reproduz, em memória, a ordem de operações de pbr_metals._save_array_png.

Nada é salvo em disco. Verifica se alterar colorspace após foreach_set zera os pixels.
Uso: blender.exe --background --factory-startup --disable-autoexec --python este_arquivo.py
"""
import sys

sys.dont_write_bytecode = True
import bpy  # noqa: E402
import numpy as np  # noqa: E402


def mean_after(set_colorspace_after: bool, call_pack_like_save: bool = False) -> float:
    img = bpy.data.images.new("t", width=64, height=64, alpha=True, float_buffer=False)
    arr = np.full((64, 64, 4), 0.5, dtype=np.float32)
    if not set_colorspace_after:
        img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(arr.ravel())
    if set_colorspace_after:
        img.colorspace_settings.name = "Non-Color"
    buf = np.empty(64 * 64 * 4, dtype=np.float32)
    img.pixels.foreach_get(buf)
    rgb = buf.reshape(-1, 4)[:, :3].mean()
    bpy.data.images.remove(img)
    return float(rgb)


print("RESULT colorspace_depois_dos_pixels(ordem atual do pbr_metals) mean_rgb=", round(mean_after(True), 4))
print("RESULT colorspace_antes_dos_pixels(ordem corrigida) mean_rgb=", round(mean_after(False), 4))
