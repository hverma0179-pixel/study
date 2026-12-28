export function mountPersonal(root,{api,download,notify}) {
  root.innerHTML='<div class="personal-workspace"><div class="page-heading"><div><h1 class="page-title">Personal Gemini</h1><p class="page-sub">PDF पेज से पढ़े गए टेक्स्ट, नोट्स और अभ्यास।</p></div></div>'+
    '<div class="personal-columns"><aside><section class="panel topic"><h3>नई PDF</h3><p id="personal-config" class="muted">स्थिति जाँच रहे हैं…</p>'+
    '<form id="personal-upload" class="form-stack"><label>नोट्स का नाम<input name="title" maxlength="120" placeholder="Chapter name"></label>'+
    '<label>भाषा<select name="language"><option>Bilingual</option><option>Hindi</option><option>English</option></select></label>'+
    '<label>PDF चुनें<input name="pdf" type="file" accept=".pdf,application/pdf" required></label>'+
    '<p class="notice">हर पेज की तस्वीर Gemini को भेजी जाएगी। मुफ़्त tier में Google इनपुट और आउटपुट का उपयोग उत्पाद सुधार के लिए कर सकता है।</p>'+
    '<button class="btn btn-primary" type="submit" disabled>Gemini से नोट्स बनाएँ</button></form></section>'+
    '<section class="panel topic"><h3>मेरी PDF</h3><div id="personal-list"></div></section></aside>'+
    '<section id="personal-content" class="panel topic"><h3>PDF चुनें</h3></section></div></div>';
  const $=s=>root.querySelector(s), content=$('#personal-content'), listBox=$('#personal-list');
  const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
  const button=(label,fn)=>{const b=make('button',label,'btn btn-outline');b.type='button';b.onclick=()=>Promise.resolve(fn()).catch(e=>notify(e.message));return b;};
  let active=true,selected=null,current=null,items=[],quiz=null,timer=null,config=null;
  const labels={queued:'प्रतीक्षा में',processing:'पढ़ रहे हैं',paused:'रुका हुआ',ready:'तैयार'};
  async function list(){
    items=await api('/api/personal/docs');if(!active)return;
    listBox.replaceChildren();
    if(!items.length)listBox.append(make('p','अभी कोई PDF नहीं है।','muted'));
    for(const d of items){
      const b=button(d.title,()=>open(d.id));b.className='btn btn-plain personal-doc-button';
      b.append(make('small',(labels[d.status]||d.status)+' · '+d.done+'/'+d.total));listBox.append(b);
    }
  }
  async function open(id){
    clearInterval(timer);quiz=null;selected=id;
    const d=await api('/api/personal/docs/'+id);
    if(active&&selected===id&&!quiz){current=d;renderDoc();}
  }
  function renderDoc(){
    const d=current;if(!d)return;
    content.replaceChildren(make('h2',d.title),make('p',(labels[d.status]||d.status)+' · '+d.pages.length+'/'+d.total+' पेज','muted'));
    const progress=make('progress');progress.max=d.total;progress.value=d.pages.length;content.append(progress);
    const tools=make('div',undefined,'toolbar');
    tools.append(button('मूल PDF',()=>download('/api/personal/docs/'+d.id+'/file','study-notes.pdf')));
    if(d.status==='paused'){
      if(d.error)content.append(make('p',d.error,'notice'));
      tools.append(button('Resume',async()=>{await api('/api/personal/docs/'+d.id+'/resume',{method:'POST'});await list();await open(d.id);}));
    }
    const topics=d.pages.flatMap(p=>p.topics);
    if(d.status==='ready'&&topics.some(t=>t.questions.length)){
      const select=make('select');select.setAttribute('aria-label','विषय चुनें');
      const all=make('option','सभी विषय');all.value='all';select.append(all);
      for(const t of topics.filter(t=>t.questions.length)){const o=make('option',t.title);o.value=t.id;select.append(o);}
      tools.append(select,button('5 मिनट का टेस्ट',()=>startQuiz(select.value)));
    }
    content.append(tools);
    for(const p of d.pages){
      const section=make('section',undefined,'topic');section.append(make('h3','पेज '+p.number));
      const details=make('details');details.append(make('summary','पढ़ा गया मूल टेक्स्ट'),make('pre',p.transcription||'पाठ नहीं पढ़ा जा सका।'));section.append(details);
      if(p.uncertain.length)section.append(make('p','जाँचें · '+p.uncertain.join(' · '),'notice'));
      if(!p.topics.length)section.append(make('p','इस पेज से नोट्स नहीं बने। मूल PDF जाँचें।','muted'));
      for(const t of p.topics){
        section.append(make('h3',t.title));const ul=make('ul');
        for(const b of t.bullets)ul.append(make('li',b));section.append(ul,make('p',t.questions.length+' MCQ','muted'));
      }
      content.append(section);
    }
    if(d.attempts.length){
      content.append(make('h3','पिछले टेस्ट'));
      for(const a of [...d.attempts].reverse())content.append(make('p',new Date(a.at).toLocaleString()+' · '+a.correct+'/'+a.max,'muted'));
    }
  }
  function startQuiz(topicId){
    const topics=current.pages.flatMap(p=>p.topics);
    const questions=(topicId==='all'?topics:topics.filter(t=>t.id===topicId)).flatMap(t=>t.questions).slice(0,50);
    if(!questions.length)throw new Error('MCQ उपलब्ध नहीं हैं।');
    quiz={id:current.id,topicId,questions,answers:Array(questions.length).fill(-1),index:0,deadline:Date.now()+300000,submitting:false};
    clearInterval(timer);timer=setInterval(tick,500);renderQuiz();tick();
  }
  function tick(){
    if(!quiz)return;
    const left=Math.max(0,Math.ceil((quiz.deadline-Date.now())/1000)),clock=$('#personal-clock');
    if(clock)clock.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    if(!left&&!quiz.submitting){clearInterval(timer);submitQuiz().catch(e=>notify(e.message));}
  }
  function renderQuiz(){
    const q=quiz.questions[quiz.index];
    content.replaceChildren(make('h2','अभ्यास टेस्ट'));
    const meta=make('p','प्रश्न '+(quiz.index+1)+' / '+quiz.questions.length+' · ','muted'),clock=make('strong','5:00');clock.id='personal-clock';meta.append(clock);
    content.append(meta,make('h3',q.question));
    q.options.forEach((o,i)=>{
      const label=make('label',undefined,'option'),radio=make('input');radio.type='radio';radio.name='personal-answer';
      radio.checked=quiz.answers[quiz.index]===i;radio.onchange=()=>{quiz.answers[quiz.index]=i;};
      label.append(radio,make('span',String.fromCharCode(65+i)+'. '+o));content.append(label);
    });
    const tools=make('div',undefined,'toolbar');
    if(quiz.index>0)tools.append(button('पिछला',()=>{quiz.index--;renderQuiz();tick();}));
    if(quiz.index<quiz.questions.length-1)tools.append(button('अगला',()=>{quiz.index++;renderQuiz();tick();}));
    tools.append(button('टेस्ट जमा करें',submitQuiz));content.append(tools);
  }
  async function submitQuiz(){
    if(!quiz||quiz.submitting)return;
    const q=quiz;q.submitting=true;
    try{
      const result=await api('/api/personal/docs/'+q.id+'/attempts',{method:'POST',
        body:{topicId:q.topicId,answers:q.answers}});
      clearInterval(timer);quiz=null;
      content.replaceChildren(make('h2','टेस्ट परिणाम'),make('p',result.correct+'/'+result.max+' सही · '+result.wrong+' गलत · '+result.unanswered+' छोड़े गए'),
        button('नोट्स पर लौटें',()=>open(q.id)));
      for(const a of result.results){
        const card=make('div',undefined,'topic');card.append(make('h3',a.question),
          make('p','आपका उत्तर · '+(a.selected<0?'छोड़ा':a.options[a.selected])),
          make('p','सही उत्तर · '+a.options[a.answer]),make('p',a.explanation));content.append(card);
      }
    }finally{q.submitting=false;}
  }
  $('#personal-upload').onsubmit=async e=>{
    e.preventDefault();const form=e.currentTarget,submit=form.querySelector('button');submit.disabled=true;
    try{
      const file=form.elements.pdf.files[0];if(!file)throw new Error('PDF चुनें।');
      if(file.size>config.maxPdfMB*1024*1024)throw new Error('PDF '+config.maxPdfMB+' MB से बड़ी है।');
      const d=await api('/api/personal/docs',{method:'POST',body:new FormData(form)});
      form.reset();await list();await open(d.id);notify('PDF पढ़ना शुरू हो गया।');
    }catch(error){notify(error.message);}finally{submit.disabled=!config?.configured;}
  };
  (async()=>{
    try{
      config=await api('/api/personal/config');if(!active)return;
      $('#personal-config').textContent=config.configured?'Gemini · '+config.model:'Render में GEMINI_API_KEY सेट करें।';
      $('#personal-upload button').disabled=!config.configured;await list();
    }catch(error){if(active)notify(error.message);}
  })();
  const poll=setInterval(async()=>{
    if(!active||quiz||!items.some(d=>['queued','processing'].includes(d.status)))return;
    try{await list();if(selected&&!quiz){const d=await api('/api/personal/docs/'+selected);
      if(active&&selected===d.id&&!quiz){current=d;renderDoc();}}}catch(error){if(active)notify(error.message);}
  },4000);
  return ()=>{active=false;clearInterval(poll);clearInterval(timer);};
}
