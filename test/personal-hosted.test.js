import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { PDFDocument, StandardFonts } from 'pdf-lib';

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
test('hosted personal workspace saves, resumes and scores Gemini notes',{timeout:90000},async()=>{
  const listener=createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));
  const port=listener.address().port;await new Promise(r=>listener.close(r));
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'study-hosted-personal-'));
  const mock=new URL('./fixtures/mock-vision.js',import.meta.url).href;
  const child=spawn(process.execPath,['--import',mock,'src/server.js'],{env:{...process.env,
    PORT:String(port),DATA_DIR:dir,DATABASE_URL:'',SUPABASE_URL:'',SUPABASE_ANON_KEY:'',
    GEMINI_API_KEY:'test',GEMINI_MODEL:'gemini-3.5-flash-lite',OLLAMA_URL:'',
    CLOUDFLARE_ACCOUNT_ID:'',CLOUDFLARE_API_TOKEN:''},stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
  const base='http://127.0.0.1:'+port,headers={'x-study-profile':randomUUID(),Connection:'close'};
  async function request(url,options={}) {
    let r;
    for(let n=0;;n++){
      try{r=await fetch(base+url,{...options,headers:{...headers,...options.headers}});break;}
      catch(error){if(options.method||n>=3)throw error;await sleep(150);}
    }
    return r;
  }
  const json=async(url,options)=>{const r=await request(url,options),d=await r.json();assert.ok(r.ok,JSON.stringify(d));return d;};
  try{
    let alive=false;for(let i=0;i<100;i++){try{alive=(await request('/health')).ok;if(alive)break;}catch{}await sleep(200);}
    assert.ok(alive,output);
    assert.equal((await json('/api/personal/config')).configured,true);
    const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
    pdf.addPage().drawText('Explain chemical reactions.',{x:30,y:700,font,size:14});
    const bytes=await pdf.save(),form=new FormData();form.set('title','Chemistry');form.set('language','Hindi');
    form.set('pdf',new Blob([bytes],{type:'application/pdf'}),'chemistry.pdf');
    const created=await json('/api/personal/docs',{method:'POST',body:form});
    let doc;for(let i=0;i<150;i++){doc=await json('/api/personal/docs/'+created.id);if(doc.status==='paused')break;await sleep(200);}
    assert.equal(doc.status,'paused',output);assert.match(doc.error,/quota/);
    await json('/api/personal/docs/'+created.id+'/resume',{method:'POST'});
    for(let i=0;i<150;i++){doc=await json('/api/personal/docs/'+created.id);if(doc.status==='ready')break;await sleep(200);}
    assert.equal(doc.status,'ready',JSON.stringify(doc)+' '+output);
    assert.equal(doc.pages.length,1);assert.ok(doc.pages[0].transcription);
    const result=await json('/api/personal/docs/'+created.id+'/attempts',{method:'POST',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({topicId:'all',answers:[0]})});
    assert.equal(result.correct,1);
    const file=await request('/api/personal/docs/'+created.id+'/file');assert.ok(file.ok);
    assert.equal((await file.arrayBuffer()).byteLength,bytes.length);
    assert.equal((await json('/api/personal/docs/'+created.id)).attempts.length,1);
  }finally{
    child.kill();await new Promise(r=>{if(child.exitCode!==null)r();else child.once('exit',r);});
    await fs.rm(dir,{recursive:true,force:true});
  }
});
