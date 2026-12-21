# APEX GT / run from project root, blender -b -t 8 -P src/gt.py -- ../frames 0 16
import bpy as b,math,os,sys
from mathutils import Vector
from math import sin,cos,pi
out,first,last=sys.argv[sys.argv.index('--')+1:]
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.render.resolution_x=792;s.render.resolution_y=528;s.render.resolution_percentage=100
s.render.film_transparent=True;s.cycles.samples=23;s.cycles.use_denoising=False;s.cycles.max_bounces=4
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Himalaya')
s.world.use_nodes=True
nt=s.world.node_tree
tex=nt.nodes.new('ShaderNodeTexEnvironment')
tex.image=b.data.images.load(os.path.abspath('dist/peaks.webp'))
nt.links.new(tex.outputs[0],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs[1].default_value=1.6
def mat(n,c,m=0,r=.27,e=0):
 a=b.data.materials.new(n);a.use_nodes=True;p=a.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
 if m:p.inputs['Coat Weight'].default_value=.55;p.inputs['Coat Roughness'].default_value=.12
 if e:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=e
 return a
gold=mat('Solar',(.91,.323,.006),.66,.22)
rubber=mat('Tire',(.011,.014,.017),0,.54)
black=mat('Carbon',(.013,.018,.024),.52,.28)
void=mat('Intake',(.001,.002,.004),0,.75)
glass=mat('Smoked',(.012,.023,.032),.72,.09)
steel=mat('Aluminium',(.3,.34,.39),.86,.18)
red=mat('Signal',(1,.002,.003),.1,.2,5)
cherry=mat('LED',(.23,.001,.001),.34,.19,.5)
white=mat('Ceramic',(.79,.85,.88),.05,.34)
def finish(o,m,bev=0):
 o.data.materials.append(m)
 if bev:
  d=o.modifiers.new('edge','BEVEL');d.width=bev;d.segments=3;d.harden_normals=True;o.modifiers.new('polish','WEIGHTED_NORMAL')
 return o
def box(m,x,y,z,w,d,h,r=.008,rot=(0,0,0)):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=b.context.object;o.scale=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=rot;return finish(o,m,r)
def cyl(m,x,y,z,r,h,axis='X'):
 b.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=h,location=(x,y,z),rotation=(pi/2,0,0) if axis=='Y' else (0,pi/2,0))
 return finish(b.context.object,m,.003)
def wire(m,pts,r):
 cr=b.data.curves.new('contour','CURVE');cr.dimensions='3D';cr.bevel_depth=r;cr.bevel_resolution=3
 sp=cr.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,v in zip(sp.points,pts):p.co=(*v,1)
 o=b.data.objects.new('spline',cr);s.collection.objects.link(o);finish(o,m)
def surface(m,rows,loop=False):
 v=sum(rows,[]);n=len(rows[0]);faces=[]
 for i in range(len(rows)-1):
  for j in range(n if loop else n-1):
   a=i*n+j;t=i*n+(j+1)%n;faces.append((a,t,t+n,a+n))
 if loop:faces+=[tuple(range(n-1,-1,-1)),tuple(range(len(v)-n,len(v)))]
 mesh=b.data.meshes.new('skin');mesh.from_pydata(v,[],faces);o=b.data.objects.new('skin',mesh);s.collection.objects.link(o);finish(o,m)
 for f in o.data.polygons:f.use_smooth=True
 d=o.modifiers.new('Smooth','SUBSURF');d.levels=d.render_levels=2
 return o
def loft(m,spec):
 rows=[]
 for y,w,z,top,hip in spec:
  half=[(0,y,top),(.54*w,y,top),(.74*w,y,top+.008),(.91*w,y,hip),(.98*w,y,hip-.03),(w,y,hip-.09),(w,y,z+.13),(.96*w,y,z),(.74*w,y,z)]
  rows.append(half+[(-x,y,z) for x,y,z in half[:0:-1]])
 surface(m,rows,True)
