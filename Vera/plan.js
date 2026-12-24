export const H=3.45, floors=['Zemin kat','1. Kat','2. Kat','3. Kat'], ids=['D01','D02','D03','D04']
export const rooms=[
['Salon',-3.68,3.58,-3.08,-.32,-2,1.7],['Mutfak',-.61,.64,-5.41,-2.65,-4.7,-2.4],['Ebeveyn odası',2.47,3.54,5.52,.74,4.6,2.25],['İkinci oda',3.83,-2.99,5.85,-.58,5.4,-2.1],['Banyo',1.38,-1.78,2.25,-3.7,1.82,-2.8],['Teras',-3.85,4.53,-1.55,6.1,-.5,5.15],['Kat holü',.89,-4.53,.93,-7.42,-.35,-4.75],['Antre',-.6,-3.45,-1.3,1.4,-.62,-2.3]]
// wall endpoints in metres, x/z. w = glazing, d = open sliding door, h = lintel, e = external
export const walls=[
[-7.5,-4,-7.5,-2,'e'],[-7.5,-2,-7.5,3.45,'w'],[-7.5,3.45,-7.5,4,'e'],
[7.5,-4,7.5,-3.2,'e'],[7.5,-3.2,7.5,-.66,'w'],[7.5,-.66,7.5,.65,'e'],[7.5,.65,7.5,3.46,'w'],[7.5,3.46,7.5,4,'e'],
[-7.5,-4,-1.2,-4,'e'],[-1.2,-4,.06,-4,'h'],[.06,-4,4.1,-4,'e'],[4.1,-4,6.7,-4,'w'],[6.7,-4,7.5,-4,'e'],
[-7.5,4,-4.7,4,'w'],[-4.7,4,-3.3,4,'d'],[-3.3,4,1,4,'w'],[1,4,1.8,4,'e'],[1.8,4,3,4,'d'],[3,4,7.5,4,'w'],
[-2,-4,-2,-1.48],[.65,-4,.65,-1.44],[.65,-1.44,.91,-1.44],[.91,-1.44,1.87,-1.44,'h'],[1.87,-1.44,3,-1.44],
[3,-4,3,-1.24],[3,-1.24,3,-.22,'h'],[3,-.22,3,0],[1.4,0,1.4,4],[1.4,0,1.77,0],[1.77,0,2.8,0,'h'],[2.8,0,7.5,0],
[-3,-4,-3,-9.5,'e'],[3,-4,3,-9.5,'e'],[-3,-9.5,-1.25,-9.5,'w'],[-1.25,-9.5,.14,-9.5,'exit'],[.14,-9.5,3,-9.5,'e'],
[-1.4,-9.5,-1.4,-5.65],[-3,-5.65,-2.76,-5.65],[-1.64,-5.65,-1.4,-5.65],[-3,-7.85,-1.4,-7.85],[.18,-9.5,.18,-5.65]
]
export const board=[.42,-3.82,1.54], main=[-1.55,-4.18,1.35],com=[-2.8,-4.72,1.56], data=[.41,-3.82,.82]
export const colors=['#edaa36','#31b4e0','#f47751','#947ced','#35b995','#df609e']
export const kinds=['Aydınlatma','Priz','Cihaz','İletişim','Ortak alan','Algılama']
export const types={L:'Armatür',S:'Anahtar',P:'Priz',C:'Cihaz',D:'Veri',F:'Algılama',M:'Sensör',I:'Diafon',E:'Acil aydınlatma'}
const l=(x,z)=>[x,z,3.08,'L'],s=(x,z)=>[x,z,1.1,'S'],p=(x,z,y=.34)=>[x,z,y,'P'],c=(x,z,y=.6)=>[x,z,y,'C'],d=(x,z)=>[x,z,.38,'D']
export const nets=[
['A1','Salon ve mutfak',0,180,[s(-1.89,-1.65),l(-4.65,-2.5),l(-6.45,-2.5),l(-3.16,-2.5),l(-4.8,-1.22),l(-5.57,1.94),l(-2.8,.69),l(.05,.69),l(.05,3.2),l(-2.8,3.2)]],
['A2','Odalar ve antre',0,120,[s(.25,-3.86),l(-.67,-2.4),l(-.67,-.7),l(2.12,-.7),s(3.12,-1.36),l(5.22,-2),s(2.98,.11),l(4.52,2)]],
['A3','Banyo ve teras',0,100,[s(2.09,-1.33),l(1.8,-2.5),l(1.8,-3.41),s(1.12,3.87),l(-6.6,5),l(-3.2,5),l(0,5),l(3.2,5),l(6.6,5)]],
['P1','Salon prizleri',1,1600,[p(1.28,.47),p(1.28,1.85),p(1.28,2.27),p(1.28,3.36),p(-7.37,3.64),p(-7.37,-2.15,1.18)]],
['P2','Odalar ve antre',1,1800,[p(-1.89,-2.66),p(3.12,-1.89),p(4.22,-.11),p(6.92,-.11),p(7.37,-3.52),p(3.12,-3.36),p(3.5,.11),p(5.89,.11),p(7.37,3.68)]],
['P3','Tezgâh prizleri',1,2000,[p(-4.1,-3.86,1.19),p(-5.48,-3.86,1.19),p(-6.96,-3.86,1.19)]],
['P4','Teras prizi',1,500,[p(1.41,4.15,.64)]],
['C1','Fırın',2,2600,[c(-3.44,-3.86)]],['C2','Ocak',2,3600,[c(-4.79,-3.86)]],['C3','Bulaşık makinesi',2,1900,[c(-6.92,-3.86)]],['C4','Buzdolabı',2,350,[c(-2.61,-3.86)]],['C5','Çamaşır makinesi',2,2000,[c(-2.12,-2.24,1.14)]],['C6','İklimlendirme',2,1800,[c(-2.12,-2.46,2.61)]],
['V1','Veri ve diafon',3,0,[[.51,-3.86,1.14,'I'],d(1.28,1.48),d(3.42,.11),d(7.37,-3.71)]],
['Y1','Duman algılama',5,0,[[-.46,-.39,3.08,'F'],[4.09,-1.95,3.08,'F'],[3.55,1.1,3.08,'F'],[-2.03,2.21,3.08,'F']]],
['O1','Hol ve merdiven',4,90,[[-2.21,-4.78,3.08,'M'],l(-.4,-4.87),l(1.6,-6.47),l(1.6,-8.64),[.61,-4.79,3.08,'E']]],
['O2','Asansör beslemesi',4,5500,[c(-2.22,-6.66,2.8)]],
['O3','Bahçe ve su ögesi',4,1200,[c(-3.18,-5.82,.7)]]
].map(([id,name,k,w,nodes])=>({id,name,k,w,nodes,color:colors[k]}))
export const kw=w=>(w/1000).toLocaleString('tr-TR',{minimumFractionDigits:2})+' kW'
export const unit=nets.filter(a=>a.k!==4).reduce((v,a)=>v+a.w,0), common=nets.filter(a=>a.k===4).reduce((v,a)=>v+a.w*(a.id==='O1'?4:1),0)
export function routes(a) {
 const src=a.k===4?com:a.k===3?data:a.k===5?[-1.88,-4.16,1.56]:board,h=a.k===3?2.76:a.k===5?2.84:3.14
 const [x,z]=src, result=[]
 let i=nets.indexOf(a),bx=x-.11*(i%7)-.08,bz=(a.k===4?-5.16:a.k===5?-1.03:a.k===3?-1.23:i>=7&&i<=12?-3.29+(i-7)*.156:i===5?-3.55:-.24-.13*i)
 let pos=[bx,bz,h]
 result.push([src,[x,z,h],[bx,z,h],pos])
 for(let n of a.nodes){
 let [nx,nz]=n
 let next=[nx,bz,h]
 if(a.k===3) {pos=[bx,bz,h]}
 result.push([pos,next,[nx,nz,h],n])
 pos=next
 }
 return result
}
export const available=f=>nets.filter(a=>f===0||!['O2','O3'].includes(a.id))
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const length=p=>p.slice(1).reduce((s,q,i)=>s+dist(p[i],q),0)
// Animasyon için kaynaktan yüke doğru ağaç. d, yol başlangıcının panoya kablo boyunca uzaklığıdır.
// routes() ile aynı hatları kaplar, ancak ana hat üzerinde geri dönüş içermez. Böylece akış yönü tektir.
export function flows(a){
const first=routes(a)[0],[bx,bz,h]=first.at(-1),d=length(first),xs=a.nodes.map(n=>n[0]),out=[{p:first,d:0}]
for(const x of [Math.min(bx,...xs),Math.max(bx,...xs)])if(x!==bx)out.push({p:[[bx,bz,h],[x,bz,h]],d})
a.nodes.forEach((n,i)=>out.push({p:[[n[0],bz,h],[n[0],n[1],h],n.slice(0,3)],d:d+Math.abs(n[0]-bx),node:i}))
return out}
// 230 V, güç katsayısı 1 kabulüyle örnek akım.
export const amps=w=>(w/230).toLocaleString('tr-TR',{maximumFractionDigits:1})+' A'
