import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';
import { inspectPDF, processPDF, hasAI, hasCloudAI } from './process.js';
import { sample } from './sample.js';
import { installImports } from './imports.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hosted=!!process.env.DATABASE_URL;
const supaURL=process.env.SUPABASE_URL, supaKey=process.env.SUPABASE_ANON_KEY;
if ((hosted && (!supaURL || !supaKey)) || (!hosted && (supaURL || supaKey)))
  throw new Error('Set DATABASE_URL, SUPABASE_URL and SUPABASE_ANON_KEY together.');
const supa=()=>createClient(supaURL,supaKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const admins=new Set((process.env.ADMIN_EMAILS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean));
const store=createStore();
await store.init();
for (const row of await store.list('doc')) {
  if (['queued','processing'].includes(row.payload.status)) {
    await store.put('doc',row.id,row.owner,{...row.payload,status:'paused',
      error:'Server दोबारा शुरू हुआ। Resume करके बचे हुए पेज बनाएँ।'});
  }
}
const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'128kb'}));
const limitMB=Math.max(1,Math.min(500,Number(process.env.MAX_PDF_MB)||100));
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:limitMB*1024*1024,files:1,fields:8}});
const route=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const fail=(res,status,message)=>res.status(status).json({error:message});
const isAdmin=req=>hosted ? admins.has((req.identity.email||'').toLowerCase()) : true;
const event=async(owner,type,detail={})=>{
  const id=randomUUID();
  await store.put('event',id,owner,{id,type,detail,at:new Date().toISOString()});
};
const publicDoc=d=>({...d,topics:(d.topics||[]).map(t=>({
  id:t.id,title:t.title,page:t.page,bullets:t.bullets,source:t.source,questionCount:t.questions?.length||0
}))});
const summary=d=>({id:d.id,name:d.name,grade:d.grade,board:d.board,subject:d.subject,
  status:d.status,engine:d.engine,done:d.done,total:d.total,createdAt:d.createdAt,
  chunked:d.chunked,uploadComplete:d.uploadComplete,receivedPages:d.receivedPages,partCount:d.partCount,sourceSize:d.sourceSize,sourceName:d.sourceName,
  topicCount:d.topics?.length||0,questionCount:(d.topics||[]).reduce((n,t)=>n+(t.questions?.length||0),0),error:d.error});
const getDoc=async(id,owner)=>id==='sample'?sample:(await store.get('doc',id,owner))?.payload;
app.get('/health',(_req,res)=>res.json({ok:true}));
app.get('/api/config',(_req,res)=>res.json({hosted,ai:hasAI(),cloudAI:hasCloudAI(),ollamaAI:!!process.env.OLLAMA_URL,maxPdfMB:limitMB}));
app.get('/api/sample',(_req,res)=>res.json(publicDoc(sample)));

app.post('/api/auth/:action',route(async(req,res)=>{
  if (!hosted) return fail(res,400,'Local mode में account आवश्यक नहीं है।');
  const {email,password,name,refreshToken}=req.body||{};
  const client=supa();
  let result;
  if (req.params.action==='signup') {
    if (!String(name||'').trim()) return fail(res,400,'अपना नाम लिखें।');
    result=await client.auth.signUp({email,password,options:{data:{name:String(name).trim().slice(0,80)}}});
  } else if (req.params.action==='login') result=await client.auth.signInWithPassword({email,password});
  else if (req.params.action==='refresh') result=await client.auth.refreshSession({refresh_token:refreshToken});
  else return fail(res,404,'Unknown action');
  if (result.error) return fail(res,400,result.error.message);
  const session=result.data.session;
  res.json({session:session?{accessToken:session.access_token,refreshToken:session.refresh_token,expiresAt:session.expires_at}:null,
    user:result.data.user?{id:result.data.user.id,name:result.data.user.user_metadata?.name,email:result.data.user.email}:null,
    confirmationRequired:!session});
}));

app.use('/api',route(async(req,res,next)=>{
  if (hosted) {
    const token=(req.headers.authorization||'').replace(/^Bearer /,'');
    if (!token) return fail(res,401,'कृपया sign in करें।');
    const {data,error}=await supa().auth.getUser(token);
    if (error || !data.user) return fail(res,401,'Session समाप्त हो गया। फिर sign in करें।');
    req.identity={id:data.user.id,email:data.user.email,name:data.user.user_metadata?.name};
  } else {
    const id=String(req.headers['x-study-profile']||'');
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))
      return fail(res,401,'पहले अपना नाम दर्ज करें।');
    req.identity={id};
  }
  next();
}));
app.get('/api/profile',route(async(req,res)=>{
  const p=await store.get('profile',req.identity.id,req.identity.id);
  res.json({name:p?.payload.name||req.identity.name||'',admin:isAdmin(req),email:req.identity.email||''});
}));
app.post('/api/profile',route(async(req,res)=>{
  const name=String(req.body.name||'').trim().slice(0,80);
  if (!name) return fail(res,400,'नाम लिखें।');
  const exists=await store.get('profile',req.identity.id,req.identity.id);
  await store.put('profile',req.identity.id,req.identity.id,{name});
  if (!exists) await event(req.identity.id,'profile.created');
  res.json({name,admin:isAdmin(req),email:req.identity.email||''});
}));
app.get('/api/docs',route(async(req,res)=>{
  const rows=await store.list('doc',req.identity.id);
  res.json(rows.map(r=>summary(r.payload)));
}));
app.get('/api/docs/:id',route(async(req,res)=>{
  const d=await getDoc(req.params.id,req.identity.id);
  if (!d) return fail(res,404,'Notes नहीं मिले।');
  res.json(publicDoc(d));
}));
app.get('/api/docs/:id/file',route(async(req,res)=>{
  const r=await store.get('doc',req.params.id,req.identity.id,true);
  const file=r?.file_data||(r?.payload.chunked?await imports.restoreFile(req.params.id,req.identity.id):null);
  if (!file) return fail(res,404,'PDF उपलब्ध नहीं है।');
  res.type('application/pdf').attachment('study-notes.pdf').send(file);
}));

