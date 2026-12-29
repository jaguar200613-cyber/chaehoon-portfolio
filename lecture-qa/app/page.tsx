'use client'
import {useState,useEffect,useRef} from 'react'
type Q={id:string,body:string,topic:string,created:number,score:number,mine:number}
export default function Page(){
 const [items,set]=useState<Q[]>([]),[body,type]=useState(''),[topic,pick]=useState('기타'),[latest,sort]=useState(false),[busy,lock]=useState(false),[note,say]=useState(''),[ready,connected]=useState(false)
 const seq=useRef(0)
 async function sync(action?:object){
 const id=++seq.current
 if(action){lock(true);say('')}
 try{
 const res=await fetch('/api/questions',action?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(action)}:{cache:'no-store'})
 if(res.status===429){say('10초 후에 다시 질문해 주세요.');return}
 if(!res.ok)throw Error()
 const data=await res.json()
 if(id===seq.current){set(data);connected(true)}
 if(action&&'body' in action){type('');say('게시판에 질문을 올렸습니다.');sort(true)}
 }catch{if(id===seq.current){connected(false);say('연결이 불안정합니다. 잠시 후 다시 시도해 주세요.')}}
 finally{if(action)lock(false)}
 }
 useEffect(()=>{sync();const t=setInterval(()=>{if(!document.hidden)sync()},8000);return()=>clearInterval(t)},[])
 return <main><header><b>drytree<span>.</span></b><a href="https://brunch.co.kr/@drytree21">이재훈 브런치 ↗</a></header>
 <section><small>2027년 미국 AI 시장　/　이재훈</small><h1>강연 Q&amp;A</h1><p>궁금한 점을 남기거나 듣고 싶은 질문에 투표하세요.</p></section>
 <form onSubmit={e=>{e.preventDefault();if(!busy&&body.trim())sync({body,topic})}}>
 <div className="topics">{['로보택시','로봇','우주 AI','투자','기타'].map(t=><button key={t} type="button" aria-pressed={t===topic} onClick={()=>pick(t)}>{t}</button>)}</div>
 <textarea aria-label="질문 내용" placeholder="예를 들어, 로보택시 한 대가 하루에 얼마나 달려야 이익이 날까요?" maxLength={300} value={body} onChange={e=>{type(e.target.value);say('')}}/>
 <div className="row"><small>{body.length} / 300</small><button className="primary" disabled={!body.trim()||busy}>질문 올리기 ↑</button></div></form>
 <aside>이름 없이 공개되며 강연자에게 이메일로도 전달됩니다. 개인정보는 적지 마세요.</aside>
 <div role="status">{note}</div>
 <div className="row bar"><strong>질문 <span>{items.length}</span></strong><div><button aria-pressed={!latest} onClick={()=>sort(false)}>인기순</button><button aria-pressed={latest} onClick={()=>sort(true)}>최신순</button></div></div>
 {!items.length&&<p className="empty">{ready?'첫 질문을 기다리고 있어요.':'질문을 불러오는 중입니다.'}</p>}
 {(latest?items:[...items].sort((a,b)=>b.score-a.score)).map(q=><article key={q.id}><div><small>{q.topic}　{new Date(q.created).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small><p>{q.body}</p></div><button aria-label={q.mine?'투표 취소':'투표하기'} aria-pressed={!!q.mine} disabled={busy} onClick={()=>sync({id:q.id,up:!q.mine})}>↑ {q.score}</button></article>)}
 </main>
}
