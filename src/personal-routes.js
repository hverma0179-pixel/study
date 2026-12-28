import { randomUUID } from 'node:crypto';
import { openPDF, renderPage } from '../personal/pdf.js';
import { readWithGemini } from '../personal/gemini.js';

export async function installPersonalRoutes(app,{store,route,fail,isAdmin,event,upload,limitMB}) {
  const apiKey=process.env.GEMINI_API_KEY||'';
  const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
  const running=new Map();
  let queue=Promise.resolve();
  const guard=(req,res,next)=>isAdmin(req)?next():fail(res,403,'Personal workspace उपलब्ध नहीं है।');
  const summary=d=>({id:d.id,title:d.title,language:d.language,status:d.status,
    total:d.total,done:d.pages.length,error:d.error,createdAt:d.createdAt,model:d.model});
  for (const row of await store.list('personalDoc')) {
    if (['queued','processing'].includes(row.payload.status)) {
      await store.put('personalDoc',row.id,row.owner,{...row.payload,status:'paused',
        error:'Server दोबारा शुरू हुआ। Resume करें।'});
    }
  }
  function schedule(id,owner) {
    if (running.has(id)) return;
    const job=queue.then(async()=>{
      const row=await store.get('personalDoc',id,owner,true);
      if (!row) return;
      let d=row.payload,opened;
      try {
        d={...d,status:'processing',error:''};await store.put('personalDoc',id,owner,d);
        opened=await openPDF(row.file_data);
        for (let n=d.pages.length+1;n<=opened.pdf.numPages;n++) {
          const image=await renderPage(opened.pdf,n);
          const result=await readWithGemini(image,{apiKey,model:d.model,language:d.language});
          d={...d,pages:[...d.pages,{number:n,...result}]};
          await store.put('personalDoc',id,owner,d);
        }
        d={...d,status:'ready'};await store.put('personalDoc',id,owner,d);
        await event(owner,'personal.ready',{documentId:id,pages:d.pages.length});
      } catch (error) {
        d={...d,status:'paused',error:String(error.message||'Processing failed').slice(0,250)};
        await store.put('personalDoc',id,owner,d);
      } finally {if (opened) await opened.close();}
    }).catch(error=>console.error('Personal processing:',error.message))
      .finally(()=>running.delete(id));
    queue=job;running.set(id,job);
  }
  app.get('/api/personal/config',guard,route(async(_req,res)=>res.json({configured:!!apiKey,model,maxPdfMB:limitMB})));
  app.get('/api/personal/docs',guard,route(async(req,res)=>{
    res.json((await store.list('personalDoc',req.identity.id)).map(r=>summary(r.payload)));
  }));
  app.get('/api/personal/docs/:id',guard,route(async(req,res)=>{
    const row=await store.get('personalDoc',req.params.id,req.identity.id);
    return row?res.json(row.payload):fail(res,404,'Notes नहीं मिले।');
  }));
  app.get('/api/personal/docs/:id/file',guard,route(async(req,res)=>{
    const row=await store.get('personalDoc',req.params.id,req.identity.id,true);
    if (!row?.file_data) return fail(res,404,'PDF नहीं मिली।');
    res.type('application/pdf').attachment('study-notes.pdf').send(row.file_data);
  }));
  app.post('/api/personal/docs',guard,upload.single('pdf'),route(async(req,res)=>{
    if (!apiKey) return fail(res,503,'Render में GEMINI_API_KEY सेट करें।');
    if (!req.file) return fail(res,400,'PDF चुनें।');
    let opened;
    try {opened=await openPDF(req.file.buffer);} catch (error) {return fail(res,400,error.message);}
    const total=opened.pdf.numPages;await opened.close();
    if (!total||total>1000) return fail(res,400,'एक PDF में 1 से 1000 पेज चुनें।');
    const id=randomUUID(),owner=req.identity.id;
    const language=['Hindi','English','Bilingual'].includes(req.body.language)?req.body.language:'Bilingual';
    const d={id,title:String(req.body.title||req.file.originalname||'Notes').trim().slice(0,120),
      language,model,total,pages:[],attempts:[],status:'queued',error:'',createdAt:new Date().toISOString()};
    await store.put('personalDoc',id,owner,d,req.file.buffer);
    await event(owner,'personal.uploaded',{documentId:id,pages:total});
    schedule(id,owner);res.status(202).json(summary(d));
  }));
  app.post('/api/personal/docs/:id/resume',guard,route(async(req,res)=>{
    const owner=req.identity.id,row=await store.get('personalDoc',req.params.id,owner);
    if (!row) return fail(res,404,'Notes नहीं मिले।');
    if (!apiKey) return fail(res,503,'Render में GEMINI_API_KEY सेट करें।');
    if (row.payload.status==='ready') return fail(res,400,'Notes पहले से तैयार हैं।');
    if (running.has(row.id) && row.payload.status==='paused') await running.get(row.id);
    if (!running.has(row.id)) {
      await store.put('personalDoc',row.id,owner,{...row.payload,status:'queued',error:''});
      schedule(row.id,owner);
    }
    res.json({ok:true});
  }));
  app.post('/api/personal/docs/:id/attempts',guard,route(async(req,res)=>{
    const owner=req.identity.id,row=await store.get('personalDoc',req.params.id,owner);
    if (!row||row.payload.status!=='ready') return fail(res,400,'पहले notes तैयार होने दें।');
    const d=row.payload,topics=d.pages.flatMap(p=>p.topics);
    const topic=topics.find(t=>t.id===req.body.topicId);
    const questions=(topic?[topic]:req.body.topicId==='all'?topics:[]).flatMap(t=>t.questions).slice(0,50);
    if (!questions.length) return fail(res,400,'इस विषय में MCQ उपलब्ध नहीं हैं।');
    const answers=Array.isArray(req.body.answers)?req.body.answers:[];
    const results=questions.map((q,i)=>({...q,selected:Number.isInteger(answers[i])&&answers[i]>=0&&answers[i]<4?answers[i]:-1}));
    const correct=results.filter(q=>q.selected===q.answer).length;
    const wrong=results.filter(q=>q.selected!==-1&&q.selected!==q.answer).length;
    const attempt={id:randomUUID(),topicId:req.body.topicId,correct,wrong,unanswered:results.length-correct-wrong,
      max:results.length,at:new Date().toISOString(),results};
    await store.put('personalDoc',row.id,owner,{...d,attempts:[...d.attempts,attempt]});
    await event(owner,'personal.test',{documentId:row.id,score:correct,max:results.length});
    res.json(attempt);
  }));
}
