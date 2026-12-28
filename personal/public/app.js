const $=s=>document.querySelector(s);
const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
const workspace=$('#workspace'),library=$('#library');
let selected=null,current=null,items=[],quiz=null,timer=null,toastTimer,config=null;
function message(text){const box=$('#message');box.textContent=text;box.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('show'),5000);}
async function api(url,options={}){
  if(options.body && !(options.body instanceof FormData))options={...options,headers:{'Content-Type':'application/json'},body:JSON.stringify(options.body)};
  const res=await fetch(url,options);
  let data;try{data=await res.json();}catch{throw new Error('Server का उत्तर अधूरा है। फिर प्रयास करें।');}
  if(!res.ok)throw new Error(data.error||'अनुरोध पूरा नहीं हुआ।');
  return data;
}
function button(text,fn,cls){const b=make('button',text,cls);b.type='button';b.onclick=()=>Promise.resolve(fn()).catch(e=>message(e.message));return b;}
const labels={queued:'प्रतीक्षा में',processing:'पढ़ रहे हैं',paused:'रुका हुआ',ready:'तैयार'};
async function list(){
  items=await api('/api/docs');library.replaceChildren();
  if(!items.length)library.append(make('p','अभी कोई PDF नहीं है।','muted'));
  for(const d of items){
    const b=button(d.title,()=>open(d.id),'doc-button');
    b.append(make('small',(labels[d.status]||d.status)+' · '+d.done+'/'+d.total+' पेज'));
    library.append(b);
  }
}
async function open(id){
  clearInterval(timer);quiz=null;selected=id;
  current=await api('/api/docs/'+id);if(selected===id&&!quiz)renderDoc();
}
function renderDoc(){
  const d=current;if(!d)return;
  workspace.replaceChildren(make('h1',d.title),make('p',(labels[d.status]||d.status)+' · '+d.pages.length+'/'+d.total+' पेज','muted'));
  const progress=make('progress');progress.max=d.total;progress.value=d.pages.length;workspace.append(progress);
  const toolbar=make('div',undefined,'toolbar');
  const link=make('a','मूल PDF','link');link.href='/api/docs/'+d.id+'/file';link.target='_blank';link.rel='noopener';toolbar.append(link);
  if(d.status==='paused'){
    if(d.error)workspace.append(make('p',d.error,'notice'));
    toolbar.append(button('Resume',async()=>{await api('/api/docs/'+d.id+'/resume',{method:'POST'});await list();await open(d.id);}));
  }
  const topics=d.pages.flatMap(p=>p.topics);
  if(d.status==='ready'&&topics.some(t=>t.questions.length)){
    const select=make('select');select.setAttribute('aria-label','विषय चुनें');
    const all=make('option','सभी विषय');all.value='all';select.append(all);
    for(const t of topics.filter(t=>t.questions.length)){const o=make('option',t.title);o.value=t.id;select.append(o);}
    toolbar.append(select,button('5 मिनट का टेस्ट',()=>startQuiz(select.value)));
  }
  workspace.append(toolbar);
  for(const p of d.pages){
    const section=make('section',undefined,'page');section.append(make('h2','पेज '+p.number));
    const details=make('details');details.append(make('summary','पढ़ा गया मूल टेक्स्ट'),make('pre',p.transcription||'पाठ नहीं पढ़ा जा सका।'));section.append(details);
    if(p.uncertain.length)section.append(make('p','जाँचें · '+p.uncertain.join(' · '),'notice'));
    if(!p.topics.length)section.append(make('p','इस पेज से नोट्स नहीं बने। मूल PDF जाँचें।','muted'));
    for(const t of p.topics){
      const card=make('div',undefined,'topic');card.append(make('h3',t.title));
      const ul=make('ul');for(const b of t.bullets)ul.append(make('li',b));card.append(ul);
      card.append(make('p',t.questions.length+' MCQ','muted'));section.append(card);
    }
    workspace.append(section);
  }
  if(d.attempts.length){
    workspace.append(make('h2','पिछले टेस्ट'));
    for(const a of [...d.attempts].reverse())workspace.append(make('p',new Date(a.at).toLocaleString()+' · '+a.correct+'/'+a.max,'muted'));
  }
}
function startQuiz(topicId){
  const topics=current.pages.flatMap(p=>p.topics);
  const questions=(topicId==='all'?topics:topics.filter(t=>t.id===topicId)).flatMap(t=>t.questions);
  if(!questions.length)throw new Error('MCQ उपलब्ध नहीं हैं।');
  quiz={docId:current.id,topicId,questions,answers:Array(questions.length).fill(-1),index:0,deadline:Date.now()+300000,submitting:false};
  clearInterval(timer);timer=setInterval(tick,500);renderQuiz();tick();
}
function tick(){
  if(!quiz)return;
  const left=Math.max(0,Math.ceil((quiz.deadline-Date.now())/1000));
  const el=$('#clock');if(el)el.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  if(!left&&!quiz.submitting){clearInterval(timer);submitQuiz().catch(e=>message(e.message));}
}
function renderQuiz(){
  const q=quiz.questions[quiz.index];workspace.replaceChildren(make('h1','अभ्यास टेस्ट'));
  const meta=make('p',undefined,'muted');meta.append(make('span','प्रश्न '+(quiz.index+1)+' / '+quiz.questions.length+' · '));
  const clock=make('strong','5:00');clock.id='clock';meta.append(clock);workspace.append(meta,make('h2',q.question));
  q.options.forEach((o,i)=>{
    const label=make('label',undefined,'option'),radio=make('input');radio.type='radio';radio.name='answer';radio.checked=quiz.answers[quiz.index]===i;
    radio.onchange=()=>{quiz.answers[quiz.index]=i;};label.append(radio,make('span',String.fromCharCode(65+i)+'. '+o));workspace.append(label);
  });
  const tools=make('div',undefined,'toolbar');
  if(quiz.index>0)tools.append(button('पिछला',()=>{quiz.index--;renderQuiz();tick();},'secondary'));
  if(quiz.index<quiz.questions.length-1)tools.append(button('अगला',()=>{quiz.index++;renderQuiz();tick();}));
  tools.append(button('टेस्ट जमा करें',submitQuiz));workspace.append(tools);
}
async function submitQuiz(){
  if(!quiz||quiz.submitting)return;
  const active=quiz;active.submitting=true;
  try{
    const result=await api('/api/docs/'+active.docId+'/attempts',{method:'POST',body:{topicId:active.topicId,answers:active.answers}});
    clearInterval(timer);quiz=null;workspace.replaceChildren(make('h1','टेस्ट परिणाम'),make('p',result.correct+' / '+result.max+' सही · '+result.wrong+' गलत · '+result.unanswered+' छोड़े गए'));
    workspace.append(button('नोट्स पर लौटें',()=>open(active.docId),'secondary'));
    for(const q of result.results){
      const card=make('div',undefined,'topic');card.append(make('h3',q.question),
        make('p','आपका उत्तर · '+(q.selected<0?'छोड़ा':q.options[q.selected])),
        make('p','सही उत्तर · '+q.options[q.answer]),make('p',q.explanation));workspace.append(card);
    }
    const id=active.docId;current=await api('/api/docs/'+id);
  }finally{active.submitting=false;}
}
$('#upload').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,submit=$('#submit');submit.disabled=true;
  try{
    const file=form.elements.pdf.files[0];if(!file)throw new Error('PDF चुनें।');
    if(file.size>100*1024*1024)throw new Error('PDF 100 MB से बड़ी है।');
    const d=await api('/api/docs',{method:'POST',body:new FormData(form)});
    form.reset();updateProvider();await list();await open(d.id);message('पेज पढ़ना शुरू हो गया।');
  }catch(error){message(error.message);}finally{updateProvider();}
};
function updateProvider(){
  const provider=config?.providers?.[$('#provider').value];
  $('#config').textContent=provider?.ready?'तैयार · '+provider.model:(provider?.error||'Provider उपलब्ध नहीं है।');
  $('#submit').disabled=!provider?.ready;
}
$('#provider').onchange=updateProvider;
try{
  config=await api('/api/config');
  $('#provider').value=config.defaultProvider;updateProvider();await list();
}catch(error){message(error.message);}
setInterval(async()=>{
  if(quiz||!items.some(d=>['queued','processing'].includes(d.status)))return;
  try{
    await list();
    const id=selected;if(id&&!quiz){const d=await api('/api/docs/'+id);if(selected===id&&!quiz){current=d;renderDoc();}}
  }catch(error){message(error.message);}
},4000);
