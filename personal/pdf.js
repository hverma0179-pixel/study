import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createCanvas } from '@napi-rs/canvas';

export async function openPDF(bytes) {
  const task=getDocument({data:new Uint8Array(bytes),useSystemFonts:true});
  try {return {pdf:await task.promise,close:()=>task.destroy()};}
  catch (error) {await task.destroy();throw new Error('PDF नहीं खुली। बिना पासवर्ड वाली वैध PDF चुनें।',{cause:error});}
}
export async function renderPage(pdf,number) {
  const page=await pdf.getPage(number);
  try {
    const base=page.getViewport({scale:1});
    const viewport=page.getViewport({scale:Math.min(2.7,2400/Math.max(base.width,base.height))});
    const canvas=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
    await page.render({canvasContext:canvas.getContext('2d'),viewport,canvas}).promise;
    return canvas.toBuffer('image/png');
  } finally {page.cleanup();}
}
