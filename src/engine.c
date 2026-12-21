// Lightweight software 3D renderer. Input coordinates are metres, Y up, Z forward.
typedef unsigned int u32;
typedef unsigned short u16;
typedef unsigned char u8;
typedef struct {short x,y,z; signed char i,j,k; u8 material,part,pad;} Vertex;
typedef struct {float x,y,z,r,g,b;} Pixel;
static Pixel pts[32000];
static float depth[1152*800];
static u32 rgba[1152*800],env[256*128];
static unsigned char data[4][750000];
u32 buffer(){return (u32) rgba;}
u32 panorama(){return (u32) env;}
u32 mesh(int slot){return (u32) data[slot];}
static float max(float x,float y){return __builtin_fmaxf(x,y);}
static float min(float x,float y){return __builtin_fminf(x,y);}
static int col(float c){return (int)max(0,min(255,c));}
static int w,h;
static void tri(Pixel a,Pixel b,Pixel c){
 float x1=b.x-a.x,x2=c.x-a.x,y1=b.y-a.y,y2=c.y-a.y;
 float det=x1*y2-x2*y1;
 if(__builtin_fabsf(det)<.013f)return;
 int x0=(int)max(0,min(a.x,min(b.x,c.x))),y0=(int)max(0,min(a.y,min(b.y,c.y)));
 int xr=(int)min(w-1,max(a.x,max(b.x,c.x))),yb=(int)min(h-1,max(a.y,max(b.y,c.y)));
 if(x0>xr||y0>yb)return;
 float inv=1/det,du=y2*inv,dv=-y1*inv;
 float U=du*(x0-a.x+.5f)-x2*(y0-a.y+.5f)*inv,V=dv*(x0-a.x+.5f)+x1*(y0-a.y+.5f)*inv;
 for(int y=y0;y<=yb;y++,U-=x2*inv,V+=x1*inv){
  int start=x0,end=xr;
  if(xr-x0>11){
   float lo=0,hi=xr-x0;
   #define HALF(a,b) if((b)>0)lo=max(lo,(-(a)-.0003f)/(b)); else if((b)<0)hi=min(hi,(-(a)-.0003f)/(b)); else if((a)<-.0003f)continue;
   HALF(U,du);HALF(V,dv);HALF(1-U-V,-du-dv);
   if(lo>hi)continue;
   start=x0+(int)__builtin_ceilf(lo);end=x0+(int)hi;
  }
  float u=U+du*(start-x0),v=V+dv*(start-x0);
  for(int x=start;x<=end;x++,u+=du,v+=dv){
   if(u<-.00035f||v<-.00035f||u+v>1.00035f)continue;
   int at=y*w+x;float t=1-u-v,z=a.z*t+b.z*u+c.z*v;
   if(z<depth[at])continue;
   depth[at]=z;
   rgba[at]=0xff000000|col(a.r*t+b.r*u+c.r*v)|(col(a.g*t+b.g*u+c.g*v)<<8)|(col(a.b*t+b.b*u+c.b*v)<<16);
  }
 }
}
static void spin(float *x,float *y,float cs,float sn){
 float a= *x,b=*y;*x=cs*a-sn*b;*y=a*sn+b*cs;
}
static u32 colors[]={0xffaa0c,0x17191b,0x22262a,0x050609,0x091926,0xaab0ba,0xff2043,0x901123,0xf2f2e9,0xff1233,0xf2af08,0x0a3485,0x687176,0xffac21};
void draw(int id,int W,int H,float focal,float dist,float pitchC,float pitchS,float yawC,float yawS,float cs,float sn,float steeringC,float steeringS,float rollC,float rollS,int paint,float brightness,float sunX,float sunZ,float brake,float bend,float side,float hit){
 w=W;h=H;
 __builtin_memset(rgba,0,w*h*4);__builtin_memset(depth,0,w*h*4);
 u32 *raw=(u32*)data[id];
 int nv=raw[0],n=raw[1];
 if(nv>32000||nv*12+n*2>749990)return;
 Vertex *q=(Vertex*)(raw+2);u16 *ix=(u16*)(q+nv);
 colors[0]=paint;colors[9]=id==1?0xe8e3d9:0xce111c;
 for(int p=0;p<nv;p++,q++){
  float x=q->x*.000125f,y=q->y*.000125f,z=q->z*.000125f;
  float i=q->i/127.f,j=q->j/127.f,k=q->k/127.f;
  int m=q->material;
  if(q->part){
   float xc=(q->part%2?-1:1)*(id?.88f:.936f),yc=id==1?.412f:id==2?.355f:.364f,zc=q->part>2?(id?1.32f:1.34f):(id?-1.33f:-1.36f);
   x-=xc;y-=yc;z-=zc;
   spin(&y,&z,cs,sn);spin(&j,&k,cs,sn);
   if(q->part>2){spin(&x,&z,steeringC,-steeringS);spin(&i,&k,steeringC,-steeringS);}
   x+=xc;y+=yc;z+=zc;
  }else{
   if(hit>0&&x*side>.52f&&y<1.03f){
    float crumple=hit*min(1,(x*side-.52f)*2.2f);
    x-=side*crumple*.146f;y+=crumple*.057f*(z+1);
   }
   y-=.46f;spin(&x,&y,rollC,rollS);y+=.46f;
   y-=z*bend;spin(&i,&j,rollC,rollS);
  }
  float ground=max(.35f,min(1,y*1.55f+.32f));
  spin(&x,&z,yawC,-yawS);spin(&i,&k,yawC,-yawS);
  y-=id==1?.89f:.765f;
  spin(&y,&z,pitchC,-pitchS);spin(&j,&k,pitchC,-pitchS);
  z+=dist;
  float inv=1.f/max(.12f,z);
  Pixel *v=pts+p;v->x=w*.5f+x*focal*inv;v->y=h*.5f-y*focal*inv;v->z=inv;
  float sun=max(0,i*sunX+j*.8f+k*sunZ);
  float dot=max(0,(-i*x-j*y-k*z)/__builtin_sqrtf(x*x+y*y+z*z));
  float rx=i*2*dot+x*inv, ry=j*2*dot+y*inv;
  float rz=k*2*dot+1;
  float gloss=max(0,min(1,rx*sunX+ry*.8f+rz*sunZ));
  gloss*=gloss;gloss*=gloss;gloss*=gloss;gloss*=gloss;gloss*=gloss;
  int u=(int)(128+rx*92+rz*47+sunX*40)&255, b=(int)max(0,min(127,65-ry*95));
  u32 sky=env[256*b+u];
  float f=1-dot;f*=f;f*=f;
  float refl=(m==4?.46f:m==0||m==9?.24f:m==5?.43f:m==2?.16f:.024f);
  refl*=(.68f+f*2.6f)*ground;
  float spec=gloss*refl*750;
  float diffuse=(.53f+max(0,j)*.3f+sun*.48f)*brightness*ground;
  u32 C=colors[m];
  float r=((C>>16)&255)*diffuse+(sky&255)*refl+spec;
  float g=((C>>8)&255)*diffuse+((sky>>8)&255)*refl+spec;
  float blue=(C&255)*diffuse+((sky>>16)&255)*refl+spec;
  if(m==6){r=255;g=34+110*brake;blue=34+85*brake;}
  if(m==7){r+=65+100*brake;g+=brake*9;}
  v->r=r;v->g=g;v->b=blue;
 }
 for(int i=0;i<n;i+=3)tri(pts[ix[i]],pts[ix[i+1]],pts[ix[i+2]]);
}