const running=new Set();
let queue=Promise.resolve();
function enqueue(id,owner) {
  if (running.has(id)) return;
  running.add(id);
  queue=queue.then(async()=>{
    const row=await store.get('doc',id,owner,true);
    if (!row) return;
    let d=row.payload;
    try {
      d={...d,status:'processing',error:''};
      await store.put('doc',id,owner,d);
      const result=await processPDF(row.file_data,d,{topics:d.topics,done:d.done,skippedPages:d.skippedPages},async progress=>{
        d={...d,...progress}; await store.put('doc',id,owner,d);
      });
      d={...d,...result,status:'ready'};
      await store.put('doc',id,owner,d);
      await event(owner,'notes.ready',{documentId:id,topics:d.topics.length});
    } catch (e) {
      d={...d,status:'paused',error:String(e.message||'Processing failed').slice(0,250)};
      await store.put('doc',id,owner,d);
      await event(owner,'notes.paused',{documentId:id});
    }
  }).catch(()=>{}).finally(()=>running.delete(id));
}
const imports=installImports(app,{store,route,fail,event,summary,limitMB});
app.post('/api/docs',upload.single('pdf'),route(async(req,res)=>{
  if (!req.file) return fail(res,400,'PDF चुनें।');
  const bytes=req.file.buffer;
  const total=await inspectPDF(bytes);
  const id=randomUUID(), owner=req.identity.id;
  const clean=(v,f)=>String(v||f).trim().slice(0,100)||f;
  const engine=req.body.engine==='local' || !hasAI()?'local':hasCloudAI()?(process.env.OLLAMA_URL?'pool':'cloudflare'):'ollama';
  const d={id,name:clean(req.body.name,'Study notes'),grade:clean(req.body.grade,'10'),
    board:clean(req.body.board,'MP Board'),subject:clean(req.body.subject,'General'),
    language:clean(req.body.language,'Hindi'),engine,status:'queued',total,done:0,topics:[],
    createdAt:new Date().toISOString()};
  await store.put('doc',id,owner,d,bytes);
  await event(owner,'notes.uploaded',{documentId:id,name:d.name,pages:total,engine});
  enqueue(id,owner);
  res.status(202).json(summary(d));
}));
app.post('/api/docs/:id/resume',route(async(req,res)=>{
  const row=await store.get('doc',req.params.id,req.identity.id);
  if (!row) return fail(res,404,'Notes नहीं मिले।');
  if (row.payload.status==='ready') return fail(res,400,'Notes पहले से तैयार हैं।');
  if (row.payload.chunked) {await imports.resume(row.id,req.identity.id);return res.json({ok:true});}
  if (!running.has(row.id)) {
    const restart=!row.payload.topics?.length && row.payload.done>=row.payload.total;
    const d={...row.payload,...(restart?{done:0,skippedPages:[]}:{}),status:'queued',error:''};
    await store.put('doc',row.id,req.identity.id,d);
    enqueue(row.id,req.identity.id);
  }
  res.json({ok:true});
}));
app.post('/api/docs/:id/local',route(async(req,res)=>{
  const row=await store.get('doc',req.params.id,req.identity.id);
  if (!row || running.has(req.params.id)) return fail(res,400,'Notes अभी उपलब्ध नहीं हैं।');
  if (row.payload.chunked) {
    if (row.payload.status!=='paused') return fail(res,400,'पहले processing रुकने दें।');
    await imports.resume(row.id,req.identity.id,true);return res.json({ok:true});
  }
  const d={...row.payload,engine:'local',topics:[],skippedPages:[],done:0,status:'queued',error:''};
  await store.put('doc',row.id,req.identity.id,d);
  enqueue(row.id,req.identity.id);
  res.json({ok:true});
}));

