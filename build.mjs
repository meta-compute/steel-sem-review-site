import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const data=JSON.parse(read('frames.json'))
const page=read('gallery.html').replace('SHEETLINK','https://docs.google.com/spreadsheets/d/1ZerFllKgN-dA86vCqna4If8qPReIraCM3Ybod52jFTg/edit')
const code='const frames='+JSON.stringify(data)+';\nconst page='+JSON.stringify(page)+';\n'+read('server.mjs')
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',code)
