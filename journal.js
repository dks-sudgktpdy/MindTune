// Daily journal stays on this device when browser storage is available.
const journalKey='mindtune-journal-v1';
let journalEntries=[];
let journalPersistent=true;
try {
 const parsed=JSON.parse(localStorage.getItem(journalKey)||'[]');
 if(Array.isArray(parsed)) journalEntries=parsed.filter(e=>e && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && moods.some(m=>m.id===e.mood));
} catch { journalPersistent=false; }
function dateKey(d=new Date()){
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function persistJournal(){
 try {localStorage.setItem(journalKey,JSON.stringify(journalEntries));journalPersistent=true;} catch {journalPersistent=false;}
}
function todayEntry(){return journalEntries.find(e=>e.date===dateKey());}
function upsertEntry(values){
 const old=todayEntry();
 if(old) Object.assign(old,values);
 else journalEntries.push({date:dateKey(),mood:values.mood,stress:null,heart:null,rested:false,...values});
 persistJournal();
}
function recordMood(id){
 upsertEntry({mood:id});
 syncJournal();
}
function syncJournal(){
 const entry=todayEntry();
 el('today-label').textContent=dateKey();
 el('journal-mood').value=entry?.mood||'';
 el('stress').value=entry?.stress||3;
 el('stress-value').textContent=el('stress').value+' / 5';
 el('heart').value=entry?.heart||'';
 el('rested').checked=!!entry?.rested;
 el('journal-status').textContent='';
 updateHeartSuggestion();
}
function updateHeartSuggestion(){
 const heart=Number(el('heart').value);
 el('heart-suggestion').hidden=!(Number.isInteger(heart)&&heart>100&&heart<=300&&el('rested').checked);
}
moods.forEach(m=>{
 const option=document.createElement('option');option.value=m.id;option.textContent=m.name;el('journal-mood').append(option);
});
el('stress').addEventListener('input',()=>{el('stress-value').textContent=el('stress').value+' / 5';});
el('heart').addEventListener('input',updateHeartSuggestion);
el('rested').addEventListener('change',updateHeartSuggestion);
el('journal-form').addEventListener('submit',event=>{
 event.preventDefault();
 const mood=el('journal-mood').value,stress=Number(el('stress').value);
 const raw=el('heart').value,heart=raw===''?null:Number(raw);
 if(!moods.some(m=>m.id===mood)||!Number.isInteger(stress)||stress<1||stress>5) return;
 if(heart!==null&&(!Number.isInteger(heart)||heart<1||heart>300)){el('journal-status').textContent='심박수를 1~300 사이의 정수로 입력해 주세요.';return;}
 upsertEntry({mood,stress,heart,rested:heart!==null&&el('rested').checked});
 el('journal-status').textContent=journalPersistent?'오늘 기록을 저장했어요.':'브라우저 저장소를 사용할 수 없어 이번 화면에서만 기록을 유지해요.';
 updateHeartSuggestion();
});
el('calm-music').addEventListener('click',()=>{
 showMood(moods.find(m=>m.id==='calm'),false);
 el('result-sub').textContent='휴식 중 심박수 입력을 참고해 안정 음악을 골랐어요.';
});
function openHistory(){
 el('home').hidden=true;el('recommend').hidden=true;el('history').hidden=false;
 renderHistory();window.scrollTo(0,0);
}
function renderHistory(){
 const list=el('history-list');list.replaceChildren();
 const sorted=[...journalEntries].sort((a,b)=>b.date.localeCompare(a.date));
 if(!sorted.length){const p=document.createElement('p');p.className='empty';p.textContent='아직 기록이 없어요. 홈에서 오늘의 감정을 기록해 보세요.';list.append(p);}
 sorted.forEach(entry=>{
  const row=document.createElement('article');row.className='history-row';
  const title=document.createElement('strong');title.textContent=entry.date+' · '+(moods.find(m=>m.id===entry.mood)?.name||'감정');
  const detail=document.createElement('p');
  detail.textContent='스트레스 '+(Number.isInteger(entry.stress)?entry.stress+'/5':'미기록')+' · 심박수 '+(entry.heart?entry.heart+'회/분':'미기록');
  row.append(title,detail);list.append(row);
 });
 renderChart();
}
function renderChart(){
 const container=el('stress-chart');container.replaceChildren();
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return dateKey(d);});
 const values=days.map(day=>{const v=journalEntries.find(e=>e.date===day)?.stress;return Number.isInteger(v)&&v>=1&&v<=5?v:null;});
 if(!values.some(v=>v!==null)){const p=document.createElement('p');p.className='empty';p.textContent='최근 7일의 스트레스 기록이 생기면 그래프가 표시돼요.';container.append(p);return;}
 const x=i=>32+i*43,y=v=>132-(v-1)*27;
 let svg='<svg viewBox="0 0 310 164" role="img" aria-label="최근 7일 스트레스 변화 그래프">';
 for(let v=1;v<=5;v++)svg+='<line x1="30" x2="295" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#e4d7d2" stroke-dasharray="3 3"/><text x="16" y="'+(y(v)+4)+'" fill="#746a72" font-size="11">'+v+'</text>';
 values.forEach((v,i)=>{
  if(v!==null){
   if(i>0&&values[i-1]!==null)svg+='<line x1="'+x(i-1)+'" y1="'+y(values[i-1])+'" x2="'+x(i)+'" y2="'+y(v)+'" stroke="#79566c" stroke-width="3"/>';
   svg+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4.5" fill="#79566c"/>';
  }
  svg+='<text x="'+x(i)+'" y="155" text-anchor="middle" font-size="9" fill="#746a72">'+Number(days[i].slice(5,7))+'/'+Number(days[i].slice(8))+'</text>';
 });
 container.innerHTML=svg+'</svg>';
 const caption=document.createElement('p');caption.className='journal-hint';
 caption.textContent=days.map((d,i)=>values[i]===null?null:d+' '+values[i]+'점').filter(Boolean).join(' · ');
 container.append(caption);
}
el('history-open').addEventListener('click',openHistory);
el('history-back').addEventListener('click',showHome);
syncJournal();