loft(gold,[(-2.215,.92,.38,.88,.92),(-2.2,.95,.31,.89,.93),(-2.13,1.01,.25,.92,.97),(-1.76,1.05,.22,.89,1.01),(-1.23,1.06,.2,.88,1.02),(-.52,.96,.19,.81,.84),(.17,.94,.19,.78,.78),(1.09,1,.17,.72,.84),(1.51,1,.2,.7,.84),(2.14,.93,.22,.54,.6),(2.21,.82,.22,.5,.51)])
loft(glass,[(-1.87,.61,.8,.92,.89),(-1.24,.68,.76,1.05,.99),(-.62,.78,.74,1.257,1.09),(-.3,.806,.74,1.302,1.13),(.44,.81,.72,1.28,1.1),(.94,.85,.67,.89,.84),(1.2,.825,.64,.75,.7)])
loft(gold,[(-.67,.52,1.153,1.243,1.229),(-.45,.63,1.146,1.31,1.276),(.26,.64,1.155,1.315,1.28),(.48,.55,1.1,1.27,1.24)])
box(black,0,-.2,.188,1.88,3.67,.108,.04)
box(black,0,-2.054,.284,1.91,.39,.29,.066)
box(void,0,-2.194,.638,1.83,.105,.427,.052)
box(black,0,-2.205,.496,1.12,.11,.28,.042)
for j in range(10):box(black,0,-2.248,.559+j*.024,1.76,.014,.007,.002)
for i in range(-27,28):box(black,.032*i,-2.249,.672,.006,.008,.21,.002,(0,.35,0))
for side in [-1,1]:
 for y in (-1.36,1.34):
  cyl(void,side*.9,y,.369,.409,.246)
  cyl(rubber,side*.936,y,.364,.366,.344)
  cyl(steel,side*1.1111,y,.364,.301,.014)
  cyl(void,side*1.12,y,.364,.285,.012)
  cyl(steel,side*1.131,y,.364,.061,.024)
  for i in range(10):
   a=i*pi*.2
   box(steel,side*1.13,y+.16*cos(a),.364+.16*sin(a),.02,.274,.019,.006,(a+.16,0,0))
  for off in [-.12,-.06,0,.06,.12]:
   cyl(void,side*.89+off,y,.364,.367,.01)
 wire(black,[(side*.64,-.49,1.24),(side*.72,-1.32,.963),(side*.614,-1.89,.916)],.043)
 wire(gold,[(side*.61,-.44,1.24),(side*.715,-1.42,.953),(side*.82,-1.99,.944)],.027)
 wire(black,[(side*.71,.55,.834),(side*1.022,.59,.941)],.022)
 box(black,side*1.042,.58,.959,.236,.134,.092,.042)
 box(steel,side*1.046,.507,.963,.176,.012,.064,.006)
 box(black,side*.96,.01,.166,.115,1.98,.106,.026)
 for i in range(3):box(black,side*.906,-.69+.07*i,.56,.117,.054,.45,.014,(.35,0,0))
 # light signature
 pts=[(side*x,-2.265,z) for x,z in [(.188,.758),(.275,.736),(.55,.739),(.73,.76),(.86,.801),(.929,.865)]]
 wire(cherry,pts,.042);wire(red,[(x,y-.033,z+.005) for x,y,z in pts],.014)
 wire(red,[(side*.62,-2.288,.701),(side*.756,-2.288,.724),(side*.84,-2.288,.751)],.006)
 # rear intake, canards and exhausts
 box(black,side*.86,-2.199,.515,.232,.11,.348,.046,(0,side*.28,0))
 for j in range(5):box(steel,side*(.82+j*.021),-2.26,.432+j*.044,.141,.038,.009,.003,(.15,0,0))
 cyl(black,side*.58,-2.226,.443,.151,.137,'Y');cyl(steel,side*.58,-2.285,.443,.122,.067,'Y');cyl(void,side*.58,-2.31,.443,.103,.027,'Y')
 wire(gold,[(side*.36,-2.263,.346),(side*.497,-2.263,.605),(side*.668,-2.263,.622),(side*.94,-2.22,.712)],.021)
 for x in (.256,.385,.72,.86):box(black,x*side,-2.086,.216,.023,.424,.153,.009,(-.12,0,0))
 # wing
 box(black,side*.524,-1.832,1.113,.042,.145,.39,.01,(.45,0,0))
 box(black,side*1.125,-1.943,1.269,.029,.395,.163,.012,(-.16,0,0))
 box(gold,side*1.09,-1.944,1.317,.007,.363,.011,.002,(-.16,0,0))
box(black,0,-1.944,1.285,2.15,.271,.045,.018,(-.14,0,0))
box(black,0,-2.069,1.317,2.143,.023,.031,.007)
for i in range(6):box(black,0,-1.716+i*.14,.958+i*.041,.995,.091,.026,.011,(.18,0,0))
box(black,0,-2.262,.48,.562,.058,.164,.012)
box(white,0,-2.296,.48,.527,.015,.134,.005)
def text(word,m,y,z,sz):
 b.ops.object.text_add(location=(0,y,z),rotation=(pi/2,0,0));o=b.context.object;o.data.body=word;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.size=sz;o.data.extrude=.001;finish(o,m)
text('WB 76 A 0202',void,-2.306,.48,.078)
text('A P E X',steel,-2.277,.77,.064)
box(red,0,-2.23,.211,.093,.026,.047,.006)
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
for pos,watts,size,tint in [((-4,2,6),1230,4,(1,.88,.7)),((4,1,4),840,4,(.68,.81,1)),((-1,-4,4),310,5,(.8,.86,1))]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=watts;o.data.shape='RECTANGLE';o.data.size=size;o.data.size_y=1.2;o.data.color=tint;aim(o,(0,0,0))
b.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.005));o=finish(b.context.object,mat('Tarmac',(.032,.038,.045),.03,.33));o.visible_camera=False
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.lens=44
for i in range(int(first),int(last)+1):
 ang=math.radians(2*i)
 cam.location=(6.6*sin(ang),-6.6*cos(ang),1.94);aim(cam,(0,0,.465))
 s.render.filepath=os.path.abspath(out+'/%02d.png'%i);b.ops.render.render(write_still=True)
