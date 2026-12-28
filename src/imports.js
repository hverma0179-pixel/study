import { randomUUID } from 'node:crypto';
import multer from 'multer';
import { PDFDocument } from 'pdf-lib';
import { inspectPDF, processPDF, hasAI, hasCloudAI } from './process.js';

export function installImports(app,{store,route,fail,event,summary,limitMB}) {
  const parts=multer({storage:multer.memoryStorage(),limits:{fileSize:12*1024*1024,files:1,fields:2}});
  const locks=new Map(), running=new Set(), pending=new Set();
  let queue=Promise.resolve();
  const partId=(id,index)=>id+':'+index;
  async function change(id,owner,fn) {
    const prior=locks.get(id)||Promise.resolve();
    const task=prior.catch(()=>{}).then(async()=>{
      const row=await store.get('doc',id,owner);
      if (!row) throw new Error('Notes नहीं मिले।');
      const next=await fn(row.payload);
      await store.put('doc',id,owner,next);
      return next;
    });
    locks.set(id,task);
    try { return await task; } finally { if (locks.get(id)===task) locks.delete(id); }
  }
  async function drain(id,owner) {
    while (true) {
      const row=await store.get('doc',id,owner);
      if (!row || ['paused','ready'].includes(row.payload.status)) return;
      const d=row.payload;
      if (d.nextPart>=d.partCount) {
        const updated=await change(id,owner,x=>x.nextPart<x.partCount?x:({...x,
          status:x.uploadComplete?(x.topics.length?'ready':'paused'):'uploading',
          error:x.uploadComplete&&!x.topics.length?'PDF में पढ़ने योग्य सामग्री नहीं मिली।':''}));
        if (updated.nextPart<updated.partCount) continue;
        if (updated.status==='ready') await event(owner,'notes.ready',{documentId:id,topics:updated.topics.length});
        return;
      }
      const part=await store.get('part',partId(id,d.nextPart),owner,true);
      if (!part?.file_data) throw new Error('PDF का एक हिस्सा उपलब्ध नहीं है। फिर अपलोड करें।');
      const offset=part.payload.first-1;
      await change(id,owner,x=>({...x,status:'processing',error:''}));
      try {
        await processPDF(part.file_data,d,{topics:d.topics,done:Math.max(0,d.done-offset),skippedPages:d.skippedPages},
          async progress=>{await change(id,owner,x=>({...x,topics:progress.topics,done:offset+progress.done,
            skippedPages:progress.skippedPages,status:'processing'}));},{pageOffset:offset,allowEmpty:true});
        await change(id,owner,x=>({...x,nextPart:x.nextPart+1}));
      } catch (e) {
        await change(id,owner,x=>({...x,status:'paused',error:String(e.message||'Processing failed').slice(0,250)}));
        await event(owner,'notes.paused',{documentId:id});
        return;
      }
    }
  }
  function schedule(id,owner) {
    pending.add(id);
    if (running.has(id)) return;
    running.add(id);
    queue=queue.then(async()=>{
      do {
        pending.delete(id);
        await drain(id,owner);
      } while (pending.has(id));
    }).catch(async e=>{
      console.error('Import processing:',e.message);
      try {await change(id,owner,x=>({...x,status:'paused',error:'Processing interrupted. Resume करें।'}));} catch {}
    }).finally(()=>{
      running.delete(id);
      if (pending.has(id)) schedule(id,owner);
    });
  }
  app.post('/api/imports',route(async(req,res)=>{
    const b=req.body||{}, total=Number(b.total), size=Number(b.size);
    if (!Number.isInteger(total)||total<1||total>10000||!Number.isFinite(size)||size<1||size>limitMB*1024*1024)
      return fail(res,400,'PDF का आकार या पेज संख्या सही नहीं है।');
    const clean=(v,f)=>String(v||f).trim().slice(0,100)||f;
    const id=randomUUID(),owner=req.identity.id;
    const engine=b.engine==='local'||!hasAI()?'local':hasCloudAI()?(process.env.OLLAMA_URL?'pool':'cloudflare'):'ollama';
    const d={id,name:clean(b.name,'Study notes'),grade:clean(b.grade,'10'),board:clean(b.board,'MP Board'),
      subject:clean(b.subject,'General'),language:clean(b.language,'Hindi'),engine,status:'uploading',
      total,done:0,topics:[],skippedPages:[],chunked:true,partCount:0,nextPart:0,receivedPages:0,
      uploadComplete:false,sourceSize:size,sourceName:String(b.sourceName||'notes.pdf').slice(0,255),createdAt:new Date().toISOString()};
    await store.put('doc',id,owner,d);
    await event(owner,'notes.uploaded',{documentId:id,name:d.name,pages:total,engine});
    res.status(201).json(summary(d));
  }));
  app.post('/api/imports/:id/parts/:index',parts.single('pdf'),route(async(req,res)=>{
    const {id}=req.params,owner=req.identity.id,index=Number(req.params.index);
    if (!req.file||!Number.isInteger(index)||index<0) return fail(res,400,'PDF हिस्सा सही नहीं है।');
    let count;
    try {count=await inspectPDF(req.file.buffer);} catch {return fail(res,400,'PDF हिस्सा पढ़ा नहीं जा सका।');}
    let problem='';
    const d=await change(id,owner,async x=>{
      if (!x.chunked) {problem='यह notes import नहीं है।';return x;}
      if (index<x.partCount) return x;
      if (index!==x.partCount||x.receivedPages+count>x.total||x.uploadComplete) {
        problem='PDF हिस्सों का क्रम सही नहीं है।';return x;
      }
      await store.put('part',partId(id,index),owner,{index,first:x.receivedPages+1,count},req.file.buffer);
      const receivedPages=x.receivedPages+count;
      return {...x,partCount:index+1,receivedPages,uploadComplete:receivedPages===x.total,
        status:x.status==='paused'?'paused':'queued'};
    });
    if (problem) return fail(res,400,problem);
    if (d.status!=='paused'&&d.status!=='ready') schedule(id,owner);
    res.status(202).json(summary(d));
  }));
  async function restoreFile(id,owner) {
    const row=await store.get('doc',id,owner);
    if (!row?.payload.chunked||!row.payload.uploadComplete) return null;
    const out=await PDFDocument.create();
    for (let i=0;i<row.payload.partCount;i++) {
      const p=await store.get('part',partId(id,i),owner,true);
      if (!p?.file_data) return null;
      const source=await PDFDocument.load(p.file_data);
      const pages=await out.copyPages(source,source.getPageIndices());
      pages.forEach(page=>out.addPage(page));
    }
    return Buffer.from(await out.save());
  }
  async function resume(id,owner,local=false) {
    const d=await change(id,owner,x=>{
      const restart=local||(!x.topics?.length && x.done>=x.total);
      return {...x,status:'queued',error:'',...(restart?{topics:[],skippedPages:[],done:0,nextPart:0}:{}),
        ...(local?{engine:'local'}:{})};
    });
    schedule(id,owner);
    return d;
  }
  return {restoreFile,resume};
}
