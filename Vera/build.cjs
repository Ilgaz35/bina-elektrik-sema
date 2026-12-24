const fs=require('fs'),esbuild=require('esbuild')
const read=n=>fs.readFileSync(n,'utf8').replace(/^\uFEFF/,'')
const b64=n=>fs.readFileSync(n).toString('base64')
fs.writeFileSync('scene.js',['head.js','kit.js','interior.js','model.js'].map(read).join('\n'))
let files='dikhololo_sunset rosendal_park_sunset plastered_wall_02 fine_grained_wood marble_01 herringbone_parquet large_floor_tiles_02 grass_ground'.split(' ')
let fonts=''
for(let [name,f,w] of [['M','manrope',600],['C','cormorant-garamond',500]])for(let part of ['latin-ext','latin'])fonts+='@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+b64('node_modules/@fontsource/'+f+'/files/'+f+'-'+part+'-'+w+'-normal.woff2')+') format("woff2");}'
fs.writeFileSync("main.js",read("app.js")+"\n"+read("ui.js"))
let js=esbuild.buildSync({entryPoints:["main.js"],bundle:true,minify:!process.env.DEV,write:false}).outputFiles[0].text
fs.mkdirSync('../outputs',{recursive:true})
fs.writeFileSync('../outputs/Vera.html',read('template.html').replace('</body>',()=>'<template id="licenses">'+['three','@fontsource/manrope','@fontsource/cormorant-garamond'].map(n=>read('node_modules/'+n+'/LICENSE').replaceAll('<','&lt;')).join('\n')+'\nTextures and panoramas, CC0, https://polyhaven.com/ '+files.join(', ')+'</template></body>').replace('/*fonts*/',()=>fonts).replace('/*main*/',()=>'const ASSETS='+JSON.stringify(files.map(f=>'data:image/jpeg;base64,'+b64(f+'.jpg')))+';'+js.replace(/<\/script/gi,'<\\/script')))

