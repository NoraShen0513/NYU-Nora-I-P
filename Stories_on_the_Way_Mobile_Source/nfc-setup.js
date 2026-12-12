const setupBase=document.querySelector('#base-url'),setupRows=[];
setupBase.value=new URL('index.html',location.href).href;
document.querySelector('#setup-station').innerHTML=FITTING_STATIONS.map(st=>`<option value="${st.id}">${st.name[0]}</option>`).join('');
const setupEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function generateLinks(){
 let base;try{base=new URL(setupBase.value);if(!['https:','http:'].includes(base.protocol))throw Error();}catch{document.querySelector('#copy-result').textContent='请输入完整的 http / https 页面地址。';return;}
 base.search='';base.hash='';base.searchParams.set('station',document.querySelector('#setup-station').value);setupRows.length=0;
 const entry=new URL(base);entry.searchParams.set('entry','1');setupRows.push({code:'ENTRY',name:'站点入口',url:entry.href});
 FITTING_DATA.roles.forEach(r=>{const u=new URL(base);u.searchParams.set('card',r.code);setupRows.push({code:r.code,name:r.name[0]+' / '+r.name[1],url:u.href});});
 FITTING_DATA.tasks.forEach(t=>{const q=STORY_DATA.questions.find(q=>q.id===t.id),u=new URL(base);u.searchParams.set('card',t.code);setupRows.push({code:t.code,name:q.q[0]+' / '+q.q[1],url:u.href});});
 document.querySelector('#cards').innerHTML=setupRows.map((r,i)=>`<article><strong>${setupEscape(r.code)} · ${setupEscape(r.name)}</strong><code>${setupEscape(r.url)}</code><button data-copy="${i}">复制链接</button><a href="${setupEscape(r.url)}" target="_blank" rel="noopener">测试打开</a></article>`).join('');
 const displayURL=new URL('display.html',base);displayURL.searchParams.set('station',document.querySelector('#setup-station').value);document.querySelector('#display-link').href=displayURL.href;
}
document.querySelector('#generate').onclick=generateLinks;
document.addEventListener('click',async e=>{if(e.target.dataset.copy!==undefined){const url=setupRows[Number(e.target.dataset.copy)].url;try{await navigator.clipboard.writeText(url);document.querySelector('#copy-result').textContent='已复制。到 NFC Tools → Write → URL 粘贴。';}catch{document.querySelector('#copy-result').textContent='请长按上面的完整网址进行复制。';}}});
document.querySelector('#csv').onclick=()=>{generateLinks();const csv='\ufeff'+[['code','name','url'],...setupRows.map(r=>[r.code,r.name,r.url])].map(r=>r.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='nfc-cards.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);};
generateLinks();
