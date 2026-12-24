import * as T from 'three'
import {create} from './scene.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {rooms,walls,H,nets,kw,common,unit,available,floors,ids,types} from './plan.js'
const $=id=>document.getElementById(id)
const canvas=$('world'),renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0
const cam=new T.PerspectiveCamera(40,1,.04,190),scene=new T.Scene(),orbit=new OrbitControls(cam,canvas)
let mode=0,f=1,dusk=false,circuit='*',disabled=new Set(),room=0,model,dirty=true
function draw(){if(!model)return;renderer.render(scene,cam);dirty=false}
function size(){
let w=innerWidth,h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(w,h);cam.aspect=w/h;cam.clearViewOffset()
if(mode===0&&cam.aspect>1.21)cam.setViewOffset(w,h,-w*.117,-h*.039,w,h)
if(mode===3&&innerWidth>780)cam.setViewOffset(w,h,148,-h*.026,w,h)
if(w<=780&&mode===3)cam.setViewOffset(w,h,0,h*.025,w,h)
if(mode===0&&cam.aspect<=1.21)cam.setViewOffset(w,h,0,h*.054,w,h)
cam.updateProjectionMatrix();dirty=true}
function show(m=mode){
mode=m;lower=null
let walk=m===2,cut=m===1||m===3,all=m===3&&circuit==='B'
orbit.enabled=!walk;orbit.minDistance=cut?5:15.2;orbit.maxDistance=cut?125:57;orbit.minPolarAngle=.004;orbit.maxPolarAngle=cut?1.41:Math.PI/2+.036;orbit.enablePan=cut
cam.fov=walk?68:cut?36:innerWidth/innerHeight<.84?65:39
size()
let q=Math.max(1,(m===3&&innerWidth>780?1.52:m===0&&cam.fov===65?.556:1.09)/cam.aspect)
if(walk){
let [name,x,z,tx,tz]=rooms[room];cam.position.set(x,f*H+1.56,z);cam.rotation.order='YXZ';cam.lookAt(tx,f*H+1.29,tz)
}else{
cam.rotation.order='XYZ'
orbit.target.set(0,cut&&!all?f*H+.64:6.04,cut?-1.25:1.82)
let v=m===0?(cam.fov===65?[-12.3,1.12,30.05]:[-15.85,-.9,31.95]):all?[17,14,-30]:[3.1,30.5,13.4]
cam.position.set(...v).multiplyScalar(q).add(orbit.target);orbit.update()
}
refresh();update()
}
function update(){
model.set(mode,f,dusk,circuit,disabled)
renderer.shadowMap.needsUpdate=true;dirty=true;draw();labels()
}
window.preview=(m,night=false,i=0,c='*')=>{dusk=night;room=i;circuit=c;show(m)}
window.frame=(m,d,i,c,position,target,angle)=>{window.preview(m,d,i,c)
cam.clearViewOffset();cam.aspect=innerWidth/innerHeight
if(position){cam.position.set(...position);cam.lookAt(...target)}
if(angle)cam.fov=angle
cam.updateProjectionMatrix();draw();return canvas.toDataURL("image/jpeg",.97)}
create(scene).then(o=>{model=o;init();show();window.ready=true}).catch(err=>{$('loading').textContent='Model açılamadı. WebGL 2 destekli bir tarayıcı kullanın.';console.error(err)})