function safeSession(s) {
  return {id:s.id,docId:s.docId,topic:s.topic,startedAt:s.startedAt,duration:s.duration,
    negative:s.negative,questions:s.questions.map(({id,question,options})=>({id,question,options}))};
}
app.post('/api/tests/start',route(async(req,res)=>{
  const {docId,topicId}=req.body;
  const d=await getDoc(docId,req.identity.id);
  if (!d || (d.status!=='ready' && !(topicId!=='all' && d.topics?.some(t=>t.id===topicId))))
    return fail(res,400,'पहले तैयार topic चुनें।');
  const topics=topicId==='all'?d.topics:d.topics.filter(t=>t.id===topicId);
  const questions=topics.flatMap(t=>t.questions||[]).slice(0,50);
  if (!questions.length) return fail(res,400,'इस topic में MCQ उपलब्ध नहीं हैं।');
  const duration=Math.max(30,Math.min(3600,Math.round(Number(req.body.duration)||300)));
  const id=randomUUID(), s={id,docId,docName:d.name,topic:topicId==='all'?'All topics':topics[0].title,
    startedAt:Date.now(),duration,negative:!!req.body.negative,questions};
  await store.put('session',id,req.identity.id,s);
  await event(req.identity.id,'test.started',{sessionId:id,documentId:docId,topic:s.topic});
  res.json(safeSession(s));
}));
app.get('/api/tests/:id',route(async(req,res)=>{
  const row=await store.get('session',req.params.id,req.identity.id);
  if (!row) return fail(res,404,'Test session नहीं मिला।');
  res.json(safeSession(row.payload));
}));
app.post('/api/tests/:id/submit',route(async(req,res)=>{
  const row=await store.get('session',req.params.id,req.identity.id);
  if (!row) return fail(res,404,'Test session नहीं मिला।');
  const s=row.payload, existing=await store.get('attempt',s.id,req.identity.id);
  if (existing) return res.json(existing.payload);
  const elapsed=Math.max(0,Math.floor((Date.now()-s.startedAt)/1000));
  const late=elapsed>s.duration+15, answers=Array.isArray(req.body.answers)?req.body.answers:[];
  let correct=0,wrong=0,unanswered=0;
  const results=s.questions.map((q,i)=>{
    const selected=!late && Number.isInteger(answers[i]) && answers[i]>=0 && answers[i]<4?answers[i]:-1;
    if (selected===-1) unanswered++; else if (selected===q.answer) correct++; else wrong++;
    return {...q,selected};
  });
  const result={id:s.id,docId:s.docId,docName:s.docName,topic:s.topic,correct,wrong,unanswered,
    score:correct-(s.negative?wrong*0.25:0),max:s.questions.length,elapsed:Math.min(elapsed,s.duration),
    late,results,at:new Date().toISOString()};
  await store.put('attempt',s.id,req.identity.id,result);
  await event(req.identity.id,'test.submitted',{sessionId:s.id,score:result.score,max:result.max});
  res.json(result);
}));
app.post('/api/events',route(async(req,res)=>{
  const {type,sessionId}=req.body||{};
  if (!['test.hidden','test.visible'].includes(type)) return fail(res,400,'Unknown event');
  const row=await store.get('session',String(sessionId||''),req.identity.id);
  if (!row) return fail(res,404,'Test session नहीं मिला।');
  await event(req.identity.id,type,{sessionId});
  res.json({ok:true});
}));
app.get('/api/attempts',route(async(req,res)=>res.json((await store.list('attempt',req.identity.id))
  .map(r=>{const {results,...rest}=r.payload;return rest;}))));
app.get('/api/admin',route(async(req,res)=>{
  if (!isAdmin(req)) return fail(res,403,'Admin access उपलब्ध नहीं है।');
  const owner=hosted?undefined:req.identity.id;
  const [profiles,docs,attempts,events]=await Promise.all(['profile','doc','attempt','event'].map(k=>store.list(k,owner)));
  const names=Object.fromEntries(profiles.map(p=>[p.owner,p.payload.name]));
  res.json({scope:hosted?'all':'device',students:profiles.map(p=>({id:p.owner,name:p.payload.name,
    documents:docs.filter(d=>d.owner===p.owner).length,tests:attempts.filter(a=>a.owner===p.owner).length})),
    attempts:attempts.map(a=>{const {results,...r}=a.payload;return {...r,student:names[a.owner]||'Learner'};}),
    events:events.map(e=>({...e.payload,student:names[e.owner]||'Learner'}))});
}));
app.get('/vendor/pdf-lib.min.js',(_req,res)=>res.sendFile(path.join(root,'node_modules','pdf-lib','dist','pdf-lib.min.js')));
app.use(express.static(path.join(root,'public'),{maxAge:'1h'}));
app.get('/{*path}',(_req,res)=>res.sendFile(path.join(root,'public','index.html')));
app.use((err,_req,res,_next)=>{
  if (err instanceof multer.MulterError) return fail(res,400,`PDF सीमा ${limitMB} MB है। छोटी PDF चुनें।`);
  console.error(err.message);
  fail(res,500,err.message?.startsWith('PDF पढ़ी')?err.message:'अनुरोध पूरा नहीं हुआ। फिर कोशिश करें।');
});
const port=Number(process.env.PORT)||3000;
app.listen(port,'0.0.0.0',()=>console.log(`StudyNotes listening on ${port} (${hosted?'hosted':'local demo'})`));
