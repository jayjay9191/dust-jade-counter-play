(function(){
'use strict';
const E=DustJade,$=s=>document.querySelector(s),STORE='dust-jade-counter-save-v1',PREF='dust-jade-counter-prefs-v1';
let state=null,screen='welcome',activeDialog=null,dialogOpener=null,corrupt=false,storageError=false,toastTimer,revision=0;
let counterMode='idle',benchOpener=null,lensPoint=null,lensZoom=2,redrawLens=null;
let shopOpening='',openingTimer;
let practiceOriginal=null;
let returnEvidence=null;
let catalogCategory=0,catalogId=0;
let inventoryFilter='all';
let pref={lang:'zh',mute:false,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,skip:false,openings:[],practiceDone:false};
try{
 const saved=JSON.parse(localStorage.getItem(PREF));
 if(saved)Object.assign(pref,{lang:saved.lang==='en'?'en':'zh',mute:!!saved.mute,motion:!!saved.motion,skip:!!saved.skip});
 pref.practiceDone=saved?.practiceDone===true;
 if(Array.isArray(saved?.openings))pref.openings=saved.openings.filter(id=>Number.isInteger(id)&&E.goods[id]).slice(0,3);
}catch{}
try{
 const raw=localStorage.getItem(STORE);
 if(raw){state=E.restore(JSON.parse(raw));corrupt=!state;}
}catch{corrupt=true;}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tx(entry){
 if(!entry||typeof entry!=='object')return entry;
 const text=entry[pref.lang]??entry.zh;
 return pref.lang==='en'?text.replaceAll('’',"'"):text;
}
function t(key,vars={}){let s=tx(E.texts[key]||key);for(let [k,v] of Object.entries(vars))s=s.replaceAll('{'+k+'}',String(v));return s;}
const benchText={
 zh:{look:'拿起细看',down:'放回桌上',dust:'拖动擦去浮尘',done:'收起拭布',lens:'纹镜',cloth:'拭布',needle:'灵犀针',ledger:'鉴宝签',quote:'推回价签',tray:'摆上柜台'},
 en:{look:'Pick up',down:'Set down',dust:'Drag to brush off dust',done:'Set down the cloth',lens:'Lens',cloth:'Cloth',needle:'Spirit needle',ledger:'Appraisal slip',quote:'Withdraw quote',tray:'Place on counter'}
};
const bt=key=>benchText[pref.lang][key];
const toolKeys={'1':'marks','2':'dust','3':'aura'};
const toolOrder=Object.keys(toolKeys);
const decisionActions={bargain:'haggle',challenge:'expose',exchange:'exchange'};
const toolDragType='application/x-dust-jade-tool';
const offers=[[5,'gentle'],[10,'firm'],[20,'bold']];
const numberFormats={zh:new Intl.NumberFormat('zh-CN'),en:new Intl.NumberFormat('en-US')};
const n=x=>numberFormats[pref.lang].format(x);
const iconPaths={
 home:'M2.5 7.2 8 3l5.5 4.2m-10 0v6h9v-6M7 13.2V9h2v4.2',
 settings:'M3 4h10M3 8h10M3 12h10M6 2.5v3M10 6.5v3M7 10.5v3',
 close:'m4 4 8 8m0-8-8 8',
 inventory:'M2.5 5.5h11v7h-11zm0 2.5h11M5 5.5V4h6v1.5M7 10h2',
 market:'M2.5 2.5v11h11M4.5 10l3-3 2 1.5 3.5-4M10.5 4.5H13v2.5',
 display:'M2.5 3h11v10h-11zm0 7.5h11M8 4.7l2 2-2 2-2-2z',
 guide:'M2.5 3h3.7c.9 0 1.8.6 1.8 1.5 0-.9.9-1.5 1.8-1.5h3.7v8.5H9.8c-1 0-1.8.6-1.8 1.5 0-.9-.8-1.5-1.8-1.5H2.5zM8 4.5v8',
 marks:'M4 2.8h8v10.4H4zm2.3 3h3.4m-3.4 2.1h3.4m-3.4 2.2H8',
 dust:'m4.1 13-1.6-1.6L10.7 3l1.9 1.9-8.5 8.1zm-.9-4.2 4 4m2.5-6.6 1.5 1.5',
 aura:'M8 2.5c0 3.1 2.4 5.5 5.5 5.5-3.1 0-5.5 2.4-5.5 5.5C8 10.4 5.6 8 2.5 8 5.6 8 8 5.6 8 2.5z',
 arrow:'M4 12l8-8M6 4h6v6'
};
function icon(name){
 if(name.startsWith('prop-'))return `<span class="bench-prop ${name}" aria-hidden="true"></span>`;
 return `<svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${iconPaths[name]}"></path></svg>`;
}
const btn=(label,action,cls='',value='',disabled=false,ariaLabel='',symbol='')=>`<button class="${cls}" type="button" data-action="${action}" data-value="${esc(value)}" data-turn="${revision}" ${disabled?'disabled':''}${ariaLabel?' aria-label="'+esc(ariaLabel)+'"':''}>${symbol?icon(symbol):''}${label?esc(label):''}</button>`;
const cat=i=>tx(E.categories[typeof i==='number'?i:E.goods[i.id].cat]);
function patronAdjustment(amount,bundled){
 const key=amount<0?'patronDiscount':bundled?'bundlePremium':'patronPremium';
 return t(key,{n:n(amount)});
}
function profileRule(profile){
 return profile&&profile.id!=='buyerRegular'?t(profile.id+(state.counterDeals?'CounterRule':'Rule'),{rate:n(profile.rate)}):'';
}
function clueText(item,key){
 const [, , material]=surfaceSites[item.id];
 const name=key+material;
 return t(E.texts[name]?name:key);
}
function spriteStyle(id){
 const sheet=id<12?'items':'market-items';
 const sprite=id%12;
 return `--item-atlas:url('./assets/${sheet}.webp');--item-detail-atlas:url('./assets/${sheet}-detail.webp');--item-x:${(sprite%4)*100/3}%;--item-y:${Math.floor(sprite/4)*50}%`;
}
function art(item,classes=''){
 return `<span role="img" aria-label="${esc(tx(E.goods[item.id].name))}" class="item-art ${classes}" style="${spriteStyle(item.id)}"></span>`;
}
const sounds=new Map();
function sound(type='tap'){
 if(pref.mute)return;
 let clip=sounds.get(type);
 if(!clip){
  clip=new Audio('./assets/sounds/'+type+'.wav');
  sounds.set(type,clip);
 }
 if(!clip.paused)clip.currentTime=0;
 clip.play().catch(()=>{});
}
function save(includeRun=true){try{if(includeRun&&state&&!practiceOriginal)localStorage.setItem(STORE,JSON.stringify(state));localStorage.setItem(PREF,JSON.stringify(pref));}catch{storageError=true;}}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('shown');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('shown'),3400);}
function header(){return `<header class="topbar"><a class="brand" href="#" data-action="home" aria-label="${esc(t('title'))}"><img src="./assets/seal.svg" alt=""><div><strong>${esc(t('title'))}</strong><span>DUST & JADE</span></div></a><div class="header-buttons">${btn(pref.lang==='zh'?'EN':'中文','lang','quiet lang')}${btn('','settings','icon','',false,t('settings'),'settings')}</div></header>`;}
const openingTitles={standard:'openingStandard',appraiser:'openingAppraiser',stockkeeper:'openingStockkeeper'};
const firstTradeSteps=['marks','dust','haggle','buy','sell'];
const practiceLabels={marks:'counterFirstMarks',dust:'counterFirstDust',haggle:'counterFirstPrice',buy:'tutorialBuy',next:'tutorialNext',stock:'tutorialStock',sell:'tutorialSell',retry:'tutorialRetryHint'};
const practiceTitles={marks:'inspect',dust:'dust',haggle:'bargain',buy:'tutorialBuyTitle',next:'tutorialNextTitle',stock:'placeOnDesk',sell:'tutorialSellTitle',retry:'tutorialRetryTitle'};
function practiceStep(){
 if(!state?.practiceTrade||state.phase!=='trade'||state.day!==1)return '';
 if(state.step===1)return state.selected?'sell':'stock';
 if(state.step!==0)return '';
 if(state.receipt?.kind==='buy')return 'next';
 const guest=E.visitor(state);
 if(guest.left)return 'retry';
 if(!guest.item.clues.includes('marks'))return 'marks';
 if(!guest.item.clues.includes('dust'))return 'dust';
 return guest.deal?.rounds?'buy':'haggle';
}
function practiceHint(step){
 const n=step==='next'||step==='stock'?5:step==='retry'?3:firstTradeSteps.indexOf(step)+1;
 return `<div class="first-deal-guide" aria-label="${esc(t('tutorial'))}">
 <div role="status"><div class="tutorial-heading"><strong>${esc(t(practiceTitles[step]))}</strong><small>${esc(t('tutorialProgress',{n}))}</small></div>
 <p>${esc(t(practiceLabels[step]))}</p></div>
 <div class="tutorial-actions">${step==='marks'?btn(t('tutorialTakeLens'),'inspect','tutorial-first-action','marks',false,'','prop-marks'):''}
 ${step==='retry'?btn(t('tutorialRetry'),'tutorial-retry','outline'):''}${btn(t(practiceOriginal?'tutorialReturn':'tutorialSkip'),'tutorial-skip','quiet')}</div></div>`;
}
function welcome(){
 return `<section class="welcome" style="${roomClock()}">${atmosphere()}<div class="welcome-copy">
 <div class="shop-sign"><span class="sign-cords" aria-hidden="true"></span><img src="./assets/seal.svg" width="34" height="34" alt="">
 <h1>${pref.lang==='zh'?'照<span>尘</span>阁':'Dust &amp; Jade'}</h1></div>
 <p class="opening-goal">${esc(t('openingGoal'))}</p>
 <div class="welcome-actions">${state?btn(t('resume'),'resume','primary'):btn(t('startShop'),'start','primary')}${state?btn(t('newRun'),'new','quiet'):''}${btn(t('tutorial'),'tutorial','quiet')}${btn(t('guide'),'guide','quiet')}</div>
 <details class="shop-openings"><summary>${esc(t('openingPlans'))}</summary>
 <div>${Object.entries(E.openings).map(([key,plan])=>`<button type="button" data-action="start-plan" data-value="${key}" data-turn="${revision}">
 <strong>${esc(t(openingTitles[key]))}</strong><small>${esc(t(openingTitles[key]+'Terms',{cash:n(plan.cash)}))}</small></button>`).join('')}</div></details>
 <details class="market-code-entry"><summary>${esc(t('replayTitle'))}</summary>
 <form id="market-code-form"><input name="code" type="text" maxlength="14" autocapitalize="none" autocomplete="off" spellcheck="false" aria-label="${esc(t('replayLabel'))}" placeholder="z1-…" required>
 <button class="outline" type="submit">${esc(t('replayStart'))}</button></form>
 <p>${esc(t('replayHint'))}</p></details>
 ${corrupt?`<p class="notice">${esc(t('corrupt'))}</p>`:''}</div></section>`;
}
function stats(atDesk=false,previousCash){
 const activity=atDesk&&previousCash!==undefined&&Number(previousCash)!==state.cash;
 const cashDirection=activity?(state.cash>Number(previousCash)?'gain':'spend'):'';
 const licensed=state.ending==='success'||state.ending==='great';
 const label=t(licensed?'licensePaid':'license');
 const progress=licensed?E.CFG.license:Math.min(E.CFG.license,Math.max(0,state.cash));
 const due=E.operatingFee(state);
 const remaining=Math.max(0,due-state.cash);
 return `<section class="statusbar ${atDesk?'desk-ledger':''}">
 <div class="date-block"><span class="eyebrow">${esc(pref.lang==='zh'?'七日坊市':'SEVEN-DAY MARKET')}</span><strong>${esc(t('day',{n:state.day}))}<small> / 7</small></strong></div>
 <div class="stat ledger-cash"${cashDirection?` data-cash-cue="${cashDirection}"`:''}><span>${esc(t('cash'))}</span><strong class="gold">${n(state.cash)}<small> ◇</small></strong>
 ${state.phase==='trade'?`<small class="rent-due${remaining?' red':''}">${esc(t(remaining?'rentDueShort':'rentDue',{n:n(remaining||due)}))}</small>`:''}</div>
 <div class="stat"><span>${esc(t('checks'))}</span><strong>${state.checks}<small> / ${E.maxChecks(state)}</small></strong></div>
 <div class="goal"><span>${esc(label)}<b>${E.CFG.license} ◇</b></span>
 <div class="progress" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="${E.CFG.license}">
 <i style="width:${progress/E.CFG.license*100}%"></i></div></div></section>`;
}
function markImpression(key){
 const closed=key==='marksClosed';
 const ring=closed?'M26 5a21 21 0 1 0 0 42 21 21 0 1 0 0-42Z':'M38 9a21 21 0 0 0-29 29m9 7a21 21 0 0 0 26-11m2-8a21 21 0 0 0-4-12';
 const seal=closed?'M26 11l15 15-15 15-15-15Z':'M26 11l15 15-9 9m-9 3-12-12 11-11';
 return `<svg class="mark-impression" viewBox="0 0 52 52" aria-hidden="true"><path d="${ring}"/><path d="${seal}"/><path d="M26 20l6 6-6 6-6-6Z"/></svg>`;
}
function referenceFolio(mode){
 return `<details class="reference-folio" data-reference="${mode}">
 <summary>${esc(t('referenceOpen'))}</summary>
 <div class="reference-pair">${[['sample','referenceSample'],['lot','referenceObserved']].map(([type,label])=>`<figure>
 <canvas data-sample="${type}" width="112" height="112" aria-hidden="true"></canvas><figcaption>${esc(t(label))}</figcaption>
 </figure>`).join('')}</div>
 <p>${esc(t(mode==='marks'?'referenceMarks':'referenceMaterial'))}</p></details>`;
}
function qualityReading(item,closeup=false){
 const {authenticity,condition}=E.observedQuality(item);
 const treasure=item.verified?!item.fake&&item.hidden:E.evidence(item).some(clue=>clue.key==='dustHidden');
 return `<dl class="quality-reading">
 <div><dt>${esc(t('qualityAuthenticity'))}</dt><dd class="${authenticity==='fake'?'red':authenticity==='true'?'jade':''}">${esc(t(authenticity??'qualityUnknown'))}</dd></div>
 <div><dt>${esc(t('qualityCondition'))}</dt><dd>${esc(t(condition==='sound'?'qualitySound':condition==='worn'?'qualityWorn':'qualityUnknown'))}</dd></div>
 ${treasure?`<div class="quality-treasure${closeup?' treasure-finding':''}"><dt>${esc(t('hidden'))}</dt><dd>×1.6</dd></div>`:''}
 </dl>`;
}
function challengeBoard(reasons,item,clues){
 const labels={coating:'challengeCoating',seal:'challengeSeal',aura:'challengeAura'};
 const relevant=clues.filter(clue=>!['dustWorn','dustSound','dustHidden'].includes(clue.key));
 return `<div class="bench-bargain challenge-board" role="group" aria-label="${esc(t('challengeOpen'))}">
 <strong>${esc(t('challengeOpen'))}</strong><p>${esc(t('challengeChoose'))}</p>
 <details class="challenge-record"><summary>${esc(t('challengeRecord'))}</summary>
 <div>${relevant.map(clue=>`<p><b>${esc(t(clue.tool))}</b> ${esc(clueText(item,clue.key))}</p>`).join('')}</div></details>
 <div class="challenge-evidence">${reasons.map(reason=>btn(t(labels[reason]),'challenge-proof','',reason)).join('')}</div>
 ${btn(t('close'),'bench-close','quiet')}</div>`;
}
function exchangeBoard(options,asking){
 return `<div class="bench-bargain exchange-board" role="group" aria-label="${esc(t('tradeIn'))}">
 <div class="exchange-heading"><strong>${esc(t('tradeIn'))}</strong><span>${esc(t('asking'))} ${n(asking)} ◇</span></div><p>${esc(t('tradeInRule'))}</p>
 <div class="exchange-lots">${options.map(({item,credit,pay})=>{
  const name=tx(E.goods[item.id].name),balance=state.cash-pay;
  const price=t('tradeInPrice',{credit:n(credit),pay:n(pay)});
  const risk=balance<0?'purchaseShort':balance<E.operatingFee(state)?'rentAfterPurchase':'tradeInBalance';
  return `<article>${art(item)}<div><strong>${esc(name)}</strong><small>${esc(price)}</small>
  <small class="${risk!=='tradeInBalance'?'risk':''}">${esc(t(risk,{n:n(Math.abs(balance))}))}</small></div>
  ${btn(t('tradeInConfirm'),'trade','quiet',item.uid,balance<0,t('tradeInConfirm')+' · '+name+' · '+price)}</article>`;
 }).join('')}</div>
 ${btn(t('close'),'bench-close','quiet')}</div>`;
}
function holdButton(lot,classes='quiet'){
 return !state.practiceTrade&&state.counterDeals&&state.consignment!==lot.uid&&state.pawn?.uid!==lot.uid?
  btn(t(lot.held?'releaseStock':'holdStock'),'hold',classes,lot.uid):'';
}
function inventoryCard(i,guest){
 const name=tx(E.goods[i.id].name);
 const displayed=state.display.includes(i.uid);
 const matches=E.accepts(state,i);
 const restriction=matches?E.saleRestriction(state,i):'';
 const status=state.pawn?.uid===i.uid?'pawnedTag':i.held?'heldTag':!matches?'':
  restriction?i.verified?'stockRefused':'trayAudit':E.offer(state,i)>guest.budget?'trayOverBudget':'stockReady';
 return `<article class="inventory-card ${state.selected===i.uid?'selected':''}" draggable="true" data-uid="${esc(i.uid)}"${practiceStep()==='stock'&&matches?' data-practice-stock':''}>
 <button class="inventory-well" type="button" tabindex="-1" data-action="select" data-value="${esc(i.uid)}" data-turn="${revision}" aria-label="${esc(t('placeOnDesk')+' · '+name)}">${art(i)}</button>
 <div class="inventory-copy"><div class="inventory-label"><strong>${esc(name)}</strong>${status?`<small class="inventory-tag ${i.held?'held-ticket':''}" data-stock-status="${status}">${esc(t(status))}</small>`:''}</div><span>${esc(cat(i))} · ${esc(t('cost'))} ${n(E.lotCost(i))} ◇</span>
 ${i.verified?`<span class="${i.fake?'red':'jade'}">${esc(t(i.fake?'fake':'true'))} · ${esc(t(i.worn?'qualityWorn':'qualitySound'))} · ${esc(t('value'))} ${E.trueValue(i)}</span>`:`<span>${esc(t('unknown'))}</span>`}
 ${i.verified&&i.verdict?`<span class="inventory-verdict">${esc(t((i.verdict==='fake')===i.fake?'correct':'incorrect'))}</span>`:''}
 </div>
 <div class="card-actions">
 ${btn(t('placeOnDesk'),'select','tiny',i.uid,false,t('select')+' · '+name,'arrow')}${btn(t(displayed?'takeDisplayShort':'displayShort'),'display','tiny',i.uid,state.pawn?.uid===i.uid||!displayed&&state.display.length>=2,t(displayed?'takeDisplay':'putDisplay'),'display')}
 ${!i.verified?btn(t('appraise'),'verify','tiny',i.uid):''}${holdButton(i,'tiny')}</div></article>`;
}
function inventoryBody(){
 const all=state.inventory;
 if(!all.length)return `<p>${esc(t('empty'))}</p>`;
 const guest=E.visitor(state);
 const buyer=guest?.kind==='buyer'&&!guest.left;
 const groups={all,...(buyer?{wanted:all.filter(item=>E.accepts(state,item))}:{}),held:all.filter(item=>item.held)};
 const labels={all:'stockAll',wanted:'stockWanted',held:'stockHeld'};
 const filter=Object.hasOwn(groups,inventoryFilter)?inventoryFilter:'all';
 const selected=groups[filter];
 return `<div class="inventory-filters" role="group" aria-label="${esc(t('stockFilter'))}">
 ${Object.entries(groups).map(([key,lots])=>`<button type="button" data-action="stock-filter" data-value="${key}" data-turn="${revision}" aria-pressed="${filter===key}">
 ${esc(t(labels[key]))} <small>${n(lots.length)}</small></button>`).join('')}</div>
 <div id="inventory-lots">${selected.length?selected.map(item=>inventoryCard(item,guest)).join(''):
  `<p class="inventory-empty" role="status">${esc(t(filter==='held'?'stockNoHeld':'stockNoWanted'))}</p>`}</div>
 ${displayPanel()}`;
}
function displayPanel(){let shown=(state.display||[]).map(uid=>state.inventory.find(i=>i.uid===uid)).filter(Boolean);return `<section class="display-panel" data-drop="display"><div class="display-heading">${icon('display')}<h3>${esc(t('display'))}</h3><small>${shown.length}/2</small></div><div class="display-slots">${[0,1].map(x=>shown[x]?`<button class="display-slot occupied" data-action="display" data-value="${esc(shown[x].uid)}" data-turn="${revision}" aria-label="${esc(t('takeDisplay'))}">${art(shown[x])}<span>${esc(tx(E.goods[shown[x].id].name))}</span></button>`:`<div class="display-slot"><span class="slot-diamond">◇</span></div>`).join('')}</div><p>${esc(t('displayEmpty'))}</p></section>`;}
function marketRows(day){return E.categories.map((c,cat)=>{let m=E.market(day,cat,state.marketSeed);return `<div class="market-row"><span>${esc(tx(c))}</span><b class="${m>0?'jade':m<0?'red':'subtle'}">${esc(t(m>0?'up':m<0?'down':'neutral'))}</b></div>`;}).join('');}
function marketDays(){
 const today=`<div class="market-day"><h3>${esc(t('today'))}</h3>${marketRows(state.day)}</div>`;
 if(state.day>=E.CFG.days)return today;
 return today+`<div class="market-day"><h3>${esc(t('tomorrow'))}</h3>${marketRows(state.day+1)}</div>`;
}
const roomClock=()=>`--room-clock:${-(performance.now()/1000).toFixed(2)}s`;
function atmosphere(){
 return '<div class="shop-atmosphere" aria-hidden="true"><span></span><span></span><i></i><i></i><i></i></div>';
}
function openingStage(guest){
 const briefing=shopOpening==='briefing';
 return `<section class="counter-column daily-opening" data-opening="${shopOpening}">
 <div class="stage"><div class="counter-view" style="${roomClock()}">
 ${atmosphere()}
 ${briefing?'':`<div class="daily-walker" aria-hidden="true"><span style="--guest-row:${guest.person*20}%"></span></div>`}
 <div class="daily-shutters" aria-hidden="true"><i></i><i></i></div>
 ${briefing?`<div class="opening-briefing">
  <p class="opening-date">${esc(t('openingDay',{n:state.day}))} · ${esc(t('shopClosed'))}</p>
  <h1>${esc(t('openingLesson'))}</h1>
  <p class="opening-story">${esc(t('openingStory',{n:n(E.CFG.license)}))}</p>
  <p class="opening-mission">${esc(t('openingFirstGuest'))}</p>
  <div class="opening-actions">${btn(t('start'),'opening-unlock','primary')}${practiceOriginal?btn(t('tutorialReturn'),'tutorial-return','quiet'):''}</div>
  <details class="opening-kit"><summary>${esc(t('openingTools'))}</summary>
  <ul>${[['prop-marks',bt('lens'),'openingLens'],['prop-dust',bt('cloth'),'openingCloth'],['prop-stamp',t('openingSealName'),'openingSeal']].map(([symbol,name,hint])=>`<li>${icon(symbol)}<div><strong>${esc(name)}</strong><small>${esc(t(hint))}</small></div></li>`).join('')}</ul></details>
 </div>`:`<p class="opening-date opening-banner" role="status">${esc(t('openingDay',{n:state.day}))} · ${esc(t('openingArrives'))}</p>
 ${btn(t('openingSkip'),'opening-skip','quiet')}`}
 </div></div></section>`;
}
function stage(previous,openingHandoff){
 const guest=E.visitor(state);
 if(!guest)return '';
 if(shopOpening)return openingStage(guest);
 const person=E.people[guest.person];
 const receipt=state.receipt;
 const event=E.marketEvent(state);
 const visit=`${state.day}:${state.step}:${guest.person}`;
 const arrival=previous?.visit!==visit;
 const negotiation=guest.negotiation||'';
 const bidCount=guest.deal?.rounds||0;
 const response=!arrival&&(!!negotiation&&(previous?.negotiation!==negotiation||Number(previous?.bids)!==bidCount)||
  guest.questioned&&previous?.questioned!=='yes');
 const guideStep=practiceStep();
 const guide=guideStep&&counterMode==='idle'?practiceHint(guideStep):'';
 const guestCue=guest.left?(response?'leave':'hidden'):openingHandoff?'settled':arrival?'arrive':response?'respond':'';
 const seller=guest.kind==='seller';
 const item=E.currentItem(state);
 const returning=receipt?.kind==='sell'||receipt?.kind==='assessment';
 const handoff=returning&&!guest.left&&previous?.visit===visit&&!previous.receipt;
 const visible=guest.left||returning?null:item;
 const displayed=handoff?(receipt.item??item):visible;
 const lotCue=handoff?'handoff':visible?.uid!==previous?.lot?'slide':previous?.mode!=='idle'&&counterMode==='idle'?'return':'';
 const inspectable=visible&&!receipt;
 const matches=!seller&&E.accepts(state,item);
 const stock=!seller&&!receipt?E.counterStock(state):[];
 const amount=receipt?.amount??(seller?guest.item.ask:E.offer(state,item));
 const overBudget=matches&&amount>guest.budget;
 const restriction=E.saleRestriction(state,item);
 const saleProfit=matches&&inspectable&&!restriction&&!overBudget?amount-E.lotCost(item):null;
 const purse=E.budgetHint(guest);
 const counterDeals=!!state.counterDeals;
 const quoteTerms=counterDeals?E.quoteTerms(state):null;
 const full=seller&&state.inventory.length>=E.capacity(state);
 const short=seller?Math.max(0,amount-state.cash):0;
 const canTrade=inspectable&&(!guideStep||guideStep==='buy'||guideStep==='sell')&&(seller?!full&&!short:matches&&!overBudget&&!restriction);
 const noPriceRoom=!seller&&matches&&!overBudget&&!offers.some(([percent])=>{
  const bid=E.proposal(state,percent);
  return bid>amount&&bid<=guest.budget;
 });
 const canNegotiate=counterDeals?!!quoteTerms&&!full&&(!guideStep||guideStep==='haggle'||guideStep==='buy'):inspectable&&(seller?!full:matches&&!overBudget&&!noPriceRoom)&&!guest.haggled;
 const tradeLabel=item&&(seller||matches)?t(seller?'buyFor':'sellFor',{n:n(amount)}):t(seller?'buy':'sell');
 const attitude=E.bargainingRoom(state,guest,item);
 const trust=E.guestTrust(state,guest);
 const attitudeLine=guest.left?t('guestLeft'):counterDeals&&seller&&guest.stance?t(guest.stance):t(attitude>=14?'patienceHigh':attitude>=9?'patienceMid':'patienceLow');
 const replies={accepted:'counterAccepted',countered:'counterSpeech',declined:'counterDeclined',exposed:'counterExposed',budgetReply:'counterBudget',walked:'counterWalked',pledgeCaught:'pledgeCaught',discounted:'discountReply',challengeRejected:'challengeSellerReply'};
 const sameDeal=seller||!guest.deal||visible?.uid===guest.deal.uid;
 const counterReply=guest.deal?(guest.haggled?'counterReplyFinal':'counterReplyRound'):'counterSpeech';
 const reply=sameDeal?(['exposed','challengeRejected'].includes(guest.negotiation)?replies[guest.negotiation]:
  guest.citedProof?(seller?'proofSellerReply':'proofBuyerReply'):
  guest.quote?.pledged&&guest.quote.uid===visible?.uid?'pledgeBuyerReply':
  guest.negotiation==='countered'?counterReply:replies[guest.negotiation]):null;
 const sellerLine=seller&&guest.item.caseStory?t(guest.item.caseStory):
  seller&&counterDeals&&guest.stance?t(guest.stance+'Claim'):tx(person.line);
 const talk=guest.referred||guest.wary?E.marketTalk(state,state.day-1):null;
 const buyerLine=seller?'':talk?t(guest.referred?'referredGreeting':'waryGreeting',{name:tx(E.goods[talk.id].name),cat:cat(guest.pref)}):
  t(guest.all?'wantedAll':'wanted',{cat:cat(guest.pref)});
 const statement=reply?t(reply):guest.left?t('leftCounter'):seller?sellerLine:buyerLine;
 const questioned=!receipt&&guest.questioned&&!guest.left;
 const answer=questioned?(seller?t(item.source==='sourceCertified'?'sourceCertifiedAsked':item.source==='sourceSalvage'?'sourceSalvageAsked':guest.stance+'Asked'):t('askedBudget',{n:n(guest.budget)})):'';
 const probe=counterDeals&&!receipt&&!guest.left&&!guest.questioned;
 const seal=visible?sealSite(visible):null;
 const clues=visible?E.evidence(visible):[];
 const mark=clues.find(clue=>clue.tool==='inspect');
 const dusting=counterMode==='dust';
 const closeup=counterMode!=='idle'&&!Object.hasOwn(decisionActions,counterMode);
 const lifting=closeup&&(!previous||previous.mode==='idle'||Object.hasOwn(decisionActions,previous.mode));
 const focusTool={marks:['1','inspect'],dust:['2','dust'],material:['2','dust'],aura:['3','spirit']}[counterMode];
 const activeClue=clues.find(clue=>clue.tool===(counterMode==='marks'?'inspect':'spirit'));
 const readyToTrade=counterMode==='material'||['marks','aura'].includes(counterMode)&&!!activeClue;
 const freshMaterial=counterMode==='material'&&previous?.mode==='dust';
 const flare=freshMaterial?(visible?.hidden?'gold':clues.some(clue=>clue.key==='dustFake')?'coating':'reveal'):'';
 const showSurface=counterMode==='material'||counterMode==='look'&&visible?.clues.includes('dust');
 const commission=E.commissionView(state);
 const premium=receipt?0:E.commissionBonus(state,item);
 const eventPremium=receipt?0:E.marketPremium(state,item);
 const patronPremium=receipt?0:E.patronPremium(state,item);
 const patron=E.buyerProfile(guest);
 const patronRule=guest.audit?t('sealAuditCounterRule',{cat:cat(event.category),rate:n(event.rate)}):
  guest.convoy?t('buyerBulkCounterRule'):profileRule(patron);
 const assessment=guest.assessmentFee&&inspectable&&!guest.exposed?E.assessmentStatus(state):null;
 const mayVerify=matches&&!item.verified&&(guest.audit||guest.wary||guest.referred||patron?.rate||event?.id==='collectorFair'&&event.category===E.goods[item.id].cat);
 const quoteLocked=guest.quote?.uid===item?.uid;
 const estimate=seller&&inspectable&&clues.length?E.estimate(visible):null;
 const estimateRange=estimate?(estimate.min===estimate.max?n(estimate.min):n(estimate.min)+'–'+n(estimate.max)):'';
 const quoteTone=estimate?(amount>estimate.max?'red':amount<estimate.min?'jade':''):'';
 const quoteNote=quoteTone==='red'?'quoteAboveEstimate':quoteTone==='jade'?'quoteBelowEstimate':'quoteByEvidence';
 const quoteDifference=quoteTone==='red'?amount-estimate.max:quoteTone==='jade'?estimate.min-amount:0;
 const belowRent=!!(seller&&state.marketWeek&&canTrade&&state.cash-amount<E.operatingFee(state));
 const exchanges=seller&&inspectable?E.tradeInOptions(state):[];
 const dealNotice=restriction?t(restriction):
  !seller&&!receipt&&!guest.left&&!matches?t(stock.length?(stock.every(lot=>lot.held)?'heldTray':'counterOtherStock'):
   state.inventory.some(lot=>E.accepts(state,lot))?'counterRefusedStock':'counterNoStock'):
  inspectable&&(full||short)?t(exchanges.some(option=>option.pay<=state.cash)?'tradeInAffordable':full?'purchaseFull':'purchaseShort',{n:n(short)}):
  counterDeals&&overBudget&&purse&&probe?t('discountAsk'):
  counterDeals&&overBudget?t('budgetLow'):
  belowRent?t('rentAfterPurchase'):
  mayVerify&&quoteLocked?t('quoteLocked'):
  !seller&&!sameDeal&&guest.deal?t('counterPriceHeld'):
  quoteDifference&&quoteTone==='red'?t('quoteRiskHigh',{n:n(quoteDifference)}):'';
 const quality=seller&&inspectable&&clues.length?E.observedQuality(visible):null;
 const challenges=E.challengeReasons(state);
 const qualityHint=(counterDeals?challenges.length:1)&&E.canExpose(state)?'qualityCopyDeal':quality?.authenticity==='true'&&quality.condition==='worn'
  ?clues.some(clue=>clue.key==='dustRepaired')?'qualityRepairDeal':'qualityWornDeal':'';
 const held=visible?.clues.includes('dust');
 const tools=[['marks','inspect','lens'],['dust','dust','cloth'],['aura','spirit','needle']];
 const guestNotes=` ${receipt?'':`<p class="customer-attitude">${esc(attitudeLine)}${guest.attracted?' · '+esc(t('attracted')):''}${overBudget?' · '+esc(t('overBudget')):!seller&&item&&!matches&&!guest.left?' · '+esc(t('buyerUnavailable')):''}
 ${!guest.left&&trust?` <strong class="${trust>0?'jade':'red'}">${esc(t(trust>0?'patronTrust':'patronWary'))}</strong>`:''}</p>`}
 ${seller&&inspectable&&item.urgent?`<p class="lot-provenance">${esc(t('urgentLine'))}</p>`:''}
 ${seller&&inspectable&&item.source?`<p class="lot-provenance">${esc(t(item.source+'Line'))}</p>`:''}
 ${seller&&inspectable&&state.marketWeek&&held&&item.worn?`<p class="documented-wear">${esc(t('documentedWear'))}</p>`:''}
 ${commission&&!receipt&&!guest.left?`<p class="commission-line">${esc(t('commissionBid',{rate:commission.rate,items:t(commission.id),category:cat(guest.pref)}))}${premium?` <strong>${esc(t('commissionExtra',{n:n(premium)}))}</strong>`:''}</p>`:''}`;
 return `<section class="counter-column" data-guide-step="${guideStep}" data-mode="${counterMode}" data-visit="${visit}" data-lot="${esc(visible?.uid)}" data-negotiation="${negotiation}" data-bids="${bidCount}" data-questioned="${guest.questioned?'yes':'no'}" data-cash="${state.cash}" data-receipt="${receipt?.kind||''}">
 <div class="stage" data-drop="counter"${state.step===3?' data-late':''}${event?` data-market-event="${event.id}"`:''}>
 <div class="counter-view" style="${roomClock()}">
 <div class="stage-shade"></div>
 ${atmosphere()}
 ${event?`<div class="window-weather" aria-hidden="true">${Array.from({length:7},()=>'<i></i>').join('')}</div>`:''}
 ${openingHandoff?`<div class="daily-walker walker-handoff" aria-hidden="true"><span style="--guest-row:${guest.person*20}%"></span></div>`:''}
 ${guestCue==='hidden'?'':`<div class="portrait" data-cue="${guestCue}" role="img" ${guest.left?'aria-hidden="true"':`aria-label="${esc(tx(person.name))}"`} style="--person-x:${(guest.person%3)*50}%;--person-y:${Math.floor(guest.person/3)*100}%"></div>`}
 <div class="guest-overlay"${arrival||response?' data-guest-line':''}><div class="guest-head"><div><span class="eyebrow">${esc(t('guest',{n:state.step+1}))} · ${esc(t(guest.kind))}</span><h2>${esc(tx(person.name))}</h2></div></div>
 <div class="speech"><p>${esc(statement)}</p>
 ${answer?`<p class="guest-answer">${esc(answer)}</p>`:''}</div>
 ${guide?`<div class="scene-practice">${guide}</div>`:''}</div>
 ${displayed?`<div data-cue="${lotCue}" ${lifting?'data-lift':''} ${handoff?'aria-hidden="true"':''} class="artifact ${displayed.clues.includes('dust')?'revealed':''}" style="${spriteStyle(displayed.id)}">
 ${art(displayed,'large')}
 ${dusting?`<canvas id="dust-canvas" width="84" height="84" aria-hidden="true"></canvas><span class="bench-brush bench-prop prop-dust" aria-hidden="true" hidden></span>`:''}
 ${counterMode==='marks'?`<span class="seal-site" aria-hidden="true" style="left:${seal[0]/.72}%;top:${seal[1]/.72}%"></span><div class="bench-lens" aria-hidden="true" data-lens-held="${!!mark}"><div class="lens-glass"><canvas class="lens-crop" width="190" height="190"></canvas></div></div>`:''}
 ${counterMode==='aura'?'<div class="bench-aura" aria-hidden="true"></div>':''}
 ${flare?`<span class="dust-glint" data-kind="${flare}" aria-hidden="true"><i></i><i></i><i></i></span>`:''}
 ${showSurface?`<canvas class="material-surface" ${freshMaterial?'data-reveal':''} width="72" height="72" aria-hidden="true"></canvas>`:''}
 ${inspectable&&!closeup?btn(bt('look'),'look','artifact-probe'):''}
 </div>`:returning||guest.left?'':`<div class="stage-empty">${esc(t('noItem'))}</div>`}
 </div>
 ${guide?`<div class="narrow-practice">${guide}</div>`:''}
 ${closeup?`<div class="bench-focus">
  <div class="bench-focus-heading">
  ${focusTool?`<span class="bench-tool-label"><kbd>${focusTool[0]}</kbd>${esc(t(focusTool[1]))}</span>`:''}
  <strong>${esc(tx(E.goods[visible.id].name))}</strong></div>
  ${readyToTrade?`<div class="appraisal-summary" aria-live="polite">
  ${qualityReading(visible,true)}
  ${estimateRange?`<div class="appraisal-estimate"><span>${esc(t('estimate'))}</span><b>${esc(estimateRange)} ◇</b></div>`:''}</div>`:''}
  ${dusting?`<p>${esc(bt('dust'))}</p><div id="dust-message"><span>${esc(t('wipeProgress',{n:0}))}</span><progress max="100" value="0" aria-label="${esc(t('wipe'))}"></progress></div>`:''}
  ${activeClue&&['marks','aura'].includes(counterMode)?`<p>${esc(clueText(visible,activeClue.key))}</p>`:''}
  ${counterMode==='marks'&&guideStep==='dust'?`<p class="tutorial-evidence">${esc(t('tutorialAfterMarks'))}</p>`:''}
  ${counterMode==='marks'&&!mark?`<p class="lens-instruction">${esc(t('lensSearch'))}</p>`:''}
  ${counterMode==='look'?`<p>${esc(tx(E.goods[visible.id].desc))}</p>`:''}
  ${counterMode==='material'?clues.filter(clue=>clue.tool==='dust'&&clue.key!=='dustSound').map(clue=>`<p class="bench-finding" data-finding="${clue.key}">${esc(clueText(visible,clue.key))}</p>`).join(''):''}
  ${counterMode==='material'&&guideStep==='haggle'?`<p class="tutorial-evidence">${esc(t('tutorialAfterDust'))}</p>`:''}
  ${readyToTrade&&(dealNotice||quoteDifference&&quoteTone==='red')?`<p class="bench-price-risk">${esc(dealNotice||t('quoteRiskHigh',{n:n(quoteDifference)}))}</p>`:''}
  <div class="bench-focus-actions">${dusting?`<button class="outline" type="button" data-dust-finish>${esc(t('wipeButton'))}</button>`:''}
  ${counterMode==='marks'&&guideStep==='dust'?btn(t('tutorialTakeCloth'),'inspect','tutorial-tool-next','dust'):''}
  ${counterMode==='marks'?btn(t(mark?'lensReturn':'lensFocus'),'lens-focus','quiet lens-align')+btn(t('lensNear',{n:lensZoom}),'lens-zoom','quiet lens-switch'):''}
  ${btn(readyToTrade?t('toolSetDown',{key:focusTool[0]}):dusting?bt('done'):bt('down'),'bench-close','quiet')}</div>
  ${readyToTrade?`<div class="bench-fast-deal">
  ${canTrade?btn(t(seller?'dealBuy':'dealSell')+' '+n(amount)+' ◇','trade','bench-deal-price','',false,tradeLabel):''}
  ${canNegotiate?btn(t(seller&&quoteTerms?.proof?'bidWithWear':'bargain'),'haggle',guideStep==='haggle'?'quiet tutorial-tool-next':'quiet',seller&&quoteTerms?.proof?'proof':''):''}
 ${!guideStep&&counterDeals&&challenges.length?btn(t('challengeOpen'),'expose','quiet'):''}
  ${exchanges.length?btn(t('tradeIn'),'exchange','quiet'):''}
  ${restriction==='heldStock'?holdButton(item):''}
  ${mayVerify&&!quoteLocked?btn(t('appraise'),'verify','quiet',item.uid):''}
  ${btn(t('dealPass'),'next','quiet','',!!guideStep,t('decline'))}</div>`:''}
  ${(counterMode==='marks'&&mark||counterMode==='material')?referenceFolio(counterMode):''}
 </div>`:''}
 <div class="counter-workbench">
 <div class="workbench-lot">
 ${state.step===0&&(state.pawn?.due===state.day||state.history.at(-1)?.pawnForfeited)?
  `<p class="consignment-report" role="status">${esc(state.pawn?t('pawnDueToday',{n:n(state.pawn.repayment)}):t('pawnLostYesterday'))}</p>`:''}
 ${state.step===0&&state.lastConsignment?`<p class="consignment-report" role="status">${esc(t(state.lastConsignment.amount?'consignmentSold':'consignmentReturned',{name:tx(E.goods[state.lastConsignment.id].name),n:n(state.lastConsignment.amount)}))}</p>`:''}
 ${visible?`<div class="item-caption"><div><span class="category">${esc(cat(visible))} · ${pref.lang==='zh'?'原型':'Base'} ${E.CFG.bases[visible.base]} ◇</span><h2>${esc(tx(E.goods[visible.id].name))}</h2></div></div>`:''}
 ${!receipt&&(guestNotes.trim()||patronRule)?`<details class="visit-notes">
 <summary>${esc(t('guestNotes'))}</summary>${guestNotes}
 ${patronRule?`<p class="patron-rule">${esc(patronRule)}</p>`:''}
 </details>`:''}
 ${clues.length?`<details class="evidence-slip"><summary>${esc(bt('ledger'))} · ${clues.length}${estimateRange?` <strong>${esc(estimateRange)} ◇</strong>`:''}</summary>
 <div class="clues">${qualityReading(visible)}<div class="evidence-reading">${mark?markImpression(mark.key):''}<div>${clues.map(clue=>`<p><b>${esc(t(clue.tool))}</b>${esc(clueText(visible,clue.key))}</p>`).join('')}
 ${inspectable?`<div class="evidence-revisit">${tools.filter(([tool])=>visible.clues.includes(tool)).map(([tool,key,name])=>btn(bt(name),'revisit','quiet',tool,false,t(key)+' · '+bt(name))).join('')}</div>`:''}</div></div>
 ${estimate?`<div class="value-estimate"><small class="${quoteTone}">${esc(t(quoteNote,{n:n(amount)}))}</small></div>`:''}
 ${qualityHint?`<p class="quality-deal-hint">${esc(t(qualityHint))}</p>`:''}</div></details>`:''}
 </div>
 <div class="workbench-appraisal">
 ${stock.length?`<div class="counter-stock" aria-label="${esc(bt('tray'))}">${stock.map(lot=>`<div class="stock-slot ${lot.uid===item?.uid?'selected':''}" draggable="true" data-uid="${esc(lot.uid)}">${art(lot)}${stockTag(lot,guest)}</div>`).join('')}</div>`:''}
 ${inspectable?`<div class="tools">${tools.map(([tool,key,name],index)=>{
  const known=visible?.clues.includes(tool);
  const locked=tool==='aura'&&!state.upgrades.needle;
  const unavailable=!known&&state.checks<1&&!locked;
  const label=bt(name)+(known?' ✓':'');
  const shortcut=toolOrder[index];
  const active=tool==='dust'?['dust','material'].includes(counterMode):counterMode===tool;
  const appearance=known?' is-known':locked?' locked':'';
  return `<button type="button" class="tool${appearance}" data-action="inspect" data-value="${tool}" data-turn="${revision}"
   aria-keyshortcuts="${shortcut}" aria-label="${esc(locked?t('locked'):t(key))}" title="${esc(t(locked?'locked':known?key:'inspectionCost'))}" aria-pressed="${active}" draggable="${!locked&&!unavailable}" ${unavailable?'disabled':''}>
   ${icon('prop-'+tool)}<span>${esc(label)}</span><kbd aria-hidden="true">${shortcut}</kbd></button>`;
 }).join('')}</div>`:''}
 ${seller&&inspectable&&!closeup&&(clues.length||item.verdict)?`<div class="verdict"><span>${esc(t('predict'))}</span>${btn(t('judgeReal'),'judge',item.verdict==='real'?'chosen':'','real')}${btn(t('judgeFake'),'judge',item.verdict==='fake'?'chosen':'','fake')}</div>`:''}
 </div>
 ${receipt?receiptPanel(receipt):counterMode==='exchange'?exchangeBoard(exchanges,amount):counterMode==='challenge'?challengeBoard(challenges,visible,clues):counterMode==='bargain'?`<div class="bench-bargain${counterDeals?' quote-board':''}" aria-label="${esc(t('bargain'))}">${counterDeals?quoteBoard(quoteTerms,guest):bargainBody()}${btn(counterDeals?t(quoteTerms?.discount?'discountDismiss':'acceptGuest'):bt('quote'),'bench-close','quiet quote-dismiss')}</div>`:`<div class="bench-dealing" ${closeup?'inert':''}>
 ${visible&&(seller||matches)?priceSlip({seller,matches,amount,guest,canNegotiate,noPriceRoom,purse,response,discount:quoteTerms?.discount,sameDeal}):''}
 ${dealNotice?`<p class="trade-limit${restriction?' audit-note':quoteTone==='red'?' red':''}">${esc(dealNotice)}</p>`:''}
 ${saleProfit!==null||!dealNotice&&(eventPremium||patronPremium||matches&&item.verified)?`<p class="market-price-note${patronPremium<0?' price-negative':''}" role="status">
 ${saleProfit!==null?`<strong class="sale-preview ${saleProfit<0?'red':'jade'}">${esc(t('beforeSale',{n:signedAmount(saleProfit)}))}</strong>`:''}
 ${dealNotice?'':[matches&&item.verified?t(item.fake?'fake':item.hidden?'hidden':'true'):'',
  eventPremium?t('marketPremium',{n:n(eventPremium)}):'',patronPremium?patronAdjustment(patronPremium,E.bundleCustomer(guest)&&guest.itemsSold):''].filter(Boolean).map(esc).join(' · ')}
 </p>`:''}
 ${assessment?`<div class="assessment-slip">
 <p>${esc(t('assessmentOffer',{n:n(guest.assessmentFee)}))}</p>
 ${assessment.ok?btn(t('assessmentAction'),'assess','quiet','',false,'','guide'):`<small>${esc(t(assessment.key))}</small>`}
 </div>`:''}
 <div class="trade-actions">${visible&&(seller||matches)?btn(t(seller?'dealBuy':'dealSell'),'trade','deal-seal','',!canTrade,tradeLabel,'prop-stamp'):''}${btn(guest.left?t('dismiss')+' · B':t('dealPass'),'next','quiet next-bell','',!!guideStep,guest.left?'':t('decline'),'prop-call')}</div>
 <div class="deal-extras">${exchanges.length?btn(t('tradeIn'),'exchange','quiet'):''}${restriction==='heldStock'?holdButton(item):''}${probe?btn(t(seller?'askOrigin':'askBudget'),'ask-guest','quiet ask-guest'):''}${mayVerify&&!quoteLocked?btn(t('appraise'),'verify','quiet',item.uid):''}${!guideStep&&(counterDeals?challenges.length:E.canExpose(state))?btn(t(counterDeals?'challengeOpen':'expose'),'expose','quiet'):''}</div></div>`}
 </div>
 <div class="counter-cabinet">${stats(true,previous?.cash)}${counterDock(event)}</div>
 </div></section>`;
}

