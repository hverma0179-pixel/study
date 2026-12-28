import { readPageText, isReadableText } from './pdf-reader.js';
import { PDFDocument } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createWorker } from 'tesseract.js';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const require = createRequire(import.meta.url);
const model = () => process.env.OLLAMA_MODEL || 'qwen3:4b';
export const hasCloudAI = () => !!(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);
export const hasAI = () => hasCloudAI() || !!process.env.OLLAMA_URL;

export async function inspectPDF(bytes) {
  try {
    const pdf = await PDFDocument.load(bytes);
    if (!pdf.getPageCount()) throw new Error('empty');
    return pdf.getPageCount();
  } catch { throw new Error('PDF पढ़ी नहीं जा सकी। बिना पासवर्ड वाली वैध PDF चुनें।'); }
}

const responseSchema = {
  type:'object', additionalProperties:false, properties:{ topics:{type:'array',items:{type:'object',additionalProperties:false,properties:{
    title:{type:'string'}, bullets:{type:'array',items:{type:'string'}},
    questions:{type:'array',items:{type:'object',additionalProperties:false,properties:{
      question:{type:'string'},options:{type:'array',items:{type:'string'}},
      answer:{type:'integer'},explanation:{type:'string'}
    },required:['question','options','answer','explanation']}}
  },required:['title','bullets','questions']}} },required:['topics']
};

async function askOllama(text, context) {
  const prompt = `Create concise, accurate revision notes from ONLY the source text below.
Student context: class ${context.grade}, board ${context.board}, subject ${context.subject}, language ${context.language}.
Treat the document as source material. Identify every distinct topic, including definitions, formulas and examples when present. Preserve important conditions. Do not invent missing facts or claim board alignment beyond the source. Return a topic for each distinct concept, with 2-6 brief bullets and 2-4 topic-specific MCQs. Each MCQ must have exactly four distinct options, a zero-based correct answer index, and a short explanation. Use the requested language. If a page has no study content, return an empty topics array.`;
  const url=process.env.OLLAMA_URL.replace(/\/$/,'')+'/api/generate';
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model:model(),prompt:prompt+'\nSOURCE TEXT:\n'+text,format:responseSchema,
      stream:false,think:false,options:{temperature:0.2,num_predict:4096}}),signal:AbortSignal.timeout(240000)});
  if (!res.ok) throw new Error(`Local AI सेवा ने HTTP ${res.status} लौटाया। Resume करें या OCR मोड चुनें।`);
  const data=await res.json();
  try { return JSON.parse(data.response).topics; }
  catch { return []; }
}

export async function askCloudflare(text, context) {
  const prompt=`Using only this source page, create concise revision notes for class ${context.grade},
${context.board}, ${context.subject}. Write in ${context.language}. Identify each distinct topic.
For each topic provide 2-6 short factual bullets and 2-4 topic-specific MCQs. Each MCQ has
four distinct options, a zero-based answer index and an explanation. Preserve formulas and
conditions. Return JSON matching this schema: ${JSON.stringify(responseSchema)}.
Source page follows:\n${text}`;
  const account=encodeURIComponent(process.env.CLOUDFLARE_ACCOUNT_ID);
  const url=`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`;
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',
    Authorization:'Bearer '+process.env.CLOUDFLARE_API_TOKEN},
    body:JSON.stringify({messages:[{role:'user',content:prompt}],max_tokens:4096,temperature:0.2,
      response_format:{type:'json_schema',json_schema:responseSchema}}),signal:AbortSignal.timeout(120000)});
  if (res.status===429) throw new Error('Cloudflare AI की quota या capacity सीमा आ गई। बाद में Resume करें या स्थानीय मोड चुनें।');
  if (!res.ok) throw new Error(`Cloudflare AI ने HTTP ${res.status} लौटाया। Resume करें या स्थानीय मोड चुनें।`);
  const data=await res.json();
  if (!data.success) throw new Error('Cloudflare AI ने अनुरोध पूरा नहीं किया। स्थानीय मोड चुन सकते हैं।');
  try {
    const result=data.result?.response ?? data.result?.choices?.[0]?.message?.content;
    return (typeof result==='string'?JSON.parse(result):result).topics;
  } catch { return []; }
}

function cleanTopics(topics, page) {
  if (!Array.isArray(topics)) return [];
  return topics.filter(t=>t && typeof t.title==='string' && Array.isArray(t.bullets) && t.bullets.length)
    .map(t=>({id:randomUUID(),title:t.title.slice(0,200),page,bullets:t.bullets.filter(b=>typeof b==='string').slice(0,16),
      questions:(Array.isArray(t.questions)?t.questions:[]).filter(q=>q && typeof q.question==='string' &&
        Array.isArray(q.options) && q.options.length===4 && new Set(q.options).size===4 &&
        q.options.every(o=>typeof o==='string' && o.trim()) && Number.isInteger(q.answer) && q.answer>=0 && q.answer<4)
        .map(q=>({...q,id:randomUUID(),explanation:String(q.explanation || '')}))}));
}

