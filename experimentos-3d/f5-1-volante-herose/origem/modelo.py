"""Blender 4.3, gerar em uma cena nova. Contorno e profundidades estimados, em mm."""
import bpy, bmesh, os, math
from math import sin, cos, pi, hypot
from mathutils import Vector
from pathlib import Path

dest = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
V, F, index = [], [], {}

def vertex(x, y, z):
    key = tuple(round(i, 5) for i in (x,y,z))
    if key not in index:
        index[key] = len(V)
        V.append((x,y,z))
    return index[key]

def mix(a,b,t):
    return tuple(x+(y-x)*t for x,y in zip(a,b))

def spin(p,k):
    a = k*2*pi/3-pi/6
    x,y = p[:2]
    return (x*cos(a)-y*sin(a),x*sin(a)+y*cos(a))+p[2:]

def strip(a,b):
    for i in range(len(a)-1):
        F.append((a[i],a[i+1],b[i+1],b[i]))

def reflect(half):
    return half+[(-x,y) for x,y in half[-2::-1]]

def arc(r):
    return [(r*cos(pi/6+pi*i/24),r*sin(pi/6+pi*i/24)) for i in range(17)]

def loop(path,z,k):
    return [vertex(*spin(p,k),z) for p in path]

def loft(rings,k):
    for a,b in zip(rings,rings[1:]):
        strip(loop(*a,k),loop(*b,k))

def radial(path,d):
    return [(x*(1+d/hypot(x,y)),y*(1+d/hypot(x,y))) for x,y in path]

# Três lados côncavos e três extremidades arredondadas.
outer=reflect([(18*3**.5,18),(27.6,24.7),(24,32.6),(20.1,42.0),
               (18.0,46.9),(16.95,47.25),(13.2,46.65),(7,46.02),(0,45.8)])
inner=reflect([(11.4*3**.5,11.4),(17.6,15.9),(15.3,21.3),(12.7,27.0),
               (10.5,31.8),(9.3,32.8),(7.3,33.1),(4,33.1),(0,33.1)])
# Perfil do aro, incluindo concordâncias nas duas faces.
profile=[(inner,2.1),(radial(inner,.22),3.1),(radial(inner,1.3),4.53),
         (radial(inner,2.25),4.98),(radial(outer,-2.25),5.05),
         (radial(outer,-.65),4.76),(outer,4.0),(outer,2.9),(outer,-2.7),
         (radial(outer,-.2),-3.78),(radial(outer,-1.3),-4.3),
         (radial(inner,1.9),-4.3),(radial(inner,.65),-4.05),(inner,-3.15)]
# Abertura orgânica entre os braços e o cubo.
aperture=reflect([(11.25,19.3),(11.45,20.7),(11.2,23.4),(10.25,27.7),
                 (8.95,30.45),(7.55,31.18),(5.95,31.3),(3.35,31.3),(0,31.3)])
hside=[(11.25,19.3),(10.77,18.35),(10.1,17.38),(9.35,16.5),(8.55,15.78)]
hbase=reflect([(8.55,15.78),(7.74,15.07),(6.8,14.4),(5.9,13.9),
               (4.85,13.54),(3.7,13.34),(2.5,13.27),(1.28,13.24),(0,13.24)])
