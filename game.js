import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/meshopt_decoder.module.js';
const Q=new URLSearchParams(location.search);
const DEMO=Q.get('demo')==='1';const AUTO=Q.get('auto')==='1', STEP=Q.get('step')==='1';
const D=await (await fetch('data.json')).json();
const cv=document.getElementById('c');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:!STEP,preserveDrawingBuffer:STEP});
R.setPixelRatio(STEP?1:Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.0;
R.outputColorSpace=THREE.SRGBColorSpace;
const S=new THREE.Scene();
const FOG=0xe3c3a6;S.background=new THREE.Color(0xe3c3a6);S.fog=new THREE.Fog(FOG,140,1400);
const cam=new THREE.PerspectiveCamera(56,1,0.5,1500);
// sky gradient dome
const skyCv=document.createElement('canvas');skyCv.width=4;skyCv.height=256;
const skyTex=new THREE.CanvasTexture(skyCv);skyTex.colorSpace=THREE.SRGBColorSpace;
{const m=new THREE.Mesh(new THREE.SphereGeometry(1200,16,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));S.add(m);S.userData.sky=m;}
function paintSky(c){const g=skyCv.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);
 gr.addColorStop(0,c[0]);gr.addColorStop(.45,c[1]);gr.addColorStop(.72,c[2]);gr.addColorStop(1,c[3]);g.fillStyle=gr;g.fillRect(0,0,4,256);skyTex.needsUpdate=true;}
paintSky(['#2d4f86','#8fa3c4','#f3b98a','#f7d6a0']);
let LAMPHM=null,HEADL=null,LAMPPOS=[];
const LAMPL=[];for(let i=0;i<5;i++){const l=new THREE.PointLight(0xffcf8a,0,30,2);l.position.set(0,-50,0);S.add(l);LAMPL.push(l);}
const hemi=new THREE.HemisphereLight(0xcfdcf5,0x7d7468,1.25);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffd2a0,2.4);sun.castShadow=true;
sun.shadow.mapSize.set(STEP?2048:2048,STEP?2048:2048);const sc=sun.shadow.camera;sc.left=-90;sc.right=90;sc.top=90;sc.bottom=-90;sc.near=1;sc.far=500;sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.6;
S.add(sun,sun.target);
// ground
const ground=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.MeshStandardMaterial({color:0x6e6a62,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-0.05;ground.receiveShadow=true;S.add(ground);
// textures
function tex(fn,w,h,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const mkFacade=(base,win,shut,cols,rows)=>tex((g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<2500;i++){g.fillStyle=`rgba(${100+rnd()*60|0},${90+rnd()*50|0},70,${rnd()*.06})`;g.fillRect(rnd()*w,rnd()*h,rnd()*30,rnd()*30);}
 const cw=w/cols,rh=h/rows;
 for(let r=0;r<rows;r++){g.fillStyle='rgba(70,55,40,.35)';g.fillRect(0,r*rh,w,5);
  for(let c=0;c<cols;c++){const x=c*cw+cw*.22,y=r*rh+rh*.2,ww=cw*.56,hh=rh*.62;
   g.fillStyle='#463a30';g.fillRect(x-4,y-4,ww+8,hh+8);
   const gr=g.createLinearGradient(0,y,0,y+hh);gr.addColorStop(0,win[0]);gr.addColorStop(1,win[1]);g.fillStyle=gr;g.fillRect(x,y,ww,hh);
   g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,ww*.35,hh);
   g.fillStyle='#8c7a63';g.fillRect(x-6,y+hh+4,ww+12,7);
   if(rnd()<shut){g.fillStyle='#7d6a52';g.fillRect(x,y,ww,hh*.5);for(let k=0;k<5;k++){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y+k*hh*.1,ww,2);}}
  }}},512,512);
