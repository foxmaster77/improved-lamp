# Export cars as indexed triangles with per-corner normals and wheel assignments
import struct
import bpy as b
import sys
from mathutils import Vector
vehicle=sys.argv[sys.argv.index('--')+1]
sys.argv=['blender','--',vehicle,'0','0']
src=open('src/gt.py').read()
exec(open('src/indian.py').read())
mats=['Solar','Tire','Carbon','Intake','Smoked','Aluminium','Signal','LED','Ceramic','Rally','Saffron','Navy']
vs={};ix=[]
for o in list(s.objects):
 for mod in o.modifiers:
  if mod.type=='BEVEL':mod.segments=2 if mod.width>.045 else 1
  if mod.type=='SUBSURF':mod.levels=2
 if o.type=='CURVE':o.data.bevel_resolution=1
b.context.view_layer.update()
deps=b.context.evaluated_depsgraph_get()
for o in list(s.objects):
 obj=o.evaluated_get(deps);mesh=obj.to_mesh()
 if not mesh:continue
 mesh.calc_loop_triangles()
 loc=o.location
 mat=mats.index(o.data.materials[0].name)
 wheel=o.get('wheel',0)
 M=obj.matrix_world;rot=M.to_3x3().inverted().transposed()
 for t in mesh.loop_triangles:
  for li in t.loops:
   v=mesh.vertices[mesh.loops[li].vertex_index]
   x,y,z=M@v.co
   n=rot@mesh.corner_normals[li].vector;n.normalize()
   data=struct.pack('<hhhbbbBBB',round(x*8000),round(z*8000),round(y*8000),round(127*n.x),round(127*n.z),round(127*n.y),mat,wheel,0)
   ix.append(vs.setdefault(data,len(vs)))
 obj.to_mesh_clear()
print(vehicle,len(vs),len(ix)//3)
with open('dist/'+vehicle+'.mesh','wb') as f:
 f.write(struct.pack('<II',len(vs),len(ix)));f.write(b''.join(vs.keys()));f.write(struct.pack('<%sH'%len(ix),*ix))
