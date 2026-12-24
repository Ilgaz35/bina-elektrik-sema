let leaves=[],tones=[]
const leafMat=m(0xffffff,null,.81,0,{vertexColors:true,side:T.DoubleSide})
function bush(x,y,z,w,h,d,count,col,len=.134){
let base=new T.Color(col)
for(let i=0;i<count;i++){
let a=2*pi*r(),b=r()*2-1,t=Math.sqrt(1-b*b),u=Math.cbrt(r()),dx=Math.sin(a)*t,dz=Math.cos(a)*t
let X=x+w*dx*u,Y=y+h*b*u,Z=z+d*dz*u
let l=len*(.55+r()*.83),k=.39*l,c=base.clone().multiplyScalar((.42+r()*.64)*(.9+b*.51))
let xe=X+dx*l,ye=Y+l*(b+.39),ze=Z+dz*l
leaves.push(X-k*dz,Y,Z+k*dx,X+k*dz,Y+k*.38,Z-k*dx,xe,ye,ze)
tones.push(c.r*.52,c.g*.52,c.b*.52,c.r,c.g,c.b,c.r*1.4,c.g*1.4,c.b*1.4)
}}
function foliage(root){
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(leaves,3));geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));geo.computeVertexNormals()
let obj=new T.Mesh(geo,leafMat);obj.receiveShadow=obj.castShadow=true;root.add(obj);leaves=[];tones=[]}
for(let x of [-5.85,5.85,1.37])for(let j=-5;j<=5;j++){
let X=x+j*.226,size=r()*.21+.16
bush(X,.598,5.8,.2,size,.23,211,j%3?0x779447:0xb8bf6c,.095)
if(j%3!==0)for(let i=0;i<r()*7+2;i++)bush(X+.042*Math.sin(i),.553-i*.102,6.184,.078,.109,.066,40,0x82944c,.076)}
foliage(base)
let levels=[]
for(let f=0;f<4;f++){
let root=group(building);root.position.y=f*H
let low=base.clone(),ceil=hi.clone(),ext=skin.clone(),st=f<3?stairs.clone():group(),lights=group(root)
for(let part of [low,ext])for(let obj of part.children)if([hot,led,glow,bedLight].includes(obj.material)){obj.userData.lamp=obj.material;obj.material=obj.material.clone()}
root.add(low,ceil,ext,st,f?upper.clone():gnd.clone())
let bulbs=[]
for(let a of available(f).filter(a=>a.k===0||a.id==='O1')){
g=group(lights)
for(let [x,z,y,k] of a.nodes)if(k==='L'){
cy(hot,x,3.032,z,.077,.017)
blob(x,3.014,z,.93,.93,glow)
blob(x,.042,z,3.7,3.7,glow)}
batch(g);bulbs.push([g,a.id])}
levels.push({root,low,ceil,ext,st,lights,bulbs})
}
g=land
b(grassM,0,-.498,0,202,.3,202)
b(slate,0,-.26,-1.22,18.6,.39,18.26)
for(let side of [-1,1]){
b(trav,side*7.77,-.196,12.81,4.22,.27,10.2)
for(let i=0;i<14;i++)b(cream,side*8.77,-.187,-10+i*1.26,1.72,.292,1.21)
b(cream,side*5.65,-.202,12.53,.23,.33,9.41)
for(let i=0;i<5;i++){let z=8.52+i*1.98,x=side*9.24
b(iron,x,.294,z,.159,.72,.159);b(led,x,.535,z,.166,.137,.166);blob(x,-.046,z,1.08,1.49,glow)}
for(let i=0;i<2;i++){let z=10.34+i*3.48,x=side*7.194
for(let a of [-1,1])b(dark,x+a*.37,.162,z,.083,.342,1.959)
b(walnut,x,.294,z,.94,.138,2.23)
b(ivory,x,.426,z+.378,.898,.17,1.429,.069)
b(ivory,x,.633,z-.693,.898,.173,.876,.073,0,0,.53)
}}
for(let z of [7.68,17.38])b(cream,0,-.19,z,11.51,.302,.432)
b(trav,0,-.222,18.33,19.79,.309,1.64)
b(trav,0,-.058,6.788,16.06,.101,.789)
b(led,0,-.052,7.19,15.964,.025,.026)
for(let i=0;i<9;i++)b(trav,-.6,-.258,-10.63-i*1.35,3.24,.29,1.201)
for(let i=0;i<2;i++)b(cream,-.6,-.149,-9.72-i*.395,3.61,.24-i*.084,.43)
function tree(x,z,s){
let col=r()>.5?0x6c8135:0x849655
rod(walnut,[x,-.4,z],[x+.16*s,2.49*s,z],s*.168,s*.079)
for(let j=0;j<12;j++){
let t=j*2.4,d=(.45+1.36*r())*s,X=x+d*Math.cos(t),Z=z+d*Math.sin(t),Y=s*(3.13+r()*2.04)
rod(walnut,[x+.112*s,s*1.62,z],[X,Y,Z],.066*s,.017*s)
for(let i=0;i<3;i++){
let A=X+(r()-.5)*1.77*s,B=Y+(r()-.5)*1.41*s,C=Z+(r()-.5)*1.77*s
rod(walnut,[X,Y,Z],[A,B,C],.024*s,.009*s)
bush(A,B,C,.764*s,.608*s,.768*s,260,col,.139*s)}
}
blob(x,-.339,z,6*s,6*s)}
for(let side of [-1,1]){
for(let i=0;i<10;i++){
let x=(12.7+r()*2+(side===-1?Math.max(0,i-4)*1.33:0))*side,z=-13+i*3.26,s=1.7+r()*2.67
if(i%3===1)tree(x,z,1.16+r()*.764)
else {for(let j=0;j<6;j++)bush(x,s*.122+j*.314*s,z,.612-j*.063,s*.448,.56-j*.06,575,0x445c31,.144)}
}
for(let i=0;i<140;i++){
let x=side*(9.94+r()*1.94),z=-9+r()*28
bush(x,.036,z,.473,.15+r()*.64,.499,230,i%2?0x99a644:0x6a863f,.156)}
for(let i=0;i<7;i++)tree(side*(21+r()*8),i*6-18,1.59+r()*.62)
for(let i=0;i<58;i++)bush(side*(1.9+r()*7.94),.066,-10.8-r()*1.3,.6,.55,.51,195,0x9aab58,.179)
}
for(let i=0;i<7;i++)tree(i*5-15,-18,1.54+r())
batch(land);foliage(land)
let water=new Reflector(new T.PlaneGeometry(11.09,9.35),{color:0x539fba,textureWidth:1024,textureHeight:640,clipBias:.003,multisample:0})
water.rotation.x=-pi/2;water.position.set(0,-.118,12.535);site.add(water)
water.material.fragmentShader=water.material.fragmentShader.replace('texture2DProj( tDiffuse, vUv )','texture2DProj( tDiffuse, vUv + vec4(.028*sin(vUv.x*43.+vUv.y*24.),.037*cos(vUv.y*71.+sin(vUv.x*25.))+.019*sin(vUv.x*139.+vUv.y*37.),0.,0.) )').replace('blendOverlay( base.rgb, color )','mix(blendOverlay( base.rgb, color ),color,.27)')
let hemi=new T.HemisphereLight(0xfff9ec,0xd6bda8,1.2),sun=new T.DirectionalLight(0xffdfb0,3),rim=new T.DirectionalLight(0xc5e1ff,.4)
sun.position.set(-21,14,19);rim.position.set(20,15,-9)
scene.add(sun,hemi,rim);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.5,far:66});sun.shadow.normalBias=.023;sun.shadow.bias=-.00017;sun.shadow.radius=2
let clock={value:1},power={value:new T.Vector4(1,1,1,1)},p2={value:power.value.clone()},p3={value:power.value.clone()}
let seen=new Set()
building.traverse(o=>{
let mat=o.material;if(!mat?.isMeshStandardMaterial||mat.transparent||seen.has(mat))return;seen.add(mat)
mat.onBeforeCompile=sh=>{
Object.assign(sh.uniforms,{uLight:clock,uOn:power,uTwo:p2,uThree:p3})
sh.vertexShader='varying vec3 wp;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;')
sh.fragmentShader='varying vec3 wp;uniform float uLight;uniform vec4 uOn,uTwo,uThree;\n'+sh.fragmentShader.replace('#include <opaque_fragment> ', '#include <opaque_fragment>').replace('#include <opaque_fragment>',`
vec3 P=wp; int fl=int(clamp(floor((P.y+.05)/3.45),0.,3.));
P.y-=float(fl)*3.45;
vec2 p=P.xz;
float inside=step(p.y,4.04)*step(-4.01,p.y)*step(abs(p.x),7.55);
float h=P.y;
float ao=.68+.32*smoothstep(.0,.45,h);
ao*=1.-.16*smoothstep(2.65,3.14,h);
float room=step(1.4,p.x)+step(p.y,-1.35)*step(-2.,p.x);
float act=room>.1?uTwo[fl]:uOn[fl];
if(p.y< -1.44&&p.x>.65&&p.x<3.)act=uThree[fl];
vec2 nearL=vec2(mod(p.x+1.6,3.2)-1.6,mod(p.y+.1,3.3)-1.65);
float falloff=exp(-dot(nearL,nearL)*.72);
float terra=step(4.,p.y)*step(p.y,6.36)*step(abs(p.x),7.96);
float edge=exp(-abs(p.y-6.07)*4.)*smoothstep(2.55,3.06,h);
float warm=inside*act*(.164+.56*falloff+.49*exp(-abs(p.y+3.52)*3.))+
terra*uThree[fl]*(.23+.94*falloff+edge*1.8);
float stripe=abs(abs(p.x)-7.18); stripe=min(stripe,min(abs(p.x-.19),abs(p.x-2.48)));
warm+=terra*uThree[fl]*exp(-stripe*3.6)*exp(-abs(h-1.62)*.78);
float nearWall=min(min(abs(abs(p.x)-7.4),abs(abs(p.y)-3.91)),min(length(max(abs(p-vec2(1.4,2.))-vec2(.085,2.),0.)),length(max(abs(p-vec2(4.45,0.))-vec2(3.,.07),0.))));
float contact=exp(-nearWall*6.)*(1.-smoothstep(.0,.23,h)+smoothstep(2.82,3.1,h));
float under=length(max(abs(p-vec2(-4.8,-1.36))-vec2(1.51,.365),0.));
under=min(under,length(max(abs(p-vec2(-4.9,-3.64))-vec2(2.44,.49),0.)));
under=min(under,length(max(abs(p-vec2(-2.54,1.98))-vec2(.61,1.49),0.)));
under=min(under,length(max(abs(p-vec2(4.91,1.21))-vec2(1.02,1.04),0.)));
under=min(under,length(max(abs(p-vec2(5.41,-1.21))-vec2(.71,1.04),0.)));
float corners=min(length(p-vec2(-2.,-4.)),min(length(p-vec2(.65,-4.)),length(p-vec2(1.4,.0))));
ao*=1.-.53*exp(-under*6.)*(1.-smoothstep(.08,.34,h));
ao*=1.-.4*contact-.21*exp(-corners*4.);
outgoingLight*=mix(1.,ao,step(.0,h)*step(h,3.14));
outgoingLight+=diffuseColor.rgb*vec3(1.,.618,.29)*warm*uLight;
#include <opaque_fragment>`)
}})
let lines=group(scene),pieces=[],spine=group(scene)
function wire(root,paths,color,id,idx){
g=group(root);let ma=basic(color,{depthTest:false,depthWrite:false,transparent:true})
for(let path of paths)for(let i=1;i<path.length;i++){
let A=path[i-1],B=path[i],u=[A[0],A[2],A[1]],v=[B[0],B[2],B[1]]
if(V(...u).distanceTo(V(...v))>.001)rod(ma,u,v,id?.026:.041)
}
if(id)for(let [x,z,y] of nets[idx].nodes)ball(ma,x,y,z,.099)
batch(g);g.children.forEach(o=>o.renderOrder=90+idx)
pieces.push({g,ma,id,idx})}
nets.forEach((a,i)=>wire(lines,routes(a),a.color,a.id,i))
wire(spine,[[[-4.04,-5.23,-1.07],[-4.04,-5.23,.378],[-1.55,-5.23,.378],[-1.55,-4.18,.378],[-1.55,-4.18,1.35]]],0xa7d866,null,1)
let feed=[[-3.68,-6.4,-.26],[-3.68,-4.53,-.26],[-1.55,-4.53,-.26],main],shaft=[-.0,-4.36,1.35]
wire(spine,[feed,[main,shaft,[0,-4.36,3*H+1.54]]],0xffb952,null,1)
for(let f=0;f<4;f++){
let y=H*f+1.54
wire(spine,[[[0,-4.36,y],[.42,-4.36,y],[.42,-3.82,y]]],0xffb952,null,f+2)
wire(spine,[[[-1.64,-4.66,.29],[-1.64,-4.66,H*f+.82],[.41,-4.66,H*f+.82],[.41,-3.82,H*f+.82]]],0x947ced,null,f+12)
wire(spine,[[[-1.88,-4.16,.46],[-1.88,-4.16,H*f+1.56]]],0xdf609e,null,f+18)
wire(spine,[[main,[-2.8,-4.18,1.35],[-2.8,-4.18,y],[-2.8,-4.72,y]]],0x35b995,null,f+6)}
const set=(mode,f,dusk,circuit,disabled)=>{
let electric=mode===3,all=electric&&circuit==='B',cut=mode===1||electric,walk=mode===2
site.visible=!cut;skyDeck.visible=!cut;lines.visible=electric&&!all;spine.visible=all;lines.position.y=f*H
for(let {g,ma,id,idx} of pieces)if(id){
g.visible=available(f).includes(nets[idx]);ma.opacity=circuit==='*'||circuit===id?1:.049;g.children[0].renderOrder=circuit===id?150:90+idx}
levels.forEach(({root,ceil,ext,st,lights,bulbs},i)=>{
root.visible=all||!cut||i===f;ceil.visible=ext.visible=lights.visible=!cut;st.visible=!all
for(let [o,k] of bulbs)o.visible=!disabled.has(i+k)
for(let part of [levels[i].low,ext])for(let obj of part.children)if(obj.userData.lamp){
let on=!disabled.has(i+(part===ext?'A3':[glow,bedLight].includes(obj.userData.lamp)?'A2':'A1'))
obj.material.color.copy(obj.userData.lamp.color).multiplyScalar(on?1:.19)
obj.visible=on||obj.userData.lamp!==glow
}
for(let [j,u] of [power,p2,p3].entries())u.value.setComponent(i,disabled.has(i+'A'+(j+1))?0:1)
})
clock.value=cut?.34:dusk?1.04:.51
scene.background=cut?new T.Color(electric?'#1c282e':'#e6e4dc'):dusk?night:day
scene.backgroundRotation.y=1.74;scene.environmentRotation.y=1.74;scene.backgroundIntensity=dusk?.31:.91;scene.environment=dusk?night:day;scene.environmentIntensity=cut?.55:dusk?.24:.46
hemi.intensity=cut?1.53:dusk?.36:.98
sun.intensity=cut?1.28:dusk?.57:2.86;sun.color.set(dusk&&!cut?0xbcd3ff:0xffe2ba)
rim.intensity=dusk&&!cut?.25:.55;glow.opacity=dusk?.54:.25
}
return {set,levels,water}
}
