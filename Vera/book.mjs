import {chromium} from 'playwright-core'
import {walls,H,nets,ids,floors,kinds,types,available,routes,kw,unit,common} from './plan.js'
import {single,safety,points} from './schema.js'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
let fonts=''
for(let [name,f,w] of [['M','manrope',600],['C','cormorant-garamond',500]])for(let part of ['latin-ext','latin'])fonts+='@font-face{font-family:'+name+';src:url(node_modules/@fontsource/'+f+'/files/'+f+'-'+part+'-'+w+'-normal.woff2)}'
let start=`<!DOCTYPE html><html lang="tr"><meta charset=utf-8><title>Vera Rezidans</title><style>
${fonts}
@page{size:1280px 800px;margin:0}
*{box-sizing:border-box}
body{margin:0;background:#f9f7f1;color:#203432;font:16px M,Arial}
section{position:relative;width:1280px;height:800px;overflow:hidden;break-after:page;padding:44px 58px}
section:last-child{break-after:auto}
header,footer,.row{display:flex;align-items:center;justify-content:space-between}
header,footer,small{letter-spacing:2.4px;text-transform:uppercase;font-size:12px}
header{border-bottom:1px solid #b7bdb5;height:45px;padding-bottom:20px}header b{font:30px C;letter-spacing:5px}
footer{position:absolute;left:58px;right:58px;bottom:27px;border-top:1px solid #aaa8;padding-top:14px;font-size:11px;color:#626d64}
h1,h2,h3,p{margin:0}h1,h2,h3,strong{font:60px/1.06 C;letter-spacing:-1.7px}
h2{font-size:52px;margin:20px 0 19px}h3{font-size:36px;letter-spacing:-.8px}
p{color:#53605c;line-height:1.65;margin:14px 0 22px}
small{color:#936c3f;display:block}
img{object-fit:cover;display:block}
.cover{color:white;background-size:cover;background-position:center}
.cover main{position:absolute;bottom:79px;left:58px}
.cover small{color:#e6c698}.cover h1{font-size:107px;line-height:1;letter-spacing:-3.2px;margin:15px 0 30px}
.cover header{border:none}.cover header span{color:#23352f}
.cover aside{font-size:18px;word-spacing:3px}
.cover footer{color:#fff}
.wide{width:706px;height:522px}.desc{width:394px}
.rule{border-top:1px solid #b7bcb2;padding:12px 0 13px}
.rule strong{font-size:32px;letter-spacing:-.6px}
.rule em{font-style:normal;font-size:14px;color:#5a6b62}
.interior img{width:570px;height:387px}
.interior article{width:570px}.interior h3{margin-top:20px}
.interior p{font-size:15px}
svg{display:block;max-width:100%;max-height:100%}
.diagram{height:530px;width:795px}.diagram svg{width:100%}
.note{width:335px}.note p{font-size:15px}.note h3{font-size:31px}
.grid{width:100%;border-collapse:collapse;font-size:14px}
.grid th,.grid td{border-bottom:1px solid #b8c0b9;padding:3px 12px;text-align:left}
.grid th{background:#203432;color:#fff;font-weight:400;letter-spacing:1px}
.grid td:last-child,.grid th:last-child{text-align:right}
.legend{display:grid;grid-template-columns:1fr 1fr;gap:10px 24px;font-size:14px;margin:17px 0}
.key{display:flex;gap:12px;align-items:center}
.key b{color:#fff;display:inline-block;text-align:center;width:32px;padding:4px 0;border-radius:3px}
.plan{width:685px;height:547px;display:grid;place-items:center;background:#fff}
.plan svg{height:547px;width:678px}
.leg{width:437px}
.leg p{font-size:14px;margin:10px 0}
.leg .row{padding:7px 0;border-bottom:1px solid #c6c8bc}
.leg .row b{font-weight:400;font-size:15px}
.leg .row span{font-size:13px}
.fine{font-size:13px;line-height:1.5}
a{color:#6c512b}
</style>`
let page=(id,title,content,tag='ELEKTRİK  /  ÖN PROJE')=>`<section><header><b>VERA</b><span>${tag}</span></header><h2>${title}</h2>${content}<footer><span>Vera Rezidans &nbsp; / &nbsp; ${id.startsWith('E')?'Kavramsal tesisat &nbsp; · &nbsp; Uygulama için kullanılamaz':'Mimari konsept &nbsp; · &nbsp; Temsili görseller'}</span><span>${id}</span></footer></section>`
let stat=(a,b)=>'<div class="row rule"><strong>'+a+'</strong><em>'+b+'</em></div>'
let cover=`<section class="cover" style="background-image:linear-gradient(90deg,#0f201fe3,transparent 62%),linear-gradient(0deg,#0e191b70,transparent 38%),url(imgcover.jpg)"><header><b>VERA</b><span>MİMARİ KONSEPT &nbsp; / &nbsp; 01</span></header><main><small>Her katta tek daire</small><h1>Vera<br>Rezidans</h1><aside>4 kat &nbsp; · &nbsp; 4 daire &nbsp; · &nbsp; 2+1</aside></main></section>`
let sales=cover+page('M · 02','Teras boyunca uzanan bir yaşam alanı',`<div class="row"><img class="wide" src="imgaxo.jpg"><div class="desc"><small>Tip kat &nbsp; / &nbsp; D01–D04</small><p>Giriş holünden açık mutfağa ve salona geçiliyor. Salon ve ebeveyn odası aynı terasa açılıyor. İkinci oda ile banyo, dairenin giriş tarafında yer alıyor.</p>${stat('120 m²','Yaklaşık daire brüt alanı')+stat('30 m²','Yaklaşık teras alanı')+stat('3,45 m','Kat yüksekliği')}<p class="fine">Daire ve teras için sırasıyla 15 × 8 m ve 15 × 2 m aks ölçüleri esas alındı. Merdiven ve asansör çekirdeği bu alanlara dahil edilmedi. Ölçüler konsept modelden alınmıştır.</p></div></div>`,'MİMARİ  /  KAT PLANI')+
page('M · 03','Taş, ahşap ve sıcak ışık',`<div class="row interior"><article><img src="imgkitch.jpg"><h3>Açık mutfak</h3><p>Taş yüzeyli ada, mutfak ve yemek alanı arasında bir buluşma noktası oluşturuyor. Üç sarkıt, tezgâhın üzerinde sıralanıyor.</p></article><article><img src="imgode.jpg"><h3>Ebeveyn odası</h3><p>Başucundaki iki sarkıt, dokulu döşemeler ve ahşap yüzeyler günün sonunda daha yumuşak bir ışık sağlıyor.</p></article></div>`,'MİMARİ  /  İÇ MEKÂN')+
page('M · 04','Gün batımından sonra',`<div class="row"><div class="desc"><small>Bahçe cephesi</small><p>Cam korkuluklar bahçe manzarasını açık bırakıyor. Teras tavanındaki ince ışık çizgisi ve dikey ahşap kanatlar, cepheye derinlik veriyor.</p><h3>3B turu keşfedin</h3><p>Vera.html dosyasını açın. Güneş ve ay simgeleriyle günün iki farklı saatini karşılaştırın. Kat planından bir oda seçin, bakış yönünü sürükleyerek değiştirin ve yön tuşlarıyla yürüyün.</p><p class="fine">Kurgusal tasarım çalışmasıdır. Konum, satış taahhüdü veya onaylı proje beyanı içermez. Görseller doğrudan Three.js modelinden alınmıştır.</p></div><img class="wide" src="imgblue.jpg"></div>`,'MİMARİ  /  AYDINLATMA')
const palette=['#b9710d','#17769d','#b9472a','#764e9c','#258163','#ab3861'],total=unit*4+common
function plan(group){
let lines='',pts='',bg=''
let x=u=>u*34+332,y=v=>v*34+334
let path=(d,c,w=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
let label=(a,b,s,color='#89938e',fs=10)=>'<text x="'+x(a)+'" y="'+(y(b)+3)+'" fill="'+color+'" font-size="'+fs+'" text-anchor="middle">'+s+'</text>'
bg+='<rect x="77" y="198" width="510" height="272" fill="#f8f8f3"/>'
for(let [a,b,c,d,k] of walls)if(!['h','exit','d'].includes(k))bg+=path('M'+x(a)+' '+y(b)+'L'+x(c)+' '+y(d),k==='w'?'#98b2b6':'#687675',k==='w'?2:4)
bg+=path('M77 470v71h510v-71','#869791',2)
for(let i=0;i<10;i++)bg+=path('M'+x(.21)+' '+y(-5.72-i*.27)+'h92','#a9aba5')
bg+=path('M'+x(1.6)+' '+y(-5.72)+'v-85','#a9aba5')
for(let [a,b,s] of [[-4.93,-1.78,'MUTFAK'],[-.57,-1.71,'ANTRE'],[1.76,-2.03,'BANYO'],[5.66,-2.73,'ODA 2'],[4.96,2.86,'ODA 1'],[-3.35,2.41,'SALON'],[.26,5.69,'TERAS'],[-2.21,-7.26,'AS.'],[-.54,-6.14,'HOL']])bg+=label(a,b,s)
bg+=label(-5.51,-6.89,'15,00 × 8,00 m','#41736b',13)+label(-5.51,-6.39,'DAİRE AKSLARI','#41736b',9)
group.forEach((a,i)=>{
let col=[['#b15a0a','#d89921','#97682a'],['#0c73a1','#329a7f','#374393','#188eac'],['#ad4228','#ce8825','#c5527a','#7d3457','#e35325','#8e5c39']][a.k]?.[i]||palette[a.k]
for(let p of routes(a))lines+=path('M'+p.map(n=>x(n[0])+' '+y(n[1])).join('L'),col,1.72)
for(let [u,v,h,k] of a.nodes){
pts+='<circle cx="'+x(u)+'" cy="'+y(v)+'" r="6.28" fill="'+col+'" stroke="white" stroke-width="1"/>'+label(u,v,k,'white',8)
}
let [u,v]=routes(a)[0][0]
pts+='<rect x="'+(x(u)-4)+'" y="'+(y(v)-4)+'" width="8" height="8" fill="#1f302b"/>'
a.printcol=col
})
return '<svg viewBox="0 0 665 554">'+bg+lines+pts+'</svg>'
}
let tech=page('E · 01','Bina dağıtımı ve sayaçlar',`<div class="row"><div class="diagram">${single()}</div><div class="note"><small>Tek hat &nbsp; / &nbsp; Ana dağıtım</small><p>Şebeke girişi zemin kattaki ana dağıtım panosuna (ADP) ulaşır. Dört daire sayacı ve bir ortak alan sayacı öngörüldü.</p>${stat(kw(unit),'Bir daire')+stat(kw(common),'Ortak alanlar')+stat(kw(total),'Bina toplamı')}<p class="fine">Eşzamanlılık uygulanmadan toplanan örnek kurulu yüklerdir. Sözleşme gücü, talep gücü veya kesici seçimi için kullanılamaz.</p></div></div>`)+
page('E · 02','Tip daire panosu',`<div class="row"><div class="diagram">${single(0)}</div><div class="note"><small>D01 &nbsp; / &nbsp; D02 &nbsp; / &nbsp; D03 &nbsp; / &nbsp; D04</small><p>Dört pano aynı devre dizisini kullanır. DP, daire panosunu gösterir. Devre kodları 3B modelle aynıdır.</p>${stat('03','Aydınlatma devresi')+stat('04','Priz devresi')+stat('06','Cihaz devresi')}<p class="fine">RCBO, aşırı akım ve kaçak akım korumasını birleştiren cihazı ifade eder. Tip ve açma değerleri saha hesabına bırakıldı. Veri ve yangın hatları ayrı gösterildi.</p></div></div>`)
for(let [i,title,ks,note] of [[3,'Aydınlatma ve anahtarlar',[0],'Simgeler armatür gruplarını ve anahtar noktalarını gösterir. Dekoratif ışıklar bağlı oldukları grubun yüküne dahildir. Kumanda bağlantıları ve sürücü detayları gösterilmemiştir.'],[4,'Priz dağılımı',[1],'Salon ve TV duvarı, oda ve antre prizleri ile mutfak tezgâhı ayrı gruplandırıldı. Teras prizi için dış ortam koşulları yerinde doğrulanmalıdır.'],[5,'Sabit cihaz beslemeleri',[2],'Her cihaz ayrı bir devre olarak gösterildi. Cihaz güçleri varsayımsaldır. Kesin konum ve bağlantı biçimi cihaz seçimine göre değişir.'],[6,'İletişim, algılama ve ortak alanlar',[3,5,4],'O1 dört katta tekrarlanır. O2 ve O3 yalnız zemin kat çıkışlarıdır. O3, bahçe ve su ögesi için yerel pano sınırında biter. Yangın sistemi yalnızca kavramsal algılama noktalarını içerir.']]){
let group=nets.filter(a=>ks.includes(a.k)),svg=plan(group)
let keys=[...new Set(group.flatMap(a=>a.nodes.map(n=>n[3])))]
tech+=page('E · 0'+i,title,`<div class="row"><div class="plan">${svg}</div><div class="leg"><small>Tip kat / Şematik güzergâh</small><div class="legend"><div>■ &nbsp; Hat başlangıcı</div>${keys.map(k=>'<div>'+k+' &nbsp; '+types[k]+'</div>').join('')}</div>${group.map(a=>'<div class="row"><b class="key"><b style="background:'+a.printcol+'">'+a.id+'</b>'+a.name+'</b><span>'+a.nodes.length+' nokta</span></div>').join('')}<p>${note}</p><p class="fine">Ölçeksiz plan. Kesişimler elektriksel birleşim göstermez. Kot farklarını ve ayrı hatları 3B görünümden inceleyin.</p></div></div>`)
}
tech+=page('E · 07','Devre ve örnek yük çizelgesi',`<table class="grid"><tr><th>Kod</th><th>Devre</th><th>Bir gruptaki noktalar</th><th>Adet</th><th>Birim</th><th>Toplam</th></tr>${nets.map(a=>{
let n=['O2','O3'].includes(a.id)?1:4
return '<tr><td>'+a.id+'</td><td>'+a.name+'</td><td>'+points(a)+'</td><td>'+n+'</td><td>'+(a.w?kw(a.w):'—')+'</td><td>'+(a.w?kw(a.w*n):'—')+'</td></tr>'
}).join('')}<tr><th colspan="5">Toplam örnek kurulu yük • veri ve algılama beslemeleri hariç</th><th>${kw(total)}</th></tr></table>`)
let closing=page('E · 09','Doğrulama kapsamı',`<div class="row interior"><article><img style="height:355px" src="imgcables.jpg"><h3>Örnek izleme &nbsp; / &nbsp; P1</h3><p>Vera.html içinde Elektrik görünümünü açın. Katı ve P1 devresini seçin. Salon prizlerinin daire panosundan başlayan güzergâhı vurgulanır. ADP seçimi bina kolonlarını gösterir.</p></article><article style="padding-left:30px"><small>Ön proje sınırı</small><p>${safety}</p><small>Koordinasyon</small><p>Mimari ölçüler, giriş ve şaftlar, dağıtım şirketi bağlantı şartları, asansör ve su ögesi ekipmanları kesinleşmelidir. Yangın senaryosu, acil besleme, aydınlık düzeyleri ve zayıf akım altyapısı ayrıca projelendirilmelidir.</p><small>Veri dosyası</small><p>Nokta listesi model koordinatlarını metre olarak içerir. X sağa, Z terasa, Y yukarı yönelir. Başlangıç noktası zemin kat daire akslarının merkezidir. Kotlar uygulama ölçüsü değildir.</p><div class="fine">Teknik kapsam için &nbsp; <a href="https://www.emo.org.tr/ekler/d2a92a59851acc4_ek.pdf">EMO · Proje aşamaları</a> &nbsp; / &nbsp; <a href="https://www.emo.org.tr/ekler/9e4147c74baad63_ek.pdf">Gerilim düşümü</a></div></article></div>`)
tech+=page('E · 08','Ortak alan panosu',`<div class="row"><div class="diagram">${single(4)}</div><div class="note"><small>OP &nbsp; / &nbsp; Sayaç 05</small><p>Ortak alan devreleri, daire panolarından ayrı bir sayaç ve dağıtım grubu altında toplanır.</p>${stat(kw(4*nets[15].w),'Dört katın aydınlatması')+stat(kw(nets[16].w),'Asansör')+stat(kw(nets[17].w),'Bahçe ve su ögesi')}<p class="fine">K0 zemin katı, K1–K3 üst katları gösterir. Her katın aydınlatma çıkışı O1 kodunu taşır. Panodan sonraki kuvvet hatları ön proje seviyesindedir.</p></div></div>`)
tech+=closing
let csv=['Kat;Bölüm;Devre;Açıklama;Nokta;Tip;X (m);Z (m);Kat içi Y (m);Bina Y (m)']
for(let f=0;f<4;f++)for(let a of available(f))a.nodes.forEach(([x,z,y,k],j)=>csv.push([floors[f],a.k===4?'Ortak':ids[f],a.id,a.name,a.id+'-'+(j+1),types[k],...[x,z,y,y+H*f].map(v=>v.toFixed(2).replace('.',','))].join(';')))
fs.writeFileSync('../outputs/Vera-Noktalar.csv','\ufeff'+csv.join('\r\n'))
console.log('Points',csv.length-1,'loads',unit,common,total)
let browser=await chromium.launch({channel:'chrome',headless:true})
try{
let pg=await browser.newPage({viewport:{width:1280,height:800}})
for(let [name,pages] of [['Sunum',sales],['Elektrik',tech]]){
fs.writeFileSync('book.html',start+pages+'</html>')
await pg.goto(pathToFileURL(process.cwd()+'/book.html').href);await pg.evaluate(()=>document.fonts.ready)
console.log(await pg.evaluate(()=>[...document.querySelectorAll('section')].map(s=>Math.round(s.querySelector('footer')?.getBoundingClientRect().top-s.querySelector('footer')?.previousElementSibling.getBoundingClientRect().bottom))))
await pg.pdf({path:'../outputs/Vera-'+name+'.pdf',preferCSSPageSize:true,printBackground:true})
}
}finally{await browser.close()}
