import {nets,kw,unit,common,ids,colors,kinds,types} from './plan.js'
export const safety='Ön proje • Uygulama için kullanılamaz. Yükler örnektir. Şebeke verileri, eşzamanlılık, faz dengesi, kablo kesitleri, gerilim düşümü, kısa devre, seçicilik, kaçak akım koruması, topraklama ve ıslak hacim koşulları yetkili elektrik mühendisi tarafından doğrulanmalıdır.'
export function single(f=-1){
let v='',dark='#233638',gray='#56706d',gold='#98652b'
let txt=(x,y,s,size=13,fill=dark,anchor='middle')=>v+='<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" text-anchor="'+anchor+'">'+s+'</text>'
function path(d,col=gray,w=1.6){v+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w+'"/>'}
function box(x,y,w,h,s,sub='',col=dark){
v+='<rect fill="#fffefa" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" stroke="'+col+'"/>'
txt(x+w/2,y+h/2+(sub?-3:4),s,13,col)
if(sub)txt(x+w/2,y+h/2+14,sub,11,gray)}
function fuse(x,y){path('M'+x+' '+y+'h12m0 0l17 -9m0 9h14')
for(let dx of [12,29])v+='<circle cx="'+(x+dx)+'" cy="'+y+'" r="2.6" fill="'+dark+'"/>'}
if(f<0){
box(10,12,148,49,'Şebeke','AG • varsayım');path('M158 36H202');box(202,12,186,49,'Ana kesici + koruma','Değerler hesapla seçilir')
path('M388 36H430');box(430,12,155,49,'Ana dağıtım','ADP • zemin kat')
path('M585 36H633');box(633,12,155,49,'Aşırı gerilim','Paralel koruma')
path('M507 61V88H49V336',dark,3)
for(let i=0;i<5;i++){
let y=116+i*55
path('M49 '+y+'H89');fuse(89,y);path('M132 '+y+'H167M302 '+y+'H378M525 '+y+'H588')
box(167,y-19,135,38,'Sayaç 0'+(i+1));box(378,y-19,147,38,i===4?'Ortak pano':'DP · '+ids[i])
box(588,y-21,200,42,i===4?'O1 × 4  /  O2  /  O3':'A1–A3  /  P1–P4  /  C1–C6',kw(i===4?common:unit),gold)
}
txt(48,385,'PE',13,gray);path('M69 380H787M97 380v13m-14 0h28m-23 5h18m-13 5h8','#378565',2)
txt(418,401,'Ana topraklama barası   /   Eşpotansiyel kuşaklama ve koruma iletkenleri',12,gray)
box(12,427,206,42,'İletişim girişi');path('M218 448H275M469 448H530')
box(275,427,194,42,'Kat dağıtımı');box(530,427,258,42,'V1  ·  Veri ve diafon  ×  4')
box(12,480,206,42,'Yangın paneli');path('M218 501H275M469 501H530')
box(275,480,194,42,'Algılama hattı');box(530,480,258,42,'Y1  ·  Duman algılama  ×  4')
 }else if(f===4){
box(18,12,164,50,'Sayaç 05','Ortak alanlar')
path('M182 37H238M413 37H470M610 37H657')
box(238,12,175,50,'Ayırma ve koruma');box(470,12,140,50,'Ortak pano','OP');box(657,12,125,50,kw(common),'Toplam')
path('M540 62V89H54V394',dark,3)
for(let i=0;i<6;i++){
let a=nets[i<4?15:i===4?16:17],y=121+54.6*i
path('M54 '+y+'H87');fuse(87,y);path('M130 '+y+'H164M254 '+y+'H283M581 '+y+'H627')
box(164,y-19,90,38,a.id+(i<4?' · K'+i:''))
box(283,y-20,298,40,i<4?['Zemin kat','1. kat','2. kat','3. kat'][i]+' / '+a.name:a.name)
box(627,y-19,155,38,kw(a.w),'',gold)
}
txt(400,454,'O1 · Hol ve merdiven grubu, her katta sensör ve temsili acil aydınlatma içerir.',14,gray)
txt(400,482,'O2 · Asansör kumanda panosu sınırı     /     O3 · Bahçe ve su ögesi yerel panosu sınırı',13,gray)
txt(400,508,'Motor ve özel alan koruma düzenleri ekipman seçimi ile kesinleşir.',12,gray)
}else{
box(8,7,142,42,'Sayaç 0'+(f+1));path('M150 28H202M358 28H406M565 28H617')
box(202,7,156,42,'Daire ana kesici');box(406,7,159,42,'DP · '+ids[f]);box(617,7,176,42,kw(unit),'Örnek kurulu yük')
path('M486 49V68H50V474',dark,3)
txt(148,87,'KORUMA',10,gray);txt(324,87,'DEVRE',10,gray);txt(658,87,'YÜK / NOKTA',10,gray)
nets.slice(0,13).forEach((a,i)=>{
let y=108+i*30.5
path('M50 '+y+'H69');fuse(69,y);path('M112 '+y+'H227M272 '+y+'H305',a.color,2)
txt(161,y-4,'RCBO*',10);box(227,y-12,45,24,a.id)
txt(306,y+4,a.name,13,dark,'start');txt(609,y+4,kw(a.w),12,gold,'end');txt(774,y+4,a.nodes.length+' nokta',12,gray,'end')
path('M305 '+(y+12)+'H778','#d3d9d5',.7)
})
txt(402,511,'* Devre başına aşırı akım ve kaçak akım koruması varsayılmıştır. N ve PE bağlantıları sadeleştirilmiştir.',12,gray)
}
return '<svg viewBox="0 0 800 535" style="font-family:M,Arial">'+v+'</svg>'
}
export function points(a){
let counts={};for(let n of a.nodes)counts[n[3]]=(counts[n[3]]||0)+1
return Object.entries(counts).map(([k,n])=>n+' '+types[k].toLocaleLowerCase('tr')).join(' · ')
}
