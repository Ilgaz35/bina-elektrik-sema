import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {H,walls,nets,board,data,main,com,available,routes} from './plan.js'
let seed=833;const r=()=> (seed=seed*16807%2147483647)/2147483647
const pi=Math.PI,V=(...a)=>new T.Vector3(...a)
export async function create(scene){
const load=new T.TextureLoader(),maps=await Promise.all(ASSETS.map(a=>load.loadAsync(a)))
maps.forEach(t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4})
let [day,night,stone,wood,marble,oak,tile,grass]=maps
for(let t of [day,night])t.mapping=T.EquirectangularReflectionMapping
let m=(color,map=null,roughness=.76,metalness=0,opt={})=>new T.MeshStandardMaterial({color,map,roughness,metalness,...opt})
const basic=(color,opt)=>new T.MeshBasicMaterial({color,...opt})
let wall=m(0xfff8ed),cream=m(0xfff6eb,stone),walnut=m(0xffd7ad,wood),teak=m(0xffffff,wood),trav=m(0xfffaf0,marble),floor=m(0xffe7cc,oak,.48),slate=m(0xc9c0b5,tile),soil=m(0x28211a),grassM=m(0xb3cb8c,grass)
teak.color.multiplyScalar(2.35);cream.color.multiplyScalar(1.23)
let dark=m(0x282624,null,.37,.54),iron=m(0x141718,null,.32,.47),gold=m(0xbb8951,null,.26,.69),greige=m(0xaca092),ivory=m(0xe5dac7),white=m(0xffffff),green=m(0x63735a),tan=m(0xa66542),sage=m(0x7c8272),coal=m(0x393937),linen=m(0xcebea8),glass=m(0x8199a1,null,.08,.42,{transparent:true,opacity:.43,depthWrite:false,envMapIntensity:2.9}),railing=m(0x8eaab0,null,.06,.49,{transparent:true,opacity:.39,depthWrite:false,envMapIntensity:2.3}),tv=m(0x10151b,null,.17,.45)
const bedLight=basic(0xfff3d5),led=basic(0xffdda1),hot=basic(0xfff3d5),geo=new Map()
const group=(p)=>{let o=new T.Group();if(p)p.add(o);return o}
const site=group(scene),building=group(scene),skyDeck=group(building),base=group(),hi=group(),skin=group(),upper=group(),gnd=group(),stairs=group(),land=group(site)
let g=base
function mesh(geometry,mat,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
let obj=new T.Mesh(geometry,mat);obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.scale.set(sx,sy,sz);g.add(obj);return obj}
function cache(key,make){if(!geo.has(key))geo.set(key,make());return geo.get(key)}
function b(mat,x,y,z,w,h,d,rad=0,ry=0,rz=0,rx=0){
let geometry=cache([w,h,d,rad,mat.map?.id].join(),()=>{
let a=rad?new RoundedBoxGeometry(w,h,d,1,rad):new T.BoxGeometry(w,h,d)
if(mat.map&&!rad){
let uv=a.attributes.uv,f=mat===floor?3.4:mat===grassM?3:mat===cream?4:2.6
for(let i=0;i<uv.count;i++){let face=Math.floor(i/4);uv.setXY(i,uv.getX(i)*(face<2?d:w)/f,uv.getY(i)*(face===2||face===3?d:h)/f)}
}return a})
return mesh(geometry,mat,x,y,z,rx,ry,rz)}
function cy(mat,x,y,z,rt,h,rb=rt,n=24){return mesh(cache('c'+[rt,h,rb,n],()=>new T.CylinderGeometry(rt,rb,h,n)),mat,x,y,z)}
function ball(mat,x,y,z,a,c=a,d=a,ry=0){return mesh(cache('ball',()=>new T.SphereGeometry(1,12,8)),mat,x,y,z,0,ry,0,a,c,d)}
function rod(mat,a,end,rad=.018,rt=rad,n=8){
let p=V(...a),v=V(...end).sub(p),q=p.addScaledVector(v,.5),o=cy(mat,...q,rt,v.length(),rad,n);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function batch(root){
let groups=new Map()
for(let a of root.children){a.updateMatrix();let mat=a.material;if(!groups.has(mat))groups.set(mat,[])
let ge=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone()
ge.applyMatrix4(a.matrix);groups.get(mat).push(ge)}
root.clear()
for(let [mat,list] of groups){let obj=new T.Mesh(mergeGeometries(list),mat)
obj.castShadow=!mat.transparent&&!mat.isMeshBasicMaterial;obj.receiveShadow=true;root.add(obj)}
}
function canvasMap(draw,w=128,h=128){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const fall=canvasMap(ctx=>{let grad=ctx.createRadialGradient(64,64,0,64,64,64);for(let [p,a] of [[0,1],[.32,.64],[.68,.18],[1,0]])grad.addColorStop(p,'rgba(255,255,255,'+a+')');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)})
let ao=basic(0x1d1009,{map:fall,depthWrite:false,transparent:true,opacity:.68}),glow=basic(0xffb35f,{map:fall,depthWrite:false,transparent:true,opacity:.54,blending:T.AdditiveBlending})
function blob(x,y,z,w,d,mat=ao,rx=-pi/2,ry=0){return mesh(cache('p',()=>new T.PlaneGeometry()),mat,x,y,z,rx,ry,0,w,d,1)}
function pot(x,y,z,s=1){
cy(greige,x,y+.24*s,z,.285*s,.48*s,.19*s);cy(soil,x,y+.48*s,z,.26*s,.01)
for(let i=0;i<17;i++){
let t=i*2.4,l=s*(.21+r()*.31),dx=Math.sin(t)*l,dz=Math.cos(t)*l,h=(.66+r()*.8)*s
rod(green,[x,y+.35*s,z],[x+dx,y+h,z+dz],.008*s)
let o=ball(i%3?green:sage,x+dx,y+h,z+dz,.085*s,.23*s,.042*s,t);o.rotation.z=.62}
blob(x,y+.01,z,1.13*s,1.13*s)}
function books(x,y,z){for(let i=0;i<3;i++)b([coal,ivory,tan][i],x,y+i*.045+.023,z,.35,.045,.23,0,i*.18)}
function artwork(x,y,z,w,h,ang=0){
let tex=canvasMap(c=>{c.fillStyle='#ede5d4';c.fillRect(0,0,512,640)
for(let [i,col] of ['#b2b0a0','#bd7449','#262e2e','#8b8c74','#e3c2a2'].entries()){c.fillStyle=col;c.beginPath();c.ellipse([100,340,252,450,70][i],[220,210,500,493,610][i],[190,108,124,130,110][i],[170,108,286,247,252][i],i*.25,0,2*pi);c.fill()}
for(let i=0;i<17000;i++){c.fillStyle=r()>.5?'#ffffff20':'#00000015';c.fillRect(r()*512,r()*640,2,2)}},512,640)
b(dark,x,y,z,w+.055,h+.055,.05,0,ang)
mesh(cache('p',()=>new T.PlaneGeometry()),m(0xffffff,tex),x+Math.sin(ang)*.031,y,z+Math.cos(ang)*.031,0,ang,0,w,h)}
function pendant(x,y,z,s){rod(dark,[x,3.14,z],[x,y,z],.009);cy(gold,x,y+.14,z,.039,.2);ball(x>0?bedLight:hot,x,y,z,s,s,s)}
function chair(x,z,a){
for(let i of [-1,1])for(let j of [-1,1])rod(dark,[x+.22*i,0,z+.22*j],[x+.18*i,.44,z+.18*j],.021)
b(greige,x,.45,z,.54,.12,.52,.053,a)
b(walnut,x+.23*Math.sin(a),.665,z+.23*Math.cos(a),.56,.45,.092,.045,a)
blob(x,.009,z,1.05,1.05)}
function bed(x,z,w,dir){
blob(x,.023,z+dir*1.18,w*1.8,3.27)
b(linen,x,.018,z+dir*1.45,w+1.38,.027,2.33)
b(walnut,x,.22,z+dir*1.13,w+.13,.38,2.16,.042)
for(let i=-3;i<=3;i++)b(greige,x+i*w/5,.67,z+dir*.1,w/5-.013,1.32,.13,.054)
b(white,x,.52,z+dir*1.18,w,.32,2.05,.118)
b(ivory,x,.695,z+dir*1.54,w+.11,.21,1.47,.1)
b(sage,x,.785,z+dir*1.91,w+.135,.123,.62,.055)
for(let k of [-1,1]){
b(white,x+k*w*.24,.8,z+dir*.48,w*.46,.22,.52,.107,k*.08,0,dir*.23)
b(tan,x+k*w*.215,.89,z+dir*.66,w*.37,.36,.19,.09,k*.03,0,-dir*.22)
let a=x+k*(w/2+.42);cy(walnut,a,.26,z+dir*.45,.27,.5);pendant(a,1.29,z+dir*.45,.123)
blob(a,1.34,z+dir*.017,1.45,2.4,glow,0,dir===1?0:pi)}
artwork(x,2.06,z+dir*.055,.94,1.04,dir===1?0:pi)}
g=base
b(cream,0,-.175,1,15.86,.31,10.65);b(floor,0,-.012,0,15,.024,8);b(trav,0,-.012,5.11,15.77,.024,2.22)
b(slate,1.83,.005,-2.72,2.36,.01,2.52)
b(trav,0,-.15,-4.85,6,.3,1.7);b(trav,-1.4,-.15,-7.58,3.2,.3,3.84)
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
if(z>=-4)for(let end of [0,1])for(let i=0;i<12;i++){
let u=end?1-(.08+i*.046)/len:(.08+i*.046)/len
b(i%2?linen:ivory,x+dx*u-(side?Math.sign(x)*(.22+i%2*.045):0),1.49,z+dz*u-(side?0:Math.sign(z)*(.22+i%2*.045)),side?.075:.054,2.93,side?.054:.075,.016)}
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
b(dark,-2.2,1.18,-5.68,1.2,2.36,.08)
for(let k of [-1,1])b(greige,-2.2+k*.275,1.15,-5.62,.54,2.29,.055)
b(iron,-1.51,1.27,-5.53,.095,.29,.025);b(led,-1.51,1.3,-5.51,.05,.05,.01)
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
for(let x of [-1.99,3.84]){cy(dark,x,.3,5.22,.077,.6,.215);cy(trav,x,.61,5.22,.356,.053)}
g=skyDeck;b(cream,0,-.072,1,16.04,.501,10.82);b(dark,0,.208,1,16.06,.071,10.84);b(slate,0,.25,1,15.7,.051,10.5)
b(cream,0,-.061,-6.77,6.25,.53,5.8);b(cream,-1.4,.55,-6.95,3.08,1.05,3.97);b(dark,-1.4,1.1,-6.95,3.25,.11,4.14)

