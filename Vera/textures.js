// Prosedürel, dikişsiz PBR dokuları. Harici görsel kullanılmaz, hepsi açılışta üretilir.
import * as T from 'three'
let s=9241;const rnd=()=>(s=s*16807%2147483647)/2147483647
const N=256,lat=Float32Array.from({length:N*N},rnd),pi2=Math.PI*2
const cell=(x,y,p,q)=>lat[(((y%q+q)%q)*7919+((x%p+p)%p)*3137+p*911+q*577)&65535]
// p ve q, karo başına kafes sayısıdır. Tam sayı oldukları için doku tekrar ederken dikiş vermez.
export function noise(u,v,p,q=p){
let x=u*p,y=v*q,X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y
a=a*a*(3-2*a);b=b*b*(3-2*b)
let l=cell(X,Y,p,q),m=cell(X+1,Y,p,q),n=cell(X,Y+1,p,q),o=cell(X+1,Y+1,p,q)
return l+(m-l)*a+(n-l)*b+(l-m-n+o)*a*b}
const fbm=(u,v,p,q=p,o=4)=>{let r=0,a=.5,t=0;for(let i=0;i<o;i++){r+=a*noise(u,v,p<<i,q<<i);t+=a;a*=.5}return r/t}
function worley(u,v,p){let x=u*p,y=v*p,X=Math.floor(x),Y=Math.floor(y),a=9,b=9
for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
let cx=X+i,cy=Y+j,dx=cx+cell(cx,cy,p,p)-x,dy=cy+cell(cy+3,cx+5,p,p)-y,d=dx*dx+dy*dy
if(d<a){b=a;a=d}else if(d<b)b=d}
return [Math.sqrt(a),Math.sqrt(b)]}
const canvas=(w,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const wrap=(c,srgb)=>{let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
// fn(u,v) => [r,g,b,yükseklik]. Yükseklikten teğet uzayı normal haritası çıkarılır.
function make(size,bump,fn){
let a=canvas(size),b=canvas(size),A=a.getContext('2d'),B=b.getContext('2d'),I=A.createImageData(size,size),J=B.createImageData(size,size),H=new Float32Array(size*size)
for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++,k++){
let c=fn(x/size,1-y/size),o=k*4;I.data[o]=c[0];I.data[o+1]=c[1];I.data[o+2]=c[2];I.data[o+3]=255;H[k]=c[3]}
for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++,k++){
let dx=(H[y*size+(x+1)%size]-H[y*size+(x+size-1)%size])*bump,dy=(H[((y+1)%size)*size+x]-H[((y+size-1)%size)*size+x])*bump,l=1/Math.hypot(dx,dy,1),o=k*4
J.data[o]=(-dx*l*.5+.5)*255;J.data[o+1]=(dy*l*.5+.5)*255;J.data[o+2]=(l*.5+.5)*255;J.data[o+3]=255}
A.putImageData(I,0,0);B.putImageData(J,0,0)
return {map:wrap(a,true),normalMap:wrap(b)}}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
function veneer(dark,light){return make(512,2.2,(u,v)=>{
let w=fbm(u,v,3,1,3),rings=.5+.5*Math.sin(pi2*(u*7+w*4.2)),line=noise(u,v,150,3)*.6+noise(u,v,70,2)*.4,pore=noise(u,v,250,14)
let t=Math.min(1,Math.max(0,.2+rings*.3+line*.42+(w-.5)*.5)),c=mix(dark,light,t),p=pore>.8?(pore-.8)*2.1:0
return [c[0]*(1-p),c[1]*(1-p),c[2]*(1-p),t*.35-p]})}
function weave(col,n,vary=.16){return make(384,2.6,(u,v)=>{
let x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=Math.sin(Math.PI*(x-i)),b=Math.sin(Math.PI*(y-j)),over=(i+j)&1
let h=over?a*(.55+.45*b):b*(.55+.45*a),k=1-vary+vary*2*(over?noise(u,v,n,5):noise(u,v,5,n))
k*=.68+.36*h;return [col[0]*k,col[1]*k,col[2]*k,h]})}
export function textures(){return {
walnut:veneer([58,36,23],[134,91,58]),
oak:veneer([139,103,68],[205,170,126]),
linen:weave([236,231,221],64),
canvas:weave([238,236,232],44,.22),
boucle:make(384,5,(u,v)=>{let [a,b]=worley(u,v,34),q=worley(u+.37,v+.11,61)[0],h=Math.max(1-a*1.25,(1-q)*.72),k=.62+.4*h+.08*noise(u,v,9);return [240*k,236*k,228*k,h]}),
leather:make(384,2.4,(u,v)=>{let [a,b]=worley(u,v,46),e=Math.min(1,(b-a)*4.5),m=fbm(u,v,4),k=.72+.2*e+.24*(m-.5);return [255*k,250*k,246*k,e*.6+m*.3]}),
rug:make(384,4.4,(u,v)=>{let a=worley(u,v,58)[0],m=fbm(u,v,5,5,3),stripe=.5+.5*Math.sin(pi2*u*40),h=(1-a)*.7+stripe*.3,k=.62+.32*h+.28*(m-.5);return [242*k,234*k,220*k,h]}),
steel:make(256,.5,(u,v)=>{let l=noise(u,v,250,2)*.6+noise(u,v,120,3)*.4,k=.86+.16*l;return [236*k,238*k,241*k,l]}),
plaster:make(384,1.1,(u,v)=>{let h=fbm(u,v,24,24,4),k=.955+.06*fbm(u,v,3,3,3)+.02*h;return [250*k,248*k,244*k,h]}),
marble:make(512,.12,(u,v)=>{let w=fbm(u,v,3,3,5),q=fbm(u+.31,v+.62,3,3,4)
let vein=(a,k)=>Math.pow(Math.max(0,1-Math.abs(a)*k),3),t=vein(Math.sin(pi2*(u+v*2+w*1.7)),3.4)*.62*(.25+q)+vein(Math.sin(pi2*(u*2-v+q*2.1)),9)*.34+(w-.5)*.17
let c=mix([240,237,231],[142,134,126],Math.min(1,Math.max(0,t)));return [...c,.5]}),
porcelain:make(512,1.4,(u,v)=>{let x=u*2%1,y=v*1%1,g=Math.min(x,1-x)<.006||Math.min(y,1-y)<.003,m=fbm(u,v,5,5,5),w=1-Math.abs(fbm(u,v,3,3,4)-.5)*7,k=.79+.2*m+(w>0?.045*w:0);return g?[118,111,103,0]:[219*k,211*k,199*k,.7+m*.04]})
}}
// Fotoğraf dokularının parlaklığından normal haritası üretir. Böylece tüm malzemeler aynı gölgelendiriciyi paylaşır.
export function relief(img,bump,S=512){
let c=canvas(S),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,S,S);let I=x.getImageData(0,0,S,S),d=I.data,H=new Float32Array(S*S)
for(let k=0;k<S*S;k++)H[k]=(d[k*4]*.3+d[k*4+1]*.6+d[k*4+2]*.1)/255
for(let y=0,k=0;y<S;y++)for(let i=0;i<S;i++,k++){let dx=(H[y*S+(i+1)%S]-H[y*S+(i+S-1)%S])*bump,dy=(H[((y+1)%S)*S+i]-H[((y+S-1)%S)*S+i])*bump,l=1/Math.hypot(dx,dy,1),o=k*4;d[o]=(-dx*l*.5+.5)*255;d[o+1]=(dy*l*.5+.5)*255;d[o+2]=(l*.5+.5)*255;d[o+3]=255}
x.putImageData(I,0,0);return wrap(c)}
export function flat(){let c=canvas(4),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,4,4);let a=wrap(c,true);c=canvas(4);x=c.getContext('2d');x.fillStyle='rgb(128,128,255)';x.fillRect(0,0,4,4);return {map:a,normalMap:wrap(c)}}
// Saydam yaprak ve çim kartları.
export function sprig(kind){
let S=512,c=canvas(S),x=c.getContext('2d')
if(kind==='grass'){for(let i=0;i<70;i++){let a=30+rnd()*452,h=170+rnd()*320,b=(rnd()-.5)*190,k=150+rnd()*105,w=5+rnd()*6
let g=x.createLinearGradient(0,S,0,S-h);g.addColorStop(0,`rgb(${k*.42},${k*.42},${k*.4})`);g.addColorStop(1,`rgb(${k},${k},${k*.86})`);x.fillStyle=g
x.beginPath();x.moveTo(a-w,S);x.quadraticCurveTo(a-w*.7+b*.2,S-h*.6,a+b,S-h);x.quadraticCurveTo(a+w+b*.2,S-h*.5,a+w,S);x.fill()}}
else{
x.strokeStyle='#6b5a43';x.lineCap='round'
let leaf=(X,Y,a,l)=>{let k=165+rnd()*90;x.save();x.translate(X,Y);x.rotate(a)
let g=x.createLinearGradient(0,-l*.2,0,l*.2);g.addColorStop(0,`rgb(${k},${k},${k*.9})`);g.addColorStop(.5,`rgb(${k*.8},${k*.8},${k*.72})`);g.addColorStop(.51,`rgb(${k*.68},${k*.68},${k*.6})`);g.addColorStop(1,`rgb(${k*.86},${k*.86},${k*.76})`)
x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(l*.25,-l*.32,l*.7,-l*.26,l,0);x.bezierCurveTo(l*.7,l*.26,l*.25,l*.32,0,0);x.fill()
x.strokeStyle=`rgba(255,255,235,.3)`;x.lineWidth=1.6;x.beginPath();x.moveTo(0,0);x.lineTo(l*.95,0);x.stroke();x.restore()}
for(let i=0;i<9;i++){let a=-Math.PI/2+(i-4)*.43+(rnd()-.5)*.2,l=135+rnd()*85,X=256,Y=300
x.strokeStyle='#5f523f';x.lineWidth=4;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()
for(let j=1;j<=6;j++){let t=j/6,px=X+Math.cos(a)*l*t,py=Y+Math.sin(a)*l*t;for(let d of [-1,1])leaf(px,py,a+d*(.75+rnd()*.35),44+rnd()*32)}
leaf(X+Math.cos(a)*l,Y+Math.sin(a)*l,a,62)}}
let t=wrap(c,true);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}
