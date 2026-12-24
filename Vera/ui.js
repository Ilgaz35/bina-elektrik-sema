import {safety,single,points} from './schema.js'
const icons={building:'M3 21h18M5 21V6l10-3v18m0-13 5 2v11M8 8h1m2-1h1M8 12h1m2-1h1m-4 5h1m2-1h1',floor:'M3 3h18v18H3zM13 3v8h8M3 13h5v8m5-7v2',walk:'M12 5a2 2 0 1 0 0-4 2 2 0 1 0 0 4ZM5 12V9l5-2 4 1 2 4 4 1M11 8l-1 6 5 3 1 5M10 14l-2 5-4 3',elec:'M14 2 4 14h7l-1 8 10-12h-7z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',moon:'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',go:'M5 19 19 5M6 5h13v13',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 16v-5m0-3v-.4',plus:'M4 12h16M12 4v16',minus:'M4 12h16',reset:'M3 5v6h6m-6 0a9 9 0 1 1 2 7',orbit:'M5 7c-2 1-4 2-4 4s5 5 11 5 11-2 11-5-5-5-11-5H8m3-3L8 6l3 3M12 13l3 3-3 3',next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',close:'M5 5l14 14M19 5 5 19',schema:'M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 8v4M5 16v-4h14v4',film:'M3 5h18v14H3zM7 5v14M17 5v14M3 10h4m-4 5h4m10-5h4m-4 5h4',fuse:'M12 3v8M7 6a8 8 0 1 0 10 0',bulb:'M9 21h6M9 18h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const btn=(k,label,attr,cl='')=>'<button title="'+label+'" aria-label="'+label+'" class="circle '+cl+'" '+attr+'>'+icon(k)+'</button>'
const vis=(id,ok)=>$(id).hidden=!ok
import {stairs} from './walk.js'
let moving={},drag,last=0,lower=null
const fuse=id=>(nets.find(n=>n.id===id)?.k===4?0:f)+id
function refresh(){
document.body.dataset.m=mode
$('nav').innerHTML=['Dış cephe','Kat planı','İç mekân','Elektrik'].map((s,i)=>'<button data-mode="'+i+'" class="'+(i===mode?'on':'')+'">'+icon(['building','floor','walk','elec'][i])+s+'</button>').join('')
$('tools').innerHTML=(mode===0||mode===2?'<div class="glass pair">'+btn('sun','Gündüz','data-light="0"',!dusk?'on':'')+btn('moon','Akşam','data-light="1"',dusk?'on':'')+'</div>':'')+btn('full','Tam ekran','id="full"','glass')
vis('hero',mode===0);vis('levels',mode!==0);vis('foot',mode===1);vis('elec',mode===3);vis('flowbar',mode===3);vis('ctrl',mode!==2)
for(let id of ['pad','map','rooms','lamps'])vis(id,mode===2)
$('levels').innerHTML='<small>KAT</small>'+[3,2,1,0].map(i=>'<button class="circle '+(i===f?'on':'')+'" title="'+floors[i]+' · '+ids[i]+'" data-floor="'+i+'">'+(i||'Z')+'</button>').join('')
$('foot').innerHTML='<strong>'+floors[f]+' · '+ids[f]+'</strong>İçeri girmek için bir oda seçin.'
$('ctrl').innerHTML=(mode===0?'<span>'+icon('orbit')+'Sürükleyerek döndür</span>':'')+'<div class="glass">'+btn('minus','Uzaklaş','data-zoom="1.13"')+btn('plus','Yaklaş','data-zoom=".88"')+'<i class="sep"></i>'+btn('reset','İlk açı','id="reset"')+'</div>'
$('tags').innerHTML=mode===1?rooms.map(([name],i)=>'<button data-room="'+i+'">'+name+'</button>').join(''):''
if(mode===2){
$('rooms').innerHTML=btn('prev','Önceki oda','data-room="'+((room+7)%8)+'"')+'<select id="choose" aria-label="Odaya git">'+rooms.map(([name],i)=>'<option value="'+i+'" '+(i===room?'selected':'')+'>'+ids[f]+' · '+name+'</option>').join('')+'</select>'+btn('next','Sonraki oda','data-room="'+((room+1)%8)+'"')
$('choose').onchange=e=>visit(+e.target.value)
$('lamps').innerHTML=nets.slice(0,3).map(a=>'<button data-bulb="'+a.id+'" title="'+a.name+' · aydınlatma" class="'+(disabled.has(f+a.id)?'':'lit')+'">'+icon('bulb')+a.id+'</button>').join('')
$('pad').innerHTML=['up','prev','down','next'].map((v,i)=>btn(v,['İleri','Sol','Geri','Sağ'][i],'data-key="'+['w','a','s','d'][i]+'"')).join('')
$('map').innerHTML='<svg viewBox="-8 -10 16 17">'+walls.filter(a=>!['h','d','exit'].includes(a[4])).map(([x,z,X,Z,k])=>'<path d="M'+x+' '+z+'L'+X+' '+Z+'" stroke="'+(k==='w'?'#a7c3c3':'#fff')+'" stroke-width=".16"/>').join('')+'<path fill="none" stroke="#fff" stroke-width=".08" d="M-7.5 4v2.2h15V4"/><g id="dot"><path fill="#ffdf9a99" d="M0 0l-1.4-2.7h2.8z"/><circle r=".42" fill="#ffdb94"/></g></svg>W A S D &nbsp;·&nbsp; Sürükle ve bak'
$('map').querySelector('svg').onclick=e=>{
let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
visit(rooms.map((a,i)=>[Math.hypot(p.x-a[5],p.y-a[6]),i]).sort((a,b)=>a[0]-b[0])[0][1])}
}
if(mode===3){
let net=nets.find(n=>n.id===circuit)
if(net)$('tags').innerHTML=net.nodes.map((n,i)=>'<button data-point="'+i+'" style="--net:'+net.color+'" title="'+types[n[3]]+'">'+net.id+' · '+(i+1)+'</button>').join('')
$('elhead').textContent=ids[f]+'  /  Ön proje'
let choices=[{id:'B',color:'#ebbc65',name:'Bina kolonları'},{id:'*',color:'#eeeeea',name:'Tüm kat hatları'},...available(f)]
let offset=$('list').scrollTop,dx=$('list').scrollLeft
$('list').innerHTML=choices.map(a=>'<button data-net="'+a.id+'" class="'+(a.id===circuit?'pick':'')+'"><b style="color:'+a.color+'">'+(a.id==='B'?'ADP':a.id==='*'?'Σ':a.id)+'</b>'+a.name+(a.nodes&&disabled.has(fuse(a.id))?'<em>kapalı</em>':'')+'<small>'+(a.w?kw(a.w):a.w===0?'Zayıf akım':'')+'</small></button>').join('')
$('list').scrollTop=offset;$('list').scrollLeft=dx
let a=choices.find(a=>a.id===circuit)
$('detail').textContent=circuit==='*'?'Işık darbeleri ve oklar enerjiyi panodan yüke doğru izler. Tek bir hattı görmek için devre seçin.':circuit==='B'?'Sarı · daireler, turkuaz · ortak pano, mor · veri, pembe · algılama, yeşil · topraklama. Toplam '+kw(unit*4+common)+'.':a.name+' · '+points(a)+(a.w?'. Tam yükte yaklaşık '+amps(a.w)+' (230 V, örnek).':'. Zayıf akım hattı.')
let on=!disabled.has(fuse(circuit)),src=circuit==='B'?['Şebeke','Kat panoları']:[a.k===4?'Ortak pano':a.k===3?'Veri panosu':a.k===5?'Algılama paneli':'DP · '+ids[f],circuit==='*'?'Yükler':a.nodes.length>1?a.nodes.length+' nokta':a.name]
$('flowbar').style.setProperty('--net',circuit==='*'||circuit==='B'?'#f3c46b':a.color);$('flowbar').className=on?'':'off'
$('flowbar').innerHTML='<span>'+src[0]+'</span><i class="stream"></i><span>'+src[1]+'</span>'+(a.nodes?'<button data-fuse="'+a.id+'" aria-pressed="'+on+'" title="'+(on?'Sigortayı kapat':'Sigortayı aç')+'">'+icon('fuse')+(on?'Açık':'Kapalı')+'</button>':'')
}
}
function labels(){
if(anim&&mode!==2)return
if(mode===3&&$('tags').children.length){
let net=nets.find(n=>n.id===circuit),rects=[]
Array.from($('tags').children).forEach((o,i)=>{
let [x,z,h]=net.nodes[i],p=new T.Vector3(x,f*H+h,z).project(cam)
let u=(p.x+1)*innerWidth/2,v=(1-p.y)*innerHeight/2-20
if(innerWidth<780){o.textContent=i+1}
o.hidden=p.z>1||u<15||u>innerWidth-15||v<70
for(let r of rects)if(Math.abs(r[0]-u)<(innerWidth<780?24:58)&&Math.abs(r[1]-v)<25)v=r[1]-26
rects.push([u,v]);o.style.left=u+'px';o.style.top=v+'px'})
}

if(mode===1){
Array.from($('tags').children).forEach((o,i)=>{
let a=rooms[i],p=new T.Vector3(a[5],f*H+1.02,a[6]).project(cam)
o.style.left=(p.x+1)*50+'%';o.style.top=(1-p.y)*50+'%';o.hidden=p.z>1||Math.abs(p.x)>.93||Math.abs(p.y)>.87})
}
if(mode===2&&$('dot'))$('dot').setAttribute('transform','translate('+cam.position.x+' '+cam.position.z+') rotate('+(-cam.rotation.y*180/Math.PI)+')')
}
function visit(i){room=i;enter()}
function modal(s){$('content').innerHTML=s;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
function info(){
modal('<div class="cap">VERA  /  Proje özeti</div><h2>Her katta tek daire</h2><p>Salon ve açık mutfak, cephe boyunca uzanan terasa açılıyor. Ahşap güneş kırıcılar, cam korkuluklar ve açık taş yüzeyler dört katta aynı ritmi sürdürüyor.</p><div class="stats">'+[['4','Zemin + 3 kat'],['2+1','Tip daire'],['120 m²','Daire brüt*'],['30 m²','Teras*']].map(([x,y])=>'<div><b>'+x+'</b>'+y+'</div>').join('')+'</div><p>* 15 × 8 m daire aksları ve 15 × 2 m teras üzerinden yaklaşık alanlar. Ortak merdiven ve asansör çekirdeği ayrı tutuldu. Kat yüksekliği 3,45 m.</p><p class="help">Dışarıda sürükleyerek döndürün, tekerlekle yaklaşın. Kat planındaki oda adlarına dokunun. Elektrik görünümünde ışık darbeleri ve oklar enerjinin panodan yüke gidiş yönünü gösterir. Sigorta düğmesi seçili devreyi keser. İçeride WASD veya yön düğmeleriyle yürüyün. A1 salon ve mutfağı, A2 odalar ve antreyi, A3 banyo ve terası aydınlatır. Kat değiştirmek için sol menüyü kullanın veya kat holünden merdivene yürüyün. Merdiveni çıkarken soldan ilerleyip sahanlıkta dönün.</p><p class="help">'+safety+'</p><div class="row chips"><button class="pill cta" data-mode="1">Kat planı</button><button class="pill" data-schema="-1">Tek hat şeması</button></div>')}
function schema(i){modal('<div class="cap">E · 01 &nbsp; / &nbsp; Elektrik ön projesi</div><h2>Tek hat şeması</h2><div class="row chips">'+['Bina',...ids,'Ortak'].map((n,j)=>'<button class="pill '+(j-1===i?'cta':'')+'" data-schema="'+(j-1)+'">'+n+'</button>').join('')+'</div><div id="diagram">'+single(i)+'</div><p class="help">'+safety+'</p>')}
function blocked(x,z){
if(Math.abs(x)>7.26||z>5.82||z< -9.18||z< -4&&Math.abs(x)>2.73)return true
for(let [a,b,c,d,k] of walls)if(!['h','exit','d'].includes(k)&&x>a-.2&&x<c+.2&&z>b-.2&&z<d+.2)return true
for(let [a,b,c,d] of [[-6.53,-1.94,-3.07,-.43],[-7.46,-4,-2.12,-3.09],[-2.81,-2.54,-2,-1.57],[-6.63,.92,-4.58,3.04],[-3.22,.36,-1.74,3.56],[-1.74,1.03,-.14,3.09],[-1.79,2.48,-1.21,3.52],[.59,.13,1.41,3.85],[1.41,.69,2.14,3.22],[3.77,.05,6.06,2.51],[4.52,-2.49,6.27,-.05],[3.03,-3.93,3.79,-1.52],[2.24,-3.92,2.93,-1.48],[-3.25,4.53,-.81,5.58],[3.06,4.51,4.68,5.55],[-7.4,5.36,-4.43,6.1],[.0,5.26,2.72,6.1],[4.45,5.37,7.32,6.1]])if(x>a&&x<c&&z>b&&z<d)return true
return false
}
function advance(x,z){
let p=cam.position
if(blocked(x,z))return
let next=stairs(x,z,f,lower,p.x)
if(!next)return
lower=next.lower;model.cull(2,next.floor,p);p.set(x,next.floor*H+next.rise+1.56,z)
if(f!==next.floor){f=next.floor;refresh()}
}
const animated=()=>!document.hidden&&(mode===3||mode===0&&!calm)
function tick(t){
requestAnimationFrame(tick)
let raw=(t-last)*.001,dt=Math.min(.07,raw);last=t
if(anim?.frozen)return
if(mode===2&&!$('dlg').open){
let z=(moving.s?1:0)-(moving.w?1:0),x=(moving.d?1:0)-(moving.a?1:0)
if(z||x){
let v=new T.Vector3(x,0,z).normalize().applyAxisAngle(new T.Vector3(0,1,0),cam.rotation.y).multiplyScalar(dt*2.17)
let p=cam.position
advance(p.x+v.x,p.z);advance(p.x,p.z+v.z)
if(model.spot(p,f,dusk,disabled))renderer.shadowMap.needsUpdate=true
dirty=true}}
if(anim){let a=anim;a.t=Math.min(a.dur,a.t+dt);a.step(a.t/a.dur,a.t);dirty=true;if(a.t>=a.dur&&anim===a){anim=null;a.done?.()}}
if(charge<999){charge+=dt*Math.max(7,limit/1.5);if(charge>limit+2)charge=999;model.reveal(charge)}
if(mode===3||model.spine.visible)model.flow(dt,px())
if(mode===0)model.wt.value+=dt
if(dirty){dirty=false;lastMove=t;drawMoving();labels()
// Akıcılık düşerse yalnızca hareketli karelerin çözünürlüğü azaltılır.
if(raw<.4)slow.push(raw);if(slow.length>=14){slow.sort((a,b)=>a-b);let q=slow[7];slow=[];if(q>.03&&eco>.45)eco=Math.max(.45,eco*.82);else if(q<.0175&&eco<1&&!touch)eco=Math.min(1,eco*1.08)}
}else if(!still){if(t-lastMove>130){if(mode===2&&probeAt.distanceTo(cam.position)>1.6)capture();drawStill()}}
else if(animated())overlay()
}
function init(){
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
$('close').onclick=()=>$('dlg').close();$('info').onclick=info;$('schematic').onclick=()=>schema(-1)
document.onclick=e=>{
let el=e.target.closest('button');if(!el)return
if(el.id==='skip')return skip();if(el.id==='replay')return intro()
let d=el.dataset
if(d.mode!=null){$('dlg').close();if(+d.mode===3)circuit='*';if(+d.mode===2){room=0;enter()}else show(+d.mode)}
if(d.floor!=null){f=+d.floor;if(mode===3&&!available(f).find(a=>a.id===circuit))circuit='*';show()}
if(d.light!=null){dusk=!!+d.light;refresh();update()}
if(d.room!=null)visit(+d.room)
if(d.bulb){let k=f+d.bulb;if(disabled.has(k))disabled.delete(k);else disabled.add(k);refresh();update()}
if(d.net){let change=(circuit==='B')!==(d.net==='B');circuit=d.net;if(change)show();else{refresh();update();spark()}}
if(d.fuse){let k=fuse(d.fuse);if(disabled.has(k))disabled.delete(k);else disabled.add(k);refresh();update();if(!disabled.has(k))spark()}
if(d.point!=null){
let a=nets.find(n=>n.id===circuit),[x,z,y,k]=a.nodes[+d.point]
$('detail').textContent=a.id+'-'+(+d.point+1)+' · '+types[k]+' / '+a.name+' • X '+x+' m · Z '+z+' m · kat içi kot '+y+' m'
}
if(d.schema) schema(+d.schema)
if(d.zoom){cam.position.sub(orbit.target).multiplyScalar(+d.zoom).add(orbit.target);orbit.update();dirty=true}
if(el.id==='reset')show(mode,true)
if(el.id==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
}
let key=e=>({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}[e.key.toLowerCase()]||e.key.toLowerCase())
onkeydown=e=>{if(e.key==='Escape')skip();if(!$('dlg').open&&e.target.tagName!=='SELECT')moving[key(e)]=true}
onkeyup=e=>moving[key(e)]=false;onblur=()=>{moving={};drag=null}
$('pad').onpointerdown=e=>{let o=e.target.closest('[data-key]');if(o){o.setPointerCapture(e.pointerId);moving[o.dataset.key]=true}}
$('pad').addEventListener('lostpointercapture',e=>moving[e.target.dataset.key]=false)
canvas.addEventListener('pointerdown',e=>{if(mode===2){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}})
canvas.addEventListener('pointermove',e=>{if(mode!==2||!drag)return
cam.rotation.y-=(e.clientX-drag[0])*.004
cam.rotation.x=T.MathUtils.clamp(cam.rotation.x-(e.clientY-drag[1])*.004,-1.4,1.4)
dirty=true;drag=[e.clientX,e.clientY]})
canvas.addEventListener('lostpointercapture',()=>drag=null)
orbit.addEventListener('change',()=>dirty=true);orbit.enableDamping=!calm;orbit.dampingFactor=.09
onresize=()=>{if(document.body.classList.contains('cine'))return skip();size();if(mode!==2)show(mode,true)}
requestAnimationFrame(tick)
$('loading').style.opacity=0;setTimeout(()=>$('loading').hidden=true,550)
}

