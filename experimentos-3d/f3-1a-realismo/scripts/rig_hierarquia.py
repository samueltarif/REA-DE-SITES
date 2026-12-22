"""Organizacao hierarquica e pivos independentes para futuras animacoes R3F/GSAP."""
import bpy


def _new_empty(name, location=(0.0, 0.0, 0.0), parent=None, col=None):
    """Cria Empty de pivo nomeado com transformacoes limpas."""
    emp = bpy.data.objects.new(name, None)
    emp.empty_display_type = "PLAIN_AXES"
    emp.empty_display_size = 0.12
    emp.location = location
    if col:
        col.objects.link(emp)
    else:
        bpy.context.scene.collection.objects.link(emp)
    if parent:
        emp.parent = parent
    return emp


def _reparent_keep_world(obj, new_parent):
    """Reaparenta objeto atualizando depsgraph antes de preservar matriz mundial."""
    bpy.context.view_layer.update()
    mat = obj.matrix_world.copy()
    obj.parent = new_parent
    obj.matrix_parent_inverse = new_parent.matrix_world.inverted()
    obj.matrix_world = mat


def setup_animation_hierarchy(jar, cap, lbl, g_objs, agua_tuple, fruits_list):
    """Organiza hierarquia limpa com pivos corretos para abertura, giro, dispersao e agua."""
    col_rig = bpy.data.collections.get("Produto_Frasco")
    root = _new_empty("Produto_S_Tarif_Root", (0.0, 0.0, 0.0), col=col_rig)
    p_jar = _new_empty("Pivot_Frasco_Vidro", (0.0, 0.0, 0.0), parent=root, col=col_rig)
    p_cap = _new_empty("Pivot_Tampa_Rosca", (0.0, 0.0, 1.044), parent=p_jar, col=col_rig)
    p_lbl = _new_empty("Pivot_Rotulo", (0.0, 0.0, 0.545), parent=p_jar, col=col_rig)
    p_gum = _new_empty("Grupo_Gomas_Internas", (0.0, 0.0, 0.0), parent=p_jar, col=col_rig)

    _reparent_keep_world(jar, p_jar)
    _reparent_keep_world(lbl, p_lbl)
    _reparent_keep_world(cap, p_cap)
    for g in g_objs:
        _reparent_keep_world(g, p_gum)

    if agua_tuple:
        floor, arc1, arc2, susp, cond = agua_tuple
        col_ag = bpy.data.collections.get("Agua_Liquidos")
        p_agua = _new_empty("Grupo_Agua_3D", (0.0, 0.0, 0.0), parent=root, col=col_ag)
        for part in (floor, arc1, arc2, susp):
            _reparent_keep_world(part, p_agua)
        _reparent_keep_world(cond, p_jar)

    if fruits_list:
        col_fr = bpy.data.collections.get("Frutas_Organicas")
        p_fr = _new_empty("Grupo_Frutas_Organicas", (0.0, 0.0, 0.0), parent=root, col=col_fr)
        for fr in fruits_list:
            _reparent_keep_world(fr, p_fr)

    return {"root": root, "jar": p_jar, "cap": p_cap, "label": p_lbl, "gummies": p_gum}
