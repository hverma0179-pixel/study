import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { openPDF, renderPage } from '../personal/pdf.js';
import { normalizeResult, readWithVision } from '../personal/vision.js';
import { readWithGemini } from '../personal/gemini.js';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sample={transcription:'1. Explain the types of chemical reactions.',uncertain:[],
  topics:[{title:'Chemical reactions',bullets:['A combination reaction forms a single product.'],
    questions:[{question:'What is formed in a combination reaction?',options:['A single product','Only a gas','No product','Only water'],
      answer:0,explanation:'The reactants combine to form one product.'}]}]};
async function makePDF(){
  const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
  pdf.addPage().drawText('Explain the types of chemical reactions.',{x:35,y:700,font,size:14});
  return await pdf.save();
}
test('Local vision request includes the rendered page and validates MCQs',async()=>{
  const opened=await openPDF(await makePDF());
  try{
    const image=await renderPage(opened.pdf,1);
    assert.equal(image.subarray(1,4).toString(),'PNG');
    let request;
    const result=await readWithVision(image,{fetchImpl:async(url,options)=>{
      request={url,options,body:JSON.parse(options.body)};
      return Response.json({message:{content:JSON.stringify(sample)}});
    }});
    assert.match(request.url,/\/api\/chat$/);
    assert.ok(Buffer.from(request.body.messages[0].images[0],'base64').length>100);
    assert.equal(request.body.format.type,'object');
    assert.equal(result.topics[0].questions[0].options.length,4);
    const bad=structuredClone(sample);bad.topics[0].questions[0].options=['A','A','B','C'];
    assert.equal(normalizeResult(bad).topics[0].questions.length,0);
    await assert.rejects(()=>readWithVision(image,{fetchImpl:async()=>new Response('',{status:503})}),/503/);
  }finally{await opened.close();}
});

test('Gemini receives the page image and reports quota failures',async()=>{
  let request;
  const result=await readWithGemini(Buffer.from('page-image'),{apiKey:'test',fetchImpl:async(url,options)=>{
    request={url,options,body:JSON.parse(options.body)};
    return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(sample)}]}}]});
  }});
  assert.match(request.url,/:generateContent$/);
  assert.equal(request.options.headers['x-goog-api-key'],'test');
  assert.equal(request.body.contents[0].parts[1].inlineData.mimeType,'image/png');
  assert.equal(result.topics[0].questions[0].answer,0);
  await assert.rejects(()=>readWithGemini(Buffer.from('image'),{apiKey:'test',fetchImpl:async()=>new Response('',{status:429})}),/quota/);
});

test('personal workspace saves progress, resumes after model errors and scores a quiz',{timeout:90000},async()=>{
  const listener=createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));
  const port=listener.address().port;await new Promise(r=>listener.close(r));
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'studynest-personal-'));
  const mock=new URL('./fixtures/mock-vision.js',import.meta.url).href;
  const child=spawn(process.execPath,['--import',mock,'personal/server.js'],{env:{...process.env,
    PERSONAL_PORT:String(port),PERSONAL_DATA_DIR:dir,PERSONAL_VISION_MODEL:'gemma3:4b',GEMINI_API_KEY:'test',GEMINI_MODEL:'gemini-3.5-flash-lite'},stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
  const base='http://127.0.0.1:'+port;
  const json=async(url,options={})=>{
    const headers=new Headers(options.headers);headers.set('Connection','close');
    let r;
    for(let attempt=0;;attempt++){
      try{r=await fetch(base+url,{...options,headers});break;}
      catch(error){if(options.method||attempt>=3)throw error;await sleep(150);}
    }
    const data=await r.json();assert.ok(r.ok,JSON.stringify(data));return data;
  };
  try{
    let ready=false;for(let i=0;i<100;i++){try{ready=(await fetch(base+'/api/config',{headers:{Connection:'close'}})).ok;if(ready)break;}catch{}await sleep(200);}
    assert.ok(ready,output);
    const form=new FormData();form.set('title','Chemistry');form.set('language','Bilingual');form.set('provider','ollama');
    form.set('pdf',new Blob([await makePDF()],{type:'application/pdf'}),'science.pdf');
    const created=await json('/api/docs',{method:'POST',body:form});
    let doc;for(let i=0;i<150;i++){doc=await json('/api/docs/'+created.id);if(doc.status==='paused')break;await sleep(200);}
    assert.equal(doc.status,'paused',output);
    await json('/api/docs/'+created.id+'/resume',{method:'POST'});
    for(let i=0;i<150;i++){doc=await json('/api/docs/'+created.id);if(doc.status==='ready')break;await sleep(200);}
    assert.equal(doc.status,'ready',output);assert.equal(doc.pages.length,1);
    const result=await json('/api/docs/'+created.id+'/attempts',{method:'POST',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({topicId:'all',answers:[0]})});
    assert.equal(result.correct,1);assert.equal(result.max,1);
    assert.ok((await fs.readdir(dir)).some(n=>n.endsWith('.pdf')));
    const geminiForm=new FormData();geminiForm.set('provider','gemini');geminiForm.set('language','Hindi');
    geminiForm.set('pdf',new Blob([await makePDF()],{type:'application/pdf'}),'gemini.pdf');
    const second=await json('/api/docs',{method:'POST',body:geminiForm});
    let g;
    for(let i=0;i<150;i++){g=await json('/api/docs/'+second.id);if(g.status==='paused')break;await sleep(200);}
    assert.equal(g.status,'paused');assert.match(g.error,/quota/);
    await json('/api/docs/'+second.id+'/resume',{method:'POST'});
    for(let i=0;i<150;i++){g=await json('/api/docs/'+second.id);if(g.status==='ready')break;await sleep(200);}
    assert.equal(g.status,'ready',output);assert.equal(g.provider,'gemini');
  }finally{
    child.kill();await new Promise(r=>{if(child.exitCode!==null)r();else child.once('exit',r);});
    await fs.rm(dir,{recursive:true,force:true});
  }
});