function stockTag(lot,guest){
 let key='';
 if(state.counterDeals){
  if(state.pawn?.uid===lot.uid)key='pawnedTag';
  else if(lot.held)key='heldTag';
  else if(E.saleRestriction(state,lot))key='trayAudit';
  else if(E.offer(state,lot)>guest.budget)key='trayOverBudget';
  else if(guest.quote?.uid===lot.uid)key='trayPriceHeld';
 }
 if(!key&&lot.uid===state.selected)key='trayOnDesk';
 const name=tx(E.goods[lot.id].name);
 const label=key?t(key):'';
 return (label?`<small class="stock-ticket" data-stock-note="${key}" aria-hidden="true">${esc(label)}</small>`:'')+
  btn(name,'select','stock-hit',lot.uid,false,label?name+' · '+label:'');
}
function priceSlip({seller,matches,amount,guest,canNegotiate,noPriceRoom,purse,response,discount,sameDeal}){
 const caption=canNegotiate?(discount?'discountTag':'bargain'):guest.haggled&&sameDeal?'haggled':noPriceRoom?'quoteNoRoom':'';
 const label=caption?esc(t(caption)):'';
 const tag=canNegotiate?'button':'div';
 const action=canNegotiate?` type="button" data-action="haggle" data-value="" data-turn="${revision}" aria-label="${label}" aria-keyshortcuts="Q"`:'';
 return `<${tag} class="price-tag-wrap${canNegotiate?' price-action':''}"${action}${response?' data-reply':''}>
 <span>${esc(t(seller?'asking':'offer'))}</span>
 <strong>${seller||matches?n(amount)+'<small> ◇</small>':'—'}</strong>
 ${seller?'':`<small>${purse?esc(t(purse)):esc(t('budget'))+' '+n(guest.budget)}</small>`}
 ${label?`<span class="quote-caption">${label}${canNegotiate?'<kbd aria-hidden="true">Q</kbd>':''}</span>`:''}</${tag}>`;
}

