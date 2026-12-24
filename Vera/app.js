import * as T from 'three'
import {create} from './scene.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {rooms,walls,H,nets,kw,amps,common,unit,available,floors,ids,types} from './plan.js'
const $=id=>document.getElementById(id)
const canvas=$('world'),renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
renderer.debug.checkShaderErrors=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06
const cam=new T.PerspectiveCamera(40,1,.04,260),scene=new T.Scene(),orbit=new OrbitControls(cam,canvas)
cam.layers.enable(1)
let mode=0,f=1,dusk=true,circuit='*',disabled=new Set(),room=0,model,dirty=true

// ── Görüntü hattı ────────────────────────────────────────────────────
// Kamera hareket ederken hafif kare çizilir. Kamera durunca ortam gölgesi (GTAO) dahil tam kalite
// bir kare üretilip saklanır. Su ve enerji akışı bu karenin üstüne ucuzca çizilir.
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const composer=new EffectComposer(renderer,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));composer.renderToScreen=false
const gtao=new GTAOPass(scene,cam,4,4),bloom=new UnrealBloomPass(new T.Vector2(4,4),.3,.5,1.35)
const bloomSize=bloom.setSize.bind(bloom);bloom.setSize=(w,h)=>bloomSize(w/2,h/2)
gtao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1.2,scale:1.15,samples:touch?8:16,distanceFallOff:1,screenSpaceRadius:false});gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,radiusExponent:1.6,rings:2,samples:touch?8:16});gtao.blendIntensity=.85
gtao._overrideVisibility=function(){scene.traverse(o=>{let a=o.material;if(o.visible&&a&&(a.transparent||a.alphaTest||a.isMeshBasicMaterial||o===model.water)){o.visible=false;this._visibilityCache.push(o)}})}
for(let p of [new RenderPass(scene,cam),gtao,bloom,new OutputPass()])composer.addPass(p)
const copy=new FullScreenQuad(new T.ShaderMaterial({uniforms:{t:{value:null}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}'}))
const full=()=>Math.min(devicePixelRatio,touch?1.5:1.6)
let eco=touch?.8:1,ratio=0,still=false,lastMove=0,slow=[]
function resize(q){q=Math.round(q*20)/20;if(q===ratio)return;ratio=q;let n=q<full()*.9?2:4;for(let t of [composer.renderTarget1,composer.renderTarget2])if(t.samples!==n){t.samples=n;t.dispose()}
renderer.setPixelRatio(q);renderer.setSize(innerWidth,innerHeight);composer.setPixelRatio(q);composer.setSize(innerWidth,innerHeight)}
function blit(){copy.material.uniforms.t.value=composer.readBuffer.texture;renderer.setRenderTarget(null);copy.render(renderer)}
const px=()=>innerHeight*ratio
function drawMoving(){
model.wt.skip=true;resize(full()*eco);model.mask.uRes.value.z=0;gtao.enabled=false;cam.layers.enable(0);cam.layers.enable(1);model.flow(0,px());composer.render();blit();still=false}
function drawStill(){
model.wt.skip=false;resize(full());model.mask.uRes.value.z=0;gtao.enabled=true;cam.layers.enable(0)
if(mode===3)cam.layers.disable(1);else cam.layers.enable(1)
composer.render();cam.layers.enable(1);still=true;overlay()}
function overlay(){
blit();let bg=scene.background,size=renderer.getDrawingBufferSize(new T.Vector2())
model.mask.uDepth.value=gtao.normalRenderTarget.depthTexture;model.mask.uRes.value.set(size.x,size.y,1)
model.flow(0,px());scene.background=null;cam.layers.set(1);renderer.autoClear=false;let auto=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false
renderer.render(scene,cam);renderer.shadowMap.needsUpdate=auto
renderer.autoClear=true;cam.layers.enable(0);scene.background=bg;model.mask.uRes.value.z=0}
// Odanın kendisinden ışık sondası: yansımalar ve dolaylı ışık gerçek duvar, zemin ve pencereden gelir.
const pmrem=new T.PMREMGenerator(renderer);let probe=null,probeAt=new T.Vector3(1e3)
function capture(){
let p=cam.position,hide=[model.lines,model.spine].map(o=>[o,o.visible]);for(let [o] of hide)o.visible=false
scene.environment=scene.background;scene.environmentIntensity=dusk?.24:.55
let next=pmrem.fromScene(scene,0,.06,160,{size:model.probeSize,position:new T.Vector3(p.x,f*H+1.7,p.z)})
for(let [o,v] of hide)o.visible=v
probe?.dispose();probe=next;probeAt.copy(p);scene.environment=probe.texture;scene.environmentRotation.set(0,0,0);scene.environmentIntensity=dusk?.8:.8}

// ── Sahne geçişleri ──────────────────────────────────────────────────
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)},easeOut=x=>1-Math.pow(1-clamp(x),3),span=(t,a,b)=>clamp((t-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t,v3=(...a)=>new T.Vector3(...a)
let anim=null,charge=999,limit=1
const play=(dur,step,done)=>{anim={t:0,dur,step,done};step(0,0);dirty=true}
function veil(ms=650){let c=$('veil'),w=canvas.width,h=canvas.height;if(!w||calm)return;c.width=w;c.height=h;c.getContext('2d').drawImage(canvas,0,0);c.style.transition='none';c.style.opacity=1;c.offsetWidth;c.style.transition='opacity '+ms+'ms ease';c.style.opacity=0}
function look(p,t){cam.position.copy(p);cam.up.set(0,1,0);cam.lookAt(t)}
function size(){
let w=innerWidth,h=innerHeight,q=ratio;ratio=0;resize(q||full());cam.aspect=w/h;cam.clearViewOffset()
if(mode===0&&cam.aspect>1.21)cam.setViewOffset(w,h,-w*.117,-h*.039,w,h)
if(mode===3&&innerWidth>780)cam.setViewOffset(w,h,148,-h*.026,w,h)
if(w<=780&&mode===3)cam.setViewOffset(w,h,0,h*.075,w,h)
if(mode===0&&cam.aspect<=1.21)cam.setViewOffset(w,h,0,h*.054,w,h)
cam.updateProjectionMatrix();dirty=true}
// instant: açılış canlandırması olmadan doğrudan son duruma geçer.
function show(m=mode,instant=false){
let from=mode,fresh=!instant&&!calm&&!document.hidden;if(fresh)veil()
anim=null;document.body.classList.remove('moving')
mode=m;lower=null
let walk=m===2,cut=m===1||m===3,all=m===3&&circuit==='B'
orbit.enabled=!walk;orbit.minDistance=cut?5:15.2;orbit.maxDistance=cut?125:57;orbit.minPolarAngle=.004;orbit.maxPolarAngle=cut?1.41:Math.PI/2+.036;orbit.enablePan=cut
cam.fov=walk?68:cut?36:innerWidth/innerHeight<.84?65:39
size()
let q=Math.max(1,(m===3&&innerWidth>780?1.52:m===0&&cam.fov===65?.556:1.09)/cam.aspect)
if(walk){
let [name,x,z,tx,tz]=rooms[room];cam.position.set(x,f*H+1.56,z);cam.rotation.order='YXZ';cam.up.set(0,1,0);cam.lookAt(tx,f*H+1.29,tz);cam.rotation.z=0
}else{
cam.rotation.order='XYZ'
orbit.target.set(0,cut&&!all?f*H+.64:6.04,cut?-1.25:1.82)
let v=m===0?(cam.fov===65?[-12.3,1.12,30.05]:[-15.85,-.9,31.95]):all?[17,14,-30]:[3.1,30.5,13.4]
cam.position.set(...v).multiplyScalar(q).add(orbit.target);orbit.update()
}
refresh();update()
model.reveal(999);charge=999
if(m===3)spark()
if(!fresh)return
if(cut&&!all)openFloor(from===m?1.75:2.7)
else if(all)rise()
else if(walk)play(1.1,k=>{cam.fov=lerp(80,68,easeOut(k));cam.updateProjectionMatrix()})
}
const spark=()=>{limit=model.longest(circuit);charge=0;model.reveal(0)}
// Üst katlar çekmece gibi ayrılır, seçilen katın kabuğu yukarıdan aşağı silinir ve plan görünür.
function openFloor(dur){
let end=cam.position.clone(),aim=orbit.target.clone(),d=end.distanceTo(aim),start=aim.clone().add(v3(-.62,.36,.86).normalize().multiplyScalar(d*1.02)),mid=aim.clone().add(v3(-.3,.78,.72).normalize().multiplyScalar(d*.98))
let path=new T.QuadraticBezierCurve3(start,mid,end),sun=model.sun
drawMoving() // gölge haritası son duruma göre bir kez hesaplanır
document.body.classList.add('moving');model.lines.visible=false
play(dur,k=>{
for(let i=0;i<5;i++){
if(i<=f)continue
let w=span(k,.06+(4-i)*.07,.42+(4-i)*.07),y=easeOut(w*2.2)*1.5,x=-Math.pow(w,2.4)*62
if(i===4)model.roof(x,y,w<1);else model.pose(i,x,y,9,w<1)}
if(f===3)model.roof(-Math.pow(span(k,.06,.45),2.4)*62,easeOut(span(k,.06,.3))*1.5,k<.45)
for(let i=0;i<f;i++){let w=span(k,.34+(f-i)*.03,.72+(f-i)*.03);model.pose(i,0,-Math.pow(w,2.2)*46,9,w<1)}
let c=span(k,.44,.84);model.pose(f,0,0,c===0?9:c>=1?0:lerp(3.3,1.02,ease(c)))
model.sun.shadow.intensity=ease(span(k,.7,1));look(path.getPoint(ease(k)),aim)
},()=>{model.set(mode,f,dusk,circuit,disabled);cam.position.copy(end);orbit.update();document.body.classList.remove('moving');if(mode===3)spark()})}
function rise(){
let end=cam.position.clone(),aim=orbit.target.clone(),off=end.clone().sub(aim);charge=999;model.reveal(0);document.body.classList.add('moving')
play(2.6,k=>{let e=ease(k),p=off.clone().applyAxisAngle(v3(0,1,0),(1-e)*-1.15).multiplyScalar(lerp(1.22,1,e));p.y*=lerp(.35,1,e);look(p.add(aim),aim);model.reveal(ease(span(k,.12,1))*(limit+2))},()=>{cam.position.copy(end);orbit.update();model.reveal(999);document.body.classList.remove('moving')})}
// Dış cepheden içeri: kamera seçili katın terasına süzülür, sonra oda açılır.
function enter(){
if(mode!==0||calm||anim)return show(2)
let a=cam.position.clone(),t=orbit.target.clone(),b=v3(-3.2,f*H+1.75,10.2),u=v3(-3.4,f*H+1.45,0),c=v3((a.x+b.x)/2,Math.max(a.y,b.y)+1.4,(a.z+b.z)/2+1),path=new T.QuadraticBezierCurve3(a,c,b)
document.body.classList.add('moving');orbit.enabled=false
play(1.7,k=>look(path.getPoint(ease(k)),t.clone().lerp(u,ease(k*1.25))),()=>show(2))}

// ── Sinematik açılış ─────────────────────────────────────────────────
const cue=(a,b)=>{let o=$('cue');if(o.dataset.k===a)return;o.dataset.k=a;o.classList.remove('in');setTimeout(()=>{if(o.dataset.k!==a)return;o.innerHTML=a?'<b>'+a+'</b><span>'+b+'</span>':'';if(a){o.offsetWidth;o.classList.add('in')}},a?260:0)}
function intro(){
$('dlg').close();dusk=true;circuit='*';f=1;show(0,true)
let home=cam.position.clone(),aim=orbit.target.clone(),fov=cam.fov,tall=cam.aspect<1,view=cam.view&&{...cam.view},shot=0
document.body.classList.add('cine','moving');orbit.enabled=false;drawMoving()
let far=tall?1.12:1,A=new T.CatmullRomCurve3([v3(4.4,.32,18.4),v3(2.6,.5,15.6),v3(.2,1.15,13.2),v3(-1.8,2.3,11.9)]),At=new T.CatmullRomCurve3([v3(-1.4,2.1,3),v3(-.8,3.6,3),v3(-.2,6.4,3),v3(.2,8.8,3)])
let names=floors.map((s,i)=>{let e=document.createElement('div');e.innerHTML='<i></i><b>'+s+'</b><small>'+ids[i]+'</small>';$('cinefloors').append(e);return e})
let ring=(deg,rad,y)=>{let a=deg*Math.PI/180;return v3(Math.sin(a)*rad,y,Math.cos(a)*rad)}
model.reveal(0)
const step=(k,t)=>{
cam.clearViewOffset()
let G=ease(span(t,6.1,8.3))*(1-ease(span(t,13,14.7)))*3.05
if(t<5.4){
cam.fov=tall?70:lerp(54,47,ease(t/5.4));look(A.getPoint(ease(t/6.2)),At.getPoint(ease(t/6.2)))
for(let i=0;i<4;i++){let s=1.15+i*.72,w=span(t,s,s+.5);model.lit(i,w<=0?.02:w<1?clamp(w+.35*Math.sin(w*34)*(1-w)):1)}
cue(t<.5?'':t<4.9?'Vera Rezidans':'',['Akşam çökerken ışıklar kat kat yanıyor'])
}else{
if(shot===0){shot=1;veil(900);for(let i=0;i<4;i++)model.lit(i,1)}
let e=span(t,5.4,13.4),c=ease(span(t,13.1,16.6)),y=lerp(9,18,ease(e*1.4)),p=ring(lerp(-46,34,e*.8+ease(e)*.2),lerp(37,62,ease(e*1.5))*far,y),u=v3(0,5.6+G*2.2,.5)
p.lerp(ring(lerp(34,-8,c),lerp(62,36,c)*far,lerp(18,6,c)),ease(c*1.3)).lerp(home,ease(span(c,.25,1)));u.lerp(aim,ease(c));cam.fov=lerp(tall?62:40,fov,c);look(p,u)
for(let i=0;i<4;i++)model.pose(i,0,G*i,G<.02?9:lerp(3.3,1.02,ease(span(G,.1,2.6))))
model.roof(0,G*4.25);model.sun.shadow.intensity=1-clamp(G/1.2);model.gap(G)
model.spine.visible=t>8.1&&G>.05;model.reveal(span(t,8.3,12)*(26));for(let a of model.pieces)if(a.g.parent===model.spine)a.uni.uFade.value=a.uni.uFlow.value?clamp(G):clamp(G)*.7
cue(t<8.2?'Dört kat, dört daire':t<12.9?'Enerji panodan dairelere yükseliyor':'',t<8.2?'Katlar birer birer açılıyor':'Ana dağıtımdan kat panolarına')
if(view)cam.setViewOffset(innerWidth,innerHeight,view.offsetX*(tall?1:lerp(1.35,1,c)),view.offsetY*(tall?lerp(2.4,1,c):c),innerWidth,innerHeight)
}
cam.updateProjectionMatrix();cam.updateMatrixWorld()
names.forEach((o,i)=>{let q=v3(-8.3,i*(H+G)+1.35,6.2).project(cam),on=t>6.7+i*.28&&t<12.9;o.classList.toggle('in',on);o.style.transform='translate('+(q.x+1)*innerWidth/2+'px,'+(1-q.y)*innerHeight/2+'px)'})
$('bar').style.transform='scaleX('+k+')'}
const done=()=>{$('cinefloors').innerHTML='';cue('');document.body.classList.remove('cine','moving');model.gap(0);for(let a of model.pieces)a.uni.uFade.value=1;show(0,true)}
play(17,step,done)}
const skip=()=>{if(document.body.classList.contains('cine')&&anim){veil();let d=anim.done;anim=null;d()}}

function update(){
model.set(mode,f,dusk,circuit,disabled);model.spot(mode===2?cam.position:null,f,dusk,disabled)
renderer.shadowMap.needsUpdate=true;if(mode===2)capture();renderer.shadowMap.needsUpdate=true;dirty=true;labels()
}
window.preview=(m,night=false,i=0,c='*',floor=1)=>{$('cinefloors').innerHTML='';document.body.classList.remove('cine');dusk=night;room=i;circuit=c;f=floor;show(m,true);charge=999;model.reveal(999)}
window.frame=(m,d,i,c,position,target,angle,floor)=>{window.preview(m,d,i,c,floor)
cam.clearViewOffset();cam.aspect=innerWidth/innerHeight
if(position){cam.position.set(...position);cam.lookAt(...target)}
if(angle)cam.fov=angle
cam.updateProjectionMatrix();if(m===2){f=Math.max(0,Math.min(3,Math.floor(cam.position.y/H)));model.set(m,f,d,circuit,disabled);model.spot(cam.position,f,d,disabled);renderer.shadowMap.needsUpdate=true;capture()}
model.flow(3.3,px());model.wt.value=4;drawStill();return canvas.toDataURL("image/jpeg",.97)}
window.cine=t=>{if(!anim)intro();eco=1;anim.t=t;anim.step(t/anim.dur,t);model.flow(0,px());drawMoving();let s=anim;anim={...s,t,frozen:true};return canvas.toDataURL('image/jpeg',.95)}
window.openAt=(m,k,floor=1)=>{f=floor;show(m);let s=anim;s.step(k,k*s.dur);anim={...s,frozen:true};drawMoving();return canvas.toDataURL('image/jpeg',.95)}
// Gölgelendiriciler ilk kareden önce, sürücünün iş parçacıklarında derlenir. Oda ışıklı çeşitler de burada hazırlanır.
function programs(rooms){
let hidden=[];scene.traverse(o=>{if(!o.visible&&!o.isLight){hidden.push(o);o.visible=true}});for(let l of model.spots)l.visible=rooms
let old=renderer.getRenderTarget();renderer.setRenderTarget(composer.renderTarget1);let job=renderer.compileAsync(scene,cam);renderer.setRenderTarget(old)
for(let o of hidden)o.visible=false;for(let l of model.spots)l.visible=mode===2;return job}
async function compile(){model.set(0,f,dusk,circuit,disabled);await Promise.race([programs(false),new Promise(r=>setTimeout(r,9000))])}
// Kısa GPU ölçümü: hareketli karelerin çözünürlüğünü ilk kareden itibaren cihaza göre ayarlar.
function calibrate(){
let gl=renderer.getContext(),b=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);eco=.6;drawMoving();sync();let t=performance.now();for(let i=0;i<4;i++)drawMoving();sync()
let ms=(performance.now()-t)/4;eco=Math.min(touch?.8:1,Math.max(.45,.6*Math.sqrt(20/ms)))}
const stage=k=>{$('load').style.transform='scaleX('+k+')';return new Promise(r=>setTimeout(r,24))}
create(scene,stage).then(async o=>{model=o;await stage(.8);await compile();await stage(1);init();show(0,true);calibrate();window.ready=true
if(!calm&&!/[?&#]atla/.test(location.href))intro()
setTimeout(()=>programs(true),2500)}).catch(err=>{$('loading').textContent='Model açılamadı. WebGL 2 destekli bir tarayıcı kullanın.';console.error(err)})
