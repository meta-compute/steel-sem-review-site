const ids=new Set(frames.map(r=>r.id))
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
const json=(out,status=200)=>Response.json(out,{status,headers})
const cell=v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
async function handle(req,env){
 const url=new URL(req.url),path=url.pathname
 if(req.method==='POST'&&path==='/api/reviews'){
  if((req.headers.get('origin')&&req.headers.get('origin')!==url.origin)||!req.headers.get('content-type')?.startsWith('application/json'))return json({},403)
  if(+req.headers.get('content-length')>12000)return json({},413)
  const {id,label,notes,rev}=await req.json().catch(()=>null)||{}
  if(!ids.has(id)||!['Brittle','Ductile','Mixed'].includes(label)||typeof notes!=='string'||notes.length>1200||!Number.isSafeInteger(rev)||rev<0)return json({},400)
  const updated=new Date().toISOString()
  const result=await env.DB.prepare('INSERT OR IGNORE INTO reviews(id,rev,label,notes,updated) SELECT ?,?,?,?,? WHERE (SELECT COALESCE(MAX(rev),0) FROM reviews WHERE id=?)=?').bind(id,rev+1,label,notes.trim(),updated,id,rev).run()
  return result.meta.changes?json({id,label,notes:notes.trim(),updated,rev:rev+1}):json({},409)
 }
 if(!['GET','HEAD'].includes(req.method))return json({},405)
 if(path==='/'||path==='/index.html')return new Response(page.replace('FRAME_DATA',JSON.stringify(frames)),{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
 if(path==='/api/reviews'||path==='/evaluations.csv'){
  const {results}=await env.DB.prepare('SELECT r.* FROM reviews r JOIN (SELECT id,max(rev) rev FROM reviews GROUP BY id) v ON v.id=r.id AND v.rev=r.rev').all()
  if(path==='/api/reviews')return json(results)
  const by=new Map(results.map(r=>[r.id,r]))
  const rows=[['ID','Professor classification','Notes','Updated (UTC)','Condition','Magnification','Detector','Flag','TinyViT-21M','Tip-Adapter','ChatGPT Astra 6.3','Original','Revision']]
  for(const f of frames){const a=by.get(f.id)||{};rows.push([f.id,a.label,a.notes,a.updated,f.folder,f.mag+'×',f.detector,f.triage,f.tinyvit21m,f.tip_adapter,f.astra,f.source,a.rev])}
  return new Response(rows.map(row=>row.map(cell).join(',')).join('\r\n'),{headers:{...headers,'Content-Type':'text/csv;charset=utf-8'}})
 }
 return env.ASSETS?env.ASSETS.fetch(req):json({},404)
}
export default {async fetch(req,env){try{return await handle(req,env)}catch(e){console.error(e.message);return json({},503)}}}
