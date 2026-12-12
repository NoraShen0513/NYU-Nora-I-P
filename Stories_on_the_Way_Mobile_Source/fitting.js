window.FITTING_STATIONS = [
 {id:'tandon',name:['NYU Tandon · 布鲁克林市中心','NYU Tandon · Downtown Brooklyn'],area:'NYU Tandon, Downtown Brooklyn, New York',location:[-73.98659,40.69451],status:'test'},
 {id:'washington-square',name:['Washington Square','Washington Square'],area:'Washington Square, Manhattan, New York',status:'planned'},
 {id:'soho',name:['SoHo','SoHo'],area:'SoHo, Manhattan, New York',status:'planned'},
 {id:'east-village',name:['East Village','East Village'],area:'East Village, Manhattan, New York',status:'planned'},
 {id:'chelsea',name:['Chelsea','Chelsea'],area:'Chelsea, Manhattan, New York',status:'planned'},
 {id:'dumbo',name:['DUMBO','DUMBO'],area:'DUMBO, Brooklyn, New York',status:'planned'},
 {id:'williamsburg',name:['Williamsburg','Williamsburg'],area:'Williamsburg, Brooklyn, New York',status:'planned'},
 {id:'long-island-city',name:['Long Island City','Long Island City'],area:'Long Island City, Queens, New York',status:'planned'}
];
window.fittingStation = id => FITTING_STATIONS.find(s=>s.id===id)||FITTING_STATIONS[0];
/* Editable identity cards. These are starting examples, not the team's final deck.
 * Keep codes stable after writing NFC tags. All copy is [Chinese, English]. */
window.FITTING_DATA = {
  station: 'tandon',
  roles: [
    { id:'painter', code:'R01', name:['画家','Painter'], art:'pencil',
      method:['先看颜色、轮廓和线条，再想它是什么。','Look at colors, outlines and lines before naming the object.'],
      hints:{ hat:['留意顶部的轮廓：哪里像一顶帽子？','Follow the outline at the top. What could be a hat?'], animal:['找找像眼睛、耳朵或尾巴的形状。','Look for shapes like eyes, ears or a tail.'], food:['颜色和形状让你想到什么食物？','What food do its colors and shapes suggest?'], door:['是哪一种颜色、线条或光影让你喜欢它？','Which color, line or pattern of light makes you like it?'] } },
    { id:'detective', code:'R02', name:['侦探','Detective'], art:'lens',
      method:['先找三个细节，再看一遍，找一个刚才漏掉的。','Notice three details. Look again for one detail you missed.'], hints:{} },
    { id:'architect', code:'R03', name:['建筑师','Architect'], art:'house',
      method:['把东西分成顶部、中间和底部，看看各部分怎么连接。','Look at the top, middle and bottom. How do the parts fit together?'],
      hints:{hat:['看看顶部有没有盖住、罩住或伸出来的部分。','Look for a part that covers, shelters or projects over the top.'],animal:['哪几个部分组合起来，让它像一只动物？','Which parts together make it look like an animal?'],food:['它的层次、形状和组合，让你想到什么食物？','What food do its layers, shapes and arrangement suggest?'],door:['看门框、把手和窗格。你喜欢它们怎样组合？','Look at its frame, handle and panes. What do you like about their arrangement?']} }
  ],
  tasks: ['hat','food','animal','door','tree','light'].map((id,i)=>({id,code:'Q0'+(i+1)}))
};
/* Small state module shared by NFC links, navigation and tests. No NFC browser API
 * is required: each tag contains an ordinary HTTPS URL with ?card=R01 or Q01. */
window.WalkJourney = (() => {
  const key='stories-fitting-journey-v2';
  const blank=()=>({role:null,task:null,letterSeen:false,started:false,language:'en',station:'tandon'});
  function read(){try{return {...blank(),...JSON.parse(localStorage.getItem(key)||'{}')};}catch{return blank();}}
  function write(value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
  function select(value,code){
    const role=FITTING_DATA.roles.find(r=>r.code===code||r.id===code);
    const task=FITTING_DATA.tasks.find(q=>q.code===code||q.id===code);
    if(!role&&!task)return {value,valid:false};
    return {value:{...value,role:role?role.id:value.role,task:task?task.id:value.task,started:false},valid:true};
  }
  function ready(value){return FITTING_DATA.roles.some(r=>r.id===value.role)&&FITTING_DATA.tasks.some(q=>q.id===value.task);}
  function reset(){try{localStorage.removeItem(key);}catch{}}
  function entry(search){const p=new URLSearchParams(search);return p.get('card')||p.get('role')||p.get('task')||p.get('nfc');}
  return {key,blank,read,write,select,ready,reset,entry};
})();
