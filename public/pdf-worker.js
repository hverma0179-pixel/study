importScripts('/vendor/pdf-lib.min.js');
let source, page=0, index=0;
self.onmessage=async({data})=>{
  try {
    if (data.type==='init') {
      source=await PDFLib.PDFDocument.load(await data.file.arrayBuffer());
      const total=source.getPageCount();
      page=data.start||0; index=data.index||0;
      if (!total||page>total) throw new Error('PDF pages are invalid.');
      self.postMessage({total});
    } else if (data.type==='next') {
      const total=source.getPageCount();
      if (page>=total) {self.postMessage({finished:true});return;}
      let count=Math.min(8,total-page), bytes;
      while (true) {
        const part=await PDFLib.PDFDocument.create();
        const pages=await part.copyPages(source,Array.from({length:count},(_,i)=>page+i));
        pages.forEach(p=>part.addPage(p));
        bytes=await part.save();
        if (bytes.length<=10*1024*1024 || count===1) break;
        count=Math.max(1,Math.floor(count/2));
      }
      if (bytes.length>12*1024*1024) throw new Error('One PDF page exceeds the 12 MB upload limit.');
      const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
      self.postMessage({buffer,index,count,first:page+1},[buffer]);
      page+=count; index++;
    }
  } catch(e) {self.postMessage({error:String(e.message||'Unable to read PDF.')});}
};
