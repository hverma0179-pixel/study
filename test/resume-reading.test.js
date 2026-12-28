import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { createStore } from '../src/store.js';

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
test('resume re-reads an older completed checkpoint with no notes',{timeout:90000},async()=>{
  await fs.mkdir('work',{recursive:true});
  const dir=await fs.mkdtemp(path.join(path.resolve('work'),'resume-test-'));
  const oldDir=process.env.DATA_DIR;process.env.DATA_DIR=dir;
  const store=createStore(),id=randomUUID(),owner=randomUUID();
  const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
  pdf.addPage().drawText('Energy is the capacity to do work. Kinetic energy depends on motion.',{x:35,y:700,font,size:12});
  await store.put('doc',id,owner,{id,name:'Science',engine:'local',status:'paused',done:1,total:1,topics:[],skippedPages:[1]},Buffer.from(await pdf.save()));
  if(oldDir===undefined)delete process.env.DATA_DIR;else process.env.DATA_DIR=oldDir;
  const portServer=createServer();await new Promise(r=>portServer.listen(0,'127.0.0.1',r));
  const port=portServer.address().port;await new Promise(r=>portServer.close(r));
  const child=spawn(process.execPath,['src/server.js'],{env:{...process.env,PORT:String(port),DATA_DIR:dir,
    DATABASE_URL:'',SUPABASE_URL:'',SUPABASE_ANON_KEY:'',OLLAMA_URL:'',CLOUDFLARE_ACCOUNT_ID:'',CLOUDFLARE_API_TOKEN:''},
    stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
  const base='http://127.0.0.1:'+port,headers={'x-study-profile':owner};
  try {
    let alive=false;
    for(let i=0;i<100;i++){try{alive=(await fetch(base+'/health')).ok;if(alive)break;}catch{}await sleep(200);}
    assert.ok(alive,output);
    const resume=await fetch(base+'/api/docs/'+id+'/resume',{method:'POST',headers});
    assert.ok(resume.ok,await resume.text());
    let doc;
    for(let i=0;i<150;i++){doc=await (await fetch(base+'/api/docs/'+id,{headers})).json();if(doc.status==='ready')break;await sleep(200);}
    assert.equal(doc.status,'ready',JSON.stringify(doc)+' '+output);
    assert.ok(doc.topics.length);
  } finally {
    child.kill();await new Promise(r=>{if(child.exitCode!==null)r();else child.once('exit',r);});
    await fs.rm(dir,{recursive:true,force:true});
  }
});
