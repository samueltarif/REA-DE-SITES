import bpy,math,os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pathlib import Path

dest=Path(__file__).resolve().parent
scene=bpy.context.scene
o=bpy.data.objects['Volante_DN25']
mesh=o.data
mesh.calc_loop_triangles()
tris=[set(t.vertices) for t in mesh.loop_triangles]
b=BVHTree.FromPolygons([v.co for v in mesh.vertices],[t.vertices for t in mesh.loop_triangles],all_triangles=True)
cross=[(i,j) for i,j in b.overlap(b) if tris[i].isdisjoint(tris[j])]
print('AUTO-INTERSECOES',len(cross),cross[:5],flush=True)
assert not cross
scene.render.engine='CYCLES'
scene.cycles.samples=96
scene.cycles.use_denoising=False
scene.cycles.adaptive_threshold=.009
scene.render.resolution_x=1480
scene.render.resolution_y=730
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=bpy.data.worlds.new('Luz ambiente')
scene.world.color=(.065,.08,.11)
def light(loc, size, h, power, color):
    bpy.ops.object.light_add(type='AREA',location=loc)
    l=bpy.context.object
    l.data.shape='RECTANGLE'
    l.data.size=size
    l.data.size_y=h
    l.data.energy=power
    l.data.color=color
    l.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
light((-.14,.08,.14),.16,.26,.5,(.97,.99,1))
light((.125,.11,.075),.19,.024,.36,(.76,.86,1))
light((.08,-.16,.1),.22,.044,.32,(1,.94,.85))
light((-.04,.045,.32),.09, .38,.10,(1,1,1))
bpy.ops.object.camera_add(location=(0,0,.38))
scene.camera=bpy.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=.23
scene.camera.data.clip_start=.001
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,-.046))
floor=bpy.context.object
material=bpy.data.materials.new('Gelo')
material.use_nodes=True
material.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.51,.567,.64,1)
floor.data.materials.append(material)
o.location=(-.0525,0,-.032)
a=o.copy()
a.data=o.data.copy()
bpy.context.collection.objects.link(a)
a.location=(.056,0,-.001)
a.rotation_euler=(.84,-.28,-.48)
a.data.materials[0]=bpy.data.materials['Aluminio acetinado']
for m in [a.data.materials[0],o.data.materials[0]]:
    nodes=m.node_tree.nodes
    color=nodes['Principled BSDF'].inputs['Base Color']
    ao=nodes.new('ShaderNodeVertexColor')
    ao.layer_name='Sombra'
    mul=nodes.new('ShaderNodeMixRGB')
    mul.blend_type='MULTIPLY'
    mul.inputs[0].default_value=1.
    mul.inputs[1].default_value=color.default_value
    m.node_tree.links.new(ao.outputs[0],mul.inputs[2])
    m.node_tree.links.new(mul.outputs[0],color)
scene.render.filepath=str(dest/'Volante-HEROSE.png')
bpy.ops.render.render(write_still=True)
