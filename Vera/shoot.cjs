const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
try{
let pg=await b.newPage({viewport:{width:1920,height:1200}})
pg.on('pageerror',e=>console.log(e.message.slice(0,1200)))
pg.on('console',e=>console.log(e.text().slice(0,900)))
await pg.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Vera.html')).href)
await pg.waitForFunction(()=>window.ready,null,{timeout:55000})
for(let [n,...options] of [
['cover',0,false,0,'*',[-12.9,4.65,30.7],[-2.25,6.5,2.12],41],
['blue',0,true,0,'*',[10.7,3.05,31.44],[0,6.06,1.7],40],
['salon',2,false,0,'*',[-3.82,5,3.46],[-2.05,4.73,.11],63],
['ode',2,false,2,'*',null,null,64],
['kitch',2,false,1,'*',null,null,62],
['axo',1,false,0,'*',[.3,37,10],[0,3.84,-1.18],32],
['cables',3,false,0,'P1',[6.2,25.8,20.2],[0,5,-1],37],
['room',2,true,3],['bath',2,false,4],['tv',2,true,0,'*',[-4.02,4.93,.1],[.77,4.65,1.97],59]
]){
if(process.argv.length>2&&!process.argv.includes(n))continue
let data=await pg.evaluate(a=>window.frame(...a),options)
let buf=Buffer.from(data.split(',')[1],'base64');fs.writeFileSync('img'+n+'.jpg',buf);await require('sharp')(buf).resize(680).toFile('mini'+n+'.jpg');console.log(n)
}
}finally{await b.close()}
})()
