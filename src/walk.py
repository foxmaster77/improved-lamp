"""Bake four walkers in 16 phases, front and back three-quarter views."""
import bpy as b, math, os
from math import sin,cos,pi
from mathutils import Vector,Matrix
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=5;s.cycles.max_bounces=2;s.cycles.use_denoising=False
s.render.resolution_x=1920;s.render.resolution_y=1920;s.render.resolution_percentage=100
s.render.film_transparent=True
s.world=b.data.worlds.new('Cloudy');s.world.color=(.75,.77,.8)
mats=[]
for rgb in [0x271e1a,0x392b25,0xad6539,0x59342b,0xf07829,0x225a93,0x11918a,0xae273e,0x25334b,0x1d2432,0x603234,0x523e5d,0xeee1b7,0xffb828,0x14171f,0xe95132]:
 m=b.data.materials.new(str(rgb));m.diffuse_color=(*[((rgb>>sh&255)/255)**2.2 for sh in [16,8,0]],1);mats.append(m)
V=[];F=[];M=[]
def blob(c,p,r,rot=None):
 n=10;start=len(V);rot=rot or Matrix.Identity(3)
 for i in range(8):
  a=pi*(i/7-.5)
  for j in range(n):
   u=j*2*pi/n
   v=Vector(p)+rot@Vector((r[0]*cos(a)*cos(u),r[1]*cos(a)*sin(u),r[2]*sin(a)))
   V.append(origin+turn@v)
   if i:
    q=start+i*n+j;l=start+i*n+(j+1)%n;F.append((q-n,l-n,l,q));M.append(c)
def bone(c,a,z,w):
 a=Vector(a);z=Vector(z);v=z-a
 blob(c,(a+z)/2,(w,w,v.length*.55+w*.45),v.to_track_quat('Z','Y').to_matrix())
for row in range(8):
 j=row%4;coat=4+j;legs=8+j
 for frame in range(16):
  origin=Vector(((frame-7.5)*1.05,0,(3.5-row)*2.1-.93))
  turn=Matrix.Rotation((pi if row>3 else 0)+.53,3,'Z')
  a=frame*pi/8; hip=.89-.032*cos(2*a);q=hip
  blob(legs,(0,0,q),(.168,.125,.143))
  blob(coat,(0,0,q+.27),(.205,.14,.363))
  for i in range(4):
   blob(coat,(0,0,q+.093+i*.111),(.185+i*.007,.144,.112))
  if j in [1,3]:
   blob(coat,(0,0,q-.045),(.223,.162,.246))
   blob(0,(0,.11,q+.676),(.143,.108,.197))
   blob(0,(.027,.14,q+.547),(.079,.066,.156))
  else:
   blob(10,(0,.169,q+.294),(.174,.108,.24))
   blob(3,(0,.225,q+.225),(.137,.082,.135))
  bone(2,(0,0,q+.52),(0,-.034,q+.66),.074)
  blob(2,(0,-.04,q+.712),(.118,.113,.151))
  blob(2,(0,-.148,q+.688),(.025,.031,.035))
  blob(0,(0,-.012,q+.778),(.128,.134,.117))
  if j%2==0:
   blob(14 if j==2 else 13,(0,-.022,q+.817),(.142,.148,.094))
   blob(14 if j==2 else 13,(0,-.024,q+.784),(.144,.149,.036))
  blob(12 if j!=1 else 15,(0,-.01,q+.545),(.174,.138,.065))
  if j%2:bone(12 if j==3 else 15,(.07,-.119,q+.538),(.115,-.154,q+.19),.042)
  for sign in [-1,1]:
   v=sign*cos(a);lift=max(0,sign*sin(a));dx=sign*.093
   knee=(dx,-v*.158-lift*.121,q-.405+.055*lift)
   ankle=(dx,-v*.303,.099+.128*lift)
   bone(legs,(dx,0,q),knee,.098);bone(legs,knee,ankle,.075)
   blob(14,(dx,ankle[1]-.055,ankle[2]-.04),(.079,.149,.066))
   blob(12,(dx,ankle[1]-.055,ankle[2]-.081),(.078,.146,.019))
   elbow=(sign*.24,.106*v,q+.218)
   hand=(sign*.225,.24*v-.086,q-.048+.067*abs(v))
   bone(coat,(sign*.175,0,q+.466),elbow,.09)
   bone(coat,elbow,hand,.069);blob(2,hand,(.052,.062,.082))
   blob(0,(sign*.048,-.141,q+.722),(.014,.01,.011))
   if j==2:bone(13,(sign*.115,-.11,q+.5),(sign*.16,-.116,q+.136),.017)
mesh=b.data.meshes.new('Walks');mesh.from_pydata(V,[],F)
o=b.data.objects.new('Walker',mesh);s.collection.objects.link(o)
for m in mats:o.data.materials.append(m)
for i,f in enumerate(mesh.polygons):f.material_index=M[i];f.use_smooth=True
b.ops.object.light_add(type='SUN',rotation=(.7,-.3,-.5));b.context.object.data.energy=3.2
b.ops.object.camera_add(location=(0,-30,0),rotation=(pi/2,0,0));s.camera=b.context.object
s.camera.data.type='ORTHO';s.camera.data.ortho_scale=16.8
s.render.filepath=os.path.abspath('../walk.png');b.ops.render.render(write_still=True)