function receiptPanel(receipt){
 const shown=receipt.item??E.currentItem(state);
 const name=shown?tx(E.goods[shown.id].name):'';
 const next=receipt.practiceCompleted&&practiceOriginal?btn(t('tutorialReturn'),'tutorial-return','primary small'):
  btn(t('next')+' · B','next','primary small next-bell','',false,'','prop-call');
 if(receipt.kind==='assessment'){
  return `<div class="receipt assessment-receipt">
   <div class="stamp" aria-hidden="true">${esc(t('assessmentStamp'))}</div>
   <div class="receipt-heading"><span>${esc(name)}</span><strong>${esc(t(receipt.correct?'assessmentCorrect':'assessmentWrong',{n:n(receipt.amount)}))}</strong>
   <p>${esc(t('assessmentReturned'))}</p></div>
   <div class="receipt-actions"><div class="receipt-next-actions">${next}</div></div>
   </div>`;
 }
 const lot=state.inventory.find(item=>item.uid===receipt.uid);
 const buyer=E.visitor(state);
 const buying=receipt.kind==='buy';
 const displayed=lot&&state.display.includes(lot.uid);
 const canDisplay=buying&&lot&&state.day<E.CFG.days&&(displayed||state.display.length<2);
 const continueLabel=state.counterDeals&&!E.budgetHint(buyer)?t('continueCount',{n:n(buyer.budget)}):t('continueTrade');
 const correct=lot?.verified&&lot.verdict&&(lot.verdict==='fake')===lot.fake;
 return `<div class="receipt ${buying?'buy':'sell'}">
 <div class="stamp" aria-hidden="true">${esc(t(buying?'receivedStamp':'soldStamp'))}</div>
 <div class="receipt-heading"><span>${esc(name)}</span><strong>${esc(receipt.practiceCompleted?t('tutorialRecap'):t(buying?'paid':'earned',{n:n(receipt.amount)}))}</strong>
 ${buying?`<p>${esc(t('owned'))}</p>`:receipt.practiceCompleted?
  `<dl class="tutorial-recap" aria-label="${esc(t('tutorialRecap'))}">
  <div><dt>${esc(t('tutorialCost'))}</dt><dd>${esc(n(E.lotCost(shown)))} ◇</dd></div>
  <div><dt>${esc(t('tutorialSale'))}</dt><dd>${esc(n(receipt.amount))} ◇</dd></div>
  <div><dt>${esc(t('tutorialProfit'))}</dt><dd class="${receipt.profit>=0?'jade':'red'}">${esc(signedAmount(receipt.profit))} ◇</dd></div></dl>`:
  `<p>${esc(t('profit'))} <b class="${receipt.profit>=0?'jade':'red'}">${esc(signedAmount(receipt.profit))}</b> ◇</p>`}
 ${receipt.tradeIn?`<p class="jade">${esc(t('tradeInReceipt',{name:tx(E.goods[receipt.tradeIn.id].name),n:n(receipt.tradeIn.credit)}))}</p>`:''}
 ${displayed?`<p class="jade">${esc(t('receiptDisplayed'))}</p>`:''}
 ${lot?.held?`<p class="held-ticket">${esc(t('heldTag'))}</p>`:''}
 ${lot?.verified?`<p class="${lot.fake?'red':'jade'}">${esc(t(lot.fake?'fake':lot.hidden?'hidden':'true'))} · ${n(E.trueValue(lot))} ◇</p>`:''}
 ${lot?.verified&&lot.verdict?`<p class="${correct?'jade':'red'}">${esc(t(correct?'correct':'incorrect'))}</p>`:''}</div>
 ${receipt.pledged?`<p class="pledge-receipt">${esc(t('pledgeReceipt'))}</p>`:''}
 ${receipt.discount?`<p class="pledge-receipt">${esc(t('discountReceipt',{n:n(receipt.discount)}))}</p>`:''}
 ${receipt.commission||receipt.premium||receipt.patron?`<div class="receipt-premiums">
 ${receipt.commission?`<p class="commission-payout">${esc(t('commissionExtra',{n:n(receipt.commission)}))}</p>`:''}
 ${receipt.premium?`<p class="commission-payout">${esc(t('marketPremium',{n:n(receipt.premium)}))}</p>`:''}
 ${receipt.patron?`<p class="commission-payout">${esc(patronAdjustment(receipt.patron,receipt.bundle))}</p>`:''}</div>`:''}
 <div class="receipt-actions">
 ${buying&&lot?`<div class="receipt-stock-actions">
 ${lot&&!lot.verified?btn(t('appraise'),'verify','outline',lot.uid):''}
 ${canDisplay?btn(t(displayed?'receiptUnlist':'receiptDisplay'),'display','quiet',lot.uid,false,'','display'):''}
 ${holdButton(lot)}</div>`:''}
 <div class="receipt-next-actions">
 ${!buying&&E.nextTradeLot(state)?btn(continueLabel,'continue','outline'):''}
 ${next}</div></div></div>`;
}
function displayForecastSlip(plan){
 const key=plan.refused?'auditRefused':plan.offer===null?'displayVerify':
  plan.offer>plan.budget?plan.purse?'displayBudgetHint':'displayOverBudget':'displayOffer';
 const profit=key==='displayOffer'?plan.offer-E.lotCost(plan.item):null;
 return `<div class="night-plan" role="status">${icon('display')}<div>
 <strong>${esc(t('displayPlan',{category:cat(plan.category)}))}</strong>
 <p>${esc(t(key,{name:tx(E.goods[plan.item.id].name),n:n(plan.offer),budget:n(plan.budget)}))}</p>
 ${profit!==null?`<p class="${profit<0?'red':'jade'}">${esc(t('tomorrowSaleProfit',{n:signedAmount(profit)}))}</p>`:''}
 ${plan.item.held?`<p class="held-ticket">${esc(t('heldDisplay'))}</p>`:''}
 ${plan.extra? `<p class="commission-line">${esc(t('commissionExtra',{n:n(plan.extra)}))}</p>`:''}
 ${plan.premium?`<p class="commission-line">${esc(t('marketPremium',{n:n(plan.premium)}))}</p>`:''}
 ${plan.patron?`<p class="commission-line">${esc(patronAdjustment(plan.patron))}</p>`:''}</div></div>`;
}
function nightStock(item,plan,shortage){
 const forecast=E.market(state.day+1,E.goods[item.id].cat,state.marketSeed);
 const displayed=state.display.includes(item.uid);
 const finalNight=state.day===E.CFG.days;
 const sale=E.clearanceOffer(item);
 const profit=sale-E.lotCost(item);
 const fee=E.restorationFee(item,state);
 const pawned=state.pawn?.uid===item.uid;
 const loan=pawned?state.pawn:E.pawnOffer(state,item);
 const redeemShort=pawned&&loan.due===state.day?Math.max(0,loan.repayment-state.cash):0;
 const consigned=state.consignment===item.uid;
 const consignment=consigned||!state.consignment&&state.cash>=0?E.consignmentOffer(state,item):null;
 const consignmentVars=consignment?{n:n(consignment.amount),chance:n(consignment.chance)}:{};
 const repairReturn=fee?E.clearanceOffer({...item,worn:false})-fee-sale:0;
 const canClear=!consigned&&!item.held&&!pawned;
 return `<article class="clearance-item" data-night-lot="${esc(item.uid)}">
  <div class="night-lot-heading">
  ${art(item)}<div class="night-stock-copy"><strong>${esc(tx(E.goods[item.id].name))}</strong>
  <span>${esc(item.restoration?t('restoredLot',{n:n(E.lotCost(item))}):t('cost')+' '+n(item.cost)+' ◇')}${item.verified?' · '+esc(t(item.fake?'fake':item.hidden?'hidden':'true')):''}</span>
  ${item.held?`<span class="held-ticket">${esc(t('heldNight'))}</span>`:''}
  ${consigned?`<span class="jade">${esc(t('consignmentQueued',consignmentVars))}</span>`:''}
  ${pawned?`<span class="held-ticket">${esc(t('pawnedTag'))}</span>`:''}
  </div></div><div class="night-stock-actions">
  <div class="night-lot-offers">
  ${canClear?`<div class="night-option">${btn(t('clear',{n:sale}),'clear','outline',item.uid)}
  <small class="clearance-margin ${profit<0?'red':'jade'}">${esc(t('clearanceMargin',{net:signedAmount(profit)}))}</small>
  ${shortage&&sale>=shortage?`<small class="jade">${esc(t('cashRecovered'))}</small>`:''}</div>`:''}
  ${finalNight||consigned||pawned?'':`<div class="night-option">${btn(t(displayed?'displayKept':'displayNight'),'display','outline',item.uid,!displayed&&state.display.length>=2)}
  <small class="${forecast>0?'jade':forecast<0?'red':''}">${esc(t('nightForecast',{market:t(forecast>0?'up':forecast<0?'down':'neutral')}))}</small></div>`}
  ${consignment?`<div class="night-option">${btn(t(consigned?'consignmentCancel':'consignmentQuote',consignmentVars),'consign','outline',item.uid)}
  ${!consigned?`<small class="consignment-comparison">${esc(t('consignmentComparison',{n:n(consignment.amount-sale)}))}</small>`:''}</div>`:''}
  ${loan?`<div class="night-option pawn-option">
  ${pawned?(loan.due===state.day?btn(t('pawnRedeem',{n:n(loan.repayment)}),'redeem-pawn','outline',item.uid,state.cash<loan.repayment):''):
   btn(t('pawnPawn',{n:n(loan.amount)}),'pawn','outline',item.uid)}
  <small>${esc(t(redeemShort?'pawnShort':'pawnRemains',{day:loan.due??state.day+1,n:n(redeemShort||loan.repayment)}))}</small></div>`:''}
  </div>
  <div class="night-lot-tools">
  ${!item.verified?btn(t('appraise'),'verify','outline',item.uid):''}
  ${fee&&!consigned&&!pawned?btn(t('restoreLot',{n:n(fee)}),'restore-lot','outline',item.uid,state.cash<fee):''}
  ${holdButton(item,'outline')}
  ${fee&&!consigned&&!pawned?`<small class="night-repair-result ${repairReturn<0?'red':repairReturn>0?'jade':''}">${esc(t(
   repairReturn===0?'repairClearanceEven':repairReturn<0?'repairClearanceLess':'repairClearanceMore',{n:n(Math.abs(repairReturn))}))}</small>`:''}
  </div></div>
  ${plan?.item.uid===item.uid?displayForecastSlip(plan):''}</article>`;
}
function caseReview(){
 const cases=E.reviewCases(state);
 if(!cases.length)return '';
 return `<details class="case-review" data-night-key="review"><summary>${esc(t('caseReview'))} · ${cases.length}</summary><div>
 ${cases.map(entry=>{
  const priceKey=entry.value===null?'casePending':entry.cost===null?'caseValue':'caseCostValue';
  const quote=t(priceKey,{cost:n(entry.cost),value:n(entry.value)});
  return `<article>${art(entry)}<div><strong>${esc(tx(E.goods[entry.id].name))}</strong>
  <small>${esc(t(entry.decision))}${entry.fake===null?'':' · '+esc(t(entry.fake?'fake':'true'))}</small>
  <p>${esc(quote)}${entry.correct===null?'':` · <b class="${entry.correct?'jade':'red'}">${esc(t(entry.correct?'correct':'incorrect'))}</b>`}</p></div></article>`;
 }).join('')}</div></details>`;
}
function commissionBrief(order){
 if(!order)return '';
 const stock=state.phase==='night'?E.commissionStock(state):null;
 const ready=stock?.filter(row=>row.bonus!==null).length??0;
 return `<section class="commission-slip"><strong>${esc(t('commissionNotice'))}</strong>
 <p>${esc(t('commissionRequest',{rate:order.rate,items:t(order.id)}))}</p>
 ${stock?`<details class="commission-stock" data-night-key="commission-stock">
 <summary>${esc(t('commissionStockTitle',{ready:n(ready),pending:n(stock.length-ready)}))}</summary>
 ${stock.length?stock.map(({item,bonus})=>`<div class="commission-stock-row">
 <div><b>${esc(tx(E.goods[item.id].name))}</b><small>${esc(bonus===null?t('commissionStockPending'):t('commissionStockBonus',{n:n(bonus)}))}${item.held?' · '+esc(t('heldTag')):''}</small></div>
 ${btn(t('commissionFindLot'),'night-stock','quiet',item.uid,false,t('commissionFindLot')+' · '+tx(E.goods[item.id].name))}</div>`).join(''):
  `<p>${esc(t('commissionStockEmpty'))}</p>`}</details>`:''}</section>`;
}
function marketNotice(event,heading){
 if(!event)return '';
 return `<section class="market-notice notice-${event.id}">
 <small>${esc(t(heading))}</small><strong>${esc(t(event.id))}</strong>
 <p>${esc(t(event.id+(state.counterDeals?'CounterRule':'Rule'),{rate:n(event.rate),cat:cat(event.category)}))}</p>
 </section>`;
}
function buyerForecastNote(){
 const plan=E.buyerForecast(state);
 if(!plan)return '';
 const {profile}=plan;
 const event=E.marketEvent(state,state.day+1);
 const expectation=plan.audit?t('sealAuditCounterRule',{rate:n(event.rate),cat:cat(event.category)}):plan.convoy?t('buyerBulkCounterRule'):profileRule(profile);
 return `<div class="buyer-forecast">
 ${icon('market')}<div><strong>${esc(t('buyerForecast'))}</strong>
 <p>${esc(plan.purse?t(plan.all?'buyerHintFlexible':'buyerHintSpecific',{cat:cat(plan.category),purse:t(plan.purse)}):
 t(plan.all?'buyerForecastFlexible':'buyerForecastSpecific',{cat:cat(plan.category),n:n(plan.budget)}))}</p>
 ${expectation?`<p>${esc(expectation)}</p>`:''}
 ${plan.attracted?`<small>${esc(t('buyerForecastDisplay'))}</small>`:''}</div></div>`;
}
function sourcingNote(){
 if(!state.marketWeek||state.day===E.CFG.days)return '';
 const current=E.tradeSource(state);
 return `<details class="sourcing-note" data-night-key="sources">
 <summary>${esc(t('incomingSources'))} <small>${esc(t(current))}</small></summary>
 <p>${esc(t('incomingSourcesHint'))}</p>
 <div class="source-options">${E.sources.map(id=>{
  const selected=id===current;
  return `<button type="button" data-action="source" data-value="${id}" data-turn="${revision}" aria-pressed="${selected}">
   <strong>${esc(t(id))}</strong><small>${esc(t(id+'Copy'))}</small></button>`;
 }).join('')}</div></details>`;
}
function signedAmount(value){return value>0?'+'+n(value):value<0?'−'+n(-value):n(0);}
function nightView(){
 const finalNight=state.day===E.CFG.days;
 const rentShort=Math.max(0,-state.cash);
 const allHeld=state.inventory.length&&state.inventory.every(item=>item.held);
 const rentMessage=state.inventory.length?allHeld?'heldRent':'rentShort':'rentShortEmpty';
 const shortfall=finalNight?Math.max(0,E.CFG.license-state.cash):0;
 const plan=E.previewDisplay(state);
 const shortage=rentShort||shortfall;
 const recoverable=!!shortage&&state.inventory.reduce((sum,item)=>sum+(
  item.uid===state.consignment||item.uid===state.pawn?.uid?0:E.clearanceOffer(item)),0)>=shortage;
 const today=state.daily;
 const talk=E.marketTalk(state);
 const summary=[['income',today.income],['purchases',-today.purchases],['rent',-(today.rent??E.operatingFee(state))],
  ...(today.tradeIn?[['tradeInLedger',today.tradeIn]]:[]),
  ...(today.pawnAdvance?[['pawnAdvance',today.pawnAdvance]]:[]),
  ...[['upgradeCost',today.upgrades],['restorationCost',today.restorations],['refundLoss',today.refunds],['pawnRepayment',today.pawnRepayment]]
   .filter(([,value])=>value).map(([key,value])=>[key,-value])];
 const net=E.dayNet(today);
 return `<section class="night-view desk-night">
 <div class="night-head">
 <div><h1>${esc(t('night'))}</h1>
 <p class="night-intro">${esc(t('nightCopy'))}</p></div>
 ${stats(true)}
 </div>
 <div class="night-grid">
 <section class="ledger-panel"><h2>${esc(t('ledger'))}</h2>
 <div class="ledger-net" data-flow="${Math.sign(net)}"><span>${esc(t('dailyNet'))}</span><strong>${esc(signedAmount(net))} <small>◇</small></strong></div>
 ${summary.map(([key,val])=>`<div class="ledger-line"><span>${esc(t(key))}</span><strong>${esc(signedAmount(val))} <small>◇</small></strong></div>`).join('')}
 <div class="ledger-best"><span>${esc(t('best'))}</span><strong>${n(today.best)} <small>◇</small></strong></div>
 ${state.pawn?.due===state.day?`<div class="pawn-risk"><p>${esc(t('pawnRisk',{n:n(state.pawn.repayment)}))}</p>
 ${btn(t('pawnFind'),'night-stock','quiet',state.pawn.uid)}</div>`:''}
  <div class="night-footer">${shortage||finalNight?`<p>${esc(rentShort?t(rentMessage,{n:rentShort}):shortfall?t(allHeld?'heldLicense':state.inventory.length?'finalShort':'finalShortEmpty',{n:shortfall}):t('finalNight'))}</p>`:''}
  <div class="night-footer-actions">${recoverable?btn(t('cashFromStock'),'night-stock','primary'):''}
  ${btn(t(shortage?'finishShort':state.pawn?.due===state.day?'pawnForfeitClose':finalNight?'finish':'sleep'),'sleep',recoverable?'quiet':'primary')}</div></div>
 </section>
 <div class="night-stock-stack"><section class="clearance-panel"><h2 id="night-stock-heading">${esc(t('stock'))}</h2><p>${esc(t('clearanceCopy'))}</p>
 ${!finalNight&&state.counterDeals&&state.inventory.length?(rentShort?`<p class="consignment-rent red">${esc(t('consignmentRentBlocked'))}</p>`:`<details class="consignment-help" data-night-key="consign"><summary>${esc(t('consignmentTitle'))}</summary><p>${esc(t('consignmentHint'))}</p></details>`):''}
 ${state.counterDeals&&E.marketEvent(state)?.id==='repairMeet'?`<p class="commission-line restoration-fair">${esc(t('restorationFair'))}</p>`:''}
 ${state.inventory.map(item=>nightStock(item,plan,shortage)).join('')||`<div class="empty">${esc(t('empty'))}</div>`}</section>${caseReview()}</div>
 <div class="night-prep">
 ${!finalNight?`<section class="night-papers" aria-label="${esc(t('tomorrow'))}">
 ${marketNotice(E.marketEvent(state,state.day+1),'marketPreview')}
 ${talk?`<p class="night-word">${esc(t(talk.favorable?'futureReferred':'futureWary'))}</p>`:''}
 ${buyerForecastNote()}
 ${commissionBrief(E.commissionForecast(state))}
 ${sourcingNote()}
 </section>`:''}
 ${finalNight?'':`<details class="night-upgrades" data-night-key="upgrades"><summary>${esc(t('upgrade'))}</summary><div class="upgrades">${[['needle','dust'],['lamp','aura'],['shelf','inventory']].map(([key,symbol])=>`<article><span class="upgrade-glyph">${icon(symbol)}</span><div><h3>${esc(t(key))}</h3><p>${esc(t(key+'Desc'))}</p></div>${btn(state.upgrades[key]?t('acquired'):E.CFG.upgrades[key]+' ◇','upgrade','outline',key,state.upgrades[key]||state.cash<E.CFG.upgrades[key])}</article>`).join('')}</div></details>`}</div>
 </div>
 <div class="night-tools" aria-label="${esc(t('counter'))}">
 ${btn(t('guide'),'guide','quiet','',false,'','guide')}
 ${btn(pref.lang==='zh'?'EN':'中文','lang','quiet lang')}
 ${btn('','settings','quiet','',false,t('settings'),'settings')}
 ${btn('','home','quiet','',false,t('title'),'home')}
 </div>
</section>`;
}
function operationLedger(){
 const entries=state.history.filter(record=>record&&Number.isFinite(record.day)&&Number.isFinite(E.dayNet(record)));
 if(!entries.length)return '';
 const max=Math.max(1,...entries.map(record=>Math.abs(E.dayNet(record))));
 return `<section class="run-ledger"><h2>${esc(t('runLedger'))}</h2><ol>
 ${entries.map(record=>{
  const net=E.dayNet(record);
  return `<li class="${net>=0?'gain':'loss'}"><span>${esc(t('day',{n:record.day}))}</span>
  <i aria-hidden="true" style="--magnitude:${Math.round(Math.abs(net)/max*100)}%"></i>
  <strong>${net>0?'+':''}${n(net)} ◇</strong></li>`;
 }).join('')}</ol></section>`;
}
function endView(){
 const win=['great','success'].includes(state.ending);
 const totals=state.totals;
 const accuracy=totals.judged?Math.round(totals.correct/totals.judged*100)+'%':'—';
 const cash=state.cash;
 const stock=state.inventory.reduce((total,item)=>total+E.clearanceOffer(item),0);
 const opening=state.opening??'standard';
 const stats=[['cash',n(cash)+' ◇'],['net',n(cash+stock-E.openings[opening].cash)+' ◇'],['accuracy',accuracy],['biggest',n(totals.best)+' ◇']];
 const interest=state.history.reduce((sum,day)=>sum+(day?.pawnFee||0),0);
 const losses=state.history.reduce((sum,day)=>sum+(day?.pawnForfeited||0),0);
 if(interest)stats.push(['pawnFee',n(interest)+' ◇']);
 if(losses)stats.push(['pawnForfeited',n(losses)]);
 if(totals.appraisalIncome)stats.push(['appraisalIncome',n(totals.appraisalIncome)+' ◇']);
 if(totals.incentives)stats.push(['incentiveIncome',n(totals.incentives)+' ◇']);
 const treasure=state.history.reduce((best,entry)=>E.goods[entry?.treasureId]&&entry.treasureProfit>(best?.treasureProfit??0)?entry:best,null);
 const rumor=state.history.find(entry=>entry?.day<state.day&&E.marketTalk(state,entry.day));
 const talk=rumor&&E.marketTalk(state,rumor.day);
 const moment=treasure?t('momentTreasure',{day:treasure.day,name:tx(E.goods[treasure.treasureId].name),n:n(treasure.treasureProfit)}):
  talk?t(talk.favorable?'momentReferred':'momentWary',{day:rumor.day,name:tx(E.goods[talk.id].name)}):'';
 const code=E.replayCode(state);
 return `<section class="ending week-folio" data-licensed="${win}">
 <div class="folio-letter">
 <div class="ending-seal" aria-hidden="true">${win?'准营':'歇业'}</div>
 <p class="folio-status">${esc(t(win?'licenseAward':'closeWeek'))}</p>
 <h1>${esc(t(win?state.ending:'failure'))}</h1>
 <p class="ending-opening">${esc(t('openingRecord',{name:t(openingTitles[opening])}))}</p>
 <p>${esc(t(win?'successCopy':state.ending==='rent'?'failRent':'failLicense'))}</p>
 <div class="ending-stats">${stats.map(([key,value])=>`<div><span>${esc(t(key))}</span><strong>${esc(value)}</strong></div>`).join('')}</div>
 ${moment?`<div class="week-moment"><strong>${esc(t('weekMoment'))}</strong><p>${esc(moment)}</p></div>`:''}
 </div>
 ${operationLedger()}
 ${code?`<div class="market-code-result"><label for="market-code-result">${esc(t('replayLabel'))}</label>
 <input id="market-code-result" value="${esc(code)}" readonly>${btn(t('copyReplay'),'copy-market','quiet')}
 <small id="market-code-status" role="status"></small></div>`:''}
 <div class="folio-actions">${btn(t('restart'),'new','primary')}${code?btn(t('replaySame'),'replay-run','quiet'):''}${btn(t('guide'),'guide','quiet','',false,'','prop-book')}${btn('','home','quiet','',false,t('title'),'home')}</div>
 </section>`;
}
function counterDock(event){
 const market=event?.id||(E.commissionForecast(state)?'marketOrders':'market');
 return `<nav class="mobile-nav counter-dock" aria-label="${esc(t('counter'))}">
 ${btn(`${t('inventory')} ${state.inventory.length}/${E.capacity(state)}`,'inventory','quiet desk-object','',false,'','prop-chest')}
 ${btn(t(market),'market',event?'quiet current-market desk-object':'quiet desk-object','',false,event?t('marketNotice')+' · '+t(market):'','prop-notice')}
 ${btn(t('display'),'display','quiet','',false,'','display')}
 ${btn(t('guide'),'guide','quiet desk-object','',false,'','prop-book')}
 <div class="desk-utilities">
 ${btn(pref.lang==='zh'?'EN':'中文','lang','quiet lang')}
 ${btn('','settings','quiet','',false,t('settings'),'settings')}
 ${btn('','home','quiet','',false,t('title'),'home')}
 </div></nav>`;
}
function findAction(container,{action,value=''}){
 return container.querySelector(`[data-action="${CSS.escape(action)}"][data-value="${CSS.escape(value)}"]:not(:disabled)`);
}
function render(openingHandoff=false){
 const app=$('#app');
 const previous=app.querySelector('.counter-column')?.dataset;
 const evidenceOpen=app.querySelector('.evidence-slip')?.open;
 const referenceOpen=app.querySelector('.reference-folio')?.open;
 const visitNotesOpen=app.querySelector('.visit-notes')?.open;
 const quoteRulesOpen=app.querySelector('.quote-rules')?.open;
 const nightOpen=new Set([...app.querySelectorAll('details[open][data-night-key]')].map(detail=>detail.dataset.nightKey));
 const price=$('#quote-price');
 const draft=price?{amount:price.value,proof:$('#quote-proof')?.checked,pledge:$('#quote-pledge')?.checked}:null;
 const focused=document.activeElement;
 const action=focused?.closest('[data-action]');
 const restoreAction=action&&app.contains(action)?action.dataset:null;
 const restoreDrawerAction=action&&$('#drawer').contains(action)?action.dataset:null;
 const restorePreference=focused?.dataset?.pref;
 revision++;
 document.documentElement.lang=pref.lang==='zh'?'zh-CN':'en';
 document.body.classList.toggle('reduce-motion',pref.motion);
 document.title=pref.lang==='zh'?'照尘阁 · 柜上交锋':'Dust & Jade · The Counter Game';
 const atCounter=screen==='game'&&state.phase==='trade';
 const atNight=screen==='game'&&state.phase==='night';
 const atEnd=screen==='game'&&state.phase==='end';
 app.classList.toggle('at-counter',atCounter);
 app.classList.toggle('at-night',atNight);
 app.classList.toggle('at-end',atEnd);
 app.classList.toggle('at-title',screen==='welcome');
 app.innerHTML=(atCounter||atNight||atEnd?'':header())+(screen==='welcome'?welcome():`<main class="game-main">${atCounter?stage(previous,openingHandoff):atNight?nightView():endView()}${storageError?`<p class="notice">${esc(t('saveError'))}</p>`:''}</main>`);
 if(atNight)for(const detail of app.querySelectorAll('details[data-night-key]'))detail.open=nightOpen.has(detail.dataset.nightKey);
 const counter=app.querySelector('.counter-column')?.dataset;
 const sameVisit=counter&&previous?.visit===counter.visit;
 if(evidenceOpen&&sameVisit&&previous.lot===counter.lot&&$('.evidence-slip'))$('.evidence-slip').open=true;
 if(visitNotesOpen&&sameVisit&&$('.visit-notes'))$('.visit-notes').open=true;
 if(counterMode==='dust')mountDust(E.currentItem(state));
 redrawLens=counterMode==='marks'?mountLens():null;
 if(counterMode==='bargain'&&state.counterDeals){
  const sameRound=sameVisit&&previous.lot===counter.lot&&previous.bids===counter.bids&&previous.negotiation===counter.negotiation;
  mountQuoteBoard(sameRound?draft:null);
  if(quoteRulesOpen&&sameVisit&&previous.lot===counter.lot&&$('.quote-rules'))$('.quote-rules').open=true;
 }
 const surface=$('.material-surface');
 if(surface)paintMaterial(surface,E.currentItem(state));
 const reference=$('.reference-folio');
 if(reference){
  if(referenceOpen&&sameVisit&&previous.lot===counter.lot&&previous.mode===counter.mode)reference.open=true;
  mountReference(reference,E.currentItem(state),surface);
 }
 if(activeDialog)renderDialog();
 if(restorePreference&&activeDialog==='settings'){
  $('#drawer').querySelector(`[data-pref="${CSS.escape(restorePreference)}"]`)?.focus({preventScroll:true});
 }else if(restoreDrawerAction&&$('#drawer').open){
  const drawer=$('#drawer');
  (findAction(drawer,restoreDrawerAction)??findAction(drawer,{action:'select',value:restoreDrawerAction.value})??
   drawer.querySelector('.inventory-filters [aria-pressed="true"]'))?.focus({preventScroll:true});
 }else if(restoreAction&&!$('#drawer').open){
  findAction(app,restoreAction)?.focus({preventScroll:true});
 }
 save();
}
function bargainBody(){
 const guest=E.visitor(state),lot=E.currentItem(state);
 const buying=guest.kind==='seller';
 const initial=buying?lot.ask:E.offer(state,lot);
 const options=offers.map(([percent,key])=>{
  const price=E.proposal(state,percent);
  const difference=buying?initial-price:price-E.lotCost(lot);
  const unchanged=price===initial;
  const unavailable=unchanged||!buying&&price>guest.budget;
  const value=!buying&&difference>=0?'+'+n(difference):n(difference);
  return `<div class="bargain-option">
   ${btn(t(key)+' · '+n(price)+' ◇','offer-price','outline',percent,unavailable)}
   <small class="${unavailable||difference<0?'red':difference>0?'jade':''}">${esc(t(unchanged?'quoteUnchanged':unavailable?'overBudget':buying?'quoteSavings':'quoteProfit',{n:value}))}</small>
  </div>`;
 }).join('');
 return `<p>${esc(t('bargainHelp'))}${buying?'':' '+esc(t('currentLot'))}</p>
  <p class="quote-initial">${esc(t('quotedPrice',{n:n(initial)}))}</p><div class="bargain-options">${options}</div>`;
}
function quoteBoard(terms,guest){
 if(!terms)return `<p>${esc(t('quoteNoRoom'))}</p>`;
 const {current,reference,min,max,buying,proof,pledge,rounds,discount}=terms;
 const defaultPrice=discount?max:clamp(current+(buying?-1:1)*Math.max(1,Math.round(reference*.06)),min,max);
 const profile=guest.stance?t(guest.stance):guest.convoy?t('buyerBulk'):t(guest.profile||'buyerRegular');
 const presets=[['draftCareful',.06],['draftFirm',.13],['draftBold',.23]];
 const response={countered:'counterReplyRound',declined:'counterDeclined',budgetReply:'counterBudget'}[guest.negotiation];
 const note=discount?'discountExplain':response;
 return `<div class="quote-board-head"><strong>${esc(t(discount?'discountTag':'bargain'))}</strong><span>${esc(discount?t('budget')+' '+n(guest.budget):t('abilityRound',{n:rounds}))}</span></div>
  ${practiceStep()==='haggle'?`<p class="tutorial-quote">${esc(t('tutorialQuote'))}</p>`:''}
  ${note?`<p class="quote-note" id="quote-note" role="status">${esc(t(note))}</p>`:''}
  <div class="quote-board-sides">
   <div class="guest-quote-card"><span>${esc(t(discount?'discountReference':'currentGuestPrice'))}</span><b>${n(current)} ◇</b><small class="quote-stance">${esc(profile)}</small></div>
   <div class="player-quote-card"><label for="quote-price">${esc(t('myDraftPrice'))}</label><output for="quote-price">${n(defaultPrice)} ◇</output></div>
  </div>
  <input class="quote-beam" id="quote-price" type="range" aria-describedby="${note?'quote-note ':''}quote-economics quote-reaction" min="${min}" max="${max}" value="${defaultPrice}" step="1">
  ${!discount?`<div class="quote-presets">${presets.map(([key,share])=>btn(t(key),'draft-bid','quiet',clamp(current+(buying?-1:1)*Math.max(1,Math.round(reference*share)),min,max))).join('')}</div>`:''}
  <small class="quote-economics" id="quote-economics"></small>
  <small class="quote-reaction" id="quote-reaction" hidden></small>
  ${pledge?`<label class="quote-proof quote-pledge"><input type="checkbox" id="quote-pledge"><span>${esc(t('pledge'))}<small>${esc(t('pledgeRisk'))}</small><small id="pledge-exposure" hidden></small></span></label>`:''}
  ${proof?`<label class="quote-proof"><input type="checkbox" id="quote-proof"><span>${esc(t('proofMark'))}<small>${esc(t(buying?'proofWear':'proofSale'))}</small></span></label>`:''}
  ${!discount?`<details class="quote-rules"><summary>${esc(t('quoteRules'))}</summary><p>${esc(t('counterStyleHelp'))}</p></details>`:''}
  ${btn(t('submitPrice'),'submit-bid','push-tag')}`;
}
function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
function updateDraft(){
 const board=$('.quote-board'), slider=board?.querySelector('.quote-beam');
 if(!slider)return;
 const terms=E.quoteTerms(state,$('#quote-pledge')?.checked);
 if(!terms)return;
 slider.max=terms.max;
 const value=Number(slider.value);
 board.querySelector('output').value=n(value)+' ◇';
 const change=terms.buying?state.cash-value:value-E.lotCost(E.currentItem(state));
 const economics=board.querySelector('.quote-economics');
 economics.textContent=t(terms.buying?'quoteBalance':'quoteMargin',{n:n(change)});
 economics.dataset.loss=String(change<0);
 const exposure=$('#pledge-exposure');
 if(exposure){
  exposure.hidden=!$('#quote-pledge').checked;
  const refund=E.guaranteeRefund(value);
  exposure.textContent=exposure.hidden?'':t('pledgeExposure',{refund:n(refund),profit:signedAmount(change-refund)});
 }
 const risky=!terms.discount&&Math.abs(value-terms.reference)/terms.reference>.20;
 const rentShort=terms.buying&&state.marketWeek?Math.max(0,E.operatingFee(state)-change):0;
 const cannotAfford=terms.buying&&change<0;
 const reaction=board.querySelector('.quote-reaction');
 const key=cannotAfford?'draftCashShort':rentShort?'draftRentShort':risky?'draftAtRisk':'';
 reaction.hidden=!key;
 reaction.textContent=key?t(key,{n:n(cannotAfford?-change:rentShort)}):'';
 board.querySelector('[data-action="submit-bid"]').disabled=cannotAfford;
 board.dataset.risk=risky||change<0||rentShort?'high':'normal';
}
function mountQuoteBoard(draft){
 const slider=$('.quote-beam');
 if(!slider)return;
 const proof=$('#quote-proof'),pledge=$('#quote-pledge');
 if(draft){
  if(proof)proof.checked=!!draft.proof;
  if(pledge)pledge.checked=!!draft.pledge;
  const terms=E.quoteTerms(state,pledge?.checked);
  if(terms){
   slider.max=terms.max;
   slider.value=draft.amount;
  }
 }
 slider.addEventListener('input',updateDraft);
 pledge?.addEventListener('change',updateDraft);
 const card=$('.player-quote-card');
 let drag=null;
 const end=()=>{
  drag=null;
  card.style.removeProperty('translate');
  delete card.dataset.dragging;
 };
 card.title=t('dragQuote');
 card.addEventListener('pointerdown',event=>{
  if(event.button!==0)return;
  drag={id:event.pointerId,x:event.clientX};
  card.dataset.dragging='';
  card.setPointerCapture(drag.id);
 });
 card.addEventListener('pointermove',event=>{
  if(drag?.id===event.pointerId)card.style.translate=clamp(event.clientX-drag.x,-62,0)+'px 0px';
 });
 card.addEventListener('pointerup',event=>{
  const submit=drag?.id===event.pointerId&&drag.x-event.clientX>=34;
  end();
  if(submit&&!$('[data-action="submit-bid"]')?.disabled)dispatch('submit-bid');
 });
 card.addEventListener('pointercancel',end);
 card.addEventListener('lostpointercapture',end);
 updateDraft();
}
function guideBody(){
 const headings=['guideValuation','guideEvidence','guideBuyers','guidePrices','guideStock'];
 const selected=E.goods[catalogId];
 const tabs=E.categories.map((category,id)=>`<button type="button" class="${id===catalogCategory?'catalog-active':'quiet'}"
 data-action="catalog-tab" data-value="${id}" data-turn="${revision}"
 aria-pressed="${id===catalogCategory}">${esc(tx(category))}</button>`);
 const wares=E.goods.filter(g=>g.cat===catalogCategory);
 return `<section class="catalog">
 <nav aria-label="${esc(t('guide'))}">${tabs.join('')}</nav>
 <div class="catalog-feature">${art(selected)}<div><h3>${esc(tx(selected.name))}</h3>
 <p>${esc(tx(selected.desc))}</p></div></div>
 <div class="guide-items">${wares.map(g=>`<button class="${g.id===catalogId?'chosen':''}" type="button" data-action="catalog-item" data-value="${g.id}" data-turn="${revision}" aria-pressed="${g.id===catalogId}">${art(g)}<span>${esc(tx(g.name))}</span></button>`).join('')}</div>
 </section>
 <div class="guide-text">
 ${t('guideText').split('\n').map((line,index)=>`<details><summary>${esc(t(headings[index]))}</summary><p>${esc((!state||state.counterDeals)&&index===3?t('guideCounterDeals'):line)}</p>${index===3?`<p>${esc(t('patronRules'))}</p>${!state||state.counterDeals?`<p>${esc(t('guideWord'))}</p>`:''}`:''}${index===4&&(!state||state.counterDeals)?`<p>${esc(t('guideHold'))}</p>`:''}</details>`).join('')}
 </div>`;
}
function renderDialog(){let title=t(activeDialog),body='';if(activeDialog==='guide')body=guideBody();
 if(activeDialog==='tutorial')body=`<ol class="tutorial-steps">${firstTradeSteps.map(step=>`<li><strong>${esc(t(practiceTitles[step]))}</strong><p>${esc(t(practiceLabels[step]))}</p></li>`).join('')}</ol>
 ${state?`<p class="tutorial-save-note">${esc(t('tutorialSaveNote'))}</p>`:''}
 ${btn(t('tutorialStart'),'tutorial-start','primary tutorial-start')}`;
 if(activeDialog==='inventory')body=inventoryBody();
 if(activeDialog==='display')body=`<p>${esc(t('displayCopy'))}</p>${state.inventory.map(i=>`<div class="display-choice">${art(i)}<strong>${esc(tx(E.goods[i.id].name))}</strong>${btn(t((state.display||[]).includes(i.uid)?'takeDisplay':'putDisplay'),'display','outline',i.uid)}</div>`).join('')}`;
 if(activeDialog==='market')body=`${marketNotice(E.marketEvent(state),'marketNotice')}${marketNotice(E.marketEvent(state,state.day+1),'marketPreview')}${buyerForecastNote()}${commissionBrief(E.commissionForecast(state))}<div class="market-dialog">${marketDays()}</div><p class="market-reputation">${esc(t('rep'))} <strong>${state.reputation}</strong> · ${esc(t('repHelp'))}</p>`;
 if(activeDialog==='settings')body=`<div class="settings-list">${['mute','motion','skip'].map(k=>`<label><span>${esc(t(k))}</span><input type="checkbox" data-pref="${k}" ${pref[k]?'checked':''}></label>`).join('')}</div><p class="subtle">${esc(t('autosave'))}</p>`;
 const drawer=$('#drawer');
 drawer.innerHTML=`<div class="dialog-heading"><h2 id="dialog-title">${icon(activeDialog==='tutorial'?'guide':activeDialog)}${esc(title)}</h2>${btn('','close','icon','',false,t('close'),'close')}</div><div class="dialog-body">${body}</div>`;}
