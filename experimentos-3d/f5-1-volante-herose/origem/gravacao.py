"""Punção tipográfica para gravação real em três faces. Unidades internas em mm."""
import bpy, bmesh, os
from math import pi, sin, cos
from pathlib import Path

def gravar(obj):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.object.text_add()
    tool=bpy.context.object
    c=tool.data
    c.body='HEROSE'
    fonts=[os.getenv('FONTE_HEROSE',''), '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
           'C:/Windows/Fonts/arialbd.ttf','/Library/Fonts/Arial Bold.ttf']
    for file in fonts:
        if Path(file).is_file():
            c.font=bpy.data.fonts.load(file)
            break
    c.align_x='CENTER'
    c.align_y='CENTER'
    c.resolution_u=4
    c.size=8
    c.space_character=1.09
    c.extrude=.60
    bpy.ops.object.convert(target='MESH')
    bm=bmesh.new()
    bm.from_mesh(tool.data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=1e-4)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges)
    xs=[v.co.x for v in bm.verts]
    ys=[v.co.y for v in bm.verts]
    for v in bm.verts:
        v.co.x=((v.co.x-min(xs))/(max(xs)-min(xs))-.5)*32.0
        v.co.y=((v.co.y-min(ys))/(max(ys)-min(ys))-.5)*5.65
    bm.normal_update()
    # Paredes inclinadas para refletir a iluminação do metal.
    delta={}
    for v in bm.verts:
        if v.co.z>0:
            ns=[f.normal.xy.normalized() for f in v.link_faces if abs(f.normal.z)<.05]
            if len(ns)==2:
                delta[v]=(ns[0]+ns[1])*.29/max(.88,1+ns[0].dot(ns[1]))
    for v,d in delta.items():
        v.co.x+=d.x
        v.co.y+=d.y
    for v in bm.verts:
        x,y,z=v.co
        v.co=(30.55-y,x,5.28+z)
    bm.to_mesh(tool.data)
    bm.free()
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    for j in range(3):
        tool.rotation_euler.z=j*2*pi/3
        mod=obj.modifiers.new('Baixo-relevo HEROSE','BOOLEAN')
        mod.operation='DIFFERENCE'
        mod.solver='EXACT'
        mod.object=tool
        bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(tool,do_unlink=True)
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0001)
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.normal_update()
    for e in bm.edges:
        if e.is_manifold and e.calc_face_angle()>.64:
            e.smooth=False
    bm.to_mesh(obj.data)
    bm.free()
