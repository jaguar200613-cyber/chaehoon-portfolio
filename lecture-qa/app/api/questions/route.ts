import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 const db=env.DB!
 const voter=req.headers.get('cookie')?.match(/(?:^|; *)dtqa=([a-f0-9-]{36})(?:;|$)/)?.[1]||crypto.randomUUID()
 const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private,no-store','Set-Cookie':'dtqa='+voter+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000'}})
 if(req.method==='POST'){
  if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},403)
  const data=await req.json().catch(()=>null) as any
  if(typeof data?.id==='string'){
   if(data.up)await db.prepare('INSERT OR IGNORE INTO votes SELECT id,? FROM questions WHERE id=?').bind(voter,data.id).run()
   else await db.prepare('DELETE FROM votes WHERE voter=? AND qid=?').bind(voter,data.id).run()
  }else{
   const b=typeof data?.body==='string'?data.body.trim():''
   if(!b||b.length>300||!['로보택시','로봇','우주 AI','투자','기타'].includes(data?.topic))return reply({},400)
   const now=Date.now()
   const res=await db.prepare('INSERT INTO questions SELECT ?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM questions WHERE author=? AND created>?)').bind(crypto.randomUUID(),b,data.topic,now,voter,voter,now-10000).run()
   if(!res.meta.changes)return reply({},429)
  }
 }
 return reply((await db.prepare('SELECT q.id,q.body,q.topic,q.created,count(v.voter) AS score,max(CASE WHEN v.voter=? THEN 1 ELSE 0 END) AS mine FROM questions q LEFT JOIN votes v ON q.id=v.qid GROUP BY q.id ORDER BY q.created DESC').bind(voter).all()).results)
}
export const POST=GET
