import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import worker from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
for (const f of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort()) db.exec(fs.readFileSync('drizzle/'+f,'utf8'))
const env={DB:{prepare(sql){
  const st=db.prepare(sql)
  return {bind:(...args)=>({run:()=>({meta:st.run(...args)})}),all:()=>({results:st.all()})}
}}}
function call(path,data){
  const init=data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{}
  return worker.fetch(new Request('https://example.org/'+path,init),env)
}
test('all frame IDs have unique entries and JPEG previews',async()=>{
  const data=JSON.parse(fs.readFileSync('frames.json','utf8'))
  assert.equal(data.length,198)
  assert.equal(new Set(data.map(r=>r.id)).size,198)
  for(const r of data) assert.equal(fs.readFileSync('public/images/'+r.id+'.jpg').readUInt16BE(0),0xffd8)
  assert.match(await (await call('')).text(),/Fracture surface review/)
})
test('evaluation validation, conflict detection, edit and export',async()=>{
  const post=data=>call('api/reviews',data)
  const row={id:'R1',label:'Mixed',notes:'',rev:0}
  assert.equal((await post({...row,label:''})).status,400)
  assert.equal((await post(row)).status,200)
  assert.equal((await post(row)).status,409)
  assert.equal((await post({...row,label:'Ductile',rev:1})).status,200)
  const records=await (await call('api/reviews')).json()
  assert.equal(records.length,1)
  assert.equal(records[0].label,'Ductile')
  const csv=await (await call('evaluations.csv')).text()
  assert.equal(csv.split('\r\n').length,199)
  assert.match(csv,/"R1","Ductile"/)
})
