const originalFetch=globalThis.fetch;
let calls=0;
globalThis.fetch=async(url,options)=>{
  if(String(url)==='http://127.0.0.1:11434/api/tags')return Response.json({models:[{name:'gemma3:4b'}]});
  if(String(url)!=='http://127.0.0.1:11434/api/chat')return originalFetch(url,options);
  if(++calls===1)return new Response('',{status:503});
  const sample={transcription:'Explain the types of chemical reactions.',uncertain:[],
    topics:[{title:'Chemical reactions',bullets:['A combination reaction forms a single product.'],
      questions:[{question:'What is formed in a combination reaction?',options:['A single product','Only a gas','No product','Only water'],
        answer:0,explanation:'The reactants combine to form one product.'}]}]};
  return Response.json({message:{content:JSON.stringify(sample)}});
};
