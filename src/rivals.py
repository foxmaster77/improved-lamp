import sys
src=open('src/gt.py').read()
exec(src[:src.index('loft(gold,')])
exec(src[src.index('def text('):src.index("text('WB")])
truck='jeep' in out
hue=mat('Rally',(.81,.82,.8) if truck else (.54,.004,.012),.58,.19)
for side in [-1,1]:
 for y in [-1.33,1.32]:
  radius=.412 if truck else .355
  cyl(rubber,side*.88,y,radius,radius,.28)
  cyl(steel,side*1.02,y,radius,.249,.019)
  cyl(black,side*1.03,y,radius,.224,.019)
  for j in range(7):
   a=j*.8976
   box(steel,side*1.04,y+.11*cos(a),radius+.11*sin(a),.023,.226,.03,.003,(a,0,0))
 box(black,side*1.012,.796,1.17 if truck else .942,.211,.146,.152,.043)
if truck:
 box(hue,0,0,.774,1.897,4.28,.811,.094)
 box(hue,0,-.468,1.418,1.797,3.227,.787,.134)
 box(glass,0,-.445,1.454,1.815,3.271,.611,.089)
 box(hue,0,-.451,1.808,1.842,3.281,.162,.061)
 box(black,0,-2.097,.396,1.969,.276,.22,.06)
 box(black,0,-.55,1.961,1.789,2.633,.071)
 for side in [-1,1]:
  box(black,side*.87,-.55,2.089,.045,2.64,.04)
  for y in [-1.8,-.5,.717]:
   box(black,side*.87,y,2.015,.04,.046,.157)
   box(hue,side*.9,y,1.415,.05,.111,.647)
  box(black,side*.808,-2.149,.858,.151,.05,.533)
  box(cherry,side*.808,-2.173,.86,.123,.035,.47)
  for z in [.757,.953]:box(red,side*.808,-2.201,z,.101,.02,.104)
  for y in [-1.33,1.32]:
   wire(black,[(side*.96,y+.477*cos(j*.157),.427+.475*sin(j*.157)) for j in range(21)],.053)
 for n in [-1,0,1]:
  box([black,gold,glass][n+1],n*.52,-1.29,2.156,.494,.974,.343,.072)
  for y in [-1.625,-1.088]:box(black,n*.52,y,2.163,.5,.044,.349)
 cyl(rubber,-.112,-2.236,.968,.443,.269,'Y')
 cyl(steel,-.112,-2.374,.968,.249,.012,'Y')
 cyl(black,-.112,-2.387,.968,.218,.017,'Y')
 box(gold,.504,-2.26,.554,.424,.056,.136)
 text('WB 76  2471',void,-2.296,.556,.067)
 text('D A R J E E L I N G',white,-2.105,1.614,.086)
else:
 box(hue,0,0,.584,1.907,4.32,.761,.135)
 box(glass,0,-.107,1.093,1.656,2.706,.61,.227)
 box(hue,0,-.124,1.355,1.579,1.998,.148,.117)
 box(black,0,-2.15,.74,1.782,.047,.292,.019)
 box(black,0,-2.089,.229,1.822,.22,.151,.043)
 box(hue,0,-1.984,1.152,1.978,.262,.053,.02)
 box(white,0,-2.173,.494,.487,.051,.146)
 text('WB  74  2091',void,-2.203,.49,.07)
 for side in [-1,1]:
  box(hue,side*.76,-2,1.037,.099,.17,.201)
  cyl(steel,side*.709,-2.158,.31,.101,.116,'Y')
  cyl(void,side*.709,-2.221,.31,.085,.012,'Y')
  for x in [.477,.735]:
   cyl(red,x*side,-2.187,.74,.107,.035,'Y')
   cyl(cherry,x*side,-2.208,.74,.072,.008,'Y')
exec(src[src.index('def aim('):src.index('for i in range(int(first)')])
s.render.resolution_percentage=56
s.cycles.samples=11
cam.data.lens=35 if truck else 44
for i in range(-4,5):
 ang=math.radians(8*i)
 cam.location=(6.6*sin(ang),-6.6*cos(ang),1.56)
 aim(cam,(0,0,.945 if truck else .51))
 s.render.filepath=os.path.abspath(out+'/%d.png'%(i+4));b.ops.render.render(write_still=True)