hole=aperture+[(-x,y) for x,y in hside[1:]]+hbase[-2::-1]+hside[-2::-1]
hub=arc(12.46)
side=[mix(inner[0],hub[0],i/4) for i in range(5)]
boundary=inner+[(-x,y) for x,y in side[1:]]+hub[-2::-1]+side[-2::-1]
for k in range(3):
    loft(profile,k)
    # Redução de espessura junto às janelas.
    layers=[]
    for t,d,zshift in [(0,0,0),(.28,0,0),(.76,0,0),(.94,0,-.03),(1,0,-.30),
                       (1,0,-.7),(1,1,.7),(1,1,.25),(.94,1,.02),(.74,1,0),(.25,1,0),(0,1,0)]:
        row=[]
        for i,(p,q) in enumerate(zip(boundary,hole)):
            x,y=mix(p,q,t)
            u=1 if i<=16 else max(0,(20-i)/4,(i-36)/4)
            w=max(0,min(1,(q[1]-13.24)/18.06))
            top=(1-t)*(-1.3+3.4*u)+t*(-1.28+3.04*w*w)
            bottom=(1-t)*(-6.9+3.75*u)+t*(-6.72+3.30*w*w)
            row.append(vertex(*spin((x,y),k),(bottom if d else top)+zshift))
        layers.append(row)
    for a,b in zip(layers,layers[1:]):
        strip(a,b)
    # Quadrado passante com borda suavizada e faces planas.
    def bore(width):
        def project(x,y):
            a,b=spin((x,y),k)
            f=width/max(abs(a),abs(b))
            return (x*f,y*f)
        return [project(x,y) for x,y in arc(1)]
    loft([(hub,-1.3),(arc(12.26),-1.14),(arc(12.24),-.35),(arc(12.02),-.05),
          (arc(11.6),0),(arc(7),0),(bore(4.1),0),(bore(3.60),0),
          (bore(3.5),-.1),(bore(3.5),-.55),(bore(3.5),-10.05),
          (bore(3.5),-10.5),(bore(3.6),-10.6),(bore(4.1),-10.6),
          (arc(9.3),-10.6),(arc(10.7),-10.6),(arc(11.25),-10.1),
          (arc(11.45),-7.6),(arc(11.82),-7.1),(hub,-6.9)],k)
def check(mesh):
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    assert all(e.is_manifold and e.is_contiguous for e in bm.edges)
    assert len(bm.verts)-len(bm.edges)+len(bm.faces)==-6
    print('MALHA',len(bm.verts),len(bm.faces),bm.calc_volume())
    bm.to_mesh(mesh)
    bm.free()

mesh=bpy.data.meshes.new('Aro | três janelas e cubo')
mesh.from_pydata(V,[],F)
check(mesh)
obj=bpy.data.objects.new('Volante_DN25',mesh)
bpy.context.collection.objects.link(obj)
def activate():
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
activate()
mod=obj.modifiers.new('Fundição','SUBSURF')
mod.levels=1
bpy.ops.object.modifier_apply(modifier=mod.name)
scale=50/max(hypot(v.co.x,v.co.y) for v in mesh.vertices)
for v in mesh.vertices:
    if hypot(v.co.x,v.co.y)>8:
        v.co.x*=scale
        v.co.y*=scale
mesh.update()
import runpy
runpy.run_path(str(dest/'gravacao.py'))['gravar'](obj)
mesh=obj.data
check(mesh)
for v in mesh.vertices:
    v.co*=.001
for f in mesh.polygons:
    f.use_smooth=True
mesh.update()
# Oclusão sutil no fundo das três gravações, mesma malha e material do aro.
attr=mesh.color_attributes.new(name='Sombra',type='BYTE_COLOR',domain='POINT')
for v in mesh.vertices:
    r=hypot(v.co.x,v.co.y)
    t=.69 if .026<r<.039 and abs(v.co.z-.00468)<1e-7 else 1.
    attr.data[v.index].color=(t,t,t,1)
mesh.color_attributes.active_color=attr
obj['gravacao']='HEROSE | 3 baixos-relevos'
obj['referencia_visual']='55318.0016.0783 | aproximacao para web'
obj['dimensoes']='diametro varrido 100 mm, quadrado 7 mm nominal, demais cotas estimadas'
obj['uso']='visualizacao somente'
for key,color,metal,rough in [('Aluminio',(.54,.57,.61),.69,.38),('Inox',(.39,.40,.42),.92,.315)]:
    mat=bpy.data.materials.new(key+' acetinado')
    mat.use_nodes=True
    p=mat.node_tree.nodes.get('Principled BSDF')
    for slot,value in [('Base Color',(*color,1)),('Metallic',metal),('Roughness',rough)]:
        p.inputs[slot].default_value=value
    mat.use_fake_user=True
    mesh.materials.clear()
    mesh.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath=str(dest/('Volante-HEROSE-'+key+'.glb')),use_selection=True,
        export_vertex_color='ACTIVE',export_format='GLB',export_extras=True,export_yup=True)
bpy.context.scene.unit_settings.length_unit='MILLIMETERS'
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Volante-HEROSE.blend'))
