const paths={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book:'<path d="M3 5.5c4-1.5 6.5-.5 9 1.5 2.5-2 5-3 9-1.5v13c-4-1.4-6.5-.5-9 1.5-2.5-2-5-2.9-9-1.5zM12 7v13"/>',
  clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6M9 15h6"/>',
  chart:'<path d="M4 20h17M7 16v-4M12 16V7M17 16V4"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  file:'<path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v6h5M8 13h7M8 17h7"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  sparkles:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l1 2.5 2.5 1-2.5 1L19 22l-1-2.5-2.5-1 2.5-1z"/>',
  right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  chevrons:'<path d="m8 9 4-4 4 4m-8 6 4 4 4-4"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  print:'<path d="M7 8V3h10v5M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  download:'<path d="M12 3v13m-5-5 5 5 5-5M4 18v3h16v-3"/>',
  check:'<path d="m4 12 5 5L20 6"/>',expand:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>'
};
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[n]||''}</svg>`;
const en={
  workspace:'WORKSPACE',workspaceCrumb:'Workspace',overview:'Overview',notes:'My notes',tests:'Practice tests',admin:'Admin reports',
  tipTitle:'Study tip',tipText:'Revise a topic, then try its quiz to check your understanding.',profile:'Study profile',
  enter:'Enter name',learner:'Learner',heroTag:'STUDY WORKSPACE',heroTitle:'Turn notes into exam-ready revision.',
  heroText:'Upload your PDF, organize every topic into short notes, and practice with timed MCQs.',
  upload:'Upload PDF',studyOverview:'Study overview',overviewSub:'Your learning activity at a glance.',
  documents:'PDF notes',topics:'Topics covered',sets:'Practice sets',desk:'Your study desk',recent:'Recent notes',
  recentSub:'Your latest study material',viewAll:'View all',sample:'Sample',ready:'Ready',practice:'Topic practice',
  practiceText:'Choose a topic, set a timer, and review your marks after the test.',start:'Start practice',
  foot:'Supports classes 1–12 · MP Board, CBSE and other boards',library:'Notes library',
  librarySub:'Open your notes or return to a saved PDF.',testSub:'Practice by topic and review your previous scores.',
  sampleNote:'Example notes · Mathematics',open:'Open notes',allTopics:'All topics',page:'Page',print:'Print / PDF',
  download:'Original PDF',topicQuiz:'Topic quiz',noDocs:'Upload a PDF to begin your notes library.',
  name:'Your name',save:'Save profile',profileTitle:'Study profile',nameHint:'Your name will be remembered on this browser.',
  signIn:'Sign in',signUp:'Create account',email:'Email',password:'Password',signOut:'Sign out',
  uploadTitle:'Upload study PDF',title:'Notes title',grade:'Class',board:'Board',subject:'Subject',language:'Notes language',
  file:'Choose a PDF',engine:'Processing',auto:'Automatic',local:'Local extraction / OCR',generate:'Create short notes',
  uploadHint:'Scanned PDFs are supported. Processing happens page by page and may take longer for large files.',
  processing:'Processing',queued:'Queued',paused:'Paused',resume:'Resume',fallback:'Use local mode',
  noKey:'Local extraction and OCR are available. Optional local AI can be connected in deployment settings.',chooseTopic:'Choose a topic',
  duration:'Time limit (minutes)',negative:'Deduct 0.25 for a wrong answer',begin:'Begin test',cancel:'Cancel',
  question:'Question',of:'of',next:'Next',previous:'Previous',submit:'Submit test',fullscreen:'Full screen',
  quizNotice:'Full screen is optional. Leaving this tab is recorded. A browser cannot lock the device.',
  results:'Test results',correct:'Correct',wrong:'Wrong',unanswered:'Unanswered',score:'Score',time:'Time',
  review:'Answer review',back:'Back',history:'Test history',noHistory:'Your completed tests will appear here.',
  reports:'Admin reports',reportsSub:'Student activity, marks and detailed events.',students:'Students',attempts:'Attempts',
  logs:'Activity log',event:'Event',date:'Date',student:'Student',noData:'No records yet.',
  localScope:'Local demo shows only this browser profile. Connect Supabase for shared records.',
  hidden:'Tab visibility changes are recorded for this test.',late:'The submission arrived after the grace period.',
  localMode:'Local workspace',hostedMode:'Connected workspace',close:'Close',loading:'Loading…'
};
const hi={
  workspace:'कार्यस्थल',workspaceCrumb:'कार्यस्थल',overview:'अवलोकन',notes:'मेरे नोट्स',tests:'अभ्यास टेस्ट',admin:'एडमिन रिपोर्ट',
  tipTitle:'पढ़ाई का सुझाव',tipText:'पहले टॉपिक पढ़ें, फिर समझ जाँचने के लिए उसका टेस्ट दें।',profile:'स्टडी प्रोफ़ाइल',
  enter:'नाम लिखें',learner:'विद्यार्थी',heroTag:'स्टडी वर्कस्पेस',heroTitle:'अपने नोट्स को परीक्षा की तैयारी में बदलें।',
  heroText:'PDF अपलोड करें, हर टॉपिक के छोटे नोट्स बनाएँ और समय के साथ MCQ अभ्यास करें।',
  upload:'PDF अपलोड करें',studyOverview:'पढ़ाई का अवलोकन',overviewSub:'आपकी पढ़ाई की गतिविधि एक नज़र में।',
  documents:'PDF नोट्स',topics:'कवर किए टॉपिक',sets:'अभ्यास सेट',desk:'आपकी स्टडी डेस्क',recent:'हाल के नोट्स',
  recentSub:'आपकी नवीनतम अध्ययन सामग्री',viewAll:'सभी देखें',sample:'उदाहरण',ready:'तैयार',practice:'टॉपिक अभ्यास',
  practiceText:'टॉपिक चुनें, समय तय करें और टेस्ट के बाद अपने अंक देखें।',start:'अभ्यास शुरू करें',
  foot:'कक्षा 1–12 · MP Board, CBSE और अन्य बोर्ड',library:'नोट्स लाइब्रेरी',
  librarySub:'नोट्स खोलें या सहेजी गई PDF देखें।',testSub:'टॉपिक का अभ्यास करें और पुराने अंक देखें।',
  sampleNote:'उदाहरण नोट्स · गणित',open:'नोट्स खोलें',allTopics:'सभी टॉपिक',page:'पेज',print:'प्रिंट / PDF',
  download:'मूल PDF',topicQuiz:'टॉपिक टेस्ट',noDocs:'लाइब्रेरी शुरू करने के लिए PDF अपलोड करें।',
  name:'आपका नाम',save:'प्रोफ़ाइल सहेजें',profileTitle:'स्टडी प्रोफ़ाइल',nameHint:'यह ब्राउज़र आपका नाम याद रखेगा।',
  signIn:'साइन इन',signUp:'खाता बनाएँ',email:'ईमेल',password:'पासवर्ड',signOut:'साइन आउट',
  uploadTitle:'अध्ययन की PDF अपलोड करें',title:'नोट्स का नाम',grade:'कक्षा',board:'बोर्ड',subject:'विषय',language:'नोट्स की भाषा',
  file:'PDF चुनें',engine:'प्रोसेसिंग',auto:'स्वचालित',local:'स्थानीय टेक्स्ट / OCR',generate:'छोटे नोट्स बनाएँ',
  uploadHint:'स्कैन PDF भी चलती है। हर पेज अलग प्रोसेस होगा और बड़ी PDF में समय लग सकता है।',
  processing:'बन रहे हैं',queued:'प्रतीक्षा में',paused:'रुका हुआ',resume:'फिर शुरू करें',fallback:'स्थानीय मोड चुनें',
  noKey:'स्थानीय टेक्स्ट और OCR उपलब्ध हैं। वैकल्पिक local AI को deployment settings से जोड़ सकते हैं।',chooseTopic:'टॉपिक चुनें',
  duration:'समय सीमा (मिनट)',negative:'गलत उत्तर पर 0.25 अंक काटें',begin:'टेस्ट शुरू करें',cancel:'रद्द करें',
  question:'प्रश्न',of:'में से',next:'अगला',previous:'पिछला',submit:'टेस्ट जमा करें',fullscreen:'पूरी स्क्रीन',
  quizNotice:'पूरी स्क्रीन वैकल्पिक है। टैब छोड़ने का रिकॉर्ड रखा जाता है। ब्राउज़र डिवाइस लॉक नहीं कर सकता।',
  results:'टेस्ट परिणाम',correct:'सही',wrong:'गलत',unanswered:'छोड़े गए',score:'अंक',time:'समय',
  review:'उत्तर समीक्षा',back:'वापस',history:'टेस्ट इतिहास',noHistory:'पूरे किए गए टेस्ट यहाँ दिखेंगे।',
  reports:'एडमिन रिपोर्ट',reportsSub:'विद्यार्थियों की गतिविधि, अंक और लॉग।',students:'विद्यार्थी',attempts:'टेस्ट',
  logs:'गतिविधि लॉग',event:'गतिविधि',date:'तारीख',student:'विद्यार्थी',noData:'अभी कोई रिकॉर्ड नहीं।',
  localScope:'स्थानीय डेमो में केवल इस ब्राउज़र की प्रोफ़ाइल दिखती है। साझा रिकॉर्ड के लिए Supabase जोड़ें।',
  hidden:'इस टेस्ट में टैब बदलने का रिकॉर्ड रखा जाता है।',late:'उत्तर समय की अतिरिक्त सीमा के बाद पहुँचा।',
  localMode:'स्थानीय वर्कस्पेस',hostedMode:'जुड़ा हुआ वर्कस्पेस',close:'बंद करें',loading:'लोड हो रहा है…'
};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang=localStorage.getItem('study-lang')||(navigator.language.startsWith('hi')?'hi':'en');
const t=k=>(lang==='hi'?hi:en)[k]||en[k]||k;
let config={hosted:false,ai:false,maxPdfMB:40},profile=null,docs=[],sample=null,attempts=[],view='overview',currentDoc=null,quiz=null,quizTimer=null,pollTimer=null;
let pending=null,authMode='login',toastTimer;
const activeImports=new Set();
const statusLabel=s=>s==='uploading'?(lang==='hi'?'अपलोड हो रहा है':'Uploading'):t(s);
const navItems=[['overview','grid'],['notes','book'],['tests','clipboard'],['admin','chart']];
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),4500);}
const button=(label,action,ic='',cls='btn-primary',extra='')=>`<button type="button" class="btn ${cls}" data-action="${action}" ${extra}>${ic?icon(ic):''}${esc(label)}</button>`;
function headers(){
  const h={};const session=JSON.parse(localStorage.getItem('study-session')||'null');
  if(config.hosted&&session) h.Authorization='Bearer '+session.accessToken;
  if(!config.hosted&&localStorage.getItem('study-id')) h['x-study-profile']=localStorage.getItem('study-id');
  return h;
}
async function api(url,options={},retry=true){
  const h={...headers(),...options.headers};
  if(options.body && !(options.body instanceof FormData)){h['Content-Type']='application/json';options={...options,body:JSON.stringify(options.body)};}
  const r=await fetch(url,{...options,headers:h});
  if(r.status===401&&config.hosted&&retry){
    const s=JSON.parse(localStorage.getItem('study-session')||'null');
    if(s?.refreshToken){
      const rr=await fetch('/api/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:s.refreshToken})});
      if(rr.ok){const data=await rr.json();if(data.session){localStorage.setItem('study-session',JSON.stringify(data.session));return api(url,options,false);}}
    }
    localStorage.removeItem('study-session');profile=null;renderShell();
  }
  if(!r.ok){let data={};try{data=await r.json();}catch{}const error=new Error(data.error||`Request failed (${r.status})`);error.status=r.status;throw error;}
  const body=await r.text();
  if(!body.trim())throw new Error(`Server returned an empty response (HTTP ${r.status}). Please check Render logs.`);
  try{return JSON.parse(body);}
  catch{throw new Error(`Server returned an unreadable response (HTTP ${r.status}). Please check Render logs.`);}
}
const post=(url,body={})=>api(url,{method:'POST',body});
function renderShell(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
  document.querySelectorAll('[data-icon]').forEach(e=>{e.innerHTML=icon(e.dataset.icon);});
  $('#navigation').innerHTML=navItems.filter(([k])=>k!=='admin'||!profile||profile.admin).map(([k,i])=>
    `<button class="nav-item ${(view===k||(view==='doc'&&k==='notes')||(['quiz','result'].includes(view)&&k==='tests'))?'active':''}" data-action="nav" data-view="${k}">${icon(i)}${esc(t(k))}</button>`).join('');
  const crumb=view==='doc'?t('notes'):['quiz','result'].includes(view)?t('tests'):t(view);
  $('#crumb').textContent=crumb;
  const name=profile?.name||t('learner'), initial=name.trim().charAt(0).toUpperCase()||'S';
  $('#sideName').textContent=name;$('#topName').textContent=profile?.name?name:t('enter');
  $('#topAvatar').textContent=initial;$('#sideAvatar').textContent=initial;
  $('#languageLabel').textContent=lang==='hi'?'English':'हिन्दी';
}
function go(v){view=v;$('#sidebar').classList.remove('open');closeModal();renderShell();render();window.scrollTo(0,0);}
function modal(title,content){
  $('#modalRoot').innerHTML=`<div class="modal-back" id="modalBack"><section class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-header"><h2>${esc(title)}</h2><button class="icon-button" data-action="close" aria-label="${esc(t('close'))}">${icon('close')}</button></div>${content}</section></div>`;
  setTimeout(()=>$('#modalRoot input, #modalRoot select, #modalRoot button[type=submit]')?.focus(),30);
}
function closeModal(){$('#modalRoot').innerHTML='';}
function profileModal(){
  if(config.hosted&&profile?.name){
    modal(t('profileTitle'),`<div class="form-stack"><p>${esc(profile.name)} · ${esc(profile.email)}</p>${button(t('signOut'),'signout','', 'btn-outline')}</div>`);return;
  }
  if(!config.hosted || (config.hosted && profile)){
    modal(t('profileTitle'),`<form id="profileForm" class="form-stack"><label>${t('name')}<input name="name" required maxlength="80" value="${esc(profile?.name||'')}" placeholder="${esc(t('name'))}"></label><p class="muted">${t('nameHint')}</p><button class="btn btn-primary" type="submit">${t('save')}</button></form>`);return;
  }
  modal(authMode==='login'?t('signIn'):t('signUp'),`<form id="authForm" class="form-stack">
    ${authMode==='signup'?`<label>${t('name')}<input name="name" required maxlength="80"></label>`:''}
    <label>${t('email')}<input name="email" type="email" autocomplete="email" required></label>
    <label>${t('password')}<input name="password" type="password" minlength="6" autocomplete="${authMode==='login'?'current-password':'new-password'}" required></label>
    <button class="btn btn-primary" type="submit">${authMode==='login'?t('signIn'):t('signUp')}</button>
    ${button(authMode==='login'?t('signUp'):t('signIn'),'auth-toggle','','btn-outline')}</form>`);
}
function requireProfile(fn){if(profile?.name){fn();return;}pending=fn;profileModal();}
async function loadProfile(){
  if(!(config.hosted?localStorage.getItem('study-session'):localStorage.getItem('study-id'))) return;
  try{profile=await api('/api/profile');}catch{profile=null;}
}
async function refreshLists(){
  if(!profile){docs=[];attempts=[];return;}
  [docs,attempts]=await Promise.all([api('/api/docs'),api('/api/attempts')]);
}
function docRow(d,isSample=false){
  const status=d.status==='ready'?t('ready'):statusLabel(d.status);
  return `<div class="doc-row"><span class="doc-icon">${icon('file')}</span><div class="doc-main"><strong>${esc(d.name)}</strong>
    <p>${isSample?esc(t('sampleNote')):`Class ${esc(d.grade)} · ${esc(d.board)} · ${esc(d.subject)}`} · ${d.topicCount??d.topics?.length??0} ${esc(t('topics'))}</p></div>
    <span class="tag ${d.status!=='ready'?'warn':''}">${esc(isSample?t('sample'):status)}</span>
    <button class="icon-button" data-action="open-doc" data-id="${esc(d.id)}" aria-label="${esc(t('open'))}">${icon('right')}</button></div>`;
}
function overview(){
  const ready=docs.filter(d=>d.status==='ready'), samplePreview=!docs.length;
  const counts=samplePreview?[1,sample?.topics?.length||3,1]:[docs.length,ready.reduce((a,d)=>a+d.topicCount,0),ready.filter(d=>d.questionCount).length];
  const recent=samplePreview?[sample].filter(Boolean):docs.slice(0,3);
  return `<section class="hero"><div class="hero-copy"><span class="eyebrow">${icon('sparkles')}${t('heroTag')}</span>
    <h1>${t('heroTitle')}</h1><p>${t('heroText')}</p>${button(t('upload'),'upload','upload','btn-light')}</div>
    <img class="hero-art" src="/hero.svg" alt=""></section>
    <div class="section-head"><div><h2>${t('studyOverview')}</h2><p>${t('overviewSub')}${samplePreview?' · '+t('sample'):''}</p></div></div>
    <div class="stats">${[['file','mint','documents'],['layers','sun','topics'],['target','lav','sets']].map(([i,c,k],n)=>
      `<div class="stat"><span class="stat-icon ${c}">${icon(i)}</span><div><b>${counts[n]}</b><span>${t(k)}</span></div></div>`).join('')}</div>
    <div class="section-head"><h2>${t('desk')}</h2></div>
    <div class="desk"><section class="panel"><div class="panel-head"><div><h3>${t('recent')}</h3><p>${t('recentSub')}</p></div>
    ${button(t('viewAll'),'nav','right','btn-plain','data-view="notes"')}</div>${recent.map(d=>docRow(d,d.id==='sample')).join('')}</section>
    <section class="panel practice-card"><span class="feature-icon lav">${icon('target')}</span><h3>${t('practice')}</h3>
    <p>${t('practiceText')}</p>${button(t('start'),'practice','arrow','btn-outline')}</section></div>
    <p class="footnote">${icon('info')}${t('foot')}</p>`;
}
function notes(){
  return `<div class="page-heading"><div><h1 class="page-title">${t('library')}</h1><p class="page-sub">${t('librarySub')}</p></div>
    ${button(t('upload'),'upload','upload')}</div><section class="panel">${docs.map(d=>docRow(d)).join('')||`<div class="empty">${t('noDocs')}</div>`}
    ${sample?docRow(sample,true):''}</section>`;
}
function docView(d){
  if(!d)return '';
  const progress=d.total?Math.round(d.done/d.total*100):0;
  return `<div class="page-heading"><div><button class="btn btn-plain no-print" data-action="nav" data-view="notes">${icon('right')}${t('back')}</button>
    <h1 class="page-title">${esc(d.name)}</h1><p class="page-sub">Class ${esc(d.grade)} · ${esc(d.board)} · ${esc(d.subject)} · ${esc(d.engine)}</p></div></div>
    ${d.status==='ready'?`<div class="toolbar no-print">${button(t('topicQuiz'),'quiz-config','target','btn-primary',`data-id="${esc(d.id)}" data-topic="all"`)}
      ${button(t('print'),'print','print','btn-outline')}${d.id!=='sample'?button(t('download'),'download','download','btn-outline',`data-id="${esc(d.id)}"`):''}</div>`:
      `<section class="panel topic"><span class="tag warn">${esc(statusLabel(d.status))}</span><p class="muted">${d.done||0} / ${d.total} ${t('page')} · ${progress}%</p>
      <div class="progress"><i style="width:${progress}%"></i></div>
      ${d.chunked&&!d.uploadComplete?`<p class="muted">${lang==='hi'?'अपलोड हुए पेज':'Pages uploaded'} ${d.receivedPages||0} / ${d.total}</p>
      ${!activeImports.has(d.id)?button(lang==='hi'?'अपलोड जारी रखें':'Continue upload','continue-upload','upload','btn-outline',`data-id="${esc(d.id)}"`):''}`:''}${d.error?`<p class="notice">${esc(d.error)}</p><div class="toolbar">${button(t('resume'),'resume','','btn-primary',`data-id="${esc(d.id)}"`)}${['ollama','cloudflare','pool'].includes(d.engine)?button(t('fallback'),'local','','btn-outline',`data-id="${esc(d.id)}"`):''}</div>`:''}</section>`}
    ${d.status==='ready'&&d.skippedPages?.length?`<p class="notice">No study text found on pages: ${esc(d.skippedPages.join(', '))}</p>`:''}
    <div class="stack">${(d.topics||[]).map((topic,i)=>`<section class="panel topic"><div class="topic-top"><div>
      <span class="muted">${String(i+1).padStart(2,'0')} · ${t('page')} ${topic.page}${topic.source==='local'&&d.engine!=='local'?(lang==='hi'?' · स्थानीय नोट्स':' · Local notes'):''}</span><h3>${esc(topic.title)}</h3></div>
      ${topic.questionCount?button(t('topicQuiz'),'quiz-config','target','btn-outline',`data-id="${esc(d.id)}" data-topic="${esc(topic.id)}"`):''}</div>
      <ul>${topic.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul></section>`).join('')}</div>`;
}
function testsView(){
  const items=[...docs.filter(d=>d.status==='ready'&&d.questionCount),...(sample?[sample]:[])];
  return `<div class="page-heading"><div><h1 class="page-title">${t('tests')}</h1><p class="page-sub">${t('testSub')}</p></div></div>
    <section class="panel"><div class="panel-head"><h3>${t('practice')}</h3></div>${items.map(d=>`<div class="doc-row"><span class="doc-icon">${icon('target')}</span><div class="doc-main"><strong>${esc(d.name)}</strong>
    <p>${esc(d.board)} · ${esc(d.subject)}</p></div>${button(t('start'),'quiz-config','arrow','btn-outline',`data-id="${esc(d.id)}" data-topic="all"`)}</div>`).join('')}</section>
    <div class="section-head"><h2>${t('history')}</h2></div><section class="panel">${attempts.length?table([t('notes'),t('score'),t('date')],attempts.map(a=>[a.docName+' · '+a.topic,a.score+' / '+a.max,date(a.at)])):`<div class="empty">${t('noHistory')}</div>`}</section>`;
}
const date=v=>new Date(v).toLocaleString(lang==='hi'?'hi-IN':undefined,{dateStyle:'medium',timeStyle:'short'});
function table(head,rows){return rows.length?`<div class="table-wrap"><table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<div class="empty">${t('noData')}</div>`;}
function render(){if(view==='overview')$('#main').innerHTML=overview();else if(view==='notes')$('#main').innerHTML=notes();
  else if(view==='doc')$('#main').innerHTML=docView(currentDoc);else if(view==='tests')$('#main').innerHTML=testsView();
  else if(view==='quiz')renderQuiz();else if(view==='result')renderResult();else if(view==='admin')loadAdmin();}

// Split locally in a worker so the page remains responsive during PDF preparation.
function workerRequest(worker,message) {
  return new Promise((resolve,reject)=>{
    const clear=()=>{worker.onmessage=null;worker.onerror=null;};
    worker.onmessage=({data})=>{clear();data.error?reject(new Error(data.error)):resolve(data);};
    worker.onerror=()=>{clear();reject(new Error('PDF worker could not start.'));};
    worker.postMessage(message);
  });
}
async function uploadStudyPDF(file,meta,existing=null) {
  const worker=new Worker('/pdf-worker.js');
  let id=existing?.id;
  try {
    const {total}=await workerRequest(worker,{type:'init',file,start:existing?.receivedPages||0,index:existing?.partCount||0});
    if (existing && total!==existing.total) throw new Error('PDF page count does not match.');
    if (!existing) {
      const d=await post('/api/imports',{...meta,total,size:file.size,sourceName:file.name});
      id=d.id;
    }
    activeImports.add(id);
    await refreshLists();await openDoc(id);
    while (true) {
      const part=await workerRequest(worker,{type:'next'});
      if (part.finished) break;
      const body=new FormData();
      body.append('pdf',new Blob([part.buffer],{type:'application/pdf'}),'part.pdf');
      for (let attempt=0;;attempt++) {
        try {await api('/api/imports/'+id+'/parts/'+part.index,{method:'POST',body});break;}
        catch(e) {
          if (attempt>=2 || (e.status && ![502,503,504].includes(e.status))) throw e;
          await new Promise(r=>setTimeout(r,1000*2**attempt));
        }
      }
    }
    toast(lang==='hi'?'PDF अपलोड हो गई। नोट्स बन रहे हैं।':'PDF uploaded. Notes are being prepared.');
  } finally {
    worker.terminate();
    if (id) {activeImports.delete(id);await refreshLists().catch(()=>{});
      if(view==='doc'&&currentDoc?.id===id){currentDoc=await api('/api/docs/'+id).catch(()=>currentDoc);render();}}
  }
}

function uploadModal(){
  const opts=(a,selected)=>a.map(v=>`<option ${v===selected?'selected':''} value="${esc(v)}">${esc(v)}</option>`).join('');
  modal(t('uploadTitle'),`<form id="uploadForm" class="form-stack">
    <label>${t('title')}<input name="name" required maxlength="100" placeholder="e.g. Chapter 1 — Real Numbers"></label>
    <div class="form-grid"><label>${t('grade')}<select name="grade">${opts(Array.from({length:12},(_,i)=>String(i+1)),'10')}</select></label>
    <label>${t('board')}<select name="board">${opts(['MP Board','CBSE','Other'],'MP Board')}</select></label></div>
    <div class="form-grid"><label>${t('subject')}<input name="subject" required maxlength="100" placeholder="Mathematics"></label>
    <label>${t('language')}<select name="language">${opts(['Hindi','English','Bilingual'],lang==='hi'?'Hindi':'English')}</select></label></div>
    <label class="drop">${icon('upload')}<strong>${t('file')}</strong><input name="pdf" type="file" accept=".pdf,application/pdf" required></label>
    <p class="muted">${t('uploadHint')} Max ${config.maxPdfMB} MB.</p>
    ${!config.ai?`<p class="notice">${t('noKey')}</p>`:`<label>${t('engine')}<select name="engine"><option value="auto">${t('auto')} · ${config.cloudAI?(config.ollamaAI?'Cloudflare AI + Ollama':'Cloudflare AI'):'Ollama'}</option><option value="local">${t('local')}</option></select></label>
      ${config.cloudAI?`<p class="notice">${lang==='hi'?'AI मोड में PDF से निकला पाठ Cloudflare को भेजा जाएगा। निजी जानकारी न भेजें।':'AI mode sends extracted page text to Cloudflare. Avoid personal information.'}</p>`:''}`}
    <button class="btn btn-primary" type="submit">${icon('sparkles')}${t('generate')}</button></form>`);
}
async function openDoc(id){
  currentDoc=id==='sample'?sample:await api('/api/docs/'+encodeURIComponent(id));
  if(!currentDoc) throw new Error('Notes उपलब्ध नहीं हैं।');
  go('doc');
}
async function quizConfig(id,selected='all'){
  const d=id==='sample'?sample:await api('/api/docs/'+encodeURIComponent(id));
  if(!d || (d.status!=='ready' && !d.topics?.some(x=>x.id===selected&&x.questionCount))) throw new Error('पहले topic तैयार होने दें।');
  const topics=d.topics.filter(x=>x.questionCount);
  if(!topics.length) throw new Error('इस PDF में MCQ उपलब्ध नहीं हैं।');
  modal(t('practice'),`<form id="quizForm" class="form-stack" data-id="${esc(id)}">
    <p class="muted">${esc(d.name)}</p><label>${t('chooseTopic')}<select name="topicId">
    ${d.status==='ready'?`<option value="all" ${selected==='all'?'selected':''}>${t('allTopics')}</option>`:''}
    ${topics.map(x=>`<option value="${esc(x.id)}" ${selected===x.id?'selected':''}>${esc(x.title)} (${x.questionCount})</option>`).join('')}</select></label>
    <label>${t('duration')}<input name="duration" type="number" min="1" max="60" value="5" required></label>
    <label style="display:flex;align-items:center"><input type="checkbox" name="negative"> ${t('negative')}</label>
    <p class="notice">${t('quizNotice')} ${lang==='hi'?'सभी टॉपिक टेस्ट में अधिकतम 50 प्रश्न होंगे।':'All-topic tests include up to 50 questions.'}</p><button class="btn btn-primary" type="submit">${t('begin')}</button></form>`);
}
function saveQuiz(){
  if(quiz)sessionStorage.setItem('study-quiz',JSON.stringify(quiz));
}
function renderQuiz(){
  if(!quiz)return;
  const q=quiz.session.questions[quiz.index];
  $('#main').innerHTML=`<section class="panel quiz-panel">
    <div class="quiz-meta"><span>${esc(quiz.session.topic)}</span><span class="timer">${icon('clock')}<span id="timeLeft"></span></span></div>
    <div class="progress"><i style="width:${(quiz.index+1)/quiz.session.questions.length*100}%"></i></div>
    <p class="muted">${t('question')} ${quiz.index+1} / ${quiz.session.questions.length}</p>
    <h2>${esc(q.question)}</h2><div class="stack">${q.options.map((o,i)=>
      `<label class="option"><input type="radio" name="answer" value="${i}" ${quiz.answers[quiz.index]===i?'checked':''}>
       <b>${String.fromCharCode(65+i)}</b><span>${esc(o)}</span></label>`).join('')}</div>
    <div class="quiz-actions">${button(t('previous'),'prev','','btn-outline',quiz.index===0?'disabled':'')}
    ${quiz.index===quiz.session.questions.length-1?button(t('submit'),'submit-quiz','check'):button(t('next'),'next','arrow')}</div>
    <div class="toolbar no-print" style="margin:17px 0 0">${button(t('fullscreen'),'fullscreen','expand','btn-plain')}</div>
    <p class="muted">${t('quizNotice')}</p></section>`;
  tick();
}
function tick(){
  if(!quiz||view!=='quiz')return;
  const left=Math.max(0,Math.ceil((quiz.session.startedAt+quiz.session.duration*1000-Date.now())/1000));
  if($('#timeLeft'))$('#timeLeft').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
  if(!left&&!quiz.submitting)submitQuiz().catch(e=>toast(e.message));
}
let lastResult=null;
async function submitQuiz(){
  if(!quiz||quiz.submitting)return;
  quiz.submitting=true;
  try{
    lastResult=await post('/api/tests/'+quiz.session.id+'/submit',{answers:quiz.answers});
    clearInterval(quizTimer);sessionStorage.removeItem('study-quiz');quiz=null;
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    go('result');refreshLists().catch(()=>{});
  }catch(e){if(quiz)quiz.submitting=false;throw e;}
}
function renderResult(){
  const r=lastResult;if(!r)return;
  $('#main').innerHTML=`<div class="page-heading"><div><h1 class="page-title">${t('results')}</h1><p class="page-sub">${esc(r.docName)} · ${esc(r.topic)}</p></div></div>
    ${r.late?`<p class="notice">${t('late')}</p>`:''}
    <div class="stats">${[['target','mint','score',r.score+' / '+r.max],['check','mint','correct',r.correct],['close','sun','wrong',r.wrong]].map(([i,c,k,v])=>
      `<div class="stat"><span class="stat-icon ${c}">${icon(i)}</span><div><b>${v}</b><span>${t(k)}</span></div></div>`).join('')}</div>
    <p class="muted">${t('unanswered')}: ${r.unanswered} · ${t('time')}: ${r.elapsed}s</p>
    <div class="section-head"><h2>${t('review')}</h2>${button(t('tests'),'nav','arrow','btn-outline','data-view="tests"')}</div>
    <div class="stack">${r.results.map((q,i)=>`<section class="panel topic"><p class="muted">${t('question')} ${i+1}</p>
    <h3>${esc(q.question)}</h3><p class="${q.selected===q.answer?'result-good':'result-bad'}">${t(q.selected===q.answer?'correct':q.selected===-1?'unanswered':'wrong')}</p>
    <p class="muted">${t('correct')}: ${esc(q.options[q.answer])} · ${q.selected<0?t('unanswered'):esc(q.options[q.selected])}</p>
    <p class="muted">${esc(q.explanation)}</p></section>`).join('')}</div>`;
}
async function loadAdmin(){
  if(!profile){requireProfile(()=>go('admin'));return;}
  const target=$('#main');target.innerHTML=`<p class="muted">${t('loading')}</p>`;
  const a=await api('/api/admin');
  if(view!=='admin')return;
  target.innerHTML=`<div class="page-heading"><div><h1 class="page-title">${t('reports')}</h1><p class="page-sub">${t('reportsSub')}</p></div></div>
    ${a.scope==='device'?`<p class="notice">${t('localScope')}</p>`:''}
    <div class="section-head"><h2>${t('students')}</h2></div><section class="panel">${table([t('student'),t('documents'),t('attempts')],
      a.students.map(s=>[s.name,s.documents,s.tests]))}</section>
    <div class="section-head"><h2>${t('attempts')}</h2></div><section class="panel">${table([t('student'),t('notes'),t('score'),t('correct'),t('wrong'),t('time'),t('date')],
      a.attempts.map(r=>[r.student,r.docName+' · '+r.topic,r.score+'/'+r.max,r.correct,r.wrong,r.elapsed+'s',date(r.at)]))}</section>
    <div class="section-head"><h2>${t('logs')}</h2></div><section class="panel">${table([t('student'),t('event'),t('date'),'Details'],
      a.events.map(e=>[e.student,e.type,date(e.at),JSON.stringify(e.detail)]))}</section>`;
}
async function afterProfile(){
  closeModal();renderShell();await refreshLists();render();
  const next=pending;pending=null;if(next)await next();
}
document.addEventListener('submit',async e=>{
  const f=e.target;if(!(f instanceof HTMLFormElement))return;
  e.preventDefault();const data=new FormData(f),submit=f.querySelector('[type=submit]');
  if(submit)submit.disabled=true;
  try{
    if(f.id==='profileForm'){
      if(!localStorage.getItem('study-id'))localStorage.setItem('study-id',crypto.randomUUID());
      profile=await post('/api/profile',{name:data.get('name')});await afterProfile();
    }else if(f.id==='authForm'){
      const r=await post('/api/auth/'+authMode,Object.fromEntries(data));
      if(!r.session){toast('Email confirmation required. Confirm your email, then sign in.');authMode='login';profileModal();return;}
      localStorage.setItem('study-session',JSON.stringify(r.session));
      profile=await api('/api/profile');
      if(!profile.name && r.user?.name)profile=await post('/api/profile',{name:r.user.name});
      else if(profile.name)profile=await post('/api/profile',{name:profile.name});
      if(!profile.name){profileModal();return;}
      await afterProfile();
    }else if(f.id==='uploadForm'){
      const file=data.get('pdf');if(!file?.size)throw new Error(t('file'));
      if(file.size>config.maxPdfMB*1024*1024)throw new Error('PDF exceeds '+config.maxPdfMB+' MB.');
      const meta=Object.fromEntries([...data].filter(([key])=>key!=='pdf'));
      await uploadStudyPDF(file,meta);
    }else if(f.id==='continueForm'){
      const file=data.get('pdf'),d=await api('/api/docs/'+f.dataset.id);
      if(!file?.size||file.size!==d.sourceSize||file.name!==d.sourceName)throw new Error(lang==='hi'?'वही मूल PDF चुनें।':'Choose the same original PDF.');
      await uploadStudyPDF(file,{},d);
    }else if(f.id==='quizForm'){
      const session=await post('/api/tests/start',{docId:f.dataset.id,topicId:data.get('topicId'),
        duration:Number(data.get('duration'))*60,negative:data.has('negative')});
      quiz={session,index:0,answers:Array(session.questions.length).fill(-1)};saveQuiz();go('quiz');
      clearInterval(quizTimer);quizTimer=setInterval(tick,500);
    }
  }catch(err){toast(err.message);}finally{if(submit)submit.disabled=false;}
});
document.addEventListener('change',e=>{
  if(e.target.name==='answer'&&quiz){quiz.answers[quiz.index]=Number(e.target.value);saveQuiz();}
});
document.addEventListener('visibilitychange',()=>{
  if(!quiz||view!=='quiz')return;
  post('/api/events',{type:document.hidden?'test.hidden':'test.visible',sessionId:quiz.session.id}).catch(()=>{});
  if(!document.hidden)tick();
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  const a=b.dataset.action;
  try{
    if(a==='close'){closeModal();pending=null;}
    else if(a==='nav'){
      if(quiz&&view==='quiz'&&!confirm('Leave this test? It can be resumed after reloading this page.'))return;
      const v=b.dataset.view;if(v==='admin')requireProfile(()=>go('admin'));else go(v);
    }else if(a==='upload')requireProfile(uploadModal);
    else if(a==='practice')go('tests');
    else if(a==='open-doc')await openDoc(b.dataset.id);
    else if(a==='continue-upload'){
      const id=b.dataset.id;
      modal(lang==='hi'?'अपलोड जारी रखें':'Continue upload',`<form id="continueForm" class="form-stack" data-id="${esc(id)}"><label>${t('file')}<input name="pdf" type="file" accept=".pdf,application/pdf" required></label><button class="btn btn-primary" type="submit">${lang==='hi'?'जारी रखें':'Continue'}</button></form>`);
    }
    else if(a==='quiz-config')requireProfile(()=>quizConfig(b.dataset.id,b.dataset.topic));
    else if(a==='auth-toggle'){authMode=authMode==='login'?'signup':'login';profileModal();}
    else if(a==='signout'){
      localStorage.removeItem('study-session');sessionStorage.removeItem('study-quiz');profile=null;docs=[];attempts=[];quiz=null;go('overview');
    }else if(a==='resume'||a==='local'){
      await post('/api/docs/'+b.dataset.id+'/'+a);await refreshLists();await openDoc(b.dataset.id);
    }else if(a==='print')window.print();
    else if(a==='download'){
      const r=await fetch('/api/docs/'+b.dataset.id+'/file',{headers:headers()});
      if(!r.ok)throw new Error('PDF download failed.');
      const url=URL.createObjectURL(await r.blob()),link=document.createElement('a');
      link.href=url;link.download='study-notes.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }else if(a==='prev'||a==='next'){
      if(!quiz)return;quiz.index=Math.max(0,Math.min(quiz.session.questions.length-1,quiz.index+(a==='next'?1:-1)));saveQuiz();renderQuiz();
    }else if(a==='submit-quiz'){
      if(quiz?.answers.includes(-1)&&!confirm(t('unanswered')+'? '+t('submit')))return;await submitQuiz();
    }else if(a==='fullscreen'){
      if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
    }
  }catch(err){toast(err.message);}
});
$('#profileButton').onclick=$('#sideProfile').onclick=()=>{pending=null;profileModal();};
$('#languageButton').onclick=()=>{lang=lang==='hi'?'en':'hi';localStorage.setItem('study-lang',lang);renderShell();render();};
$('#menuButton').onclick=()=>$('#sidebar').classList.toggle('open');
document.addEventListener('click',e=>{if(e.target.id==='modalBack'){closeModal();pending=null;}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modalBack')){closeModal();pending=null;}});
async function init(){
  try{
    config=await (await fetch('/api/config')).json();
    sample=await (await fetch('/api/sample')).json();
    await loadProfile();await refreshLists();renderShell();render();
    const saved=sessionStorage.getItem('study-quiz');
    if(saved&&profile){
      try{
        const local=JSON.parse(saved),s=await api('/api/tests/'+local.session.id);
        quiz={...local,session:s};go('quiz');quizTimer=setInterval(tick,500);
      }catch{sessionStorage.removeItem('study-quiz');}
    }
    pollTimer=setInterval(async()=>{
      if(!profile||!docs.some(d=>['queued','processing','uploading'].includes(d.status)))return;
      try{
        await refreshLists();
        if(view==='doc'&&currentDoc?.id!=='sample'){currentDoc=await api('/api/docs/'+currentDoc.id);render();}
        else if(['overview','notes'].includes(view))render();
      }catch{}
    },4000);
  }catch(e){renderShell();$('#main').innerHTML=`<p class="notice">${esc(e.message)}</p>`;}
}
init();
