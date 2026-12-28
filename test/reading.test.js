import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { createCanvas } from '@napi-rs/canvas';
import { extractTopics, processPDF } from '../src/process.js';
import { isReadableText } from '../src/pdf-reader.js';

test('Unicode text and headings remain usable without invented content',()=>{
  assert.equal(isReadableText('प्रकाश का परावर्तन'),true);
  assert.equal(isReadableText('\uFFFD\uE000\uFFFD'),false);
  assert.equal(isReadableText('   '),false);
  const topics=extractTopics('ENERGY',1);
  assert.equal(topics.length,1);
  assert.ok(topics[0].bullets.includes('ENERGY'));
});

test('empty AI topics fall back to readable source notes',async()=>{
  const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),page=pdf.addPage();
  page.drawText('Energy is the capacity to do work. Kinetic energy depends on motion.',{x:35,y:700,font,size:12});
  const oldFetch=globalThis.fetch,oldId=process.env.CLOUDFLARE_ACCOUNT_ID,oldToken=process.env.CLOUDFLARE_API_TOKEN;
  process.env.CLOUDFLARE_ACCOUNT_ID='example';process.env.CLOUDFLARE_API_TOKEN='example';
  globalThis.fetch=async()=>Response.json({success:true,result:{response:{topics:[]}}});
  try {
    const result=await processPDF(await pdf.save(),{engine:'cloudflare',grade:'10',board:'MP Board',subject:'Science',language:'English'},null,async()=>{});
    assert.equal(result.done,1);
    assert.ok(result.topics.some(t=>t.source==='local' && t.bullets.join(' ').includes('Energy')));
  } finally {
    globalThis.fetch=oldFetch;
    if(oldId===undefined)delete process.env.CLOUDFLARE_ACCOUNT_ID;else process.env.CLOUDFLARE_ACCOUNT_ID=oldId;
    if(oldToken===undefined)delete process.env.CLOUDFLARE_API_TOKEN;else process.env.CLOUDFLARE_API_TOKEN=oldToken;
  }
});

test('OCR reads a scanned body beneath a searchable header',{timeout:90000},async()=>{
  const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),page=pdf.addPage([600,800]);
  page.drawText('Science revision notes for the examination on energy and motion in our daily life.',
    {x:20,y:760,font,size:10});
  const canvas=createCanvas(900,260),ctx=canvas.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,900,260);ctx.fillStyle='black';ctx.font='32px sans-serif';
  ctx.fillText('Kinetic energy is energy of motion.',25,65);
  ctx.fillText('A moving object has kinetic energy.',25,120);
  const image=await pdf.embedPng(canvas.toBuffer('image/png'));
  page.drawImage(image,{x:20,y:480,width:560,height:162});
  const result=await processPDF(await pdf.save(),{engine:'local'},null,async()=>{});
  assert.ok(result.topics.some(t=>t.bullets.join(' ').toLowerCase().includes('kinetic')),JSON.stringify(result.topics));
});
