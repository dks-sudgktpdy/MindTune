const icons={
 brand:'<path d="M3 12h3l2-6 4 12 3-9 2 3h4"/>',
 happy:'<circle cx="12" cy="12" r="9"/><path d="M8 14c2 4 6 4 8 0M8.5 9h.1M15.5 9h.1"/>',
 calm:'<path d="M3 9c3-3 5 3 9 0s6 3 9 0M3 14c3-3 5 3 9 0s6 3 9 0M6 19c3-2 5 2 8 0"/>',
 sad:'<circle cx="12" cy="12" r="9"/><path d="M8 16c2-3 6-3 8 0M8.5 9h.1M15.5 9h.1"/>',
 anxious:'<path d="M3 13h4l2-7 4 13 3-9 2 3h3"/>',
 angry:'<circle cx="12" cy="12" r="9"/><path d="m7 8 3 2m7-2-3 2M9 16c2-2 4-2 6 0"/>',
 tired:'<path d="M17 16A8 8 0 0 1 9 4a8 8 0 1 0 8 12Z"/><path d="M16 5h4l-4 4h4"/>'
};
const moods=[
 {id:'happy',name:'행복',tint:'#f9e4bc',tone:'#95621d',cover:'linear-gradient(125deg,#f5d69b,#edb49f)',title:'여행',artist:'볼빨간사춘기',reason:'상큼하고 경쾌한 리듬이 행복한 기분을 즐겁게 이어가기에 어울려요.'},
 {id:'calm',name:'편안함',tint:'#dce9dc',tone:'#496e57',cover:'linear-gradient(125deg,#c9ddc8,#b9d6ce)',title:'밤편지',artist:'아이유',reason:'차분한 어쿠스틱 사운드와 부드러운 목소리를 들으며 편안한 시간을 보내기 좋아요.'},
 {id:'sad',name:'우울함',tint:'#dce2f2',tone:'#526691',cover:'linear-gradient(125deg,#c5d1e8,#c8b9d9)',title:'한숨',artist:'이하이',reason:'따뜻한 목소리와 위로의 분위기가 지친 마음에 어울려요. 힘든 마음이 계속되면 믿을 만한 어른에게 이야기해도 좋아요.'},
 {id:'anxious',name:'불안함',tint:'#e7dff2',tone:'#765b96',cover:'linear-gradient(125deg,#d8c7e9,#c2cde5)',title:'별 보러 가자',artist:'적재',reason:'부드러운 기타 연주와 잔잔한 흐름에 귀를 기울이며 잠시 마음을 쉬어 보세요.'},
 {id:'angry',name:'화남',tint:'#f5dcd3',tone:'#a05240',cover:'linear-gradient(125deg,#efc4b2,#e6b3b5)',title:'그대라는 시',artist:'태연',reason:'부드러운 보컬과 느린 선율이 감정을 가라앉힐 시간을 갖기에 어울려요.'},
 {id:'tired',name:'피곤한',tint:'#e8e0d7',tone:'#796655',cover:'linear-gradient(125deg,#ded0bd,#d4c4d2)',title:'후라이의 꿈',artist:'악뮤',reason:'느긋하고 유쾌한 분위기의 노래를 들으며 잠시 쉬어가 보세요.'}
];
const el=id=>document.getElementById(id);
el('brand-icon').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons.brand+'</svg>';
let currentMood = null;
let savedRatings = {};
try { savedRatings = JSON.parse(localStorage.getItem('mindtune-ratings') || '{}') || {}; } catch {}
function displayRating(score) {
 [...el('scores').children].forEach(b=>b.setAttribute('aria-pressed',String(Number(b.textContent)===score)));
 el('feedback').textContent=score ? score+'점으로 평가했어요. 마음을 알려줘서 고마워요.' : '';
}
function showHome(){if(document.getElementById('history'))el('history').hidden=true;if(typeof syncJournal==='function')syncJournal();el('home').hidden=false;el('recommend').hidden=true;window.scrollTo(0,0)}
function showMood(m, record=true){ if(document.getElementById('history'))el('history').hidden=true; if(record && typeof recordMood==='function')recordMood(m.id);
 currentMood=m.id; el('home').hidden=true;el('recommend').hidden=false;
 el('result-sub').textContent=m.name+'에 어울리는 한 곡을 골랐어요.';
 el('mood-pill').textContent=m.name;el('track-title').textContent=m.title;el('artist').textContent=m.artist;el('reason').textContent=m.reason;
 el('cover').style.background=m.cover;
 const query=encodeURIComponent(m.title+' '+m.artist);
 el('youtube').href='https://www.youtube.com/results?search_query='+query;
 el('melon').href='https://www.melon.com/search/total/index.htm?q='+query;
 el('feedback').textContent='';
 displayRating(Number(savedRatings[m.id]) || 0);
 window.scrollTo(0,0);
}
moods.forEach(m=>{
 const b=document.createElement('button');b.className='mood';b.style.setProperty('--tint',m.tint);b.style.setProperty('--tone',m.tone);
 b.innerHTML='<span class="mood-icon"><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[m.id]+'</svg></span><span>'+m.name+'</span>';
 b.addEventListener('click',()=>showMood(m));el('moods').append(b);
});
for(let n=1;n<=5;n++){
 const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-label',n+'점');b.setAttribute('aria-pressed','false');
 b.addEventListener('click',()=>{if(!currentMood)return; savedRatings[currentMood]=n; try { localStorage.setItem('mindtune-ratings',JSON.stringify(savedRatings)); } catch {} displayRating(n)});el('scores').append(b);
}
el('back').addEventListener('click',showHome);el('brand').addEventListener('click',showHome);