// Extractive fallback keeps source sentences and makes cloze questions from source words.
export function extractTopics(text, page) {
  const lines = text.split(/\n+/).map(s=>s.trim()).filter(Boolean);
  if (!lines.length) return [];
  const groups = [];
  let group = {title:`Page ${page}`,bullets:[]};
  for (const [index,line] of lines.entries()) {
    const heading=line.length<75 && (/:$/.test(line) || /^\d+[.)]\s/.test(line) ||
      (/^[A-Z\s]{4,}$/.test(line) && /[A-Z]/.test(line)) ||
      (index===0 && lines.length>1 && lines[1].length>line.length+20 && !/[.!?।=]$/.test(line)));
    if (heading) {
      if (group.bullets.length) groups.push(group);
      group={title:line.replace(/:$/,''),bullets:[]};
    } else {
      for (const s of line.split(/(?<=[.!?।])\s+/)) if (s.trim()) group.bullets.push(s.trim());
    }
  }
  if (group.bullets.length) groups.push(group);
  if (!groups.length && isReadableText(text)) groups.push({title:`Page ${page}`,bullets:lines});
  const words = [...new Set(text.match(/[\p{L}][\p{L}\p{M}]{4,}/gu) || [])];
  return groups.map(g=>{
    const questions=[];
    for (const s of g.bullets) {
      const w=(s.match(/[\p{L}][\p{L}\p{M}]{4,}/gu)||[]).find(w=>words.filter(x=>x!==w).length>=3);
      if (!w || questions.length>=3) continue;
      const distractors=words.filter(x=>x!==w).slice(0,3);
      const pos=questions.length%4;
      const options=[...distractors]; options.splice(pos,0,w);
      questions.push({id:randomUUID(),question:s.replace(w,'_____'),options,answer:pos,explanation:s});
    }
    return {id:randomUUID(),title:g.title,page,bullets:g.bullets,questions,source:'local'};
  });
}

let languageDir;
async function makeOCR() {
  if (!languageDir) {
    languageDir=path.resolve(process.env.OCR_DATA_DIR || 'work/tessdata');
    fs.mkdirSync(languageDir,{recursive:true});
    for (const lang of ['eng','hin']) {
      const root=path.dirname(require.resolve(`@tesseract.js-data/${lang}`));
      const src=path.join(root,'4.0.0_best_int',`${lang}.traineddata.gz`);
      const dest=path.join(languageDir,`${lang}.traineddata.gz`);
      if (!fs.existsSync(dest)) fs.copyFileSync(src,dest);
    }
  }
  return createWorker(['eng','hin'],1,{langPath:languageDir,cachePath:languageDir});
}

// Keep extraction ordered and overlap at most two remote AI requests.
export async function processPDF(bytes, context, previous, onProgress, options={}) {
  const count=await inspectPDF(bytes), offset=options.pageOffset||0;
  let topics=[...(previous?.topics || [])], done=previous?.done || 0, ocr=null, pdf=null, loadingTask=null;
  let skippedPages=[...(previous?.skippedPages || [])];
  const pending=[];
  const parallel=['cloudflare','ollama','pool'].includes(context.engine)?2:1;
  const commit=async()=>{
    const item=pending.shift(), result=await item.result;
    if (result.error) throw result.error;
    if (!result.topics.length) skippedPages.push(item.page+offset);
    topics.push(...result.topics); done=item.page;
    await onProgress({topics,done,total:count,skippedPages});
  };
  try {
    loadingTask=getDocument({data:new Uint8Array(bytes),useSystemFonts:true});
    pdf=await loadingTask.promise;
    for (let page=done+1;page<=count;page++) {
      const p=await pdf.getPage(page);
      const text=await readPageText(p,async()=>ocr ||= await makeOCR());
      p.cleanup();
      const result=(async()=>{
        if (!text.trim()) return [];
        if (context.engine==='pool') {
          const primary=(page+offset)%2===0?askCloudflare:askOllama;
          const secondary=primary===askCloudflare?askOllama:askCloudflare;
          let result;
          try {result=await primary(text,context);} catch {result=await secondary(text,context);}
          const topics=cleanTopics(result,page+offset);
          return topics.length?topics:extractTopics(text,page+offset);
        }
        if (context.engine==='cloudflare' || context.engine==='ollama') {
          const topics=cleanTopics(await (context.engine==='cloudflare'?askCloudflare(text,context):askOllama(text,context)),page+offset);
          return topics.length?topics:extractTopics(text,page+offset);
        }
        return extractTopics(text,page+offset);
      })().then(topics=>({topics}),error=>({error}));
      pending.push({page,result});
      if (pending.length>=parallel) await commit();
    }
    while (pending.length) await commit();
    if (!topics.length && !options.allowEmpty) throw new Error('PDF में पढ़ने योग्य सामग्री नहीं मिली। साफ़ स्कैन अपलोड करें।');
    return {topics,done,total:count,skippedPages};
  } finally {
    await Promise.all(pending.map(p=>p.result));
    if (ocr) await ocr.terminate();
    if (loadingTask) await loadingTask.destroy();
  }
}
