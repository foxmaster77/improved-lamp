from PIL import Image
import numpy as np, json
from scipy.ndimage import map_coordinates,gaussian_filter1d
data=np.vstack([np.array(Image.open('%s.png'%i)).astype(float) for i in range(1727,1731)])
elev=data[:,:,0]*256+data[:,:,1]+data[:,:,2]/256-32768
def height(lon,lat):
 return map_coordinates(elev,[((1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*2048-1727)*256-.5,((lon+180)/360*4096-3052)*256-.5],order=1,mode='nearest')
routes=[]
for file in ['lebong','tiger','dow']:
 r=json.load(open(file+'.json'))['routes'][0]
 pts=np.array(r['geometry']['coordinates'])
 if file=='valley':pts=pts[np.argmin(np.linalg.norm(pts-[88.253879,27.061418],axis=1)):]
 p=pts*[99275.,110810.]
 dist=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
 d=np.arange(0,dist[-1],4)
 x,y=[np.interp(d,dist,q) for q in pts.T]
 z=height(x,y)
 a=np.unwrap(np.arctan2(np.gradient(x)*.896,np.gradient(y)))
 a=gaussian_filter1d(a,7,mode='nearest')
 # damp isolated spikes where the road crosses a cut or a ridge
 grade=gaussian_filter1d(z,13,mode='nearest')
 print(file,dist[-1],pts[0],pts[-1],min(z),max(z),round(z[0]),round(z[-1]),np.round(a[::100],2),np.min(np.diff(a)),np.max(np.diff(a)))
 cx=(x.min()+x.max())/2;cy=(y.min()+y.max())/2
 span=max((x.max()-x.min())*99275,(y.max()-y.min())*110810*1.62)*1.21
 X,Y=np.meshgrid(np.linspace(-.5,.5,200),np.linspace(.31,-.31,124))
 topo=height(cx+span*X/99275,cy+span*Y/110810)
 routes.append(dict(len=int(d[-1]),road=pts.tolist(),map=np.rint(topo).astype(int).ravel().tolist(),points=[[round(.5+(xx-cx)*99275/span,5),round(.5-(yy-cy)*110810/(span*.62),5),round(h,2),round(t,5)] for xx,yy,h,t in zip(x,y,grade,a)]))
open('../dist/routes.js','w').write('// Road geometry © OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright via OSRM. Heights via Mapzen terrain tiles (SRTM).\nconst stages='+json.dumps(routes,separators=(',',':'))+';')
