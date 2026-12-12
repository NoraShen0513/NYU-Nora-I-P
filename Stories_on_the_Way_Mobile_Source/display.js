/* Shared station screen: slideshow and interactive album use the same public collection. */
let displayLang=new URLSearchParams(location.search).get('lang')==='zh'?'zh':'en';
const dtr=(zh,en)=>displayLang==='zh'?zh:en,dtxt=v=>Array.isArray(v)?v[displayLang==='zh'?0:1]:v;
const descape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const requestedDisplayStation=new URLSearchParams(location.search).get('station');
let displayStation=FITTING_STATIONS.some(s=>s.id===requestedDisplayStation)?requestedDisplayStation:'tandon';
let collection=[],displayPosts=[],displayIndex=0,displayPaused=true,displayOffline=false,displayLoading=true,displayBusy=false,lastDisplayUpdate='',lastDisplaySignature='',displayMode='slideshow',openPostId=null,dialogFocus=null;
let showAuthorExamples=true,currentSlideId='intro',displayRotationTimer=null;
try{const prefs=JSON.parse(localStorage.getItem('stories-display-controls-v1')||'{}');displayPaused=prefs.auto!==true;showAuthorExamples=prefs.examples!==false;}catch{}
function saveDisplayControls(){try{localStorage.setItem('stories-display-controls-v1',JSON.stringify({auto:!displayPaused,examples:showAuthorExamples}));}catch{}}
function authorExamples(){return STORY_DATA.questions.map(q=>({id:'author-example-'+q.id,qid:q.id,stationId:'tandon',image:`assets/${q.samplePhoto}.webp`,text:dtxt(q.answer),simulated:true,example:true}));}
function postWords(p){return p.example?dtxt(STORY_DATA.questions.find(q=>q.id===p.qid)?.answer||p.text):p.text;}
function displayIntro(){return `<section class="display-intro"><p class="overline">THE STORY FITTING ROOM</p><h1>${dtr('同一条街，<br>换一种看法。','The same street.<br>A different pair of eyes.')}</h1><p class="hand">${dtr('一位爸爸回答不上女儿关于附近的问题。你愿意替他们看看吗？','A dad couldn’t answer his daughter’s questions about their neighborhood. Could you look around for them?')}</p><ol><li>${dtr('试穿一个身份：扫码或碰身份卡。','Try on a role: scan or tap a role card.')}</li><li>${dtr('带走一个问题：扫码或碰问题卡。','Take a question: scan or tap a question card.')}</li><li>${dtr('在附近发现后，就地用手机寄回来。','Notice something nearby. Send it back on your phone.')}</li></ol><p>${dtr('不必返回；经你同意，发现会加入这里的屏幕。','No need to return. With your permission, your discovery joins this display.')}</p></section>`;}
function postTitle(p){return dtxt(STORY_DATA.questions.find(q=>q.id===p.qid)?.short||['小发现','A little discovery']);}
function postDetails(p){return `<section class="display-story"><div class="display-photo">${p.image?`<img src="${descape(p.image)}" alt="${descape(p.text||postTitle(p))}">`:`<p class="hand">${dtr('一段留在路上的话','A few words from the street')}</p>`}</div><article><p class="overline">${p.example?dtr('作者实拍示例 · 非用户投稿','AUTHOR EXAMPLE · NOT A SUBMISSION'):dtr('有人停下来看了看','SOMEONE STOPPED TO LOOK')}</p><h1>${descape(postTitle(p))}</h1><p class="hand">${descape(postWords(p))}</p>${p.example?'':`<p>${dtr('试穿的身份','Trying on')}: ${descape(dtxt(FITTING_DATA.roles.find(r=>r.id===p.roleId)?.name||['自由观察','Open looking']))}</p>`}<p>${descape(dtxt(fittingStation(p.stationId).name))}</p>${p.createdAt?`<p class="micro">${descape(new Date(p.createdAt).toLocaleString(displayLang==='zh'?'zh-CN':'en-US'))}</p>`:''}${p.audio?`<audio controls src="${descape(p.audio)}"></audio>`:''}<p class="micro">${dtr('父亲和女儿是虚构角色。公开内容来自贡献者。','The dad and daughter are fictional. Public contributions belong to their contributors.')}</p></article></section>`;}
function tileGrid(posts){return `<div class="display-grid">${posts.map(p=>`<button class="display-tile" data-display-post="${descape(p.id)}">${p.image?`<img loading="lazy" src="${descape(p.image)}" alt="${descape(postWords(p)||postTitle(p))}">`:`<span class="tile-words">${p.audio?'♪':'✎'}</span>`}<strong>${descape(postTitle(p))}</strong><span>${descape(postWords(p)||dtr('听听这个发现','Listen to this discovery'))}</span><small>${p.example?dtr('作者实拍示例 · 非用户投稿','AUTHOR EXAMPLE · NOT A SUBMISSION'):descape(dtxt(fittingStation(p.stationId).name))}</small></button>`).join('')}</div>`;}
function gallery(){
 const publicPosts=displayPosts.filter(p=>!p.example),examples=displayPosts.filter(p=>p.example);
 return `<section class="display-album"><h1>${dtr('大家带回来的发现','Discoveries brought back')}</h1><p>${publicPosts.length} ${dtr('条投稿','contributions')}${displayOffline?' · '+dtr('离线保留内容，可能不完整','Offline collection; may be incomplete'):''}</p>${!publicPosts.length?`<p class="hand">${displayLoading?dtr('正在翻开相册…','Opening the album…'):dtr('这个站点还没有收到投稿。','No contributions for this room yet.')}</p>`:tileGrid(publicPosts)}${examples.length?`<section class="author-example-section"><h2>${dtr('出发前，看看我的小发现','A few discoveries from my own walk')}</h2><p>${dtr('Nora 在 Tandon 周边拍摄的照片。作为项目示例展示，不计入参与者投稿。','Photos Nora took around Tandon. These are project examples, not participant submissions.')}</p>${tileGrid(examples)}</section>`:''}</section>`;
}
function renderDisplay(){
 document.documentElement.lang=displayLang==='zh'?'zh-CN':'en';
 displayPosts=[...collection,...(showAuthorExamples?authorExamples():[])].filter(p=>displayStation==='all'||p.stationId===displayStation);
 const shared=StoryStore.isShared();
 document.querySelector('#display-status').textContent=shared?(displayLoading?dtr('正在连接共享收集…','Connecting to shared collection…'):displayOffline?dtr('连接中断，保留上次成功读取的内容。','Offline · keeping the last successfully loaded collection.'):dtr('共享收集 · 每 8 秒检查 · 更新于 ','Shared collection · checks every 8s · updated ')+lastDisplayUpdate):dtr('本机演示模式：不会跨设备同步。作者示例单独标注。','LOCAL DEMO: no cross-device sync. Author examples are labeled.');
 const pinnedIndex=displayPosts.findIndex(p=>p.id===currentSlideId);
 const idx=pinnedIndex<0?0:pinnedIndex+1,post=idx?displayPosts[idx-1]:null;displayIndex=idx;if(!post)currentSlideId='intro';
 const signature=JSON.stringify([displayLang,displayMode,displayStation,displayMode==='album'?displayPosts:[idx,post]]);
 if(signature!==lastDisplaySignature){
  const main=document.querySelector('#display-content');const scrollY=window.scrollY;
  main.innerHTML=displayMode==='album'?gallery():post?postDetails(post):displayIntro();lastDisplaySignature=signature;
  if(displayMode==='album')window.scrollTo(0,scrollY);
 }
 document.querySelector('#display-album').textContent=displayMode==='album'?dtr('返回轮播','Back to slideshow'):dtr('发现相册','Open album');
 document.querySelector('#display-auto').checked=!displayPaused;
 document.querySelector('#display-auto-label').textContent=dtr('自动轮播','Auto-play');
 document.querySelector('#display-examples').checked=showAuthorExamples;
 document.querySelector('#display-examples-label').textContent=dtr('显示作者示例','Show author examples');
 document.querySelector('#display-prev').textContent=dtr('上一张','Previous');
 document.querySelector('#display-next').textContent=dtr('下一张','Next');
 document.querySelector('#display-prev').disabled=document.querySelector('#display-next').disabled=displayMode==='album'||!displayPosts.length;
 document.querySelector('#display-play-state').textContent=displayMode==='album'?dtr('浏览相册中 · 自动轮播暂时停止','Browsing album · slideshow suspended'):displayPaused?dtr('手动展示 · 点击前后翻看','Manual · use Previous / Next'):dtr('自动轮播中 · 每张 12 秒','Auto-play · 12 seconds per slide');
 const select=document.querySelector('#display-station');
 const options=`<option value="all">${dtr('全部站点','All rooms')}</option>`+FITTING_STATIONS.map(s=>`<option value="${s.id}">${descape(dtxt(s.name))}</option>`).join('');
 if(select.dataset.language!==displayLang){select.innerHTML=options;select.dataset.language=displayLang;}
 select.value=displayStation;select.setAttribute('aria-label',dtr('筛选站点','Filter by room'));
 document.querySelector('#display-step').textContent=displayMode==='album'?dtr('点开一件发现，看看它的故事。','Open a discovery to explore its story.'):idx?`${idx} / ${displayPosts.length}`:dtr('如何参与','HOW TO JOIN');
 const join=document.querySelector('#join-link');join.textContent=dtr('扫码或碰卡，用自己的手机参与','Scan or tap a card to join on your phone');join.href='index.html?station='+encodeURIComponent(displayStation==='all'?'tandon':displayStation)+'&entry=1';
}
async function refreshDisplay(){
 if(displayBusy)return;displayBusy=true;
 try{const result=await StoryStore.list();displayOffline=result.offline;
  if(StoryStore.isShared()){if(!result.offline){collection=result.posts.filter(p=>p.scope==='shared');lastDisplayUpdate=new Date().toLocaleTimeString();}}
  else{collection=result.posts.filter(p=>p.consent&&!p.simulated);}
 }catch{displayOffline=true;}finally{displayBusy=false;displayLoading=false;renderDisplay();}
}
function closeDisplayPost(){const d=document.querySelector('#display-dialog');d.close();d.querySelector('#display-detail').innerHTML='';openPostId=null;if(dialogFocus?.isConnected)dialogFocus.focus();scheduleDisplayRotation();}
function renderDisplayDialog(){const p=displayPosts.find(p=>p.id===openPostId);if(!p)return;document.querySelector('#display-detail').innerHTML=postDetails(p);document.querySelector('#display-close').textContent=dtr('关闭，返回相册','Close and return to album');document.querySelector('#detail-prev').textContent=dtr('上一张','Previous');document.querySelector('#detail-next').textContent=dtr('下一张','Next');document.querySelector('#detail-position').textContent=`${displayPosts.findIndex(p=>p.id===openPostId)+1} / ${displayPosts.length}`;}
function openDisplayPost(id){if(!displayPosts.some(p=>p.id===id))return;dialogFocus=document.activeElement;openPostId=id;const d=document.querySelector('#display-dialog');renderDisplayDialog();d.showModal();document.querySelector('#display-close').focus();}
function moveDetail(delta){const index=displayPosts.findIndex(p=>p.id===openPostId);if(index<0||!displayPosts.length)return;openPostId=displayPosts[(index+delta+displayPosts.length)%displayPosts.length].id;renderDisplayDialog();}
function advanceDisplay(delta,manual=false){
 if(displayMode!=='slideshow'||openPostId)return;
 if(manual){displayPaused=true;saveDisplayControls();scheduleDisplayRotation();}
 const slides=['intro',...displayPosts.map(p=>p.id)],index=Math.max(0,slides.indexOf(currentSlideId));
 currentSlideId=slides[(index+delta+slides.length)%slides.length];renderDisplay();
}
function scheduleDisplayRotation(){clearInterval(displayRotationTimer);if(!displayPaused)displayRotationTimer=setInterval(()=>{if(displayMode==='slideshow'&&!openPostId&&![...document.querySelectorAll('audio')].some(a=>!a.paused))advanceDisplay(1);},12000);}
document.querySelector('#display-en').onclick=()=>{displayLang='en';renderDisplay();};
document.querySelector('#display-zh').onclick=()=>{displayLang='zh';renderDisplay();};
document.querySelector('#display-auto').onchange=e=>{displayPaused=!e.target.checked;saveDisplayControls();scheduleDisplayRotation();renderDisplay();};
document.querySelector('#display-examples').onchange=e=>{showAuthorExamples=e.target.checked;saveDisplayControls();renderDisplay();};
document.querySelector('#display-prev').onclick=()=>advanceDisplay(-1,true);
document.querySelector('#display-next').onclick=()=>advanceDisplay(1,true);
document.querySelector('#detail-prev').onclick=()=>moveDetail(-1);
document.querySelector('#detail-next').onclick=()=>moveDetail(1);
document.querySelector('#display-album').onclick=()=>{displayMode=displayMode==='album'?'slideshow':'album';renderDisplay();window.scrollTo(0,0);};
document.querySelector('#display-station').onchange=e=>{displayStation=e.target.value;displayIndex=0;currentSlideId='intro';renderDisplay();};
document.querySelector('#display-content').onclick=e=>{const b=e.target.closest('[data-display-post]');if(b)openDisplayPost(b.dataset.displayPost);};
document.querySelector('#display-close').onclick=closeDisplayPost;
document.querySelector('#display-dialog').addEventListener('cancel',e=>{e.preventDefault();closeDisplayPost();});
setInterval(refreshDisplay,8000);
scheduleDisplayRotation();
document.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,select,textarea,audio'))return;e.preventDefault();if(openPostId)moveDetail(e.key==='ArrowLeft'?-1:1);else advanceDisplay(e.key==='ArrowLeft'?-1:1,true);});
window.addEventListener('storage',e=>{if(e.key==='stories-fitting-feed-update')refreshDisplay();});
renderDisplay();refreshDisplay();
