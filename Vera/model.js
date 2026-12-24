await stage(.55)
let leaves=[],tones=[],norms=[],uvs=[]
const cardMat=kind=>m(0xffffff,sprig(kind),.72,0,{vertexColors:true,side:T.DoubleSide,alphaTest:.42})
const leafMat=cardMat('leaf'),farLeaf=new T.MeshLambertMaterial({map:leafMat.map,vertexColors:true,side:T.DoubleSide,alphaTest:.42}),bladeMat=new T.MeshLambertMaterial({map:sprig('grass'),vertexColors:true,side:T.DoubleSide,alphaTest:.42})
function card(c,a,b,n,col,k=.62){
for(let [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
leaves.push(c[0]+a[0]*(i-.5)+b[0]*(j-.5),c[1]+a[1]*(i-.5)+b[1]*(j-.5),c[2]+a[2]*(i-.5)+b[2]*(j-.5));uvs.push(i,j);norms.push(...n);let q=j?1.12:k;tones.push(col.r*q,col.g*q,col.b*q)}}
// Yaprak kümeleri: normal vektörleri taç merkezinden dışa bakar, ışık hacimsel dağılır.
function bush(x,y,z,w,h,d,count,col,len=.134){
let base=new T.Color(col),S=len*4.3
for(let i=0;i<count*.24;i++){
let a=2*pi*r(),b=r()*2-1,t=Math.sqrt(1-b*b),u=Math.pow(r(),.42),n=V(Math.sin(a)*t,b,Math.cos(a)*t)
let up=V(r()-.5,.75+r()*.6,r()-.5).addScaledVector(n,.75).normalize(),sd=V(r()-.5,r()-.5,r()-.5).cross(up).normalize(),k=S*(.7+r()*.6)
let c=base.clone().multiplyScalar((1.05+r()*.75)*(.5+.5*u)*(.88+b*.24));c.r*=.9+r()*.25
n.y+=.35;n.normalize();card([x+w*n.x*u,y+h*b*u,z+d*n.z*u],sd.multiplyScalar(k).toArray(),up.multiplyScalar(k).toArray(),n.toArray(),c)}}
function tuft(x,y,z,s,col){let c=new T.Color(col).multiplyScalar(.7+r()*.5),a=r()*pi;for(let k of [0,pi/2])card([x,y+s*.42,z],[Math.cos(a+k)*s*1.5,0,Math.sin(a+k)*s*1.5],[(r()-.5)*.2*s,s*.9,(r()-.5)*.2*s],[0,1,0],c,.5)}
function foliage(root,mat=leafMat){
let geo=new T.BufferGeometry();for(let [k,a,n] of [['position',leaves,3],['color',tones,3],['normal',norms,3],['uv',uvs,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,n))
let obj=new T.Mesh(geo,mat);obj.receiveShadow=true;obj.castShadow=mat!==bladeMat;root.add(obj);leaves=[];tones=[];norms=[];uvs=[]}
for(let x of [-5.85,5.85,1.37])for(let j=-5;j<=5;j++){
let X=x+j*.226,size=r()*.21+.16
bush(X,.598,5.8,.2,size,.23,211,j%3?0x779447:0xb8bf6c,.095)
if(j%3!==0)for(let i=0;i<r()*7+2;i++)bush(X+.042*Math.sin(i),.553-i*.102,6.184,.078,.109,.066,40,0x82944c,.076)}
foliage(base)
let levels=[]
for(let f=0;f<4;f++){
let root=group(building);root.position.y=f*H;root.scale.z=1+f*1e-4
let low=base.clone(),ceil=hi.clone(),ext=skin.clone(),st=f<3?stairs.clone():group(),lights=group(root)
for(let part of [low,ext])for(let obj of part.children)if([hot,led,glow,bedLight].includes(obj.material)){obj.userData.lamp=obj.material;obj.material=obj.material.clone()}
ceil.scale.x=ext.scale.x=1+1e-4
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
b(grassM,0,-.498,0,320,.3,320)
b(slate,0,-.26,-1.22,18.6,.39,18.26)
for(let side of [-1,1]){
b(trav,side*7.77,-.196,12.81,4.22,.27,10.2)
for(let i=0;i<14;i++)b(cream,side*8.77,-.187,-10+i*1.26,1.72,.292,1.21)
b(cream,side*5.65,-.202,12.53,.23,.33,9.41)
for(let i=0;i<5;i++){let z=8.52+i*1.98,x=side*9.24
b(iron,x,.294,z,.159,.72,.159);b(led,x,.535,z,.166,.137,.166);blob(x,-.046,z,1.08,1.49,glow)}
for(let i=0;i<2;i++){let z=10.34+i*3.48,x=side*7.194
put(x,-.06,z,0,()=>{for(let k of [-1,1]){b(teak,k*.36,.27,.1,.045,.07,1.96,.008);for(let q of [-.75,.85])b(teak,k*.36,.12,q,.05,.24,.06,.008)}
for(let j=0;j<15;j++)b(teak,0,.305,-.1+j*.077,.68,.018,.055,.004)
cushion(sheetM,0,.365,.42,.66,.1,1.26,{e:.2,puff:.1,wr:.003,n:14});cushion(sheetM,0,.56,-.52,.66,.1,.82,{e:.2,puff:.1,wr:.003,rx:.62,n:14})
pillow(tan,0,.78,-.68,.44,.24,.13,-.95);b(boucle,0,.425,.86,.5,.02,.34,.008)})
blob(x,-.05,z,1.7,2.7)
}}
for(let z of [7.68,17.38])b(cream,0,-.19,z,11.51,.302,.432)
b(trav,0,-.222,18.33,19.79,.309,1.64)
b(trav,0,-.058,6.788,16.06,.101,.789)
b(led,0,-.052,7.19,15.964,.025,.026)
for(let side of [-1,1])for(let i=0;i<1;i++){let x=side*8.55,z=12.05;cy(coal,x,-.02,z,.3,.08);rod(teak,[x,0,z],[x,2.55,z],.026,.022,14);lathe(drapeM,x,2.22,z,[[1.55,0],[1.5,.05],[.8,.26],[0,.42]],8);for(let j=0;j<8;j++){let a=j*pi/4;rod(teak,[x,2.6,z],[x+Math.cos(a)*1.48,2.24,z+Math.sin(a)*1.48],.009)}}
for(let i=0;i<9;i++)b(trav,-.6,-.258,-10.63-i*1.35,3.24,.29,1.201)
for(let i=0;i<2;i++)b(cream,-.6,-.149,-9.72-i*.395,3.61,.24-i*.084,.43)
const bark=pbr(0x9a8a78,X.walnut,.5,true,.95,0,2.4)
function tree(x,z,s,lod=1){
let col=r()>.5?0x7f9a4a:0x92a75c,lean=.16*s
tube(bark,[[x,-.45,z],[x+lean*.1,.7*s,z+.03*s],[x+lean*.7,1.6*s,z-.02*s],[x+lean,2.6*s,z]],.105*s,9);cy(bark,x,-.25,z,.12*s,.35*s,.21*s,12)
for(let j=0;j<12;j++){
let t=j*2.4,d=(.4+1.3*r())*s,X=x+d*Math.cos(t),Z=z+d*Math.sin(t),Y=s*(3.0+r()*2.1)
tube(bark,[[x+lean*.8,s*(1.7+j*.06),z],[(x+X)/2,s*1.7+(Y-s*1.7)*.62,(z+Z)/2],[X,Y,Z]],.03*s,6,7)
for(let i=0;i<3;i++){
let A=X+(r()-.5)*1.7*s,B=Y+(r()-.5)*1.3*s,C=Z+(r()-.5)*1.7*s
if(lod)rod(bark,[X,Y,Z],[A,B,C],.018*s,.006*s,5)
bush(A,B,C,.8*s,.58*s,.8*s,lod?190:95,col,(lod?.112:.16)*s)}}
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
for(let i=0;i<7;i++)tree(side*(21+r()*8),i*6-18,1.59+r()*.62,0)
for(let i=0;i<58;i++)bush(side*(1.9+r()*7.94),.066,-10.8-r()*1.3,.6,.55,.51,195,0x9aab58,.179)
}
for(let i=0;i<7;i++)tree(i*5-15,-18,1.54+r(),0)
for(let i=0;i<120;i++){let a=i/120*2*pi+r()*.04,R=62+r()*22,h=3.4+r()*4;bush(Math.sin(a)*R,h*.62-.5,Math.cos(a)*R,3.8,h*.75,3.8,62,i%3?0x6f8748:0x7f9455,.52)}
batch(land);foliage(land,farLeaf)
for(let side of [-1,1])for(let i=0;i<1700;i++)tuft(side*(12.1+Math.pow(r(),1.5)*17),-.35,-9+r()*36,.13+r()*.15,i%3?0x86a052:0x9aa960)
for(let i=0;i<900;i++)tuft((r()-.5)*24,-.35,19.4+Math.pow(r(),1.6)*13,.12+r()*.14,i%3?0x86a052:0x9aa960)
foliage(land,bladeMat)
await stage(.7)
let wt={value:0},nightU={value:1}
let water=new Reflector(new T.PlaneGeometry(11.09,9.35),{textureWidth:768,textureHeight:512,clipBias:.003,multisample:0,shader:{name:'Havuz',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},
vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;void main(){vUv=textureMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
fragmentShader:`uniform sampler2D tDiffuse;uniform sampler2D uDepth;uniform vec3 uRes;uniform float uT,uNight;varying vec4 vUv;varying vec3 vW;
#include <common>
vec2 wave(vec2 p){vec2 g=vec2(0.);float a=1.1,f=1.7;for(int i=0;i<6;i++){float t=float(i)*2.13+.4;vec2 d=vec2(cos(t),sin(t));g+=d*cos(dot(p,d)*f+uT*(.7+.33*f*.5))*a;f*=1.83;a*=.62;p+=g*.05;}return g;}
float caustic(vec2 p){p*=1.7;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float t=uT*.55*(1.-3.5/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)*200.),p.y/(cos(i.y+t)*200.)));}c=1.17-pow(c/4.,1.4);return min(2.4,pow(abs(c),8.));}
void main(){
if(uRes.z>.5&&texture2D(uDepth,gl_FragCoord.xy/uRes.xy).r<gl_FragCoord.z-2e-5)discard;
vec2 g=wave(vW.xz)*.021;vec3 N=normalize(vec3(-g.x,1.,-g.y)),E=normalize(cameraPosition-vW);
float F=.025+.975*pow(1.-max(dot(N,E),0.),5.);
vec4 q=vUv;q.xy+=g*vec2(.55,1.25)*q.w;vec3 refl=texture2DProj(tDiffuse,q).rgb;
vec3 R=refract(-E,N,.752);float D=1.45,k=D/max(.18,-R.y);vec2 b=vW.xz+R.xz*k,c=vec2(0.,12.535),h=vec2(5.545,4.675),o=abs(b-c)-h;
float wall=max(max(o.x,o.y),0.),dep=D;if(wall>0.){float w=max(o.x/max(abs(R.x),.01),o.y/max(abs(R.z),.01));dep=max(0.,D-w*-R.y);b=vW.xz+R.xz*(k-w);b+=vec2(dep)*step(vec2(0.),vec2(o.y,o.x)-o);}
vec2 T=b/.3,G=abs(fract(T)-.5),id=floor(T);float px=fwidth(T.x)+fwidth(T.y),line=smoothstep(.5-.035-px*.5,.5,max(G.x,G.y))*clamp(1.2-px*2.,0.,1.),rn=fract(sin(dot(id,vec2(12.9,78.2)))*43758.);
vec3 tile=mix(vec3(.42,.72,.76)*(.86+.2*rn),vec3(.78,.86,.86),line*.7);
float ca=caustic(b);vec3 day=tile*vec3(.62,.86,.9)*(.36+min(ca,1.6)*.34);
float lamp=exp(-length(vec2(abs(b.x)-5.4,b.y-10.2))*.55)+exp(-length(vec2(abs(b.x)-5.4,b.y-14.9))*.55);
vec3 night=tile*vec3(.16,.62,.78)*(.2+lamp*1.25+ca*.13*(1.+lamp*2.));
vec3 body=mix(day,night,uNight)*exp(-vec3(.62,.13,.09)*(dep+k*.32));
gl_FragColor=vec4(mix(body,refl,F),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}})
water.material.uniforms.uT=wt;water.material.uniforms.uNight=nightU;const mask={uDepth:{value:null},uRes:{value:V()}};Object.assign(water.material.uniforms,mask)
let mirrorPass=water.onBeforeRender;water.onBeforeRender=(...a)=>{if(mask.uRes.value.z<.5&&(!wt.skip||(wt.n=(wt.n||0)+1)%2)){let off=levels.map(l=>[l.low,l.low.visible]);if(wt.skip)for(let [o] of off)o.visible=false;mirrorPass.apply(water,a);for(let [o,v] of off)o.visible=v}}
water.rotation.x=-pi/2;water.position.set(0,-.118,12.535);site.add(water)
let hemi=new T.HemisphereLight(0xfff9ec,0xd6bda8,1.2),sun=new T.DirectionalLight(0xffdfb0,3),rim=new T.DirectionalLight(0xc5e1ff,.4)
sun.position.set(-21,14,19);rim.position.set(20,15,-9)
scene.add(sun,hemi,rim);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.5,far:66});sun.shadow.normalBias=.023;sun.shadow.bias=-.00017;sun.shadow.radius=2.4
scene.fog=new T.FogExp2(0xc8c4b4,0)
let peel={value:new T.Vector4(9,9,9,9)},clock={value:1},power={value:new T.Vector4(1,1,1,1)},p2={value:power.value.clone()},p3={value:power.value.clone()}
let seen=new Set()
scene.traverse(o=>{
let mat=o.material;if(!mat?.isMeshStandardMaterial||seen.has(mat))return;seen.add(mat)
mat.onBeforeCompile=sh=>{
Object.assign(sh.uniforms,{uPeel:peel,uLight:clock,uOn:power,uTwo:p2,uThree:p3})
sh.vertexShader='varying vec3 wp;varying float vFl,vCap;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwp=transformed;vFl=(length(modelMatrix[2].xyz)-1.)*1e4;vCap=(length(modelMatrix[0].xyz)-1.)*1e4;')
sh.fragmentShader='varying vec3 wp;varying float vFl,vCap;uniform float uLight;uniform vec4 uOn,uTwo,uThree,uPeel;\n'+sh.fragmentShader.replace('#include <opaque_fragment> ', '#include <opaque_fragment>').replace('#include <opaque_fragment>',`
vec3 P=wp;int fl=int(clamp(floor(vFl+.5),0.,3.));if(vCap>.5&&P.y>uPeel[fl])discard;
vec2 p=P.xz;float warmGate;
float inside=step(p.y,4.04)*step(-4.01,p.y)*step(abs(p.x),7.55)*step(vFl,5.)*step(P.y,3.3);
float h=P.y;
float ao=.68+.32*smoothstep(.0,.45,h);
ao*=1.-.16*smoothstep(2.65,3.14,h);
float room=step(1.4,p.x)+step(p.y,-1.35)*step(-2.,p.x);
float act=room>.1?uTwo[fl]:uOn[fl];
if(p.y< -1.44&&p.x>.65&&p.x<3.)act=uThree[fl];
vec2 nearL=vec2(mod(p.x+1.6,3.2)-1.6,mod(p.y+.1,3.3)-1.65);
float falloff=exp(-dot(nearL,nearL)*.72);
warmGate=step(.5,opacity);float terra=step(4.,p.y)*step(p.y,6.36)*step(abs(p.x),7.96);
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
outgoingLight+=diffuseColor.rgb*(1.-.85*metalnessFactor)*vec3(1.,.8,.6)*warm*uLight*warmGate;
#include <opaque_fragment>`)
}})
skyDeck.scale.z=1+9e-4
// ── Enerji akışı ─────────────────────────────────────────────────────
// Her köşe, panoya kablo boyunca uzaklığını (aD) taşır. Darbeler aD yönünde, yani kaynaktan yüke ilerler.
const time={value:0},px={value:900},SPEED=2.1
const lines=group(scene),spine=group(scene),pieces=[],cone=new T.ConeGeometry(.075,.2,14)
const cable=`uniform float uT,uWave,uReveal,uFade,uFlow,uGap;uniform vec3 uCol;varying float vD;`
const wireVert=cable+`attribute float aD;varying vec3 vN,vE;void main(){vD=aD;vec3 q=position;q.y+=uGap*clamp(floor((q.y+.01)/3.45),0.,3.);vec4 e=modelViewMatrix*vec4(q,1.);vN=normalMatrix*normal;vE=-e.xyz;gl_Position=projectionMatrix*e;}`
const wireFrag=cable+`varying vec3 vN,vE;void main(){if(vD>uReveal)discard;
float n=max(dot(normalize(vN),normalize(vE)),0.),f=fract((vD-uT)/uWave),head=smoothstep(1.,.965,f),comet=pow(f,5.)*head;
vec3 skin=uCol*(.16+.34*n)+vec3(.35)*pow(n,18.);float tip=smoothstep(.9,0.,uReveal-vD)*step(uReveal,900.);
vec3 c=skin+uFlow*(uCol*(.16+2.5*comet)+vec3(1.,.96,.86)*pow(f,22.)*head*2.)+uCol*tip*3.;
gl_FragColor=vec4(c,uFade);
#include <colorspace_fragment>
}`
const ringVert=cable+`uniform float uPx;attribute float aD;varying float vA;void main(){vD=aD;vA=fract((uT-aD)/uWave);vec3 q=position;vec4 e=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*e;gl_PointSize=min(190.,uPx*projectionMatrix[1][1]*.5*1.15/gl_Position.w);}`
const ringFrag=cable+`varying float vA;void main(){if(vD>uReveal)discard;float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
float R=.18+.8*vA,ring=smoothstep(.09,0.,abs(d-R))*(1.-vA)*uFlow,core=smoothstep(.2,.15,d),halo=exp(-d*4.2)*(.35+1.3*exp(-vA*5.))*uFlow;
vec3 c=uCol*(ring*1.5+halo*1.5)+core*mix(uCol*.55,vec3(1.,.97,.9)*1.7,uFlow*(.35+.65*exp(-vA*4.)));
gl_FragColor=vec4(c,max(core,min(1.,ring+halo))*uFade);
#include <colorspace_fragment>
}`
function wire(root,paths,color,id,idx,wave=1.8,still=false,rad=.03){
let grp=group(root),uni={uT:time,uPx:px,uWave:{value:wave},uReveal:{value:999},uFade:{value:1},uFlow:{value:still?0:1},uGap:{value:0},uCol:{value:new T.Color(color)}},opt={uniforms:uni,transparent:true,depthTest:false,depthWrite:false}
let list=[],segs=[],far=0
for(let {p,d} of paths)for(let i=1;i<p.length;i++){
let A=V(p[i-1][0],p[i-1][2],p[i-1][1]),B=V(p[i][0],p[i][2],p[i][1]),L=A.distanceTo(B);if(L<.001)continue
let dir=B.clone().sub(A).normalize(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir),cyl=new T.CylinderGeometry(rad,rad,L,10,1,true),aD=new Float32Array(cyl.attributes.position.count),pos=cyl.attributes.position
for(let j=0;j<aD.length;j++)aD[j]=d+pos.getY(j)+L/2
cyl.setAttribute('aD',new T.BufferAttribute(aD,1));cyl.applyQuaternion(q);cyl.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);list.push(cyl)
for(let [E,e] of [[A,d],[B,d+L]]){let s=new T.SphereGeometry(rad,10,8);s.setAttribute('aD',new T.BufferAttribute(new Float32Array(s.attributes.position.count).fill(e),1));s.translate(E.x,E.y,E.z);list.push(s)}
segs.push({A,B,q,d,L});d+=L;far=Math.max(far,d)}
let o=new T.Mesh(mergeGeometries(list),new T.ShaderMaterial({...opt,vertexShader:wireVert,fragmentShader:wireFrag}));o.frustumCulled=false;grp.add(o)
let ends=paths.filter(a=>a.node!=null)
if(ends.length){let ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(ends.flatMap(({p})=>{let e=p.at(-1);return [e[0],e[2],e[1]]}),3));ge.setAttribute('aD',new T.Float32BufferAttribute(ends.map(({p,d})=>d+length(p)),1))
o=new T.Points(ge,new T.ShaderMaterial({...opt,vertexShader:ringVert,fragmentShader:ringFrag}));o.frustumCulled=false;grp.add(o)}
let arrows=null
if(!still){arrows=new T.InstancedMesh(cone,new T.MeshBasicMaterial({color:new T.Color(color).lerp(new T.Color(1,1,1),.55).multiplyScalar(1.5),transparent:true,depthTest:false,depthWrite:false}),segs.reduce((n,a)=>n+Math.ceil(a.L/wave)+1,0));arrows.frustumCulled=false;grp.add(arrows)}
let item={g:grp,uni,id,idx,arrows,segs,far,wave};pieces.push(item);return item}
nets.forEach((a,i)=>wire(lines,flows(a),a.color,a.id,i,a.w?2.6-1.3*Math.min(1,a.w/3600):3.1,false,a.w?.03:.02))
// Kolon hatlarında kol başlangıcını, aynı hattın bilinen parçalarına izdüşürüp uzaklığı sürdürür.
function chain(paths){let known=[]
return paths.map(p=>{let d=0,s=V(...p[0]);for(let {a,b,e} of known){let l=new T.Line3(a,b),q=l.closestPointToPoint(s,true,V());if(q.distanceTo(s)<.02)d=e+a.distanceTo(q)}
let e=d;for(let i=1;i<p.length;i++){let a=V(...p[i-1]),b=V(...p[i]);known.push({a,b,e});e+=a.distanceTo(b)}return {p,d}})}
wire(spine,chain([[[-4.04,-5.23,-1.07],[-4.04,-5.23,.378],[-1.55,-5.23,.378],[-1.55,-4.18,.378],[-1.55,-4.18,1.35]]]),0xa7d866,null,1,2,true)
let fy=[0,1,2,3].map(f=>H*f+1.54),mast=(x,z,top,list)=>[[x,z,list[0]],...list.slice(1).map(y=>[x,z,y])]
wire(spine,chain([[[-3.68,-6.4,-.26],[-3.68,-4.53,-.26],[-1.55,-4.53,-.26],main],[main,[0,-4.36,1.35],...fy.map(y=>[0,-4.36,y])],...fy.map(y=>[[0,-4.36,y],[.42,-4.36,y],[.42,-3.82,y]])]),0xffb952,'ana',0,1.3,false,.045)
let vy=fy.map(y=>y-.72);wire(spine,chain([[[-1.64,-4.66,.29],...vy.map(y=>[-1.64,-4.66,y])],...vy.map(y=>[[-1.64,-4.66,y],[.41,-4.66,y],[.41,-3.82,y]])]),0x947ced,'veri',0,3,false,.022)
let ay=fy.map(y=>y+.02);wire(spine,[{p:[[-1.88,-4.16,.46],...ay.map(y=>[-1.88,-4.16,y])],d:0}],0xdf609e,'algı',0,3,false,.022)
wire(spine,chain([[main,[-2.8,-4.18,1.35],...fy.map(y=>[-2.8,-4.18,y])],...fy.map(y=>[[-2.8,-4.18,y],[-2.8,-4.72,y]])]),0x35b995,'ortak',0,1.8,false,.03)
for(let o of [lines,spine,water])o.traverse(q=>q.layers.set(1))
const mx=new T.Matrix4(),one=V(1,1,1),at=V()
function flow(dt,h){
time.value+=dt*SPEED;px.value=h
for(let a of pieces){if(!a.arrows||!a.g.visible||!a.g.parent.visible)continue
let n=0,gap=a.uni.uGap.value,on=a.uni.uFlow.value>.5&&a.uni.uFade.value>.3,shift=y=>y+gap*Math.min(3,Math.max(0,Math.floor((y+.01)/H)))
if(on)for(let {A,B,q,d,L} of a.segs)for(let D=time.value+Math.ceil((d-time.value)/a.wave)*a.wave;D<d+L;D+=a.wave){if(D>a.uni.uReveal.value||n>=a.arrows.instanceMatrix.count)break
at.lerpVectors(A,B,(D-d)/L);let t=(D-d)/L;at.y=shift(A.y)*(1-t)+shift(B.y)*t;a.arrows.setMatrixAt(n++,mx.compose(at,q,one.setScalar(a.g.parent===spine?1.7:a.big||1.15)))}
a.arrows.count=n;a.arrows.instanceMatrix.needsUpdate=true}}
// ── Kat açılışı ──────────────────────────────────────────────────────
const pose=(i,x,y,cap=9,shown=true)=>{let l=levels[i];l.root.visible=shown;l.root.position.set(x,i*H+y,0);peel.value.setComponent(i,cap)
l.ceil.visible=l.ext.visible=cap>1;for(let part of [l.ceil,l.ext])for(let o of part.children)if(o.material.transparent||o.material.isMeshBasicMaterial){if(cap<9)o.visible=cap>2.9;else if(o.userData.lamp!==glow)o.visible=true}
l.lights.visible=cap===9}
const roof=(x,y,shown=true)=>{skyDeck.visible=shown;skyDeck.position.set(x,4*H+y,0)}
const lit=(i,k)=>{for(let u of [power,p2,p3])u.value.setComponent(i,k);let l=levels[i];for(let [o] of l.bulbs)o.visible=k>.35
for(let part of [l.low,l.ext])for(let o of part.children)if(o.userData.lamp){o.material.color.copy(o.userData.lamp.color).multiplyScalar(.06+.94*k);if(o.userData.lamp===glow)o.visible=k>.35}}
const reveal=v=>{for(let a of pieces)a.uni.uReveal.value=v}
const gap=v=>{for(let a of pieces)if(a.g.parent===spine)a.uni.uGap.value=v}
const longest=id=>Math.max(...pieces.filter(a=>a.g.visible&&a.g.parent.visible&&(id==='*'||id==='B'||a.id===id)).map(a=>a.far),1)
// Görünmeyecek ayrıntıları eler: küçük eşyalar yalnızca bulunulan katta çizilir.
const cull=(mode,f,p)=>levels.forEach((l,i)=>{let here=i===f;l.low.visible=mode!==2||here||!!p&&p.z<-3.2&&Math.abs(i-f)===1;for(let o of l.low.children)if(o.userData.fine)o.visible=here&&mode!==0})
const set=(mode,f,dusk,circuit,disabled)=>{
let electric=mode===3,all=electric&&circuit==='B',cut=mode===1||electric,walk=mode===2,focus='A1A2A3'.includes(circuit)&&electric&&circuit!=='*'
site.visible=!cut;skyDeck.visible=!cut;lines.visible=electric&&!all;spine.visible=all;lines.position.y=f*H
for(let {g,uni,id,idx,arrows} of pieces)if(g.parent===lines){
let a=nets[idx],pick=circuit==='*'||circuit===id,on=!disabled.has((a.k===4?0:f)+id)
g.visible=available(f).includes(a);uni.uFade.value=pick?1:.07;uni.uFlow.value=on?1:0;arrows.material.opacity=pick?1:0;pieces.find(a=>a.g===g).big=circuit===id?1.45:1.1;g.children.forEach((o,i)=>o.renderOrder=(circuit===id?200:90)+idx*3+i)}
else g.children.forEach((o,i)=>o.renderOrder=90+i)
levels.forEach(({root,ceil,ext,st,lights,bulbs},i)=>{
pose(i,0,0,9,all||!cut||i===f);ceil.visible=ext.visible=lights.visible=!cut;st.visible=!all
for(let [o,k] of bulbs)o.visible=!disabled.has((k==='O1'?0:i)+k)
for(let part of [levels[i].low,ext])for(let obj of part.children)if(obj.userData.lamp){
let on=!disabled.has(i+(part===ext?'A3':[glow,bedLight].includes(obj.userData.lamp)?'A2':'A1'))
obj.material.color.copy(obj.userData.lamp.color).multiplyScalar(on?1:.08)
obj.visible=on||obj.userData.lamp!==glow
}

for(let [j,u] of [power,p2,p3].entries())u.value.setComponent(i,disabled.has(i+'A'+(j+1))?0:focus?(circuit==='A'+(j+1)?1.5:.12):1)
})
cull(all?0:mode,f);roof(0,0,!cut);gap(0);sun.shadow.intensity=1
clock.value=focus?.9:cut?.34:walk?(dusk?.62:.2):dusk?1.04:.42
scene.background=cut?new T.Color(electric?'#10191f':'#dedbd2'):dusk?night:day
scene.fog.color.set(dusk?0x3b2b35:0xc9c3b2);scene.fog.density=cut?0:.0062
scene.backgroundRotation.y=1.74;scene.environmentRotation.y=1.74;scene.backgroundIntensity=dusk?.31:.91;scene.environment=dusk?night:day;scene.environmentIntensity=cut?.55:dusk?.26:.5
hemi.intensity=focus?.6:electric?1.3:cut?1.35:walk?(dusk?.12:.35):dusk?.42:.8
sun.intensity=focus?.35:electric?.95:cut?1.7:dusk?.85:3.4;sun.color.set(dusk&&!cut?0xa9c4ff:0xffdcae)
rim.intensity=dusk&&!cut?.25:.5;glow.opacity=dusk?.5:.12;farLeaf.color.setScalar(dusk?2.5:1.5);bladeMat.color.setScalar(dusk?2.1:1.35);nightU.value=dusk?1:0
let R=walk||cut?12:19,c=sun.shadow.camera;if(c.right!==R){Object.assign(c,{left:-R,right:R,top:R,bottom:-R});c.updateProjectionMatrix()}
let y=walk||cut&&!all?f*H:0;sun.position.set(-21,14+y,19);sun.target.position.set(0,y,0);sun.target.updateMatrixWorld()
}
// Dinamik tavan spotları: gezinirken kameraya en yakın armatürler gerçek gölge üretir.
const spots=[0,1,2].map(()=>{let l=new T.SpotLight(0xffe6c8,0,7.5,1.12,.75,1.6);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.camera.near=.12;l.shadow.bias=-.0006;l.shadow.normalBias=.02;l.shadow.radius=3;l.visible=false;scene.add(l,l.target);return l})
const fixtures=nets.filter(a=>a.k===0||a.id==='O1').flatMap(a=>a.nodes.filter(n=>n[3]==='L').map(n=>({x:n[0],z:n[1],id:a.id})))
let spotKey=''
function spot(p,f,dusk,disabled){
let near=p?fixtures.filter(a=>!disabled.has((a.id==='O1'?0:f)+a.id)).map(a=>[Math.hypot(a.x-p.x,a.z-p.z),a]).sort((a,b)=>a[0]-b[0]).slice(0,3):[],key=f+'|'+dusk+'|'+near.map(a=>a[1].x+','+a[1].z).sort()
if(key===spotKey&&p)return false;spotKey=key
spots.forEach((l,i)=>{l.visible=!!p;let a=near[i]?.[1];l.intensity=a?(dusk?24:6):0;if(a){l.position.set(a.x,f*H+3.03,a.z);l.target.position.set(a.x,f*H,a.z);l.target.updateMatrixWorld()}})
return !!p}
return {cull,set,levels,water,flow,pose,roof,lit,reveal,gap,longest,spot,lines,spine,site,sun,wt,clock,pieces,mask,spots,probeSize:day.image.width/4}
}
