import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { createCanvas } from '@napi-rs/canvas';
import { extractTopics } from '../src/process.js';

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function freePort(){
  const s=createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));
  const port=s.address().port;await new Promise(r=>s.close(r));return port;
}
test('extractive notes retain source content and produce four-option practice',()=>{
  const topics=extractTopics('ENERGY\nEnergy is the capacity to do work.\nKinetic energy depends on the motion of an object.',1);
  assert.ok(topics.length);assert.ok(topics[0].bullets.length);
  assert.ok(topics[0].questions.length);
  for(const q of topics[0].questions){assert.equal(q.options.length,4);assert.ok(q.answer>=0&&q.answer<4);}
});
test('PDF workspace, scanned page, timed quiz and reports', {timeout:180000}, async()=>{
  await fs.mkdir('work',{recursive:true});
  const dir=await fs.mkdtemp(path.join(path.resolve('work'),'test-'));
  const port=await freePort();
  const child=spawn(process.execPath,['src/server.js'],{env:{...process.env,PORT:String(port),
    DATABASE_URL:'',SUPABASE_URL:'',SUPABASE_ANON_KEY:'',OLLAMA_URL:'',
    CLOUDFLARE_ACCOUNT_ID:'',CLOUDFLARE_API_TOKEN:'',DATA_DIR:dir,OCR_DATA_DIR:path.join(dir,'ocr')},
    stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
  const base='http://127.0.0.1:'+port;
  const profile=randomUUID(), headers={'x-study-profile':profile};
  async function request(url,body){
    const r=await fetch(base+url,{method:body?'POST':'GET',headers:{...headers,...(body?{'Content-Type':'application/json'}:{})},
      ...(body?{body:JSON.stringify(body)}:{})});
    const data=await r.json();assert.ok(r.ok,JSON.stringify(data));return data;
  }
  try{
    let alive=false;
    for(let i=0;i<100;i++){try{alive=(await fetch(base+'/health')).ok;if(alive)break;}catch{}await sleep(300);}
    assert.ok(alive,output);
    await request('/api/profile',{name:'Test learner'});
    const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
    const p=pdf.addPage([600,800]);
    p.drawText('ENERGY',{x:40,y:740,font,size:18});
    p.drawText('Energy is the capacity to do work.',{x:40,y:700,font,size:14});
    p.drawText('Kinetic energy depends on the motion of an object.',{x:40,y:675,font,size:14});
    const canvas=createCanvas(900,300),ctx=canvas.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,900,300);ctx.fillStyle='black';ctx.font='30px sans-serif';
    ctx.fillText('HEAT',40,55);ctx.fillText('Heat transfers from a warmer object to a cooler object.',40,110);
    const img=await pdf.embedPng(canvas.toBuffer('image/png'));
    const p2=pdf.addPage([600,800]);p2.drawImage(img,{x:30,y:500,width:540,height:180});
    const form=new FormData();form.set('name','Energy notes');form.set('grade','10');form.set('board','MP Board');
    form.set('subject','Science');form.set('language','English');
    form.set('pdf',new Blob([await pdf.save()],{type:'application/pdf'}),'energy.pdf');
    const up=await fetch(base+'/api/docs',{method:'POST',headers,body:form});
    const doc=await up.json();assert.ok(up.ok,JSON.stringify(doc));
    let ready;
    for(let i=0;i<150;i++){
      ready=await request('/api/docs/'+doc.id);
      if(ready.status==='ready'||ready.status==='paused')break;
      await sleep(1000);
    }
    assert.equal(ready.status,'ready',JSON.stringify(ready)+' '+output);
    assert.ok(ready.topics.some(t=>t.page===2),'Scanned page should produce notes');
    const session=await request('/api/tests/start',{docId:'sample',topicId:'s1',duration:60,negative:true});
    assert.equal(session.questions.length,2);
    const result=await request('/api/tests/'+session.id+'/submit',{answers:[0,0]});
    assert.equal(result.correct,1);assert.equal(result.wrong,1);assert.equal(result.score,0.75);
    const admin=await request('/api/admin');
    assert.equal(admin.students[0].name,'Test learner');assert.equal(admin.attempts.length,1);
    assert.ok(admin.events.some(e=>e.type==='notes.uploaded'));
    const file=await fetch(base+'/api/docs/'+doc.id+'/file',{headers});
    assert.ok(file.ok);assert.ok((await file.arrayBuffer()).byteLength>100);
  }catch(error){
    throw new Error(error.message+'\nServer output: '+output+'\nExit code: '+child.exitCode,{cause:error});
  }finally{
    child.kill();await new Promise(r=>{if(child.exitCode!==null)r();else child.once('exit',r);});
    await fs.rm(dir,{recursive:true,force:true});
  }
});
