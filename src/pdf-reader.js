import { OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';

function measure(text) {
  const value=String(text||'').trim();
  const letters=(value.match(/[\p{L}\p{N}]/gu)||[]).length;
  const math=(value.match(/[=+−×÷∫√π]/gu)||[]).length;
  const broken=(value.match(/[\uFFFD\uE000-\uF8FF\u0000-\u0008]/gu)||[]).length;
  return {letters,math,broken,score:letters+math};
}
export function isReadableText(text) {
  const {letters,math,broken}=measure(text);
  return (letters>=2 || (letters>=1 && math>=1)) && broken<=Math.max(1,Math.floor((letters+math)*0.04));
}

// A page may contain a searchable header over a scanned body.
export async function readPageText(page,getOCR) {
  const content=await page.getTextContent();
  const original=content.items.filter(i=>typeof i.str==='string')
    .map(i=>i.str+(i.hasEOL?'\n':' ')).join('').trim();
  let scan=!isReadableText(original) || original.length<80;
  if (!scan && original.length<400) {
    const images=new Set([OPS.paintImageXObject,OPS.paintInlineImageXObject,
      OPS.paintImageXObjectRepeat,OPS.paintImageMaskXObject,OPS.paintImageMaskXObjectRepeat].filter(Number.isInteger));
    try {const ops=await page.getOperatorList();scan=ops.fnArray.some(op=>images.has(op));}
    catch { /* Searchable text remains usable if the image list is unavailable. */ }
  }
  if (!scan) return original;
  try {
    const worker=await getOCR();
    const {createCanvas}=await import('@napi-rs/canvas');
    const base=page.getViewport({scale:1});
    const scale=Math.min(2.2,2400/Math.max(base.width,base.height));
    const viewport=page.getViewport({scale});
    const canvas=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
    await page.render({canvasContext:canvas.getContext('2d'),viewport,canvas}).promise;
    const result=await worker.recognize(canvas.toBuffer('image/png'));
    const scanned=String(result.data?.text||'').trim();
    if (isReadableText(scanned) && (!isReadableText(original) ||
        measure(scanned).score>measure(original).score*1.15)) return scanned;
  } catch (error) {
    if (!isReadableText(original)) {
      throw new Error('स्कैन पढ़ने की सेवा पूरी नहीं हुई। फिर प्रयास करें या स्पष्ट PDF चुनें।',{cause:error});
    }
  }
  return isReadableText(original)?original:'';
}
