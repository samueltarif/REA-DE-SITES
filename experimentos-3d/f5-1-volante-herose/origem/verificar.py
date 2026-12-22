import bpy,bmesh,math
from pathlib import Path
from mathutils.bvhtree import BVHTree
for path in Path(__file__).resolve().parent.glob('Volante-*.glb'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path))
    obj, = [o for o in bpy.context.scene.objects if o.type=='MESH']
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-8)
    assert all(e.is_manifold and e.is_contiguous for e in bm.edges)
    assert len(bm.verts)-len(bm.edges)+len(bm.faces)==-6
    assert min(f.calc_area() for f in bm.faces)>1e-14
    bm.faces.ensure_lookup_table()
    b=BVHTree.FromBMesh(bm)
    assert not any(set(bm.faces[i].verts).isdisjoint(bm.faces[j].verts) for i,j in b.overlap(b))
    r=1000*max(math.hypot(v.co.x,v.co.y) for v in bm.verts)
    assert abs(r-50)<.001
    sides=[]
    for x,y in [(1,0),(0,1),(-1,0),(0,-1)]:
        p=b.ray_cast((0,0,-.004),(x,y,0))[0]
        assert p is not None
        sides.append(round(math.hypot(p.x,p.y)*1000,5))
    assert all(abs(a-3.5)<.001 for a in sides)
    print('PASS', path.name, path.stat().st_size,'bytes',len(bm.faces),'triangulos',round(r*2,5),'mm',sides, obj.active_material.name)
    bm.free()
