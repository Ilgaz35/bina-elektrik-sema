import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {textures,sprig,relief,flat} from './textures.js'
import {H,walls,nets,board,data,main,com,available,flows,length} from './plan.js'
let seed=833;const r=()=> (seed=seed*16807%2147483647)/2147483647
const pi=Math.PI,V=(...a)=>new T.Vector3(...a)
export async function create(scene,stage=async()=>{}){
const load=new T.TextureLoader(),maps=await Promise.all(ASSETS.map(a=>load.loadAsync(a)))
maps.forEach(t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8})
let [day,night,stone,wood,marble,oak,tile,grass]=maps
for(let t of [day,night])t.mapping=T.EquirectangularReflectionMapping
const blank=flat()
let m=(color,map=null,roughness=.76,metalness=0,opt={})=>new T.MeshStandardMaterial({color,map:map||blank.map,normalMap:blank.normalMap,roughness,metalness,...opt})
const basic=(color,opt)=>new T.MeshBasicMaterial({color,...opt})
await stage(.12)
const X=textures();await stage(.28)
const hdr=(c,k)=>new T.Color(c).multiplyScalar(k)
// tile: [bir karonun metre cinsinden boyu, damar yönü parçanın uzun kenarını izlesin mi]
const pbr=(color,tex,tile,grain,roughness,metalness=0,ns=1,opt={})=>{let a=new T.MeshStandardMaterial({color,roughness,metalness,...tex,...opt});if(tex.normalMap)a.normalScale.set(ns,ns);a.userData.tile=[tile,grain];return a}
const photo=(color,map,tile,roughness,bump=1.2,opt={})=>pbr(color,{map,normalMap:relief(map.image,bump*1.6)},tile,false,roughness,0,1,opt)
let wall=pbr(0xfdf9f2,X.plaster,1.5,false,.9,0,.5),cream=photo(0xfff6eb,stone,3,.86,2),walnut=pbr(0xffffff,X.walnut,1.25,true,.46,0,.55),teak=pbr(0xe2d2bf,X.oak,1.3,true,.55,0,.6),trav=photo(0xfffaf0,marble,2.6,.62,1.6),calac=pbr(0xffffff,X.marble,2.3,false,.16),floor=photo(0xe9dccd,oak,2.9,.4,.9),slate=photo(0xc9c0b5,tile,2.6,.6,1.6),porcelain=pbr(0xffffff,X.porcelain,1.2,false,.34,0,.7),soil=m(0x28211a,null,1),grassM=photo(0xa9bf84,grass,2.4,.95,3)
cream.color.multiplyScalar(1.23)
let dark=m(0x24221f,null,.4,.6),iron=m(0x16191a,null,.34,.6),gold=pbr(0xb58a55,X.steel,.4,true,.3,.95,.4),steel=pbr(0xc3c7ca,X.steel,.5,true,.3,.95,.4),chrome=m(0xe4e8ea,null,.07,1),greige=m(0xb3a797,null,.6),lacquer=m(0xd9d0c1,null,.38),ivory=m(0xeee6d8,null,.55),white=m(0xf7f6f2,null,.42),ceramic=m(0xfbfaf7,null,.09),green=m(0x4f6b3c,null,.5,0,{side:T.DoubleSide}),sage=m(0x6f8154,null,.55,0,{side:T.DoubleSide}),coal=m(0x232426,null,.5,.1),rubber=m(0x15161a,null,.85),copper=m(0xc77b4a,null,.28,1),red=m(0xc33a2c,null,.5),blue=m(0x2e63b8,null,.5)
let boucle=pbr(0xf1ebe1,X.boucle,.25,false,.97,0,.75),linen=pbr(0xe2d6c3,X.linen,.3,false,.94,0,.8),drapeM=pbr(0xeee7da,X.linen,.34,false,.95,0,.6,{side:T.DoubleSide}),sheetM=pbr(0xffffff,X.canvas,.3,false,.9,0,.45,{side:T.DoubleSide}),duvet=pbr(0xe9e2d4,X.linen,.3,false,.93,0,.6,{side:T.DoubleSide}),throwM=pbr(0x77806a,X.boucle,.3,false,.97,0,1.2,{side:T.DoubleSide}),wool=pbr(0xe9dfcd,X.rug,.62,false,1,0,1.3),taupe=pbr(0xb9a893,X.canvas,.26,false,.92,0,.9),tan=pbr(0xb0673c,X.leather,.45,false,.5,0,.8),mossF=pbr(0x828b72,X.canvas,.24,false,.93,0,.9)
let glass=m(0x8fa3a8,null,.03,.4,{transparent:true,opacity:.24,depthWrite:false,envMapIntensity:2.6}),railing=m(0x9fb8ba,null,.04,.4,{transparent:true,opacity:.24,depthWrite:false,envMapIntensity:2}),clear=m(0xdfeaea,null,.02,.1,{transparent:true,opacity:.26,depthWrite:false,envMapIntensity:3}),tv=m(0x0b0d10,null,.09,.3),blackGlass=m(0x08090b,null,.05,.2),mirror=m(0xf2f5f5,null,.015,1)
const bedLight=basic(hdr(0xfff0d0,2.3)),led=basic(hdr(0xffd391,2)),hot=basic(hdr(0xfff0d0,2.6)),digit=basic(hdr(0x9fe8ff,1.7)),ok=basic(hdr(0x63f08c,1.8)),geo=new Map()
const group=(p)=>{let o=new T.Group();if(p)p.add(o);return o}
const site=group(scene),building=group(scene),skyDeck=group(building),base=group(),hi=group(),skin=group(),upper=group(),gnd=group(),stairs=group(),land=group(site)
let g=base
function mesh(geometry,mat,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
let obj=new T.Mesh(geometry,mat);obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.scale.set(sx,sy,sz);g.add(obj);return obj}
function cache(key,make){if(!geo.has(key))geo.set(key,make());return geo.get(key)}
function b(mat,x,y,z,w,h,d,rad=0,ry=0,rz=0,rx=0){
let geometry=cache([w,h,d,rad].join(),()=>rad?new RoundedBoxGeometry(w,h,d,rad<.02?1:3,Math.min(rad,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d))
return mesh(geometry,mat,x,y,z,rx,ry,rz)}
function cy(mat,x,y,z,rt,h,rb=rt,n=24){return mesh(cache('c'+[rt,h,rb,n],()=>new T.CylinderGeometry(rt,rb,h,n)),mat,x,y,z)}
function ball(mat,x,y,z,a,c=a,d=a,ry=0){return mesh(cache('ball',()=>new T.SphereGeometry(1,24,16)),mat,x,y,z,0,ry,0,a,c,d)}
function rod(mat,a,end,rad=.018,rt=rad,n=8){
let p=V(...a),v=V(...end).sub(p),q=p.addScaledVector(v,.5),o=cy(mat,...q,rt,v.length(),rad,n);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
// Dünya ölçeğinde kutu projeksiyonu. Doku yoğunluğu her parçada gerçek boyutuna göre aynı kalır.
function project(ge,[size,grain],sc){
let p=ge.attributes.position,n=ge.attributes.normal,uv=new Float32Array(p.count*2),dim=[0,0,0],ox=0,oy=0,k=sc||[1,1,1]
if(grain){ge.computeBoundingBox();let q=ge.boundingBox.max.clone().sub(ge.boundingBox.min);dim=[q.x*k[0],q.y*k[1],q.z*k[2]];ox=r();oy=r()}
for(let i=0;i<p.count;i+=3){
let N=[0,0,0];for(let j=0;j<3;j++){N[0]+=n.getX(i+j)/k[0];N[1]+=n.getY(i+j)/k[1];N[2]+=n.getZ(i+j)/k[2]}
N=N.map(Math.abs);let ax=N[1]>=N[0]&&N[1]>=N[2]?1:N[0]>N[2]?0:2,a=ax===0?2:0,b=ax===1?2:1
if(grain&&dim[a]>dim[b])[a,b]=[b,a]
for(let j=0;j<3;j++){let q=[p.getX(i+j)*k[0],p.getY(i+j)*k[1],p.getZ(i+j)*k[2]];uv[(i+j)*2]=q[a]/size+ox;uv[(i+j)*2+1]=q[b]/size+oy}}
ge.setAttribute('uv',new T.BufferAttribute(uv,2))}
// Ortak köşeleri birleştirir. Köşe işlem yükünü yaklaşık üçte bire indirir.
function weld(ge){
let p=ge.attributes.position.array,n=ge.attributes.normal.array,u=ge.attributes.uv.array,N=p.length/3,size=1;while(size<N*2)size*=2
let table=new Int32Array(size).fill(-1),idx=new Uint32Array(N),keep=new Uint32Array(N),c=0,near=(a,b)=>Math.abs(a-b)<4e-4
for(let i=0;i<N;i++){let a=i*3,b=i*2,h=(Math.imul(Math.round(p[a]*2e3),73856093)^Math.imul(Math.round(p[a+1]*2e3),19349663)^Math.imul(Math.round(p[a+2]*2e3),83492791))>>>0
h&=size-1;for(;;){let k=table[h];if(k<0){table[h]=c;keep[c]=i;idx[i]=c++;break}
let j=keep[k],A=j*3,B=j*2;if(near(p[a],p[A])&&near(p[a+1],p[A+1])&&near(p[a+2],p[A+2])&&n[a]*n[A]+n[a+1]*n[A+1]+n[a+2]*n[A+2]>.996&&Math.abs(u[b]-u[B])<2e-3&&Math.abs(u[b+1]-u[B+1])<2e-3){idx[i]=k;break}
h=(h+1)&(size-1)}}
let out=new T.BufferGeometry();for(let [key,src,w] of [['position',p,3],['normal',n,3],['uv',u,2]]){let d=new Float32Array(c*w);for(let i=0;i<c;i++)for(let j=0;j<w;j++)d[i*w+j]=src[keep[i]*w+j];out.setAttribute(key,new T.BufferAttribute(d,w))}
out.setIndex(new T.BufferAttribute(idx,1));return out}
function batch(root,fine){
let groups=new Map(),small=new Map()
for(let a of root.children){a.updateMatrix();let mat=a.material
let ge=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone(),t=mat.userData.tile
if(t?.[1])project(ge,t,a.scale.toArray())
ge.applyMatrix4(a.matrix);if(t&&!t[1])project(ge,t);let to=groups;if(fine){ge.computeBoundingBox();if(ge.boundingBox.getSize(V()).length()<.42)to=small}
if(!to.has(mat))to.set(mat,[]);to.get(mat).push(ge)}
root.clear()
for(let set of [groups,small])for(let [mat,list] of set){let obj=new T.Mesh(weld(mergeGeometries(list)),mat);obj.userData.fine=set===small
obj.castShadow=!mat.transparent&&!mat.isMeshBasicMaterial;obj.receiveShadow=true;root.add(obj)}
}
function canvasMap(draw,w=128,h=128){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const fall=canvasMap(ctx=>{let grad=ctx.createRadialGradient(64,64,0,64,64,64);for(let [p,a] of [[0,1],[.32,.64],[.68,.18],[1,0]])grad.addColorStop(p,'rgba(255,255,255,'+a+')');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)})
let ao=basic(0x1d1009,{map:fall,depthWrite:false,transparent:true,opacity:.68}),glow=basic(0xffb35f,{map:fall,depthWrite:false,transparent:true,opacity:.54,blending:T.AdditiveBlending})
function blob(x,y,z,w,d,mat=ao,rx=-pi/2,ry=0){return mesh(cache('p',()=>new T.PlaneGeometry()),mat,x,y,z,rx,ry,0,w,d,1)}
function pot(x,y,z,s=1){
lathe(greige,x,y,z,[[0,0],[.17*s,0],[.2*s,.02*s],[.29*s,.46*s],[.285*s,.48*s],[.262*s,.48*s],[.25*s,.43*s]]);cy(soil,x,y+.43*s,z,.255*s,.012)
let n=s>.8?30:15
for(let i=0;i<n;i++){
let t=i*2.4,k=i/n,l=s*(.05+k*.2+r()*.05),dx=Math.sin(t)*l,dz=Math.cos(t)*l,h=(1.42-k*.72+r()*.16)*s,e=[x+dx,y+h,z+dz]
if(i%2===0||s<.8)rod(green,[x+dx*.12,y+.42*s,z+dz*.12],e,.009*s,.005*s,5)
let o=mesh(leafGeo(),i%4?green:sage,...e,-.25+k*.95+r()*.25,t,0,s*(.42+r()*.16),s*(.5+r()*.16),s*.5);o.rotation.order='YXZ'}
blob(x,y+.01,z,1.13*s,1.13*s)}
function books(x,y,z){let h=0;for(let i=0;i<3;i++){let t=[.034,.046,.028][i],w=.31-i*.02,a=[.1,.22,-.12][i]
b([coal,ivory,tan][i],x,y+h+.003,z,w,.005,.225,0,a);b(sheetM,x+.004,y+h+t/2,z,w-.012,t-.008,.213,0,a);b([coal,ivory,tan][i],x,y+h+t,z,w,.005,.225,0,a);b([coal,ivory,tan][i],x-Math.cos(a)*w/2,y+h+t/2,z+Math.sin(a)*w/2,.005,t,.225,0,a);h+=t+.005}}
function artwork(x,y,z,w,h,ang=0){
let tex=canvasMap(c=>{c.fillStyle='#ede5d4';c.fillRect(0,0,512,640)
for(let [i,col] of ['#b2b0a0','#bd7449','#262e2e','#8b8c74','#e3c2a2'].entries()){c.fillStyle=col;c.beginPath();c.ellipse([100,340,252,450,70][i],[220,210,500,493,610][i],[190,108,124,130,110][i],[170,108,286,247,252][i],i*.25,0,2*pi);c.fill()}
for(let i=0;i<17000;i++){c.fillStyle=r()>.5?'#ffffff20':'#00000015';c.fillRect(r()*512,r()*640,2,2)}},512,640)
b(walnut,x,y,z,w+.075,h+.075,.044,0,ang);b(sheetM,x+Math.sin(ang)*.004,y,z+Math.cos(ang)*.004,w+.045,h+.045,.044,0,ang)
mesh(cache('p',()=>new T.PlaneGeometry()),m(0xffffff,tex),x+Math.sin(ang)*.031,y,z+Math.cos(ang)*.031,0,ang,0,w*.86,h*.86)}
function pendant(x,y,z,s){rod(coal,[x,3.12,z],[x,y+.2,z],.004);cy(gold,x,3.115,z,.05,.022);lathe(gold,x,y+s*.86,z,[[s*.5,0],[s*.46,.035],[.022,.05],[.018,.11],[0,.112]],20);ball(x>0?bedLight:hot,x,y,z,s,s,s)}
function chair(x,z,a){put(x,0,z,a,()=>{
for(let i of [-1,1]){rod(walnut,[.235*i,0,-.225],[.2*i,.43,-.18],.013,.019,12);rod(walnut,[.225*i,0,.25],[.19*i,.45,.19],.013,.019,12)}
b(walnut,0,.415,0,.44,.035,.42,.012)
cushion(taupe,0,.472,-.01,.52,.095,.5,{e:.36,puff:.22,wr:.002,n:10})
bent(taupe,0,.735,.27,.62,.36,.055,.42,.12)
for(let i of [-1,1])rod(walnut,[.17*i,.43,.2],[.185*i,.67,.255],.011,.011,10)})
blob(x,.009,z,1.05,1.05)}
function bed(x,z,w,dir){
blob(x,.03,z+dir*1.18,w*1.7,3.1)
b(wool,x,.014,z+dir*1.5,w+1.3,.026,2.3,.012)
put(x,0,z,dir===1?0:pi,()=>{
b(coal,0,.05,1.12,w-.12,.1,1.95)
b(walnut,0,.2,1.12,w+.12,.2,2.14,.018)
b(walnut,0,.62,.035,w+1.72,1.24,.045,.01)
let n=Math.round(w/.29);for(let i=0;i<n;i++)cushion(taupe,(i-(n-1)/2)*(w+.1)/n,.83,.105,(w+.1)/n,.8,.11,{e:.2,puff:0,wr:.0015,n:8})
cushion(sheetM,0,.42,1.14,w,.3,2.04,{e:.14,puff:.02,wr:.002,n:16})
drape(duvet,0,.545,1.42,w+.03,1.46,.27,.075,x)
drape(sheetM,0,.557,.77,w+.035,.26,.25,.085,x+2)
drape(throwM,0,.565,1.86,w+.05,.5,.31,.085,x+5)
for(let k of [-1,1]){
pillow(sheetM,k*w*.24,.68,.36,w*.45,.5,.2,-1.02,k*.05)
pillow(duvet,k*w*.235,.735,.5,w*.41,.44,.18,-.84,-k*.06)}
pillow(tan,-w*.12,.735,.665,.44,.4,.15,-.62,.12);pillow(mossF,w*.15,.73,.68,.4,.36,.14,-.66,-.15)
for(let k of [-1,1]){let a=k*(w/2+.42)
b(walnut,a,.27,.29,.5,.36,.4,.012);for(let j of [0,1]){b(walnut,a,.185+j*.168,.497,.48,.158,.016,.004);b(gold,a,.25+j*.168,.508,.12,.01,.012,.003)}
b(calac,a,.462,.29,.52,.022,.42,.008);for(let i of [-1,1])rod(dark,[a+i*.2,0,.29],[a+i*.2,.1,.29],.012)
blob(a,1.34,.062,1.45,2.4,glow,0,0)}
let q=w/2+.42;books(q-.05,.475,.29);lathe(clear,-q+.12,.474,.36,[[0,0],[.03,0],[.036,.12],[.034,.12],[.028,.006],[0,.006]],20)
b(blackGlass,-q-.08,.479,.3,.075,.009,.155,.004,.3)})
for(let k of [-1,1])pendant(x+k*(w/2+.42),1.29,z+dir*.3,.11)
artwork(x,2.06,z+dir*.02,.94,1.04,dir===1?0:pi)}
g=base
b(cream,0,-.175,1,15.86,.31,10.65);b(floor,0,-.012,0,15,.024,8);b(trav,0,-.012,5.11,15.77,.024,2.22)
b(porcelain,1.83,.005,-2.72,2.36,.01,2.52)
b(porcelain,0,-.15,-4.85,6,.3,1.7);b(trav,-1.4,-.15,-7.58,3.2,.3,3.84)
g=gnd;b(trav,1.6,-.15,-7.58,2.81,.3,3.84)
g=gnd;b(teak,-.55,2.86,-9.79,2.38,.16,1.31);b(led,-.55,2.77,-10.24,2.14,.026,.037);for(let x of [-1.26,.15])b(dark,x,1.42,-9.5,.084,2.84,.185);g=upper;b(railing,-.56,.52,-9.5,1.39,1.04,.03);b(iron,-.56,1.08,-9.5,1.39,.058,.05)
g=stairs
for(let i=0;i<10;i++)for(let j=0;j<2;j++){
let h=H/20*(i+1+j*10),z=j?-8.22+.27*i:-5.785-.27*i,x=j?2.25:.94
b(cream,x,h-.115,z,1.23,.23,.27);b(dark,x,h+.004,z,1.24,.019,.282)
if(i%2===0)rod(iron,[j?1.619:1.56,h,z],[j?1.619:1.56,h+.96,z],.022)}
b(trav,1.59,H/2-.13,-8.85,2.61,.26,1.28)
for(let j=0;j<2;j++)rod(iron,[j?1.619:1.56,H/20*(1+j*10)+.96,j?-8.22:-5.785],[j?1.619:1.56,H/20*(10+j*10)+.96,j?-5.79:-8.215],.034)
for(let [x,z,X,Z,k] of walls){
let side=x===X,dx=X-x,dz=Z-z,len=Math.abs(dx+dz),th=k==='e'?.22:.15
let part=(ma,y,h,t=th)=>b(ma,(x+X)/2,y,(z+Z)/2,dx||t,h,dz||t)
if(k==='w'||k==='d'||k==='exit'){
g=hi;part(iron,3.05,.18,.14)
if(k!=='w')continue
g=skin;part(glass,1.5,2.98,.022);part(dark,.058,.116,.126)
let n=Math.ceil(len/1.49)
for(let i=0;i<=n;i++)b(iron,x+dx*i/n,1.5,z+dz*i/n,side?.125:.066,3,side?.066:.125)
if(z>=-4)for(let end of [0,1]){let cw=Math.min(.62,len*.27),o=side?Math.sign(x)*-.23:Math.sign(z)*-.23,t=end?len-.05-cw:.05
curtain(drapeM,side?x+o:x+dx/len*t,side?z+dz/len*t:z+o,dx/len,dz/len,cw)
rod(dark,side?[x+o,2.965,z+.03]:[x+.03,2.965,z+o],side?[x+o,2.965,Z-.03]:[X-.03,2.965,z+o],.011)}
continue}
if(k==='h'){
g=hi;part(walnut,2.338,.088,.2);part(wall,2.76,.77)
g=base
for(let i of [0,1])b(walnut,x+i*dx,1.16,z+i*dz,side?.2:.066,2.32,side?.066:.2)
continue}
for(let j=0;j<2;j++){
g=j?hi:base;part(k==='e'?cream:wall,j?2.12:.55,j?2.04:1.1)
if(!j)part(greige,.048,.094,th+.025)
}}
g=base
b(steel,-2.2,1.2,-5.68,1.26,2.4,.1);b(coal,-2.2,1.15,-5.645,1.1,2.3,.05)
for(let k of [-1,1])b(steel,-2.2+k*.272,1.13,-5.617,.54,2.24,.03,.004)
b(steel,-1.51,1.22,-5.562,.1,.34,.022,.008);for(let k of [0,1]){let o=cy(chrome,-1.51,1.16+k*.075,-5.548,.021,.012);o.rotation.x=pi/2;o=cy(digit,-1.51,1.16+k*.075,-5.541,.009,.004);o.rotation.x=pi/2}
b(blackGlass,-1.51,1.325,-5.55,.07,.06,.008,.003);b(digit,-1.51,1.325,-5.545,.012,.032,.002)
g=hi;b(wall,0,3.13,0,15.12,.04,8.08);b(cream,0,3.13,-4.85,6,.04,1.7);b(cream,-1.4,3.13,-7.58,3.2,.04,3.84)
g=skin
b(teak,0,3.102,5.17,15.8,.075,2.26)
for(let x=-7.7;x<=7.7;x+=.22)b(walnut,x,3.06,5.16,.012,.012,2.19)
b(dark,0,3.104,6.29,15.89,.14,.1)
b(led,0,3.052,6.07,15.54,.026,.042)
b(railing,0,.566,6.17,15.32,1.05,.026)
for(let y of [.061,1.111])b(dark,0,y,6.17,15.38,.055,.061)
for(let x=-7.66;x<7.7;x+=1.277)b(dark,x,.56,6.17,.026,1.09,.042)
for(let side of [-1,1]){
b(cream,side*7.57,1.56,4.21,.68,3.13,1.48)
b(teak,side*7.58,1.546,4.97,.56,3.08,.045)
for(let j=0;j<5;j++)b(dark,side*(7.35+j*.112),1.546,5.01,.022,3.08,.072)
b(railing,side*7.65,.56,5.53,.027,1.07,1.27)
b(dark,side*7.65,1.105,5.53,.061,.051,1.3)
for(let z of [-3.85,3.7])b(cream,side*7.68,1.57,z,.47,3.14,.77)
for(let z=-2.93;z<-1.09;z+=.183)b(teak,side*7.68,1.55,z,.41,3.1,.083,0,side*.37)
b(iron,side*7.85,3.103,1,.12,.14,10.58);b(led,side*7.72,3.016,1,.035,.022,10.29)
}
b(cream,1.4,1.56,4.67,.62,3.12,1.48)
for(let i=0;i<11;i++)b(i%3?teak:walnut,.41+i*.188,1.56,5.57,.085,3.12,.37,0,-.34)
b(dark,1.35,1.54,5.51,1.99,3.1,.045)
for(let x of [-7.18,7.18,.19,2.48]){
b(led,x,1.62,5.04,.03,2.48,.034);blob(x,1.6,5.13,1.9,3.71,glow,0)}
g=base
for(let x of [-5.85,5.85,1.37]){
b(cream,x,.256,5.809,2.63,.51,.675);b(soil,x,.52,5.809,2.46,.014,.56)}
for(let x of [-2.86,-1.12,3.37,4.35])chair(x,4.93,x===-2.86?-1.92:x===-1.12?1.92:pi)
for(let x of [-1.99,3.84]){lathe(dark,x,0,5.22,[[0,0],[.21,0],[.215,.012],[.05,.05],[.026,.12],[.026,.6]],28);lathe(calac,x,.59,5.22,[[0,0],[.34,0],[.36,.012],[.36,.03],[.35,.036],[0,.036]],44);lathe(ceramic,x+.13,.626,5.27,[[0,0],[.022,0],[.036,.05],[.033,.05],[.02,.004]],20);lathe(clear,x-.12,.626,5.14,[[0,.002],[.05,.002],[.05,.2],[.047,.2]],20);ball(hot,x-.12,.68,5.14,.02,.035,.02)}
g=skyDeck;b(cream,0,-.072,1,16.04,.501,10.82);b(dark,0,.208,1,16.06,.071,10.84);b(slate,0,.25,1,15.7,.051,10.5)
b(cream,0,-.061,-6.77,6.25,.53,5.8);b(cream,-1.4,.55,-6.95,3.08,1.05,3.97);b(dark,-1.4,1.1,-6.95,3.25,.11,4.14)

