import sys
sys.argv=['blender','--','steering','0','0']
exec(open('src/gt.py').read().split('loft(gold,')[0])
leather=mat('Stitched leather',(.01,.013,.017),.02,.56)
suede=mat('Alcantara',(.03,.033,.04),.06,.73)
cloth=mat('Gloves',(.047,.054,.065),.02,.57)
yellow=mat('Piping',(.86,.365,.002),.08,.42)
for m in [leather,suede,cloth]:
 nodes=m.node_tree.nodes;links=m.node_tree.links
 n=nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=124
 bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.32;bump.inputs['Distance'].default_value=.018
 links.new(n.outputs[0],bump.inputs['Height']);links.new(bump.outputs[0],nodes['Principled BSDF'].inputs['Normal'])
def ball(m,x,y,z,w,d,h,rotation=0):
 b.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=24,location=(x,y,z))
 o=b.context.object;o.scale=(w,d,h);o.rotation_euler[1]=rotation;finish(o,m)
 for f in o.data.polygons:f.use_smooth=True
def arc(m,aa,bb,r,depth,t,steps=50):
 wire(m,[(r*sin(a),depth,max(-.795,r*cos(a))) for a in [aa+(bb-aa)*j/steps for j in range(steps+1)]],t)
arc(leather,0,2*pi,.914,0,.099,186)
arc(yellow,-.047,.047,.914,0,.102)
for side in [-1,1]:
 for j in range(42):
  a=side*(.053+j*.025)
  arc(yellow,a,a+.013,.86,-.082,.0035,3)
 box(black,side*.54,0,-.088,.68,.115,.20,.042,(0,-side*.146,0))
 box(steel,side*.531,-.018,-.19,.65,.074,.025,.01,(0,-side*.146,0))
 box(black,side*.255,.01,-.486,.095,.11,.677,.026,(0,side*.296,0))
 box(steel,side*.306,0,-.456,.032,.07,.633,.011,(0,side*.296,0))
 box(black,side*.508,-.049,-.134,.354,.11,.408,.045,(0,-side*.066,0))
 for z in [.004,-.113,-.23]:
  for x in [.44,.575]:
   cyl(suede,side*x,-.114,z,.051,.044,'Y')
   wire(white,[(side*x-.02,-.14,z),(side*x+.02,-.14,z)],.004)
   if x==.44:wire(white,[(side*x,-.14,z-.02),(side*x,-.14,z+.02)],.004)
 cyl(steel,side*.49,-.121,-.361,.096,.02,'Y');cyl(cherry if side==1 else black,side*.49,-.135,-.361,.086,.02,'Y')
 box(white,side*.49,-.153,-.313,.012,.01,.034,.002)
 # Driver's gloves with separate palm, articulated fingers, seams and cuff
 ball(leather,side*.91,-.087,-.105,.195,.176,.339,-.31*side)
 ball(cloth,side*.978,-.145,-.226,.192,.147,.338,-.4*side)
 box(leather,side*1.08,-.162,-.448,.412,.279,.226,.061,(0,-.392*side,0))
 box(yellow,side*1.07,-.166,-.408,.42,.286,.026,.012,(0,-.392*side,0))
 for i in range(4):
  x=(.903+.024*i)*side;z=.161-i*.09
  ball(cloth,x,.029,z,.161,.142,.08,-.03)
  ball(leather,x,-.035,z,.147,.126,.075,-.062)
  wire(suede,[(x+.129*side,-.073,z),(x+.108*side,-.127,z+.021),(x+.054*side,-.162,z+.022)],.012)
 ball(cloth,side*.794,-.166,.026,.088,.076,.214,side*.54)
 ball(leather,side*.738,-.163,.153,.078,.081,.103,side*.35)
 wire(yellow,[(side*.768,-.234,.156),(side*.812,-.24,.023),(side*.923,-.26,-.087),(side*1.006,-.29,-.16)],.008)
 for i in range(3):box(white,side*(.953+i*.04),-.294,-.229+i*.014,.023,.014,.08,.005,(0,-side*.64,0))
ball(black,0,-.04,-.116,.44,.146,.361)
ball(suede,0,-.104,-.116,.382,.117,.318)
cyl(black,0,-.223,-.107,.16,.024,'Y')
for i in range(3):box(yellow,(i-1)*.062,-.243,-.107,.039,.023,.136,.004,(0,.404,0))
for i in range(-4,5):
 a=i*.65
 cyl(steel,.266*sin(a),-.199,.216*cos(a)-.118,.012,.016,'Y')
for pos,watts,size,tint in [((-3,-1.5,5),560,4,(1,.94,.85)),((4,-1,2),280,2.3,(.63,.76,1)),((0,2,3),910,3,(.87,.92,1))]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=watts;o.data.size=size;o.data.color=tint;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-4,0),rotation=(pi/2,0,0));s.camera=b.context.object
s.camera.data.type='ORTHO';s.camera.data.ortho_scale=2.76
s.render.resolution_x=1120;s.render.resolution_y=960;s.cycles.samples=22
s.render.filepath=os.path.abspath('../wheel.png');b.ops.render.render(write_still=True)
