"""Materiais botanicos SSS calibrados para morangos, sementes, polpa, framboesas e folhas."""
import bpy


def create_berry_materials():
    """Cria materiais botanicos naturais com SSS controlado (sem aspecto pastel)."""
    mats = {}

    m_skin = bpy.data.materials.new("Morango_Pele_SSS")
    m_skin.use_nodes = True
    nt = m_skin.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Subsurface Weight"].default_value = 0.08
    bsdf.inputs["Subsurface Radius"].default_value = (0.35, 0.03, 0.02)
    bsdf.inputs["Subsurface Scale"].default_value = 0.005
    bsdf.inputs["Roughness"].default_value = 0.24
    bsdf.inputs["Coat Weight"].default_value = 0.38
    bsdf.inputs["Coat Roughness"].default_value = 0.08
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mp = nt.nodes.new("ShaderNodeMapRange")
    mp.inputs["From Min"].default_value, mp.inputs["From Max"].default_value = -0.15, 0.14
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.05
    ramp.color_ramp.elements[0].color = (0.14, 0.0015, 0.0025, 1.0)
    ramp.color_ramp.elements.new(0.78).color = (0.30, 0.003, 0.003, 1.0)
    ramp.color_ramp.elements[-1].position = 0.96
    ramp.color_ramp.elements[-1].color = (0.34, 0.022, 0.006, 1.0)
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 240.0
    bmp = nt.nodes.new("ShaderNodeBump")
    bmp.inputs["Strength"].default_value, bmp.inputs["Distance"].default_value = 0.22, 0.003
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], mp.inputs["Value"])
    nt.links.new(mp.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], bmp.inputs["Height"])
    nt.links.new(bmp.outputs["Normal"], bsdf.inputs["Normal"])
    mats["skin"] = m_skin

    m_seed = bpy.data.materials.new("Morango_Semente_Dourada")
    m_seed.use_nodes = True
    bs = m_seed.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (0.58, 0.34, 0.06, 1.0)
    bs.inputs["Roughness"].default_value = 0.28
    bs.inputs["Coat Weight"].default_value = 0.35
    mats["seed"] = m_seed

    m_pulp = bpy.data.materials.new("Morango_Polpa_Cortada")
    m_pulp.use_nodes = True
    np_nt = m_pulp.node_tree
    bp = np_nt.nodes["Principled BSDF"]
    bp.inputs["Subsurface Weight"].default_value = 0.06
    bp.inputs["Subsurface Radius"].default_value = (0.35, 0.06, 0.04)
    bp.inputs["Subsurface Scale"].default_value = 0.005
    bp.inputs["Roughness"].default_value = 0.16
    bp.inputs["Coat Weight"].default_value = 0.55
    bp.inputs["Coat Roughness"].default_value = 0.05
    tc_p = np_nt.nodes.new("ShaderNodeTexCoord")
    grad = np_nt.nodes.new("ShaderNodeTexGradient")
    grad.gradient_type = "QUADRATIC_SPHERE"
    mp_p = np_nt.nodes.new("ShaderNodeMapping")
    mp_p.inputs["Scale"].default_value = (6.8, 6.8, 6.8)
    rp = np_nt.nodes.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.08
    rp.color_ramp.elements[0].color = (0.18, 0.002, 0.004, 1.0)
    rp.color_ramp.elements.new(0.55).color = (0.42, 0.028, 0.032, 1.0)
    rp.color_ramp.elements[-1].position = 0.92
    rp.color_ramp.elements[-1].color = (0.72, 0.24, 0.24, 1.0)
    vor_p = np_nt.nodes.new("ShaderNodeTexVoronoi")
    vor_p.inputs["Scale"].default_value = 90.0
    bmp_p = np_nt.nodes.new("ShaderNodeBump")
    bmp_p.inputs["Strength"].default_value, bmp_p.inputs["Distance"].default_value = 0.25, 0.004
    np_nt.links.new(tc_p.outputs["Object"], mp_p.inputs["Vector"])
    np_nt.links.new(mp_p.outputs["Vector"], grad.inputs["Vector"])
    np_nt.links.new(grad.outputs["Fac"], rp.inputs["Fac"])
    np_nt.links.new(rp.outputs["Color"], bp.inputs["Base Color"])
    np_nt.links.new(tc_p.outputs["Object"], vor_p.inputs["Vector"])
    np_nt.links.new(vor_p.outputs["Distance"], bmp_p.inputs["Height"])
    np_nt.links.new(bmp_p.outputs["Normal"], bp.inputs["Normal"])
    mats["pulp"] = m_pulp

    m_leaf = bpy.data.materials.new("Folha_Botanica_SSS")
    m_leaf.use_nodes = True
    bl = m_leaf.node_tree.nodes["Principled BSDF"]
    bl.inputs["Base Color"].default_value = (0.016, 0.088, 0.012, 1.0)
    bl.inputs["Roughness"].default_value = 0.42
    bl.inputs["Subsurface Weight"].default_value = 0.08
    bl.inputs["Subsurface Radius"].default_value = (0.15, 0.45, 0.06)
    bl.inputs["Subsurface Scale"].default_value = 0.004
    bl.inputs["Coat Weight"].default_value = 0.10
    mats["leaf"] = m_leaf

    m_rasp = bpy.data.materials.new("Framboesa_Rubi_SSS")
    m_rasp.use_nodes = True
    br = m_rasp.node_tree.nodes["Principled BSDF"]
    br.inputs["Base Color"].default_value = (0.18, 0.002, 0.015, 1.0)
    br.inputs["Roughness"].default_value = 0.22
    br.inputs["Subsurface Weight"].default_value = 0.05
    br.inputs["Subsurface Radius"].default_value = (0.28, 0.02, 0.04)
    br.inputs["Subsurface Scale"].default_value = 0.004
    br.inputs["Sheen Weight"].default_value = 0.14
    br.inputs["Sheen Roughness"].default_value = 0.55
    br.inputs["Coat Weight"].default_value = 0.35
    mats["rasp"] = m_rasp
    return mats