const glow=tex((g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const cols=4,rows=4,cw=w/cols,rh=h/rows;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(rnd()<.28){g.fillStyle=rnd()<.7?'#ffcf7a':'#fff0cc';g.fillRect(c*cw+cw*.22,r*rh+rh*.2,cw*.56,rh*.62);}},512,512);
const asphalt=tex((g,w,h)=>{g.fillStyle='#3b3b3f';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=40+rnd()*40|0;g.fillStyle=`rgba(${v},${v},${v+3},.5)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2);}},256,256);
// geometry builders
const B=(arr)=>{const g=new THREE.BufferGeometry();return g;};
const LMK={10873198:['museum','المتحف المصري',20],28845672:['plain','جامعة الدول العربية',30],30925785:['tower','نايل ريتز كارلتون',58],36052852:['tower','مبنى ماسبيرو',95],769798822:['mosque','مسجد عمر مكرم',16],768636275:['deco','عمارة جروبي',26],768018735:['tower','إنتركونتيننتال سميراميس',80],107511575:['deco','عمارة يعقوبيان',34],97232304:['plain','البورصة المصرية',30],112413828:['plain','قصر الأمير سعيد حليم',16]};
function bldGeom(grp){const pos=[],uv=[],col=[],nor=[],idx=[];let vi=0;
 for(let bi=0;bi<D.blds.length;bi++){const b=D.blds[bi];const lm=LMK[b.id];if(typeof grp==='number'?(lm||bi%4!==grp):(!lm||lm[0]!==grp))continue;let p=b.p.slice();
  let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];}
  if(a>0)p.reverse();
  const h=lm?lm[2]:b.h,tint=.82+rnd()*.3,warm=rnd();const cr=tint*(1+warm*.06),cg=tint*(1-warm*.02),cb=tint*(1-warm*.1);
  for(let i=0;i<p.length;i++){const A=p[i],Bp=p[(i+1)%p.length];const dx=Bp[0]-A[0],dz=Bp[1]-A[1];const L=Math.hypot(dx,dz);if(L<.1)continue;
   const nx=dz/L,nz=-dx/L;const u1=L/12,v1=h/13.2;
   pos.push(A[0],0,A[1],Bp[0],0,Bp[1],Bp[0],h,Bp[1],A[0],h,A[1]);
   uv.push(0,0,u1,0,u1,v1,0,v1);for(let k=0;k<4;k++){nor.push(nx,0,nz);col.push(cr,cg,cb);}
   idx.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;}
  const tri=THREE.ShapeUtils.triangulateShape(p.map(q=>new THREE.Vector2(q[0],q[1])),[]);
  const base=vi;for(const q of p){pos.push(q[0],h,q[1]);uv.push(.01,.01);nor.push(0,1,0);col.push(.55,.52,.48);vi++;}
  for(const t of tri)idx.push(base+t[0],base+t[2],base+t[1]);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);return g;}
const FV=[['#d9c9ad',['#44566b','#1d2733'],.35],['#c9a98a',['#3b4a5a','#17202a'],.6],['#b8b3a6',['#4f6577','#202c38'],.15],['#e0d2b8',['#2e3b4a','#11171e'],.5]].map(v=>mkFacade(v[0],v[1],v[2],4,4));
const LS={museum:['#c98f80',['#3a2a24','#1a1210'],.0],plain:['#cfc3a8',['#4a5f72','#1f2a36'],.2],tower:['#9aa7b3',['#35506b','#16222f'],.0],mosque:['#ece4cf',['#5b6b78','#2a343c'],.0],deco:['#c3a47f',['#3b4a5a','#17202a'],.45]};
const BMATS=[];
for(const k in LS){const v=LS[k];const mat=new THREE.MeshStandardMaterial({map:mkFacade(v[0],v[1],v[2],4,4),emissive:0xffffff,emissiveMap:glow,emissiveIntensity:.25,vertexColors:true,roughness:.85,side:THREE.DoubleSide});mat.userData.e0=.25;BMATS.push(mat);const bm=new THREE.Mesh(bldGeom(k),mat);bm.castShadow=true;bm.receiveShadow=true;S.add(bm);}
for(let g=0;g<4;g++){const fm=new THREE.MeshStandardMaterial({map:FV[g],emissiveMap:glow,emissive:0xffffff,emissiveIntensity:.35,vertexColors:true,roughness:.9,side:THREE.DoubleSide});fm.userData.e0=.35;BMATS.push(fm);const bm=new THREE.Mesh(bldGeom(g),fm);bm.castShadow=true;bm.receiveShadow=true;S.add(bm);}
// roads
function strip(list,y,color,mapT,wExtra){const pos=[],uv=[],idx=[];let vi=0;
 for(const r of list){const w=r.w+wExtra,hw=w/2;let acc=0;
  for(let i=0;i<r.p.length-1;i++){const A=r.p[i],Bp=r.p[i+1];const dx=Bp[0]-A[0],dz=Bp[1]-A[1];const L=Math.hypot(dx,dz);if(L<.05)continue;const nx=-dz/L*hw,nz=dx/L*hw;
   pos.push(A[0]+nx,y,A[1]+nz,A[0]-nx,y,A[1]-nz,Bp[0]-nx,y,Bp[1]-nz,Bp[0]+nx,y,Bp[1]+nz);
   uv.push(0,acc/8,1,acc/8,1,(acc+L)/8,0,(acc+L)/8);acc+=L;idx.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;}
  for(const A of r.p){const n=10;const c=vi;pos.push(A[0],y,A[1]);uv.push(.5,.5);vi++;for(let k=0;k<n;k++){const a=k/n*Math.PI*2;pos.push(A[0]+Math.cos(a)*hw,y,A[1]+Math.sin(a)*hw);uv.push(.5+Math.cos(a)*.5,.5+Math.sin(a)*.5);vi++;}
   for(let k=0;k<n;k++)idx.push(c,c+1+k,c+1+(k+1)%n);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,map:mapT,roughness:.92,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.receiveShadow=true;S.add(m);return m;}
const dr=D.roads.filter(r=>r.d).sort((a,b)=>a.w-b.w);
strip(D.roads,0.0,0xc9c2b4,null,3.6);
for(const lo of [[0,6],[6,8],[8,10],[10,13],[13,20]]){const l=dr.filter(r=>r.w>lo[0]&&r.w<=lo[1]);if(l.length){const m=strip(l,0.02+lo[1]*0.0015,0xffffff,asphalt,0);}}
// lane marks
{const pos=[],idx=[];let vi=0;for(const r of dr){if(r.w<9)continue;for(let i=0;i<r.p.length-1;i++){const A=r.p[i],Bp=r.p[i+1];const dx=Bp[0]-A[0],dz=Bp[1]-A[1];const L=Math.hypot(dx,dz);const ux=dx/L,uz=dz/L,nx=-uz*.12,nz=ux*.12;
 for(let s=2;s+3<L-2;s+=7){const a=[A[0]+ux*s,A[1]+uz*s],b=[A[0]+ux*(s+3.5),A[1]+uz*(s+3.5)];const y=0.12;
  pos.push(a[0]+nx,y,a[1]+nz,a[0]-nx,y,a[1]-nz,b[0]-nx,y,b[1]-nz,b[0]+nx,y,b[1]+nz);idx.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 S.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xe8e4d4,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})));}
// street lamps
{const pts=[];for(const r of dr){if(r.w<9)continue;let acc=0;for(let i=0;i<r.p.length-1;i++){const A=r.p[i],Bp=r.p[i+1];const dx=Bp[0]-A[0],dz=Bp[1]-A[1];const L=Math.hypot(dx,dz);const ux=dx/L,uz=dz/L;
 for(let s=(35-acc%35);s<L;s+=35){const off=r.w/2+1.6;pts.push([A[0]+ux*s-uz*off,A[1]+uz*s+ux*off,Math.atan2(uz,ux)]);}acc+=L;}}
 const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.16,8,6),new THREE.MeshStandardMaterial({color:0x2e3238,metalness:.6,roughness:.5}),pts.length);
 const head=new THREE.InstancedMesh(new THREE.SphereGeometry(.45,8,6),new THREE.MeshStandardMaterial({color:0xffe2a0,emissive:0xffc860,emissiveIntensity:1.5}),pts.length);LAMPHM=head.material;
 const m=new THREE.Matrix4();pts.forEach((p,i)=>{m.makeTranslation(p[0],4,p[1]);pole.setMatrixAt(i,m);m.makeTranslation(p[0],8.1,p[1]);head.setMatrixAt(i,m);});pole.castShadow=true;S.add(pole,head);LAMPPOS=pts;}
// road graph
const key=p=>p[0].toFixed(1)+','+p[1].toFixed(1);const nodes=new Map();const NL=[];
function nd(p){const k=key(p);let n=nodes.get(k);if(!n){n={x:p[0],z:p[1],e:[],id:NL.length};nodes.set(k,n);NL.push(n);}return n;}
for(const r of D.roads){if(!r.d||r.t.startsWith('motorway'))continue;for(let i=0;i<r.p.length-1;i++){const a=nd(r.p[i]),b=nd(r.p[i+1]);if(a===b)continue;const L=Math.hypot(a.x-b.x,a.z-b.z);a.e.push([b,L]);b.e.push([a,L]);}}
// largest component
const comp=new Array(NL.length).fill(-1);let best=-1,bs=0;NL.forEach((n,i)=>{if(comp[i]>=0)return;const st=[n];comp[i]=i;let c=0;while(st.length){const u=st.pop();c++;for(const [v] of u.e)if(comp[v.id]<0){comp[v.id]=i;st.push(v);}}if(c>bs){bs=c;best=i;}});
const MAIN=NL.filter((n,i)=>comp[i]===best);
function nearest(x,z){let b=null,bd=1e9;for(const n of MAIN){const d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;b=n;}}return b;}
function path(a,b){const g=new Map([[a,0]]),f=new Map([[a,Math.hypot(a.x-b.x,a.z-b.z)]]),prev=new Map(),open=new Set([a]),done=new Set();
 while(open.size){let u=null,uf=1e9;for(const n of open){const v=f.get(n);if(v<uf){uf=v;u=n;}}if(u===b)break;open.delete(u);done.add(u);
  for(const [v,L] of u.e){if(done.has(v))continue;const t=g.get(u)+L;if(!g.has(v)||t<g.get(v)){g.set(v,t);prev.set(v,u);f.set(v,t+Math.hypot(v.x-b.x,v.z-b.z));open.add(v);}}}
 const p=[];let c=b;while(c){p.push(c);c=prev.get(c);}return p.reverse();}
// collision segments grid
const segs=[];const grid=new Map();const CS=40;
for(const b of D.blds){const p=b.p;for(let i=0;i<p.length;i++){const A=p[i],Bp=p[(i+1)%p.length];segs.push([A[0],A[1],Bp[0],Bp[1]]);}}
segs.forEach((s,i)=>{const x0=Math.floor(Math.min(s[0],s[2])/CS)-1,x1=Math.floor(Math.max(s[0],s[2])/CS)+1,z0=Math.floor(Math.min(s[1],s[3])/CS)-1,z1=Math.floor(Math.max(s[1],s[3])/CS)+1;
 for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i);}});
// car
const car=new THREE.Group();
{const body=new THREE.MeshPhysicalMaterial({color:0xf2f2ee,roughness:.28,metalness:.35,clearcoat:1,clearcoatRoughness:.08});
 const dark=new THREE.MeshPhysicalMaterial({color:0x111214,roughness:.35,metalness:.4,clearcoat:.8});
 const glass=new THREE.MeshPhysicalMaterial({color:0x1b2a36,roughness:.05,metalness:.2,clearcoat:1,transmission:0,opacity:.92,transparent:true});
 const ext=(pts,w,mat,bev)=>{const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:w-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:4,curveSegments:8});g.translate(0,0,-(w-bev*2)/2);g.rotateY(-Math.PI/2);const m=new THREE.Mesh(g,mat);m.castShadow=true;return m;};
 // side profile in (z forward, y up)
 const low=[[-2.15,.38],[-2.2,.75],[-2.1,.95],[-1.2,1.0],[1.3,1.0],[2.05,.92],[2.2,.72],[2.15,.4],[1.9,.3],[-1.9,.3]];
 const lowM=ext(low,1.78,body,.08);car.add(lowM);const skirt=ext([[-2.1,.3],[-2.15,.52],[2.1,.52],[2.05,.3]],1.84,dark,.03);car.add(skirt);
 const up=[[-1.95,.98],[-1.55,1.42],[-.9,1.56],[.7,1.56],[1.15,1.42],[1.45,1.0]];
 const upM=ext([[-2.15,.78],[-2.1,.95],[-1.2,1.0],[1.3,1.0],[2.05,.92],[2.15,.8],[2.0,.72],[-2.0,.72]],1.8,body,.06);car.add(upM);
 const cab=ext([[-1.7,1.0],[-1.35,1.5],[-.8,1.62],[.65,1.62],[1.05,1.5],[1.4,1.0]],1.62,glass,.05);car.add(cab);
 const roof=ext([[-1.3,1.5],[-.8,1.66],[.65,1.66],[1.0,1.5]],1.5,body,.04);car.add(roof);
 // white upper half of doors
 const door=ext([[-1.9,.6],[-1.85,.78],[1.9,.78],[1.95,.6]],1.84,body,.03);door.position.y=.1;car.add(door);
 const wm=new THREE.MeshStandardMaterial({color:0x151515,roughness:.9}),rim=new THREE.MeshStandardMaterial({color:0xb9bcc0,metalness:.9,roughness:.25});
 const wheels=[];for(const [x,z] of [[.9,1.35],[-.9,1.35],[.9,-1.35],[-.9,-1.35]]){const w=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.24,20),wm);t.rotation.z=Math.PI/2;t.castShadow=true;const r=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.26,12),rim);r.rotation.z=Math.PI/2;w.add(t,r);w.position.set(x,.34,z);car.add(w);wheels.push(w);}
 car.userData.wheels=wheels;
 const hl=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff0c0,emissiveIntensity:1.6});const tl=new THREE.MeshStandardMaterial({color:0x880000,emissive:0xff1010,emissiveIntensity:1.0});
 for(const x of [-.62,.62]){const a=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.08),hl);a.position.set(x,.72,2.22);car.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(.34,.14,.08),tl);b.position.set(x,.74,-2.22);car.add(b);}
 const plate=new THREE.Mesh(new THREE.BoxGeometry(.5,.14,.04),new THREE.MeshStandardMaterial({color:0x2a5ea8}));plate.position.set(0,.5,-2.24);car.add(plate);
 const sign=new THREE.Mesh(new THREE.BoxGeometry(.5,.18,.22),new THREE.MeshStandardMaterial({color:0xffcc00,emissive:0xffaa00,emissiveIntensity:.8}));sign.position.set(0,1.78,.1);car.add(sign);
 car.children.forEach(c=>c.traverse(o=>{if(o.isMesh)o.castShadow=true;}));
 const sp=new THREE.SpotLight(0xfff0cc,60,60,.6,.5,1.5);sp.position.set(0,.8,2);sp.target.position.set(0,0,12);car.add(sp,sp.target);HEADL=sp;}

// ===== real car models (CC0, tevy.dev) =====
const ktx=new KTX2Loader().setTranscoderPath('./addons/basis/').detectSupport(R);
const gl=new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
function prepModel(gltf,targetLen){const m=gltf.scene;const p=new THREE.Group();p.add(m);
 p.updateMatrixWorld(true);let box=new THREE.Box3().setFromObject(p);let sz=box.getSize(new THREE.Vector3());
 if(sz.x>sz.z){p.rotation.y=Math.PI/2;}p.updateMatrixWorld(true);box.setFromObject(p);const c=box.getCenter(new THREE.Vector3());
 let fz=null;p.traverse(o=>{if(o.isMesh&&o.material&&/light_front|headlamp_lens|lens$/.test(o.material.name||'')&&fz===null){const b=new THREE.Box3().setFromObject(o);fz=b.getCenter(new THREE.Vector3()).z;}});
 if(fz!==null&&fz<c.z){p.rotation.y+=Math.PI;}
 p.updateMatrixWorld(true);box.setFromObject(p);sz=box.getSize(new THREE.Vector3());p.scale.setScalar(targetLen/sz.z);p.updateMatrixWorld(true);
 box.setFromObject(p);const c2=box.getCenter(new THREE.Vector3());p.position.set(-c2.x,-box.min.y,-c2.z);
 p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});
 const g=new THREE.Group();g.add(p);return g;}
function paintClone(g,color){const c=g.clone(true);c.traverse(o=>{if(o.isMesh&&o.material){const mt=o.material;if(/^paint/.test(mt.name||'')){o.material=mt.clone();o.material.color.set(color);}}});return c;}
let MODEL={taxi:null,sedan:null,van:null,mini:null,light:null,scoot:null};
try{const [tx,sd]=await Promise.all([gl.loadAsync('models/yellow-taxi.glb'),gl.loadAsync('models/family-sedan.glb')]);
 MODEL.taxi=prepModel(tx,4.7);MODEL.sedan=prepModel(sd,4.6);
 try{const [dv,mn,tl,sc]=await Promise.all(['delivery-van','family-minivan','traffic-light','motor-scooter'].map(n=>gl.loadAsync('models/'+n+'.glb')));MODEL.van=prepModel(dv,5.4);MODEL.mini=prepModel(mn,4.9);MODEL.light=tl;MODEL.scoot=prepModel(sc,1.9);}catch(e){console.log('MODEL2 FAIL',e.message);}
 // player: white Cairo-style taxi
 for(const ch of [...car.children])if(ch.type==='Mesh'||ch.type==='Group')car.remove(ch);
 const me=paintClone(MODEL.taxi,0xf3f3ef);car.add(me);car.userData.model=me;
 window.__modelOK=true;}catch(e){console.log('MODEL FAIL',e&&e.message||e);}
S.add(car);
// markers
const mk=(c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(3,3,70,20,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.position.y=35;S.add(m);m.visible=false;return m;};
const mPick=mk(0x3cff7a),mDrop=mk(0xff4d3c);
// state
const st={x:0,z:0,h:0,v:0,steer:0,money:0,phase:'pick',tgt:null,name:'',fare:0,t:0,msgT:0,paxIn:false};
const LM=[['ميدان التحرير',30.0444,31.2357],['المتحف المصري',30.0478,31.2336],['ميدان طلعت حرب',30.0483,31.2395],['شارع محمد محمود',30.0436,31.2386],['المجمع',30.0436,31.2355],['كورنيش النيل',30.0465,31.2310],['ميدان عبد المنعم رياض',30.0510,31.2330],['شارع قصر العيني',30.0405,31.2350]];
const kx=111320*Math.cos(30.0465*Math.PI/180),ky=110574;
const LMp=LM.map(l=>({n:l[0],x:(l[2]-31.2365)*kx,z:-(l[1]-30.0465)*ky}));
const $=id=>document.getElementById(id);
function say(t){$('msg').textContent=t;$('msg').style.opacity=1;st.msgT=4;}
let lastDrop=nearest(0,0);
{st.x=lastDrop.x;st.z=lastDrop.z;const nx=lastDrop.e[0][0];st.h=Math.atan2(nx.x-lastDrop.x,nx.z-lastDrop.z);}
let rideN=0;
function newPickup(){let n,tries=0;do{n=MAIN[Math.floor(rnd()*MAIN.length)];tries++;}while(tries<400&&(DEMO&&(()=>{const p=path(nearest(st.x,st.z),n);let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i].x-p[i-1].x,p[i].z-p[i-1].z);return L>230||L<100;})()||(Math.hypot(n.x-st.x,n.z-st.z)<(DEMO?70:120)||Math.hypot(n.x-st.x,n.z-st.z)>(DEMO?150:420))));
 st.tgt=n;st.phase='pick';mPick.visible=true;mDrop.visible=false;mPick.position.x=n.x;mPick.position.z=n.z;$('dest').textContent='🧍 راكب مستنيك (العلامة الخضرا)';say('في زبون مستنيك، روح له!');}
const c0=c=>c.n;
let haggle=null;
function showHaggle(c,L){const base=Math.round((12+L/1000*8)/5)*5;const opts=[['رخيص',Math.max(5,Math.round(base*.7/5)*5)],['عادي',base],['غالي',Math.round(base*1.4/5)*5]];
 const el=document.getElementById('hg');el.innerHTML='<div style="margin-bottom:6px">الراكب: «'+c.l.n+' بكام يا اسطى؟»</div>'+opts.map((o,i)=>'<button data-i="'+i+'" style="font:inherit;margin:3px;padding:8px 14px;border-radius:10px;border:0;background:#f3c64a;color:#222">'+(i+1)+'. '+o[0]+' '+o[1]+' جنيه</button>').join('');
 el.style.display='block';haggle={c,opts,base};
 el.onclick=e=>{const i=e.target.dataset&&e.target.dataset.i;if(i!==undefined)pickH(+i);};}
function pickH(i){if(!haggle)return;const o=haggle.opts[i];const accept=o[1]<=haggle.base*1.05?1:(Math.random()<.45?1:0);
 const el=document.getElementById('hg');el.style.display='none';const h=haggle;haggle=null;
 if(accept){st.fare=o[1];say(o[1]===h.opts[2][1]?'ماشي يا باشا، بس غالي شوية!':'اتفقنا، يلا بينا!');}else{st.fare=h.opts[0][1];say('لا غالي، خليها '+st.fare+' جنيه!');}
 $('dest').textContent='📍 '+h.c.l.n+'  |  الأجرة '+st.fare+' جنيه';}
addEventListener('keydown',e=>{if(haggle&&['Digit1','Digit2','Digit3'].includes(e.code))pickH(+e.code.slice(-1)-1);});
function startRide(){const cands=LMp.map(l=>({l,n:nearest(l.x,l.z)})).filter(c=>{const d=Math.hypot(c.n.x-st.x,c.n.z-st.z);if(d<150)return false;if(!DEMO)return true;const p=path(nearest(st.x,st.z),c0(c));let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i].x-p[i-1].x,p[i].z-p[i-1].z);return L<420;});
 const c=cands[Math.floor(rnd()*cands.length)]||{l:LMp[0],n:nearest(LMp[0].x,LMp[0].z)};
 st.tgt=c.n;st.name=c.l.n;const p=path(nearest(st.x,st.z),c.n);let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i].x-p[i-1].x,p[i].z-p[i-1].z);st.fare=Math.round((12+L/1000*8)/5)*5;
 st.phase='drop';st.paxIn=true;mPick.visible=false;mDrop.visible=true;mDrop.position.x=c.n.x;mDrop.position.z=c.n.z;
 $('dest').textContent='📍 '+c.l.n+'  |  الأجرة '+st.fare+' جنيه';say('وديني '+c.l.n+' يا اسطى، وبالراحة شوية!');if(!AUTO)showHaggle(c,L);}
newPickup();
// input
const K={};addEventListener('keydown',e=>K[e.code]=1);addEventListener('keyup',e=>K[e.code]=0);
if('ontouchstart' in window){$('ctl').style.display='block';const bind=(id,c)=>{const e=$(id);e.addEventListener('touchstart',ev=>{K[c]=1;ev.preventDefault();});e.addEventListener('touchend',()=>K[c]=0);};bind('bl','ArrowLeft');bind('br','ArrowRight');bind('bg','ArrowUp');bind('bb','ArrowDown');}
// autopilot
let apPath=[],apI=0,apFor=null;
function autopilot(){let throttle=0,steer=0,brake=0;
 if(apFor!==st.tgt){apPath=path(nearest(st.x,st.z),st.tgt);apI=0;apFor=st.tgt;}
 const dEnd=Math.hypot(st.tgt.x-st.x,st.tgt.z-st.z);
 {let bd=1e9,bi=apI;for(let i=apI;i<Math.min(apPath.length,apI+8);i++){const d=Math.hypot(apPath[i].x-st.x,apPath[i].z-st.z);if(d<bd){bd=d;bi=i;}}apI=bi;}
 let look=Math.min(apI+1,apPath.length-1);while(look<apPath.length-1&&Math.hypot(apPath[look].x-st.x,apPath[look].z-st.z)<13)look++;
 const t=apPath[look];const want=Math.atan2(t.x-st.x,t.z-st.z);let da=want-st.h;da=Math.atan2(Math.sin(da),Math.cos(da));
 steer=Math.max(-1,Math.min(1,da*1.6));window.__ap={want,da,look,t:[t.x,t.z],apI};
 let tv=Math.abs(da)>.6?5:Math.abs(da)>.3?9:14;if(dEnd<30)tv=Math.min(tv,Math.max(2.5,dEnd*.28));
 if(st.v<tv)throttle=1;else brake=Math.min(1,(st.v-tv)/4);
 return {throttle,steer,brake};}
// physics
const hit=[];
function collide(){const gx=Math.floor(st.x/CS),gz=Math.floor(st.z/CS);const seen=new Set();let any=false;
 for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){const l=grid.get((gx+ox)+','+(gz+oz));if(!l)continue;for(const i of l){if(seen.has(i))continue;seen.add(i);const s=segs[i];
  for(const off of [[0,0],[Math.sin(st.h)*1.5,Math.cos(st.h)*1.5],[-Math.sin(st.h)*1.5,-Math.cos(st.h)*1.5]]){const px=st.x+off[0],pz=st.z+off[1];
  const dx=s[2]-s[0],dz=s[3]-s[1];const L2=dx*dx+dz*dz;let t=L2?((px-s[0])*dx+(pz-s[1])*dz)/L2:0;t=Math.max(0,Math.min(1,t));const cx=s[0]+dx*t,cz=s[1]+dz*t;
  const d=Math.hypot(px-cx,pz-cz);if(d<1.15&&d>1e-4){const push=(1.15-d);st.x+=(px-cx)/d*push;st.z+=(pz-cz)/d*push;any=true;}}}}
 if(any){st.v*=.9;}}
// ===== time of day + weather =====
const HOUR0=16.6,HPS=50;
const TODK=[
[0.0,['#0a1024','#141a33','#33253a','#4a3020'],'#1b1a26',60,820,'#5a6ea8',.18,'#39456a','#1a1a22',.80,.95,6,1],
[4.6,['#0b1228','#151b36','#33253a','#4a3020'],'#1d1d29',70,860,'#5a6ea8',.16,'#39456a','#1a1a22',.78,.92,5.5,.95],
[6.2,['#2b3f6e','#7d6a88','#e8956a','#f2b98a'],'#d9b49a',95,1050,'#ffb07a',.85,'#8a9ac0','#6a5a4a',.85,.95,3,.45],
[7.8,['#3f6fb0','#8fb2d8','#dfe3e0','#e8e2d0'],'#cfd8dd',170,1400,'#fff0d8',2.5,'#cfe0f5','#8a8172',1.35,1.0,.7,0],
[12.0,['#2f6fc0','#7fb0e0','#d8e6ee','#e6e6dc'],'#d5dde2',190,1500,'#ffffff',3.0,'#dbe8f8','#8e8478',1.5,1.05,.2,0],
[16.5,['#2d4f86','#8fa3c4','#f3b98a','#f7d6a0'],'#e3c3a6',140,1400,'#ffd2a0',2.4,'#cfdcf5','#7d7468',1.25,1.0,1,0],
[18.6,['#24365e','#a06a7a','#ff9a4a','#ffc070'],'#e0a878',110,1100,'#ff8a3a',1.55,'#a08aa0','#6a5040',1.0,1.0,2.4,.3],
[19.9,['#131b36','#2a2a4e','#8a4a5a','#a8603a'],'#4a3a48',80,860,'#6a5a8a',.32,'#454e6e','#1e1e28',.68,.93,4.5,.85],
[21.0,['#0a1024','#141a33','#33253a','#4a3020'],'#1b1a26',60,820,'#5a6ea8',.18,'#39456a','#1a1a22',.80,.95,6,1],
[24.0,['#0a1024','#141a33','#33253a','#4a3020'],'#1b1a26',60,820,'#5a6ea8',.18,'#39456a','#1a1a22',.80,.95,6,1]];
const TODC=TODK.map(k=>({h:k[0],sky:k[1].map(s=>new THREE.Color(s)),fog:new THREE.Color(k[2]),fn:k[3],ff:k[4],sun:new THREE.Color(k[5]),si:k[6],hs:new THREE.Color(k[7]),hg:new THREE.Color(k[8]),hi:k[9],ex:k[10],win:k[11],lamp:k[12]}));
const _fog=new THREE.Color(),_sunC=new THREE.Color(),_hs=new THREE.Color(),_hg=new THREE.Color(),_wxFog=new THREE.Color();
const _sky=[new THREE.Color(),new THREE.Color(),new THREE.Color(),new THREE.Color()];
let tod=HOUR0,wx='clear',wxT=0,wxNext=95+rnd()*130,wxB=0,skyH=-1,clk='';
function sampleTOD(h){let i=0;while(i<TODC.length-2&&h>=TODC[i+1].h)i++;const a=TODC[i],b=TODC[i+1];const t=Math.min(1,Math.max(0,(h-a.h)/((b.h-a.h)||1)));
 _fog.copy(a.fog).lerp(b.fog,t);_sunC.copy(a.sun).lerp(b.sun,t);_hs.copy(a.hs).lerp(b.hs,t);_hg.copy(a.hg).lerp(b.hg,t);
 for(let k=0;k<4;k++)_sky[k].copy(a.sky[k]).lerp(b.sky[k],t);
 return {fn:a.fn+(b.fn-a.fn)*t,ff:a.ff+(b.ff-a.ff)*t,si:a.si+(b.si-a.si)*t,hi:a.hi+(b.hi-a.hi)*t,ex:a.ex+(b.ex-a.ex)*t,win:a.win+(b.win-a.win)*t,lamp:a.lamp+(b.lamp-a.lamp)*t};}
const rainN=700;
const rainMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.018,.55,.018),new THREE.MeshBasicMaterial({color:0xc8d8e8,transparent:true,opacity:.42}),rainN);
rainMesh.frustumCulled=false;rainMesh.visible=false;S.add(rainMesh);
const RD=[];for(let i=0;i<rainN;i++)RD.push({x:(rnd()-.5)*52,y:rnd()*24,z:(rnd()-.5)*52});
const _rm=new THREE.Matrix4();
function updSky(dt){
 tod=(tod+dt/HPS)%24;
 const p=sampleTOD(tod);
 wxT+=dt;
 if(wxT>wxNext){wxT=0;wxNext=110+rnd()*170;const r=rnd();wx=r<.58?'clear':(r<.82?'dust':'rain');}
 wxB+=((wx==='clear'?0:1)-wxB)*Math.min(1,dt*.16);
 let si=p.si,hi=p.hi,ex=p.ex,fn=p.fn,ff=p.ff;
 if(wxB>.002){
  if(wx==='dust'){_wxFog.set(0xc09a6a);_fog.lerp(_wxFog,.85*wxB);fn=fn+(42-fn)*wxB;ff=ff+(380-ff)*wxB;si*=1-.42*wxB;hi*=1-.18*wxB;ex*=1-.02*wxB;}
  else{_wxFog.set(0x8a929c);_fog.lerp(_wxFog,.8*wxB);fn=fn+(55-fn)*wxB;ff=ff+(470-ff)*wxB;si*=1-.5*wxB;hi*=1-.15*wxB;ex*=1-.04*wxB;}
 }
 S.fog.color.copy(_fog);S.fog.near=fn;S.fog.far=ff;S.background.copy(_fog);
 sun.color.copy(_sunC);sun.intensity=si;hemi.color.copy(_hs);hemi.groundColor.copy(_hg);hemi.intensity=hi;R.toneMappingExposure=ex;
 const hb=Math.floor(tod*20)+Math.round(wxB*12)*1000+(wx==='rain'?50000:0);
 if(hb!==skyH){skyH=hb;const dk=wx==='dust'?wxB:0,rk=wx==='rain'?wxB:0;
  const cc=_sky.map(c=>{const x=c.clone();if(dk){x.r*=1+.32*dk;x.g*=1+.03*dk;x.b*=1-.32*dk;}if(rk){x.r*=1-.25*rk;x.g*=1-.2*rk;x.b*=1-.08*rk;}return '#'+x.getHexString();});
  paintSky(cc);}
 for(const m of BMATS)m.emissiveIntensity=m.userData.e0*p.win;
 if(LAMPHM)LAMPHM.emissiveIntensity=.25+1.7*p.lamp;
 if(HEADL)HEADL.intensity=10+55*p.lamp;
 const lon=p.lamp>.06;
 if(lon){const best=[];
  for(let i=0;i<LAMPPOS.length;i++){const q=LAMPPOS[i];const d=(q[0]-st.x)*(q[0]-st.x)+(q[1]-st.z)*(q[1]-st.z);
   if(best.length<5){best.push([d,i]);best.sort((a,b)=>a[0]-b[0]);}else if(d<best[4][0]){best[4]=[d,i];best.sort((a,b)=>a[0]-b[0]);}}
  for(let k=0;k<5;k++){const l=LAMPL[k];if(best[k]){const q=LAMPPOS[best[k][1]];l.position.set(q[0],8.0,q[1]);l.intensity=90*p.lamp;}else l.intensity=0;}}
 else for(const l of LAMPL)l.intensity=0;
 const sa=(tod-6)/12*Math.PI,el=Math.max(.16,Math.sin(sa));
 sun.position.set(st.x+Math.cos(sa)*130,el*170,st.z-90);sun.target.position.set(st.x,0,st.z);
 S.userData.sky.position.set(st.x,0,st.z);
 const rv=wx==='rain'&&wxB>.2;rainMesh.visible=rv;
 if(rv){rainMesh.material.opacity=.42*wxB;
  for(let i=0;i<rainN;i++){const d=RD[i];d.y-=26*dt;if(d.y<0){d.y+=24;d.x=(rnd()-.5)*52;d.z=(rnd()-.5)*52;}
   _rm.makeTranslation(st.x+d.x,d.y,st.z+d.z);rainMesh.setMatrixAt(i,_rm);}
  rainMesh.instanceMatrix.needsUpdate=true;}
 const hh=Math.floor(tod),mm=Math.floor((tod-hh)*60);
 const cs=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
 if(cs!==clk){clk=cs;const e=document.getElementById('tod');if(e)e.textContent=(wx==='rain'?'🌧️ ':wx==='dust'?'🌪️ ':(hh>=19||hh<6?'🌙 ':'☀️ '))+cs;}
}
window.__sky=(h)=>{if(h!==undefined){tod=h;skyH=-1;}return {tod:tod,wx:wx,wxB:wxB,fog:'#'+S.fog.color.getHexString(),sun:sun.intensity,exposure:R.toneMappingExposure};};
window.__wx=(w)=>{wx=w;wxT=0;wxB=w==='clear'?0:1;return wx;};
function update(dt){
 if(st.fuel<=0&&!AUTO&&false){}let inp;if(AUTO)inp=autopilot();else{inp={throttle:(K.ArrowUp||K.KeyW)?1:0,brake:(K.ArrowDown||K.KeyS||K.Space)?1:0,steer:((K.ArrowLeft||K.KeyA)?1:0)-((K.ArrowRight||K.KeyD)?1:0)};inp.steer=-inp.steer;}
 if(st.fuel<=0||shopOpen){inp.throttle=0;}
 // steer: positive = turn towards +h (toward +x from +z) ; keyboard left => decrease h
 const sTarget=(AUTO?inp.steer:-inp.steer)*0.55/(1+Math.abs(st.v)*.045);
 st.steer+=(sTarget-st.steer)*Math.min(1,dt*8);
 const acc=inp.throttle*(st.v<0?12:7.5);let a=acc;
 if(inp.brake){if(st.v>0.5)a-=16*inp.brake;else a-=5*inp.brake;}
 a-=st.v*.12+Math.sign(st.v)*.4; st.v+=a*dt;if(st.v>24)st.v=24;if(st.v<-6)st.v=-6;if(!inp.throttle&&!inp.brake&&Math.abs(st.v)<.3)st.v=0;
 st.h+=st.v/2.7*Math.tan(st.steer)*dt*(AUTO?1:1);
 st.x+=Math.sin(st.h)*st.v*dt;st.z+=Math.cos(st.h)*st.v*dt;collide();
 // rides
 const d=Math.hypot(st.tgt.x-st.x,st.tgt.z-st.z);
 if(d<10&&Math.abs(st.v)<2.5){
  if(st.phase==='pick'){startRide();}
  else{st.money+=st.fare;rideN++;say('الحمد لله، '+st.fare+' جنيه! 💵');st.paxIn=false;newPickup();}}
 st.t+=dt;
 // visuals
 car.position.set(st.x,0,st.z);car.rotation.y=st.h;
 car.rotation.z=-st.steer*st.v*.012;car.rotation.x=-(Math.min(a,8)/8)*.02;
 for(const w of car.userData.wheels)w.rotation.x+=st.v*dt/.34;
 const tx=st.x-Math.sin(st.h)*(7.4+st.v*.13),tz=st.z-Math.cos(st.h)*(7.4+st.v*.13);
 cam.position.x+=(tx-cam.position.x)*Math.min(1,dt*5);cam.position.z+=(tz-cam.position.z)*Math.min(1,dt*5);cam.position.y=3.5+st.v*.03;
 if(Q.get('top')==='1'){cam.position.set(st.x,Q.get('hgt')?+Q.get('hgt'):300,st.z+1);cam.lookAt(st.x,0,st.z);}else cam.lookAt(st.x+Math.sin(st.h)*6,1.3,st.z+Math.cos(st.h)*6);
 const sp=new THREE.Vector3(-0.7,0.75,0.55);
 updSky(dt);
 S.userData.sky.position.set(st.x,0,st.z);
 for(const m of [mPick,mDrop]){m.rotation.y+=dt;m.material.opacity=.28+.1*Math.sin(st.t*3);}
 if(st.msgT>0){st.msgT-=dt;if(st.msgT<=0)$('msg').style.opacity=0;}
 $('spd').textContent=Math.round(Math.abs(st.v)*3.6)+' km/h';$('fare').textContent='الرصيد: '+st.money+' جنيه';
 updTraffic(dt);updLights();updPeds(dt);updLife(dt);updEcon(dt);updCards(dt);updAudio();drawMini();}
// minimap
const mc=$('mini'),mg=mc.getContext('2d');const base=document.createElement('canvas');base.width=base.height=1400;{const g=base.getContext('2d');g.fillStyle='#2a2d33';g.fillRect(0,0,1400,1400);g.lineCap='round';
 for(const r of D.roads){g.strokeStyle=r.d?(r.w>9?'#f2d28a':'#9aa0aa'):'#555';g.lineWidth=Math.max(2,r.w*.7);g.beginPath();r.p.forEach((p,i)=>{const X=700+p[0]*.9,Y=700+p[1]*.9;i?g.lineTo(X,Y):g.moveTo(X,Y);});g.stroke();}}
function drawMini(){const S2=340;mg.save();mg.clearRect(0,0,S2,S2);mg.beginPath();mg.arc(S2/2,S2/2,S2/2,0,7);mg.clip();mg.fillStyle='#222';mg.fillRect(0,0,S2,S2);
 mg.translate(S2/2,S2/2);mg.rotate(st.h+Math.PI);mg.translate(-(700+st.x*.9)*1,-(700+st.z*.9)*1);mg.drawImage(base,0,0);
 const t=st.tgt;mg.fillStyle=st.phase==='pick'?'#3cff7a':'#ff4d3c';mg.beginPath();mg.arc(700+t.x*.9,700+t.z*.9,12,0,7);mg.fill();mg.restore();
 mg.fillStyle='#fff';mg.beginPath();mg.moveTo(S2/2,S2/2+14);mg.lineTo(S2/2-9,S2/2-10);mg.lineTo(S2/2+9,S2/2-10);mg.fill();}


{const b=D.blds.find(b=>b.id===769798822);if(b){let cx=0,cz=0;for(const q of b.p){cx+=q[0];cz+=q[1];}cx/=b.p.length;cz/=b.p.length;
 const stone=new THREE.MeshStandardMaterial({color:0xe9e1cb,roughness:.8});
 const dome=new THREE.Mesh(new THREE.SphereGeometry(7,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x7aa89a,roughness:.5,metalness:.2}));dome.position.set(cx,16,cz);dome.castShadow=true;S.add(dome);
 const sh=new THREE.Mesh(new THREE.CylinderGeometry(1.6,2,36,12),stone);sh.position.set(cx+9,18,cz+9);sh.castShadow=true;S.add(sh);
 const bal=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.2,1.2,12),stone);bal.position.set(cx+9,28,cz+9);S.add(bal);
 const top=new THREE.Mesh(new THREE.ConeGeometry(1.8,7,12),new THREE.MeshStandardMaterial({color:0x7aa89a}));top.position.set(cx+9,39.5,cz+9);S.add(top);}}
// ===== landmark: Cairo Tower (Zamalek) =====
{const kx2=111320*Math.cos(30.0465*Math.PI/180);const tx=(31.2243-31.2365)*kx2,tz=-(30.0459-30.0465)*110574;
 const pts=[];const prof=[[0,0],[9,0],[8,6],[6,40],[5,80],[5.5,100],[7,115],[9,127],[8,140],[3,150],[2,175],[.8,187]];
 for(const p of prof)pts.push(new THREE.Vector2(Math.max(p[0],.01),p[1]));
 const g=new THREE.LatheGeometry(pts,28);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xb8a98f,roughness:.8}));m.position.set(tx,0,tz);m.castShadow=true;S.add(m);
 const lat=new THREE.Mesh(new THREE.CylinderGeometry(10,10,2,28),new THREE.MeshStandardMaterial({color:0xffd37a,emissive:0xffb040,emissiveIntensity:.6}));lat.position.set(tx,129,tz);S.add(lat);}
// ===== water (Nile) =====
const WD=await (await fetch('water.json')).json();
{const wm=new THREE.MeshStandardMaterial({color:0x2f5d78,roughness:.15,metalness:.1,envMapIntensity:1});
 for(const w of WD){const outers=w.o.filter(r=>r.length>3);if(!outers.length)continue;
  let big=outers.reduce((a,b)=>a.length>=b.length?a:b);
  for(const o of outers){let ring=o.map(p=>new THREE.Vector2(p[0],p[1]));
   const f=ring[0],l=ring[ring.length-1];if(f.distanceTo(l)<1)ring.pop();else if(o!==big)continue;
   if(THREE.ShapeUtils.isClockWise(ring))ring.reverse();
   const holes=o===big?w.i.filter(r=>r.length>3).map(r=>{let h=r.map(p=>new THREE.Vector2(p[0],p[1]));if(h[0].distanceTo(h[h.length-1])<1)h.pop();if(!THREE.ShapeUtils.isClockWise(h))h.reverse();return h;}):[];
   const tri=THREE.ShapeUtils.triangulateShape(ring,holes);const all=ring.concat(...holes);
   const pos=[];for(const v of all)pos.push(v.x,0.01,v.y);const idx=[];for(const t of tri)idx.push(t[0],t[2],t[1]);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
   const m=new THREE.Mesh(g,wm);m.receiveShadow=true;S.add(m);}}}
// ===== traffic =====
const TRAFFIC=[];const NT=34;
const carMats={};const cm=c=>carMats[c]||(carMats[c]=new THREE.MeshPhysicalMaterial({color:c,roughness:.3,metalness:.35,clearcoat:1,clearcoatRoughness:.1}));
const glassM=new THREE.MeshStandardMaterial({color:0x16222c,roughness:.08,metalness:.3}),tireM=new THREE.MeshStandardMaterial({color:0x151515,roughness:.9}),tailM=new THREE.MeshStandardMaterial({color:0x880000,emissive:0xff1a1a,emissiveIntensity:.9});
const bx=(w,h,l)=>new THREE.BoxGeometry(w,h,l),wheelG=new THREE.CylinderGeometry(.33,.33,.22,12);
function makeTuk(){const g=new THREE.Group();const cols=[0x1f8a4c,0x2a62c4,0xd9b21a,0xc23a2a,0x1d1d1f];const col=cols[Math.floor(rnd()*cols.length)];
 const bm=new THREE.MeshPhysicalMaterial({color:col,roughness:.35,metalness:.3,clearcoat:.8}),blk=new THREE.MeshStandardMaterial({color:0x151515,roughness:.7}),gl2=new THREE.MeshStandardMaterial({color:0x2a3a46,roughness:.1,metalness:.3,transparent:true,opacity:.85});
 const lower=new THREE.Mesh(bx(1.25,.55,1.7),bm);lower.position.set(0,.65,-.35);g.add(lower);
 const nose=new THREE.Mesh(new THREE.CylinderGeometry(.5,.55,.8,14,1,false,0,Math.PI),bm);nose.rotation.y=-Math.PI/2;nose.rotation.x=0;nose.position.set(0,.75,.55);
 const front=new THREE.Mesh(bx(.9,.7,.75),bm);front.position.set(0,.7,.75);g.add(front);
 const ws=new THREE.Mesh(bx(.95,.55,.05),gl2);ws.position.set(0,1.3,.38);ws.rotation.x=-.25;g.add(ws);
 for(const x of [-.6,.6]){const p=new THREE.Mesh(bx(.06,1.0,.06),blk);p.position.set(x,1.4,.3);g.add(p);const q=new THREE.Mesh(bx(.06,1.0,.06),blk);q.position.set(x,1.4,-1.15);g.add(q);}
 const roof=new THREE.Mesh(bx(1.45,.07,1.65),new THREE.MeshStandardMaterial({color:col===0x1d1d1f?0x333333:0x1b1b1b,roughness:.6}));roof.position.set(0,1.93,-.4);g.add(roof);
 const seat=new THREE.Mesh(bx(1.1,.25,.7),new THREE.MeshStandardMaterial({color:0x4a2d1d,roughness:.9}));seat.position.set(0,1.0,-.7);g.add(seat);
 const back=new THREE.Mesh(bx(1.1,.55,.1),new THREE.MeshStandardMaterial({color:0x4a2d1d,roughness:.9}));back.position.set(0,1.3,-1.08);g.add(back);
 const wg=new THREE.CylinderGeometry(.27,.27,.18,12);
 for(const [x,z] of [[0,1.0],[.62,-.75],[-.62,-.75]]){const w=new THREE.Mesh(wg,tireM);w.rotation.z=Math.PI/2;w.position.set(x,.27,z);g.add(w);}
 const hl=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xfff2c0}));hl.position.set(0,.95,1.15);g.add(hl);
 const tl=new THREE.Mesh(bx(.3,.1,.05),tailM);tl.position.set(0,.8,-1.22);g.add(tl);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.userData.len=2.8;return g;}
function simpleCar(kind){if(kind==='tuk')return makeTuk();if(kind==='bus'&&MODEL.van){const m=paintClone(rnd()<.5?MODEL.van:MODEL.mini,0xf2f2ee);m.userData.len=5;return m;}
 if(kind==='moto'&&MODEL.scoot){const m=MODEL.scoot.clone(true);return m;}
 if(kind!=='bus'&&MODEL.sedan){const cc=[0xf3f3ef,0x1a1a1c,0xb0b4ba,0x8a1d1d,0x1d3a6e,0x5a5f66,0xe8e4d8];const m=kind==='taxi'?paintClone(MODEL.taxi,0xf3f3ef):paintClone(MODEL.sedan,cc[Math.floor(rnd()*cc.length)]);m.userData.len=4.6;return m;}
 const g=new THREE.Group();const cols=[0xf2f2ee,0x1a1a1c,0xb0b4ba,0x8a1d1d,0x1d3a6e,0xe8c11a];
 const col=kind==='taxi'?0xf2f2ee:cols[Math.floor(rnd()*cols.length)];
 let L=4.2,H=.8,cabH=.7,cabL=2.2,cabZ=-.1;if(kind==='bus'){L=5.2;H=1.5;cabH=.55;cabL=4.4;cabZ=-.2;}
 const body=new THREE.Mesh(bx(1.78,H,L),cm(kind==='bus'?0xf0f0ea:col));body.position.y=.3+H/2;body.castShadow=true;g.add(body);
 if(kind==='taxi'){const st=new THREE.Mesh(bx(1.8,.3,L*.98),cm(0x111111));st.position.y=.45;g.add(st);}
 if(kind==='bus'){const st=new THREE.Mesh(bx(1.8,.25,L*.99),cm(0x2a62c4));st.position.y=.85;g.add(st);}
 const cab=new THREE.Mesh(bx(1.6,cabH,cabL),glassM);cab.position.set(0,.3+H+cabH/2-.02,cabZ);g.add(cab);
 const roof=new THREE.Mesh(bx(1.64,.07,cabL+.06),cm(kind==='bus'?0xf0f0ea:col));roof.position.set(0,.3+H+cabH,cabZ);g.add(roof);
 for(const [x,z] of [[.9,L*.32],[-.9,L*.32],[.9,-L*.32],[-.9,-L*.32]]){const w=new THREE.Mesh(wheelG,tireM);w.rotation.z=Math.PI/2;w.position.set(x,.33,z);g.add(w);}
 for(const x of [-.6,.6]){const t=new THREE.Mesh(bx(.3,.14,.06),tailM);t.position.set(x,.75,-L/2-.02);g.add(t);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.userData.len=L;return g;}
function spawnNear(minD,maxD){for(let k=0;k<80;k++){const n=MAIN[Math.floor(rnd()*MAIN.length)];const d=Math.hypot(n.x-st.x,n.z-st.z);if(d>minD&&d<maxD)return n;}return MAIN[Math.floor(rnd()*MAIN.length)];}
function respawnCar(c){const a=spawnNear(60,230);const e=a.e[Math.floor(rnd()*a.e.length)];c.a=a;c.b=e[0];c.L=e[1];c.s=rnd()*c.L*.5;c.v=c.vt;}
for(let i=0;i<NT;i++){const kind=i%4===0?'bus':i%9===3?'moto':i%7===1?'tuk':i%5===0?'taxi':'car';const m=simpleCar(kind);S.add(m);const c={kind,m,vt:kind==='tuk'?5+rnd()*2:6+rnd()*6,s:0,L:1,a:null,b:null,v:0};respawnCar(c);TRAFFIC.push(c);}
function updTraffic(dt){for(const c of TRAFFIC){
  let dx=c.b.x-c.a.x,dz=c.b.z-c.a.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
  // slow for player ahead / other cars
  let tv=c.vt;const ax=c.a.x+dx*c.s-dz*1.9,az=c.a.z+dz*c.s+dx*1.9;
  const px=st.x-ax,pz=st.z-az;const along=px*dx+pz*dz,side=Math.abs(-px*dz+pz*dx);if(along>0&&along<12&&side<2.5)tv=0;
  for(const o of TRAFFIC){if(o===c)continue;const ox=o.m.position.x-ax,oz=o.m.position.z-az;const al=ox*dx+oz*dz,sd=Math.abs(-ox*dz+oz*dx);if(al>0&&al<9&&sd<2.2){tv=Math.min(tv,o.v*.9);}}
  {const ph=LIGHTN.get(c.b);if(ph!==undefined){const rem=c.L-c.s;const ls=lightState(ph,axisOf(dx,dz),st.t);if((ls===2&&rem>5&&rem<18)||(ls===1&&rem>13&&rem<20))tv=0;}}
  c.v+=(tv-c.v)*Math.min(1,dt*(tv<c.v?4:1.2));c.s+=c.v*dt;
  while(c.s>=c.L){c.s-=c.L;const prev=c.a;c.a=c.b;const opts=c.a.e.filter(e=>e[0]!==prev);const e=(opts.length?opts:c.a.e)[Math.floor(rnd()*(opts.length||c.a.e.length))];c.b=e[0];c.L=e[1];dx=(c.b.x-c.a.x);dz=(c.b.z-c.a.z);const LL=Math.hypot(dx,dz)||1;dx/=LL;dz/=LL;}
  const x=c.a.x+dx*c.s-dz*1.9,z=c.a.z+dz*c.s+dx*1.9;c.m.position.set(x,0,z);
  const th=Math.atan2(c.b.x-c.a.x,c.b.z-c.a.z);let dh=th-c.m.rotation.y;dh=Math.atan2(Math.sin(dh),Math.cos(dh));c.m.rotation.y+=dh*Math.min(1,dt*6);
  const dd=Math.hypot(x-st.x,z-st.z);
  if(dd<2.6){const nx=(st.x-x)/(dd||1),nz=(st.z-z)/(dd||1);st.x+=nx*(2.6-dd);st.z+=nz*(2.6-dd);st.v*=.6;c.v*=.5;beep(.4);}
  if(dd>270)respawnCar(c);}}
// ===== working traffic lights =====
const LIGHTN=new Map();const CYC=20;
const axisOf=(dx,dz)=>Math.abs(dx)>Math.abs(dz)?0:1;
function lightState(ph,axis,t){const u=((t+ph)%CYC+CYC)%CYC;if(axis===0){return u<8?0:u<10?1:2;}return u<10?2:u<18?0:1;} // 0 green 1 yellow 2 red
const LAMPC=[0x22ff66,0xffc21a,0xff2a1a];const LAMPM={};
for(const ph of [0,5,10,15])for(const ax of [0,1])LAMPM[ph+'_'+ax]=LAMPC.map(c=>new THREE.MeshBasicMaterial({color:c}));
{let n=0;const poleM=new THREE.MeshStandardMaterial({color:0x2a2e33,metalness:.6,roughness:.5}),boxM=new THREE.MeshStandardMaterial({color:0x15171a,roughness:.6});
 const lg=new THREE.SphereGeometry(.17,8,6);
 for(const nd0 of MAIN){if(nd0.e.length<3||n>=40)continue;if(Math.hypot(nd0.x,nd0.z)>1400)continue;
  const ph=[0,5,10,15][n%4];LIGHTN.set(nd0,ph);n++;
  const seen=new Set();
  for(const [a] of nd0.e){const dx=a.x-nd0.x,dz=a.z-nd0.z,Ln=Math.hypot(dx,dz)||1;const ux=dx/Ln,uz=dz/Ln;const ax=axisOf(dx,dz);
   const k=Math.round(Math.atan2(dx,dz)/(Math.PI/4));if(seen.has(k))continue;seen.add(k);
   const g=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,5.2,6),poleM);pole.position.y=2.6;g.add(pole);
   const box=new THREE.Mesh(new THREE.BoxGeometry(.45,1.3,.35),boxM);box.position.y=5.4;g.add(box);
   const L=LAMPM[ph+'_'+ax];for(let i=0;i<3;i++){const l=new THREE.Mesh(lg,L[i]);l.position.set(0,5.8-i*.4,.2);l.visible=true;g.add(l);}
   // lamps share material colour, so show only the active one by swapping colors in update
   g.position.set(nd0.x+ux*7+(-uz)*5,0,nd0.z+uz*7+ux*5);g.rotation.y=Math.atan2(ux,uz);g.traverse(m=>{if(m.isMesh)m.castShadow=true;});S.add(g);}
 }}
const DARK=new THREE.Color(0x1a1a1a);
function updLights(){for(const key in LAMPM){const [ph,ax]=key.split('_').map(Number);const s=lightState(ph,ax,st.t);LAMPM[key].forEach((m,i)=>m.color.set(i===s?LAMPC[i]:0x1a1a1a));}}
// ===== pedestrians =====
const NP=200;
const pedM=new THREE.MeshStandardMaterial({roughness:.86});
const pTorso=new THREE.InstancedMesh(new THREE.CylinderGeometry(.155,.19,.57,7),pedM,NP);
const pSkirt=new THREE.InstancedMesh(new THREE.CylinderGeometry(.205,.315,.95,8),pedM,NP);
const pHead=new THREE.InstancedMesh(new THREE.SphereGeometry(.115,10,8),pedM,NP);
const pHair=new THREE.InstancedMesh(new THREE.SphereGeometry(.128,10,6,0,Math.PI*2,0,Math.PI*.56),pedM,NP);
const pLeg=new THREE.InstancedMesh(new THREE.CylinderGeometry(.058,.072,.75,6).translate(0,-.375,0),pedM,NP*2);
const pArm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.046,.052,.50,5).translate(0,-.25,0),pedM,NP*2);
for(const o of [pTorso,pSkirt,pHead,pHair,pLeg,pArm]){o.castShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(o);}
const walkRoads=D.roads.filter(r=>r.d&&r.w>=6&&r.p.length>1);const PED=[];
function respawnPed(p){for(let k=0;k<60;k++){const r=walkRoads[Math.floor(rnd()*walkRoads.length)];const i=Math.floor(rnd()*(r.p.length-1));const A=r.p[i],B=r.p[i+1];
  const d=Math.hypot(A[0]-st.x,A[1]-st.z);if(d<25||d>170)continue;const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<8)continue;
  p.A=A;p.B=B;p.L=L;p.s=rnd()*L;p.dir=rnd()<.5?1:-1;p.side=(rnd()<.5?1:-1)*(r.w/2+1.7);p.sp=.9+rnd()*.7;p.ph=rnd()*6;return;}p.A=[st.x+99999,st.z];p.B=[st.x+99999,st.z+1];p.L=1;p.s=0;p.dir=1;p.side=0;p.sp=1;p.ph=0;}
// placePed: peds either walk the pavement along a road, or cross the road
function placePed(p){
 for(let k=0;k<70;k++){
  const r=walkRoads[Math.floor(rnd()*walkRoads.length)];const i=Math.floor(rnd()*(r.p.length-1));
  const A=r.p[i],B=r.p[i+1];const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<8)continue;
  const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;const t=rnd()*L;const bx=A[0]+ux*t,bz=A[1]+uz*t;
  const dd=Math.hypot(bx-st.x,bz-st.z);if(dd>95||dd<18)continue;
  if(((bx-st.x)*Math.sin(st.h)+(bz-st.z)*Math.cos(st.h))<-12&&rnd()<.65)continue;
  if(rnd()<0.3){
   const off=r.w/2+1.3;
   p.A=[bx-uz*off,bz+ux*off];p.B=[bx+uz*off,bz-ux*off];p.L=off*2;p.side=(rnd()-.5)*.8;p.sp=1.3+rnd()*.55;
  }else{
   p.A=A;p.B=B;p.L=L;p.side=(rnd()<.5?1:-1)*(r.w/2+1.55+rnd()*.8);p.sp=.8+rnd()*.55;
  }
  p.s=rnd()*p.L;p.dir=rnd()<.5?1:-1;p.ph=rnd()*6.28;p.hold=rnd()<.25?3+rnd()*14:0;p.mv=p.hold>0?0:1;return;
 }
 p.A=[st.x+99999,st.z];p.B=[st.x+99999,st.z+1];p.L=1;p.s=0;p.dir=1;p.side=0;p.sp=1;p.ph=0;p.hold=0;p.mv=0;
}
const shirtC=[0x2c3e66,0x8a2f2f,0xe6e0d0,0x3b6b4a,0x222222,0x7a5a3a,0xb5a58a,0x6a3f7a,0x1f4e79,0xc0a030].map(c=>new THREE.Color(c));
const robeC=[0xece5d5,0xded7c2,0xcfd6dd,0xe8dfc8,0xb9c2b0,0xd8cdb4].map(c=>new THREE.Color(c));
const trouC=[0x2a3448,0x1e1e1e,0x4a4a55,0x5a4a34,0x303a4a].map(c=>new THREE.Color(c));
const skinC=[0xb9835c,0x9c6b45,0xd1a07a,0x7d5136,0xc48f66].map(c=>new THREE.Color(c));
const hairC=[0x141414,0x241a12,0x2e2018,0x6a6a6a,0x0f0f0f].map(c=>new THREE.Color(c));
const scarfC=[0x8a2f5a,0x2c5a7a,0x7a2a2a,0x2f4a3a,0xd8c8b0,0x1a1a1a,0x9a8a6a].map(c=>new THREE.Color(c));
const ZCOL=new THREE.Color(0);
const pick=a=>a[Math.floor(rnd()*a.length)];
for(let i=0;i<NP;i++){
 const p={};placePed(p);PED.push(p);
 const fem=rnd()<0.34, robe=fem||rnd()<0.4;
 p.fem=fem;p.robe=robe;p.sc=0.92+rnd()*0.15;
 const sc=robe?pick(robeC):pick(shirtC);const tc=pick(trouC);
 pTorso.setColorAt(i,sc);const ac=sc.clone().multiplyScalar(.78);pArm.setColorAt(i*2,ac);pArm.setColorAt(i*2+1,ac);
 pSkirt.setColorAt(i,robe?sc:ZCOL);
 pLeg.setColorAt(i*2,tc);pLeg.setColorAt(i*2+1,tc);
 pHead.setColorAt(i,pick(skinC));
 pHair.setColorAt(i,fem?pick(scarfC):pick(hairC));
}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1),_s0=new THREE.Vector3(1,1,1);
function updPeds(dt){
 for(let i=0;i<NP;i++){
  const p=PED[i];
  if(p.hold>0){p.hold-=dt;p.mv=Math.max(0,p.mv-dt*4);}
  else{p.mv=Math.min(1,p.mv+dt*4);p.s+=p.dir*p.sp*dt;
   if(p.s<0||p.s>p.L){p.dir*=-1;p.s=Math.max(0,Math.min(p.L,p.s));if(rnd()<.35)p.hold=.7+rnd()*3;}
   p.ph+=dt*p.sp*4.6;}
  let dx=(p.B[0]-p.A[0])/p.L,dz=(p.B[1]-p.A[1])/p.L;
  let x=p.A[0]+dx*p.s-dz*p.side,z=p.A[1]+dz*p.s+dx*p.side;
  if(Math.hypot(x-st.x,z-st.z)>118){placePed(p);dx=(p.B[0]-p.A[0])/p.L;dz=(p.B[1]-p.A[1])/p.L;
   x=p.A[0]+dx*p.s-dz*p.side;z=p.A[1]+dz*p.s+dx*p.side;}
  const cd=Math.hypot(x-st.x,z-st.z);let face=null;
  if(cd<8.5&&st.v>2){face=Math.atan2(st.x-x,st.z-z);if(p.hold<0.1)p.hold=0.35+rnd()*0.6;}
  const h=face!==null?face:Math.atan2(dx*p.dir,dz*p.dir),ch=Math.cos(h),sh=Math.sin(h);
  const sc=p.sc,mv=p.mv;
  const swg=Math.sin(p.ph)*0.55*mv,bob=Math.abs(Math.cos(p.ph))*0.032*mv*sc;
  _s.set(sc,sc,sc);_s0.set(sc,p.robe?sc:0,sc);
  _e.set(0,h,0);_q.setFromEuler(_e);
  _m.compose(_v.set(x,1.065*sc+bob,z),_q,_s);pTorso.setMatrixAt(i,_m);
  _m.compose(_v.set(x,1.0*sc+bob,z),_q,_s0);pSkirt.setMatrixAt(i,_m);
  _m.compose(_v.set(x,1.515*sc+bob,z),_q,_s);pHead.setMatrixAt(i,_m);
  _m.compose(_v.set(x,1.545*sc+bob,z),_q,_s);pHair.setMatrixAt(i,_m);
  for(let k=0;k<2;k++){const sg=k?1:-1;
   const rx=x+ch*0.085*sc*sg,rz=z-sh*0.085*sc*sg;
   _e.set(swg*sg,h,0,'YXZ');_q.setFromEuler(_e);
   _m.compose(_v.set(rx,0.78*sc+bob,rz),_q,_s);pLeg.setMatrixAt(i*2+k,_m);
   const ax=x+ch*0.235*sc*sg,az=z-sh*0.235*sc*sg;
   _e.set(-swg*sg*0.85,h,0,'YXZ');_q.setFromEuler(_e);
   _m.compose(_v.set(ax,1.30*sc+bob,az),_q,_s);pArm.setMatrixAt(i*2+k,_m);
  }
 }
 for(const o of [pTorso,pSkirt,pHead,pHair,pLeg,pArm]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
 window.__peds=NP;
}

// ===== street life: market stalls, cats, pigeons =====
{const WIDE=[];for(const r of D.roads)if(r.w>9.5)for(let i=0;i<r.p.length-1;i++)WIDE.push([r.p[i],r.p[i+1],r.w/2+3]);
 const nearWide=(x,z)=>{for(const [A,B,hw] of WIDE){const dx=B[0]-A[0],dz=B[1]-A[1],L2=dx*dx+dz*dz;let t=L2?((x-A[0])*dx+(z-A[1])*dz)/L2:0;t=Math.max(0,Math.min(1,t));if(Math.hypot(x-A[0]-dx*t,z-A[1]-dz*t)<hw+1.5)return true;}return false;};
 const place=[];for(const r of D.roads){if(!r.d||r.w>9.5||r.w<4||r.p.length<2)continue;let acc=0;
  for(let i=0;i<r.p.length-1;i++){const A=r.p[i],B=r.p[i+1];const dx=B[0]-A[0],dz=B[1]-A[1];const L=Math.hypot(dx,dz);if(L<6)continue;const ux=dx/L,uz=dz/L;
   for(let t=6;t<L-4;t+=19){if(rnd()<.45)continue;const side=rnd()<.5?1:-1;const off=r.w/2+2.0;{const px=A[0]+ux*t-uz*off*side,pz=A[1]+uz*t+ux*off*side;if(!nearWide(px,pz))place.push([px,pz,Math.atan2(ux,uz),rnd()]);}}}}
 const NS=Math.min(place.length,110);const tabM=new THREE.MeshStandardMaterial({color:0x6b4a2b,roughness:.9}),awnM=new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide}),legM=new THREE.MeshStandardMaterial({color:0x3b3b3b});
 const tab=new THREE.InstancedMesh(new THREE.BoxGeometry(2.2,.12,1.1),tabM,NS),awn=new THREE.InstancedMesh(new THREE.BoxGeometry(2.6,.06,1.6),awnM,NS),pol=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,2.2,.07),legM,NS*2),
  prod=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,8,6),new THREE.MeshStandardMaterial({roughness:.6}),NS*14),crate=new THREE.InstancedMesh(new THREE.BoxGeometry(2.0,.55,.9),new THREE.MeshStandardMaterial({color:0x8a6a40,roughness:.95}),NS);
 const awc=[0xc0392b,0x2e86c1,0x27ae60,0xf1c40f,0xe67e22,0x8e44ad].map(c=>new THREE.Color(c)),pc=[0xd62d20,0xf4a000,0x5da130,0xf0e040,0x7a2a8a,0xe77a20].map(c=>new THREE.Color(c));
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1),pm=[];let pi=0;
 for(let i=0;i<NS;i++){const [x,z,h,r0]=place[i];q.setFromAxisAngle(new THREE.Vector3(0,1,0),h);
  const put=(mesh,idx,lx,ly,lz,rotX=0)=>{v.set(lx,ly,lz).applyQuaternion(q);const qq=q.clone();if(rotX)qq.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),rotX));m.compose(new THREE.Vector3(x+v.x,ly+0*v.y,z+v.z).setY(ly),qq,one);mesh.setMatrixAt(idx,m);};
  put(crate,i,0,.28,0);put(tab,i,0,.85,0);put(awn,i,0,2.25,0,.12);put(pol,i*2,-1.15,1.1,.5);put(pol,i*2+1,1.15,1.1,.5);
  awn.setColorAt(i,awc[Math.floor(r0*awc.length)%awc.length]);
  const col=pc[Math.floor(r0*97)%pc.length];for(let k=0;k<14;k++){put(prod,pi,-.9+(k%7)*.3,1.05+(k>6?.15:0),-.2+(k>6?.3:0));prod.setColorAt(pi,col);pi++;}}
 for(const o of [tab,awn,pol,prod,crate]){o.castShadow=true;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;S.add(o);}
 window.__stalls=NS;window.__sp=place.slice(0,NS);}
const catBody=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.11,.34,4,8),new THREE.MeshStandardMaterial({roughness:.9}),26),catHead=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,8,6),new THREE.MeshStandardMaterial({roughness:.9}),26),catTail=new THREE.InstancedMesh(new THREE.CylinderGeometry(.025,.02,.35,5),new THREE.MeshStandardMaterial({roughness:.9}),26);
const ccols=[0xb9a58a,0x3a3a3a,0xd9863a,0xe8e2d6,0x6b5a48].map(c=>new THREE.Color(c));
const CATS=[];for(let i=0;i<26;i++){const p={};respawnPed(p);p.sp=.5+rnd()*.7;p.pause=0;CATS.push(p);catBody.setColorAt(i,ccols[i%5]);catHead.setColorAt(i,ccols[i%5]);catTail.setColorAt(i,ccols[i%5]);}
for(const o of [catBody,catHead,catTail])o.frustumCulled=false;S.add(catBody,catHead,catTail);
function updCats(dt){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);
 CATS.forEach((p,i)=>{if(p.pause>0)p.pause-=dt;else{p.s+=p.dir*p.sp*dt;if(rnd()<.004)p.pause=1+rnd()*4;}
  if(p.s<0||p.s>p.L){p.dir*=-1;p.s=Math.max(0,Math.min(p.L,p.s));}
  const dx=(p.B[0]-p.A[0])/p.L,dz=(p.B[1]-p.A[1])/p.L;const x=p.A[0]+dx*p.s-dz*(p.side*1.12),z=p.A[1]+dz*p.s+dx*(p.side*1.12);
  if(Math.hypot(x-st.x,z-st.z)>200){respawnPed(p);p.pause=0;}
  const hd=Math.atan2(dx*p.dir,dz*p.dir);e.set(Math.PI/2,hd,0,'YXZ');q.setFromEuler(e);
  const fx=Math.sin(hd),fz=Math.cos(hd);
  m.compose(v.set(x,.2,z),q,one);catBody.setMatrixAt(i,m);
  m.compose(v.set(x+fx*.28,.3,z+fz*.28),q,one);catHead.setMatrixAt(i,m);
  e.set(Math.PI/2-.7,hd,0,'YXZ');q.setFromEuler(e);m.compose(v.set(x-fx*.35,.3,z-fz*.35),q,one);catTail.setMatrixAt(i,m);});
 catBody.instanceMatrix.needsUpdate=catHead.instanceMatrix.needsUpdate=catTail.instanceMatrix.needsUpdate=true;if(catBody.instanceColor){catBody.instanceColor.needsUpdate=catHead.instanceColor.needsUpdate=catTail.instanceColor.needsUpdate=true;}}
const NB=70;const bird=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,6,5),new THREE.MeshStandardMaterial({color:0x8a8f99,roughness:.8}),NB);bird.frustumCulled=false;S.add(bird);
const BIRDS=[];function homeBird(b){for(let k=0;k<60;k++){const r=walkRoads[Math.floor(rnd()*walkRoads.length)];const i=Math.floor(rnd()*(r.p.length-1));const A=r.p[i],B=r.p[i+1];const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<8)continue;const d=Math.hypot(A[0]-st.x,A[1]-st.z);if(d<30||d>170)continue;
  const s=rnd()*L,dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,off=(rnd()<.5?1:-1)*(r.w/2+1.5);b.hx=A[0]+dx*s-dz*off;b.hz=A[1]+dz*s+dx*off;b.fl=0;b.t=0;b.x=b.hx;b.z=b.hz;b.y=.08;return;}b.hx=b.x=st.x+99999;b.hz=b.z=st.z;b.y=.08;b.fl=0;}
for(let i=0;i<NB;i++){const b={ang:rnd()*6.28};homeBird(b);BIRDS.push(b);}
function updBirds(dt){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();
 BIRDS.forEach((b,i)=>{const d=Math.hypot(b.hx-st.x,b.hz-st.z);
  if(b.fl===0){if(d<16&&Math.abs(st.v)>1){b.fl=1;b.t=0;b.vx=(b.hx-st.x)/(d||1)*3+(rnd()-.5)*2;b.vz=(b.hz-st.z)/(d||1)*3+(rnd()-.5)*2;}
   else if(d>200){homeBird(b);}else{b.y=.08;b.x=b.hx+Math.sin(st.t*2+i)*.05;}}
  if(b.fl===1){b.t+=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y=Math.min(6,.08+b.t*4);if(b.t>7){b.fl=2;b.t=0;}}
  else if(b.fl===2){b.t+=dt;const k=Math.min(1,b.t/2);b.x+=(b.hx-b.x)*dt*.7;b.z+=(b.hz-b.z)*dt*.7;b.y=Math.max(.08,b.y-dt*2);if(b.t>3&&Math.hypot(b.hx-b.x,b.hz-b.z)<.4){b.fl=0;}}
  const flap=b.fl===1?1+Math.sin(st.t*30+i)*.7:1;sc.set(1,.8*flap,1.5);m.compose(v.set(b.x,b.y,b.z),q,sc);bird.setMatrixAt(i,m);});bird.instanceMatrix.needsUpdate=true;}
function updLife(dt){updCats(dt);updBirds(dt);}

// ===== economy: fuel, stations, car shop, save =====
const SAVE=(()=>{try{return JSON.parse(localStorage.getItem('cd_save')||'{}')}catch(e){return {}}})();
st.money=SAVE.money||0;st.fuel=SAVE.fuel??100;st.color=SAVE.color||'#f3f3ef';
function saveGame(){try{localStorage.setItem('cd_save',JSON.stringify({money:st.money,fuel:st.fuel,color:st.color}));}catch(e){}}
function paintPlayer(hex){st.color=hex;const me=car.userData.model;if(!me)return;me.traverse(o=>{if(o.isMesh&&o.material&&/^paint/.test(o.material.name||'')){if(!o.userData.own){o.material=o.material.clone();o.userData.own=1;}o.material.color.set(hex);}});}
paintPlayer(st.color);
const hudEl=document.getElementById('hud');
const fuelBox=document.createElement('div');fuelBox.className='box';fuelBox.id='fuel';hudEl.appendChild(fuelBox);
const shopBtn=document.createElement('button');shopBtn.textContent='🔧 الورشة';shopBtn.style.cssText='position:fixed;top:64px;right:10px;font:inherit;font-size:16px;padding:6px 12px;border-radius:10px;border:0;background:rgba(243,198,74,.95);color:#222;z-index:6;pointer-events:auto';document.body.appendChild(shopBtn);
const shopEl=document.createElement('div');shopEl.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;z-index:9;align-items:center;justify-content:center;font-size:20px';
shopEl.innerHTML='<div id="shopIn" style="background:#15171c;border:1px solid #f3c64a;border-radius:16px;padding:18px 22px;max-width:92%;text-align:center"></div>';document.body.appendChild(shopEl);
const COLORS=[['أبيض','#f3f3ef',0],['أسود','#1a1a1c',150],['أصفر تاكسي','#f2c230',150],['أحمر','#b3262a',200],['أزرق','#1f4fa8',200],['أخضر','#1f7a4a',200],['ذهبي','#c9a227',500]];
let shopOpen=false;
function renderShop(){const el=document.getElementById('shopIn');el.innerHTML='<div style="font-size:24px;margin-bottom:10px">🔧 ورشة التلوين — رصيدك '+st.money+' جنيه</div>'+COLORS.map((c,i)=>'<button data-i="'+i+'" style="font:inherit;margin:4px;padding:8px 14px;border-radius:10px;border:2px solid '+(st.color===c[1]?'#fff':'transparent')+';background:'+c[1]+';color:'+(c[1]==='#f3f3ef'||c[1]==='#f2c230'?'#222':'#fff')+'">'+c[0]+(c[2]?' — '+c[2]+' جنيه':' — مجاناً')+'</button>').join('')+'<div style="margin-top:12px"><button id="shopX" style="font:inherit;padding:8px 20px;border-radius:10px;border:0;background:#888;color:#fff">إغلاق</button></div>';
 el.onclick=e=>{const t=e.target;if(t.id==='shopX'){toggleShop(false);return;}const i=t.dataset&&t.dataset.i;if(i===undefined)return;const c=COLORS[+i];if(st.color===c[1])return;if(st.money<c[2]){say('الرصيد مش كفاية يا اسطى');return;}st.money-=c[2];paintPlayer(c[1]);saveGame();renderShop();};}
function toggleShop(on){shopOpen=on;shopEl.style.display=on?'flex':'none';if(on){st.v=0;renderShop();}}
shopBtn.onclick=()=>toggleShop(!shopOpen);addEventListener('keydown',e=>{if(e.code==='KeyC')toggleShop(!shopOpen);});
// stations
const STN=[LMp[0],LMp[6],LMp[7],LMp[3]].map(l=>nearest(l.x,l.z));const STNm=[];
{const padM=new THREE.MeshStandardMaterial({color:0xd8d4c8,roughness:.8}),canM=new THREE.MeshStandardMaterial({color:0xd62d20,roughness:.5}),pumpM=new THREE.MeshStandardMaterial({color:0x2b6cb8,roughness:.4});
 for(const n of STN){const e=n.e[0][0];const dx=e.x-n.x,dz=e.z-n.z,L=Math.hypot(dx,dz)||1;const ux=dx/L,uz=dz/L;const cx=n.x+(-uz)*11,cz=n.z+ux*11;
  const g=new THREE.Group();const can=new THREE.Mesh(new THREE.BoxGeometry(12,.5,8),canM);can.position.y=5;g.add(can);
  for(const [px,pz] of [[-5,-3],[5,-3],[-5,3],[5,3]]){const p=new THREE.Mesh(new THREE.BoxGeometry(.4,5,.4),padM);p.position.set(px,2.5,pz);g.add(p);}
  for(const px of [-2.5,2.5]){const pu=new THREE.Mesh(new THREE.BoxGeometry(.8,1.6,.6),pumpM);pu.position.set(px,.8,0);g.add(pu);}
  g.position.set(cx,0,cz);g.rotation.y=Math.atan2(ux,uz);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});S.add(g);
  const mk2=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,60,16,1,true),new THREE.MeshBasicMaterial({color:0xffa020,transparent:true,opacity:.3,depthWrite:false,fog:false,side:THREE.DoubleSide}));mk2.position.set(n.x,30,n.z);S.add(mk2);STNm.push(mk2);}}
let refT=0;
function nearestStation(){let b=STN[0],bd=1e9;for(const n of STN){const d=Math.hypot(n.x-st.x,n.z-st.z);if(d<bd){bd=d;b=n;}}return [b,bd];}
function updEcon(dt){
 st.fuel=Math.max(0,st.fuel-Math.abs(st.v)*dt*.0065);
 const [sn,sd]=nearestStation();for(const m of STNm)m.rotation.y+=dt;
 if(refT>0)refT-=dt;
 if(sd<11&&Math.abs(st.v)<2.2&&refT<=0&&st.fuel<95){const need=100-st.fuel;const cost=Math.ceil(need*.5);const pay=Math.min(cost,st.money);const got=cost?need*pay/cost:0;
  if(got>1){st.fuel+=got;st.money-=pay;say('تم التموين: '+Math.round(got)+' لتر بـ '+pay+' جنيه ⛽');saveGame();}else say('معكش فلوس للبنزين!');refT=8;}
 if(st.fuel<=0&&!st.tow){st.tow=1;say('البنزين خلص! ونش هيسحبك لأقرب محطة (50 جنيه)');setTimeout(()=>{const [n]=nearestStation();st.x=n.x;st.z=n.z;st.v=0;st.money=Math.max(0,st.money-50);st.fuel=15;st.tow=0;saveGame();},3500);}
 else if(st.fuel<15&&!st.warn){st.warn=1;say('البنزين قرب يخلص — اتجه لمحطة (العلامة البرتقالية)');}
 if(st.fuel>25)st.warn=0;
 const f=Math.round(st.fuel);$('fuel').textContent='⛽ '+f+'%';$('fuel').style.color=f<15?'#ff6a5a':'#fff';
 st.sv=(st.sv||0)+dt;if(st.sv>5){st.sv=0;saveGame();}}
// ===== landmark cards =====
const LMC=[];for(const b of D.blds){const l=LMK[b.id];if(!l)continue;let cx=0,cz=0;for(const q of b.p){cx+=q[0];cz+=q[1];}LMC.push({x:cx/b.p.length,z:cz/b.p.length,n:l[1],done:false});}
LMC.push({x:(31.2243-31.2365)*111320*Math.cos(30.0465*Math.PI/180),z:-(30.0459-30.0465)*110574,n:'برج القاهرة',done:false});
let cardT=0;function updCards(dt){const el=document.getElementById('card');if(cardT>0){cardT-=dt;if(cardT<=0)el.style.opacity=0;}
 for(const c of LMC){if(!c.done&&Math.hypot(c.x-st.x,c.z-st.z)<75){c.done=true;el.textContent='📍 '+c.n;el.style.opacity=1;cardT=4;}}}
// ===== audio =====
let AC=null,eng=null,engG=null,noiseG=null;
function beep(v=.5){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=380+rnd()*80;g.gain.value=.04*v;o.connect(g).connect(AC.destination);o.start();g.gain.setTargetAtTime(0,AC.currentTime+.18,.03);o.stop(AC.currentTime+.4);}
function initAudio(){if(AC||STEP)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();
 eng=AC.createOscillator();eng.type='sawtooth';const e2=AC.createOscillator();e2.type='square';const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=380;engG=AC.createGain();engG.gain.value=.05;
 eng.connect(f);e2.connect(f);f.connect(engG).connect(AC.destination);eng.start();e2.start();eng.userData=e2;window.__e2=e2;
 const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5;}
 const n=AC.createBufferSource();n.buffer=b;n.loop=true;noiseG=AC.createGain();noiseG.gain.value=.25;const nf=AC.createBiquadFilter();nf.type='lowpass';nf.frequency.value=700;n.connect(nf).connect(noiseG).connect(AC.destination);n.start();}catch(e){}}
['keydown','touchstart','pointerdown'].forEach(ev=>addEventListener(ev,initAudio,{once:false}));
addEventListener('keydown',e=>{if(e.code==='KeyH'){beep(1.5);}});
function updAudio(){if(!AC)return;const sp=Math.abs(st.v);const f=38+sp*5.2+(K.ArrowUp||K.KeyW?10:0);eng.frequency.setTargetAtTime(f,AC.currentTime,.08);window.__e2.frequency.setTargetAtTime(f*.5,AC.currentTime,.08);engG.gain.setTargetAtTime(.04+Math.min(sp,20)*.002,AC.currentTime,.1);}

if(Q.get('lm')){const c=LMC.find(c=>c.n.includes(Q.get('lm')));if(c){const n=nearest(c.x,c.z);const dx=c.x-n.x,dz=c.z-n.z;const L=Math.hypot(dx,dz)||1;st.x=n.x-dx/L*(+Q.get('back')||35);st.z=n.z-dz/L*(+Q.get('back')||35);st.h=Math.atan2(dx,dz);cam.position.set(st.x,3,st.z);c.done=true;}}
// loop
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
cam.position.set(st.x,4,st.z);
window.__step=(dt,n=1)=>{for(let i=0;i<n;i++)update(dt);R.render(S,cam);return {x:st.x,z:st.z,money:st.money,phase:st.phase};};
window.__dbg=()=>({ap2:window.__ap,tgt:[st.tgt.x,st.tgt.z],ap:apPath.slice(0,6).map(n=>[n.x,n.z]),len:apPath.length,h:st.h,v:st.v,steer:st.steer,nMain:MAIN.length,nodes:NL.length});if(Q.get('top')==='1'){S.fog=null;S.userData.sky.visible=false;S.background=new THREE.Color(0x888888);cam.far=6000;cam.updateProjectionMatrix();}
window.__tukshot=()=>{const c=TRAFFIC.find(c=>c.kind==='tuk');if(!c)return;c.m.position.set(st.x+Math.sin(st.h)*6,0,st.z+Math.cos(st.h)*6);c.m.rotation.y=st.h+2.4;c.v=0;c.vt=0;cam.position.set(st.x+Math.sin(st.h)*6+3,1.8,st.z+Math.cos(st.h)*6-3);cam.lookAt(c.m.position.x,1,c.m.position.z);R.render(S,cam);}
window.__tp=(x,z,h)=>{st.x=x;st.z=z;st.h=h;st.v=0;cam.position.set(x-Math.sin(h)*8,3.5,z-Math.cos(h)*8);};
window.__catshot=()=>{let bi=0,bd=1e9,bx=0,bz=0;CATS.forEach((p,i)=>{const dx=(p.B[0]-p.A[0])/p.L,dz=(p.B[1]-p.A[1])/p.L;const x=p.A[0]+dx*p.s-dz*(p.side*1.12),z=p.A[1]+dz*p.s+dx*(p.side*1.12);const d=Math.hypot(x-st.x,z-st.z);if(d<bd){bd=d;bi=i;bx=x;bz=z;}});
 cam.position.set(bx+2.2,1.5,bz+2.2);cam.lookAt(bx,.25,bz);R.render(S,cam);return {i:bi,d:bd,x:bx,z:bz};};
window.__birdshot=()=>{let bd=1e9,b=null;for(const q of BIRDS){const d=Math.hypot(q.x-st.x,q.z-st.z);if(d<bd){bd=d;b=q;}}
 cam.position.set(b.x+2.0,1.2,b.z+2.0);cam.lookAt(b.x,.1,b.z);R.render(S,cam);return {d:bd,x:b.x,z:b.z,fl:b.fl};};
window.__pedcam=(k=0)=>{const P=[];for(let i=0;i<PED.length;i++){const p=PED[i];const dx=(p.B[0]-p.A[0])/p.L,dz=(p.B[1]-p.A[1])/p.L;const x=p.A[0]+dx*p.s-dz*p.side,z=p.A[1]+dz*p.s+dx*p.side;P.push([Math.hypot(x-st.x,z-st.z),i,x,z]);}
 P.sort((a,b)=>a[0]-b[0]);const e=P[Math.min(k,P.length-1)];const p=PED[e[1]];
 const dx=(p.B[0]-p.A[0])/p.L,dz=(p.B[1]-p.A[1])/p.L,x=e[2],z=e[3];const h=Math.atan2(dx*p.dir,dz*p.dir);
 cam.position.set(x+Math.sin(h)*3.3+Math.cos(h)*1.1,1.5,z+Math.cos(h)*3.3-Math.sin(h)*1.1);
 cam.lookAt(x,1.0,z);R.render(S,cam);return {i:e[1],x:x,z:z,h:h,robe:p.robe,fem:p.fem,mv:p.mv};};
window.__PEDDBG=()=>PED.map(p=>{const dx=(p.B[0]-p.A[0])/p.L,dz=(p.B[1]-p.A[1])/p.L;const x=p.A[0]+dx*p.s-dz*p.side,z=p.A[1]+dz*p.s+dx*p.side;return {d:Math.hypot(x-st.x,z-st.z),x:x,z:z};});
window.__pedswing=(k=0)=>{return PED.map((p,i)=>[i,p.ph,p.mv,p.hold]).slice(0,8);};
window.__cam=(x,y,z,tx,ty,tz)=>{cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);R.render(S,cam);return 1;};
window.__ready=true;
if(!STEP){let last=performance.now();(function f(now){const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);R.render(S,cam);requestAnimationFrame(f);})(last);}
