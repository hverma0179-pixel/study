import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { openPDF, renderPage } from './pdf.js';
import { readWithVision, checkVision } from './vision.js';
import { readWithGemini } from './gemini.js';

const root=path.dirname(fileURLToPath(import.meta.url));
const dataDir=path.resolve(process.env.PERSONAL_DATA_DIR||'work/personal');
const model=process.env.PERSONAL_VISION_MODEL||'gemma3:4b';
const geminiKey=process.env.GEMINI_API_KEY||'';
const geminiModel=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
async function checkProvider(provider) {
  if (provider==='gemini') return {ready:!!geminiKey,error:geminiKey?'':'GEMINI_API_KEY सेट करके ऐप फिर चलाएँ।'};
  if (provider==='ollama') return checkVision(model);
  return {ready:false,error:'Provider सही नहीं है।'};
}
const port=Number(process.env.PERSONAL_PORT)||3001;
const docs=new Map(), running=new Set(), tasks=new Map();
let queue=Promise.resolve();
await fs.mkdir(dataDir,{recursive:true});
const filename=(id,ext)=>path.join(dataDir,id+'.'+ext);
async function save(doc) {
  const temp=filename(doc.id,randomUUID()+'.tmp');
  await fs.writeFile(temp,JSON.stringify(doc));
  await fs.rename(temp,filename(doc.id,'json'));
}
for (const file of await fs.readdir(dataDir)) {
  if (!file.endsWith('.json')) continue;
  try {
    const doc=JSON.parse(await fs.readFile(path.join(dataDir,file),'utf8'));
    if (['queued','processing'].includes(doc.status)) {
      doc.status='paused';doc.error='ऐप बंद हो गया था। Resume करें।';await save(doc);
    }
    docs.set(doc.id,doc);
  } catch (error) {console.error('Could not load saved notes:',error.message);}
}
const summary=d=>({id:d.id,title:d.title,status:d.status,total:d.total,done:d.pages.length,
  createdAt:d.createdAt,error:d.error,language:d.language,provider:d.provider||'ollama'});
function schedule(id) {
  if (running.has(id)) return;
  running.add(id);
  const job=queue.then(async()=>{
    const doc=docs.get(id);
    if (!doc) return;
    let opened;
    try {
      doc.status='processing';doc.error='';await save(doc);
      opened=await openPDF(await fs.readFile(filename(id,'pdf')));
      for (let n=doc.pages.length+1;n<=opened.pdf.numPages;n++) {
        const image=await renderPage(opened.pdf,n);
        const result=doc.provider==='gemini'
          ?await readWithGemini(image,{apiKey:geminiKey,model:geminiModel,language:doc.language})
          :await readWithVision(image,{model,language:doc.language});
        doc.pages.push({number:n,...result});await save(doc);
      }
      doc.status='ready';await save(doc);
    } catch (error) {
      doc.status='paused';doc.error=String(error.message||'Processing failed').slice(0,250);await save(doc);
    } finally {if (opened) await opened.close();}
  }).catch(error=>console.error('Personal processing:',error.message)).finally(()=>{running.delete(id);tasks.delete(id);});
  queue=job;tasks.set(id,job);
}
const app=express();
app.use(express.json({limit:'128kb'}));
const route=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const fail=(res,status,error)=>res.status(status).json({error});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:100*1024*1024,files:1,fields:3}});
app.get('/api/config',route(async(_req,res)=>res.json({maxMB:100,defaultProvider:'gemini',
  providers:{gemini:{...await checkProvider('gemini'),model:geminiModel},ollama:{...await checkProvider('ollama'),model}}})));
app.get('/api/docs',(_req,res)=>res.json([...docs.values()].map(summary).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))));
app.get('/api/docs/:id',(req,res)=>{
  const doc=docs.get(req.params.id);return doc?res.json(doc):fail(res,404,'Notes नहीं मिले।');
});
app.post('/api/docs',upload.single('pdf'),route(async(req,res)=>{
  const provider=req.body?.provider||'gemini',vision=await checkProvider(provider);
  if (!vision.ready) return fail(res,503,vision.error);
  if (!req.file) return fail(res,400,'PDF चुनें।');
  let opened;
  try {opened=await openPDF(req.file.buffer);} catch (error) {return fail(res,400,error.message);}
  const total=opened.pdf.numPages;await opened.close();
  if (!total||total>1000) return fail(res,400,'एक PDF में 1 से 1000 पेज चुनें।');
  const id=randomUUID(),language=['Hindi','English','Bilingual'].includes(req.body.language)?req.body.language:'Bilingual';
  const doc={id,title:String(req.body.title||req.file.originalname||'Notes').trim().slice(0,120),
    language,provider,total,pages:[],attempts:[],status:'queued',error:'',createdAt:new Date().toISOString()};
  await fs.writeFile(filename(id,'pdf'),req.file.buffer);await save(doc);docs.set(id,doc);schedule(id);
  res.status(202).json(summary(doc));
}));
app.post('/api/docs/:id/resume',route(async(req,res)=>{
  const doc=docs.get(req.params.id);
  if (!doc) return fail(res,404,'Notes नहीं मिले।');
  const vision=await checkProvider(doc.provider||'ollama');
  if (!vision.ready) return fail(res,503,vision.error);
  if (doc.status==='ready') return fail(res,400,'Notes पहले से तैयार हैं।');
  if (running.has(doc.id) && doc.status==='paused') await tasks.get(doc.id);
  if (!running.has(doc.id)) {doc.status='queued';doc.error='';await save(doc);schedule(doc.id);}
  res.json(summary(doc));
}));
app.get('/api/docs/:id/file',(req,res)=>{
  const doc=docs.get(req.params.id);
  return doc?res.type('application/pdf').sendFile(filename(doc.id,'pdf')):fail(res,404,'PDF नहीं मिली।');
});
app.post('/api/docs/:id/attempts',route(async(req,res)=>{
  const doc=docs.get(req.params.id);
  if (!doc||doc.status!=='ready') return fail(res,400,'पहले notes तैयार होने दें।');
  const topics=doc.pages.flatMap(p=>p.topics);
  const topic=req.body.topicId==='all'?null:topics.find(t=>t.id===req.body.topicId);
  const questions=(topic?[topic]:req.body.topicId==='all'?topics:[]).flatMap(t=>t.questions);
  if (!questions.length) return fail(res,400,'इस विषय में MCQ उपलब्ध नहीं हैं।');
  const answers=Array.isArray(req.body.answers)?req.body.answers:[];
  const results=questions.map((q,i)=>({...q,selected:Number.isInteger(answers[i])&&answers[i]>=0&&answers[i]<4?answers[i]:-1}));
  const correct=results.filter(q=>q.selected===q.answer).length;
  const wrong=results.filter(q=>q.selected!==-1&&q.selected!==q.answer).length;
  const attempt={id:randomUUID(),topicId:req.body.topicId,correct,wrong,unanswered:results.length-correct-wrong,
    max:results.length,at:new Date().toISOString(),results};
  doc.attempts.push(attempt);await save(doc);res.json(attempt);
}));
app.use(express.static(path.join(root,'public')));
app.use((error,_req,res,_next)=>{
  const message=error instanceof multer.MulterError?'PDF की सीमा 100 MB है।':'अनुरोध पूरा नहीं हुआ। फिर प्रयास करें।';
  console.error(error.message);fail(res,400,message);
});
app.listen(port,'127.0.0.1',()=>console.log('Personal StudyNest: http://127.0.0.1:'+port));
