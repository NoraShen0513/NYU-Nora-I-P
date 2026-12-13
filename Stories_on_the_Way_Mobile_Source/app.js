/* Phone prototype. Content is in content.js; visuals are in style.css.
 * No build tools, dependencies, login or framework needed for demo mode. */
const $ = s => document.querySelector(s);
const questions = STORY_DATA.questions;
let journey = WalkJourney.read();
const requestedStation=new URLSearchParams(location.search).get('station');
if(FITTING_STATIONS.some(s=>s.id===requestedStation)&&journey.station!==requestedStation){journey={...journey,station:requestedStation,role:null,task:null,started:false};WalkJourney.write(journey);}
let mapStation=journey.station||'tandon';
let stationMapMode='local';
let lang = journey.language || STORY_DATA.language || 'en';
const roleBy = id => FITTING_DATA.roles.find(r=>r.id===id);
const currentRole = () => roleBy(journey.role);
function saveJourney(){journey.language=lang;WalkJourney.write(journey);}
function roleLabel(id){const r=roleBy(id);return r?txt(r.name):tr('自由观察','Open looking');}
const tr = (zh, en) => lang === 'zh' ? zh : en;
const txt = value => Array.isArray(value) ? value[lang === 'zh' ? 0 : 1] : value;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const qBy = id => questions.find(q => q.id === id) || questions[0];
const photo = n => `assets/${n}.webp`;
const uuid = () => window.crypto?.randomUUID?.() || 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random()*16|0; return (c === 'x' ? r : (r&3|8)).toString(16); });
let selected = questions.some(q=>q.id===journey.task)?journey.task:STORY_DATA.firstQuestion;
const state = {
  letterSeen: journey.letterSeen, letterOpen: false, loadingTimer: null, captureQid: selected,
  draft: null, last: null, feed: [], feedLoaded: false, feedBusy: false, feedOffline: false,
  filter: 'all', stationFilter:'all', busy: false, record: null, stream: null, recording: false, recordTimer: null,
  sheetFocus: null, route: 'tap', qid: selected, toastTimer: null
};
function icon(name) {
  const paths = {
    nfc: '<path d="M10 7q7 5 0 10M14 4q11 8 0 16M6 10q3 2 0 4"/>',
    camera: '<path d="M3 7h5l2-3h5l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
    map: '<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
    album: '<path d="M4 3h16v18H4zM7 7h10v8H7z"/><path d="m7 14 3-3 3 2 2-3 2 4M8 18h8"/>',
    clue: '<path d="m12 3 9 7-4 11H7L3 10zM12 7v6m0 4v.1"/>',
    back: '<path d="m14 5-7 7 7 7"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v7m0-11v1"/>',
    mic: '<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8"/>',
    check: '<path d="m4 12 5 5L20 6"/>', heart: '<path d="M12 21S1 14 2 7c1-6 8-5 10-1 3-4 10-5 10 2 0 6-10 13-10 13z"/>',
    refresh: '<path d="M20 8a9 9 0 1 0 0 9M20 3v6h-6"/>'
  };
  return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.clue}</svg>`;
}
function button(label, action, classes = '', attrs = '') {
  return `<button class="button ${classes}" data-action="${action}" ${attrs}>${label}</button>`;
}
function notice(message) {
  clearTimeout(state.toastTimer);
  $('#toast').textContent = message; $('#toast').classList.add('visible');
  state.toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3800);
}
function go(route) { saveJourney(); if (location.hash === '#' + route) render(); else location.hash = route; }
function ensureDraft(id) {
  if (!state.draft || state.draft.qid !== id) state.draft = { qid: id, roleId:journey.role, stationId:journey.station, image: '', audio: '', text: '', simulated: false, id: uuid() };
  return state.draft;
}
function appChrome(page) {
  const back = { letter:'tap', upload:`clue/${state.qid}`, thanks:`clue/${state.qid}`, end:'album' }[page];
  $('#app-header').className = 'app-header';
  $('#app-header').innerHTML = `<div class="header-left">${back ? `<button class="icon-button" data-go="${back}" aria-label="${tr('返回','Back')}">${icon('back')}</button>` : `<img class="project-logo" src="assets/stories-logo.png" alt="${tr('路上的新故事项目标志','Stories on the Way project logo')}">`}</div><span class="app-name">${tr('路上的<br>新故事','Stories on<br>the Way')}</span><div class="header-right"><div class="language-switch" role="group" aria-label="${tr('语言','Language')}"><button data-language="en" aria-pressed="${lang==='en'}">EN</button><span aria-hidden="true">/</span><button data-language="zh" aria-pressed="${lang==='zh'}">中文</button></div><button class="reset-demo" data-action="reset-demo" aria-label="${tr('完全重置演示','Reset demo completely')}" title="${tr('清空本机演示记录并从第一步开始','Clear local demo records and return to step one')}" ${state.busy?'disabled':''}>${icon('refresh')}<span>${tr('重置','Reset')}</span></button><button class="icon-button info-button" data-action="info" aria-label="${tr('原型说明','Prototype information')}">${icon('info')}</button></div>`;
  const tabs = ['fitting','clue','map','album'].includes(page);
  $('#tabbar').className = 'tabbar' + (tabs ? '' : ' hidden');
  $('#tabbar').innerHTML = [
    ['clue', 'fitting', tr('试穿视角','Fitting room')], ['map','map',tr('附近地图','Map')], ['album','album',tr('发现相册','Album')]
  ].map(([name,route,label]) => `<a class="tab ${(page === name || name==='clue'&&page==='fitting') ? 'active' : ''}" ${page===name?'aria-current="page"':''} href="#${route}">${icon(name === 'clue' ? 'clue' : name)}<span>${label}</span></a>`).join('');
}
function tapView() {
 return `<section class="tap-page"><p class="overline">STORIES ON THE WAY · FITTING ROOM</p><h1>${tr('今天，换双眼睛<br>看看附近。','Try on a way<br>of looking.')}</h1><div class="fitting-hero">${doodle('hat')}${doodle('door')}${doodle('animal')}</div><p class="hand">${tr('挑一个身份，带走一个问题。<br>发现后，就地把答案寄回来。','Pick a role. Take a question.<br>Send back a discovery from wherever you find it.')}</p>${button(tr('开始这次小旅行','Begin a little visit'),'tap','primary')}${journey.started?`<button class="text-button" data-go="clue/${selected}">${tr('继续我的观察','Continue my walk')}</button>`:''}<p class="tag-caption">${txt(fittingStation(journey.station).name)}</p><a class="text-button" href="nfc-setup.html">${tr('课堂设置 · NFC 链接','Classroom setup · NFC links')}</a></section>`;
}

function loadingView() {
  return `<section class="loading-page" aria-live="polite"><div class="loading-ripple"><span></span><span></span><span></span>${icon('nfc')}</div><p class="overline">NFC CONNECTED</p><h1>${state.letterSeen ? tr('找到她的新问题了。','Another question from her.') : tr('有封信，<br>想交给你。','There’s a letter<br>for you.')}</h1><div class="loading-dots"><i></i><i></i><i></i></div><span class="micro">${tr('正在打开…','Opening…')}</span></section>`;
}
function letterView() {
  const letter = STORY_DATA.letter[lang];
  if (!state.letterOpen) return `<section class="envelope-page"><p class="overline">A LETTER FOR YOU</p><h1>${tr('给路过这里的你','For you, passing by')}</h1><button class="envelope" data-action="open-letter" aria-label="${tr('拆开父亲的信','Open the father’s letter')}"><span class="envelope-flap"></span><span class="envelope-label">${tr('想请你帮个小忙','Could you help me with something?')}</span><span class="wax-seal">${icon('heart')}</span></button><p class="hand">${tr('一位爸爸留给你的。','A dad left this for you.')}</p>${button(tr('拆开看看','Open the letter'),'open-letter','primary')}</section>`;
  return `<section class="letter-page"><div class="letter-top">${doodle('envelope')}<span>${tr('一张爸爸的便条','A NOTE FROM DAD')}</span></div><article class="letter-paper"><p class="greeting">${letter.greeting}</p><h1>${letter.title.replace(/\n/g,'<br>')}</h1>${letter.paragraphs.map((p,i) => `<p class="${i>=2&&i<=4?'dialogue':''}">${p}</p>`).join('')}<p class="signature">${letter.signature}</p></article><p class="hand fitting-bridge">${tr('这里挂着她的问题，也有几种看世界的方法。试着当一回画家、侦探或建筑师，再替我们看看吧。','Her questions are hanging here, along with a few ways to look. Try being a painter, detective or architect for a little while, and look around for us.')}</p><div class="letter-accept">${button(tr('好呀，我替你看看','All right. I’ll have a look.'),'accept-letter','primary')}</div></section>`;
}
function applyCard(code){
 if(state.busy)return;
 if(state.recording)stopRecording();
 const result=WalkJourney.select(journey,code);
 if(!result.valid){notice(tr('没有找到这张卡，请重新选择。','That card is not recognized. Please choose again.'));return;}
 journey=result.value; if(journey.task)selected=journey.task;
 state.draft=null;saveJourney();go('fitting');
}
function fittingView(){
 const role=currentRole(),q=journey.task?qBy(journey.task):null;
 return `<section class="fitting-page"><p class="overline">THE STORY FITTING ROOM</p><h1>${tr('试穿一种<br>看世界的方式。','A different way<br>to see the same street.')}</h1><p class="hand">${tr('碰一下悬挂卡片上的 NFC。也可以在这里选择；两种卡各一张，顺序不限。','Tap the NFC on a hanging card, or choose here. One role and one question, in either order.')}</p><div class="selection-receipt" aria-live="polite"><p>1. ${tr('我的身份','My role')}: <strong>${role?txt(role.name):tr('还没选','Not picked yet')}</strong></p><p>2. ${tr('我的问题','My question')}: <strong>${q?txt(q.short):tr('还没选','Not picked yet')}</strong></p></div><p class="micro">${tr('当前站点：','Current station: ')}${txt(fittingStation(journey.station).name)}</p><h2>1. ${tr('身份卡','Role cards')}</h2><div class="role-deck">${FITTING_DATA.roles.map(r=>`<button class="role-card ${r.id===journey.role?'picked':''}" data-card="${r.code}" aria-pressed="${r.id===journey.role}"><small>${r.code}</small><strong>${txt(r.name)}</strong><span>${txt(r.method)}</span></button>`).join('')}</div><h2>2. ${tr('问题卡','Question cards')}</h2><div class="task-deck">${questions.map((item,i)=>`<button class="task-card ${item.id===journey.task?'picked':''}" data-card="${FITTING_DATA.tasks[i].code}" aria-pressed="${item.id===journey.task}">${doodle(item.id)}<small>${FITTING_DATA.tasks[i].code}</small><strong>${txt(item.q)}</strong>${['tree','light'].includes(item.id)?`<span class="micro">${item.id==='tree'?tr('圣诞季，附近有树时选择','Seasonal · when Christmas trees are nearby'):tr('傍晚选择；白天请换一个问题','Choose at dusk; choose another question in daylight')}</span>`:''}</button>`).join('')}</div>${role&&q?`<article class="combined-task"><p class="overline">${tr('这次的观察邀请','YOUR INVITATION')}</p><h2>${txt(q.q)}</h2><p>${txt(role.hints[q.id]||role.method)}</p><p class="micro">${txt(q.time)}</p></article>`:`<p class="hand">${tr('再选一张，就可以带着问题出发了。','Pick one of each to take a question with you.')}</p>`}${button(tr('把这个问题带走','Take this question with me'),'start-walk','primary',WalkJourney.ready(journey)?'':'disabled')}</section>`;
}
function clueView(q) {
  return `<section class="clue-page tone-${q.id}"><div class="clue-location">${icon('nfc')}<span>${txt(q.place)}</span></div><div class="clue-drawing">${doodle(q.id)}<span>${tr('咦？','Hmm?')}</span></div><article class="clue-note">${currentRole()?`<p class="role-ribbon">${tr("今天试穿","TRYING ON")}: ${txt(currentRole().name)}</p>`:""}<p class="overline">${tr('她想问你','SHE’S WONDERING')}</p><h1>${txt(q.q)}</h1>${currentRole()?`<p class="method-note">${txt(currentRole().hints[q.id]||currentRole().method)}</p>`:""}${txt(q.hint)?`<p class="hint">${txt(q.hint)}</p>`:''}<div class="time-label">${txt(q.time)}</div></article><p class="clue-walk hand">${tr('先把手机收起来，四处瞧瞧。<br>发现后就地提交，不用走回装置。','Tuck your phone away and have a look.<br>Send your discovery from wherever you find it.')}</p>${button(icon('camera') + tr('拍照或从相册选择','Take or choose a photo'),'native-camera','primary')}<button class="text-button" data-go="upload/${q.id}">${tr('想用文字或声音告诉她','Share with words or sound')}</button><button class="text-button" data-go="fitting">${tr("换个身份或问题","Change my role or question")}</button><button class="text-button" data-go="camera/${q.id}">${tr("课堂演示：用一张示例照片","Class demo: use a sample photo")}</button><button class="small-map-link" data-go="map">${icon('map')}${tr('看看附近还有哪些问题','Other questions nearby')}</button></section>`;
}
function cameraView(q) {
  return `<section class="camera-page"><div class="camera-top"><button class="icon-button" data-go="clue/${q.id}" aria-label="${tr('关闭相机','Close camera')}">${icon('close')}</button><span>${tr('模拟取景 · 作者实拍照片','SIMULATED CAMERA · FIELD PHOTO')}</span></div><div class="viewfinder"><img src="${photo(q.samplePhoto)}" alt="${tr('模拟相机中的示例景物','Sample scene in the simulated camera')}"><div class="viewfinder-lines"></div><div class="focus-box"></div><p>${txt(q.short)}</p><div class="camera-flash"></div></div><div class="camera-controls"><p>${tr('按快门，拍下这个示例。','Press the shutter to capture the example.')}</p><div class="shutter-row"><button class="camera-option" data-action="library">${icon('album')}<span>${tr('相册','Photos')}</span></button><button class="shutter" data-action="shutter" aria-label="${tr('拍下这张示例照片','Capture the example photo')}"><span></span></button><button class="camera-option" data-action="native-camera">${icon('camera')}<span>${tr('手机相机','Real camera')}</span></button></div><p class="camera-footnote">${tr('取景画面为演示素材；“手机相机”可拍自己的照片。','The viewfinder shows a sample. “Real camera” opens your own camera.')}</p></div></section>`;
}
function uploadView(q) {
  const d = ensureDraft(q.id);
  return `<section class="upload-page"><p class="overline">BRING IT BACK</p><h1>${tr('把这件新鲜事，<br>捎给她。','Send her<br>your little discovery.')}</h1><p class="upload-question">${txt(q.q)}</p><div class="capture-preview">${d.image ? `<img src="${esc(d.image)}" alt="${tr('准备分享的照片','Photo to share')}"><div class="preview-bottom"><span class="${d.simulated?'demo-badge':'micro'}">${d.simulated?tr('模拟拍摄 · 作者实拍','SIMULATED CAPTURE · AUTHOR’S PHOTO'):tr('你选的照片','YOUR PHOTO')}</span><button class="text-button small" data-action="retake">${tr('重拍','Retake')}</button></div>` : `<button class="empty-photo" data-action="camera">${icon('camera')}<span>${tr('拍一张照片','Take a photo')}</span></button>`}</div><label class="field-label" for="caption">${tr('想跟她说什么？','What would you tell her?')}<small>${tr('选填','optional')}</small></label><textarea id="caption" maxlength="1000" placeholder="${tr('它像什么？你为什么停下来？','What does it remind you of? What made you stop?')}">${esc(d.text)}</textarea><div class="audio-row"><button class="audio-button" data-action="record">${icon('mic')}<span>${state.recording?tr('停止录音','Stop recording'):tr('录一小段','Record a little')}</span></button><button class="audio-button" data-action="audio-file">${tr('添加录音','Add audio')}</button><span id="record-status" class="micro" role="status">${state.recording?tr('正在录音…','Recording…'):''}</span></div>${d.audio?`<div class="audio-preview"><audio controls src="${esc(d.audio)}"></audio><button class="text-button small" data-action="remove-audio">${tr('移除','Remove')}</button></div>`:''}${!d.simulated?`<label class="share-consent"><input id="share-consent" type="checkbox" ${d.consent?'checked':''}><span>${tr('我同意把照片、文字或声音公开在相册和站点屏幕。未勾选则仅保存在本机。','I agree to show my photo, words or audio in the public album and station display. Leave unchecked to keep it on this device.')}</span></label>`:`<p class="save-hint">${d.simulated?tr('这是模拟发现，会加入本机演示相册。','This simulated discovery will join the demo album on this device.'):tr('演示模式：这次分享保存在这台设备上。','Demo mode: this contribution stays on this device.')}</p>`}${!StoryStore.isShared()&&!d.simulated?`<p class="save-hint">${tr('尚未连接共享服务：本次只保存在这台设备，不会传到公共屏幕。','Shared storage is not connected. This discovery will stay on this device and will not reach the public display.')}</p>`:''}<p id="form-error" class="form-error" role="alert"></p>${button(state.busy?tr('正在捎过去…','Sending…'):tr('把我的发现寄回去','Send my discovery back'),'publish','primary',state.busy?'disabled':'')}<button class="text-button" data-action="library">${tr('也可以从相册换一张','Or choose another photo')}</button></section>`;
}
function thanksView(){
 const p=state.last,q=qBy(p?.qid||selected);
 return `<section class="thanks-page"><div class="delivered-stamp">${icon('check')}<span>${tr('这一趟，完成了','YOUR LITTLE WALK IS COMPLETE')}</span></div>${doodle('envelope')}<h1>${tr('谢谢你，今晚<br>我有故事可以讲了。','Thank you. Tonight,<br>I have a story to tell.')}</h1><p class="micro">${tr('—— 故事里的爸爸','— The dad in our story')}</p>${p?`<article class="sent-photo"><p class="overline">${roleLabel(p.roleId)}</p><h2>${txt(q.q)}</h2>${p.image?`<img src="${esc(p.image)}" alt="${tr('我的发现','My discovery')}">`:''}<p>${esc(p.text||tr('一个被留意到的小发现。','One small thing, noticed.'))}</p>${p.audio?`<audio controls src="${esc(p.audio)}"></audio>`:''}</article>`:''}<p class="receipt-label">${p?.scope==='shared'?tr('已加入这个站点的公开收集，也会进入屏幕轮播。你不用返回。','Added to this station’s public collection and display rotation. You don’t need to return.'):p?.persisted===false?tr('仅留在当前会话；浏览器未能持久保存。请保存回答卡。','This session only; browser storage failed. Save your answer card.'):tr('已保存在本机；没有上传到公共屏幕。','Saved on this device; not sent to the public display.')}</p><div class="next-choices">${p?button(tr('保存我的回答卡','Save my answer card'),'download-receipt','primary'):''}${button(tr('看看大家的发现','See everyone’s discoveries'),'album','paper')}<button class="text-button" data-go="end">${tr('今天先到这里','Finish for today')}</button></div><p class="hand">${tr('下次路过，再来看看新的发现吧。','Next time you pass, see what someone else noticed.')}</p></section>`;
}

function selectMapStation(id){
 mapStation=id;stationMapMode='local';render({keepScroll:true});
 const screen=$('#screen'),heading=$('#selected-station-map-title');
 if(heading)screen.scrollTop=Math.max(0,screen.scrollTop+heading.getBoundingClientRect().top-screen.getBoundingClientRect().top-12);
}
function mapView(){
 const station=fittingStation(mapStation),url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(station.area);
 const regionCenters={"washington-square":[-73.9976,40.7308955],"soho":[-73.9987505,40.72288],"east-village":[-73.9873613,40.7292688],"chelsea":[-74.0015283,40.7464906],"dumbo":[-73.990118,40.7029052],"williamsburg":[-73.95345,40.714622],"long-island-city":[-73.9484995,40.7455316]};
 const center=regionCenters[station.id];
 const halfWidth=station.id==='washington-square'?0.004:0.009,halfHeight=station.id==='washington-square'?0.003:0.006;
 const bbox=center?[center[0]-halfWidth,center[1]-halfHeight,center[0]+halfWidth,center[1]+halfHeight].map(v=>v.toFixed(6)).join(','):'';
 const regionURL='https://www.openstreetmap.org/export/embed.html?bbox='+encodeURIComponent(bbox)+'&layer=mapnik';
 const regionMap=station.id==='tandon'?mapDrawing():`<iframe title="${esc(txt(station.name))} ${tr('区域地图','area map')}" src="${regionURL}" style="width:100%;height:410px;border:0;display:block"></iframe>`;
 return `<section class="map-page"><p class="overline">FITTING ROOMS ACROSS NEW YORK</p><h1>${tr('下一次，在哪儿<br>换个视角？','Where will you<br>try another view?')}</h1><p>${tr('每个站点都装着许多身份和问题。Tandon 是当前演示站，其他区域为规划地点，安装地址尚未确定。','Each fitting room holds many roles and questions. Tandon is our demo station; other neighborhoods are planned, with exact installation addresses still to be decided.')}</p><div class="station-map-tabs"><button data-city-map="local" aria-pressed="${stationMapMode==='local'}">${tr('所选站点区域','Selected room area')}</button><button data-city-map="city" aria-pressed="${stationMapMode==='city'}">${tr('纽约总览','New York overview')}</button></div><h2 id="selected-station-map-title" style="font:24px/1.4 var(--hand);margin:12px 0">${stationMapMode==='city'?tr('纽约总览','New York overview'):txt(station.name)}</h2><div id="station-map-local" class="map-paper" ${stationMapMode==='city'?'hidden':''}>${regionMap}</div><div id="station-map-city" ${stationMapMode==='local'?'hidden':''}><iframe title="New York geographic overview" src="https://www.openstreetmap.org/export/embed.html?bbox=-74.025%2C40.680%2C-73.920%2C40.780&layer=mapnik" style="width:100%;height:410px;border:0;display:block"></iframe></div><p class="micro">${tr('地图随下方站点切换。规划区域不是装置的精确安装位置。Tandon 街区图可离线查看，其他区域地图需联网。','The map follows your room selection. Planned areas are not exact installation locations. Tandon streets are available offline; other area maps require internet.')}</p><a href="${esc(url)}" target="_blank" rel="noopener">${tr('地图未加载？在外部地图查看所选区域','Map not loading? Open the selected area in Maps')}</a><p class="micro">© OpenStreetMap contributors · ODbL</p><div class="station-list">${FITTING_STATIONS.map(st=>`<button class="station-choice ${st.id===station.id?'picked':''}" data-map-point="${st.id}"><strong>${txt(st.name)}</strong><span>${st.status==='test'?tr('主要演示站 · 校园区域示意','MAIN DEMO · CAMPUS AREA'):tr('规划站点 · 安装地址待定','PLANNED · EXACT ADDRESS TBD')}</span></button>`).join('')}</div><article class="combined-task"><h2>${txt(station.name)}</h2><p>${tr('一个 fitting room，许多观察的可能。','One fitting room. Many ways to look.')}</p><p class="micro">${station.status==='test'?tr('以下可模拟本站的选卡体验；地图点是校园区域示意，不代表已安装装置。','Preview card selection here. The marker represents the campus area, not an installed room.'):tr('仅预览规划站点。地址和该站专属卡片尚待确认；暂使用同一组演示卡。','Preview only. Address and local card deck are pending; the shared demo deck is used for now.')}</p><button class="button primary" data-enter-station="${station.id}">${tr('预览这个站点的卡片','Preview this room’s cards')}</button><a href="${esc(url)}" target="_blank" rel="noopener">${tr('在地图中查看区域','View the neighborhood in Maps')}</a></article></section>`;
}
function samplePosts() {
  return questions.map((q,i)=>({id:'sample-'+q.id,qid:q.id,stationId:'tandon',image:photo(q.samplePhoto),audio:'',text:txt(q.answer),simulated:true,example:true,scope:'example',createdAt:'2026-12-05T17:00:00Z'}));
}
function allPosts() { return [...state.feed.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)),...samplePosts()]; }
function albumView() {
  const posts = allPosts().filter(p=>(state.filter==='all'||p.qid===state.filter)&&(state.stationFilter==='all'||p.stationId===state.stationFilter));
  return `<section class="album-page"><div class="album-heading"><div><p class="overline">LITTLE DISCOVERIES</p><h1>${tr('他们也停下来看了看。','Someone else<br>stopped to look, too.')}</h1></div><button class="icon-button" data-action="refresh-feed" aria-label="${tr('刷新相册','Refresh album')}">${icon('refresh')}</button></div><p class="album-context">${StoryStore.isShared()?tr('共享相册 · 真实分享与演示示例分开标注。','Shared album · live contributions and examples are labeled separately.'):tr('演示相册 · 预置图片为模拟分享；你的发布保存在本机。','Demo album · preloaded shares are simulated; your posts stay on this device.')}</p>${state.feedOffline?`<p class="offline-banner">${tr('暂时连不上共享相册，先展示本机记录和示例。','The shared album is offline. Showing saved local posts and examples.')}</p>`:''}<label class="station-filter-label">${tr('查看站点','View station')}<select id="phone-station-filter"><option value="all">${tr('全部站点','All rooms')}</option>${FITTING_STATIONS.map(st=>`<option value="${st.id}" ${state.stationFilter===st.id?'selected':''}>${txt(st.name)}</option>`).join('')}</select></label><div class="album-filters"><button data-filter="all" class="${state.filter==='all'?'active':''}" aria-pressed="${state.filter==='all'}">${tr('全部','All')}</button>${questions.map(q=>`<button data-filter="${q.id}" class="${state.filter===q.id?'active':''}" aria-pressed="${state.filter===q.id}">${txt(q.name)}</button>`).join('')}</div>${state.feedBusy?`<p class="micro feed-loading" role="status">${tr('正在翻开相册…','Opening the album…')}</p>`:''}<div class="mobile-gallery">${posts.map(p=>`<button class="album-card" data-post="${p.id}">${p.image?`<img src="${esc(p.image)}" alt="${esc(p.text||txt(qBy(p.qid).name))}" loading="lazy">`:`<span class="sound-card">${icon(p.audio?'mic':'clue')}</span>`}<span class="card-caption">${esc(p.text||tr('用声音留下的发现','A little discovery in sound'))}</span><span class="post-badge ${p.simulated?'is-demo':''}">${p.example?tr('模拟分享 · 作者实拍','SIMULATED SHARE · FIELD PHOTO'):p.simulated?tr('我的模拟发现','MY SIMULATED DISCOVERY'):p.scope==='shared'?tr('附近的新分享','NEIGHBORHOOD SHARE'):tr('我的发现 · 仅本机','MY DISCOVERY · THIS DEVICE')}</span></button>`).join('')}</div><p class="album-end hand">${tr('同一条路，每个人看见的都不一样。','The same street. Something different for everyone.')}</p></section>`;
}
function endView() {
  return `<section class="end-page">${doodle('sun')}<p class="overline">SEE YOU ON THE WAY</p><h1>${tr('那就，<br>慢慢走呀。','Well then,<br>take your time.')}</h1><p class="hand">${tr('谢谢你帮这个忙。<br>要赶路就快去忙，有空再慢慢逛。<br>遇到别的好玩事，也别错过了。','Thanks for helping.<br>If you have somewhere to be, off you go.<br>Keep an eye out along the way.')}</p>${button(tr('翻翻附近的发现','Look through nearby discoveries'),'album','paper')}<button class="text-button" data-action="restart">${tr('重新演示一次','Replay the experience')}</button></section>`;
}
function render(options = {}) {
  clearTimeout(state.loadingTimer);
  const route = (location.hash.slice(1)||'tap').split('/');
  const page = ['tap','loading','letter','fitting','clue','camera','upload','thanks','map','album','end'].includes(route[0]) ? route[0] : 'tap';
  state.route=page; state.qid=qBy(route[1]||selected).id;
  const q=qBy(state.qid);
  if(['clue','camera','upload'].includes(page)){journey.task=q.id;saveJourney();if(!currentRole()){go('fitting');return;}}
  if (['clue','camera','upload'].includes(page)) selected=q.id;
  if (['camera','upload'].includes(page)) {state.captureQid=q.id;ensureDraft(q.id);}
  if (page !== 'upload' && state.recording) stopRecording();
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  document.title=txt(STORY_DATA.name)+' · '+tr('手机交互原型','Phone prototype');
  appChrome(page); closeSheet(false);
  $('#screen').dataset.page=page;
  const views={tap:tapView,loading:loadingView,letter:letterView,fitting:fittingView,clue:()=>clueView(q),camera:()=>cameraView(q),upload:()=>uploadView(q),thanks:thanksView,map:mapView,album:albumView,end:endView};
  const y=$('#screen').scrollTop;
  $('#screen').innerHTML=views[page]();
  $('#screen').scrollTop=options.keepScroll?y:0;
  if(page==='loading')state.loadingTimer=setTimeout(()=>go((state.letterSeen?'fitting':'letter')),STORY_DATA.nfcDelayMs);
  if(page==='album'&&!state.feedLoaded&&!state.feedBusy)loadFeed();
}
async function loadFeed() {
  state.feedBusy=true;
  const result=await StoryStore.list();
  state.feed=result.posts;state.feedOffline=result.offline;state.feedLoaded=true;state.feedBusy=false;
  if(state.route==='album')render({keepScroll:true});
}
function sheet(html) {
  state.sheetFocus=document.activeElement;
  $('#sheet-root').innerHTML=`<div class="sheet-dimmer" data-action="close-sheet"></div><section class="bottom-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><button class="icon-button sheet-close" data-action="close-sheet" aria-label="${tr('关闭','Close')}">${icon('close')}</button>${html}</section>`;
  $('#screen').inert=true;$('#app-header').inert=true;$('#tabbar').inert=true;
  $('.sheet-close').focus();
}
function closeSheet(restore=true) {
  $('#sheet-root').innerHTML='';$('#screen').inert=false;$('#app-header').inert=false;$('#tabbar').inert=false;
  if(restore&&state.sheetFocus?.isConnected)state.sheetFocus.focus();
}
function infoSheet() {
  sheet(`<p class="overline">ABOUT THIS WALK</p><h2 id="sheet-title">${tr('这是一次小小的散步邀请。','An invitation to a little walk.')}</h2><p>${tr('父亲和女儿是故事里的角色。六个问题来自附近的实地观察，没有标准答案。','The dad and girl are fictional. Six questions grew from observations nearby; there are no right answers.')}</p><p>${tr('当前是课堂交互原型：NFC 与取景画面可模拟，也可以使用自己的照片、录音或文字。地图依据真实地理数据绘制；点位代表 fitting room 的区域，不代表单张问题卡。Tandon 用于演示，其他站点为规划。','This class prototype simulates NFC and a camera view. You can also use your own photo, audio or text. Map markers represent fitting room areas, each with many cards. Tandon is the demo; other rooms are planned.')}</p><p>${StoryStore.isShared()?tr('已配置共享相册。只有确认愿意公开的真实发现会上传；模拟投稿留在本机。','The shared album is connected. Real discoveries are uploaded only with consent; simulated posts stay on this device.'):tr('演示相册包含作者实拍与模拟分享；你的投稿保存在这台设备，不会自动同步到其他人的手机。','The demo album includes field photos and simulated shares. Your posts stay on this device and do not automatically sync to other phones.')}</p><p><a href="display.html" target="_blank" rel="noopener">${tr('打开 iPad 站点展示页','Open the station display')}</a> · <a href="nfc-setup.html">${tr('NFC 卡片链接','NFC card links')}</a></p><p>${tr('右上角“重置”会清空这台设备的演示记录和草稿，恢复英文，并回到第一次碰 NFC 前。已上传的共享内容不会被删除。','Reset clears this device’s demo records and draft, restores English, and returns to the very first NFC step. Shared contributions are not deleted.')}</p>${button(tr('完全重置演示','Reset the demo completely'),'reset-demo','paper')}`);
}
function postSheet(id) {
  const p=allPosts().find(p=>p.id===id);if(!p)return;
  const q=qBy(p.qid);
  sheet(`<p class="overline">${p.simulated?tr('模拟分享','SIMULATED SHARE'):p.scope==='shared'?tr('附近的分享','NEIGHBORHOOD SHARE'):tr('我的本机发现','MY LOCAL DISCOVERY')}</p><h2 id="sheet-title">${txt(q.short)}</h2><p class="micro">${roleLabel(p.roleId)}</p>${p.image?`<img class="sheet-photo" src="${esc(p.image)}" alt="${esc(p.text||txt(q.name))}">`:''}<p class="hand sheet-caption">${esc(p.text||tr('一段留在路上的声音。','A little sound from the street.'))}</p>${p.audio?`<audio src="${esc(p.audio)}" controls></audio>`:''}<p class="sheet-question">${txt(q.q)}</p>${p.example?`<p class="child-reply"><small>${tr('女孩的可能回应 · 虚构','A POSSIBLE REPLY · FICTIONAL')}</small>${txt(q.response)}</p>`:''}<button class="text-button" data-action="try-question" data-qid="${q.id}">${tr('我也想看看这个问题','I’d like to try this question')}</button>`);
}
async function shutter() {
  if(state.busy)return;
  state.busy=true;$('.camera-flash')?.classList.add('flash');
  const q=qBy(state.qid);
  await new Promise(resolve=>setTimeout(resolve,260));
  state.draft={qid:q.id,roleId:journey.role,stationId:journey.station,image:photo(q.samplePhoto),audio:'',text:txt(q.answer),simulated:true,id:uuid()};
  state.busy=false;go('upload/'+q.id);
}
async function readData(file) {
  return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(file);});
}
async function setPhoto(file) {
  if(!file)return;
  if(!file.type.startsWith('image/')||file.size>15*1024*1024)return notice(tr('请选择 15 MB 以内的照片。','Choose a photo under 15 MB.'));
  const qid=state.captureQid;const url=URL.createObjectURL(file);
  try {
    const image=new Image();image.src=url;await image.decode();
    const scale=Math.min(1,1200/Math.max(image.width,image.height));
    const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    const d=ensureDraft(qid);d.image=canvas.toDataURL('image/jpeg',.83);if(d.simulated)d.text='';d.simulated=false;d.id=uuid();delete d.paths;
    go('upload/'+qid);
  } catch {notice(tr('这张照片没有读出来，请换一张。','Couldn’t read that photo. Try another.'));}
  finally {URL.revokeObjectURL(url);$('#native-camera').value='';$('#photo-library').value='';}
}
async function setAudio(file) {
  if(!file)return;
  if(!file.type.startsWith('audio/')||file.size>6*1024*1024)return notice(tr('请选择 6 MB 以内的录音。','Choose audio under 6 MB.'));
  try {ensureDraft(state.qid).audio=await readData(file);render({keepScroll:true});}catch{notice(tr('录音没有读出来，请重试。','Could not read the recording.'));}
  $('#audio-file').value='';
}
function stopRecording(){clearTimeout(state.recordTimer);if(state.record?.state==='recording')state.record.stop();state.recording=false;state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;}
async function recordAudio() {
  if(state.recording){stopRecording();return;}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return notice(tr('当前浏览器不能录音，可以添加录音文件。','Recording is unavailable here. You can add an audio file.'));
  try {
    const qid=state.qid;const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(state.route!=='upload'||state.qid!==qid){stream.getTracks().forEach(t=>t.stop());return;}
    state.stream=stream;const rec=new MediaRecorder(stream);state.record=rec;const chunks=[];
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    rec.onstop=async()=>{
      stream.getTracks().forEach(t=>t.stop());state.recording=false;clearTimeout(state.recordTimer);
      const blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});
      if(blob.size<=6*1024*1024&&blob.size&&state.draft?.qid===qid)state.draft.audio=await readData(blob);
      else if(blob.size>6*1024*1024)notice(tr('录音太大，请录短一点。','That recording is too large. Try a shorter one.'));
      if(state.route==='upload'&&state.qid===qid)render({keepScroll:true});
    };
    state.recording=true;rec.start();
    $('[data-action="record"] span').textContent=tr('停止录音','Stop recording');$('#record-status').textContent=tr('正在录音，最长 60 秒','Recording, up to 60 seconds');
    state.recordTimer=setTimeout(stopRecording,60000);
  }catch{notice(tr('没有获得麦克风权限，仍可添加录音文件或文字。','Microphone access wasn’t granted. Add audio or text instead.'));}
}
async function publish(localOnly=false) {
  if(state.busy)return;if(state.recording)return notice(tr('先停下录音，再捎回来吧。','Stop recording before sending.'));
  const d=ensureDraft(state.qid);d.text=$('#caption').value.trim();
  const error=$('#form-error');
  if(!d.image&&!d.audio&&!d.text){error.textContent=tr('一张照片、一句话或一段声音，都可以。','Add a photo, a few words or a recording.');return;}
  d.consent=Boolean($('#share-consent')?.checked);
  if(!d.consent)localOnly=true;
  state.busy=true;render({keepScroll:true});
  try {
    const post={...d,roleId:journey.role,stationId:journey.station,createdAt:new Date().toISOString()};
    // Preserve cached upload paths when retrying a failed row insert.
    if(state.draft.paths)post.paths=state.draft.paths;
    try {state.last=localOnly?await StoryStore.localSave({...post,scope:'local'}):await StoryStore.publish(post);}
    catch(e){state.draft.paths=post.paths;throw e;}
    state.feedLoaded=false;state.busy=false;state.draft=null;journey.started=false;saveJourney();try{localStorage.setItem('stories-fitting-feed-update',String(Date.now()));}catch{}go('thanks');
  }catch{
    state.busy=false;render({keepScroll:true});
    $('#form-error').innerHTML=tr('还没送出去，照片和文字都留着。请重试，或先保存到本机。','It didn’t send. Your draft is still here. Retry, or save on this device.')+` <button class="text-button small" data-action="save-local">${tr('先保存本机','Save on this device')}</button>`;
  }
}
// Full classroom reset: clear only this browser's local records, then reload without NFC query/hash.
// Reload also cancels animations, camera drafts, recordings and in-flight view updates.
async function resetDemo() {
  if(state.busy)return;
  state.busy=true;clearTimeout(state.loadingTimer);clearTimeout(state.toastTimer);
  stopRecording();document.querySelectorAll('audio').forEach(el=>el.pause());
  document.querySelectorAll('[data-action="reset-demo"]').forEach(el=>el.disabled=true);
  try {
    await StoryStore.clearLocal();
    WalkJourney.reset();
    try {localStorage.removeItem('stories-mobile-language');}catch{}
    location.replace(location.pathname);
  } catch {
    state.busy=false;render();
    notice(tr('本机记录暂时未能清空，请再试一次。','Local records could not be cleared. Please try again.'));
  }
}
document.addEventListener('click',e=>{
  const language=e.target.closest('[data-language]');if(language){if(state.recording)stopRecording();lang=language.dataset.language;saveJourney();render({keepScroll:true});return;}
  const card=e.target.closest('[data-card]');if(card){applyCard(card.dataset.card);return;}
  const city=e.target.closest('[data-city-map]');if(city){stationMapMode=city.dataset.cityMap;render({keepScroll:true});return;}
  const enter=e.target.closest('[data-enter-station]');if(enter){const id=enter.dataset.enterStation;if(id!==journey.station){journey={...journey,station:id,role:null,task:null,started:false};state.draft=null;}saveJourney();go('fitting');return;}
  const point=e.target.closest('[data-map-point]');if(point){selectMapStation(point.dataset.mapPoint);return;}
  const filter=e.target.closest('[data-filter]');if(filter){state.filter=filter.dataset.filter;render({keepScroll:true});return;}
  const post=e.target.closest('[data-post]');if(post){postSheet(post.dataset.post);return;}
  const nav=e.target.closest('[data-go]');if(nav){go(nav.dataset.go);return;}
  const control=e.target.closest('[data-action]');if(!control||control.disabled)return;
  const action=control.dataset.action;
  switch(action){
    case'tap':go('loading/'+selected);break;
    case'start-walk':if(WalkJourney.ready(journey)){journey.started=true;selected=journey.task;saveJourney();go('clue/'+selected);}break;
    case'download-receipt':downloadReceipt();break;
    case'open-letter':state.letterOpen=true;render();break;
    case'accept-letter':state.letterSeen=true;journey.letterSeen=true;saveJourney();go('fitting');break;
    case'camera':go('camera/'+state.qid);break;
    case'shutter':shutter();break;
    case'native-camera':state.captureQid=state.qid;$('#native-camera').click();break;
    case'library':$('#photo-library').click();break;
    case'audio-file':$('#audio-file').click();break;
    case'retake':go('camera/'+state.qid);break;
    case'record':recordAudio();break;
    case'remove-audio':ensureDraft(state.qid).audio='';render({keepScroll:true});break;
    case'publish':publish();break;
    case'save-local':publish(true);break;
    case'next-map':mapStation=journey.station;go('map');break;
    case'map-tap':applyCard(selected);break;
    case'album':go('album');break;
    case'info':infoSheet();break;
    case'close-sheet':closeSheet();break;
    case'try-question':selected=control.dataset.qid;go('clue/'+selected);break;
    case'refresh-feed':state.feedLoaded=false;state.feedBusy=true;render({keepScroll:true});loadFeed();break;
    case'restart':case'reset-demo':resetDemo();break;
    
  }
});
document.addEventListener('input',e=>{if(e.target.id==='caption'&&state.draft)state.draft.text=e.target.value;});
document.addEventListener('change',e=>{if(e.target.id==='phone-station-filter'){state.stationFilter=e.target.value;render({keepScroll:true});return;}if(e.target.id==='share-consent'&&state.draft)state.draft.consent=e.target.checked;});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeSheet();
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-map-point]')){e.preventDefault();selectMapStation(e.target.dataset.mapPoint);}
  if(e.key==='Tab'&&$('.bottom-sheet')){
    const nodes=[...$('.bottom-sheet').querySelectorAll('button,a,textarea,input,audio')].filter(n=>!n.disabled);
    const first=nodes[0],last=nodes[nodes.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
});
$('#native-camera').addEventListener('change',e=>setPhoto(e.target.files[0]));
$('#photo-library').addEventListener('change',e=>setPhoto(e.target.files[0]));
$('#audio-file').addEventListener('change',e=>setAudio(e.target.files[0]));
window.addEventListener('hashchange',()=>render());
window.addEventListener('pagehide',()=>{clearTimeout(state.loadingTimer);stopRecording();});
// A real tag may simply hold https://your-site/?nfc=hat (or any question id).
const entryCard=WalkJourney.entry(location.search);
if(entryCard){
 const result=WalkJourney.select(journey,entryCard);
 if(result.valid){journey=result.value;if(journey.task)selected=journey.task;saveJourney();history.replaceState(null,'',location.pathname+'#'+(journey.letterSeen?'fitting':'loading'));render();}
 else {history.replaceState(null,'',location.pathname+'#fitting');render();notice(tr('这张 NFC 卡未识别，请从下面选择。','Unknown NFC card. Please choose below.'));}
}else if(new URLSearchParams(location.search).get('entry')==='1'){history.replaceState(null,'',location.pathname+'#loading');render();}else if(!location.hash&&journey.started&&WalkJourney.ready(journey)){go('clue/'+journey.task);}else render();
window.addEventListener('storage',event=>{if(event.key===WalkJourney.key){journey=WalkJourney.read();state.letterSeen=journey.letterSeen;if(journey.task)selected=journey.task;lang=journey.language;history.replaceState(null,'',location.pathname+'#'+(journey.letterSeen?(journey.started?'clue/'+selected:'fitting'):'tap'));render();}});
window.addEventListener('pageshow',event=>{if(event.persisted){journey=WalkJourney.read();state.letterSeen=journey.letterSeen;render();}});
