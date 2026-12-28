import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { PDFDocument, StandardFonts } from 'pdf-lib';

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
test('imports produce notes and topic quizzes before the last part arrives',{timeout:90000},async()=>{
  const portServer=createServer();
  await new Promise(r=>portServer.listen(0,'127.0.0.1',r));
  const port=portServer.address().port;
  await new Promise(r=>portServer.close(r));
  await fs.mkdir('work',{recursive:true});
  const dir=await fs.mkdtemp(path.join(path.resolve('work'),'import-test-'));
  const child=spawn(process.execPath,['src/server.js'],{env:{...process.env,PORT:String(port),
    DATABASE_URL:'',SUPABASE_URL:'',SUPABASE_ANON_KEY:'',OLLAMA_URL:'',
    CLOUDFLARE_ACCOUNT_ID:'',CLOUDFLARE_API_TOKEN:'',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
  const base='http://127.0.0.1:'+port,headers={'x-study-profile':randomUUID()};
  const json=async(url,body)=>{
    const r=await fetch(base+url,{method:body?'POST':'GET',headers:{...headers,...(body?{'Content-Type':'application/json'}:{})},
      ...(body?{body:JSON.stringify(body)}:{})});
    const data=await r.json();assert.ok(r.ok,JSON.stringify(data));return data;
  };
  async function makePart(title) {
    const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),page=pdf.addPage();
    page.drawText(title,{x:40,y:740,font,size:18});
    page.drawText('Energy is the capacity to do work.',{x:40,y:700,font,size:14});
    page.drawText('Kinetic energy depends on the motion of an object.',{x:40,y:670,font,size:14});
    return await pdf.save();
  }
  async function send(id,index,bytes) {
    const form=new FormData();form.set('pdf',new Blob([bytes],{type:'application/pdf'}),'part.pdf');
    const r=await fetch(base+'/api/imports/'+id+'/parts/'+index,{method:'POST',headers,body:form});
    const data=await r.json();assert.ok(r.ok,JSON.stringify(data));return data;
  }
  try {
    let alive=false;
    for(let i=0;i<100;i++){try{alive=(await fetch(base+'/health')).ok;if(alive)break;}catch{}await sleep(200);}
    assert.ok(alive,output);
    const doc=await json('/api/imports',{name:'Science',grade:'10',board:'MP Board',subject:'Science',
      language:'English',engine:'local',total:2,size:5000,sourceName:'science.pdf'});
    const first=await makePart('ENERGY');
    await send(doc.id,0,first);
    await send(doc.id,0,first);
    let partial;
    for(let i=0;i<100;i++){partial=await json('/api/docs/'+doc.id);if(partial.done===1)break;await sleep(200);}
    assert.equal(partial.done,1,output);
    assert.equal(partial.uploadComplete,false);
    assert.ok(partial.topics.length);
    const topic=partial.topics.find(t=>t.questionCount);
    assert.ok(topic);
    const session=await json('/api/tests/start',{docId:doc.id,topicId:topic.id,duration:60});
    assert.ok(session.questions.length);
    await send(doc.id,1,await makePart('MOTION'));
    let ready;
    for(let i=0;i<100;i++){ready=await json('/api/docs/'+doc.id);if(ready.status==='ready')break;await sleep(200);}
    assert.equal(ready.status,'ready',output);
    assert.equal(ready.done,2);
    const file=await fetch(base+'/api/docs/'+doc.id+'/file',{headers});
    assert.ok(file.ok);
    assert.equal((await PDFDocument.load(await file.arrayBuffer())).getPageCount(),2);
  } finally {
    child.kill();await new Promise(r=>{if(child.exitCode!==null)r();else child.once('exit',r);});
    await fs.rm(dir,{recursive:true,force:true});
  }
});