function showDrawer(){
 const drawer=$('#drawer');
 if(drawer.open)return;
 const opener=document.activeElement?.closest('#app [data-action]');
 dialogOpener=opener?.dataset??null;
 drawer.showModal();
}
function openDialog(key){
 activeDialog=key;
 if(key==='inventory')inventoryFilter='all';
 renderDialog();showDrawer();
}
function closeDialog(){activeDialog=null;$('#drawer').close();}
// Material inspection sites sit just inside the edge of the original atlas sprite.
const surfaceSites=[
 [18,49,'Jade',1],[22,49,'Bronze',1],[39,42,'Bronze',1],[55,44,'Bronze',-1],
 [22,44,'Elixir',1],[49,42,'Jade',-1],[48,29,'Elixir',-1],[52,47,'Ceramic',-1],
 [56,43,'Scroll',-1],[15,46,'Scroll',1],[54,44,'Silk',-1],[55,44,'Scroll',-1],
 [21,45,'Jade',1],[44,48,'Bronze',-1],[46,44,'Lacquer',-1],[52,26,'Horn',-1],
 [53,46,'Ceramic',-1],[39,39,'Elixir',-1],[45,51,'Bronze',-1],[51,48,'Silk',-1],
 [21,48,'Wood',1],[55,45,'Silk',-1],[53,51,'Wood',-1],[54,43,'Lacquer',-1]
];
// Shadow, exposed material, edge light and surface glaze, sampled to suit the atlas.
const surfaceTones={
 Jade:['#293d37','#758b6d','#c9d6a3','#567767'],
 Bronze:['#372d28','#936c43','#d6af68','#645f3c'],
 Elixir:['#593829','#b97b44','#e7be79','#a15238'],
 Ceramic:['#3b5059','#adb0a0','#f0dfb8','#738999'],
 Scroll:['#614632','#aa8660','#efd5a0','#c4a276'],
 Silk:['#594635','#927355','#e4c993','#b49a6b'],
 Lacquer:['#3f2926','#a4704e','#ddae7b','#914435'],
 Horn:['#544030','#a9895c','#eaca91','#b8996e'],
 Wood:['#472d22','#a47247','#e0b685','#866149']
};
const wearEdges={
 Bronze:[[-4,2],[-1,2],[2,0],[3,2],[6,2],[8,1],[12,1]],
 Cloth:[[-4,4],[0,1],[3,2],[5,-1],[9,2],[12,1]],
 Wood:[[-4,5],[0,4],[4,0],[5,2],[12,-1]],
 Stone:[[-4,3],[0,0],[3,3],[6,1],[9,2],[12,-1]]
};
const treasureVeins={
  mineral:{vein:[[1,-11],[4,-11],[7,-14],[10,-11],[15,-13],[20,-17]],fork:[[7,-14],[9,-17],[11,-18]]},
  inlay:{vein:[[0,-9],[5,-9],[5,-13],[12,-13],[15,-16],[21,-16]],fork:[[12,-13],[13,-9],[17,-9]]},
  textile:{vein:[[1,-10],[6,-11],[9,-9],[13,-11],[17,-10],[21,-12]],fork:[[6,-11],[7,-14],[10,-15],[13,-14]]},
  resin:{vein:[[0,-11],[4,-14],[8,-16],[14,-16],[18,-13],[20,-10]],fork:[[7,-15],[9,-12],[13,-11],[16,-12]]}
};
function pixelStroke(ctx,points,color,width=1){
 ctx.fillStyle=color;
 let [x,y]=points[0];
 ctx.fillRect(x,y,width,width);
 for(const [endX,endY] of points.slice(1)){
  const dx=endX-x,dy=endY-y,steps=Math.max(Math.abs(dx),Math.abs(dy));
  for(let step=1;step<=steps;step++){
   ctx.fillRect(x+Math.round(dx*step/steps),y+Math.round(dy*step/steps),width,width);
  }
  x=endX;y=endY;
 }
}
function paintMaterial(canvas,lot){
 const ctx=canvas.getContext('2d');
 const keys=new Set(E.evidence(lot).map(clue=>clue.key));
 const [x,y,material,inward]=surfaceSites[lot.id];
 const [shadow,core,light,glaze]=surfaceTones[material];
 const cloth=material==='Scroll'||material==='Silk';
 const stone=material==='Jade'||material==='Ceramic'||material==='Horn';
 const set=treasureVeins[stone?'mineral':cloth?'textile':material==='Elixir'?'resin':'inlay'];
 const repaired=keys.has('dustRepaired');
 const peeled=keys.has('dustFake');
 ctx.translate(x,y);
 ctx.scale(inward,1);
 if(keys.has('dustWorn')){
  // A chipped bevel, with darker recesses below the surviving edge.
  const rimY=peeled||repaired?7:1;
  const edge=(wearEdges[material]??wearEdges[cloth?'Cloth':'Stone']).map(([x,y])=>[x,y+rimY]);
  pixelStroke(ctx,edge,shadow,3);
  pixelStroke(ctx,edge,core,2);
  pixelStroke(ctx,edge.slice(1,5),light);
  if(cloth){
   pixelStroke(ctx,[[-4,rimY+5],[0,rimY+3],[3,rimY+4]],light);
   pixelStroke(ctx,[[5,rimY+1],[9,rimY+5],[13,rimY+4]],glaze,2);
   pixelStroke(ctx,[[7,rimY+1],[8,rimY+3]],shadow);
  }
  if(material==='Wood')pixelStroke(ctx,[[3,rimY+5],[7,rimY+3],[14,rimY+1]],core);
  if(stone)pixelStroke(ctx,[[2,rimY+1],[5,rimY-2],[8,rimY-4]],glaze);
 }
 if(peeled){
  // Two distinct layers. The outer face curls away from the darker backing.
  const lip=[[-2,-9],[1,-6],[6,-6],[8,-3],[6,0],[9,3],[12,5]];
  const curl=[[1,-10],[4,-8],[9,-8],[11,-5],[9,-2],[12,0],[15,1]];
  pixelStroke(ctx,lip,shadow,4);
  pixelStroke(ctx,[[0,-7],[3,-5],[7,-5],[8,-2],[7,0],[10,3],[12,5]],core,2);
  pixelStroke(ctx,curl,glaze,3);
  pixelStroke(ctx,curl,light);
  pixelStroke(ctx,[[5,-7],[7,-4],[8,-2]],shadow);
  pixelStroke(ctx,[[9,-1],[10,0],[10,2]],shadow);
  // Metallic paint stays on the lifted face. Its stripe ends at the join.
  pixelStroke(ctx,[[11,-7],[14,-8],[17,-8],[19,-10]],glaze,2);
  pixelStroke(ctx,[[12,-7],[14,-7],[16,-8],[18,-9]],'#bb9255');
  if(cloth){
   pixelStroke(ctx,[[9,4],[12,4],[15,6]],core);
   pixelStroke(ctx,[[10,2],[12,3],[15,3]],light);
  }else if(material==='Bronze'){
   pixelStroke(ctx,[[0,-4],[3,-1],[6,-1]],glaze);
   pixelStroke(ctx,[[8,2],[11,1],[14,3]],core);
  }
 }else if(repaired){
  // The split runs into the body. Matching material fills it, with short old repair joins.
  const split=[[-4,2],[0,0],[3,1],[5,-3],[8,-4],[10,-8],[14,-10]];
  pixelStroke(ctx,split,shadow,3);
  pixelStroke(ctx,split,core);
  pixelStroke(ctx,[[5,-2],[7,0],[10,-1]],shadow);
  if(stone){
   pixelStroke(ctx,[[1,1],[4,2],[6,-2],[8,-3]],light);
   pixelStroke(ctx,[[10,-6],[12,-9],[15,-10]],light);
  }else{
   pixelStroke(ctx,[[1,-2],[2,2]],light,cloth?1:2);
   pixelStroke(ctx,[[7,-5],[9,-2]],light,cloth?1:2);
   pixelStroke(ctx,[[10,-9],[12,-6]],core,cloth?1:2);
  }
 }else{
  // Preserve continuous grain for both ordinary imitations and genuinely intact stock.
  pixelStroke(ctx,[[1,-3],[5,-4],[8,-6],[13,-7],[16,-10]],core);
  pixelStroke(ctx,[[5,-1],[9,-3],[12,-3],[16,-6]],glaze);
  if(cloth)pixelStroke(ctx,[[8,-8],[10,-4],[12,-1]],light);
  if(material==='Wood')pixelStroke(ctx,[[3,4],[7,1],[14,-1]],core);
 }
 if(keys.has('dustHidden')){
  const {vein,fork}=set;
  pixelStroke(ctx,vein,cloth?'#a98155':'#8e6945',2);
  if(!cloth)pixelStroke(ctx,vein.slice(2,5),'#b2884b',2);
  pixelStroke(ctx,fork,'#d0a464');
  pixelStroke(ctx,vein,'#f1d99e');
  pixelStroke(ctx,vein.slice(1,4),'#fff0bc');
  if(cloth){
   pixelStroke(ctx,[[4,-10],[5,-13]],glaze);
   pixelStroke(ctx,[[12,-10],[12,-12]],core);
  }
  if(material==='Elixir')pixelStroke(ctx,[[11,-13],[13,-13],[14,-14]],'#f6dfa3');
 }
}
function showBench(mode,focus){
 if(counterMode==='idle'&&mode!=='idle')benchOpener=document.activeElement?.closest('[data-action]')?.dataset??null;
 returnEvidence=Object.hasOwn(decisionActions,mode)&&['marks','material','aura'].includes(counterMode)?
  {mode:counterMode,folio:!!$('.reference-folio')?.open}:null;
 counterMode=mode;
 render();
 if(mode==='bargain'&&matchMedia('(max-width:760px)').matches){
  $('.bench-bargain')?.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 if(focus)$(focus)?.focus({preventScroll:true});
}
// Contact zones sampled from the two sprite atlases, in catalog order.
const dustContacts=[
 '0001111011100111111011111111111111111111111111111',
 '0111110011111011111111111111111111111111111111111',
 '0000111000011100001110001110001110001110000110001',
 '1111111111111111111111111111111111111111111111111',
 '1111110111111011111001111111111111111111111111111',
 '1111111111111111111111111111111111111111111111111',
 '1111111111111111111111111111111111111111001111100',
 '0011100011111011111111111111111111111111111111111',
 '1111111111111111111111111111111111111111110101101',
 '1111111111111111111111111111111111111111111111111',
 '1111111111111111111111111111111111111111111111111',
 '1111111111111111111111111111111111111111111111111',
 '0001100011111101111110111111111110111111011111111',
 '1110001111111111111111111111111111011111101111111',
 '1101111111111111111111111111111111111111111111111',
 '0011111011111111111111111111111111111111101111000',
 '0111110001111001111111111111111111111111111111111',
 '1111111111111111111111111111111111100111101111100',
 '1110111100110111111111111111111111111111111111111',
 '0111111001110111111111111111111111111111111111111',
 '0001111011111111111110111111111111111111111111111',
 '1111111111111111111111111111111111111111111011111',
 '1111111111111111111111111111111111111111111111111',
 '1111111111111111111111111111111111111111111111111',
];
function mountDust(item){
 const canvas=$('#dust-canvas'),ctx=canvas.getContext('2d');
 const cloth=$('.bench-brush');
 ctx.scale(.2,.2);
 const points=[...dustContacts[item.id]].flatMap((cell,index)=>cell==='1'
  ?[{x:94+index%7*38,y:94+Math.floor(index/7)*38,cleared:false}]:[]);
 const target=Math.ceil(points.length*.72);
 let cleared=0,previous=null,pointer=null,done=false;
 const dust=ctx.createRadialGradient(210,210,24,210,210,180);
 dust.addColorStop(0,'rgba(152,120,81,.91)');
 dust.addColorStop(.59,'rgba(148,116,76,.84)');
 dust.addColorStop(1,'rgba(124,95,53,0)');
 ctx.fillStyle=dust;
 ctx.fillRect(0,0,420,420);
 const rng=E.rng(state.seed+item.id);
 for(let j=0;j<420;j++){
  const angle=rng()*Math.PI*2,distance=Math.sqrt(rng())*149;
  ctx.fillStyle=rng()>.5?'#f7dd9c30':'#36231445';
  const size=5+5*Math.floor(rng()*2);
  ctx.fillRect(5*Math.round((210+Math.cos(angle)*distance)/5),5*Math.round((210+Math.sin(angle)*distance)/5),size,size);
 }
 function finish(){
  if(done||!canvas.isConnected||E.currentItem(state)!==item)return;
  const result=E.inspect(state,'dust');
  if(!result.ok){showBench('idle');toast(t(result.key));return;}
  done=true;
  showBench('material','.bench-focus [data-action="bench-close"]');
  sound('reveal');
 }
 function brush(event){
  if(done||event.pointerId!==pointer)return;
  const rect=canvas.getBoundingClientRect();
  const x=Math.max(0,Math.min(420,(event.clientX-rect.left)*420/rect.width));
  const y=Math.max(0,Math.min(420,(event.clientY-rect.top)*420/rect.height));
  cloth.hidden=false;
  cloth.style.left=(100*x/420)+'%';
  cloth.style.top=(100*y/420)+'%';
  const from=previous||{x,y},dx=x-from.x,dy=y-from.y;
  ctx.globalCompositeOperation='destination-out';
  ctx.lineCap='round';
  ctx.beginPath();
  ctx.moveTo(from.x,from.y);
  ctx.lineTo(x+.01,y);
  for(const [width,opacity] of [[86,.20],[72,.55],[58,1]]){
   ctx.lineWidth=width;
   ctx.globalAlpha=opacity;
   ctx.stroke();
  }
  const lengthSquared=dx*dx+dy*dy;
  for(const point of points){
   if(point.cleared)continue;
   const ratio=lengthSquared?Math.max(0,Math.min(1,((point.x-from.x)*dx+(point.y-from.y)*dy)/lengthSquared)):0;
   if(Math.hypot(point.x-from.x-dx*ratio,point.y-from.y-dy*ratio)<=38){point.cleared=true;cleared++;}
  }
  previous={x,y};
  if(cleared>=target)finish();
  else{
   const percent=Math.round(cleared/target*100);
   $('#dust-message span').textContent=t('wipeProgress',{n:percent});
   $('#dust-message progress').value=percent;
  }
 }
 canvas.onpointerdown=event=>{
  if(pointer!==null||event.button!==0)return;
  pointer=event.pointerId;
  sound('brush');
  canvas.setPointerCapture(pointer);
  brush(event);
 };
 canvas.onpointermove=brush;
 canvas.onlostpointercapture=()=>{pointer=null;previous=null;cloth.hidden=true;};
 const finishButton=$('[data-dust-finish]');
 finishButton.addEventListener('click',finish);

}
// Maker's marks are located on opaque material in each 72-pixel atlas cell.
const sealSites=[
 [44,45],[27,52],[49,26],[52,40],[31,53],[45,54],[24,33],[31,49],[35,23],[38,50],[50,29],[26,34],
 [28,43],[46,52],[46,36],[45,29],[29,41],[43,45],[35,32],[26,41],[30,36],[43,42],[27,31],[44,36]
];
const sealSite=lot=>sealSites[lot.id];
const lensImages=new Map();
function lensImage(id){
 const name=id<12?'items':'market-items';
 if(!lensImages.has(name)){
  const sprite=new Image();
  sprite.src='./assets/'+name+'-detail.webp';
  lensImages.set(name,sprite);
 }
 return lensImages.get(name);
}
const sealPixels=[
 ['....#....','...#.#...','..#...#..','.#.....#.','#.......#','.#.....#.','..#...#..','...#.#...','....#....'],
 ['.#######.','.#.....#.','.#.....#.','.#.....#.','.#.....#.','.#.....#.','.#.....#.','.#.....#.','.#######.'],
 ['..#####..','.#.....#.','#.......#','#.......#','#.......#','#.......#','#.......#','.#.....#.','..#####..']
];
const sealMotifs=[
 ['.#.','###','.#.'],['###','.#.','###'],['##.','.##','.#.'],['#.#','.##','#.#'],
 ['.#.','#.#','###'],['###','#..','.##'],['###','..#','.##'],['#.#','###','.#.']
];
const sealMotifIndex=[0,1,2,3,0,1,2,3,0,1,2,3,4,5,6,7,4,5,6,7,4,5,6,7];
function paintSeal(ctx,site,left,top,pixel,mark,id){
 const glyph=sealPixels[E.goods[id].cat];
 const motif=sealMotifs[sealMotifIndex[id]];
 const broken=mark==='marksBroken';
 const size=Math.ceil(pixel);
 const lip=Math.max(1,Math.round(pixel/4));
 const cells=glyph.flatMap((line,row)=>[...line].flatMap((value,col)=>
  value==='#'&&!(broken&&row>=2&&row<=5&&col>=5)?[[col,row]]:[]));
 for(const [row,line] of motif.entries()){
  for(const [col,value] of [...line].entries())if(value==='#')cells.push([3+col+(broken?1:0),3+row]);
 }
 if(broken)cells.push([8,3],[8,4],[7,5]);
 ctx.globalCompositeOperation='source-atop';
 ctx.fillStyle='#281e1b';
 for(const [col,row] of cells){
  const x=Math.round((site[0]-4+col-left)*pixel),y=Math.round((site[1]-4+row-top)*pixel);
  ctx.fillRect(x-lip,y-lip,size+lip,size+lip);
 }
 ctx.fillStyle=broken?'#a1a988':'#f2dba4';
 for(const [col,row] of cells){
  const x=Math.round((site[0]-4+col-left)*pixel),y=Math.round((site[1]-4+row-top)*pixel);
  ctx.fillRect(x,y,size,size);
 }
 ctx.globalCompositeOperation='source-over';
}
function drawLotCrop(ctx,sprite,id,left,top,side,size){
 const scale=sprite.naturalWidth/(4*72);
 ctx.imageSmoothingEnabled=true;
 ctx.drawImage(sprite,(id%4*72+left)*scale,(Math.floor((id%12)/4)*72+top)*scale,side*scale,side*scale,0,0,size,size);
}
function mountReference(folio,lot,surface){
 const sprite=lensImage(lot.id);
 const material=folio.dataset.reference==='material';
 const mark=E.evidence(lot).find(clue=>clue.tool==='inspect')?.key;
 let painted=false;
 const draw=()=>{
  if(painted||!folio.open||!folio.isConnected)return;
  if(!sprite.complete){sprite.addEventListener('load',draw,{once:true});return;}
  if(!sprite.naturalWidth)return;
  painted=true;
  const [x,y,,inward]=material?surfaceSites[lot.id]:sealSite(lot);
  const side=material?36:16;
  const left=clamp(x+(material?inward*7:0)-side/2,0,72-side);
  const top=clamp(y-side/2-(material?4:0),0,72-side);
  const clean=material?document.createElement('canvas'):null;
  if(clean){
   clean.width=clean.height=72;
   paintMaterial(clean,{id:lot.id,clues:['dust']});
  }
  for(const canvas of folio.querySelectorAll('canvas')){
   const actual=canvas.dataset.sample==='lot';
   const ctx=canvas.getContext('2d');
   drawLotCrop(ctx,sprite,lot.id,left,top,side,canvas.width);
   if(material){
    ctx.globalCompositeOperation='source-atop';
    ctx.drawImage(actual?surface:clean,left,top,side,side,0,0,canvas.width,canvas.height);
   }else{
    paintSeal(ctx,[x,y],left,top,canvas.width/side,actual?mark:'marksClosed',lot.id);
   }
  }
 };
 folio.addEventListener('toggle',draw);
 if(folio.open)draw();
}
function recordLens(point){
 if(counterMode!=='marks')return;
 const lot=E.currentItem(state);
 if(!lot||lot.uid!==point.uid)return;
 lensPoint=point;
 const result=E.inspect(state,'marks');
 if(!result.ok){toast(t(result.key));return;}
 if(!result.revisit)sound('reveal');
 render();
}
function mountLens(){
 const figure=$('.artifact'),lens=$('.bench-lens'),canvas=lens?.querySelector('canvas');
 const lot=E.currentItem(state);
 if(!figure||!canvas||!lot)return;
 const ctx=canvas.getContext('2d');
 const sprite=lensImage(lot.id);
 const site=sealSite(lot);
 const hint=$('.lens-instruction');
 const mark=E.evidence(lot).find(clue=>clue.tool==='inspect')?.key;
 let point=lensPoint?.uid===lot.uid?lensPoint:{uid:lot.uid,x:mark?site[0]:36,y:mark?site[1]:37};
 let frame=0,hold=0;
 let crop='';
 const clearHold=()=>{clearTimeout(hold);hold=0;};
 const draw=()=>{
  frame=0;
  if(!lens.isConnected||!sprite.naturalWidth)return;
  const diameter=lens.offsetWidth;
  const side=clamp(Math.round(72*diameter/figure.offsetWidth/lensZoom),9,30);
  const left=clamp(Math.round(point.x-side/2),0,72-side);
  const top=clamp(Math.round(point.y-side/2),0,72-side);
  const size=clamp(Math.round(canvas.clientWidth*devicePixelRatio),84,420);
  const area=`${left},${top},${side},${size}`;
  if(crop!==area){
   crop=area;
   if(canvas.width!==size){canvas.width=size;canvas.height=size;}
   ctx.clearRect(0,0,size,size);
   drawLotCrop(ctx,sprite,lot.id,left,top,side,size);
   if(mark)paintSeal(ctx,site,left,top,size/side,mark,lot.id);
  }
  lens.style.setProperty('--lens-x',point.x/.72+'%');
  lens.style.setProperty('--lens-y',point.y/.72+'%');
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw);};
 const place=event=>{
  const box=figure.getBoundingClientRect();
  point={uid:lot.uid,x:clamp((event.clientX-box.left)*72/box.width,14,58),y:clamp((event.clientY-box.top)*72/box.height,14,58)};
  lensPoint=point;
  const near=Math.abs(point.x-site[0])<=3.4&&Math.abs(point.y-site[1])<=3.4;
  if(lens.dataset.near!==String(near)){
   lens.dataset.near=String(near);
   if(hint&&!mark)hint.textContent=t(near?'lensHold':'lensSearch');
  }
  if(!near)clearHold();
  else if(!mark&&!hold)hold=setTimeout(()=>{
   hold=0;
   if(lens.isConnected)recordLens({uid:lot.uid,x:site[0],y:site[1]});
  },160);
  schedule();
 };
 if(sprite.complete)draw();
 else sprite.addEventListener('load',schedule,{once:true});
 figure.addEventListener('pointerdown',event=>{
  if(event.button!==0)return;
  if(event.pointerType!=='mouse')figure.setPointerCapture(event.pointerId);
  place(event);
 });
 figure.addEventListener('pointermove',event=>{
  if(event.pointerType==='mouse'||figure.hasPointerCapture(event.pointerId))place(event);
 });
 figure.addEventListener('pointerleave',clearHold);
 figure.addEventListener('pointercancel',clearHold);
 return draw;
}
function focusText(heading){
 if(heading){heading.tabIndex=-1;heading.focus();}
}
function focusCounterHeading(){focusText($('.guest-head h2, .night-head h1, .ending h1'));}
function focusFirstTool(){
 const tool=$('.tools [data-action="inspect"]:not(:disabled)');
 if(tool)tool.focus({preventScroll:true});
 else focusCounterHeading();
}
function finishOpening(withHandoff=false){
 if(!shopOpening)return;
 clearTimeout(openingTimer);
 shopOpening='';
 delete state.openingPending;
 render(withHandoff);
 sound('arrival');
 focusFirstTool();
}
function openShutters(){
 shopOpening='entrance';
 if(pref.motion||matchMedia('(prefers-reduced-motion: reduce)').matches){finishOpening();return;}
 render();
 const walker=$('.daily-walker');
 walker.addEventListener('animationend',ev=>{
  if(ev.target===walker&&ev.animationName==='shop-guest-path')finishOpening(true);
 });
 // The timer releases the scene if the animation is interrupted or never starts.
 openingTimer=setTimeout(finishOpening,1600);
 $('[data-action="opening-skip"]').focus({preventScroll:true});
}
function beginDailyOpening(){
 if(state.day===1&&state.practiceTrade){
  shopOpening='briefing';
  render();
  $('[data-action="opening-unlock"]').focus({preventScroll:true});
 }else openShutters();
}
function pickPracticeCase(seed,options){
 // Keep the market seed and replay code authoritative. Rehearse each candidate on a copy.
 for(let attempt=0;attempt<64;attempt++){
  const run=E.create(seed+Math.imul(attempt,0x9e3779b1),options);
  const item=E.currentItem(run);
  if(item.fake||item.ask>E.CFG.start-E.operatingFee(run))continue;
  const trial=structuredClone(run);
  E.inspect(trial,'marks'); E.inspect(trial,'dust');
  const terms=E.quoteTerms(trial);
  if(!terms)continue;
  const bid=clamp(terms.current-Math.max(1,Math.round(terms.reference*.06)),terms.min,terms.max);
  if(!E.submitQuote(trial,bid).accepted||!E.trade(trial).ok)continue;
  E.next(trial);
  const stocked=E.currentItem(trial),buyer=E.visitor(trial);
  const resale=E.offer(trial,stocked);
  if(!E.accepts(trial,stocked)||E.saleRestriction(trial,stocked)||resale<=stocked.cost||resale>buyer.budget)continue;
  E.verify(trial,stocked);
  if(E.offer(trial,stocked)>buyer.budget||!E.trade(trial).ok)continue;
  run.practiceTrade=true;
  return run;
 }
 return E.create(seed,options);
}
function startNew(market,practice=!market&&!pref.practiceDone){
 counterMode='idle';lensPoint=null;lensZoom=2;
 const previous=state?.lotOrder?.[0]??(state?.day===1?state.visitors[0]?.item?.id:null);
 const recentOpenings=[...new Set([previous,...pref.openings])].filter(Number.isInteger).slice(0,3);
 const seed=market?.seed??crypto.getRandomValues(new Uint32Array(1))[0];
 const options={counterDeals:true,recentOpenings,openingId:market?.openingId,opening:market?.opening};
 state=practice?pickPracticeCase(seed,options):E.create(seed,options);
 if(!practiceOriginal)pref.openings=[state.lotOrder[0],...recentOpenings].slice(0,3);
 state.openingPending=true;
 screen='game';corrupt=false;closeDialog();beginDailyOpening();
}
function resumeShop(keyboard){
 screen='game';
 if(state.openingPending===true&&state.phase==='trade'&&state.step===0){beginDailyOpening();return;}
 render();if(keyboard&&state.phase==='trade')focusFirstTool();
}
function leavePractice(keyboard,goHome=false){
 state=practiceOriginal;
 // Another tab may have advanced the saved shop while this one was practicing.
 try{state=E.restore(JSON.parse(localStorage.getItem(STORE)))??state;}catch{}
 practiceOriginal=null;
 clearTimeout(openingTimer);
 shopOpening='';counterMode='idle';returnEvidence=null;benchOpener=null;
 closeDialog();
 if(goHome){screen='welcome';render();return;}
 resumeShop(keyboard);
}
function dispatch(action,value,turn,keyboard=false){if(turn!==undefined&&Number(turn)!==revision)return;
 if(practiceOriginal&&(action==='tutorial-return'||action==='home'||action==='next'&&state.receipt?.practiceCompleted)){
  leavePractice(keyboard,action==='home');return;
 }
 if(shopOpening){
  if(action==='opening-unlock')openShutters();
  if(action==='opening-skip')finishOpening();
  return;
 }
 if(action==='lang'){pref.lang=pref.lang==='zh'?'en':'zh';render();return;}if(action==='close'){closeDialog();return;}if(action==='home'){counterMode='idle';screen='welcome';render();return;}if(action==='start'){startNew();return;}if(action==='new'){if(state&&state.phase!=='end'&&!confirm(t('confirmNew')))return;startNew();return;}
 if(action==='resume'){resumeShop(keyboard);return;}
 if(['guide','tutorial','settings','inventory','market','display'].includes(action)&&(!value||action!=='display')){openDialog(action);return;}
 if(action==='tutorial-start'&&screen==='welcome'&&activeDialog==='tutorial'){
  practiceOriginal=state;
  startNew(undefined,true);return;
 }
 if(action==='tutorial-skip'){
  if(practiceOriginal){leavePractice(keyboard);return;}
  delete state.practiceTrade;
  pref.practiceDone=true;
  render();
  if(keyboard)focusFirstTool();
  return;
 }
 const guideStep=practiceStep();
 if(action==='tutorial-retry'&&guideStep==='retry'){
  state=E.create(state.seed,{counterDeals:true,openingId:state.lotOrder[0]});
  state.practiceTrade=true;
  counterMode='idle'; render(); focusFirstTool();return;
 }
 if(guideStep&&(
  action==='trade'&&!['buy','sell'].includes(guideStep)||action==='next'&&guideStep!=='next'||
  action==='haggle'&&!['haggle','buy'].includes(guideStep)||['hold','expose','exchange'].includes(action)
 ))return;
 if(action==='start-plan'&&screen==='welcome'&&Object.hasOwn(E.openings,value)){
  if(state&&state.phase!=='end'&&!confirm(t('confirmNew')))return;
  startNew({opening:value});
  return;
 }
 if(action==='replay-run'&&state?.phase==='end'){
  const market=E.replaySeed(E.replayCode(state));
  if(market)startNew(market);
  return;
 }
 if(activeDialog==='guide'&&['catalog-tab','catalog-item'].includes(action)){
  const id=Number(value);
  if(action==='catalog-tab'){
   if(!E.categories[id])return;
   catalogCategory=id;
   catalogId=E.goods.find(g=>g.cat===id).id;
  }else{
   if(E.goods[id]?.cat!==catalogCategory)return;
   catalogId=id;
  }
  renderDialog();
  findAction($('#drawer'),{action,value})?.focus({preventScroll:true});
  return;
 }
 if(!state)return;
 if(action==='stock-filter'&&activeDialog==='inventory'&&['all','wanted','held'].includes(value)){
  inventoryFilter=value;
  renderDialog();
  findAction($('#drawer'),{action,value})?.focus({preventScroll:true});
  return;
 }
 if(action==='night-stock'){
  const heading=(value?$('[data-night-lot="'+CSS.escape(value)+'"] .night-stock-copy strong'):null)??$('#night-stock-heading');
  heading?.scrollIntoView({block:'start',behavior:'instant'});
  focusText(heading);
  return;
 }
 if(action==='copy-market'){
  const input=$('#market-code-result');
  if(!input)return;
  const message=$('#market-code-status');
  input.select();
  if(navigator.clipboard)navigator.clipboard.writeText(input.value).then(()=>message.textContent=t('replayCopied'),()=>message.textContent=t('replaySelect'));
  else message.textContent=t('replaySelect');
  return;
 }
 let result,notice;
 if(action==='look'){
  sound('lift');
  showBench('look','.bench-focus [data-action="bench-close"]');
  return;
 }
 if(action==='bench-close'){
  sound('setdown');
  if(returnEvidence&&Object.hasOwn(decisionActions,counterMode)){
   const previous=returnEvidence;
   const from=decisionActions[counterMode];
   showBench(previous.mode,`.bench-fast-deal [data-action="${from}"]`);
   if(previous.folio&&$('.reference-folio'))$('.reference-folio').open=true;
   return;
  }
  showBench('idle');
  if(benchOpener)findAction($('#app'),benchOpener)?.focus({preventScroll:true});
  benchOpener=null;
  return;
 }
 if(['next','continue','sleep'].includes(action))counterMode='idle';
 if(action==='exchange'){
  if(!E.tradeInOptions(state).length)return;
  sound('quote');
  showBench('exchange','.exchange-board [data-action="trade"]:not(:disabled), .exchange-board [data-action="bench-close"]');
  return;
 }
 if(action==='select'){if(!state.inventory.some(i=>i.uid===value))return;counterMode='idle';state.selected=value;closeDialog();}
 if(action==='display'){if(!E.displayItem(state,value))notice=t('displayCopy');}
 if(action==='hold'&&!E.holdStock(state,value))return;
 if(action==='lens-focus'){
  const lot=E.currentItem(state),site=lot&&sealSite(lot);
  if(site)recordLens({uid:lot.uid,x:site[0],y:site[1]});
  return;
 }
 if(action==='lens-zoom'){
  if(counterMode!=='marks')return;
  lensZoom=lensZoom===2?3:2;
  $('.lens-switch').textContent=t('lensNear',{n:lensZoom});
  redrawLens?.();
  return;
 }
 if(action==='inspect'||action==='revisit'){
  result=E.inspectStatus(state,value);
  if(!result.ok){toast(t(result.key));return;}
  const mode=value==='dust'?'material':value;
  if(action==='inspect'&&counterMode===mode){
   dispatch(value==='marks'&&!result.revisit?'lens-focus':'bench-close');
   return;
  }
  if(value==='dust'&&counterMode==='dust'){
   $('[data-dust-finish]')?.click();
   return;
  }
  if(value==='dust'&&!result.revisit&&!pref.skip&&!keyboard){showBench('dust','[data-dust-finish]');return;}
  if(value==='marks'&&state.counterDeals&&!result.revisit&&!pref.skip&&!keyboard){
   lensPoint=null;
   showBench('marks','.lens-align');
   return;
  }
  E.inspect(state,value);
  if(value==='marks')lensPoint=null;
  if(keyboard&&!result.revisit)sound('reveal');
  showBench(mode,'.bench-focus [data-action="bench-close"]');
  return;
 }
 if(action==='judge'){E.judge(state,value);notice=t('judged');}
 if(action==='assess'){
  result=E.assess(state);
  if(!result.ok){toast(t(result.key));return;}
  sound(result.receipt.correct?'seal':'tap');
 }
 if(action==='verify'){
  const item=state.inventory.find(i=>i.uid===value);
  if(E.verify(state,item)){
   if(activeDialog!=='inventory'&&(activeDialog||state.phase!=='trade')){
    notice=tx(E.goods[item.id].name)+' · '+t(item.fake?'fake':'true')+' · '+E.trueValue(item)+' ◇';
    if(item.verdict)notice+=' · '+t((item.verdict==='fake')===item.fake?'correct':'incorrect');
   }
   sound('seal');
  }
 }
 if(action==='haggle'){
  if(state.counterDeals&&!E.quoteTerms(state))return;
  sound('quote');
  showBench('bargain',state.counterDeals?'#quote-price':'.bench-bargain [data-action="offer-price"]:not(:disabled)');
  const proof=$('#quote-proof');
  if(value==='proof'&&proof)proof.checked=true;
  return;
 }
 if(action==='draft-bid'){
  const slider=$('#quote-price');
  if(!slider||counterMode!=='bargain')return;
  slider.value=value;
  updateDraft();
  return;
 }
 if(action==='ask-guest'){
  if(!E.askGuest(state))return;
  sound('probe');
 }
 if(action==='submit-bid'){
  const slider=$('#quote-price');
  if(!slider||counterMode!=='bargain')return;
  result=E.submitQuote(state,Number(slider.value),$('#quote-proof')?.checked,$('#quote-pledge')?.checked);
  if(!result.ok){toast(t(result.key));return;}
  sound(result.left?'challenge':'counter');
  if(!E.quoteTerms(state))counterMode='idle';
 }
 if(action==='offer-price'){result=E.haggle(state,Number(value));counterMode='idle';notice=t(result.ok?(result.left?'guestLeft':result.accepted?'bargainYes':result.counter!==null?'counterOffered':'bargainNo'):result.key||'noItem');}
 if(action==='expose'){
  if(state.counterDeals){
   if(E.challengeReasons(state).length){sound('quote');showBench('challenge','.challenge-board [data-action="challenge-proof"]');}
   return;
  }
  result=E.expose(state);
  if(result.ok){sound('challenge');notice=t('exposed');}
 }
 if(action==='challenge-proof'){
  if(counterMode!=='challenge')return;
  result=E.challenge(state,value);
  if(!result.ok)return;
  counterMode='idle';
  sound(result.accepted?'challenge':'tap');
  notice=t(result.accepted?'exposed':'challengeRejected');
 }
 if(action==='trade'){
  result=E.trade(state,value);
  if(!result.ok){toast(t(result.key));return;}
  if(guideStep==='sell'){
   result.receipt.practiceCompleted=true;
   delete state.practiceTrade;
   pref.practiceDone=true;
  }
  counterMode='idle';
  $('#toast').classList.remove('shown');
  sound(result.receipt.commission?'commission':result.receipt.kind);
 }
 if(action==='next'){
  E.next(state);
  if(guideStep==='next')state.selected=null;
  $('#toast').classList.remove('shown');
  if(state.phase==='trade')sound('arrival');
 }
 if(action==='continue')E.continueTrade(state);
 if(action==='source'){
  if(!E.setTradeSource(state,value))return;
  sound('seal');
 }
 if(action==='upgrade'){if(!E.upgrade(state,value))notice=t('noCash');else sound('coin');}
 if(action==='restore-lot'&&E.restoreStock(state,value)){notice=t('restoredConfirm');sound('seal');}
 if(action==='clear'){if(!E.clear(state,value))return;sound('coin');}
 if(action==='consign'&&!E.consign(state,value))return;
 if(action==='pawn'){if(!E.pawnStock(state,value))return;sound('coin');}
 if(action==='redeem-pawn'){if(!E.redeemPawn(state))return;sound('seal');}
 if(action==='sleep'){
  if(!E.sleep(state))return;
  $('#toast').classList.remove('shown');window.scrollTo({top:0,behavior:'instant'});
  if(state.phase==='trade'){state.openingPending=true;beginDailyOpening();return;}
 }
 render();if(notice)toast(notice);
 if(action==='trade'||action==='assess')$('.receipt .stamp')?.classList.add('stamp-hit');
 if(keyboard&&['trade','assess'].includes(action)){
  $('.receipt-next-actions button')?.focus();
 }
 if(keyboard&&action==='verify'&&state.receipt&&document.activeElement===document.body){
  $('.receipt-stock-actions button:not(:disabled), .receipt-next-actions [data-action="next"]')?.focus();
 }
 if(keyboard&&!activeDialog&&(action==='hold'||action==='verify')&&screen==='game'&&!state.receipt&&state.phase==='trade'&&document.activeElement===document.body){
  const dealing=$('.bench-fast-deal')??$('.bench-dealing');
  const control=dealing?.querySelector('[data-action="trade"]:not(:disabled), [data-action="next"]');
  (control??$('.bench-focus [data-action="bench-close"]'))?.focus({preventScroll:true});
 }
 if(keyboard&&(action==='offer-price'||action==='challenge-proof'||action==='submit-bid'&&counterMode==='idle')){
  $('.bench-dealing [data-action="trade"]:not(:disabled), .bench-dealing [data-action="next"]')?.focus({preventScroll:true});
 }
 if(keyboard&&action==='ask-guest')focusText($('.guest-answer'));
 if(keyboard&&action==='submit-bid'&&counterMode==='bargain')$('#quote-price')?.focus({preventScroll:true});
 if(keyboard&&['next','sleep','continue'].includes(action))focusCounterHeading();
 if(keyboard&&action==='upgrade'&&document.activeElement===document.body)$('.night-upgrades summary')?.focus();
 if(keyboard&&state.phase==='night'&&['verify','restore-lot','clear','pawn','redeem-pawn'].includes(action)&&document.activeElement===document.body){
  const row=$(`.night-stock-actions [data-value="${CSS.escape(value)}"]`)?.closest('.clearance-item');
  focusText(row?.querySelector('.night-stock-copy strong')??$('.clearance-panel h2'));
 }
 if(matchMedia('(max-width:760px)').matches){
  if(['trade','verify','assess'].includes(action))$('.receipt')?.scrollIntoView({block:'nearest',behavior:'instant'});
  if(action==='next')$('.guest-head')?.scrollIntoView({block:'start',behavior:'instant'});
 }
}
document.addEventListener('click',ev=>{let b=ev.target.closest('[data-action]');if(!b)return;ev.preventDefault();if(b.disabled)return;if(!['start','resume','new','trade','verify','look','bench-close','haggle','next','assess','ask-guest','submit-bid','lens-focus','expose'].includes(b.dataset.action))sound();dispatch(b.dataset.action,b.dataset.value,b.dataset.turn,ev.detail===0);});
document.addEventListener('submit',ev=>{
 if(ev.target.id!=='market-code-form')return;
 ev.preventDefault();
 const field=ev.target.elements.code;
 const market=E.replaySeed(field.value);
 if(!market){field.focus();field.select();toast(t('replayInvalid'));return;}
 if(state&&state.phase!=='end'&&!confirm(t('confirmNew')))return;
 startNew(market);
});
document.addEventListener('keydown',ev=>{
 if(shopOpening){
  if(ev.key==='Escape'&&shopOpening==='entrance'){ev.preventDefault();finishOpening();}
  return;
 }
 if(ev.key==='Escape'&&!$('#drawer').open&&counterMode!=='idle'){
  ev.preventDefault();
  dispatch('bench-close');
  return;
 }
 if(ev.repeat||ev.isComposing||ev.ctrlKey||ev.metaKey||ev.altKey||$('#drawer').open||ev.target.closest?.('input,select,textarea,[contenteditable]'))return;
 if(ev.key.toLowerCase()==='q'){
  const quote=($('.bench-fast-deal')??$('.bench-dealing'))?.querySelector('[data-action="haggle"]:not(:disabled)');
  if(!quote||quote.closest('[inert]'))return;
  ev.preventDefault();
  dispatch('haggle',quote.dataset.value,quote.dataset.turn,true);
  return;
 }
 if(ev.key.toLowerCase()==='b'){
  if(screen==='game'&&state.phase==='trade'&&counterMode==='idle'&&(state.receipt||E.visitor(state)?.left)){
   ev.preventDefault();
   dispatch('next',undefined,revision,true);
  }
  return;
 }
 const tool=toolKeys[ev.key];
 if(!tool)return;
 const control=$('.counter-workbench .tool[data-value="'+tool+'"]:not(:disabled)');
 if(control){
  ev.preventDefault();
  dispatch('inspect',tool,control.dataset.turn,true);
 }
});
document.addEventListener('change',ev=>{
 const key=ev.target.dataset.pref;
 if(!key)return;
 pref[key]=ev.target.checked;
 if(key==='mute'&&pref.mute)for(const clip of sounds.values())clip.pause();
 if(key==='motion')document.body.classList.toggle('reduce-motion',pref.motion);
 save(false);
});
document.addEventListener('dragstart',event=>{
 const tool=event.target.closest('.tool[draggable="true"]');
 if(tool&&!tool.disabled){
  event.dataTransfer.setData(toolDragType,tool.dataset.value);
  event.dataTransfer.effectAllowed='copy';
  $('.stage').dataset.toolDrag='';
  return;
 }
 const card=event.target.closest('[draggable="true"][data-uid]');
 if(card)event.dataTransfer.setData('text/plain',card.dataset.uid);
});
document.addEventListener('dragend',()=>{
 const stage=$('.stage');
 if(stage)delete stage.dataset.toolDrag;
});
document.addEventListener('dragover',event=>{
 const zone=event.target.closest('[data-drop]');
 if(!zone)return;
 const draggingTool=event.dataTransfer.types.includes(toolDragType);
 if(draggingTool&&!event.target.closest('.artifact'))return;
 event.preventDefault();
 if(draggingTool)event.dataTransfer.dropEffect='copy';
});
document.addEventListener('drop',event=>{
 const zone=event.target.closest('[data-drop]');
 if(!zone||!state)return;
 event.preventDefault();
 const tool=event.dataTransfer.getData(toolDragType);
 if(tool){
  const stage=$('.stage');
  if(stage)delete stage.dataset.toolDrag;
  if(zone.dataset.drop==='counter'&&event.target.closest('.artifact')&&Object.values(toolKeys).includes(tool)){
   sound('lift');
   dispatch('inspect',tool);
  }
  return;
 }
 dispatch(zone.dataset.drop==='display'?'display':'select',event.dataTransfer.getData('text/plain'));
});
$('#drawer').addEventListener('close',event=>{
 const drawer=event.currentTarget, focused=document.activeElement;
 if(drawer.open)return;
 activeDialog=null;
 if(dialogOpener&&(focused===document.body||drawer.contains(focused))){
  findAction($('#app'),dialogOpener)?.focus({preventScroll:true});
 }
 dialogOpener=null;
});
render();
})();


