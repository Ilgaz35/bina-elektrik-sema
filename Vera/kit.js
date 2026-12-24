// Modelleme araçları. Tümü o anki g grubuna ekler ve batch() ile malzeme bazında birleştirilir.
function lathe(mat,x,y,z,pts,n=28,sx=1,sz=1){return mesh(cache('l'+pts.join()+n,()=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n)),mat,x,y,z,0,0,0,sx,1,sz)}
function tube(mat,pts,rad=.012,n=8,seg=0,closed=false){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'catmullrom',.35),seg||pts.length*6,rad,n,closed),mat,0,0,0)}
// Profil XY düzleminde çizilir, Z boyunca d kadar uzatılır.
function extrude(mat,pts,d,x,y,z,ry=0,rx=0,rz=0,bev=0){
let sh=new T.Shape(pts.map(p=>new T.Vector2(...p))),geo=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:!!bev,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:10});geo.translate(0,0,-d/2)
return mesh(geo,mat,x,y,z,rx,ry,rz)}
// Döşemeli minder: yuvarlatılmış kutu + şişkin üst yüzey + hafif kumaş kırışıkları.
function cushion(mat,x,y,z,w,h,d,{ry=0,rx=0,rz=0,e=.3,puff=.16,wr=.006,n=14}={}){
let geo=new T.BoxGeometry(2,2,2,n,Math.max(6,n>>1),n),p=geo.attributes.position,q=V(),off=r()*9
for(let i=0;i<p.count;i++){
q.fromBufferAttribute(p,i)
let k=1/e*2,l=Math.pow(Math.pow(Math.abs(q.x),k)+Math.pow(Math.abs(q.y),k)+Math.pow(Math.abs(q.z),k),1/k);q.divideScalar(l)
let bul=(1-q.x*q.x)*(1-q.z*q.z),wrk=Math.sin(q.x*7+off+q.z*3)*Math.sin(q.z*8-off*2+q.x*2)
p.setXYZ(i,q.x*w/2*(1+.025*(1-q.z*q.z)),q.y*h/2*(1+puff*bul)+wrk*wr*Math.sign(q.y),q.z*d/2*(1+.025*(1-q.x*q.x)))}
smooth(geo);return mesh(geo,mat,x,y,z,rx,ry,rz)}
function pillow(mat,x,y,z,w,h,t,rx=0,ry=0,rz=0){
let geo=new T.BoxGeometry(2,2,2,16,16,4),p=geo.attributes.position,off=r()*9
for(let i=0;i<p.count;i++){
let a=p.getX(i),b=p.getY(i),c=p.getZ(i),f=Math.pow(Math.max(0,(1-Math.pow(Math.abs(a),2.6))*(1-Math.pow(Math.abs(b),2.6))),.48)
p.setXYZ(i,a*w/2*(1-.075*(1-b*b)),b*h/2*(1-.075*(1-a*a)),c*(t/2*f+.004)+Math.sin(a*5+off)*Math.sin(b*6-off)*.007*f)}
smooth(geo);let o=mesh(geo,mat,x,y,z,rx,ry,rz);o.rotation.order='YXZ';return o}
// Kutu yüzlerinin ortak köşelerini kaynaştırarak dikişsiz normal üretir.
function smooth(geo){geo.computeVertexNormals();let p=geo.attributes.position,n=geo.attributes.normal,m=new Map()
for(let i=0;i<p.count;i++){let k=(p.getX(i)*2e3|0)+','+(p.getY(i)*2e3|0)+','+(p.getZ(i)*2e3|0),v=m.get(k);if(!v)m.set(k,v=[V(),[]]);v[0].add(V().fromBufferAttribute(n,i));v[1].push(i)}
for(let [v,l] of m.values()){v.normalize();for(let i of l)n.setXYZ(i,v.x,v.y,v.z)}}
// Parametrik örtü: f(u,v) => [x,y,z]
function sheet(mat,nu,nv,f,x=0,y=0,z=0,ry=0){
let geo=new T.PlaneGeometry(1,1,nu,nv),p=geo.attributes.position
for(let i=0;i<p.count;i++)p.setXYZ(i,...f(p.getX(i)+.5,p.getY(i)+.5))
geo.computeVertexNormals();return mesh(geo,mat,x,y,z,0,ry,0)}
// Yatak örtüsü: üstte düz, kenarda kıvrılıp dökülür.
function drape(mat,x,y,z,w,l,drop,th=.05,seed=0,open=false){
return sheet(mat,64,34,(u,v)=>{
let s=(u-.5)*(w+2*drop),a=Math.abs(s)-w/2,side=Math.sign(s),X=s,Y=th,Z=(v-.5)*l
let fold=Math.sin(Z*13+seed+side)*.6+Math.sin(Z*29-seed*2)*.25
if(a>0){let k=Math.min(1,a/.08);X=side*(w/2+.055*Math.sin(k*pi/2)+Math.max(0,a-.05)*.09*(1+fold));Y=th-(a<.08?a*a*6:a-.042)}
else Y+=.014*Math.sin(X*4.1+Z*5+seed)*Math.sin(Z*6.7+X*2)+.008*Math.sin(X*13-Z*7+seed)
let end=(Math.abs(v-.5)-.47)/.03;if(end>0)Y-=end*end*th*.95
return [X,Y,Z]},x,y,z)}
// Tek parça, kumaş dalgalı perde. (x,z) başlangıç, (dx,dz) birim yön.
function curtain(mat,x,z,dx,dz,w,h=2.93,amp=.05){
let k=Math.round(w/.105),off=r()*6
sheet(mat,k*9,8,(u,v)=>{let a=amp*(.75+.35*(1-v)),t=u*w+.012*Math.sin(u*31+off)*(1-v),b=a*Math.sin(u*k*2*pi+off+.35*Math.sin(v*3+u*9))+.012*Math.sin(u*17+v*4)
return [x+dx*t-dz*b,.028+v*h,z+dz*t+dx*b]})}
function plane(mat,x,y,z,w,h,ry=0,rx=0,rz=0){let o=mesh(cache('p',()=>new T.PlaneGeometry()),mat,x,y,z,rx,ry,rz,w,h,1);o.rotation.order='YXZ';return o}
// Yerel koordinatlarla kurulan nesneyi dünyaya taşır. ry=0 iken ön yüz +z yönündedir.
function put(x,y,z,ry,fn){
let old=g,o=new T.Group();g=o;fn();g=old;o.position.set(x,y,z);o.rotation.y=ry;o.updateMatrixWorld(true)
for(let c of [...o.children]){c.updateMatrixWorld(true);let k=new T.Mesh(c.geometry,c.material);k.applyMatrix4(c.matrixWorld);g.add(k)}}
const screen=(draw,w,h,gain=1)=>basic(new T.Color(gain,gain,gain),{map:canvasMap(draw,w,h)})
const label=(s,w=256,h=64,fg='#20262a',bg='#eceae4',size=34)=>{let k='t'+[s,w,h,fg,bg,size];if(!geo.has(k))geo.set(k,m(0xffffff,canvasMap(c=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='600 '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(s,w/2,h/2)},w,h),.6));return geo.get(k)}
// Y ekseni etrafında bükülmüş döşeme (sandalye sırtı). Merkezi -z tarafında olan bir yay çizer.
function bent(mat,x,y,z,arc,h,t,R,rx=0){
let geo=new RoundedBoxGeometry(1,1,1,1,.01),src=new T.BoxGeometry(2,2,2,18,8,3),p=src.attributes.position,q=V();geo.dispose()
for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);let k=6,l=Math.pow(Math.abs(q.x)**k+Math.abs(q.y)**k+Math.abs(q.z)**k,1/k);q.divideScalar(l)
let a=q.x*arc/2/R,rad=R+q.z*t/2;p.setXYZ(i,Math.sin(a)*rad,q.y*h/2*(1-.1*q.x*q.x),Math.cos(a)*rad-R)}
smooth(src);return mesh(src,mat,x,y,z,rx)}
function leafGeo(){return cache('leaf',()=>{let ge=new T.PlaneGeometry(1,1,6,9),p=ge.attributes.position
for(let i=0;i<p.count;i++){let u=p.getX(i)*2,v=p.getY(i)+.5,w=Math.pow(Math.sin(Math.min(1,v*.97+.03)*pi),.7)*(1-.35*v)*.36;p.setXYZ(i,u*w,v-.12*v*v,-.42*v*v+Math.abs(u)*.11*w*2+Math.sin(v*18)*.008*Math.abs(u))}
ge.computeVertexNormals();return ge})}
