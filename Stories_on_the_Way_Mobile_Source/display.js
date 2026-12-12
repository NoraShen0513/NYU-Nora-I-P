/* Display polls public contributions every 8 seconds. Intro / image every 12s.
 * No fabricated posts appear in shared mode, even when the network is down. */
let displayLang=new URLSearchParams(location.search).get('lang')==='zh'?'zh':'en';
const dtr=(zh,en)=>displayLang==='zh'?zh:en,dtxt=v=>Array.isArray(v)?v[displayLang==='zh'?0:1]:v;
const descape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let displayPosts=[],displayIndex=0,displayPaused=false,displayOffline=false,displayLoading=true,displayBusy=false,lastDisplayUpdate='',lastDisplaySignature='';
const displayStation=new URLSearchParams(location.search).get('station')||FITTING_DATA.station;
function displayIntro(){return `<section class="display-intro"><p class="overline">THE STORY FITTING ROOM</p><h1>${dtr('同一条街，<br>换一种看法。','The same street.<br>A different pair of eyes.')}</h1><p class="hand">${dtr('一位爸爸回答不上女儿关于附近的问题。你愿意替他们看看吗？','A dad couldn’t answer his daughter’s questions about their neighborhood. Could you look around for them?')}</p><ol><li>${dtr('试穿一个身份：碰身份卡。','Try on a role: tap a role card.')}</li><li>${dtr('带走一个问题：碰任务卡。','Take a question: tap a question card.')}</li><li>${dtr('在附近发现后，就地用手机寄回来。','Notice something nearby. Send it back on your phone.')}</li></ol><p>${dtr('不必返回；经你同意，发现会加入这里的屏幕。','No need to return. With your permission, your discovery joins this display.')}</p></section>`;}
function renderDisplay(){
 document.documentElement.lang=displayLang==='zh'?'zh-CN':'en';
 const shared=StoryStore.isShared(),has=displayPosts.length;
 document.querySelector('#display-status').textContent=shared?(displayLoading?dtr('正在连接共享收集…','Connecting to shared collection…'):displayOffline?dtr('连接中断，保留上次成功读取的内容。','Offline · keeping the last successfully loaded collection.'):dtr('共享收集 · 约每 8 秒检查新发现 · 更新于 ','Shared collection · checks every 8s · updated ')+lastDisplayUpdate):dtr('本机演示模式：示例不是用户投稿，不会跨设备同步。','LOCAL DEMO: examples are not participant submissions. No cross-device sync.');
 const idx=displayIndex%(has+1),post=idx?displayPosts[idx-1]:null;
 const signature=JSON.stringify([displayLang,idx,post]);
 if(signature!==lastDisplaySignature){document.querySelector('#display-content').innerHTML=post?`<section class="display-story"><div class="display-photo">${post.image?`<img src="${descape(post.image)}" alt="${descape(post.text||dtr('附近的新发现','A neighborhood discovery'))}">`:`<p class="hand">${dtr('一段留在路上的话','A few words from the street')}</p>`}</div><article><p class="overline">${post.simulated?dtr('演示示例 · 作者实拍','DEMO EXAMPLE · FIELD PHOTO'):dtr('有人停下来看了看','SOMEONE STOPPED TO LOOK')}</p><h1>${dtxt(STORY_DATA.questions.find(q=>q.id===post.qid)?.short||['小发现','A little discovery'])}</h1><p class="hand">${descape(post.text)}</p><p>${dtr('试穿的身份','Trying on')}: ${descape(dtxt(FITTING_DATA.roles.find(r=>r.id===post.roleId)?.name||['自由观察','Open looking']))}</p>${post.audio?`<audio controls src="${descape(post.audio)}"></audio>`:''}<p class="micro">${dtr('照片与表达来自参与者。父亲和女儿是虚构角色。','Photos and words belong to their contributors. The dad and daughter are fictional.')}</p></article></section>`:displayIntro();lastDisplaySignature=signature;}
 document.querySelector('#display-step').textContent=idx?`${idx} / ${has}`:dtr('如何参与','HOW TO JOIN');
 document.querySelector('#display-pause').textContent=displayPaused?dtr('继续轮播','Resume'):dtr('暂停轮播','Pause');
 document.querySelector('#join-link').textContent=dtr('在站点碰卡，用自己的手机参与','Tap a card at this station to join on your phone');
}
async function refreshDisplay(){
 if(displayBusy)return;displayBusy=true;
 try{
 const result=await StoryStore.list();displayOffline=result.offline;
 if(StoryStore.isShared()){
   if(!result.offline){displayPosts=result.posts.filter(p=>p.scope==='shared'&&p.stationId===displayStation);lastDisplayUpdate=new Date().toLocaleTimeString();}
 }else{
   displayPosts=result.posts.filter(p=>p.stationId===displayStation&&p.consent);
   if(!displayPosts.length)displayPosts=STORY_DATA.questions.slice(0,4).map(q=>({qid:q.id,roleId:'painter',image:`assets/${q.samplePhoto}.webp`,text:dtxt(q.answer),simulated:true}));
 }
 displayLoading=false;renderDisplay();
 }catch{displayLoading=false;displayOffline=true;renderDisplay();}finally{displayBusy=false;}
}
document.querySelector('#display-en').onclick=()=>{displayLang='en';renderDisplay();refreshDisplay();};
document.querySelector('#display-zh').onclick=()=>{displayLang='zh';renderDisplay();refreshDisplay();};
document.querySelector('#display-pause').onclick=()=>{displayPaused=!displayPaused;renderDisplay();};
setInterval(refreshDisplay,8000);
setInterval(()=>{if(!displayPaused&&![...document.querySelectorAll('audio')].some(a=>!a.paused)){displayIndex++;renderDisplay();}},12000);
window.addEventListener('storage',e=>{if(e.key==='stories-fitting-feed-update')refreshDisplay();});
renderDisplay();refreshDisplay();
