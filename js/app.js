/* açılış hatası yakalayıcı: uygulama açılırken çökerse nedeni saklanır, sonraki açılışta Supabase'e yazılır */
window.addEventListener('error',e=>{try{if(localStorage.getItem('rg-boot')!=='ok')localStorage.setItem('rg-lasterr',JSON.stringify({m:String(e.message||''),l:e.lineno,c:e.colno,f:String(e.filename||'').split('/').pop(),t:Date.now()}))}catch(x){}});
'use strict';
/* =========================================================
   Ragnar - Samsung Tizen TV
   ========================================================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const save=(k,v)=>{const t0=performance.now();try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}const ms=performance.now()-t0;if(ms>=30&&typeof PERF!=='undefined')PERF.op('kayıt '+k,ms)};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={me:ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),starf:'',radio:ic('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l10-4"/><circle cx="15.5" cy="14" r="2.5"/><path d="M6 12h4M6 16h4"/>'),amb:ic('<path d="M12 3c1 3.5 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-2 1-3.3 2-4.3.3 1.8 1.3 2.8 2.5 2.8 0-3 0-5.5 0-8z"/>'),team:ic('<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>'),home:ic('<path d="M3 11l9-8 9 8v9h-6v-6H9v6H3z"/>'),live:ic('<rect x="2" y="5" width="20" height="13" rx="2"/><path d="M8 21h8"/>'),series:ic('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M6 5h12"/>'),films:ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>'),search:ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),settings:ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'),au:ic('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 010 6"/>'),cc:ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10.5 10.2a2 2 0 100 3.6M16.5 10.2a2 2 0 100 3.6"/>'),
 play:ic('<path d="M7 5l12 7-12 7z" fill="currentColor"/>'),pause:ic('<path d="M8 5v14M16 5v14" stroke-width="2.6"/>'),prev:ic('<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>'),guide:ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>'),lock:ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'),bell:ic('<path d="M6 16v-5a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>'),re:ic('<path d="M4 4v6h6"/><path d="M5 15a8 8 0 102-8.5L4 10"/>'),star:ic('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),check:ic('<path d="M5 12.5l4.5 4.5L19 7" stroke-width="2.4"/>')};
IC.starf=IC.star.replace(/fill="none"/,'fill="currentColor"');
const isTV=typeof webapis!=='undefined'&&!!webapis.avplay;
const isLG=!isTV&&(/Web0S|webOS|NetCast/i.test(navigator.userAgent)||typeof window.webOSSystem!=='undefined'||typeof window.PalmSystem!=='undefined');
const PLAT=isTV?'samsung':isLG?'lg':'tarayici';
/* LG: model ve webOS sürümü (kayıtlarda hangi TV olduğu görünsün) */
const LGDEV=(()=>{if(!isLG)return{};try{const d=(window.webOSSystem&&webOSSystem.deviceInfo)||(window.PalmSystem&&PalmSystem.deviceInfo);return(typeof d==='string'?JSON.parse(d):d)||{}}catch(e){return{}}})();
let LGBG=0;
const U=s=>String(s||'').toLocaleUpperCase('tr');
const fmt=s=>{s=Math.max(0,Math.floor(s||0));return(s>=3600?(s/3600|0)+':':'')+String((s%3600)/60|0).padStart(s>=3600?2:1,'0')+':'+String(s%60).padStart(2,'0')};
const hhmm=ms=>{const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const b64=s=>{try{return decodeURIComponent(escape(atob(s||'')))}catch(e){return s||''}};

/* ---------- kalıcı durum ---------- */
let PROFS=load('rg-profs',null)||[{id:'p1',name:'Ben',col:0}],PID=load('rg-pid','p1');
PROFS.forEach(p=>{if(p.kid&&p.kcv!==2){delete p.kc;p.kcv=2}});save('rg-profs',PROFS);if(!PROFS.some(p=>p.id===PID))PID=PROFS[0].id;
const pkey=k=>PID==='p1'?k:k+'@'+PID;
let ACC=load('rg-acc',null),ST=load('rg-st',{}),PF=load(pkey('rg-pf'),{}),HIST=load(pkey('rg-hist'),{}),FAVL=load(pkey('rg-fav'),[]),MYL=load(pkey('rg-my'),[]),REM=load('rg-rem',[]);
/* izlendi kuralı: jenerik payı sürenin %8'i, dizide en fazla 2 dk, filmde en fazla 3 dk */
const tail8=(d,ep)=>Math.min(d*.08,ep?150:180),isDone=(t,d,ep)=>d>0&&d-t<=tail8(d,ep),isPart=(t,d,ep)=>t>30&&!isDone(t,d,ep),hDone=h=>!!h&&isDone(h.t,h.d,h.k==='ep'),hPart=h=>!!h&&isPart(h.t,h.d,h.k==='ep');
ST.rec=ST.rec||[];let RECS=load(pkey('rg-rec'),ST.rec);
const saveST=()=>{save('rg-st',ST);const p=PROF();if(p&&(p.sub!==ST.sub||p.aud!==ST.aud)){p.sub=ST.sub;p.aud=ST.aud;save('rg-profs',PROFS)}};
const PCOL=['#f0b23a','#4f86c6','#5bbf7a','#d4607a','#9a7ad8','#e58b3a'];
const PROF=()=>PROFS.find(p=>p.id===PID)||PROFS[0];
/* varsayılan çocuk kategorileri: yalnızca adında açıkça çocuk geçenler. Disney, aile, animasyon gibi karışık kategoriler bilerek yok */
const KIDRX=/[çc]ocuk|\bkids?\b|child|cartoon|[çc]izgi\s*film|\bbaby\b|bebek|minika|cbeebies|nick\s*jr|nickelodeon|junior|\bkika\b|disney\s*junior|disney\s*jr|baby\s*tv|cartoon\s*network|boomerang|duck\s*tv|tr[tl]\s*[çc]ocuk/i;
const KIDBAD=/xxx|adult|\+18|18\+|yeti[şs]kin|erotik|marvel|star\s*wars|horror|korku|gerilim|thriller|crime|su[çc]/i;
const kidOK=(k,c)=>{const p=PROF();if(!p.kid)return true;if(c.adult||isAdult(c.name)||KIDBAD.test(c.name))return false;const a=p.kc&&p.kc[k];return a?a.indexOf(c.id)>=0:KIDRX.test(c.name)};
/* profil avatarları: Ragnar'a özel, uygulamanın içinde duran düz renkli çizimler */
const AVS={tilki:['#3fb37f','<path d="M22 22 L40 46 L28 52Z" fill="#e8742a"/><path d="M78 22 L60 46 L72 52Z" fill="#e8742a"/><path d="M26 30 L37 45 L31 48Z" fill="#3a2418"/><path d="M74 30 L63 45 L69 48Z" fill="#3a2418"/> <path d="M50 34 C30 34 22 48 24 58 L50 86 L76 58 C78 48 70 34 50 34Z" fill="#f08a3a"/><path d="M24 58 C34 62 42 66 50 86 C58 66 66 62 76 58 C70 76 60 86 50 86 C40 86 30 76 24 58Z" fill="#fff4e6"/> <ellipse cx="40" cy="56" rx="4" ry="5" fill="#2a1a12"/><ellipse cx="60" cy="56" rx="4" ry="5" fill="#2a1a12"/><circle cx="41.3" cy="54.5" r="1.3" fill="#fff"/><circle cx="61.3" cy="54.5" r="1.3" fill="#fff"/><path d="M45 74 L55 74 L50 80Z" fill="#2a1a12"/>'],panda:['#e85d93','<circle cx="26" cy="30" r="12" fill="#1d1d22"/><circle cx="74" cy="30" r="12" fill="#1d1d22"/><circle cx="50" cy="56" r="34" fill="#fbfbfb"/> <ellipse cx="37" cy="52" rx="9" ry="11" transform="rotate(-25 37 52)" fill="#1d1d22"/><ellipse cx="63" cy="52" rx="9" ry="11" transform="rotate(25 63 52)" fill="#1d1d22"/><circle cx="38" cy="52" r="3.5" fill="#fff"/><circle cx="62" cy="52" r="3.5" fill="#fff"/> <ellipse cx="50" cy="66" rx="6" ry="4.5" fill="#1d1d22"/><path d="M44 73 q6 5 12 0" stroke="#1d1d22" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="66" r="5" fill="#f7b6cc"/><circle cx="70" cy="66" r="5" fill="#f7b6cc"/>'],baykus:['#1f8a8a','<path d="M26 30 L36 22 L40 34Z" fill="#7a4e2d"/><path d="M74 30 L64 22 L60 34Z" fill="#7a4e2d"/><ellipse cx="50" cy="58" rx="30" ry="32" fill="#9a6a3f"/><ellipse cx="50" cy="68" rx="18" ry="20" fill="#e8d2ae"/> <circle cx="38" cy="48" r="12" fill="#fff"/><circle cx="62" cy="48" r="12" fill="#fff"/><circle cx="38" cy="48" r="6.5" fill="#2b1d12"/><circle cx="62" cy="48" r="6.5" fill="#2b1d12"/><circle cx="40" cy="46" r="2" fill="#fff"/><circle cx="64" cy="46" r="2" fill="#fff"/> <path d="M46 58 L54 58 L50 66Z" fill="#f2a93b"/><path d="M40 72 q3 3 6 0 M48 76 q3 3 6 0 M56 72 q3 3 6 0" stroke="#b58b5c" stroke-width="2" fill="none" stroke-linecap="round"/>'],kedi:['#f2b632','<path d="M22 24 L42 40 L24 50Z" fill="#8c8f9a"/><path d="M78 24 L58 40 L76 50Z" fill="#8c8f9a"/><path d="M27 32 L37 41 L28 45Z" fill="#f5a9b8"/><path d="M73 32 L63 41 L72 45Z" fill="#f5a9b8"/> <ellipse cx="50" cy="58" rx="30" ry="27" fill="#a3a7b2"/><ellipse cx="50" cy="70" rx="14" ry="10" fill="#e9eaee"/> <ellipse cx="39" cy="54" rx="5" ry="6.5" fill="#3cc46b"/><ellipse cx="61" cy="54" rx="5" ry="6.5" fill="#3cc46b"/><ellipse cx="39" cy="54" rx="1.8" ry="5" fill="#152018"/><ellipse cx="61" cy="54" rx="1.8" ry="5" fill="#152018"/> <path d="M46 64 L54 64 L50 68Z" fill="#e86f8a"/><path d="M50 68 v4 M50 72 q-5 4 -9 1 M50 72 q5 4 9 1" stroke="#555a66" stroke-width="2" fill="none" stroke-linecap="round"/> <path d="M30 66 l-14 -3 M30 70 l-14 2 M70 66 l14 -3 M70 70 l14 2" stroke="#e9eaee" stroke-width="1.6" stroke-linecap="round"/>'],ayi:['#3b7dd8','<circle cx="27" cy="30" r="11" fill="#7b4a2a"/><circle cx="73" cy="30" r="11" fill="#7b4a2a"/><circle cx="27" cy="30" r="5.5" fill="#c98b5e"/><circle cx="73" cy="30" r="5.5" fill="#c98b5e"/> <circle cx="50" cy="56" r="32" fill="#8d5732"/><ellipse cx="50" cy="68" rx="15" ry="12" fill="#d9a77a"/><circle cx="39" cy="51" r="4.5" fill="#21140c"/><circle cx="61" cy="51" r="4.5" fill="#21140c"/><circle cx="40.3" cy="49.6" r="1.4" fill="#fff"/><circle cx="62.3" cy="49.6" r="1.4" fill="#fff"/> <ellipse cx="50" cy="63" rx="6" ry="4.5" fill="#21140c"/><path d="M50 67 v5 M44 73 q6 4 12 0" stroke="#21140c" stroke-width="2.4" fill="none" stroke-linecap="round"/>'],penguen:['#5ec2e8','<ellipse cx="50" cy="58" rx="32" ry="34" fill="#20252e"/><path d="M50 36 C34 36 28 50 30 62 C32 76 42 86 50 86 C58 86 68 76 70 62 C72 50 66 36 50 36Z" fill="#fbfbfb"/> <path d="M30 48 C36 40 44 40 50 46 C56 40 64 40 70 48 C66 36 58 30 50 30 C42 30 34 36 30 48Z" fill="#20252e"/> <circle cx="41" cy="54" r="4.5" fill="#20252e"/><circle cx="59" cy="54" r="4.5" fill="#20252e"/><circle cx="42.4" cy="52.6" r="1.4" fill="#fff"/><circle cx="60.4" cy="52.6" r="1.4" fill="#fff"/> <path d="M43 62 L57 62 L50 70Z" fill="#f5a623"/><circle cx="33" cy="66" r="4.5" fill="#f7b6cc"/><circle cx="67" cy="66" r="4.5" fill="#f7b6cc"/>'],aslan:['#e2563c','<circle cx="50" cy="52" r="38" fill="#a8551c"/><g fill="#c5682a"><circle cx="20" cy="40" r="10"/><circle cx="80" cy="40" r="10"/><circle cx="18" cy="62" r="10"/><circle cx="82" cy="62" r="10"/><circle cx="32" cy="82" r="10"/><circle cx="68" cy="82" r="10"/><circle cx="50" cy="88" r="10"/><circle cx="30" cy="22" r="10"/><circle cx="70" cy="22" r="10"/><circle cx="50" cy="16" r="10"/></g> <circle cx="50" cy="54" r="26" fill="#f2b04a"/><ellipse cx="50" cy="66" rx="13" ry="10" fill="#fbe3b0"/><circle cx="41" cy="50" r="4" fill="#2a170a"/><circle cx="59" cy="50" r="4" fill="#2a170a"/><circle cx="42.2" cy="48.8" r="1.2" fill="#fff"/><circle cx="60.2" cy="48.8" r="1.2" fill="#fff"/> <path d="M45 61 L55 61 L50 66Z" fill="#5a2a12"/><path d="M50 66 v3 M45 71 q5 3 10 0" stroke="#5a2a12" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],tavsan:['#8f5bd9','<ellipse cx="38" cy="26" rx="8" ry="22" fill="#f4f1f7"/><ellipse cx="62" cy="26" rx="8" ry="22" fill="#f4f1f7"/><ellipse cx="38" cy="27" rx="4" ry="16" fill="#f7b6cc"/><ellipse cx="62" cy="27" rx="4" ry="16" fill="#f7b6cc"/> <ellipse cx="50" cy="62" rx="28" ry="26" fill="#f4f1f7"/><circle cx="40" cy="58" r="4.5" fill="#2b2238"/><circle cx="60" cy="58" r="4.5" fill="#2b2238"/><circle cx="41.4" cy="56.6" r="1.5" fill="#fff"/><circle cx="61.4" cy="56.6" r="1.5" fill="#fff"/> <ellipse cx="50" cy="67" rx="4.5" ry="3.4" fill="#e86f8a"/><path d="M50 70 v3 M45 75 q5 4 10 0" stroke="#7a6a8a" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="46" y="75" width="8" height="6" rx="1.5" fill="#fff" stroke="#d6d0de" stroke-width="1"/><circle cx="32" cy="68" r="5" fill="#f7c6d6"/><circle cx="68" cy="68" r="5" fill="#f7c6d6"/>'],ahtapot:['#ff8a5b','<path d="M26 60 C20 70 16 78 22 84 C26 86 30 80 32 74 M38 66 C36 76 34 86 40 88 C46 88 44 78 44 70 M56 70 C56 78 54 88 60 88 C66 86 64 76 62 66 M68 74 C70 80 74 86 78 84 C84 78 80 70 74 60" stroke="#7d3fb0" stroke-width="7" fill="none" stroke-linecap="round"/> <path d="M22 54 C22 30 34 16 50 16 C66 16 78 30 78 54 C78 66 66 72 50 72 C34 72 22 66 22 54Z" fill="#9c55d6"/> <ellipse cx="40" cy="48" rx="7" ry="8" fill="#fff"/><ellipse cx="60" cy="48" rx="7" ry="8" fill="#fff"/><circle cx="41" cy="49" r="3.8" fill="#24153a"/><circle cx="61" cy="49" r="3.8" fill="#24153a"/><circle cx="42.3" cy="47.6" r="1.2" fill="#fff"/><circle cx="62.3" cy="47.6" r="1.2" fill="#fff"/> <path d="M44 60 q6 5 12 0" stroke="#24153a" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="32" cy="58" r="4.5" fill="#f0a3d0"/><circle cx="68" cy="58" r="4.5" fill="#f0a3d0"/>'],kurbaga:['#f25f7a','<circle cx="34" cy="34" r="13" fill="#4cbf5a"/><circle cx="66" cy="34" r="13" fill="#4cbf5a"/><ellipse cx="50" cy="62" rx="34" ry="26" fill="#4cbf5a"/> <circle cx="34" cy="33" r="8" fill="#fff"/><circle cx="66" cy="33" r="8" fill="#fff"/><circle cx="35" cy="34" r="4.2" fill="#1b2a1c"/><circle cx="67" cy="34" r="4.2" fill="#1b2a1c"/><circle cx="36.4" cy="32.6" r="1.4" fill="#fff"/><circle cx="68.4" cy="32.6" r="1.4" fill="#fff"/> <path d="M30 64 C38 74 62 74 70 64" stroke="#1f6e2a" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="26" cy="62" r="5" fill="#f7a6b8"/><circle cx="74" cy="62" r="5" fill="#f7a6b8"/><circle cx="44" cy="54" r="1.6" fill="#1f6e2a"/><circle cx="56" cy="54" r="1.6" fill="#1f6e2a"/>'],roket:['#24306e','<g fill="#fff"><circle cx="18" cy="20" r="1.6"/><circle cx="82" cy="16" r="1.4"/><circle cx="86" cy="58" r="1.6"/><circle cx="14" cy="64" r="1.3"/><circle cx="70" cy="86" r="1.2"/><circle cx="26" cy="84" r="1.5"/></g> <g transform="rotate(35 50 50)"><path d="M50 12 C62 22 66 40 64 62 L36 62 C34 40 38 22 50 12Z" fill="#f2f2f6"/><path d="M50 12 C56 17 60 24 62 32 L38 32 C40 24 44 17 50 12Z" fill="#ef5a4c"/> <circle cx="50" cy="44" r="7" fill="#4bb6e8" stroke="#2c3e74" stroke-width="3"/><path d="M36 50 L24 66 L36 64Z M64 50 L76 66 L64 64Z" fill="#ef5a4c"/><path d="M40 62 L60 62 L56 70 L44 70Z" fill="#8a90a6"/> <path d="M44 70 C44 80 50 88 50 88 C50 88 56 80 56 70Z" fill="#ffb02e"/><path d="M47 70 C47 76 50 82 50 82 C50 82 53 76 53 70Z" fill="#fff3b0"/></g>'],top:['#1f7a3d','<path d="M0 66 H100" stroke="#ffffff40" stroke-width="2"/><circle cx="50" cy="96" r="22" fill="none" stroke="#ffffff40" stroke-width="2"/> <circle cx="50" cy="46" r="27" fill="#fbfbfb"/><path d="M50 33 L62 42 L57 56 L43 56 L38 42Z" fill="#20252e"/> <path d="M50 33 L50 19 M62 42 L75 37 M57 56 L65 68 M43 56 L35 68 M38 42 L25 37" stroke="#20252e" stroke-width="2.2"/> <path d="M50 19 C42 20 33 24 28 31 L25 37 M75 37 L72 31 C67 24 58 20 50 19 M65 68 C71 64 75 58 76 50 L75 37 M35 68 C40 72 46 73 50 73 C54 73 60 72 65 68 M25 37 L24 50 C25 58 29 64 35 68" fill="none" stroke="#20252e" stroke-width="2.2"/> <path d="M25 37 L31 33 L28 46Z M75 37 L69 33 L72 46Z M35 68 L39 62 L45 70Z M65 68 L61 62 L55 70Z M50 19 L44 24 L56 24Z" fill="#20252e"/>']};
const AVO=["tilki", "panda", "baykus", "kedi", "ayi", "penguen", "aslan", "tavsan", "ahtapot", "kurbaga", "roket", "top"];
const av=(p,sz)=>p.av&&AVS[p.av]?`<i class="av${sz?' '+sz:''} avp" style="background:${AVS[p.av][0]}"><svg viewBox="0 0 100 100" aria-hidden="true">${AVS[p.av][1]}</svg></i>`:`<i class="av${sz?' '+sz:''}" style="background:${PCOL[(p.col||0)%PCOL.length]}">${esc((p.name||'?').trim().charAt(0).toLocaleUpperCase('tr-TR'))}</i>`;
/* avatarı olmayan profile boşta olan ilk avatarı ver (bir kez, kalıcı) */
function avFill(){let ch=false;PROFS.forEach(p=>{if(!p.av||!AVS[p.av]){const free=AVO.filter(a=>!PROFS.some(q=>q.av===a));p.av=free[0]||AVO[0];ch=true}});if(ch)save('rg-profs',PROFS)}
function useProfile(id){PID=id;try{dfLoad()}catch(e){}PGOK=false;save('rg-pid',id);const p=PROF();PF=load(pkey('rg-pf'),{});RECS=load(pkey('rg-rec'),[]);HIST=load(pkey('rg-hist'),{});FAVL=load(pkey('rg-fav'),[]);MYL=load(pkey('rg-my'),[]);try{wtLoad();setTimeout(wtPull,800)}catch(e){}
 if(p.sub!=null)ST.sub=p.sub;if(p.aud!=null)ST.aud=p.aud;save('rg-st',ST);UNL=false;SIDX={};drawSide();LOG.add('info','Profil: '+(p.kid?'çocuk':'yetişkin'),{})}
let PGOK=false;
function profGate(cb){const p=PROF();if(p.kid&&!PGOK)return pad('pin',()=>{PGOK=true;cb()});cb()}
let nav=[],cv='home',cur=null,scr='login',PAD=null,UNL=false,RT=0,retSel=null;

/* ---------- ad temizleme ---------- */
const STOP=new Set(['DAS','DIE','DER','LA','LE','EL','THE','AND','VE','ILE','İLE','BIR','BİR','DE','DA','OF','IN','FOR','WITH','ON','A']);
const ACR=new Set(['TBMM','DMAX','CNBC','ESPN','BEIN','KRAL','TGRT','NBA','UFC','HBO','BBC','CNN','NTV','ATV','TRT','FOX','TLC','MTV','ZDF','ARD','RTL','SKY','DAZN','UHD']);
const TC=s=>s===U(s)&&/[A-ZÇĞİÖŞÜ]{3}/.test(s)?s.split(' ').map(w=>ACR.has(w)||(w.length<=3&&!STOP.has(w))||/\d/.test(w)?w:w.charAt(0)+w.slice(1).toLocaleLowerCase('tr')).join(' '):s;
const cleanRaw=s=>TC(String(s||'').replace(/[\u1D2C-\u1D6A\u2070-\u209F]/g,'').replace(/^\s*[\[(|]?\s*[A-Z]{2,3}\s*[\]):|\-–]\s*/,'').replace(/\b(FHD|UHD|HD|SD|4K|8K|HEVC|H265|H\.265|1080P|720P|RAW|60FPS|50FPS)\b/gi,'').replace(/[^\p{L}\p{N}\s.&'+\-:!?()]/gu,' ').replace(/\(\s*\)/g,'').replace(/\s+/g,' ').replace(/^[\s\-:|]+|[\s\-:|]+$/g,'').trim());
const clean=s=>{if(ST.clean)return String(s||'');const c=cleanRaw(s);return c||String(s||'')};
const isAdult=s=>/xxx|adult|18\s?\+|\+\s?18|porn|erotic|yetişkin/i.test(s||'');

/* ---------- ayar listesi ---------- */
const SET=[['aud','Varsayılan ses',['Türkçe dublaj','Orijinal dil']],['sub','Varsayılan altyazı',['Türkçe','Kapalı','English']],['buf','Oynatıcı tamponu',['Dengeli','Güçlü, takılmaya karşı','Hızlı kanal geçişi']],['start','Açılışta',['Ana sayfa','Son izlenen kanal']],['mini','Kanal önizleme (2 bağlantı hakkı gerekir)',['Kapalı','Açık']],['pin','Ebeveyn kilidi',['Açık: yetişkin kategoriler','Kapalı']],['clean','Kanal ve kategori adlarını temizle',['Açık','Kapalı']],['clock','Saat',['Göster','Gizle']],['teamNote','Takımımın maçı başlarken haber ver',['Açık','Kapalı']],['epgOffI','Rehber saat düzeltmesi',['Yok','-1 saat','-2 saat','-3 saat','+1 saat','+2 saat','+3 saat']],['ssv','Ambient: boşta kalınca aç',['5 dakika sonra','10 dakika sonra','Kapalı']],['anim','Yumuşak kaydırma',['Açık','Kapalı']],['snd','Açılış sesi',['Açık','Kapalı']],['logs','Hata raporlarını gönder',['Açık','Kapalı']],['lang','Dil',['Otomatik','Türkçe','English']]];
const pinOn=()=>!ST.pin,pinCode=()=>ST.pinCode||'0000';

/* =========================================================
   VERİ KATMANI (Xtream + M3U)
   ========================================================= */
const nL=s=>({k:'live',id:String(s.stream_id),name:s.name||'',num:+s.num||0,icon:s.stream_icon||'',cat:String(s.category_id),arch:+s.tv_archive===1,archD:+s.tv_archive_duration||0,radio:s.stream_type==='radio_streams'||undefined});
const nV=s=>({k:'vod',id:String(s.stream_id),name:s.name||'',icon:s.stream_icon||'',cat:String(s.category_id),ext:s.container_extension||'mp4',rating:s.rating||'',added:+s.added||0});
const nS=s=>({k:'series',id:String(s.series_id),name:s.name||'',icon:s.cover||'',cat:String(s.category_id),plot:s.plot||'',genre:s.genre||'',year:String(s.releaseDate||s.release_date||'').slice(0,4),rating:s.rating||'',bd:(Array.isArray(s.backdrop_path)&&s.backdrop_path[0])||'',added:+(s.last_modified||0)});
const API={C:{},
 base(){return ACC.srv.replace(/\/+$/,'')},
 q(a,x){return`${this.base()}/player_api.php?username=${encodeURIComponent(ACC.u)}&password=${encodeURIComponent(ACC.p)}${a?'&action='+a:''}${x||''}`},
 Q:[],busy:0,
 slot(){return new Promise(r=>{const go=()=>{if(this.busy<1){this.busy++;const w=Math.max(0,(this.last||0)+300-Date.now());setTimeout(r,w)}else this.Q.push(go)};go()})},
 free(){this.busy--;this.last=Date.now();const n=this.Q.shift();if(n)n()},
 block:0,
 async get(url,ms,again){again=true;if(this.block>Date.now())throw new Error('Sunucu şu an istekleri reddediyor. Yarım dakika bekleyip tekrar dene.');await this.slot();const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||20000);
  try{if(this.block>Date.now())throw new Error('Sunucu şu an istekleri reddediyor. Yarım dakika bekleyip tekrar dene.');const r=await fetch(url,{signal:c.signal});
   if(!r.ok){const e=new Error('Sunucu hata verdi (HTTP '+r.status+')');e.retry=[500,502,503,504].indexOf(r.status)>=0;e.code=r.status;if([403,404,429].indexOf(r.status)>=0){this.block=Date.now()+25000;e.message='Sunucu isteği reddetti (HTTP '+r.status+'). Yarım dakika bekleyip tekrar dene.';LOG.add('api','Sunucu isteği reddetti: HTTP '+r.status,{istek:(url.match(/action=([a-z_]+)/)||[])[1]||'giris'})}throw e}
   const tx=await r.text();try{return JSON.parse(tx)}catch(e){throw new Error('Sunucudan geçersiz yanıt geldi')}}
  catch(e){let er=e;if(e.name==='AbortError')er=new Error('Sunucu zamanında yanıt vermedi');else if(e instanceof TypeError){er=new Error('Sunucuya ulaşılamadı. Adresi ve internet bağlantını kontrol et.');er.retry=true}
   er.again=!again&&(er.retry||e.name==='AbortError');throw er}
  finally{clearTimeout(t);this.free()}},
 async getR(url,ms){try{return await this.get(url,ms,true)}catch(e){if(!e.again&&!e.retry)throw e;await new Promise(r=>setTimeout(r,1500));return this.get(url,ms,true)}},
 trim(){const ks=Object.keys(this.C).filter(k=>k[0]==='i');for(let i=0;i<ks.length-40;i++)delete this.C[ks[i]]},
 purge(big){SIDX={};Object.keys(this.C).forEach(k=>{if(k[0]==='a'||k[0]==='e'||(big&&k[0]==='i'))delete this.C[k]})},
 async once(k,fn){if(this.C[k])return this.C[k];if(k[0]==='i')this.trim();const p=fn();this.C[k]=p;try{return await p}catch(e){delete this.C[k];throw e}},
 async login(){const j=await this.getR(this.q(''));if(!j||!j.user_info)throw new Error('Bu adres bir Xtream sunucusu gibi yanıt vermedi');const u=j.user_info;
  if(+u.auth===0)throw new Error('Kullanıcı adı veya şifre hatalı');if(u.status&&u.status!=='Active')throw new Error('Abonelik aktif değil ('+u.status+')');return u},
 cats(k){return this.once('c'+k,async()=>{if(ACC.type==='m3u')return M3U.cats(k);const ck='rg-c-'+k+'-'+(ACC.u||''),cc=load(ck,null);if(cc&&Date.now()-cc.t<432e5)return cc.v;const j=await this.getR(this.q({live:'get_live_categories',vod:'get_vod_categories',series:'get_series_categories'}[k]));const v=(Array.isArray(j)?j:[]).map(c=>({id:String(c.category_id),name:c.category_name||''}));save(ck,{t:Date.now(),v});return v})},
 items(k,cat){if(cat==='__new')return newItems(k);return this.once('i'+k+'|'+cat,async()=>{if(ACC.type==='m3u')return noInfo(k,M3U.items(k,cat));const j=await this.getR(this.q({live:'get_live_streams',vod:'get_vod_streams',series:'get_series'}[k],'&category_id='+encodeURIComponent(cat)),45000);return noInfo(k,(Array.isArray(j)?j:[]).map({live:nL,vod:nV,series:nS}[k]))})},
 all(k){return this.once('a'+k,async()=>{if(ACC.type==='m3u')return noInfo(k,M3U.all(k));const j=await this.getR(this.q({live:'get_live_streams',vod:'get_vod_streams',series:'get_series'}[k]),120000);return noInfo(k,(Array.isArray(j)?j:[]).map({live:nL,vod:nV,series:nS}[k]))})},
 vodInfo(id){return this.once('vi'+id,()=>this.getR(this.q('get_vod_info','&vod_id='+id)))},
 seriesInfo(id){return this.once('si'+id,()=>this.getR(this.q('get_series_info','&series_id='+id),30000))},
 async epg(id,n){if(ACC.type==='m3u')return[];n=n||4;const k='e'+id+'_'+n,c=this.C[k];if(c&&Date.now()-c.t<300000)return c.v;
  const j=await this.getR(this.q('get_short_epg','&stream_id='+id+'&limit='+n),10000).catch(()=>null);
  const v=((j&&j.epg_listings)||[]).map(e=>({title:b64(e.title),desc:b64(e.description),s:((+e.start_timestamp*1000)||Date.parse(String(e.start).replace(' ','T')))+EPGOFF(),e:((+e.stop_timestamp*1000)||Date.parse(String(e.end||e.stop).replace(' ','T')))+EPGOFF()})).filter(x=>x.s&&x.e).sort((a,b)=>a.s-b.s);
  this.C[k]={t:Date.now(),v};return v},
 url(it,alt){if(it.url)return it.url;const b=this.base(),u=ACC.u,p=ACC.p;
  if(it.k==='live')return`${b}/live/${u}/${p}/${it.id}.${alt?'m3u8':'ts'}`;
  if(it.k==='vod')return`${b}/movie/${u}/${p}/${it.id}.${it.ext||'mp4'}`;
  return`${b}/series/${u}/${p}/${it.id}.${it.ext||'mp4'}`},
 tsUrl(it,startMs,mins){const d=new Date(startMs),z=n=>String(n).padStart(2,'0');return`${this.base()}/timeshift/${ACC.u}/${ACC.p}/${mins}/${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}:${z(d.getHours())}-${z(d.getMinutes())}/${it.id}.ts`}};
const M3U={d:null,
 async load(url){const c=new AbortController(),t=setTimeout(()=>c.abort(),120000);let r;
  try{r=await fetch(url,{signal:c.signal})}catch(e){throw new Error(e.name==='AbortError'?'Liste çok uzun sürede indi, tekrar dene':'Listeye ulaşılamadı. Linki kontrol et.')}finally{clearTimeout(t)}
  if(!r.ok)throw new Error('Liste indirilemedi (HTTP '+r.status+')');const tx=await r.text();if(tx.indexOf('#EXTINF')<0)throw new Error('Bu link geçerli bir M3U listesi değil');this.parse(tx)},
 parse(tx){const L=[],V=[],cl=new Map(),cv=new Map();let c=null,n=0;
  for(const ln of tx.split(/\r?\n/)){if(ln.startsWith('#EXTINF')){const at=k=>{const m=ln.match(new RegExp(k+'="([^"]*)"'));return m?m[1]:''};const ci=ln.lastIndexOf('",');c={name:(ci>0?ln.slice(ci+2):ln.split(',').slice(1).join(',')).trim()||at('tvg-name'),icon:at('tvg-logo'),grp:at('group-title')||'Diğer'}}
   else if(c&&ln&&ln[0]!=='#'){const url=ln.trim(),vod=/\/(movie|series)\//.test(url)||/\.(mp4|mkv|avi|mov)(\?|$)/i.test(url);n++;const m=vod?cv:cl;if(!m.has(c.grp))m.set(c.grp,{id:c.grp,name:c.grp});
    const it={k:vod?'vod':'live',id:'m'+n,name:c.name,icon:c.icon,cat:c.grp,url,num:n,ext:''};(vod?V:L).push(it);c=null}}
  this.d={live:L,vod:V,series:[],cats:{live:[...cl.values()],vod:[...cv.values()],series:[]}}},
 cats(k){return this.d.cats[k]||[]},items(k,c){return(this.d[k]||[]).filter(i=>i.cat===c)},all(k){return this.d[k]||[]}};

/* kategoriler: sıra, gizleme, yetişkin kilidi */
function visCats(k,cs){const o=ST['o_'+k]||[],h=ST['h_'+k]||[],pos=id=>{const i=o.indexOf(id);return i<0?1e6:i};
 const L=cs.map((c,i)=>({...c,i,adult:isAdult(c.name)})).filter(c=>!h.includes(c.id)&&kidOK(k,c)).sort((a,b)=>pos(a.id)-pos(b.id)||a.i-b.i);
 if(!ST.clean){const g={};L.forEach(c=>{const n=clean(c.name);(g[n]=g[n]||[]).push(c)});for(const n in g){const a=g[n];if(a.length<2)continue;const seen={};a.forEach(c=>{const q=(String(c.name).replace(/[\u1D2C-\u1D6A]/g,m=>({'ᴿ':'R','ᴬ':'A','ᵂ':'W','ᴴ':'H','ᴰ':'D','ᶠ':'F','ᵁ':'U'}[m]||'')).match(/\b(8K|4K|UHD|FHD|HD|SD|HEVC|H\.?265|RAW|60FPS|50FPS|1080P|720P)\b/gi)||[]).map(x=>x.toUpperCase()).filter((x,i,r)=>r.indexOf(x)===i).join(' ');let lab=q?n+' · '+q:n;seen[lab]=(seen[lab]||0)+1;if(seen[lab]>1)lab+=' ('+seen[lab]+')';c.nm=lab})}}
 return L}
const catLocked=c=>pinOn()&&c.adult&&!UNL;
const catNm=c=>!ST.clean&&isAdult(c.name)?'Yetişkin':(c.nm||clean(c.name));
async function adultSet(k){const cs=await API.cats(k);return new Set(cs.filter(c=>isAdult(c.name)).map(c=>c.id))}

/* ---------- kayıt defteri, geçmiş, favoriler ---------- */
const REG=new Map();const reg=it=>{const k=it.k+':'+it.id;REG.set(k,it);return k};
function histSet(it,t,d){if(it&&it.loop)return;if(!it||it.k==='live'||!d||d<60)return;const k=it.k+':'+it.id;
 try{wtAuto(it,t,d)}catch(x){}
 HIST[k]={k:it.k,id:it.id,name:it.name,icon:it.icon,ext:it.ext,url:it.url,t:Math.floor(t),d:Math.floor(d),ts:Date.now(),sid:it.sid,sname:it.sname,scover:it.scover,season:it.season,num:it.num};if(it.k==='ep'){HIST['sl:'+it.sid]={k:'sl',id:it.id,t:0,d:1,ts:Date.now()};
 if(isDone(t,d,it.k==='ep')){const i=EPS.findIndex(e=>e.id===it.id),n=i>=0?EPS[i+1]:null;if(n)HIST['nx:'+it.sid]={k:'nx',id:n.id,name:n.name,icon:n.icon,ext:n.ext,url:n.url,sid:n.sid,sname:n.sname,scover:n.scover,season:n.season,num:n.num,t:0,d:1,ts:Date.now()+1};else delete HIST['nx:'+it.sid]}}
 const ks=Object.keys(HIST);if(ks.length>400)ks.sort((a,b)=>HIST[a].ts-HIST[b].ts).slice(0,ks.length-400).forEach(x=>delete HIST[x]);save(pkey('rg-hist'),HIST)}
function cwList(){const seen=new Set();return Object.values(HIST).filter(h=>(Date.now()-(h.ts||0)<2592e6)&&(h.k==='nx'||(h.k!=='sl'&&hPart(h)))).sort((a,b)=>b.ts-a.ts).filter(h=>{const g=h.sid?'s'+h.sid:h.k+h.id;if(seen.has(g))return false;seen.add(g);return true}).slice(0,20)}
const noInfo=(k,L)=>k==='live'&&Array.isArray(L)?L.filter(c=>!isInfoCh(c)):L;
const isInfoCh=it=>/bilgilendirme|l[uü]tfen\s*oku|duyuru|announcement|read\s*me|^[\s#=*_\-|]{3,}/i.test((it&&it.name)||'');
const isFav=id=>FAVL.some(f=>f.id===id);
function favDraw(){const b=$('#lfav');if(b&&LV){const on=isFav(LV.id);b.innerHTML=on?IC.starf:IC.star;b.classList.toggle('on',on);b.setAttribute('aria-label',on?'Favorilerden çıkar':'Favorilere ekle')}}
function favToggle(it){if(isFav(it.id))FAVL=FAVL.filter(f=>f.id!==it.id);else FAVL.push({k:'live',id:it.id,name:it.name,icon:it.icon,num:it.num,cat:it.cat,arch:it.arch,url:it.url});save(pkey('rg-fav'),FAVL)}
const inMy=it=>MYL.some(m=>m.k===it.k&&m.id===it.id);

/* =========================================================
   İZLEDİM İŞARETLERİ + PROFİLİM (Supabase'e yedekli)
   Yerel: rg-wt (profil başına). Kuyruk: rg-wtq. Sunucu: ragnar_wt_push / ragnar_wt_pull
   film: WT.f[id]={ts,name,icon,ext}
   dizi: WT.s[sid]={name,icon,fin:bitişZamanı|0,e:{'sezonxbölüm':zaman}}
   ========================================================= */
let WT={f:{},s:{}},WTQ=[],WTR=null,WTT=null;
const WTIC={eye:ic('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')};
function wtLoad(){WT=load(pkey('rg-wt'),null)||{f:{},s:{}};WT.f=WT.f||{};WT.s=WT.s||{};WTQ=load(pkey('rg-wtq'),[])}
wtLoad();
const wtSave=()=>save(pkey('rg-wt'),WT);
const wtKey=e=>e.season+'x'+e.num;
const wtEp=e=>!!(e&&WT.s[e.sid]&&WT.s[e.sid].e[wtKey(e)]);
const wtDone=it=>!!it&&(it.k==='vod'?!!WT.f[it.id]:it.k==='series'?!!(WT.s[it.id]&&WT.s[it.id].fin):false);
const dWt=(it,key)=>{const on=wtDone(it);return dItem('wtog',key,on?IC.check:WTIC.eye,on?'İzledim · kaldır':'İzledim')};
const tipOf=k=>k==='vod'?'film':k==='series'?'dizi':null;

/* ---- sunucuya yedek: kuyruk ---- */
function wtOp(o){WTQ.push(o);save(pkey('rg-wtq'),WTQ);clearTimeout(WTT);WTT=setTimeout(wtFlush,2500)}
function wtListOp(it,on){const tip=tipOf(it&&it.k);if(!tip)return;const o={t:'l',tip,id:String(it.id),ts:Date.now()};if(on){o.ad=it.name;o.ik=it.icon}else o.del=true;wtOp(o)}
function wtFlush(){if(WTR)return WTR;if(!WTQ.length||!PAIR.ok())return Promise.resolve();
 WTR=(async()=>{try{while(WTQ.length){const pid=PID,n=Math.min(WTQ.length,300),ops=WTQ.slice(0,n);
  await PAIR.rpc('ragnar_wt_push',{p_device:DEV,p_profil:pid,p_ops:ops});if(PID!==pid)break;WTQ.splice(0,n);save(pkey('rg-wtq'),WTQ)}}catch(e){}finally{WTR=null}})();return WTR}
/* sunucudan geri yükleme: yalnızca eksikleri ekler (silmeler zaten önce gönderilir) */
async function wtPull(){if(!PAIR.ok()||wtPull.b)return;wtPull.b=1;try{await wtFlush();if(WTQ.length)return;const pid=PID,r=await PAIR.rpc('ragnar_wt_pull',{p_device:DEV,p_profil:pid});if(PID!==pid||!r||typeof r!=='object')return;let ch=false;
  (r.w||[]).forEach(x=>{const id=String(x.id);if(x.tip==='film'){if(!WT.f[id]){WT.f[id]={ts:x.ts||Date.now(),name:x.ad||'',icon:x.ik||'',ext:''};ch=true}}
   else if(x.tip==='dizi'){const sr=WT.s[id]||(WT.s[id]={name:x.ad||'',icon:x.ik||'',fin:0,e:{}});if(!sr.name&&x.ad)sr.name=x.ad;if(!sr.icon&&x.ik)sr.icon=x.ik;
    if(x.s===-1){if(!sr.fin){sr.fin=x.ts||Date.now();ch=true}}else{const k=x.s+'x'+x.b;if(!sr.e[k]){sr.e[k]=x.ts||Date.now();ch=true}}}});
  const L=(r.l||[]).slice().sort((a,b)=>(a.ts||0)-(b.ts||0));let lc=false;
  L.forEach(x=>{const k=x.tip==='film'?'vod':x.tip==='dizi'?'series':null;if(!k)return;if(!MYL.some(m=>m.k===k&&String(m.id)===String(x.id))){MYL.push({k,id:String(x.id),name:x.ad||'',icon:x.ik||'',ext:''});lc=true}});
  if(ch)wtSave();if(lc)save(pkey('rg-my'),MYL);if((ch||lc)&&cv==='me'&&scr==='app')render('me',null,false)}catch(e){}finally{wtPull.b=0}}

/* ---- işaretleme ---- */
function wtFilm(it,on){const now=Date.now(),id=String(it.id);if(on){WT.f[id]={ts:now,name:it.name,icon:it.icon,ext:it.ext||''};wtOp({t:'w',tip:'film',id,s:0,b:0,ad:it.name,ik:it.icon,ts:now})}else{delete WT.f[id];wtOp({t:'w',tip:'film',id,s:0,b:0,del:true})}wtSave()}
const nxOf=(n,ts)=>({k:'nx',id:n.id,name:n.name,icon:n.icon,ext:n.ext,url:n.url,sid:n.sid,sname:n.sname,scover:n.scover,season:n.season,num:n.num,t:0,d:1,ts});
/* bölümü işaretle: öncekiler de işaretlenir (sezon 0 özel bölümler hariç); kaldırınca o ve sonrakiler kalkar */
function wtMarkEp(ep,on){const sid=String(ep.sid),L=EPS.filter(x=>String(x.sid)===sid),i=L.findIndex(x=>x.id===ep.id);if(i<0)return;
 const R=L.filter(x=>x.season>0),seq=R.length?R:L,si=seq.findIndex(x=>x.id===ep.id),now=Date.now();
 const sr=WT.s[sid]||(WT.s[sid]={name:ep.sname,icon:ep.scover,fin:0,e:{}});
 const tgt=si<0?[ep]:on?seq.slice(0,si+1):seq.slice(si);
 tgt.forEach(x=>{const k=wtKey(x),has=!!sr.e[k];
  if(on&&!has){sr.e[k]=now;wtOp({t:'w',tip:'dizi',id:sid,s:x.season,b:x.num,ad:sr.name,ik:sr.icon,ts:now})}
  if(!on){if(has){delete sr.e[k];wtOp({t:'w',tip:'dizi',id:sid,s:x.season,b:x.num,del:true})}delete HIST['ep:'+x.id]}});
 const last=seq[seq.length-1],fin=!!(last&&sr.e[wtKey(last)]);
 if(fin&&!sr.fin){sr.fin=now;wtOp({t:'w',tip:'dizi',id:sid,s:-1,b:-1,ad:sr.name,ik:sr.icon,ts:now})}
 if(!fin&&sr.fin){sr.fin=0;wtOp({t:'w',tip:'dizi',id:sid,s:-1,b:-1,del:true})}
 const any=Object.keys(sr.e).length>0;
 if(!any&&!sr.fin){delete WT.s[sid];delete HIST['nx:'+sid]}
 else if(on){const n=seq.find(x=>!sr.e[wtKey(x)]);if(n)HIST['nx:'+sid]=nxOf(n,now+1);else delete HIST['nx:'+sid]}
 else if(tgt[0])HIST['nx:'+sid]=nxOf(tgt[0],now+1);
 wtSave();save(pkey('rg-hist'),HIST)}
/* oynatma %90'a gelince (ya da mevcut "izlendi" kuralı) kendiliğinden işaretle */
function wtAuto(it,t,d){if(!it||it.loop||!d||d<60)return;if(t/d<.9&&!isDone(t,d,it.k==='ep'))return;
 if(it.k==='vod'){if(!WT.f[it.id])wtFilm(it,true)}
 else if(it.k==='ep'){if(wtEp(it)||wtAuto.b)return;wtAuto.b=1;ensureEps(it).then(()=>wtMarkEp(it,true)).catch(()=>{}).then(()=>{wtAuto.b=0})}}
/* detay sayfasındaki "İzledim" düğmesi */
function wtToggle(it,e){if(!it)return;const on=!wtDone(it);
 if(it.k==='vod')wtFilm(it,on);
 else if(it.k==='series'){const L=EPS.filter(x=>String(x.sid)===String(it.id));if(!L.length)return toast('Bölümler yüklenmedi','Biraz sonra tekrar dene.',null,2000);const R=L.filter(x=>x.season>0),seq=R.length?R:L;wtMarkEp(on?seq[seq.length-1]:seq[0],on)}
 const nw=wtDone(it);e.innerHTML=(nw?IC.check:WTIC.eye)+`<span>${nw?'İzledim · kaldır':'İzledim'}</span>`;
 toast(nw?'İzlendi olarak işaretlendi':'İzlendi işareti kaldırıldı','',null,1800)}
/* bölüm listesinde uzun basma menüsü */
function wtEpAct(key,m){$('#toast').classList.remove('on');const e=REG.get(key);if(!e)return;const on=m==='1';wtMarkEp(e,on);
 toast(on?'İzlendi olarak işaretlendi':'İzlendi işareti kaldırıldı',on?'Önceki bölümler de işaretlendi.':'Sonraki bölümlerin işareti de kalktı.',null,2200);
 if(cv==='eps'&&SEAS){drawSeason(SEAS.cur);focus($(`#dmore .ep[data-key="${key}"]`)||$('#dmore .ep'))}}
const LP={t:0,pt:0,el:null,fired:0};
function lpOpen(el){const e=REG.get(el.dataset.key);if(!e)return;const on=!wtEp(e);
 toast(`${e.season}. Sezon, ${e.num}. Bölüm`,'',`<div class="bt"><div class="btn sm pri" data-f data-act="wtep" data-key="${el.dataset.key}" data-m="${on?1:0}">${on?'İzledim olarak işaretle':'İzlendi işaretini kaldır'}</div><div class="btn sm" data-f data-act="toastx">Vazgeç</div></div>`,12000);
 focus($('#toast [data-act=wtep]'))}
function lpStart(el){clearTimeout(LP.t);LP.el=el;LP.fired=0;LP.t=setTimeout(()=>{LP.t=0;LP.fired=1;lpOpen(el)},600)}
addEventListener('keydown',e=>{if(LP.t&&e.keyCode!==13){clearTimeout(LP.t);LP.t=0;LP.el=null}},true);
addEventListener('keyup',e=>{if(e.keyCode!==13||!LP.el)return;const el=LP.el,fired=LP.fired;clearTimeout(LP.t);LP.t=0;LP.el=null;LP.fired=0;if(!fired&&el.isConnected)ok(el)});
document.addEventListener('mousedown',e=>{const f=e.target.closest&&e.target.closest('[data-lp="ep"]');if(!f||scr!=='app')return;clearTimeout(LP.pt);LP.pt=setTimeout(()=>{f.dataset.lpd='1';lpOpen(f)},700)});
document.addEventListener('mouseup',()=>clearTimeout(LP.pt));

/* ---- Profilim ---- */
function cwAll(){const seen=new Set();return Object.values(HIST).filter(h=>h.k==='nx'||(h.k!=='sl'&&hPart(h))).sort((a,b)=>b.ts-a.ts).filter(h=>{
 if(h.k==='vod'&&WT.f[h.id])return false;if(h.sid&&WT.s[h.sid]&&WT.s[h.sid].fin)return false;if(h.k==='ep'&&wtEp(h))return false;
 const g=h.sid?'s'+h.sid:h.k+h.id;if(seen.has(g))return false;seen.add(g);return true}).slice(0,40)}
function meRows(){
 const my=MYL.slice().reverse().map(poster),cw=cwAll().map(cwCard),
  fl=Object.keys(WT.f).map(id=>({k:'vod',id,name:WT.f[id].name,icon:WT.f[id].icon,ext:WT.f[id].ext||'',ts:WT.f[id].ts})).sort((a,b)=>b.ts-a.ts).map(poster),
  sr=Object.keys(WT.s).filter(id=>WT.s[id].fin).map(id=>({k:'series',id,name:WT.s[id].name,icon:WT.s[id].icon,ts:WT.s[id].fin})).sort((a,b)=>b.ts-a.ts).map(poster);
 const df=DF.map(dfCard);const h=row('Defterim · '+DF.length+' cümle',df)+row('Listem',my)+row('Devam ettiklerim',cw)+row('İzlenen filmler',fl)+row('Bitirilen diziler',sr);
 return h||'<p class="empty">Henüz bir şey yok. Listene içerik ekle ya da "İzledim" diye işaretle.</p>'}

/* ---------- görsel yardımcılar ---------- */
const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const artN=s=>{const h=hue(s);return`linear-gradient(160deg,hsl(${h} 32% 24%),#0a0d12)`};
const isz=(u,w)=>String(u||'').replace(/(image\.tmdb\.org\/t\/p\/)(original|w\d+)\//,'$1'+w+'/');
const IMG={q:[],act:{},bad:new Set(),io:null,
 host(u){try{return new URL(u,location.href).host}catch(e){return''}},
 panel(){return ACC&&ACC.srv?this.host(ACC.srv):''},
 scan(){const L=document.querySelectorAll('img[data-src]:not([data-o])');if(!L.length)return;
  if(!this.io&&'IntersectionObserver' in window)this.io=new IntersectionObserver(es=>es.forEach(e=>{const el=e.target;if(e.isIntersecting){if(this.q.indexOf(el)<0)this.q.push(el)}else{const i=this.q.indexOf(el);if(i>=0)this.q.splice(i,1)}this.pump()}),{rootMargin:'250px'});
  L.forEach(el=>{el.setAttribute('data-o','');if(this.bad.has(el.dataset.src))return el.remove();if(this.io)this.io.observe(el);else this.q.push(el)});if(!this.io)this.pump()},
 pump(){const ph=this.panel();for(let i=0;i<this.q.length;i++){const el=this.q[i];if(!el.isConnected||!el.dataset.src){this.q.splice(i--,1);continue}
   const src=el.dataset.src,h=this.host(src),lim=h===ph?2:6;if((this.act[h]||0)>=lim)continue;this.q.splice(i--,1);this.act[h]=(this.act[h]||0)+1;if(this.io)this.io.unobserve(el);
   const done=()=>{this.act[h]--;setTimeout(()=>this.pump(),h===ph?120:0)};
   el.onload=()=>{el.parentNode&&el.parentNode.classList.add('im');done()};el.onerror=()=>{this.bad.add(src);el.remove();done()};
   el.removeAttribute('data-src');el.src=src}}};
const img=(src,cls,w)=>src&&!IMG.bad.has(src)?`<img decoding="async" data-src="${esc(w?isz(src,w):src)}"${cls?` class="${cls}"`:''}>`:'';
const row=(h,it)=>it.length?`<div class="rt">${h}</div><div class="row">${it.join('')}</div>`:'';
const poster=it=>`<div class="po" data-f data-act="open" data-key="${reg(it)}" style="background:${artN(it.name)}">${img(it.icon,0,'w342')}${wtDone(it)?'<i class="wk">'+IC.check+'</i>':''}<div class="pt${hue(it.name)%2?' os':''}">${esc(dispName(it.name).t)}</div></div>`;
const cwCard=h=>{const ep=h.k==='ep'||h.k==='nx',it=ep?{k:'ep',id:h.id,name:h.name,icon:h.icon,ext:h.ext,url:h.url,sid:h.sid,sname:h.sname,scover:h.scover,season:h.season,num:h.num}:{k:h.k,id:h.id,name:h.name,icon:h.icon,ext:h.ext,url:h.url};
 const t=dispName(ep?h.sname:h.name).t,sub=h.k==='nx'?`S${h.season}:B${h.num}, ${h.name}`:ep?`S${h.season}:B${h.num}, ${Math.max(1,Math.round((h.d-h.t)/60))} dk kaldı`:`${Math.max(1,Math.round((h.d-h.t)/60))} dk kaldı`;
 return`<div class="ls" data-f data-act="cw" data-key="${reg(it)}" style="background:${artN(t)}">${img(ep?(h.scover||h.icon):h.icon,0,'w500')}${h.k==='nx'?'<span class="tag2">Sıradaki bölüm</span>':''}<div class="lt">${esc(clean(t))}<small>${esc(sub)}</small></div>${h.k==='nx'?'':`<div class="pb"><div style="width:${h.t/h.d*100}%"></div></div>`}</div>`};
const lcCard=it=>`<div class="lc" data-f data-act="live" data-key="${reg(it)}">${isFav(it.id)?`<em class="fst">${IC.starf}</em>`:'<i></i>'}<b>${it.num||''}</b><div>${esc(clean(it.name))}</div>${img(it.icon)}</div>`;
const tvi=it=>`<div class="tvi" data-f data-act="live" data-key="${reg(it)}" data-pv="1">${img(it.icon)}<span>${it.num||''}</span><div><b>${esc(clean(it.name))}</b><small>${it.arch?'Arşiv var':''}</small></div>${isFav(it.id)?`<em>${IC.star}</em>`:''}</div>`;
const srchBtn=(s,t)=>`<div class="btn sm" data-f data-act="srch" data-s="${s}">${IC.search} ${t}</div>`;
/* 01:45:10 -> 1 sa 45 dk, 00:50:24 -> 50 dk */
const fmtDur=d=>{const m=String(d||'').match(/^(\d{1,2}):(\d{2}):(\d{2})$/);if(!m)return d||'';const h=+m[1],mi=+m[2]+(+m[3]>=30?1:0);return h?`${h} sa ${mi} dk`:`${mi} dk`};
/* 'Run Away - S01E01 - Görmek İnanmaktır' -> 'Görmek İnanmaktır' */
const epTitle=e=>{let t=String(e.name||'');const sn=String(e.sname||'');if(sn&&t.toLowerCase().indexOf(sn.toLowerCase())===0)t=t.slice(sn.length);const tr=x=>x.replace(/^[\s\-–:.|]+|[\s\-–:.|]+$/g,'');t=tr(tr(t.replace(/\bS\d{1,2}\s*[.\-_ ]?\s*E\d{1,3}\b/i,'')).replace(/^\d{1,2}x\d{1,3}\b/i,'')).trim();return t&&!/^\d+$/.test(t)&&!/^b[öo]l[üu]m\s*\d+$/i.test(t)?t:''};
const TAGS=/\s*\b(NF|ATVP|AMZN|DSNP|HMAX|MAX|TVBU|PMTP|HULU|PCOK|SKST|CRAV|STAN|RTL\+?|WEB[- ]?DL|WEBRip|HDR|DV|4K|UHD|FHD|HD|1080p|720p|2160p|x264|x265|HEVC|MULTI|DUAL|TR|Altyaz[ıi]l[ıi]|Dublaj)\b\s*$/i;
const dispName=n=>{let t=clean(n),y='';for(let k=0;k<4;k++){const b=t.replace(TAGS,'');if(b===t)break;t=b}const m=t.match(/^(.*\S)\s*[\(\[](\d{4})[\)\]]\s*([^()\[\]]{0,24})$/);if(m&&m[1].length>1&&(!m[3]||!/[a-zçğıöşü]{4,}\s+[a-zçğıöşü]{4,}/.test(m[3]))){t=m[1];y=m[2]}for(let k=0;k<4;k++){const b=t.replace(TAGS,'');if(b===t)break;t=b}return{t:t.trim()||clean(n),y}};
function heroHTML(it,btns){const bd=it.bd||'',pic=bd||it.icon;
 const dn=dispName(it.name);let nm=dn.t,dt='';if(dn.y&&!it.year)it={...it,year:dn.y};const dm=nm.match(/^(.*?)\s*\(?(\d{2}\.\d{2}\.\d{4})\)?\s*$/);if(dm&&dm[1].length>2){nm=dm[1].replace(/[\s:\-]+$/,'');dt=dm[2]}
 const meta=[it.year,it.rating&&+it.rating?'Puan '+(+it.rating).toFixed(1):'',it.genre,fmtDur(it.dur),dt].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('');
 return`<div class="bd" style="background:${artN(it.name)}">${img(pic,bd?'':'pb2',bd?'w1280':'w342')}</div><div class="hc"><div class="tl${nm.length>38?' s':nm.length>20?' m':''}">${esc(nm)}</div><div class="meta">${meta}</div>${it.plot?`<p class="ds">${esc(it.plot.length>260?it.plot.slice(0,257)+'…':it.plot)}</p>`:'<p class="ds"></p>'}${btns||''}</div>`}
const heroBtns=it=>{const k=reg(it);if(it.k==='ep'){const h=HIST['ep:'+it.id],go=h&&h.t>30;const sk=reg({k:'series',id:it.sid,name:it.sname,icon:it.scover});
  return`<div class="bt"><div class="btn pri" data-f data-act="cw" data-key="${k}">${IC.play} ${go?'Devam et':'İzle'} S${it.season}:B${it.num}</div><div class="btn" data-f data-act="open" data-key="${sk}">Bölümler</div></div>`}
 const h=HIST[it.k+':'+it.id],go=hPart(h);return`<div class="bt"><div class="btn pri" data-f data-act="${it.k==='vod'?'playv':'open'}" data-key="${k}">${IC.play} ${it.k==='series'?'Bölümler':go?'Devam et':'Oynat'}</div><div class="btn" data-f data-act="open" data-key="${k}">Ayrıntılar</div></div>`};
function toast(title,text,btns,ms,mid){if(BABY.on)return;const t=$('#toast');t.classList.toggle('mid',!!mid);t.innerHTML=`<b>${esc(title)}</b>${text?`<span>${esc(text)}</span>`:''}${btns||''}`;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>{t.classList.remove('on');if(cur&&t.contains(cur))unf()},ms||5000)}

/* =========================================================
   GÖRÜNÜMLER
   ========================================================= */
const V={},AF={};
V.me=()=>{HKEY=null;return`<div class="btop"><h1>Profilim</h1></div><div class="rows nx" id="brows">${meRows()}</div>`};
/* ---------- Netflix tarzı: odaktaki kart genişler, altında bilgi; sayfanın arkasında odaktaki içeriğin görseli ---------- */
let PBGK=null,PBGT=null,RIT=null;
function pbgSet(it){const b=$('#pbg');if(!b||!it)return;const k=reg(it);if(PBGK===k)return;PBGK=k;clearTimeout(PBGT);PBGT=setTimeout(()=>{const sr=it.k==='ep'?REG.get('series:'+it.sid)||{}:it,pic=sr.bd||it.bd||sr.icon||it.icon||it.scover;
  if(!pic||IMG.bad.has(pic)){b.style.backgroundImage='';b.classList.remove('on');return}const u=isz(pic,(sr.bd||it.bd)?'w1280':'w500');const im=new Image();im.onload=()=>{if(PBGK!==k)return;b.style.backgroundImage=`url("${u}")`;b.classList.add('on')};im.src=u},REP?700:400)}
const KTR={vod:'Film',series:'Dizi',ep:'Dizi',live:'Kanal'};
function rinfoMeta(it){const sr=it.k==='ep'?REG.get('series:'+it.sid)||{}:it,dn=dispName(it.k==='ep'?(it.sname||sr.name||it.name):it.name);
 const parts=[KTR[it.k]||'',sr.genre?String(sr.genre).split(/[,/]/)[0].trim():'',sr.year||dn.y||'',sr.seasons?sr.seasons+' Sezon':'',sr.rating&&+sr.rating?'★ '+(+sr.rating).toFixed(1):''].filter(Boolean);
 let sub='';if(it.k==='ep')sub=`S${it.season}:B${it.num} · ${it.name||''}`;return{t:dn.t,meta:parts,plot:sr.plot||it.plot||'',sub}}
function rinfo(e){const row=e&&e.parentElement;if(!row||!row.classList.contains('row')||!row.closest('.rows.nx'))return;const it=REG.get(e.dataset.key);if(!it||it.k==='live'||it.radio){const ob=$('.rinfo');if(ob)ob.remove();return}pbgSet(it);
 let box=$('.rinfo');if(!box||box.previousElementSibling!==row){if(box)box.remove();box=document.createElement('div');box.className='rinfo';row.after(box)}
 const draw=()=>{const m=rinfoMeta(it);box.innerHTML=`<div class="rim">${m.meta.map(x=>`<span>${esc(x)}</span>`).join('<i>•</i>')}</div>${m.sub?`<div class="ris">${esc(m.sub)}</div>`:''}<p>${esc(m.plot||'')}</p>`};draw();
 clearTimeout(RIT);if(it.k==='vod'&&!it.plot&&!it._inf&&ACC.type==='xt')RIT=setTimeout(async()=>{if(cur!==e)return;it._inf=1;const j=await API.vodInfo(it.id).catch(()=>null),inf=(j&&j.info)||{};
  it.plot=inf.plot||inf.description||'';it.genre=it.genre||inf.genre||'';it.year=it.year||String(inf.releasedate||inf.release_date||'').slice(0,4);it.bd=it.bd||(Array.isArray(inf.backdrop_path)&&inf.backdrop_path[0])||'';
  if(cur===e){draw();cardBd(e,it);PBGK=null;pbgSet(it)}},450);cardBd(e,it)}
/* genişleyen kartta yatay görsel: arka plan görseli varsa o, yoksa afiş */
function cardBd(e,it){if(!e.classList.contains('po'))return;const sr=it.k==='ep'?REG.get('series:'+it.sid)||{}:it,bd=sr.bd||it.bd;if(!bd||IMG.bad.has(bd)||e.querySelector('.pbx'))return;const im=new Image();im.className='pbx';im.decoding='async';im.onload=()=>{if(e.isConnected)e.appendChild(im)};im.src=isz(bd,'w780')}
let HKEY=null,GRID=null;
V.home=()=>{const cw=cwList();HKEY=null;return`<div class="rows nx" id="hrows">${SUB.card()}${heroCont(cw)}${teamDay()}${row('İzlemeye devam et',cw.map(cwCard))}${row('Listem',MYL.slice().reverse().map(poster))}<div id="hmore"><div class="spin sm"></div></div></div>`};
let HL=[];
/* ===== vitrinler: ana sayfada en son izlenen, Filmler/Diziler'de öne çıkan içerik ===== */
const AUDN={tur:'Türkçe',eng:'İngilizce',ger:'Almanca',deu:'Almanca',fre:'Fransızca',fra:'Fransızca',spa:'İspanyolca',ita:'İtalyanca',swe:'İsveççe',kor:'Korece',jpn:'Japonca',rus:'Rusça',ara:'Arapça'};
function heroBox(o){return`<div class="hb2 band"><div class="hb2t"><small>${esc(o.lab)}</small><b class="${o.t.length>24?'s':''}">${esc(o.t)}</b><span>${esc(o.meta||'')}</span>${o.tags&&o.tags.length?`<div class="hb2g">${o.tags.map(x=>`<em class="${x[1]||''}">${esc(x[0])}</em>`).join('')}</div>`:''}${o.plot?`<p>${esc(o.plot)}</p>`:''}<div class="hb2b">${o.btns}</div></div>
 <div class="hb2i${o.wide?'':' nw'}" style="background:${artN(o.t)}">${o.pic?img(o.pic,'',o.wide?'w1280':'w500'):''}</div></div>`}
function heroCont(cw){const h=cw&&cw[0];if(!h)return'';const ep=h.k==='ep'||h.k==='nx',sr=h.sid&&REG.get('series:'+h.sid),it=ep?{k:'ep',id:h.id}:null;
 const t=dispName(ep?(h.sname||h.name):h.name).t,left=h.d>1?Math.max(1,Math.round((h.d-h.t)/60)):0;
 const meta=ep?`Sezon ${h.season} · Bölüm ${h.num}${h.k==='nx'?' · Sıradaki bölüm':left?' · '+left+' dk kaldı':''}`:`Film${left?' · '+left+' dk kaldı':''}`;
 const pk=ep?'s:'+h.sid:'v:'+h.id,pr=(PF&&PF[pk])||{},tags=[];if(pr.a)tags.push([(AUDN[pr.a]||String(pr.a).toUpperCase())+' ses','g']);if(pr.os&&String(pr.os).indexOf('tr:')===0)tags.push(['Türkçe altyazı (çeviri)','g']);else if(pr.os||pr.s)tags.push(['Altyazılı','g']);
 const raw=String(ep?(h.sname||''):(h.name||''));if(/\b(4K|UHD)\b/i.test(raw))tags.push(['4K']);else if(/\b(FHD|1080)/i.test(raw))tags.push(['HD']);
 const key=reg(ep?{k:h.k==='nx'?'ep':'ep',id:h.id,name:h.name,icon:h.icon,ext:h.ext,url:h.url,sid:h.sid,sname:h.sname,scover:h.scover,season:h.season,num:h.num}:{k:'vod',id:h.id,name:h.name,icon:h.icon,ext:h.ext,url:h.url});
 const skey=ep?reg({k:'series',id:h.sid,name:h.sname,icon:h.scover}):'';
 const btns=`<div class="btn pri" data-f data-act="${ep?'playe':'playv'}" data-key="${key}">${IC.play} ${h.k==='nx'?'İzle':'Devam et'}</div>`+(ep?`<div class="btn" data-f data-act="heps" data-key="${skey}">Bölümler</div>`:`<div class="btn" data-f data-act="open" data-key="${key}">Ayrıntılar</div>`);
 return heroBox({lab:'Kaldığın yerden devam',t,meta,tags,btns,pic:(sr&&sr.bd)||h.scover||h.icon,wide:!!(sr&&sr.bd)})}
function heroPromo(k,L){const C=L.filter(x=>x&&x.icon&&(x.plot||x.bd)),it=C.length?C[Math.floor(Math.random()*Math.min(C.length,8))]:(L.find(x=>x&&x.icon)||L[0]);if(!it)return'';const key=reg(it),dn=dispName(it.name);
 const meta=[k==='series'?'Dizi':'Film',it.genre?String(it.genre).split(/[,/]/)[0].trim():'',it.year||dn.y||'',it.rating&&+it.rating?'★ '+(+it.rating).toFixed(1):''].filter(Boolean).join(' · ');
 const btns=k==='vod'?`<div class="btn pri" data-f data-act="playv" data-key="${key}">${IC.play} Oynat</div><div class="btn" data-f data-act="open" data-key="${key}">Ayrıntılar</div>`:`<div class="btn pri" data-f data-act="open" data-key="${key}">${IC.play} İzle</div>`;
 return heroBox({lab:k==='series'?'Öne çıkan dizi':'Öne çıkan film',t:dn.t,meta,plot:it.plot?(it.plot.length>190?it.plot.slice(0,187)+'…':it.plot):'',btns,pic:it.bd||it.icon,wide:!!it.bd})}
/* ana sayfa konumu: hangi şeritte, hangi kartta kalındıysa dönüşte oradan devam */
let HPOS=null;
function homeSave(){const c=cur&&cur.isConnected&&cur.closest('#view')?cur:null;const row=c&&c.closest('.row');if(!row){HPOS=null;return}
 const t=row.previousElementSibling,title=t&&t.classList.contains('rt')?t.textContent.replace(/\s+/g,' ').trim():'',R=[...$$('#view .row')];
 HPOS={title,ri:R.indexOf(row),key:c.dataset.key||'',ii:[...row.querySelectorAll('[data-f]')].indexOf(c),top:$('#view').scrollTop}}
function homeRestore(tok){if(!HPOS)return;const P=HPOS,t0=Date.now();const tryIt=()=>{if(tok!==RT||cv!=='home'){return}
  const R=[...$$('#view .row')];let row=R.find(r=>{const t=r.previousElementSibling;return t&&t.classList.contains('rt')&&t.textContent.replace(/\s+/g,' ').trim()===P.title});
  if(!row&&!P.title)row=R[P.ri];
  if(row){const I=[...row.querySelectorAll('[data-f]')];const el=(P.key&&I.find(x=>x.dataset.key===P.key))||I[Math.min(Math.max(P.ii,0),I.length-1)];if(el){HPOS=null;focus(el);return}}
  if(Date.now()-t0<8000)setTimeout(tryIt,250);else HPOS=null};tryIt()}
AF.home=async(a,tok)=>{homeRestore(tok);const cw=cwList();let first=null,n=0;
 const put=h=>{if(tok!==RT||!$('#hmore'))return;const sp=$('#hmore > .spin');if(sp)sp.remove();$('#hmore').insertAdjacentHTML('beforeend',h);n++;if(!cur||!cur.isConnected)focus($('#view [data-f]:not(.subc)')||$('#view [data-f]'))};
 if(cw.length){const h=REG.get($('#hrows .ls').dataset.key);if(h)setHero(h)}
 try{const fav=FAVL.filter(f=>!isInfoCh(f)),ids={};fav.forEach(f=>ids[f.id]=1);let rest=[];
  if(fav.length<14){const lcs=visCats('live',await API.cats('live')).filter(c=>!catLocked(c));if(lcs[0])rest=(await API.items('live',lcs[0].id)).filter(c=>!isInfoCh(c)&&!ids[c.id])}
  HL=fav.concat(rest).slice(0,14);if(tok!==RT)return;
  if(HL.length)put(`<div class="rt">${fav.length?'Favoriler ve tüm kanallar':'Şimdi canlı'}</div><div class="row" id="hlive">${HL.map(lcCard).join('')}<div class="lc more" data-f data-act="nav" data-v="live"><b>Tüm kanallar</b><small>Canlı TV</small></div></div>`)}catch(e){}
 for(const k of['vod','series']){let cs;try{cs=visCats(k,await API.cats(k)).filter(c=>!catLocked(c))}catch(e){continue}if(tok!==RT)return;if(!cs.length)continue;
  let it=await API.items(k,cs[0].id).catch(()=>[]);if(tok!==RT)return;if(k==='vod')it=[...it].sort((x,y)=>y.added-x.added);
  if(!first&&it[0]){first=it[0];if(!cw.length)setHero(first)}
  if(it.length)put(row(`${k==='vod'?'Filmler':'Diziler'}, ${esc(catNm(cs[0]))}`,it.slice(0,16).map(poster)))}
 if(tok!==RT)return;const sp=$('#hmore > .spin');if(sp)sp.remove();if(!n&&!cw.length&&!FAVL.length)$('#hmore').innerHTML='<div class="empty">Bu listede film veya dizi bulunamadı. Sol menüden Canlı TV’ye geçebilirsin.</div>';
 if(!cur||!cur.isConnected)focus($('#view [data-f]'))};
function setHero(it){const k=reg(it);if(!$('#hero')){pbgSet(it);return}if(HKEY===k)return;HKEY=k;let v=it;
 if(it.k==='ep'){const sr=REG.get('series:'+it.sid)||{},h=HIST['ep:'+it.id],nx=!(h&&h.t>30);v={k:'series',id:it.sid,name:it.sname,icon:it.scover,bd:sr.bd,year:sr.year,genre:sr.genre,rating:sr.rating,dur:nx?`Sıradaki bölüm: S${it.season}:B${it.num}`:`S${it.season}:B${it.num}, ${Math.max(1,Math.round((h.d-h.t)/60))} dk kaldı`,plot:sr.plot||it.name}}
 else if(it.k==='vod'){const h=HIST['vod:'+it.id];if(hPart(h))v={...it,dur:`${Math.max(1,Math.round((h.d-h.t)/60))} dk kaldı`}}
 const html=heroHTML(v,it.k==='live'?'':heroBtns(it)),put=()=>{if(HKEY!==k||!$('#hero'))return;const hadF=cur&&cur.closest('#hero')?cur.dataset.act:null;$('#hero').innerHTML=html;if(hadF)focus($('#hero [data-act="'+hadF+'"]')||$('#hero [data-f]'))};
 const pic=v.bd||v.icon,src=pic&&!IMG.bad.has(pic)?isz(pic,v.bd?'w1280':'w342'):'';if(!src||!window.Image)return put();
 const im=new Image();let done=0;const fin=()=>{if(done)return;done=1;put()};im.decoding='async';im.onerror=fin;im.src=src;setTimeout(fin,1800);if(im.decode)im.decode().then(fin,fin);else im.onload=fin}

V.tv=()=>`<div class="lvhero"><div id="mv"></div><div class="lvfade"></div><div class="lvinfo" id="mi"></div></div><div class="btop"><h1>Canlı TV</h1><div class="btn sm" data-f data-act="catpick" data-t="live">${IC.guide} Kategoriler</div>${srchBtn('live','Kanallarda ara')}</div><div class="lvbot"><div class="lvcats" id="catl"><div class="spin sm"></div></div><div class="lvrow" id="chl"></div></div>`;
AF.tv=async(a,tok,sel)=>{const cs=visCats('live',await API.cats('live'));if(tok!==RT)return;
 const items=[...(FAVL.length?[{id:'__fav',name:'Favoriler',star:1}]:[]),...cs];
 $('#catl').innerHTML=items.map(c=>`<div class="chip" data-f data-act="cat" data-t="live" data-c="${esc(c.id)}"${c.adult?' data-ad="1"':''}>${c.star?IC.star:catLocked(c)?IC.lock:''}${esc(c.star?c.name:catNm(c))}</div>`).join('')||'<div class="empty">Kanal kategorisi yok.</div>';
 const want=ST.lastCat&&items.find(c=>c.id===ST.lastCat&&!catLocked(c))?ST.lastCat:(items.find(c=>c.id!=='__fav'&&!catLocked(c))||{}).id;
 if(want!=null)await loadCat('live',want,tok);if(tok!==RT)return;
 if(sel&&$('#view '+sel))focus($('#view '+sel));else if(!cur||!cur.isConnected||cur.closest('#view'))focus($('#chl [data-f]')||$('#catl [data-f]'))};
const lcc=it=>`<div class="lcc" data-f data-act="live" data-key="${reg(it)}" data-pv="1"><div class="lct">${img(it.icon)}<span>${it.num||''}</span>${isFav(it.id)?`<em>${IC.star}</em>`:''}</div><b>${esc(clean(it.name))}</b><small class="lnow" data-id="${esc(it.id)}">${it.arch?'Arşiv var':'&nbsp;'}</small><div class="pg"><div></div></div></div>`;
function fillNow(list,tok){if(!ST.cardEpg)return;list.slice(0,8).forEach((it,i)=>setTimeout(()=>{if(tok!==RT)return;API.epg(it.id,2).then(ep=>{const el=$(`#chl .lnow[data-id="${CSS.escape(it.id)}"]`);if(!el)return;const n=ep.find(e=>e.s<=Date.now()&&e.e>Date.now());if(!n)return;el.textContent=n.title;el.nextElementSibling.firstElementChild.style.width=Math.min(100,(Date.now()-n.s)/(n.e-n.s)*100)+'%'})},800+i*400))}
let CTX=[],LCN=0;
async function loadCat(k,cid,tok){tok=tok||RT;let sc=null;$$('#catl [data-act=cat]').forEach(c=>{const on=c.dataset.c===cid;c.classList.toggle('sel',on);if(on)sc=c});
 if(sc){const rw=sc.parentElement;try{rw.scrollTo({left:Math.max(0,sc.offsetLeft-rw.clientWidth/2+sc.offsetWidth/2),behavior:'auto'})}catch(e){rw.scrollLeft=Math.max(0,sc.offsetLeft-80)}}
 const box=k==='live'?$('#chl'):$('#vg');if(!box)return;box.innerHTML='<div class="spin sm"></div>';let it;
 try{it=cid==='__fav'?FAVL.slice():await API.items(k,cid)}catch(e){if(tok===RT)box.innerHTML=`<div class="empty err2">${esc(e.message)}</div>`;return}
 if(tok!==RT)return;if(k==='live'){ST.lastCat=cid;saveST();CTX=it;LCN=40;box.innerHTML=it.slice(0,40).map(lcc).join('')||'<div class="empty">Bu kategoride kanal yok.</div>';box.scrollLeft=0;fillNow(it,tok)}
 else{GRID={k,items:it,n:0};box.innerHTML='';gridMore();if(!it.length)box.innerHTML='<div class="empty">Bu kategoride içerik yok.</div>'}}
function gridTrim(e){const b=$('#vg');if(!GRID||!b)return;const i=Array.prototype.indexOf.call(b.children,e);if(i<0)return;const want=Math.max(0,Math.floor((i-96)/12)*12),c0=GRID.c0||0;
 if(want>c0){for(let j=c0;j<want;j++){const el=b.children[j];if(el&&!el.dataset.cold){el.innerHTML='';el.dataset.cold='1'}}}
 else if(want<c0){const t=document.createElement('div');for(let j=want;j<c0;j++){const el=b.children[j],it=GRID.items[j];if(el&&el.dataset.cold&&it){t.innerHTML=poster(it);el.replaceWith(t.firstElementChild)}}}
 GRID.c0=want}
function gridMore(){if(!GRID)return;const b=$('#vg');if(!b)return;const nx=GRID.items.slice(GRID.n,GRID.n+60);GRID.n+=nx.length;b.insertAdjacentHTML('beforeend',nx.map(poster).join(''))}
let MT=null,CT=null;
function miniDraw(it){const m=$('#mv');if(!m||!it)return;miniStop();m.innerHTML=img(it.icon);
 const cat=(API.C.clive&&null)||'';
 $('#mi').innerHTML=`${img(it.icon,'lvlogo')}<div class="meta"><span class="q on">● Canlı</span>${it.num?`<span>${it.num}</span>`:''}${it.arch?'<span>Arşiv var</span>':''}${isFav(it.id)?'<span>Favori</span>':''}</div><div class="mt">${esc(clean(it.name))}</div><div id="mepg"><span style="color:var(--mut)">Program bilgisi yükleniyor…</span></div><div class="hint3">OK ile tam ekran izle</div>`;
 clearTimeout(miniDraw.t);miniDraw.t=setTimeout(()=>API.epg(it.id,3).then(ep=>{if(!$('#mepg')||REG.get(cur&&cur.dataset.key)!==it)return;const n=ep.find(e=>e.s<=Date.now()&&e.e>Date.now()),x=ep.find(e=>e.s>Date.now());
  $('#mepg').innerHTML=n?`<div class="mnow">${esc(n.title)}</div><div class="mtime">${hhmm(n.s)} – ${hhmm(n.e)}, ${Math.max(1,Math.round((n.e-Date.now())/60000))} dk kaldı</div><div class="pg"><div style="width:${Math.min(100,(Date.now()-n.s)/(n.e-n.s)*100)}%"></div></div>${x?`<div class="mnext">Sonra: ${esc(x.title)}, ${hhmm(x.s)}</div>`:''}`:'<span style="color:var(--mut)">Program bilgisi yok</span>'}),700);
 clearTimeout(MT);if(miniOn())MT=setTimeout(()=>{if(cur&&REG.get(cur.dataset.key)===it&&cv==='tv'&&scr==='app')miniPlay(it)},1500)}
const miniOn=()=>ST.mini===1;
function miniPlay(it){const m=$('#mv');if(!m)return;const r=m.getBoundingClientRect(),sr=$('#stage').getBoundingClientRect();if(!sr.width)return;
 const u=1280/sr.width,x=(r.left-sr.left)*u,y=(r.top-sr.top)*u,w=r.width*u,h=r.height*u,k=1920/(innerWidth||1920);
 $('#hole').style.clipPath=`path(evenodd,"M0 0H1280V720H0Z M${x} ${y}h${w}v${h}h${-w}Z")`;
 LOG.add('info','Önizleme başlatıldı',{kanal:it.name});
 AV.open(API.url(it),{x:Math.round((STX+x*STS)*k),y:Math.round((STY+y*STS)*k),w:Math.round(w*STS*k),h:Math.round(h*STS*k)},{error:()=>{miniStop();if($('#mepg'))toast('Önizleme açılamadı','Tam ekranda tekrar denenecek.',0,2500)}});
 document.documentElement.classList.add('vid')}
function miniStop(){clearTimeout(MT);if(scr==='app'&&AV.st!=='none'){AV.close();document.documentElement.classList.remove('vid')}}

let BR=null;
const browseView=(k,h)=>{HKEY=null;return`<div class="btop"><h1>${h}</h1><div class="btn sm" data-f data-act="catpick" data-t="${k}">${IC.guide} Kategoriler</div>${srchBtn(k,(k==='series'?'Dizilerde':'Filmlerde')+' ara')}</div><div class="rows nx" id="brows"><div class="spin sm"></div></div>`};
V.series=()=>browseView('series','Diziler');V.films=()=>browseView('vod','Filmler');
async function newItems(k){const ck='rg-new-'+k+'-'+(ACC.u||''),c=load(ck,null);let L=c&&Date.now()-c.t<12*3600e3?c.v:null;
 if(!L){const t0=Date.now(),all=await API.all(k),lim=Date.now()/1000-7*86400,now=Date.now()/1000+86400;L=all.filter(x=>x.added>lim&&x.added<now).sort((a,b)=>b.added-a.added).slice(0,200);try{save(ck,{t:Date.now(),v:L})}catch(e){}
  LOG.add('info','Yeni eklenenler hesaplandı',{tur:k,toplam:all.length,yeni:L.length,tarihsiz:all.filter(x=>!x.added).length,ms:Date.now()-t0})}
 const ok=new Set(visCats(k,await API.cats(k)).filter(c=>!catLocked(c)).map(c=>c.id));return L.filter(x=>ok.has(x.cat))}
/* yer tutucu hemen konur, sayfa kaymaz; içerik gelince yerine oturur. boş çıkarsa yumuşakça kapanır ve 3 saat bir daha yer tutulmaz */
async function newRow(k,tok){const b=$('#brows');if(!b)return;const ck='rg-new-'+k+'-'+(ACC.u||''),c=load(ck,null),fresh=c&&Date.now()-c.t<12*3600e3;
 if(fresh&&!c.v.length)return;
 const cwT=b.firstElementChild&&b.firstElementChild.classList.contains('rt')&&/^İzlemeye devam et/.test(b.firstElementChild.textContent)?b.firstElementChild.nextElementSibling:null;
 (cwT||b).insertAdjacentHTML(cwT?'afterend':'afterbegin',`<div class="rt" id="rnewt">Yeni eklenenler<small class="rtn">${fresh?'son 7 gün':'son 7 gün · yükleniyor…'}</small></div><div class="row" id="rnew">${fresh?'':Array.from({length:7},()=>'<div class="po sk"><span>Yükleniyor…</span></div>').join('')}</div>`);
 if(!fresh)await new Promise(r=>setTimeout(r,800));if(tok!==RT)return;let L=[];try{L=await newItems(k)}catch(e){}if(tok!==RT)return;const row=$('#rnew'),t=$('#rnewt');if(!row)return;
 if(!L.length){[t,row].forEach(x=>x.classList.add('gone'));setTimeout(()=>{t.remove();row.remove()},320);return}
 t.querySelector('.rtn').textContent='son 7 gün · '+L.length;
 row.innerHTML=L.slice(0,16).map(poster).join('')+(L.length>16?`<div class="more" data-f data-act="catall" data-t="${k}" data-c="__new" data-n="Yeni eklenenler"><b>Tümünü gör</b><small>${L.length} ${k==='vod'?'film':'dizi'}</small></div>`:'')}
async function browseAF(k,tok){const cs=visCats(k,await API.cats(k));if(tok!==RT)return;BR={k,cs,shown:0,tok,busy:0};{const cw=cwList().filter(h=>k==='series'?!!h.sid:(!h.sid&&h.k!=='ep'&&h.k!=='nx'));$('#brows').innerHTML=(cw.length?row('İzlemeye devam et',cw.map(cwCard)):'')+(cs.length?'':'<div class="empty">Bu listede içerik yok.</div>')}if(cs.length)newRow(k,tok);
 await browseMore();if(tok!==RT)return;
 {const b=$('#brows');if(b&&!b.querySelector('.hb2')){const L=[...b.querySelectorAll('.row[data-cat] .po')].slice(0,24).map(e=>REG.get(e.dataset.key)).filter(Boolean);const h=heroPromo(k,L);if(h)b.insertAdjacentHTML('afterbegin',h)}}
 if(!cur||!cur.isConnected||cur.closest('#view'))focus($('#brows [data-f]'))}
AF.series=(a,t)=>browseAF('series',t);AF.films=(a,t)=>browseAF('vod',t);
async function rowFill(B,cid,nm){const tok=B.tok;let it=[];try{it=await API.items(B.k,cid)}catch(e){}if(tok!==RT)return;const row=$(`#brows .row[data-cat="${CSS.escape(cid)}"]`);if(!row||row.dataset.cold)return;
 if(!it.length){row.previousElementSibling.remove();row.remove();return}if(B.k==='vod')it=[...it].sort((a,b)=>b.added-a.added);row.dataset.n=nm;
 if(!$('#brows .hb2')&&it.length){const h=heroPromo(B.k,it.slice(0,16));if(h){const b=$('#brows');b.insertAdjacentHTML('afterbegin',h)}}
 row.innerHTML=it.slice(0,16).map(poster).join('')+`<div class="more" data-f data-act="catall" data-t="${B.k}" data-c="${esc(cid)}" data-n="${esc(nm)}"><b>Tümünü gör</b><small>${it.length} ${B.k==='vod'?'film':'dizi'}</small></div>`;
 if(!HKEY&&it[0])setHero(it[0])}
/* bellek: odaktan uzak satırların içini boşalt, yaklaşınca geri doldur */
let COLDR=null;
function rowsTrim(rw){if(!BR||rw===COLDR)return;COLDR=rw;const rows=[...$('#brows').children].filter(x=>x.classList.contains('row')&&x.dataset.cat),i=rows.indexOf(rw);
 rows.forEach((r,j)=>{const far=j<i-5||j>i+8;if(far&&!r.dataset.cold&&r.dataset.n){r.dataset.cold='1';r.innerHTML=''}else if(!far&&r.dataset.cold){delete r.dataset.cold;rowFill(BR,r.dataset.cat,r.dataset.n)}})}
async function browseMore(){if(!BR||BR.busy||BR.shown>=BR.cs.length)return;BR.busy=1;const B=BR,tok=B.tok,part=B.cs.slice(B.shown,B.shown+5);B.shown+=part.length;const box=$('#brows');if(!box){B.busy=0;return}
 box.insertAdjacentHTML('beforeend',part.map(c=>`<div class="rt">${catLocked(c)?IC.lock+' ':''}${esc(catNm(c))}</div><div class="row" data-cat="${esc(c.id)}">${catLocked(c)?`<div class="lockc" data-f data-act="catall" data-t="${B.k}" data-c="${esc(c.id)}" data-n="${esc(catNm(c))}" data-ad="1">${IC.lock}<b>PIN ile aç</b><small>Yetişkin içerik</small></div>`:'<div class="spin sm"></div>'}</div>`).join(''));
 await Promise.all(part.filter(c=>!catLocked(c)).map(c=>rowFill(B,c.id,catNm(c))));B.busy=0;if(tok===RT&&$('#brows')&&$('#brows').scrollHeight<=$('#brows').clientHeight+40)browseMore()}
V.cat=a=>`<div class="hrow"><h1>${esc(a.n||'Kategori')}</h1>${srchBtn(a.t,(a.t==='series'?'Dizilerde':'Filmlerde')+' ara')}</div><div class="vgrid full" id="vg"><div class="spin"></div></div>`;
AF.cat=async(a,tok)=>{let it=await API.items(a.t,a.c);if(tok!==RT)return;if(a.t==='vod')it=[...it].sort((x,y)=>y.added-x.added);GRID={k:a.t,items:it,n:0};$('#vg').innerHTML=it.length?'':'<div class="empty">Bu kategoride içerik yok.</div>';gridMore();focus($('#vg [data-f]'))};
async function catPick(t){const cs=visCats(t,await API.cats(t));$('#catov h2').textContent={live:'Kanal kategorileri',vod:'Film kategorileri',series:'Dizi kategorileri'}[t];
 $('#catov .catgrid').innerHTML=cs.map(c=>`<div class="cpi" data-f data-act="catall" data-t="${t}" data-c="${esc(c.id)}" data-n="${esc(catNm(c))}"${c.adult?' data-ad="1"':''}>${catLocked(c)?IC.lock:''}<span>${esc(catNm(c))}</span></div>`).join('')||'<p class="empty">Kategori yok.</p>';
 $('#catov').classList.add('on');focus($('#catov [data-f]'))}

/* Netflix tarzı ayrıntı: solda başlık, bilgi, konu, kadro ve dikey eylem listesi; sağda tam ekran görsel */
const ICX={plus:ic('<path d="M12 5v14M5 12h14"/>'),eps:ic('<rect x="3" y="8" width="14" height="11" rx="1.5"/><path d="M7 5h13v11"/>'),re:ic('<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/>'),
 back:ic('<path d="M19 12H5M11 6l-6 6 6 6"/>'),skip:ic('<path d="M6 5l9 7-9 7z"/><path d="M18 5v14"/>')};
const dItem=(act,key,icon,label,extra)=>`<div class="da" data-f data-act="${act}" data-key="${key}"${extra||''}>${icon}<span>${esc(label)}</span></div>`;
function dHTML(it,acts,credits){const bd=it.bd||'',pic=bd||it.icon;const dn=dispName(it.name),nm=dn.t,raw=String(it.name||'');
 const q=/\b(4K|UHD)\b/i.test(raw)?'4K':/\b(FHD|1080p?|HD)\b/i.test(raw)?'HD':'';
 const parts=[it.year||dn.y||'',it.genre?String(it.genre).split(/[,/]/)[0].trim():'',it.seasons?it.seasons+' Sezon':fmtDur(it.dur)||''].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('<i>•</i>');
 const bad=[q,it.rating&&+it.rating?'★ '+(+it.rating).toFixed(1):''].filter(Boolean).map(x=>`<em>${esc(x)}</em>`).join('');
 return`<div class="dN"><div class="dbg" style="background:${artN(it.name)}">${pic?img(pic,'',bd?'w1280':'w780'):''}</div><div class="dc"><div class="dtl${nm.length>28?' s':nm.length>16?' m':''}">${esc(nm)}</div><div class="dmeta">${parts}${bad}</div>${it.plot?`<p class="dds">${esc(it.plot.length>300?it.plot.slice(0,297)+'…':it.plot)}</p>`:''}<div class="dcr">${credits||''}</div><div class="dact">${acts}</div></div></div>`}
const dCred=inf=>[inf.cast?`<div><span>Oyuncu kadrosu:</span> ${esc(String(inf.cast).split(',').slice(0,4).join(','))}</div>`:'',inf.director?`<div><span>Yönetmen:</span> ${esc(inf.director)}</div>`:''].join('');
const dMy=(it,key)=>dItem('mylist',key,inMy(it)?IC.check:ICX.plus,inMy(it)?'Listemde':'Listeme ekle');
V.detail=key=>{const it=REG.get(key);return`<div id="dhero">${dHTML(it,'<div class="spin sm"></div>','')}</div><div id="dmore" style="display:none"></div>`};
V.eps=key=>{const it=REG.get(key)||{},x=(SEAS&&SEAS.x)||it,nm=dispName(it.name||'').t;
 const meta=[x.year||'',SEAS&&SEAS.ss?SEAS.ss.length+' Sezon':'',x.genre?String(x.genre).split(/[,/]/)[0].trim():''].filter(Boolean).map(v=>`<span>${esc(v)}</span>`).join('<i>•</i>');
 return`<div class="epN"><div class="epbg"></div><div class="epl"><div class="eptl${nm.length>22?' s':''}">${esc(nm)}</div><div class="epm">${meta}</div>
 <div class="epa"><div class="epib" data-f data-act="mylist" data-key="${key}" data-l="${inMy(it)?'Listemde':'Listeme ekle'}">${inMy(it)?IC.check:ICX.plus}</div></div><div id="eseas"></div></div>
 <div class="epr"><div class="eprh" id="eph"></div><div id="dmore"></div></div></div>`};
AF.eps=async(key,tok)=>{const it=REG.get(key);if(!SEAS||!SEAS.it||SEAS.it.id!==(it&&it.id))return render('detail',key,false);drawSeason(SEAS.cur||+SEAS.ss[0]);
 const we=WANTEP&&EPS.find(e=>e.id===WANTEP);WANTEP=null;
 focus((we&&$(`#dmore .ep[data-key="${reg(we)}"]`))||$('#dmore .ep.nxt')||$('#dmore .ep.prog')||$('#dmore .ep.new')||$('#dmore .ep')||$('#eseas .chip.sel'))};
let EPS=[],SEAS=null;
AF.detail=async(key,tok)=>{const it=REG.get(key);if(it&&it.k==='vod'&&!it.ext&&ACC.type==='xt'){try{const all=await API.all('vod'),f=all.find(x=>String(x.id)===String(it.id));if(f)Object.assign(it,f,{icon:f.icon||it.icon})}catch(e){}if(tok!==RT)return}
 setTimeout(()=>{if(cv==='detail'&&RT===tok)CINE.detail(it)},300);const my=`<div class="btn" data-f data-act="mylist" data-key="${key}">${inMy(it)?'Listemde':'Listeme ekle'}</div>`;
 if(it.k==='vod'){let inf={};if(ACC.type==='xt'){const j=await API.vodInfo(it.id).catch(()=>null);inf=(j&&j.info)||{}}if(tok!==RT)return;
  const x={...it,plot:inf.plot||inf.description||'',genre:inf.genre||'',year:String(inf.releasedate||inf.release_date||'').slice(0,4),rating:inf.rating||it.rating,dur:inf.duration||'',bd:(Array.isArray(inf.backdrop_path)&&inf.backdrop_path[0])||'',icon:it.icon||inf.movie_image};
  const h=HIST['vod:'+it.id],res=hPart(h);
  const left=res&&h.d?Math.max(1,Math.round((h.d-h.t)/60)):0;
  $('#dhero').innerHTML=dHTML(x,dItem('playv',key,IC.play,res?`Devam et · ${left} dk kaldı`:'Oynat',' data-pri="1"')+(res?dItem('playv0',key,ICX.re,'Baştan izle'):'')+dMy(it,key)+dWt(it,key),dCred(inf));$('#dhero .da').classList.add('pri');
  return focus($('#dhero [data-act=playv]'))}
 const j=await API.seriesInfo(it.id).catch(e=>({err:e.message}));if(tok!==RT)return;if(j.err){$('#dhero .spin').outerHTML=`<p class="empty err2">${esc(j.err)}</p>`;return}
 const inf=j.info||{},x={...it,plot:inf.plot||it.plot,genre:inf.genre||it.genre,year:String(inf.releaseDate||inf.release_date||it.year||'').slice(0,4),rating:inf.rating||it.rating,bd:(Array.isArray(inf.backdrop_path)&&inf.backdrop_path[0])||it.bd,icon:it.icon||inf.cover};
 const E=j.episodes||{},ss=Object.keys(E).sort((a,b)=>a-b);
 EPS=[];ss.forEach(s=>(E[s]||[]).forEach(e=>EPS.push({k:'ep',id:String(e.id),ext:e.container_extension||'mp4',name:e.title||('Bölüm '+e.episode_num),season:+s,num:+e.episode_num||0,sid:it.id,sname:it.name,scover:x.icon,icon:(e.info&&e.info.movie_image)||x.icon,plot:(e.info&&e.info.plot)||'',dur:(e.info&&e.info.duration)||''})));
 const last=HIST['sl:'+it.id],nx=HIST['nx:'+it.id];let lastEp=last&&EPS.find(e=>e.id===last.id),lab='Devam et';if(nx&&(!last||nx.ts>=last.ts)){const e=EPS.find(z=>z.id===nx.id);if(e){lastEp=e;lab='Sıradaki bölüm'}}const tgt=lastEp||EPS[0];SEAS={it,x,ss,cur:tgt?tgt.season:+ss[0]};x.seasons=ss.length;
 const pl=tgt?dItem('playe',reg(tgt),IC.play,`${lastEp?(lab==='Sıradaki bölüm'?'Sıradaki':'Devam et'):'Oynat'}: ${tgt.season}. Sezon: ${tgt.num}. Bölüm`):'';
 $('#dhero').innerHTML=dHTML(x,pl+(EPS.length?dItem('deps',key,ICX.eps,'Daha fazla bölüm'):'')+dMy(it,key)+dWt(it,key),dCred(inf));const f=$('#dhero .da');if(f&&tgt)f.classList.add('pri');
 if(WANTEPS===key){WANTEPS=null;const w=EPS.find(e=>e.id===WANTEP);if(w)SEAS.cur=w.season;return render('eps',key)}
 focus($('#dhero [data-f]'))};
function epState(e){const h=HIST['ep:'+e.id];if(wtEp(e))return{st:'done',h:null};if(hDone(h))return{st:'done',h};if(h&&h.t>30)return{st:'prog',h};return{st:'new',h:null}}
/* Netflix tarzı bölümler: solda başlık, bilgi ve sezon listesi; sağda seçili sezonun bölümleri */
function drawSeason(s,focusSel){SEAS.cur=s;const{ss,it}=SEAS,nx=HIST['nx:'+it.id],nxId=nx&&nx.id;
 const sl=$('#eseas');if(sl){if(!sl.children.length)sl.innerHTML=ss.map(n=>{const eps=EPS.filter(e=>e.season===+n),all=eps.length&&eps.every(e=>epState(e).st==='done');
   return`<div class="chip sn2" data-f data-act="season" data-s="${n}"><span>${all?IC.check:''}${n}. Sezon</span><small>${eps.length} bölüm</small></div>`}).join('');
  [...sl.children].forEach(c=>c.classList.toggle('sel',+c.dataset.s===s))}
 const L=EPS.filter(e=>e.season===s),cnt={done:0,prog:0,new:0};
 const rows=L.map(e=>{const{st,h}=epState(e);cnt[st]++;const isNx=st!=='done'&&e.id===nxId,left=h?Math.max(1,Math.round((h.d-h.t)/60)):0;
  const lab=st==='done'?'İzlendi':st==='prog'?`Yarım kaldı, ${left} dk kaldı`:isNx?'Sıradaki bölüm':'';
  return`<div class="ep ep2 ${st}${isNx?' nxt':''}" data-f data-act="playe" data-lp="ep" data-key="${reg(e)}"><div class="th2" style="background:${artN(e.name)}">${img(e.icon,0,'w500')}<span class="sx">S${e.season}: B${e.num}</span>${st==='done'?`<div class="ck">${IC.check}</div>`:''}${st==='prog'?`<div class="pb"><div style="width:${Math.min(100,h.t/h.d*100)}%"></div></div>`:''}</div>
   <div class="tx2"><b>${esc(epTitle(e)||e.num+'. Bölüm')}</b>${e.plot?`<p>${esc(e.plot.length>230?e.plot.slice(0,227)+'…':e.plot)}</p>`:''}<small>${e.dur?'('+esc(fmtDur(e.dur))+')':''}${lab?`<em class="${st}">${lab}</em>`:''}</small></div></div>`}).join('');
 const hd=$('#eph');if(hd)hd.innerHTML=`<b>${s}. Sezon</b>${L.length?`<i>•</i><span>${cnt.done?cnt.done+' izlendi':''}${cnt.done&&cnt.prog?', ':''}${cnt.prog?cnt.prog+' yarım kaldı':''}${!cnt.done&&!cnt.prog?L.length+' bölüm':''}</span>`:''}`;
 const dm=$('#dmore');dm.innerHTML=rows||'<p class="empty">Bu sezonda bölüm yok.</p>';const sc=dm.closest('.epr');if(sc)sc.scrollTop=0;
 if(focusSel)focus($('#eseas '+focusSel)||$('#dmore '+focusSel))}

let Q='',SDATA=null;
const SCOPES={all:['live','vod','series'],live:['live'],vod:['vod'],series:['series']};
/* Netflix tarzı arama: solda küçük harfli klavye ve altında öneriler, sağda büyük afiş ızgarası */
const KBK=[...'abcçdefgğhıijklmnoöpqrsştuüvwxyz1234567890'];
V.search=sc=>{sc=sc||'all';const H={all:'',live:'Kanallarda ara',vod:'Filmlerde ara',series:'Dizilerde ara'}[sc];
 return`<div class="srchN"><div class="sl"><div class="qbox" id="qbox"></div><div class="kb">${KBK.map(k=>`<div class="key" data-f data-act="key" data-v="${k.toLocaleUpperCase('tr-TR')}">${k}</div>`).join('')}<div class="key w" data-f data-act="key" data-v=" " aria-label="Boşluk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10v4h16v-4"/></svg></div><div class="key w" data-f data-act="key" data-v="DEL" aria-label="Sil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6h11v12H9l-6-6z"/><path d="M12.5 9.5l5 5m0-5l-5 5"/></svg></div></div><div class="slist" id="slist"></div></div><div class="sr" id="sres">${H?`<div class="srh">${H}</div>`:''}<div class="spin"></div><p class="empty">Liste aramaya hazırlanıyor. Büyük listelerde bu ilk seferde biraz sürebilir.</p></div></div>`};
const fold=t=>t.replace(/[İI]/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C');
let SIDX={};
const yieldT=()=>new Promise(r=>setTimeout(r,0));
AF.search=async(sc,tok)=>{sc=sc||'all';const D={};SDATA={sc,D};for(const k of SCOPES[sc]){try{const ck='f2'+k+(pinOn()&&!UNL?'p':'')+(ST['h_'+k]||[]).join(',')+'|'+PID;const kidSet=PROF().kid?new Set(visCats(k,await API.cats(k)).map(c=>c.id)):null;
  if(SIDX[k]&&SIDX[k].ck===ck){D[k]=SIDX[k].v;continue}
  const[all,ad]=await Promise.all([API.all(k),adultSet(k)]);const hid=new Set(ST['h_'+k]||[]),out=[];
  for(let i=0;i<all.length;i++){const it=all[i];if(!hid.has(it.cat)&&!(pinOn()&&!UNL&&ad.has(it.cat))&&(!kidSet||kidSet.has(it.cat)))out.push([fold(U(clean(it.name))),it]);if(i%1500===1499){await yieldT();if(tok!==RT)return}}
  D[k]=out;SIDX[k]={ck,v:out}}catch(e){D[k]=[]}if(tok!==RT)return;if(Q)drawSearch()}
 if(tok!==RT)return;drawSearch()};
let SF=null,KDT=null;
let FZ=0;
function lev(a,b,m){if(Math.abs(a.length-b.length)>m)return m+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){const v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));c.push(v);if(v<mn)mn=v}if(mn>m)return m+1;p=c}return p[b.length]}
async function fuzzy(q){const my=++FZ,QF=fold(q),qw=QF.split(/\s+/).filter(x=>x.length>=2);if(!qw.length||!SDATA)return;const{D}=SDATA,out=[];let n=0;
 for(const k in D){if(SF&&k!==SF)continue;const L=D[k];for(let i=0;i<L.length;i++){if(++n%1200===0){await yieldT();if(my!==FZ)return}const t=L[i][0];if(t.includes(QF))continue;const tw=t.split(/[^A-Z0-9]+/);
  if(qw.every(w=>tw.some(x=>x.indexOf(w)===0||lev(w,x.slice(0,w.length+1),w.length>=7?2:1)<=(w.length>=7?2:1)||lev(w,x,w.length>=7?2:1)<=(w.length>=7?2:1)))){out.push(L[i][1]);if(out.length>=24)break}}if(out.length>=24)break}
 if(my!==FZ||Q!==q||!out.length||!$('#sres'))return;$('#sres').insertAdjacentHTML('beforeend',`<div class="srt" style="margin-top:18px">Bunu mu aradın?</div><div class="sgrid">${out.map(i=>i.k==='live'?`<div class="tvi" data-f data-act="live" data-key="${reg(i)}" style="width:300px">${img(i.icon)}<b>${esc(clean(i.name))}</b></div>`:poster(i)).join('')}</div>`)}
function drawSearch(){FZ++;$('#qbox').innerHTML=Q?esc(Q.toLocaleLowerCase('tr-TR'))+'<i class="caret"></i>':`<span class="ph">Ara: dizi, film, kanal</span>`;if(!SDATA)return;const{D}=SDATA,R={};let tot=0;
 const QF=fold(Q),N={};for(const k in D){const a=[];let n=0;if(Q){const L=D[k];for(let i=0;i<L.length;i++)if(L[i][0].includes(QF)){n++;if(a.length<48)a.push(L[i][1])}}R[k]=a;N[k]=n;tot+=n}
 if(SF&&!N[SF])SF=null;for(const k in R)if(SF&&k!==SF)R[k]=[];
 const SUG=[];if(Q&&Q.length>=2){const seen=new Set();for(const k in D){const L=D[k];for(let i=0;i<L.length&&SUG.length<6;i++){const t=L[i][0];if((t.indexOf(QF)===0||t.indexOf(' '+QF)>=0)&&t!==QF){const nm=dispName(L[i][1].name).t;const u=U(nm);if(!seen.has(u)&&fold(u)!==QF){seen.add(u);SUG.push(nm)}}}}}
 /* klavyenin altında: yazarken öneriler, boşken son aramalar */
 const li=(x,q)=>`<div class="sli" data-f data-act="rq" data-q="${esc(q)}">${esc(x)}</div>`;
 $('#slist').innerHTML=Q?(SUG.length?SUG.map(x=>li(x,U(x))).join(''):''):(RECS.length?'<small>Son aramalar</small>'+RECS.map(x=>li(x.toLocaleLowerCase('tr-TR'),x)).join('')+'<div class="sli dim" data-f data-act="rqclr">Son aramaları temizle</div>':'');
 const sh=$('#sres .srh')?$('#sres .srh').outerHTML:'';let h=sh;
 if(!Q){const pool=[];const seen=new Set();const add=it=>{if(!it)return;const k=it.k+':'+it.id;if(seen.has(k))return;seen.add(k);pool.push(it)};
  cwList().forEach(x=>add(x.sid?REG.get('series:'+x.sid):REG.get(x.k+':'+x.id)));(MYL||[]).forEach(add);
  for(const k of ['series','vod']){const L=(D[k]||[]).map(x=>x[1]).filter(x=>x.added).sort((a,b)=>b.added-a.added);L.slice(0,12).forEach(add)}
  const P=pool.filter(x=>x&&(x.k==='vod'||x.k==='series')).slice(0,20);
  h+=`<div class="srt">Senin için öneriler</div>`+(P.length?`<div class="sgrid">${P.map(poster).join('')}</div>`:'<p class="empty">Soldaki klavyeyle yazmaya başla; sonuçlar yazdıkça gelir.</p>')}
 else{const kinds=[['vod','Film'],['series','Dizi'],['live','Kanal']].filter(([k])=>N[k]);
  h+=`<div class="srt">${tot?`“${esc(Q.toLocaleLowerCase('tr-TR'))}” için sonuçlar`:'Sonuç bulunamadı'}</div>`+(kinds.length>1?`<div class="chips sfil" style="margin:0 0 14px"><div class="chip${!SF?' sel':''}" data-f data-act="sfil" data-k="">Tümü (${tot})</div>${kinds.map(([k,l])=>`<div class="chip${SF===k?' sel':''}" data-f data-act="sfil" data-k="${k}">${l} (${N[k]})</div>`).join('')}</div>`:'');
  if(!tot)h+='<p class="empty">Bu adla bir sonuç yok. Farklı bir kelime dene.</p>';
  const vs=[...(R.vod||[]),...(R.series||[])];if(vs.length)h+=`<div class="sgrid">${vs.map(poster).join('')}</div>`;
  if(R.live&&R.live.length)h+=`<div class="srt" style="margin-top:18px">Kanallar</div><div class="grid">${R.live.map(i=>`<div class="tvi" data-f data-act="live" data-key="${reg(i)}" style="width:300px">${img(i.icon)}<span>${i.num||''}</span><div><b>${esc(clean(i.name))}</b></div></div>`).join('')}</div>`}
 $('#sres').innerHTML=h;if(Q&&Q.length>=4&&tot<5){const q=Q;setTimeout(()=>{if(Q===q)fuzzy(q)},250)}}

V.settings=()=>{const u=ACC.ui||{},ex=+u.exp_date?new Date(+u.exp_date*1000):null,dl=ex?Math.ceil((ex-Date.now())/864e5):null;
 const sub=ACC.type==='m3u'?'M3U listesi':`${esc(ACC.srv)} · ${esc(ACC.u)}`;
 setTimeout(()=>{if(cv==='settings')SUB.refresh()},0);return`<h1>Ayarlar</h1><div class="set subr" data-f data-act="subrenew"><span class="subn">Aboneliğimi yenile<small>RAGNAR · 1 yıllık</small></span><span id="subrs">${SUB.exp?`${SUB.txt()} · ${SUB.date()} ›`:'Bilgi alınamadı ›'}</span></div><div class="acct"><div><b>${sub}</b><small>${ex?`Abonelik ${ex.toLocaleDateString(I18N.loc())} tarihine kadar, ${dl} gün kaldı.`:'Abonelik bitiş tarihi bilinmiyor.'}${u.max_connections?` Bağlantı: ${u.active_cons||0} / ${u.max_connections}.`:''}</small><small>Cihaz kodu: <b style="color:var(--tx)">${DEV}</b> · Sürüm ${APPV} (${APPSRC})</small></div><div class="btn sm" data-f data-act="logout">Listeyi değiştir</div></div>
 <div class="set" data-f data-act="nav" data-v="profs">Profiller<span>${esc(PROF().name)}${PROFS.length>1?' · '+PROFS.length+' profil':''} ›</span></div>
 <div class="set" data-f data-act="cats" data-t="live">Kategorileri düzenle<span>Canlı TV, filmler, diziler ›</span></div>
 <div class="set" data-f data-act="reload">Listeyi yenile<span>Yeni eklenenleri getir ›</span></div>
 ${SET.filter(x=>x[0]!=='teamNote'||PRO()).map(([k,n,o])=>`<div class="set" data-f data-act="set" data-k="${k}">${n}<span>‹ ${o[ST[k]||0]} ›</span></div>`).join('')}
 ${PRO()?`<div class="set" data-f data-act="deepl">Altyazı çevirisi (DeepL)<span>${ST.deepl?'Bağlı · anahtarı değiştir ›':'Bağlı değil · bağla ›'}</span></div>`:''}
 <div class="set" data-f data-act="nav" data-v="hue">Hue ışıkları<span>${ST.hue&&ST.hue.u?esc('Bağlı'+(ST.hue.gname?' · '+ST.hue.gname:'')):'Bağlı değil'} ›</span></div>
 <div class="set" data-f data-act="pinchg">PIN kodunu değiştir<span>›</span></div>
 <div class="set" data-f data-act="diag">Son hatalar<span>Sorun bildirmek için ›</span></div>`};
V.who=()=>{const f=whoFeat();return`<div class="whoN"><div class="wbg" style="background:${f?artN(f.name):'#0a0d12'}">${f&&f.pic?`<img src="${esc(f.pic)}" alt="">`:''}<div class="wft">${f?`<b>${esc(f.t)}</b><small>${esc(f.s)}</small>`:''}</div></div><div class="wl"><div class="wlh"><span class="wlg">RAGNAR</span><small>Bir profil seçin</small></div><div class="wps">${PROFS.map(p=>`<div class="wp${p.id===PID?' on':''}" data-f data-act="prof" data-id="${p.id}">${av(p,'l')}<b>${esc(p.name)}${p.kid?' <small>Çocuk</small>':''}</b></div>`).join('')}</div><div class="btn sm wpm" data-f data-act="nav" data-v="profs">${IC.settings||''}Profilleri yönet</div></div></div>`};
/* profil ekranının sağındaki büyük görsel: izlemeye devam edilen ya da listedeki bir içerik */
function whoFeat(){const c=[];try{for(const p of PROFS){const sf=p.id==='p1'?'':'@'+p.id,H=load('rg-hist'+sf,{})||{},M=load('rg-my'+sf,[])||[];
  Object.values(H).filter(h=>h&&(h.k==='vod'||h.k==='ep'||h.k==='nx')).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,5).forEach(h=>{const sr=h.sid&&REG.get('series:'+h.sid);c.push({name:h.sid?(h.sname||h.name):h.name,pic:(sr&&sr.bd)||h.bd||h.scover||h.icon,s:'İzlemeye devam et · '+p.name})});
  (Array.isArray(M)?M:Object.values(M)).slice(0,6).forEach(it=>it&&c.push({name:it.name,pic:it.bd||it.icon||it.scover,s:'Listede · '+p.name}))}}catch(e){}
 const L=c.filter(x=>x.pic&&!IMG.bad.has(x.pic)&&x.name);if(!L.length)return null;const x=L[Math.floor(Math.random()*Math.min(L.length,8))];return{...x,t:dispName(x.name).t,pic:isz(x.pic,'w1280')}}
V.profs=()=>`<h1>Profiller</h1><p class="sub2">Her profilin kendi izleme geçmişi, favorileri, listesi ve varsayılan ses ve altyazı dili var. Liste ve kategori düzeni ortak.</p>
 ${PROFS.map(p=>`<div class="set prow">${av(p)}<div style="flex:1"><b>${esc(p.name)}</b>${p.kid?'<small style="display:block;color:var(--mut);font-weight:600">Çocuk profili: yalnızca izin verdiğin kategoriler, yetişkin içerik asla</small>':''}</div>
  <div class="btn sm" data-f data-act="pava" data-id="${p.id}">Avatar</div><div class="btn sm" data-f data-act="pren" data-id="${p.id}">Adını değiştir</div>${p.kid?`<div class="btn sm" data-f data-act="pkc" data-id="${p.id}">Kategoriler</div>`:''}${p.id!=='p1'?`<div class="btn sm" data-f data-act="pdel" data-id="${p.id}">Sil</div>`:''}</div>`).join('')}
 ${PROFS.length<5?`<div class="set" data-f data-act="padd" data-kid="0">Profil ekle<span>›</span></div><div class="set" data-f data-act="padd" data-kid="1">Çocuk profili ekle<span>›</span></div>`:''}
 <div class="set" data-f data-act="pask">Açılışta "Kim izliyor?" sorulsun<span>‹ ${ST.noAsk?'Hayır':'Evet'} ›</span></div>`;
let PNAME='',PEDIT=null;
V.pava=id=>{const p=PROFS.find(x=>x.id===id)||PROFS[0];return`<h1>${esc(p.name)} için avatar</h1><p class="sub2">Seçtiğin avatar profil seçiminde ve menüde görünür.</p><div class="avg">${AVO.map(a=>{const o=PROFS.find(q=>q.av===a&&q.id!==p.id);return`<div class="avt${p.av===a?' sel':''}" data-f data-act="pavs" data-id="${p.id}" data-a="${a}">${av({av:a},'l')}${o?`<small>${esc(o.name)}</small>`:''}</div>`}).join('')}</div>`};
AF.pava=id=>{focus($('#view .avt.sel')||$('#view .avt'))};
V.pname=()=>`<h1>${PEDIT&&PEDIT.id?'Profil adı':PEDIT&&PEDIT.kid?'Çocuk profili':'Yeni profil'}</h1><div class="srch"><div><div class="qbox" id="pnbox">${esc(PNAME)||'<span style="color:var(--dim)">Ad yaz</span>'}</div><div class="kb">${[...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789'].map(k=>`<div class="key" data-f data-act="pkey" data-v="${k}">${k}</div>`).join('')}<div class="key w" data-f data-act="pkey" data-v=" ">Boşluk</div><div class="key w" data-f data-act="pkey" data-v="DEL">Sil</div></div><div class="btn" data-f data-act="psave" style="margin-top:16px">Kaydet</div></div></div>`;
let KCK='vod';
V.kidcats=id=>{const p=PROFS.find(x=>x.id===id);return`<h1>${esc(p.name)}: kategoriler</h1><p class="sub2">İşaretli kategoriler bu profilde görünür. Hiçbirini işaretlemezsen yalnızca adında açıkça çocuk geçen kategoriler gösterilir (çocuk, kids, çizgi film, Disney Junior, Minika gibi). Disney, aile ya da animasyon gibi karışık kategorileri açarsan içlerindeki her şey görünür; Marvel veya Star Wars içerenler gibi. Yetişkin, korku ve gerilim kategorileri hiçbir durumda görünmez.</p><div class="chips">${[['live','Canlı TV'],['vod','Filmler'],['series','Diziler']].map(([k,n])=>`<div class="chip${KCK===k?' sel':''}" data-f data-act="kck" data-k="${k}" data-id="${id}">${n}</div>`).join('')}</div><div id="kcbox"><div class="spin"></div></div>`};
AF.kidcats=async(id,tok)=>{const p=PROFS.find(x=>x.id===id);let cs=[];try{cs=await API.cats(KCK)}catch(e){}if(tok!==RT)return;const sel=p.kc&&p.kc[KCK];
 $('#kcbox').innerHTML=cs.filter(c=>!isAdult(c.name)&&!KIDBAD.test(c.name)).map(c=>{const on=sel?sel.indexOf(c.id)>=0:KIDRX.test(c.name);return`<div class="set" data-f data-act="kct" data-id="${id}" data-c="${esc(c.id)}">${esc(clean(c.name))}<span>${on?'Görünür':'Gizli'}</span></div>`}).join('')||'<p class="empty">Kategori yok.</p>'};
let RECQ='',RECUP=false;
V.pinrec=()=>{const ks=RECUP?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':'abcdefghijklmnopqrstuvwxyz';return`<h1>PIN'i sıfırla</h1><p class="sub2">Hesabının şifresini gir (listeyi eklerken kullandığın şifre). Doğruysa PIN sıfırlanır ve yenisini belirlersin.</p><div class="srch"><div><div class="qbox" id="rbox">${'●'.repeat(RECQ.length)||'<span style="color:var(--dim)">Şifre</span>'}</div><div class="kb">${[...ks+'0123456789-_.@!'].map(k=>`<div class="key" data-f data-act="rkey" data-v="${esc(k)}">${esc(k)}</div>`).join('')}<div class="key w" data-f data-act="rkey" data-v="SH">${RECUP?'küçük harf':'BÜYÜK HARF'}</div><div class="key w" data-f data-act="rkey" data-v="DEL">Sil</div></div><div class="btn" data-f data-act="rok" style="margin-top:16px">Onayla</div></div></div>`};
const AMBRX=/fire\s*place|kamin|[şs][öo]mine|aquarium|akvaryum|ambien|ambiance|relax|chill\s*out|lounge|\bzen\b|myzen|meditat|slow\s*tv|yule|cozy|calm\b|scenic|landscape|manzara|nature\s*(relax|sound|ambien|4k)|rain\s*sound|ya[ğg]mur\s*ses|merry\s*christmas|christmas\s*(fire|ambien|relax|tv)|xmas\s*(fire|tv)/i;
const AMBNO=/beach|reality|hbo|cinema|movie|film|history|news|haber|sport|spor|kids|[çc]ocuk|citizen|train|xxx|adult|\+18|18\+|erotic|erotik|playboy|hustler|private|brazzers|redlight|dorcel|babes?\b|sexy|hot\s*tv/i;
let AMBL=[];
V.amb=()=>`<div class="ptop"><h1>Ambiyans</h1></div><p class="sub2">Şömine, doğa, akvaryum gibi arka plan yayınları, ya da TV'yi saat, hava durumu, takvim ve sanat eserleriyle dekoratif bir ekrana çeviren RAGNAR Ambient.</p><div class="ambgo"><div class="btn" data-f data-act="ambgo" data-m="art">Tablolar</div><div class="btn" data-f data-act="ambgo" data-m="posters">Afişler</div>${PRO()?'<div class="btn" data-f data-act="citygo">Dünya şehirleri</div>':''}<div class="btn" data-f data-act="babyask">Bebek uyutma</div></div><div id="ambl"><div class="spin"></div></div>`;
AF.amb=async(a,tok)=>{let L=[],W=[];try{const all=await API.all('live'),ok=new Set(visCats('live',await API.cats('live')).filter(c=>!catLocked(c)).map(c=>c.id)),cn={};(await API.cats('live')).forEach(c=>cn[c.id]=c.name);
  const seen=new Set();L=all.filter(c=>{const n=clean(c.name);if(!ok.has(c.cat)||!AMBRX.test(n)||AMBNO.test(n)||AMBNO.test(cn[c.cat]||'')||isAdult(c.name)||isAdult(cn[c.cat]||''))return false;const k=U(n).replace(/\s+/g,'');if(seen.has(k))return false;seen.add(k);return true}).slice(0,60)}catch(e){}
 try{W=await new Promise(r=>{setTimeout(()=>r([]),4000);const sc=document.createElement('script');sc.src=APPBASE+'amb.js?t='+Math.floor(Date.now()/36e5);sc.onload=()=>{r(window.RAGNAR_AMB||[]);sc.remove()};sc.onerror=()=>{r([]);sc.remove()};document.head.appendChild(sc)})}catch(e){}
 if(tok!==RT)return;W=W.filter(x=>x&&x.url&&(+x.h||0)>=1080);
 let h='';if(W.length)h+=`<div class="rt">İnternetten · 1080p ve üstü</div><div class="row">${W.map(x=>`<div class="lc" data-f data-act="ambw" data-u="${esc(x.url)}" data-n="${esc(x.title)}"><b>${esc(x.title)}</b><small style="color:var(--mut)">${x.h>=2160?'4K':'1080p'}${x.dur?' · '+esc(x.dur):''}</small></div>`).join('')}</div>`;
 if(L.length)h+=`<div class="rt">Kanallarından</div><div class="grid">${L.map((i,n)=>`<div class="tvi" data-f data-act="live" data-key="${reg(i)}" style="width:300px">${img(i.icon)}<span>${n+1}</span><div><b>${esc(clean(i.name))}</b></div></div>`).join('')}</div>`;
 AMBL=L.slice();AMBL.own=true;$('#ambl').innerHTML=h||'<p class="empty">Listende ambiyans kanalı bulunamadı.</p>';if(!cur||!cur.isConnected||cur.closest('#side')===null)focus($('#ambl [data-f]'))};
/* ================= TAKIMIM (ESPN halka açık verisi + Google Haberler) ================= */
/* profil başına takım listesi; eski tek takım verisi listeye taşınır */
function teamsOf(p){p=p||PROF();if(p.team&&!p.teams){p.teams=[p.team];p.ti=0;delete p.team;save('rg-profs',PROFS)}return p.teams||[]}
function curTeam(p){p=p||PROF();const L=teamsOf(p);return L[Math.min(p.ti||0,L.length-1)]||null}
const EPGOFF=()=>(ST.epgOff||0)*3600e3;
const SLUGN={'tur.1':'Süper Lig','tur.2':'1. Lig','tur.cup':'Türkiye Kupası','eng.1':'Premier League','eng.2':'Championship','eng.3':'League One','eng.fa':'FA Cup','eng.league_cup':'Lig Kupası','esp.1':'LaLiga','esp.2':'LaLiga 2','esp.copa_del_rey':'Kral Kupası','ger.1':'Bundesliga','ger.2':'2. Bundesliga','ger.dfb_pokal':'Almanya Kupası','ita.1':'Serie A','ita.2':'Serie B','ita.coppa_italia':'İtalya Kupası','fra.1':'Ligue 1','fra.2':'Ligue 2','fra.coupe_de_france':'Fransa Kupası','ned.1':'Eredivisie','por.1':'Liga Portugal','bel.1':'Belçika Ligi','sco.1':'İskoçya Ligi','aut.1':'Avusturya Ligi','sui.1':'İsviçre Ligi','gre.1':'Yunanistan Ligi','den.1':'Danimarka Ligi','sau.1':'Suudi Pro Lig','usa.1':'MLS','mex.1':'Meksika Ligi','bra.1':'Brezilya Ligi','arg.1':'Arjantin Ligi','uefa.champions':'Şampiyonlar Ligi','uefa.europa':'Avrupa Ligi','uefa.europa.conf':'Konferans Ligi','uefa.nations':'Uluslar Ligi','uefa.euro':'Avrupa Şampiyonası','uefa.euroq':'Avrupa Şampiyonası Elemeleri','fifa.world':'Dünya Kupası','fifa.worldq.uefa':'Dünya Kupası Elemeleri','fifa.friendly':'Hazırlık maçı','club.friendly':'Hazırlık maçı'};
const LGTR0={'Spanish LALIGA 2':'LaLiga 2','English League Championship':'Championship','German 2. Bundesliga':'2. Bundesliga','Italian Serie B':'Serie B','French Ligue 2':'Ligue 2','Saudi Pro League':'Suudi Pro Lig','Turkish Super Lig':'Süper Lig','Turkish 1. Lig':'1. Lig','UEFA Champions League':'Şampiyonlar Ligi','UEFA Europa League':'Avrupa Ligi','UEFA Conference League':'Konferans Ligi','English Premier League':'Premier League','Spanish LALIGA':'LaLiga','German Bundesliga':'Bundesliga','Italian Serie A':'Serie A','French Ligue 1':'Ligue 1'};
const LEAGUES=[['tur.1','Süper Lig'],['eng.1','Premier League'],['esp.1','LaLiga'],['ger.1','Bundesliga'],['ita.1','Serie A'],['fra.1','Ligue 1'],['ned.1','Eredivisie'],['por.1','Liga Portugal']];
/* kısa ömürlü (10 dk altı) ve canlı skor verisi sadece bellekte tutulur; kalıcı depoya sadece küçük ve uzun ömürlü veri yazılır */
const SP={M:{},async get(url,ttl,xml){const ck='rg-sp-'+url.replace(/[^a-z0-9]/gi,'').slice(-90),mem=ttl<10*6e4||/scoreboard|summary/.test(url);const c=mem?this.M[ck]:load(ck,null);if(c&&Date.now()-c.t<ttl)return c.v;
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),9000);try{const r=await fetch(url,{signal:ctl.signal});if(!r.ok)throw new Error('HTTP '+r.status);const v=xml?await r.text():await r.json();if(mem)this.M[ck]={t:Date.now(),v};else{try{const j=JSON.stringify({t:Date.now(),v});if(j.length<350000)localStorage.setItem(ck,j)}catch(e){}}return v}
  catch(e){if(c)return c.v;throw e}finally{clearTimeout(to)}},
 fresh(url,ttl){const k='rg-sp-'+url.replace(/[^a-z0-9]/gi,'').slice(-90),c=this.M[k]||load(k,null);return c&&Date.now()-c.t<ttl?c.v:null}};
const TU={teams:lg=>`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/teams`,fix:id=>`https://site.web.api.espn.com/apis/site/v2/sports/soccer/all/teams/${id}/schedule?fixture=true`,
 res:id=>`https://site.web.api.espn.com/apis/site/v2/sports/soccer/all/teams/${id}/schedule`,tab:lg=>`https://site.api.espn.com/apis/v2/sports/soccer/${lg}/standings`,
 news:n=>`https://news.google.com/rss/search?q=${encodeURIComponent('"'+n+'"')}&hl=tr&gl=TR&ceid=TR:tr`};
const logoOf=t=>t&&((t.logos&&t.logos[0]&&t.logos[0].href)||t.logo||'');
const TRN={Fenerbahce:'Fenerbahçe',Besiktas:'Beşiktaş',Galatasaray:'Galatasaray',Trabzonspor:'Trabzonspor',Basaksehir:'Başakşehir','Istanbul Basaksehir':'Başakşehir',Goztepe:'Göztepe',Kasimpasa:'Kasımpaşa',Eyupspor:'Eyüpspor',Genclerbirligi:'Gençlerbirliği',Kocaelispor:'Kocaelispor',Karagumruk:'Karagümrük','Fatih Karagumruk':'Fatih Karagümrük',Rizespor:'Rizespor','Caykur Rizespor':'Çaykur Rizespor',Antalyaspor:'Antalyaspor',Alanyaspor:'Alanyaspor',Kayserispor:'Kayserispor',Konyaspor:'Konyaspor',Samsunspor:'Samsunspor',Gaziantep:'Gaziantep','Gaziantep FK':'Gaziantep FK'};
const trn=n=>TRN[n]||n;
function evParse(ev,myId){const c=(ev.competitions||[])[0]||{},cs=c.competitors||[],me=cs.find(x=>x.team&&String(x.team.id)===String(myId))||cs[0]||{},op=cs.find(x=>x!==me)||{},st=(c.status||ev.status||{}).type||{};
 const lgName=(ev.league&&ev.league.name)||(c.league&&c.league.name)||(ev.season&&ev.season.displayName)||'',slug=(ev.league&&ev.league.slug)||(c.league&&c.league.slug)||'';
 const sc=x=>x&&x.score!=null?(typeof x.score==='object'?x.score.displayValue||x.score.value:x.score):'';
 const LGTR={'Turkish Super Lig':'Süper Lig','Turkish Cup':'Türkiye Kupası','UEFA Champions League':'Şampiyonlar Ligi','UEFA Europa League':'Avrupa Ligi','UEFA Conference League':'Konferans Ligi','UEFA Europa Conference League':'Konferans Ligi','English Premier League':'Premier League','Spanish LALIGA':'LaLiga','German Bundesliga':'Bundesliga','Italian Serie A':'Serie A','French Ligue 1':'Ligue 1','Dutch Eredivisie':'Eredivisie','Portuguese Primeira Liga':'Liga Portugal','Club Friendly':'Hazırlık maçı'};
 return{id:ev.id,t:Date.parse(ev.date),home:me.homeAway==='home',op:trn((op.team&&(op.team.shortDisplayName||op.team.displayName))||'?'),opl:logoOf(op.team),lg:LGTR[lgName]||lgName,slug,state:st.state||'',done:!!st.completed,det:st.shortDetail||'',my:sc(me),their:sc(op),
  tv:((c.broadcasts||[]).map(b=>(b.names||[]).join(', ')).filter(Boolean)[0])||''}}
const tmStr=t=>{const d=new Date(t),n=new Date(),tm=new Date(n.getTime()+864e5);const same=(a,b)=>a.toDateString()===b.toDateString();return(same(d,n)?'Bugün':same(d,tm)?'Yarın':d.toLocaleDateString(I18N.loc(),{weekday:'short',day:'numeric',month:'short'}))+' '+hhmm(d)};
V.team=()=>{const T=curTeam();if(!T)return V.teampick();const L=teamsOf(),p=PROF();return`<div class="tmh">${T.logo?`<img src="${esc(T.logo)}" alt="">`:''}<div><h1>${esc(trn(T.name))}</h1><p class="sub2">${esc((LEAGUES.find(l=>l[0]===T.lg)||[])[1]||'')}</p></div>
 <div class="tmsw">${L.length>1?L.map((t,i)=>{const on=i===(p.ti||0);return`<div class="tmt0${on?' sel':''}" data-f data-act="tmsel" data-i="${i}"><i>${t.logo?`<img src="${esc(t.logo)}" alt="">`:esc(trn(t.name).charAt(0))}</i>${on?`<span>${esc(trn(t.name))}</span>`:''}</div>`}).join(''):''}<div class="tmadd" data-f data-act="tmadd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></div>${CLT.on()?'<div class="tmt0 sel tmcl" data-f data-act="clopen"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/></svg></i><span>Tahmin ligi</span></div>':''}</div></div><div id="tmb"><div class="spin"></div></div>`};
V.teams=()=>{const L=teamsOf(),p=PROF();return`<h1>Takımlarım</h1><p class="sub2">Birden fazla takım takip edebilirsin; Takımım sayfasının üstünden aralarında geçersin. Maç günü kartı ve başlama bildirimi hepsi için geçerli.</p>${L.map((t,i)=>`<div class="set prow">${t.logo?`<img src="${esc(t.logo)}" alt="" style="width:34px;height:34px;object-fit:contain">`:''}<div style="flex:1"><b>${esc(trn(t.name))}</b><small style="display:block;color:var(--mut)">${esc((LEAGUES.find(l=>l[0]===t.lg)||[])[1]||'')}</small></div>${i===(p.ti||0)?'<span style="color:var(--acc);font-weight:700;margin-right:12px">Gösterilen</span>':`<div class="btn sm" data-f data-act="tmsel" data-i="${i}">Göster</div>`}<div class="btn sm" data-f data-act="tmdel" data-i="${i}">Kaldır</div></div>`).join('')}${L.length<6?'<div class="set" data-f data-act="tmadd">Takım ekle<span>›</span></div>':''}`};
/* ---- Şampiyonlar Ligi tahmin ligi (ceude.github.io/CL) ----
   Puanlama sitenin kendi kodundan gelir: site sayfası gizli bir çerçevede arayüzü açılmadan yüklenir,
   oradaki hesaplamalar (lider tablosu, maç puanları) çağrılır, sonra çerçeve kaldırılır. Final 5 Haziran 2027; buton 15 Haziran'da kalkar. */
const CLT={url:'https://ceude.github.io/CL/',end:Date.UTC(2027,5,14,22,0),fr:null,d:null,sel:null,busy:0,lk:0,it:null,
 stale(){return!this.d||Date.now()-(this.d.t||0)>5*6e4},
 keep(D){this.d=D;try{save('rg-cl',D)}catch(e){}},
 idle(fn){clearTimeout(this.it);const go=()=>{if(Date.now()-this.lk<1500)return this.it=setTimeout(go,400);fn()};this.it=setTimeout(go,600)},
 on(){return Date.now()<this.end},
 BR:`
window.RGCL={
 ses:async function(){var r=await sb.auth.getSession();session=r.data.session;return session},
 login:async function(u,p){u=String(u||'').trim().toLowerCase().replace(/\\s+/g,'');var r=await sb.auth.signInWithPassword({email:u+'@'+EMAIL_DOMAIN,password:String(p||'')});if(r.error)throw new Error(r.error.message);session=r.data.session;return true},
 out:async function(){try{await sb.auth.signOut()}catch(e){}session=null;return true},
 data:async function(){var s=await this.ses();if(!s)return{login:true};
  await loadProfile();await loadAll();try{await loadResults()}catch(e){}
  var AV=function(f){try{return(f&&typeof favFlagUrl==='function'&&favFlagUrl(f))||''}catch(e){return''}},INI=function(u){try{return typeof initials==='function'?initials(u):String(u||'?').slice(0,2).toUpperCase()}catch(e){return'?'}},LG=function(t){try{return(t&&typeof TEAM_LOGO!=='undefined'&&TEAM_LOGO[t])||''}catch(e){return''}};
  var FAV={};profiles.forEach(function(p){FAV[p.id]=p.fav_team});
  var rows=buildLeaderboard().map(function(r){return{rank:r.rank,name:r.username,pts:r.pts,exact:r.exact,outc:r.outc||0,delta:r.delta||0,live:r.livePts||0,last:r.lastPts||0,me:r.id===s.user.id,av:AV(r.fav),ini:INI(r.username),champ:r.champion?trName(r.champion):'',champLogo:LG(r.champion),champAlive:!!r.champAlive,champPts:r.champPickPts||0,champBonus:r.champBonus||0}});
  var P={};predsAll.forEach(function(p){(P[p.match_id]||(P[p.match_id]={}))[p.user_id]=p});Object.keys(predsMine).forEach(function(k){var p=predsMine[k];(P[p.match_id]||(P[p.match_id]={}))[p.user_id]=p});
  var pl=profiles.filter(function(p){return!isHiddenUser(p.username)}),n=Date.now();
  var ms=matches.filter(function(m){return m.team_home&&m.team_away&&m.kickoff}).map(function(m){var X=P[m.id]||{},st=Date.parse(m.kickoff)<=n||!!m.finished||isInPlay(m);
   var pr=pl.map(function(p){var x=X[p.id]||null,g=grade(x,m),ex=g&&x&&isDerby(m)?derbyExtraPtsFor(p.id):0;return{name:p.username,me:p.id===s.user.id,h:x?x.home:null,a:x?x.away:null,pts:g?g.pts+ex:null,type:g?g.type:null,av:AV(FAV[p.id]),ini:INI(p.username)}});
   return{id:m.id,home:trName(m.team_home),away:trName(m.team_away),hl:LG(m.team_home),al:LG(m.team_away),ko:m.kickoff,stage:m.stage,stn:(typeof STAGE_NOUN!=='undefined'&&STAGE_NOUN[m.stage])||'',hs:m.home_score,as:m.away_score,fin:!!m.finished,live:isInPlay(m),started:st,preds:pr}});
  return{user:(me&&me.username)||'',rows:rows,ms:ms,t:n}}};
sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
parent.postMessage('rgcl-ready','*');`,
 frame(){if(this.fr)return this.fr.p;const f=document.createElement('iframe');f.style.cssText='display:none;position:absolute;width:1px;height:1px';f.setAttribute('aria-hidden','true');
  const fr=this.fr={el:f,p:null};
  fr.p=(async()=>{const r=await fetch(this.url+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('Tahmin sitesi açılamadı ('+r.status+')');let h=await r.text();
   const a='\nboot();\n</script>';if(h.indexOf(a)<0||h.indexOf('<head>')<0)throw new Error('Tahmin sitesinin yapısı değişmiş');
   /* TV'yi yormamak için: tasarım (CSS), simgeler ve tören/özet animasyon betikleri atılır; sadece veri ve puanlama kodu kalır */
   h=h.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<link\b[^>]*>/g,'').replace(/<script>([\s\S]*?)<\/script>/g,(m0,c)=>c.indexOf('\nboot();\n')>=0?m0:'');
   h=h.replace('<head>','<head><script>window.alert=function(){};window.confirm=function(){return false};<\/script>').replace(a,'\n'+this.BR+'\n</script>');
   await new Promise((ok,no)=>{const t=setTimeout(()=>{window.removeEventListener('message',m);no(new Error('Tahmin sitesi zamanında yüklenmedi'))},30000);
    function m(e){if(e.source===f.contentWindow&&e.data==='rgcl-ready'){clearTimeout(t);window.removeEventListener('message',m);ok()}}
    window.addEventListener('message',m);f.srcdoc=h;document.body.appendChild(f)});
   if(!f.contentWindow||!f.contentWindow.RGCL)throw new Error('Tahmin sitesi hazırlanamadı');return f.contentWindow.RGCL})();
  fr.p.catch(()=>{if(this.fr===fr)this.kill()});return fr.p},
 kill(){if(this.fr){try{this.fr.el.remove()}catch(e){}this.fr=null}},
 async run(fn){const t0=Date.now();try{const R=await this.frame();return await fn(R)}finally{this.kill();LOG.add('info','Tahmin ligi yüklendi',{sn:Math.round((Date.now()-t0)/100)/10})}}};
V.cl=()=>`<div class="ptop clh"><h1 class="clh1">Tahmin ligi</h1><div class="clhb" id="clhb"></div></div><div id="clb"><div class="spin"></div></div>`;
function clDate(iso){const d=new Date(iso);return d.toLocaleDateString(I18N.loc(),{day:'numeric',month:'short'})+' · '+d.toLocaleTimeString(I18N.loc(),{hour:'2-digit',minute:'2-digit'})}
/* tahmin ligi girişi: solda kendi klavyemiz, sağda telefonla QR girişi */
const CLKB={f:'u',u:'',p:'',up:false,
 rows:['1234567890','qwertyuıop','asdfghjkli','zxcvbnmşğü','öç._-@!?#*'],
 keys(){const U=s=>this.up?s.toLocaleUpperCase('tr-TR'):s;return this.rows.map(r=>[...r].map(k=>`<div class="key" data-f data-act="clk" data-v="${esc(k)}">${esc(U(k))}</div>`).join('')).join('')+
  `<div class="key w2${this.up?' on':''}" data-f data-act="clk" data-v="UP" aria-label="Büyük harf"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 4l7 8h-4v7H9v-7H5z"/></svg></div><div class="key w4" data-f data-act="clk" data-v=" " aria-label="Boşluk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10v4h16v-4"/></svg></div><div class="key w2" data-f data-act="clk" data-v="DEL" aria-label="Sil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6h11v12H9l-6-6z"/><path d="M12.5 9.5l5 5m0-5l-5 5"/></svg></div><div class="key w2" data-f data-act="clk" data-v="CLR">Temizle</div>`},
 draw(){const u=$('#clfu'),p=$('#clfp');if(!u)return;const c='<i class="caret"></i>';
  u.innerHTML=this.u?esc(this.u)+(this.f==='u'?c:''):(this.f==='u'?c:'')+'<span class="ph">kullanıcı adın</span>';
  p.innerHTML=this.p?'<b class="dots">'+'•'.repeat(this.p.length)+'</b>'+(this.f==='p'?c:''):(this.f==='p'?c:'')+'<span class="ph">şifren</span>';
  document.querySelectorAll('.clfld').forEach(x=>x.classList.toggle('on',x.dataset.k===this.f))},
 key(v){if(v==='UP'){this.up=!this.up;const kb=$('#clkb');if(kb){const fv=cur&&cur.dataset.v;kb.innerHTML=this.keys();focus(kb.querySelector(`[data-v="${fv}"]`)||kb.querySelector('[data-f]'))}return}
  const k=this.f;let s=this[k];if(v==='DEL')s=s.slice(0,-1);else if(v==='CLR')s='';else s=(s+(this.up?v.toLocaleUpperCase('tr-TR'):v)).slice(0,40);
  if(k==='u')s=s.toLocaleLowerCase('tr-TR').replace(/\s+/g,'');this[k]=s;this.draw();const e=$('#clerr');if(e&&e.textContent&&!/yapılıyor/.test(e.textContent))e.textContent=''}};
const CLQ={code:null,secret:null,exp:0,t:null,
 async start(){this.stop();const b=$('#clqr');if(!b)return;if(!PAIR.ok()){$('#clqrw').style.display='none';return}
  const n=new Uint32Array(PAIR.rnd(4).buffer)[0],code=String(100000+n%900000),secret=[...PAIR.rnd(18)].map(x=>x.toString(16).padStart(2,'0')).join('');
  let ok=false;try{ok=await PAIR.rpc('ragnar_pair_create',{p_code:code,p_secret:secret})}catch(e){if($('#clqr')){$('#clpc').textContent='––– –––';$('#clqi').textContent='Telefonla giriş şu an kullanılamıyor. Soldan girebilirsin.'}this.t=setTimeout(()=>this.alive()&&this.start(),30000);return}
  if(!this.alive())return;if(!ok){this.t=setTimeout(()=>this.start(),400);return}
  this.code=code;this.secret=secret;this.exp=Date.now()+9.5*60000;const base=CFG.pairPage.replace(/\/?$/,'/'),url=`${base}?c=${code}&t=cl`;
  $('#clpc').textContent=code.slice(0,3)+' '+code.slice(3);$('#clqu').textContent=base.replace(/^https?:\/\//,'').replace(/\/$/,'')+'/cl';
  b.style.visibility='hidden';needQR(()=>{try{b.innerHTML=qrSvg(url);b.style.visibility=''}catch(e){}});this.poll()},
 alive(){return scr==='app'&&cv==='cl'&&!!$('#clqr')},
 poll(){clearTimeout(this.t);this.t=setTimeout(async()=>{if(!this.alive()||!this.code)return this.stop();if(Date.now()>this.exp)return this.start();
  let p=null;try{p=await PAIR.rpc('ragnar_pair_take',{p_code:this.code,p_secret:this.secret})}catch(e){}
  if(!p||!this.alive())return this.poll();this.stop();let o={};try{o=JSON.parse(p)}catch(e){}
  if(o.k!=='cl'||!o.r){$('#clqi').textContent='Telefondan gelen bilgi okunamadı, tekrar dene.';return this.start()}
  $('#clqi').textContent='Telefondan giriş geldi, bağlanıyor…';
  try{const r=await fetch(CFG.supabaseUrl.replace(/\/+$/,'')+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CFG.supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:o.r})});
   const s=await r.json();if(!r.ok||!s.access_token)throw new Error((s&&(s.msg||s.error_description))||('HTTP '+r.status));if(!s.expires_at)s.expires_at=Math.floor(Date.now()/1000)+(s.expires_in||3600);
   localStorage.setItem(CLL.key,JSON.stringify(s));LOG.add('info','Tahmin ligine telefonla giriş yapıldı',{});CLL.ms=null;clLoad()}
  catch(e){LOG.add('warn','Tahmin ligi telefon girişi: '+e.message,{});if(this.alive()){$('#clqi').textContent='Bağlanamadı, tekrar dene.';this.start()}}},3000)},
 stop(){clearTimeout(this.t);this.t=null;this.code=null}};
function clLoginView(err){$('#clhb').innerHTML='';{const h=$('.clh1');if(h)h.style.display=''}CLKB.f='u';
 $('#clb').innerHTML=`<div class="cl2"><div class="cl2l"><div class="cl2t">Giriş yap</div><p class="cl2s">Tahmin sitesindeki kullanıcı adın ve şifren. Bu TV'de bir kez girmen yeterli.</p>
  <div class="clfld" data-f data-act="clfld" data-k="u"><small>Kullanıcı adı</small><span id="clfu"></span></div><div class="clfld" data-f data-act="clfld" data-k="p"><small>Şifre</small><span id="clfp"></span></div>
  <div class="clkb" id="clkb">${CLKB.keys()}</div><div id="clerr">${esc(err||'')}</div><div class="btn pri cl2b" data-f data-act="cllogin">Giriş yap</div></div>
 <div class="cl2or"><span>ya da</span></div>
 <div class="cl2r" id="clqrw"><div class="cl2t">Telefonla giriş</div><div id="clqr"></div><div class="pcode" id="clpc">––– –––</div><p id="clqi">Telefonunun kamerasıyla QR kodu okut ve tahmin sitesindeki bilgilerinle giriş yap. TV kendiliğinden bağlanır.</p><p class="cl2u">Kamera okumazsa <span id="clqu"></span> adresine gir, bu kodu yaz.</p></div></div>`;
 CLKB.draw();focus($('#clkb [data-f]'));CLQ.start()}
const clAv=r=>`<i class="clav">${r.av?`<img src="${esc(r.av)}" alt="">`:esc(r.ini||'?')}</i>`;
const clCr=(u,n)=>u?`<img class="clcr" src="${esc(u)}" alt="">`:`<i class="clcr clcr0">${esc(String(n||'?').charAt(0))}</i>`;
const CLTYPE={exact:'Tam skor',outc:'Sonuç',bad:'Tutmadı',none:'Tahmin yok',void:'Geçersiz'};
function clDraw(){const D=CLT.d;if(!D||cv!=='cl')return;const meR=D.rows.find(r=>r.me);{const h=$('.clh1');if(h)h.style.display='none'}
 $('#clhb').innerHTML='';
 const M=D.ms.slice(),live=M.filter(m=>m.live),past=M.filter(m=>m.started&&!m.live).sort((a,b)=>Date.parse(b.ko)-Date.parse(a.ko)),next=M.filter(m=>!m.started).sort((a,b)=>Date.parse(a.ko)-Date.parse(b.ko));
 const L=[...live,...next.slice(0,2),...past.slice(0,8)];if(CLT.sel==null||!L.some(m=>m.id===CLT.sel))CLT.sel=(live[0]||past[0]||next[0]||{}).id;
 const hero=`<div class="clhero"><div class="clstars"></div><div class="clhl"><small>ŞAMPİYONLAR LİGİ · TAHMİN LİGİ</small><b>${meR?'Merhaba, '+esc(D.user||meR.name):'Tahmin ligi'}</b>${live.length?`<span class="cllive"><i></i>${live.length} maç canlı</span>`:next[0]?`<span class="clnx">Sıradaki: ${esc(next[0].home)} – ${esc(next[0].away)} · ${esc(clDate(next[0].ko))}</span>`:''}<div class="clhact"><div class="btn sm" data-f data-act="clref">Yenile</div><div class="btn sm" data-f data-act="clout">Çıkış yap</div><span class="clupd" id="clupd"></span></div></div>
  ${meR?`<div class="clst"><div><small>Sıra</small><b>${meR.rank}<em>/${D.rows.length}</em></b></div><div><small>Puan</small><b>${meR.pts}</b></div><div><small>Tam skor</small><b>${meR.exact}</b></div>${meR.champ?`<div class="clch${meR.champAlive||meR.champBonus?'':' out'}"><small>Şampiyon tahmini</small><span>${clCr(meR.champLogo,meR.champ)}<b>${esc(meR.champ)}</b></span><em>${meR.champBonus?'+'+meR.champBonus+' kazandı':meR.champAlive?'+'+meR.champPts+' · yolda':'elendi'}</em></div>`:''}</div>`:''}</div>`;
 const lb=D.rows.length?D.rows.map(r=>`<div class="clr${r.me?' me':''}${r.rank<=3?' r'+r.rank:''}"><span class="clrk">${r.rank}</span>${clAv(r)}<span class="clnm"><b>${esc(r.name)}</b><small>${r.exact} tam · ${r.outc} sonuç${r.live?` · <em class="cll">canlı +${r.live}</em>`:r.last?` · son maç +${r.last}`:''}</small></span>${r.delta>0?'<i class="clu">▲</i>':r.delta<0?'<i class="cld">▼</i>':'<i class="cleq"></i>'}<b class="clpt">${r.pts}</b></div>`).join(''):'<p class="empty">Henüz oyuncu yok.</p>';
 const st=m=>m.live?'<span class="clpill lv"><i></i>CANLI</span>':m.started?`<span class="clpill">${m.fin?'Bitti':'Başladı'}</span>`:`<span class="clpill nx">${esc(clDate(m.ko))}</span>`;
 const mc=L.map(m=>`<div class="clmt${m.live?' live':''}${m.id===CLT.sel?' sel':''}" data-f data-act="clm" data-id="${esc(String(m.id))}"><div class="clmh">${st(m)}<small>${esc(m.stn||'')}</small></div><div class="clmb"><span class="clteam">${clCr(m.hl,m.home)}<b>${esc(m.home)}</b></span><span class="clsc">${m.hs!=null&&m.as!=null?m.hs+'<i>–</i>'+m.as:'<i>vs</i>'}</span><span class="clteam r"><b>${esc(m.away)}</b>${clCr(m.al,m.away)}</span></div></div>`).join('')||'<p class="empty">Maç bulunamadı.</p>';
 $('#clb').innerHTML=`${hero}<div class="clg2"><div class="clcard"><div class="clct">Lider tablosu</div><div class="cllb">${lb}</div></div><div class="clcard"><div class="clct">Maçlar</div><div class="clms2">${mc}</div></div><div class="clcard cldet" id="cldet"></div></div>`;
 clPreds();clUpd()}
function clPreds(){const D=CLT.d,m=D&&D.ms.find(x=>x.id===CLT.sel),b=$('#cldet');if(!b)return;if(!m){b.innerHTML='';return}const mine=m.preds.find(p=>p.me);
 const head=`<div class="cldh"><span class="clteam c">${clCr(m.hl,m.home)}<b>${esc(m.home)}</b></span><div class="cldsc">${m.hs!=null&&m.as!=null?`<b>${m.hs} – ${m.as}</b>`:'<b class="vs">vs</b>'}<small>${m.live?'<span class="clpill lv"><i></i>CANLI</span>':esc(m.stn||'')}</small></div><span class="clteam c">${clCr(m.al,m.away)}<b>${esc(m.away)}</b></span></div>`;
 if(!m.started){b.innerHTML=head+`<div class="clwait"><b>${esc(clDate(m.ko))}</b><p>Diğer oyuncuların tahminleri maç başlayınca açılır.</p><div class="clmine">${mine&&mine.h!=null?`<small>Senin tahminin</small><span>${mine.h} – ${mine.a}</span>`:'<small>Henüz tahmin girmedin</small><p>Tahmini telefondan girebilirsin.</p>'}</div></div>`;return}
 const R=m.preds.slice().sort((a,b)=>(b.pts||0)-(a.pts||0)||(a.h==null)-(b.h==null)||a.name.localeCompare(b.name,'tr'));
 b.innerHTML=head+`<div class="clpl">${R.map(p=>`<div class="clp${p.me?' me':''} ct-${p.type||'x'}">${clAv(p)}<b class="clpn">${esc(p.name)}</b><span class="clpg">${p.h!=null?p.h+' – '+p.a:'–'}</span><span class="clpt2">${p.type?CLTYPE[p.type]||'':''}</span><b class="clpp">${p.pts!=null&&p.h!=null?'+'+p.pts:''}</b></div>`).join('')}</div>${m.live?'<p class="clnote">Canlı maçta puanlar geçici.</p>':''}`}
function clUpd(){const u=$('#clupd');if(!u)return;const D=CLT.d;u.classList.toggle('on',!!CLT.busy);u.textContent=CLT.busy?'Güncelleniyor…':D&&D.t?'Son güncelleme '+new Date(D.t).toLocaleTimeString(I18N.loc(),{hour:'2-digit',minute:'2-digit'}):''}
async function clLoad(quiet){if(CLT.busy)return;const tok=RT;if(!quiet&&!CLT.d)$('#clb').innerHTML='<div class="spin"></div>';CLT.busy=1;clUpd();await new Promise(r=>setTimeout(r,80));
 try{const D=await CLT.run(R=>R.data());if(D&&D.login){CLT.d=null;try{localStorage.removeItem('rg-cl')}catch(e){}if(tok===RT&&cv==='cl')clLoginView();return}
  CLT.keep(D);if(tok!==RT||cv!=='cl')return;CLQ.stop();const f=cur&&cur.dataset?cur.dataset.act:'',fi=cur&&cur.dataset?cur.dataset.id:'';CLT.busy=0;clDraw();
  focus((f==='clm'&&$(`#clb [data-act=clm][data-id="${fi}"]`))||(f&&f!=='clm'&&$(`#clb [data-act=${f}]`))||$('#clb [data-act=clm].sel')||$('#clb [data-act=clm]')||$('#view [data-f]'))}
 catch(e){LOG.add('warn','Tahmin ligi: '+e.message,{});if(tok!==RT||cv!=='cl')return;if(CLT.d){osd('Yenilenemedi: '+e.message);return}$('#clb').innerHTML=`<p class="empty">${esc(e.message)}</p><div class="btn sm" data-f data-act="clref">Tekrar dene</div>`;focus($('#clb [data-f]'))}
 finally{CLT.busy=0;clUpd()}}
async function clLogin(){const u=CLKB.u,p=CLKB.p,er=$('#clerr');if(u.trim().length<2||p.length<6){if(er)er.textContent='Kullanıcı adı en az 2, şifre en az 6 karakter olmalı.';return}
 if(er)er.textContent='Giriş yapılıyor…';const tok=RT;
 try{const D=await CLT.run(async R=>{await R.login(u,p);return R.data()});if(tok!==RT||cv!=='cl')return;if(D.login)return clLoginView('Giriş yapılamadı.');CLT.keep(D);CLT.sel=null;clDraw();focus($('#clb [data-act=clm]')||$('#view [data-f]'));LOG.add('info','Tahmin ligine giriş yapıldı',{})}
 catch(e){if(tok!==RT||cv!=='cl')return;const m=/invalid login/i.test(e.message)?'Kullanıcı adı ya da şifre yanlış.':e.message;const er2=$('#clerr');if(er2&&$('#clkb'))er2.textContent=m;else clLoginView(m)}}
AF.cl=async(a,tok)=>{if(!CLT.d&&CLL.ses()){const c=load('rg-cl',null);if(c&&c.rows&&c.ms)CLT.d=c}
 if(CLT.d){clDraw();focus($('#clb [data-act=clm].sel')||$('#clb [data-act=clm]'));if(CLT.stale())CLT.idle(()=>{if(cv==='cl'&&RT===tok)clLoad(true)})}else clLoad(false)};
/* Canlı yayında: izlenen maç tahmin liginde varsa ve başladıysa "Tahminleri gör" butonu; basınca sağ altta herkesin tahmini */
const CLL={key:'sb-kuuwdpzyeovkfjoradwq-auth-token',ms:null,mt:0,ev:null,m:null,busy:0,
 ses(){try{const s=JSON.parse(localStorage.getItem(this.key)||'null');return s&&(s.access_token||s.refresh_token)?s:null}catch(e){return null}},
 async matches(){if(this.ms&&Date.now()-this.mt<20*6e4)return this.ms;const cfg=window.RAGNAR_CONFIG||{},k=cfg.supabaseAnonKey,s=this.ses();if(!cfg.supabaseUrl||!k||!s)return[];
  const h={apikey:k};if(s.access_token&&(!s.expires_at||s.expires_at*1000>Date.now()+60e3))h.Authorization='Bearer '+s.access_token;else if(/^eyJ/.test(k))h.Authorization='Bearer '+k;
  const r=await fetch(cfg.supabaseUrl+'/rest/v1/cl_matches?select=id,team_home,team_away,kickoff',{headers:h});if(!r.ok)throw new Error('maç listesi '+r.status);this.ms=await r.json();this.mt=Date.now();return this.ms},
 words(s){const X={REAL:1,CITY:1,UNITED:1,CLUB:1,SAINT:1};return cityX(' '+tnorm(s)+' ').trim().split(' ').filter(w=>w.length>=4&&!X[w]).concat(acr(s))},
 same(name,team){const A=this.words(name),t=team||{};return[t.shortDisplayName,t.displayName,t.name,t.location,trn(t.displayName||'')].filter(Boolean).some(n=>this.words(n).some(w=>A.some(x=>x===w||(x.length>3&&w.length>3&&(x.indexOf(w)===0||w.indexOf(x)===0)))))},
 async find(ev){const e=ev&&ev.e;if(!e)return null;const cs=((e.competitions||[])[0]||{}).competitors||[];if(cs.length<2)return null;const t=Date.parse(e.date);
  const L=await this.matches();return L.find(m=>m.team_home&&m.team_away&&Math.abs(Date.parse(m.kickoff)-t)<3*3600e3&&cs.every(c=>this.same(m.team_home,c.team)||this.same(m.team_away,c.team)))||null},
 btn(){let b=$('#lclp');if(!b){const s=$('#lstat');if(!s)return null;b=document.createElement('div');b.className='btn sm';b.id='lclp';b.dataset.f='';b.dataset.act='clpop';b.textContent='Tahminleri gör';b.style.display='none';s.insertAdjacentElement('afterend',b)}return b},
 hide(){const b=$('#lclp');if(b){if(cur===b)focus($('#lpp'));b.style.display='none'}this.close()},
 async check(){if(scr!=='live'||!CLT.on()||!this.ses()||this.busy)return;const ev=LC.ev;if(!ev||!LV||LV.radio){this.ev=null;this.m=null;const b=$('#lclp');if(b&&b.style.display!=='none')this.hide();return}
  if(this.ev!==ev.id){this.busy=1;try{this.m=await this.find(ev);this.ev=ev.id;if(this.m)LOG.add('info','Tahmin liginde maç bulundu',{mac:this.m.team_home+' – '+this.m.team_away})}catch(e){this.m=null;this.ev=ev.id;LOG.add('warn','Tahmin ligi maç listesi: '+e.message,{})}finally{this.busy=0}}
  if(scr!=='live'||!LC.ev||LC.ev.id!==this.ev)return;const b=this.btn();if(!b)return;const on=!!this.m&&Date.now()>=Date.parse(this.m.kickoff);if(on!==(b.style.display!=='none')){if(on)b.style.display='';else this.hide()}},
 close(){const p=$('#clpop');if(!p)return false;const had=cur&&p.contains(cur);p.remove();if(had)focus($('#lclp')&&$('#lclp').style.display!=='none'?$('#lclp'):$('#lpp'));return true},
 async open(){if(!this.m)return;this.close();const p=document.createElement('div');p.id='clpop';p.innerHTML=`<div class="cph"><b>Tahminler</b><small>${esc(this.m.team_home)} – ${esc(this.m.team_away)}</small></div><div class="cpb"><div class="spin"></div></div><div class="btn sm" data-f data-act="clpopx">Kapat</div>`;$('#live').appendChild(p);focus(p.querySelector('[data-f]'));showBand();
  const id=this.m.id;try{const D=CLT.d&&Date.now()-(CLT.d.t||0)<60e3?CLT.d:await CLT.run(R=>R.data());if(!$('#clpop')||p!==$('#clpop'))return;if(D.login){p.querySelector('.cpb').innerHTML='<p class="empty">Tahmin ligi oturumu kapanmış. Takımım sayfasından tekrar giriş yap.</p>';return}
   CLT.keep(D);const m=D.ms.find(x=>x.id===id);if(!m){p.querySelector('.cpb').innerHTML='<p class="empty">Maç tahmin listesinde bulunamadı.</p>';return}
   p.querySelector('.cph small').textContent=m.home+' – '+m.away+(m.hs!=null&&m.as!=null?'  '+m.hs+' – '+m.as:'');
   const T={exact:'Tam skor',outc:'Sonuç',bad:'Tutmadı',none:'Tahmin yok',void:'Geçersiz'};const R=m.preds.slice().sort((a,b)=>(b.pts||0)-(a.pts||0)||(a.h==null)-(b.h==null)||a.name.localeCompare(b.name,'tr'));
   p.querySelector('.cpb').innerHTML=`<div class="clpl">${R.map(p=>`<div class="clp${p.me?' me':''} ct-${p.type||'x'}">${clAv(p)}<b class="clpn">${esc(p.name)}</b><span class="clpg">${p.h!=null?p.h+' – '+p.a:'–'}</span><span class="clpt2">${p.type?CLTYPE[p.type]||'':''}</span><b class="clpp">${p.pts!=null&&p.h!=null?'+'+p.pts:''}</b></div>`).join('')}</div>${m.live?'<small class="cpn">Canlı maçta puanlar geçici.</small>':''}`}
  catch(e){if($('#clpop')===p)p.querySelector('.cpb').innerHTML=`<p class="empty">${esc(e.message)}</p>`}}};
setInterval(()=>{if(scr==='live'&&PRO())CLL.check()},15000);
document.addEventListener('keydown',()=>{CLT.lk=Date.now()},true);
let TPL='tur.1';
V.teampick=()=>`${teamsOf().length?'<div class="btn sm" data-f data-act="nav" data-v="teams" style="float:right;margin-right:130px">Takımlarımı düzenle</div>':''}<h1>Takımını seç</h1><p class="sub2">Önce ligi, sonra takımını seç. Her profilin bir takımı olur; Ayarlar'dan ya da bu sayfadan değiştirebilirsin.</p><div class="chips">${LEAGUES.map(([k,n])=>`<div class="chip${TPL===k?' sel':''}" data-f data-act="tplg" data-l="${k}">${n}</div>`).join('')}</div><div id="tpg" class="grid"><div class="spin"></div></div>`;
AF.teampick=async(a,tok)=>{let T=[];try{const j=await SP.get(TU.teams(TPL),7*864e5);T=(((j.sports||[])[0]||{}).leagues||[{}])[0].teams.map(x=>x.team)}catch(e){}if(tok!==RT)return;
 $('#tpg').innerHTML=T.length?T.sort((x,y)=>trn(x.displayName).localeCompare(trn(y.displayName),'tr')).map(t=>`<div class="tmc" data-f data-act="tpset" data-id="${t.id}" data-n="${esc(t.displayName)}" data-lo="${esc(logoOf(t))}">${logoOf(t)?img(logoOf(t)):''}<b>${esc(trn(t.displayName))}</b></div>`).join(''):'<p class="empty">Takım listesi alınamadı. İnternet bağlantısını kontrol edip tekrar dene.</p>'};
AF.team=async(a,tok)=>{const T=curTeam();if(!T)return AF.teampick(a,tok);let F=[],R=[],tab=null,tabE=null,news=[];
 try{const j=await SP.get(TU.fix(T.id),30*6e4);F=(j.events||[]).map(e=>evParse(e,T.id)).filter(m=>!m.done&&m.t>Date.now()-3*3600e3).sort((x,y)=>x.t-y.t).slice(0,3)}catch(e){}
 try{const j=await SP.get(TU.res(T.id),30*6e4);R=(j.events||[]).map(e=>evParse(e,T.id)).filter(m=>m.done).sort((x,y)=>y.t-x.t).slice(0,5)}catch(e){}
 const euro=[...F,...R].map(m=>m.slug||(/champions/i.test(m.lg)?'uefa.champions':/europa league/i.test(m.lg)?'uefa.europa':/conference/i.test(m.lg)?'uefa.europa.conf':'')).find(x=>/^uefa\./.test(x));
 const parseTab=j=>{const g=(j&&j.children)||[];const E=[];g.forEach(c=>((c.standings||{}).entries||[]).forEach(en=>{const st={};(en.stats||[]).forEach(x=>st[x.name]=x.displayValue!=null?x.displayValue:x.value);E.push({id:String(en.team.id),n:trn(en.team.shortDisplayName||en.team.displayName),lo:logoOf(en.team),r:+st.rank||0,o:st.gamesPlayed,g:st.wins,b:st.ties,m:st.losses,av:st.pointDifferential,p:st.points})}));return E.sort((a,b)=>(a.r||99)-(b.r||99))};
 try{tab=parseTab(await SP.get(TU.tab(T.lg),3*36e5))}catch(e){}
 if(euro)try{tabE=parseTab(await SP.get(TU.tab(euro),3*36e5))}catch(e){}
 try{const x=await SP.get(TU.news(trn(T.name)),30*6e4,1);const dm=new DOMParser().parseFromString(x,'text/xml');news=[...dm.querySelectorAll('item')].slice(0,6).map(it=>({t:(it.querySelector('title')||{}).textContent||'',s:(it.querySelector('source')||{}).textContent||'',d:Date.parse((it.querySelector('pubDate')||{}).textContent||'')}))}catch(e){}
 if(tok!==RT)return;TEAMF=F;
 const vs=m=>m.home?`${esc(trn(T.name))} – ${esc(m.op)}`:`${esc(m.op)} – ${esc(trn(T.name))}`;
 const fx=F.map(m=>`<div class="tmm${m.state==='in'?' live':''}" data-f><small>${esc(m.lg)}</small><b>${vs(m)}</b><span>${m.state==='in'?'CANLI · '+esc(m.my)+' – '+esc(m.their)+' · '+esc(m.det):tmStr(m.t)}</span></div>`).join('')||'<p class="empty">Yaklaşan maç bulunamadı.</p>';
 const rs=R.map(m=>{const w=+m.my>+m.their?'G':+m.my<+m.their?'M':'B';return`<div class="tmr r${w}"><i>${w}</i><b>${vs(m)}</b><span>${m.home?esc(m.my)+' – '+esc(m.their):esc(m.their)+' – '+esc(m.my)}</span><small>${new Date(m.t).toLocaleDateString(I18N.loc(),{day:'numeric',month:'short'})} · ${esc(m.lg)}</small></div>`}).join('');
 const tb=(E,lgn)=>E&&E.length?`<table class="tmt"><tr><th></th><th>Takım</th><th>O</th><th>G</th><th>B</th><th>M</th><th>AV</th><th>P</th></tr>${E.map(e=>`<tr class="${e.id===String(T.id)?'me':''}"><td>${e.r||''}</td><td>${e.lo?`<img src="${esc(e.lo)}" alt="">`:''}${esc(e.n)}</td><td>${e.o??''}</td><td>${e.g??''}</td><td>${e.b??''}</td><td>${e.m??''}</td><td>${e.av??''}</td><td><b>${e.p??''}</b></td></tr>`).join('')}</table>`:'<p class="empty">Puan durumu alınamadı.</p>';
 const nw=news.map(n=>`<div class="tmn" data-f><b>${esc(n.t.replace(/\s+-\s+[^-]+$/,''))}</b><small>${esc(n.s)}${n.d?' · '+ago(n.d):''}</small></div>`).join('');
 $('#tmb').innerHTML=`<div class="tmg"><div><div class="rt">Gelecek maçlar</div><div class="tmf">${fx}</div>${rs?`<div class="rt">Son sonuçlar</div><div class="tmrs">${rs}</div>`:''}${nw?`<div class="rt">Son haberler</div><div class="tmns">${nw}</div>`:''}</div>
  <div><div class="rt">Puan durumu${tabE?` <span class="chips" style="display:inline-flex;margin-left:12px"><div class="chip sel" data-f data-act="tmtab" data-w="lg">Lig</div><div class="chip" data-f data-act="tmtab" data-w="eu">Avrupa</div></span>`:''}</div><div class="tmsc" id="tmtl" data-f data-scroll>${tb(tab)}</div><div class="tmsc" id="tmte" data-f data-scroll style="display:none">${tb(tabE)}</div></div></div>`;
 ['#tmtl','#tmte'].forEach(q=>{const b=$(q),r=b&&b.querySelector('tr.me');if(r&&b.style.display!=='none')b.scrollTop=Math.max(0,r.offsetTop-b.clientHeight/2)});
 if(!cur||!cur.isConnected)focus($('#tmb [data-f]')||$('[data-act=tmchg]'))};
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<60?m+' dk önce':m<1440?Math.round(m/60)+' sa önce':Math.round(m/1440)+' gün önce'};
let TEAMF=[];
/* maç başlarken bildirim; ana sayfada bugünün maçı */
let TMNOTE={};
setInterval(async()=>{if(ST.teamNote===1||!PRO())return;for(const T of teamsOf()){const j=SP.fresh(TU.fix(T.id),12*36e5);if(!j)continue;const F=(j.events||[]).map(e=>evParse(e,T.id)).filter(m=>!m.done);
 for(const m of F){const dt=m.t-Date.now();if(dt<=60000&&dt>-5*60000&&!TMNOTE[m.id]){TMNOTE[m.id]=1;const nm=m.home?trn(T.name)+' – '+m.op:m.op+' – '+trn(T.name);toast('Maç başlıyor',nm+' · '+m.lg,'',15000)}}}},30000);
function teamDay(){if(!PRO())return'';let T=null,m=null;for(const t of teamsOf()){const j=SP.fresh(TU.fix(t.id),12*36e5);if(!j){SP.get(TU.fix(t.id),30*6e4).catch(()=>{});continue}
 const x=(j.events||[]).map(e=>evParse(e,t.id)).filter(q=>!q.done&&q.t>Date.now()-3*3600e3).sort((a,b)=>a.t-b.t)[0];if(x&&new Date(x.t).toDateString()===new Date().toDateString()&&(!m||x.t<m.t)){m=x;T=t}}if(!m)return'';
 return`<div class="row" id="tday"><div class="tdc" data-f data-act="tday" data-id="${T.id}">${T.logo?`<img src="${esc(T.logo)}" alt="">`:''}<div><small>${m.state==='in'?'CANLI':'BUGÜN '+hhmm(new Date(m.t))} · ${esc(m.lg)}</small><b>${m.home?esc(trn(T.name))+' – '+esc(m.op):esc(m.op)+' – '+esc(trn(T.name))}</b></div>${m.opl?`<img src="${esc(m.opl)}" alt="">`:''}</div></div>`}
/* ---- Canlı radyo: sağlayıcının radyo yayınları, ülkeye göre ---- */
const RADRX=/rad[yi]o|\bfm\b|\bradio\b/i;
const CCN={TR:'Türkiye',DE:'Almanya',AT:'Avusturya',CH:'İsviçre',UK:'İngiltere',GB:'İngiltere',US:'ABD',FR:'Fransa',NL:'Hollanda',BE:'Belçika',IT:'İtalya',ES:'İspanya',AZ:'Azerbaycan',KKTC:'KKTC',CY:'Kıbrıs',GR:'Yunanistan',AR:'Arapça',RU:'Rusya',PL:'Polonya',RO:'Romanya',BG:'Bulgaristan',AL:'Arnavutluk',KU:'Kürtçe',KURD:'Kürtçe',EXYU:'Balkanlar',BA:'Bosna',RS:'Sırbistan',HR:'Hırvatistan',SE:'İsveç',DK:'Danimarka',NO:'Norveç',PT:'Portekiz',IR:'İran'};
const ccOf=(...xs)=>{for(const x of xs){const m=String(x||'').match(/^\s*([A-Z]{2,4})\s*[|:\-]/)||String(x||'').match(/\b(TR|DE|UK|US|FR|NL|AZ|KKTC)\b/);if(m)return m[1]}return''};
let RCC=null;
/* ===== DÜNYA ŞEHİRLERİ: tam ekran canlı şehir kameraları (YouTube, GitHub Pages'teki kamera sayfası üzerinden) ===== */
/* radyo ekranı: üç görünüm arasında ◀ ▶ ile geçilir; şehirlerde birkaç dakikada bir sıradaki şehre geçilir */
const RMODES=['posters','art','cam'],RMN={posters:'Afişler',art:'Tablolar',cam:'Şehir kameraları'};let RAMB=null;
function rhint(t){let h=$('#rhint');if(!h){h=document.createElement('div');h.id='rhint';document.body.appendChild(h)}h.textContent=t;h.classList.add('on');clearTimeout(rhint.t);rhint.t=setTimeout(()=>h.classList.remove('on'),3500)}
function rambGo(m){RAMB=m;if(m==='cam'){ssHide();CAM.open(CAM.ci||0,0,true,true)}else{CAM.close(true);ssHide();ssShow(true,m)}
 const i=RMODES.indexOf(m);rhint(`${RMN[m]}  ·  ◀ ${RMN[RMODES[(i+2)%3]]}   ${RMN[RMODES[(i+1)%3]]} ▶`)}
function rambNav(d){const i=RMODES.indexOf(RAMB);rambGo(RMODES[(i+d+3)%3])}
const CAMURL='https://ceude.github.io/ragnar-app/cam/';
const CAM={L:null,on:false,ci:0,ki:0,mute:false,bad:new Set(),tries:0,t:null,
 async list(){if(this.L)return this.L;this.L=await new Promise(r=>{const t=setTimeout(()=>r([]),8000);const sc=document.createElement('script');sc.src=APPBASE+'cams.js?t='+Math.floor(Date.now()/36e5);sc.onload=()=>{clearTimeout(t);r(window.RAGNAR_CAMS||[]);sc.remove()};sc.onerror=()=>{clearTimeout(t);r([]);sc.remove()};document.head.appendChild(sc)});return this.L},
 tm(c){try{return new Date().toLocaleTimeString(I18N.loc(),{hour:'2-digit',minute:'2-digit',timeZone:c.tz})}catch(e){return hhmm(new Date())}},
 async open(ci,ki,mute,radio){const L=await this.list();if(!L.length)return osd('Şehir kamera listesi alınamadı');this.ci=(ci||0)%L.length;this.ki=ki||0;this.mute=!!mute;this.radio=!!radio;this.tries=0;this.on=true;ssHide();
  clearInterval(this.auto);if(this.radio)this.auto=setInterval(()=>{if(this.on&&this.radio&&this.L.length>1)this.step(1,0)},180000);clearInterval(this.kt);this.ro=0;if(this.radio)this.kt=setInterval(()=>this.keep('kontrol'),10000);
  let el=$('#camv');if(!el){el=document.createElement('div');el.id='camv';el.innerHTML='<iframe id="camf" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" scrolling="no"></iframe><div id="caml"></div><div id="camw"></div>';document.body.appendChild(el)}
  el.classList.add('on');this.load()},
 load(){const c=this.L[this.ci],k=c.cams[this.ki];clearTimeout(this.t);$('#camw').textContent='';$('#camw').classList.add('on');$('#camw').textContent=`${c.c} · ${k.n} yükleniyor…`;
  $('#camf').src=CAMURL+'?v='+encodeURIComponent(k.v)+'&m='+(this.mute?1:0);this.label()},
 label(){const c=this.L[this.ci],k=c.cams[this.ki],l=$('#caml');if(!l)return;l.innerHTML=`<b>${esc(c.c)}</b><span>${esc(k.n)}</span><small>${this.tm(c)} · ${this.ki+1}/${c.cams.length} · ${this.radio?'▲ ▼ şehir, ◀ ▶ afiş ve tablolar':'◀ ▶ kamera, ▲ ▼ şehir'}</small>`;l.classList.add('on');clearTimeout(this.lt);this.lt=setTimeout(()=>l.classList.remove('on'),6000)},
 step(dc,dk){const L=this.L;if(dc){this.ci=(this.ci+dc+L.length)%L.length;this.ki=0}else{const n=L[this.ci].cams.length;this.ki=(this.ki+dk+n)%n}this.tries=0;this.load()},
 skip(why){const c=this.L[this.ci],k=c.cams[this.ki];this.bad.add(k.v);LOG.add('warn','Şehir kamerası açılamadı',{sehir:c.c,kamera:k.n,v:k.v,neden:why});
  if(++this.tries>=c.cams.length){$('#camw').textContent=`${c.c}: şu an yayında kamera yok. ▲ ▼ ile başka şehre geç.`;$('#camw').classList.add('on');return}
  osd(`${k.n} şu an yayında değil, sıradakine geçiliyor`);const n=c.cams.length;this.ki=(this.ki+1)%n;this.load()},
 /* radyo modunda kamera açılınca TV radyo yayınını durdurabiliyor: durmuşsa yeniden çal, olmazsa kanalı yeniden aç */
 keep(why){if(!this.on||!this.radio||!isTV||scr!=='live'||AV.st==='none')return;let st='';try{st=webapis.avplay.getState()}catch(e){st='?'}
  if(st==='PLAYING')return;LOG.add('warn','Radyo sesi kesildi, yeniden başlatılıyor',{durum:st,neden:why});
  try{if(st==='PAUSED'||st==='READY'){webapis.avplay.play();AV.st='play';return}}catch(e){}
  try{webapis.avplay.restore();webapis.avplay.play();AV.st='play';return}catch(e){}
  if(LV&&typeof liveOpen==='function'&&this.ro++<1){const it=LV;setTimeout(()=>{if(LV===it&&this.on)liveOpen()},300)}},
 msg(m){if(!this.on||!m||m.rg!=='cam')return;const c=this.L[this.ci],k=c.cams[this.ki];if(m.v!==k.v)return;
  if(m.st==='playing'){$('#camw').classList.remove('on');this.tries=0;if(this.radio){[300,2000,6000].forEach(ms=>setTimeout(()=>this.keep('kamera açıldı'),ms))}LOG.add('info','Şehir kamerası oynuyor',{sehir:c.c,kamera:k.n,v:k.v,ses:this.mute?'kapalı':'açık'})}
  else if(m.st==='quality')LOG.add('info','Şehir kamerası kalitesi',{sehir:c.c,kamera:k.n,kalite:m.q,secenekler:m.lv||'',saniye:m.sn});
  else if(m.st==='muted')LOG.add('warn','Şehir kamerası sesi açılamadı',{sehir:c.c});
  else if(m.st==='error'||m.st==='notlive'||m.st==='timeout'||m.st==='ended')this.skip(m.st+(m.code!=null?' '+m.code:''))},
 close(quiet){if(!this.on)return;this.on=false;clearTimeout(this.lt);clearInterval(this.auto);clearInterval(this.kt);if(!quiet)RAMB=null;const el=$('#camv');if(el){$('#camf').src='about:blank';el.classList.remove('on')}LOG.add('info','Şehir kameraları kapatıldı',{})},
 key(kc){if(this.radio&&(kc===37||kc===39))return rambNav(kc===39?1:-1);if(kc===37)return this.step(0,-1);if(kc===39)return this.step(0,1);if(kc===38)return this.step(-1,0);if(kc===40)return this.step(1,0);if(kc===13)return this.label();const rad=this.radio;this.close();ssHide();if(!rad)this.back()},
 /* kameradan çıkınca şehrin kamera listesine dön, en son izlenen kamera seçili olsun */
 back(){if(scr!=='app')return;if(cv==='cityc'||cv==='cities'){const ci=String(this.ci||0);if(cv==='cityc'&&nav.length&&String(nav[nav.length-1][1])!==ci)nav[nav.length-1]=['cityc',ci];render('cityc',ci,false)}}};
addEventListener('message',e=>{try{CAM.msg(e.data)}catch(x){}});
V.cities=()=>`<div class="ptop"><h1>Dünya şehirleri</h1></div><p class="sub2">Büyük şehirlerden canlı kamera görüntüleri, tam ekran. Önce şehri, sonra kamerayı seç; izlerken ◀ ▶ ile kameralar, ▲ ▼ ile şehirler arasında geçersin.</p><div id="cityl" class="grid"><div class="spin"></div></div>`;
AF.cities=async(a,tok)=>{const L=await CAM.list();if(tok!==RT)return;$('#cityl').innerHTML=L.length?L.map((c,i)=>`<div class="lc city" data-f data-act="cityo" data-a="${i}"><b>${esc(c.c)}</b><small>${esc(c.ulke)} · ${c.cams.length} kamera · saat ${CAM.tm(c)}</small></div>`).join(''):'<p class="empty">Kamera listesi alınamadı.</p>';focus(($('#cityl [data-a="'+(CAM.ci||0)+'"]'))||$('#cityl [data-f]'))};
V.cityc=a=>`<div class="ptop"><h1 id="cityh">Şehir</h1></div><div id="camls" class="grid"><div class="spin"></div></div>`;
AF.cityc=async(a,tok)=>{const L=await CAM.list();if(tok!==RT)return;const ci=+a||0,c=L[ci];if(!c)return;$('#cityh').textContent=c.c;$('#camls').innerHTML=c.cams.map((k,i)=>`<div class="lc city" data-f data-act="camo" data-c="${ci}" data-k="${i}"><b>${esc(k.n)}</b><small>Canlı · tam ekran</small></div>`).join('');focus(($('#camls [data-k="'+(CAM.ci===ci?(CAM.ki||0):0)+'"]'))||$('#camls [data-f]'))};
V.radio=()=>`<div class="phead"><h1>Radyo</h1><div class="btn sm" data-f data-act="nav" data-v="rsearch">${IC.search}<span>Radyo ara</span></div></div><p class="sub2">Ülkelere göre canlı radyolar. Sağlayıcında radyo varsa onlar, yoksa ücretsiz internet radyoları (Radio Browser) listelenir.</p><div class="chips" id="rcc"></div><div class="chips" id="rtg" style="margin-top:-10px"></div><div id="rgrid" class="grid"><div class="spin"></div></div>`;
const rbMap=cc=>r=>({k:'live',id:'rb:'+r.stationuuid,name:(r.name||'').trim(),icon:r.favicon||'',url:r.url_resolved,radio:true,cc:cc||r.countrycode||'',web:1,tags:String(r.tags||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean)});
const GENRE=[['pop',/\bpop\b/,'Pop'],['rock',/rock|metal/,'Rock'],['news',/news|haber|talk|nachrichten/,'Haber ve sohbet'],['folk',/folk|türkü|turku|halk/,'Türkü ve halk'],['arabesk',/arabesk|fantazi/,'Arabesk'],['slow',/slow|romantic|love/,'Slow'],['dance',/dance|electro|house|club|edm/,'Dans'],['rap',/rap|hip.?hop/,'Rap'],['jazz',/jazz|caz|blues/,'Caz'],['classic',/classical|klasik|opera/,'Klasik'],['religious',/relig|islam|dini|kuran/,'Dini'],['sport',/sport|spor/,'Spor'],['oldies',/oldies|80s|90s|70s|nostal/,'Nostalji'],['kids',/kids|çocuk|children/,'Çocuk']];
let RGEN='';
/* ===== IŞIKLA RADYO: istasyonun türüne göre salon ışıkları çok yavaş renk değiştirir (önce sorulur) ===== */
const RPAL={pop:['ff5fa2','9b5cff','ff8a5c'],rock:['ff3b1f','8a0000','ffb000'],news:['ffd9a8'],folk:['d9822b','8c5a2b','e0b35a'],arabesk:['c0002a','6e0b2b','ff6a3d'],slow:['ffb347','ff7e5f','ffd1a1'],dance:['00e5ff','ff00d4','7a00ff'],rap:['ffcc00','ff4500','6a00ff'],jazz:['1e3a8a','3b82f6','9333ea'],classic:['fff1d6','ffd28a','e8d4b0'],religious:['7fd18b','f5e6b8'],sport:['00c853','ffffff'],oldies:['ff9a3c','ffcf5c','d35b8a'],kids:['4fc3f7','ffeb3b','ff8a80'],any:['ff9f43','f368e0','48dbfb']};
const RNAME=[[/power ?t[uü]rk ?dans|power ?dance|dance|club/,'dance'],[/joy ?jazz|jazz|caz/,'jazz'],[/joy ?t[uü]rk|slow|romantik|aşk|ask fm/,'slow'],
 [/t[uü]rk[uü]|halk|karadeniz|ankara hava|bozlak|ozan/,'folk'],[/90 ?lar|80 ?ler|nostalji|alt[ıi]n ?[sş]ark|eski ?[sş]ark|retro|oldies/,'oldies'],
 [/arabesk|damar|fantazi|kral ?fm|kral ?t[uü]rk|baba ?radyo/,'arabesk'],[/tsm|t[uü]rk sanat|klasik|classic|fasıl|fasil/,'classic'],[/rock|metal|eksen/,'rock'],[/rap|hip ?hop/,'rap'],
 [/haber|news|sohbet|ntv|cnn|tgrt|habert[uü]rk/,'news'],[/spor|sport/,'sport'],[/[çc]ocuk|kids/,'kids'],[/dini|kuran|kur'an|ilahi|semerkand|diyanet|erkam|akra/,'religious'],
 [/power|kral ?pop|s[uü]per|metro ?fm|virgin|best ?fm|number ?one|fenomen|alem ?fm|kiss|radyo ?d\b|joy ?fm|metropol|show ?radyo|pal ?fm|radyo ?fenomen|t[uü]rkiyem/,'pop']];
const radGenreOf=it=>{const nm=String(it.name||'').toLocaleLowerCase('tr-TR');const hit=RNAME.find(x=>x[0].test(nm));if(hit)return hit[1];
 const t=[...(it.tags||[]),nm].join(' ');const g=GENRE.find(x=>x[1].test(t));return g?g[0]:'any'};
const RMOOD={ans:null,on:false,saved:null,t:null,k:0,g:null,
 ok(){return HUE.ok()},
 station(it){if(!it||!it.radio){const q=$('#lhq');if(q&&q.dataset.rmq){q.classList.remove('on');delete q.dataset.rmq}this.stop();return}if(!this.ok())return;if(this.ans===false)return;if(this.ans===true)return this.start(it);this.ask(it)},
 ask(it){clearTimeout(this.at);this.at=setTimeout(()=>this.ask0(it),400)},
 ask0(it){if(!LV||!LV.radio||this.ans!==null||scr!=='live')return;const q=$('#lhq');if(!q||q.classList.contains('on'))return;delete q.dataset.pick;q.classList.remove('pick');q.dataset.rmq='1';$('#lhqt').textContent='Müziğe göre ışıklar ayarlansın mı?';
  $('#lhqp').textContent='Salondaki ışıklar bu istasyonun müzik türüne göre çok yavaş renk değiştirir; radyodan çıkınca eski hâline döner.';
  $('#lhqb').innerHTML='<div class="btn pri" data-f data-act="rmy">Evet</div><div class="btn" data-f data-act="lhn" data-rm="1">Hayır</div>';q.classList.add('on');focus($('#lhqb [data-f]'))},
 async start(it){const g=radGenreOf(it);if(this.on&&this.g===g)return;this.g=g;try{if(!this.saved){const st=await hueStates();if(!Object.values(st).some(x=>x.on))return;this.saved=st}}catch(e){return}
  this.on=true;clearInterval(this.t);this.k=0;LOG.add('info','Işıkla radyo',{tur:g});this.step(40);this.t=setInterval(()=>this.step(150),20000)},
 async step(tt){if(!this.on||!this.saved)return;if(typeof GOAL!=='undefined'&&GOAL.busy)return;const P=RPAL[this.g]||RPAL.any,ids=Object.keys(this.saved).filter(id=>this.saved[id].on);this.k++;
  for(let i=0;i<ids.length;i++){const x=this.saved[ids[i]],xy=hexXY(P[(this.k+i)%P.length]);try{await HUE.req('/lights/'+ids[i]+'/state','PUT',{xy,bri:Math.max(40,Math.min(x.bri,170)),transitiontime:tt})}catch(e){}}},
 async stop(){clearInterval(this.t);this.t=null;const S=this.saved;this.on=false;this.saved=null;this.g=null;if(S){await hueRestoreStates(S);LOG.add('info','Işıkla radyo bitti',{})}}};
const RBC=['TR','DE','GB','US','FR','NL','AT','AZ','CY'];
async function rbList(cc){for(const h of['de1','nl1','at1','fi1']){try{const L=await SP.get(`https://${h}.api.radio-browser.info/json/stations/search?countrycode=${cc}&hidebroken=true&order=clickcount&reverse=true&limit=80&codec=MP3`,12*36e5);if(Array.isArray(L)){const AAC=await SP.get(`https://${h}.api.radio-browser.info/json/stations/search?countrycode=${cc}&hidebroken=true&order=clickcount&reverse=true&limit=40&codec=AAC`,12*36e5).catch(()=>[]);
  const seen=new Set();return L.concat(AAC||[]).sort((a,b)=>(b.clickcount||0)-(a.clickcount||0)).filter(r=>{const k=U(r.name||'').replace(/[^A-Z0-9]/g,'');if(!r.url_resolved||seen.has(k)||isAdult(r.name||'')||isAdult(r.tags||''))return false;seen.add(k);return true}).slice(0,60).map(rbMap(cc))}}catch(e){}}return[]}
let RADS=[];
AF.radio=async(a,tok)=>{let L=[];try{const all=await API.all('live'),cats=await API.cats('live'),cn={};cats.forEach(c=>cn[c.id]=c.name);const ok=new Set(visCats('live',cats).filter(c=>!catLocked(c)).map(c=>c.id));
  L=all.filter(c=>ok.has(c.cat)&&(c.radio||RADRX.test(cn[c.cat]||''))).map(c=>Object.assign(c,{radio:true,cc:ccOf(cn[c.cat],c.name)||'?'}))}catch(e){}
 if(tok!==RT)return;RADS=L;RWEB=!L.length;if(RWEB){$('#rcc').innerHTML=RBC.map(k=>`<div class="chip${k===(RCC||'TR')?' sel':''}" data-f data-act="rcc" data-c="${k}">${esc(CCN[k]||k)}</div>`).join('');if(!RCC||RBC.indexOf(RCC)<0)RCC='TR';await radWeb(tok);if(!cur||!cur.isConnected)focus($('#rcc [data-f]'));return}
 const G={};L.forEach(c=>{G[c.cc]=(G[c.cc]||0)+1});const keys=Object.keys(G).sort((a,b)=>(a==='TR'?-1:b==='TR'?1:0)||(a==='?'?1:b==='?'?-1:0)||G[b]-G[a]);
 if(!RCC||!G[RCC])RCC=keys[0]||null;
 $('#rcc').innerHTML=keys.length>1?keys.map(k=>`<div class="chip${k===RCC?' sel':''}" data-f data-act="rcc" data-c="${k}">${k==='?'?'Diğer':esc(CCN[k]||k)} (${G[k]})</div>`).join(''):'';radDraw();if(!cur||!cur.isConnected)focus($('#rcc [data-f]')||$('#rgrid [data-f]'))};
let RWEB=false,RQ='',RSR=[];
V.rsearch=()=>`<h1>Radyo ara</h1><p class="sub2">İstasyonun adını yaz; tüm ülkelerde aranır.</p><div class="srch"><div><div class="qbox" id="rqbox">${esc(RQ)||'<span style="color:var(--dim)">İstasyon adı</span>'}</div><div class="kb">${[...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789'].map(k=>`<div class="key" data-f data-act="radk" data-v="${k}">${k}</div>`).join('')}<div class="key w" data-f data-act="radk" data-v=" ">Boşluk</div><div class="key w" data-f data-act="radk" data-v="DEL">Sil</div></div></div><div style="flex:1;min-width:0"><div id="rsres" class="grid"></div></div></div>`;
AF.rsearch=()=>rsDraw();
function rSearch(){clearTimeout(rSearch.t);const q=RQ.trim();if(q.length<2){RSR=[];return rsDraw()}rSearch.t=setTimeout(async()=>{let L=[];for(const h of['de1','nl1','at1']){try{const j=await SP.get(`https://${h}.api.radio-browser.info/json/stations/search?name=${encodeURIComponent(q)}&hidebroken=true&order=clickcount&reverse=true&limit=40`,6*36e5);if(Array.isArray(j)){L=j;break}}catch(e){}}
 if(RQ.trim()!==q)return;const seen=new Set();RSR=L.filter(r=>{const k=U(r.name||'').replace(/[^A-Z0-9]/g,'');if(!r.url_resolved||seen.has(k)||isAdult(r.name||''))return false;seen.add(k);return!r.codec||/mp3|aac/i.test(r.codec)}).slice(0,30).map(rbMap(''));rsDraw()},450)}
function rsDraw(){const g=$('#rsres');if(!g)return;if(RSR.length)RADS=RSR.slice();g.innerHTML=RSR.length?RSR.map(i=>`<div class="tvi" data-f data-act="live" data-key="${reg(i)}" style="width:300px">${img(i.icon)}<div><b>${esc(i.name)}</b><small style="display:block;color:var(--mut);font-size:12px">${esc(CCN[i.cc]||i.cc||'')}</small></div></div>`).join(''):(RQ.trim().length>=2?'<p class="empty">Sonuç yok.</p>':'')}
async function radWeb(tok){$('#rgrid').innerHTML='<div class="spin"></div>';$('#rtg').innerHTML='';RGEN='';const cc=RCC;const L=await rbList(cc);if((tok&&tok!==RT)||cc!==RCC)return;RADS=L;radGen();radWebDraw();LOG.add('info','İnternet radyoları',{ulke:cc,sayi:L.length})}
function radGen(){const G=GENRE.map(g=>[g,RADS.filter(r=>r.tags&&r.tags.some(t=>g[1].test(t))).length]).filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1]).slice(0,8);
 $('#rtg').innerHTML=G.length?`<div class="chip${!RGEN?' sel':''}" data-f data-act="rgen" data-g="">Tümü</div>`+G.map(([g,n])=>`<div class="chip${RGEN===g[0]?' sel':''}" data-f data-act="rgen" data-g="${g[0]}">${g[2]} (${n})</div>`).join(''):''}
function radWebDraw(){const g=GENRE.find(x=>x[0]===RGEN),L=g?RADS.filter(r=>r.tags&&r.tags.some(t=>g[1].test(t))):RADS;
 $('#rgrid').innerHTML=L.length?L.map(i=>`<div class="tvi" data-f data-act="live" data-key="${reg(i)}" style="width:300px">${img(i.icon)}<div><b>${esc(i.name)}</b></div></div>`).join(''):'<p class="empty">Bu ülke için radyo bulunamadı ya da internet radyo servisine ulaşılamadı.</p>'}
function radDraw(){const L=RADS.filter(c=>!RCC||c.cc===RCC);$('#rgrid').innerHTML=L.length?L.map(i=>`<div class="tvi" data-f data-act="live" data-key="${reg(i)}" style="width:300px">${img(i.icon)}<span>${i.num||''}</span><div><b>${esc(clean(i.name))}</b></div></div>`).join(''):'<p class="empty">Listende radyo yayını bulunamadı.</p>'}
function radView(it){{const ab=$('#ramb');if(ab)ab.style.display=it&&it.radio?'':'none'}RMOOD.station(it);let r=$('#radv');if(!it||!it.radio){if(r)r.remove();$('#live').classList.remove('radio');return}$('#live').classList.add('radio');
 if(!r){r=document.createElement('div');r.id='radv';$('#live').prepend(r)}r.innerHTML=`<div class="rvc">${it.icon?`<img src="${esc(it.icon)}" alt="">`:`<div class="rvi">${IC.radio}</div>`}<b>${esc(clean(it.name))}</b><small>Canlı radyo</small></div>`}
/* ================= BEBEK UYUTMA: tamamen siyah ekran, isteğe bağlı Hue %20 kırmızı =================
   Açıkken tüm Hue efektleri (film kısma, radyo, gol, kırmızı kart), bildirimler ve ekran koruyucu durur. Ses tuşları dışında her tuş çıkarır. */
const NOISE={ac:null,src:null,g:null,el:null,
 buf(ac){const sr=ac.sampleRate,f=Math.floor(sr*0.3),m=Math.floor(sr*6),n=m+f,b=ac.createBuffer(2,m,sr);for(let c=0;c<2;c++){const t=new Float32Array(n);let y=0;for(let i=0;i<n;i++){y+=((Math.random()*2-1)-y)*0.45;t[i]=y*0.9}
   const o=b.getChannelData(c);for(let i=0;i<m;i++)o[i]=t[i];for(let i=0;i<f;i++){const k=i/f;o[i]=t[i]*k+t[m+i]*(1-k)}}return b},
 start(){this.stop();const AC=window.AudioContext||window.webkitAudioContext;
  try{if(!AC)throw new Error('AudioContext yok');const ac=this.ac=new AC();if(ac.resume)ac.resume();const src=this.src=ac.createBufferSource();src.buffer=this.buf(ac);src.loop=true;const g=this.g=ac.createGain();g.gain.value=0;src.connect(g);g.connect(ac.destination);src.start(0);g.gain.setTargetAtTime(0.5,ac.currentTime,2.5);
   LOG.add('info','Bebek uyutma: beyaz gürültü başladı',{durum:ac.state,hiz:ac.sampleRate});setTimeout(()=>{if(this.ac===ac&&ac.state!=='running'){LOG.add('warn','Beyaz gürültü: ses bağlamı çalışmıyor, yedek yöntem',{durum:ac.state});this.alt()}},1500)}
  catch(e){LOG.add('warn','Beyaz gürültü hatası: '+e.message,{});this.alt()}},
 alt(){try{const sr=11025,n=sr*6,u=new Uint8Array(44+n*2),v=new DataView(u.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);let y=0;for(let i=0;i<n;i++){y+=((Math.random()*2-1)-y)*0.45;v.setInt16(44+i*2,Math.round(y*0.9*16000),true)}
  const el=this.el=new Audio(URL.createObjectURL(new Blob([u],{type:'audio/wav'})));el.loop=true;el.volume=0.6;const pr=el.play();if(pr&&pr.catch)pr.catch(e=>LOG.add('warn','Beyaz gürültü yedek yöntemi çalmadı: '+e.message,{}));LOG.add('info','Bebek uyutma: beyaz gürültü (yedek yöntem)',{})}catch(e){LOG.add('warn','Beyaz gürültü yedek hata: '+e.message,{})}},
 stop(){try{if(this.src){this.src.stop()}}catch(e){}try{if(this.ac&&this.ac.close)this.ac.close()}catch(e){}try{if(this.el){this.el.pause();this.el.removeAttribute('src');this.el.load()}}catch(e){}this.ac=this.src=this.g=this.el=null}};
const BABY={on:false,from:null,saved:null,
 ask(el){this.from=el||null;miniStop();const h=HUE.ok();if(!h)return this.start(false);toast('Bebek uyutma',h?'Hue ışıkları %20 parlaklıkta kırmızıya ayarlansın mı?':'Hue ışıkları bağlı değil. Önce bağlamak ister misin?',
  `<div class="bt">${h?'<div class="btn sm pri" data-f data-act="babygo" data-h="1">Evet, kırmızı yap</div><div class="btn sm" data-f data-act="babygo" data-h="0">Hayır, sadece ekranı karart</div>':'<div class="btn sm pri" data-f data-act="babygo" data-h="0">Sadece ekranı karart</div><div class="btn sm" data-f data-act="babygo" data-h="pair">Hue\'yu bağla</div>'}</div>`,60000,true);
  setTimeout(()=>{const b=$('#toast [data-f]');if(b)focus(b)},60)},
 async light(){if(!HUE.ok())return;this.saved=null;try{this.saved=await hueStates()}catch(e){}const st={on:true,bri:51,xy:hexXY('ff0000'),transitiontime:30};
  for(let n=0;n<3;n++){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);const r=await fetch(HUE.base()+'/groups/'+ST.hue.g+'/action',{method:'PUT',body:JSON.stringify(st),signal:c.signal});clearTimeout(t);await r.json();LOG.add('info','Bebek uyutma: Hue %20 kırmızı',{oda:ST.hue.gname||ST.hue.g});return}catch(e){await new Promise(r=>setTimeout(r,1200))}}
  LOG.add('warn','Bebek uyutma: Hue ayarlanamadı',{})},
 start(h){if(this.on)return;miniStop();if(RMOOD.on||RMOOD.t){clearInterval(RMOOD.t);RMOOD.t=null;RMOOD.on=false;RMOOD.saved=null}
  if(h)this.light();NOISE.start();this.on=true;const d=document.createElement('div');d.id='baby';document.body.appendChild(d);document.documentElement.classList.add('baby');
  try{webapis.appcommon.setScreenSaver(webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF)}catch(e){}
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()},
 exit(){if(!this.on)return;this.on=false;NOISE.stop();const d=$('#baby');if(d)d.remove();document.documentElement.classList.remove('baby');
  try{webapis.appcommon.setScreenSaver(webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_ON)}catch(e){}
  const fb=()=>{const b=$('#view [data-act=babyask]');if(b)focus(b);else{render('amb');setTimeout(()=>{const x=$('#view [data-act=babyask]');if(x)focus(x)},300)}};fb();
  if(this.saved)setTimeout(()=>{toast('Işıklar eski hâline dönsün mü?','Bebek uyutmadan önceki ışıklara döner.','<div class="bt"><div class="btn sm pri" data-f data-act="babyrs" data-v="1">Evet, eski hâline dönsün</div><div class="btn sm" data-f data-act="babyrs" data-v="0">Hayır, kırmızı kalsın</div></div>',30000,true);setTimeout(()=>{const b=$('#toast [data-f]');if(b)focus(b)},60)},350)},
 rs(v){$('#toast').classList.remove('on');unf();const S=this.saved;this.saved=null;if(v&&S){hueRestoreStates(S);LOG.add('info','Bebek uyutma: ışıklar eski hâline döndü',{})}const b=$('#view [data-act=babyask]');if(b)focus(b)}};

/* ================= PHILIPS HUE: film açılınca odayı kıs, bitince eski hâline getir ================= */
const HUEO={hr:[16,17,18,19,20,21],lv:[5,10,20,30],lvN:['%5','%10','%20','%30'],pz:[40,60,-1],pzN:['%40','%60','Değişmesin']};
const HUE={saved:null,on:false,busy:false,
 ok(){return!!(ST.hue&&ST.hue.ip&&ST.hue.u&&ST.hue.g)},
 base(){return`http://${ST.hue.ip}/api/${ST.hue.u}`},
 async req(path,method,body){if(BABY.on&&method&&method!=='GET')throw new Error('bebek modu');const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);try{const r=await fetch(this.base()+path,{method:method||'GET',body:body?JSON.stringify(body):undefined,signal:c.signal});return await r.json()}finally{clearTimeout(t)}},
 eve(){return ST.hueEve==null?1:ST.hueEve},hour(){if(ST.hueHr==null&&ST.hueH!=null&&HUEO.hr[ST.hueH]!=null){ST.hueHr=HUEO.hr[ST.hueH];delete ST.hueH}return ST.hueHr==null?17:ST.hueHr},
 ask(){return this.ok()&&ST.hueOn!==1&&this.when()&&ST.hueAsk!==1&&(!this.on||!!CINE.xy)},auto(){return this.ok()&&ST.hueOn!==1&&this.when()&&ST.hueAsk===1},
 when(){if(this.eve()===0)return true;const h=new Date().getHours();return h>=this.hour()||h<6},
 lvl(){return HUEO.lv[ST.hueLv==null?1:ST.hueLv]},
 async need(){try{const t=new Promise((_,no)=>setTimeout(()=>no(new Error('zaman aşımı')),1800));const run=(async()=>{const g=await this.req('/groups/'+ST.hue.g);const ids=(g&&g.lights)||[];const L=await Promise.all(ids.map(id=>this.req('/lights/'+id).catch(()=>null)));const b=Math.round(this.lvl()*254/100);return L.some(l=>l&&l.state&&l.state.on&&l.state.reachable!==false&&l.state.bri>b)})();return await Promise.race([run,t])}catch(e){return false}},
 async dim(why){if(!this.ok()||ST.hueOn===1||!this.when())return;if(CINE.xy&&why==='film'&&this.saved){const b=Math.max(1,Math.round(this.lvl()*254/100));for(const[id,x]of Object.entries(this.saved))if(x.on){const st={bri:Math.min(b,x.bri),transitiontime:30};if(x.colormode==='ct'&&x.ct)st.ct=x.ct;else if(x.colormode==='xy'&&x.xy)st.xy=x.xy;else if(x.colormode==='hs'&&x.hue!=null){st.hue=x.hue;st.sat=x.sat}try{await this.req('/lights/'+id+'/state','PUT',st)}catch(e){}}LOG.add('info','Hue: ışıklar kendi renginde kısıldı',{seviye:this.lvl()});return}try{
   if(!this.on){const g=await this.req('/groups/'+ST.hue.g);const ids=(g&&g.lights)||[];const st={};for(const id of ids){const l=await this.req('/lights/'+id);if(l&&l.state)st[id]=l.state}this.saved=st;this.on=true;
    if(!Object.values(st).some(x=>x.on)){this.saved=null;this.on=false;return}}
   if(scr!=='player'&&scr!=='live'&&why!=='deneme'){this.on=false;this.saved=null;return}
   const b=Math.max(1,Math.round(this.lvl()*254/100));for(const[id,x]of Object.entries(this.saved||{}))if(x.on&&x.bri>b)await this.req('/lights/'+id+'/state','PUT',{bri:b,transitiontime:30});
   LOG.add('info','Hue: ışıklar kısıldı',{neden:why,seviye:this.lvl()})}catch(e){LOG.add('warn','Hue bağlantı hatası: '+e.message,{})}},
 async pause(p){if(!this.on||!this.ok())return;const z=HUEO.pz[ST.huePz||0];if(z<0)return;try{const b=Math.round((p?z:this.lvl())*254/100);for(const[id,x]of Object.entries(this.saved||{}))if(x.on&&(CINE.xy||x.bri>Math.round(this.lvl()*254/100))){const st={bri:Math.max(1,Math.min(b,x.bri)),transitiontime:p?15:20};if(CINE.xy){if(x.colormode==='ct'&&x.ct)st.ct=x.ct;else if(x.colormode==='xy'&&x.xy)st.xy=x.xy}await this.req('/lights/'+id+'/state','PUT',st)}}catch(e){}},
 async restore(){if(!this.on||!this.ok())return;const S=this.saved||{};this.on=false;this.saved=null;let bad=0;for(const[id,x]of Object.entries(S)){if(!x.on)continue;const st={on:true,bri:x.bri,transitiontime:25};if(x.colormode==='ct'&&x.ct)st.ct=x.ct;else if(x.colormode==='xy'&&x.xy)st.xy=x.xy;else if(x.colormode==='hs'&&x.hue!=null){st.hue=x.hue;st.sat=x.sat}if(!await hueSet(id,st))bad++}
 if(bad)LOG.add('warn','Hue geri alma hatası: '+bad+' lamba 3 denemede de geri getirilemedi',{});else LOG.add('info','Hue: ışıklar eski hâline döndü',{})}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)HUE.restore()});
/* renk: onaltılık RGB -> Hue xy */
function hexXY(hex){const h=String(hex||'').replace('#','');if(h.length<6)return null;const c=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v>0.04045?Math.pow((v+0.055)/1.055,2.4):v/12.92);
 const X=c[0]*0.664511+c[1]*0.154324+c[2]*0.162028,Y=c[0]*0.283881+c[1]*0.668433+c[2]*0.047685,Z=c[0]*0.000088+c[1]*0.07231+c[2]*0.986039,S=X+Y+Z;return S?[+(X/S).toFixed(4),+(Y/S).toFixed(4)]:null}
async function hueStates(){const g=await HUE.req('/groups/'+ST.hue.g);const ids=(g&&g.lights)||[];const st={};for(const id of ids){const l=await HUE.req('/lights/'+id);if(l&&l.state)st[id]=l.state}return st}
async function hueSet(id,st,tries){for(let n=0;n<(tries||3);n++){try{await HUE.req('/lights/'+id+'/state','PUT',st);return true}catch(e){await new Promise(r=>setTimeout(r,1500))}}return false}
async function hueVerify(S){try{await new Promise(r=>setTimeout(r,3500));const N=await hueStates();for(const[id,x]of Object.entries(S||{})){const c=N[id];if(!c)continue;let bad=!!c.on!==!!x.on;if(!bad&&x.on){if(Math.abs((c.bri||0)-(x.bri||0))>25)bad=true;else if(x.colormode==='ct'&&x.ct&&(c.colormode!=='ct'||Math.abs((c.ct||0)-x.ct)>25))bad=true;else if(x.colormode==='xy'&&x.xy&&c.xy&&(Math.abs(c.xy[0]-x.xy[0])>0.03||Math.abs(c.xy[1]-x.xy[1])>0.03))bad=true}if(bad){LOG.add('warn','Hue: lamba eski hâline dönmedi, tekrar deneniyor',{lamba:id});const st={on:!!x.on,transitiontime:5};if(x.on){st.bri=x.bri;if(x.colormode==='ct'&&x.ct)st.ct=x.ct;else if(x.colormode==='xy'&&x.xy)st.xy=x.xy;else if(x.colormode==='hs'&&x.hue!=null){st.hue=x.hue;st.sat=x.sat}}await hueSet(id,st,4)}}}catch(e){}}
async function hueRestoreStates(S){for(const[id,x]of Object.entries(S||{})){const st={on:!!x.on,transitiontime:15};if(x.on){st.bri=x.bri;if(x.colormode==='ct'&&x.ct)st.ct=x.ct;else if(x.colormode==='xy'&&x.xy)st.xy=x.xy;else if(x.colormode==='hs'&&x.hue!=null){st.hue=x.hue;st.sat=x.sat}}const ok=await hueSet(id,st);if(!ok)LOG.add('warn','Hue: lamba eski hâline getirilemedi',{lamba:id})}}
/* ===== SİNEMA IŞIĞI: ayrıntı sayfasında afişin baskın rengi; film başlayınca aynı renkte kısılır ===== */
const CINE={xy:null,key:null,
 on(){return HUE.ok()&&ST.hueCine!==1&&ST.hueOn!==1&&HUE.when()},
 /* görseli küçültüp piksel piksel okur; doygun ve parlak renkleri kovalara ayırır, en baskın kovanın ortalamasını alır */
 color(src){return new Promise(res=>{if(!src)return res(null);const im=new Image();im.crossOrigin='anonymous';const to=setTimeout(()=>res(null),6000);
  im.onload=()=>{clearTimeout(to);try{const c=document.createElement('canvas');c.width=48;c.height=27;const g=c.getContext('2d');g.drawImage(im,0,0,48,27);const d=g.getImageData(0,0,48,27).data;
   const B={};let best=null;for(let i=0;i<d.length;i+=4){const r=d[i],gg=d[i+1],b=d[i+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),sat=mx?(mx-mn)/mx:0;if(mx<50||sat<0.3)continue;
    const k=(r>>5)*64+(gg>>5)*8+(b>>5),o=B[k]||(B[k]={w:0,r:0,g:0,b:0,n:0});o.w+=sat*mx/255;o.r+=r;o.g+=gg;o.b+=b;o.n++;if(!best||o.w>best.w)best=o}
   if(!best||best.n<12)return res(null);const r=best.r/best.n,gg=best.g/best.n,b=best.b/best.n,mx=Math.max(r,gg,b)||1;
   res(hexXY([r,gg,b].map(v=>Math.round(v/mx*255).toString(16).padStart(2,'0')).join('')))}catch(e){res(null)}};im.onerror=()=>{clearTimeout(to);res(null)};im.src=src})},
 async detail(it){if(!this.on()||!it)return;const key=it.k+':'+it.id;if(this.key===key&&this.xy)return this.apply(60);this.key=key;const xy=await this.color(isz(it.bd||it.icon,'w300'));if(this.key!==key||cv!=='detail')return;
  if(!xy){this.xy=null;LOG.add('info','Sinema ışığı: afiş rengi okunamadı',{kaynak:String(it.bd||it.icon||'').split('/').slice(0,3).join('/')});return}this.xy=xy;this.apply(60)},
 async apply(pct){if(!this.xy||!HUE.ok())return;try{if(!HUE.saved){const st=await hueStates();if(!Object.values(st).some(x=>x.on))return;HUE.saved=st;HUE.on=true}
  for(const[id,x]of Object.entries(HUE.saved))if(x.on)await HUE.req('/lights/'+id+'/state','PUT',{xy:this.xy,bri:Math.max(1,Math.min(x.bri,Math.round(pct*254/100))),transitiontime:20})}catch(e){}}};
/* ===== CANLI MAÇ YARDIMCISI: spor kanalında yayındaki maçın istatistikleri ve kadroları ===== */
const SPORTRX=/spor|sport|bein|exxen|tivibu|dazn|eurosport|s\s*sport|tabii|a\s*spor|trt\s*spor|smart\s*spor|sky\s*sport|tv8,5|tv\s*8,5/i;
/* maç aranan ligler ve kupalar (ESPN kısaltmaları); olmayan ya da boş olanlar sessizce atlanır */
/* milli takımlar: Türkçe ülke adı -> ESPN'deki İngilizce ad (rehberde "Fransa - Türkiye" yazar, ESPN'de "France" ve "Türkiye/Turkey") */
const CTRY=[['TURKIYE','TURKIYE TURKEY'],['TURKIYE MILLI TAKIMI','TURKEY'],['FRANSA','FRANCE'],['ALMANYA','GERMANY'],['ISPANYA','SPAIN'],['ITALYA','ITALY'],['INGILTERE','ENGLAND'],['HOLLANDA','NETHERLANDS'],['BELCIKA','BELGIUM'],['PORTEKIZ','PORTUGAL'],['HIRVATISTAN','CROATIA'],['SIRBISTAN','SERBIA'],['ISVICRE','SWITZERLAND'],['AVUSTURYA','AUSTRIA'],['POLONYA','POLAND'],['CEKYA','CZECHIA CZECH'],['CEK CUMHURIYETI','CZECHIA CZECH'],['DANIMARKA','DENMARK'],['ISVEC','SWEDEN'],['NORVEC','NORWAY'],['GALLER','WALES'],['ISKOCYA','SCOTLAND'],['KUZEY IRLANDA','NORTHERN IRELAND'],['IRLANDA','IRELAND'],['YUNANISTAN','GREECE'],['ROMANYA','ROMANIA'],['MACARISTAN','HUNGARY'],['UKRAYNA','UKRAINE'],['GURCISTAN','GEORGIA'],['AZERBAYCAN','AZERBAIJAN'],['ARNAVUTLUK','ALBANIA'],['BOSNA HERSEK','BOSNIA'],['KARADAG','MONTENEGRO'],['SLOVENYA','SLOVENIA'],['SLOVAKYA','SLOVAKIA'],['BULGARISTAN','BULGARIA'],['BELARUS','BELARUS'],['IZLANDA','ICELAND'],['FINLANDIYA','FINLAND'],['LITVANYA','LITHUANIA'],['LETONYA','LATVIA'],['ESTONYA','ESTONIA'],['KAZAKISTAN','KAZAKHSTAN'],['KOSOVA','KOSOVO'],['KUZEY MAKEDONYA','MACEDONIA'],['LUKSEMBURG','LUXEMBOURG'],['MALTA','MALTA'],['KIBRIS','CYPRUS'],['MOLDOVA','MOLDOVA'],['ERMENISTAN','ARMENIA'],['FAROE','FAROE'],['CEBELITARIK','GIBRALTAR'],['ANDORRA','ANDORRA'],['SAN MARINO','MARINO'],['LIHTENSTAYN','LIECHTENSTEIN'],['ISRAIL','ISRAEL'],['BREZILYA','BRAZIL'],['ARJANTIN','ARGENTINA'],['ABD','UNITED STATES USA'],['AMERIKA','UNITED STATES USA'],['MEKSIKA','MEXICO'],['KANADA','CANADA'],['JAPONYA','JAPAN'],['GUNEY KORE','KOREA'],['FAS','MOROCCO'],['MISIR','EGYPT'],['SUUDI ARABISTAN','SAUDI ARABIA'],['KATAR','QATAR'],['KOLOMBIYA','COLOMBIA'],['SILI','CHILE'],['AVUSTRALYA','AUSTRALIA'],['NIJERYA','NIGERIA'],['CEZAYIR','ALGERIA'],['TUNUS','TUNISIA'],['IRAN','IRAN']];
const MLGS=['tur.1','tur.2','tur.cup','eng.1','eng.2','eng.3','eng.fa','eng.league_cup','esp.1','esp.2','esp.copa_del_rey','ger.1','ger.2','ger.dfb_pokal','ita.1','ita.2','ita.coppa_italia','fra.1','fra.2','fra.coupe_de_france','ned.1','por.1','bel.1','sco.1','aut.1','sui.1','gre.1','den.1','sau.1','usa.1','mex.1','bra.1','arg.1','uefa.champions','uefa.europa','uefa.europa.conf','uefa.nations','uefa.euro','uefa.euroq','fifa.world','fifa.worldq.uefa','fifa.friendly','club.friendly'];
const STN={possessionPct:'Topla oynama',totalShots:'Şut',shotsOnTarget:'İsabetli şut',wonCorners:'Korner',foulsCommitted:'Faul',yellowCards:'Sarı kart',redCards:'Kırmızı kart',offsides:'Ofsayt',saves:'Kurtarış',accuratePasses:'İsabetli pas',totalPasses:'Pas',totalTackles:'Top kapma',effectiveClearance:'Uzaklaştırma'};
const tnorm=n=>fold(U(String(n||''))).replace(/\b(FK|SK|FC|AS|SC|JK|AFC|CF|CD|AC|SV|VFB|VFL|TSG|BK|IF|SL|KULUBU|SPOR KULUBU)\b/g,' ').replace(/[^A-Z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
/* kulüp adlarındaki 3 harfli kısaltmalar (AEK, PSV, AIK) de eşleşmeye girer; Türkçe şehir adları İngilizcesine eklenir (AEK Atina = AEK Athens) */
const CITY=[['ATINA','ATHENS'],['SELANIK','THESSALONIKI'],['MUNIH','MUNICH MUNCHEN'],['LIZBON','LISBON LISBOA'],['PRAG','PRAGUE PRAHA'],['KOPENHAG','COPENHAGEN KOBENHAVN'],['BRUKSEL','BRUSSELS'],['VARSOVA','WARSAW WARSZAWA'],['BELGRAD','BELGRADE BEOGRAD'],['VIYANA','VIENNA WIEN'],['MILANO','MILAN'],['ROMA','ROME'],['NAPOLI','NAPLES'],['TORINO','TURIN'],['KIEV','KYIV DYNAMO'],['BUKRES','BUCHAREST'],['SOFYA','SOFIA'],['BUDAPESTE','BUDAPEST'],['ZURIH','ZURICH'],['CENEVRE','GENEVA'],['MOSKOVA','MOSCOW'],['LONDRA','LONDON'],['MARSILYA','MARSEILLE']];
const acr=n=>(String(n||'').match(/(^|[^\p{L}])[A-ZÇĞİÖŞÜ]{3}(?![\p{L}])/gu)||[]).map(x=>fold(x.replace(/^[^\p{L}]+/u,'')));
const cityX=T=>{for(const[k,v]of CITY)if(T.includes(' '+k+' '))T+=v+' ';return T};
const LC={man:{},open:false,ev:null,lg:null,t:null,
 async today(){const out=[];await Promise.all(MLGS.map(async lg=>{try{const j=await SP.get(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/scoreboard`,4*6e4);(j.events||[]).forEach(e=>out.push({e,lg}))}catch(x){}}));return out},
 async live(){const L=await this.today(),now=Date.now();return L.filter(({e})=>{const st=(((e.competitions||[])[0]||{}).status||{}).type||{},t=Date.parse(e.date);return st.state==='in'||(st.state==='pre'&&t-now<30*6e4&&t-now>-5*6e4)}).slice(0,14)},
 pickShow(){const q=$('#lhq');delete q.dataset.rmq;q.dataset.pick='1';$('#lhqt').textContent='Hangi maçı izliyorsun?';$('#lhqp').textContent='Kanalın rehberinde maç bilgisi yok. Listeden seç; istatistikler ve Hue gol kutlaması o maça göre çalışır.';
  $('#lhqb').innerHTML=this.list.map(({e,lg},i)=>{const c=(e.competitions||[])[0]||{},cs=c.competitors||[],h=cs.find(x=>x.homeAway==='home')||cs[0]||{},a=cs.find(x=>x!==h)||{},st=(c.status||{}).type||{};const nm=x=>esc(trn((x.team||{}).shortDisplayName||(x.team||{}).displayName||''));
   return`<div class="btn" data-f data-act="lpick" data-i="${i}">${nm(h)} ${st.state==='in'?esc(h.score||'0')+' – '+esc(a.score||'0'):'–'} ${nm(a)}<small style="display:block;font-weight:600;opacity:.7">${esc(SLUGN[lg]||LGTR0[(e.league||{}).name]||(e.league||{}).name||lg)} · ${esc(st.shortDetail||'')}</small></div>`}).join('')+'<div class="btn" data-f data-act="lhn">Vazgeç</div>';
  q.classList.add('on','pick');focus($('#lhqb [data-f]'))},
 async find(title){let T=tnorm(title);if(!T)return null;T=' '+T+' ';for(const[k,v]of CTRY)if(T.includes(' '+k+' '))T+=v+' ';T=cityX(T);const L=await this.today();
  for(const{e,lg}of L){const cs=((e.competitions||[])[0]||{}).competitors||[];if(cs.length<2)continue;
   const hit=cs.every(c=>{const t=c.team||{};const names=[t.shortDisplayName,t.displayName,t.name,t.location,trn(t.displayName),trn(t.shortDisplayName)].filter(Boolean).map(tnorm);const raw=[t.shortDisplayName,t.displayName,t.name,t.location].filter(Boolean);return names.some(n=>n.split(' ').filter(w=>w.length>=4).some(w=>T.includes(w)))||raw.some(n=>acr(n).some(w=>T.includes(' '+w+' ')))});
   if(hit)return{id:e.id,lg,e}}return null},
 async check(){const b=$('#lstat');if(!b)return;b.style.display='none';this.ev=null;if(!PRO())return;const it=LV;if(!it||it.radio)return;const cat=(await API.cats('live').catch(()=>[])).find(c=>c.id===it.cat);
  const sport=SPORTRX.test(clean(it.name))||SPORTRX.test((cat&&cat.name)||'');const now=Date.now()-lag*1000;
  if(!sport&&!LEPG.some(e=>e.title&&/\S\s*[-–—]\s*\S|\bvs\.?\b|\bv\b/i.test(e.title)&&Math.abs(e.s-now)<4.5*3600e3))return;
  const near=LEPG.filter(e=>e.title&&((e.s<=now&&e.e>now)||(e.s>now&&e.s-now<25*6e4)||(e.e<=now&&now-e.e<15*6e4)));
  let m=null;for(const e of near){m=await this.find(e.title+' '+(e.desc||''));if(m)break}if(LV!==it)return;
  if(!m){for(const e of LEPG.filter(x=>x.title&&Math.abs(x.s-now)<4.5*3600e3)){const f=await this.find(e.title+' '+(e.desc||''));if(!f)continue;const h=(e.s-Date.parse(f.e.date))/3600e3,r=Math.round(h);
    if(r&&Math.abs(h-r)<0.4&&Math.abs(Date.parse(f.e.date)-now)<3*3600e3){m=f;if(!this.offAsk){this.offAsk=1;const v=-r,i=[0,-1,-2,-3,1,2,3].indexOf(Math.max(-3,Math.min(3,(ST.epgOff||0)+v)));
     toast('Rehber saatleri '+Math.abs(r)+' saat '+(r>0?'ileri':'geri')+' görünüyor','Bu kanalın rehberi maçı '+hhmm(e.s)+' diye gösteriyor, maç '+hhmm(Date.parse(f.e.date))+' başlıyor. Rehber saatleri düzeltilsin mi?',`<div class="bt"><div class="btn sm pri" data-f data-act="epgfix" data-i="${i}">Düzelt</div><div class="btn sm" data-f data-act="toastx">Hayır</div></div>`,20000);LOG.add('info','Rehber saat kayması fark edildi',{saat:r})}break}}}if(LV!==it)return;
  if(!m&&!sport)return;
  if(!m){const ph=t=>{const x=String(t||'').trim();return!x||x.length<3||/^(no\s*data|no\s*(epg|info(rmation)?|program(me)?)|n\/?a|tba|tbd|live|canl[ıi]|canl[ıi]\s*yay[ıi]n|yay[ıi]n|epg\s*yok|bilgi\s*yok|program\s*bilgisi\s*yok|kein(e)?\s*(daten|programm(info)?)|sin\s*informaci[oó]n|-+|\.+)$/i.test(x)||/program bilgisi|no data|no information/i.test(x)||U(clean(x))===U(clean(it.name))};
  const curP=LEPG.find(e=>e.s<=now&&e.e>now&&!ph(e.title));if(curP)return;const L=await this.live();if(LV!==it||!L.length)return;this.epgHit=false;this.ev=null;b.style.display='';if(this.lk!=='s'+it.id){this.lk='s'+it.id;LOG.add('info','Spor kanalı: maç seçtirilecek',{kanal:clean(it.name),canli:L.length})}
   /* rehber yoksa maçı tahmin etme (takip ettiğin takım bile olsa): bu kanal için elle seçilmiş maç varsa onu kullan, yoksa İstatistikler seçtirir; takımının maçı listede en üstte */
   {const my=new Set(teamsOf().map(T=>String(T.id))),mine=x=>(((x.e.competitions||[])[0]||{}).competitors||[]).some(c=>my.has(String((c.team||{}).id)));
    this.list=L.filter(mine).concat(L.filter(x=>!mine(x)));
    const mp=this.man[it.id],f=mp&&this.list.find(x=>String(x.e.id)===String(mp));
    if(f){this.ev={id:f.e.id,lg:f.lg,e:f.e};if(this.lk!=='r'+it.id+f.e.id){this.lk='r'+it.id+f.e.id;LOG.add('info','Kanal için seçilen maç hatırlandı',{lig:f.lg})}PREM.offer(this.ev);if(!PREM.can(this.ev)){clearTimeout(this.pt);const ch=LV;this.pt=setTimeout(()=>{if(LV===ch&&scr==='live'&&!PREM.on&&!LC.open)LC.check()},60000)}}}
   return}this.epgHit=true;this.ev=m;b.style.display='';if(this.lk!=='m'+it.id+(m.id||m.h||'')){this.lk='m'+it.id+(m.id||m.h||'');LOG.add('info','Canlı maç bulundu',{kanal:clean(it.name),lig:m.lg})}this.ask(m);PREM.offer(m);if(!PREM.can(m)){clearTimeout(this.pt);const ch=LV;this.pt=setTimeout(()=>{if(LV===ch&&scr==='live'&&!PREM.on&&!LC.open)LC.check()},60000)}},
 ask(m){if(!GOAL.on()||GOAL.pick[m.id]||!m.e)return;const cs=((m.e.competitions||[])[0]||{}).competitors||[];if(cs.length<2)return;const st=(((m.e.competitions||[])[0]||{}).status||{}).type||{};if(st.state==='post')return;
  const mine=teamsOf().find(T=>cs.some(c=>c.team&&String(c.team.id)===String(T.id)));const tn=c=>trn((c.team||{}).shortDisplayName||(c.team||{}).displayName||'');
  const q=$('#lhq');delete q.dataset.rmq;q.dataset.ev=m.id;q.dataset.lg=m.lg;
  if(mine){$('#lhqt').textContent='Bu maçta Hue gol kutlaması açılsın mı?';$('#lhqp').textContent=trn(mine.name)+' gol atınca salon takım renklerine bürünür.';$('#lhqb').innerHTML='<div class="btn pri" data-f data-act="lhy">Evet</div><div class="btn" data-f data-act="lhn">Hayır</div>'}
  else{$('#lhqt').textContent='Bu maçta Hue gol kutlaması var';$('#lhqp').textContent='Hangi takımı tutuyorsun? O takım gol atınca salon takım renklerine bürünür.';
   $('#lhqb').innerHTML=cs.map(c=>`<div class="btn" data-f data-act="lht" data-id="${esc((c.team||{}).id)}" data-n="${esc((c.team||{}).displayName||'')}" data-c1="${esc((c.team||{}).color||'')}" data-c2="${esc((c.team||{}).alternateColor||'')}">${esc(tn(c))}</div>`).join('')+'<div class="btn" data-f data-act="lhn">İstemiyorum</div>'}
  q.classList.add('on');focus($('#lhqb [data-f]'))},
 async show(){if(!this.ev)return;this.open=true;const el=$('#lcomp');el.classList.add('on');$$('#live .lf').forEach(x=>x.classList.add('fade'));/* yayın sol üst köşeye yaslanır (0,0): TV pencereyi köşeden uzaklaştıkça kaydırdığı için köşede kayma olmaz; sağ panel ve alt şerit yayının üstüne gölgeyle biner */{const k=1920/(innerWidth||1920);AV.rect({x:Math.round(STX*k),y:Math.round(STY*k),w:Math.round(960*STS*k),h:Math.round(540*STS*k)})}this.tab='st';this.team=0;this.all=true;this.j=null;['#lctop','#lcst','#lcl','#lctl'].forEach(q=>{const n=$(q);if(n)n.innerHTML=''});{const q=$('#lhq');if(q)q.classList.remove('on')}$$('#lcomp [data-act=lctab]').forEach(t=>t.classList.toggle('on',t.dataset.t==='st'));{const tb=$('#lcomp .lctabs');let c=$('#lcchg');if(tb&&!c){c=document.createElement('div');c.className='btn';c.id='lcchg';c.dataset.f='';c.dataset.act='lcchg';c.textContent='Maçı değiştir';tb.appendChild(c)}if(c)c.style.display=!this.epgHit&&this.list&&this.list.length>1?'':'none'}focus($('#lcomp [data-act=lctab]'));await this.load();if(!cur||!cur.closest('#lcomp'))focus($('#lcomp [data-act=lctab]'));clearInterval(this.t);this.t=setInterval(()=>this.load(),30000)},
 hide(){if(!this.open)return false;this.open=false;clearInterval(this.t);$('#lcomp').classList.remove('on');AV.rect(null);showBand&&showBand();focus($('#lstat'));return true},
 async load(){const{id,lg}=this.ev;let j=null;try{const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);const r=await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/summary?event=${id}`,{signal:c.signal});clearTimeout(to);j=await r.json()}catch(e){}
  if(!this.open)return;if(!j){if(!this.j)$('#lcst').innerHTML='<p class="empty">Maç verisi alınamadı.</p>';return}this.j=j;this.draw()},
 tab:'st',team:0,all:false,j:null,
 /* takım rengi: önce seçilmiş kulüp renkleri, yoksa ESPN; koyu renkler koyu zeminde görünmediği için açılır */
 col(c,alt){const t=c.team||{},cc=clubColors&&clubColors(t.displayName||'');let h=String((cc&&cc[0])||t.color||'').replace('#','');const a=String((cc&&cc[1])||t.alternateColor||'').replace('#','');
  const lum=x=>{if(!/^[0-9a-f]{6}$/i.test(x))return-1;const v=[0,2,4].map(i=>parseInt(x.substr(i,2),16));return .299*v[0]+.587*v[1]+.114*v[2]};if(lum(h)<0)h='ffffff';if(lum(h)<95){const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16)),f=lum(h)<40?.55:.35;h=v.map(x=>Math.round(x+(255-x)*f).toString(16).padStart(2,'0')).join('')}if(alt&&h.toLowerCase()===alt.toLowerCase())h=lum(a)>=95&&a.toLowerCase()!==alt.toLowerCase()?a:'8a93a6';return'#'+h},
 evs(j){const K=(j.keyEvents||[]).map(k=>{const ty=String(((k.type||{}).text)||(k.type||{}).type||'').toLowerCase(),cl=k.clock||{},mn=parseInt(String(cl.displayValue||'').replace(/[^0-9+]/g,''))||Math.round((cl.value||0)/60),
   pa=(k.participants||[]).map(x=>(x.athlete||{}).shortName||(x.athlete||{}).displayName||'').filter(Boolean);
   const kind=k.scoringPlay||/goal/.test(ty)?(/own/.test(ty)?'og':'goal'):/red card/.test(ty)?'red':/yellow/.test(ty)?'yel':/substitution/.test(ty)?'sub':null;
   return kind?{kind,m:mn,lab:String(cl.displayValue||mn+"'"),team:String((k.team||{}).id||''),who:pa[0]||'',who2:pa[1]||''}:null}).filter(Boolean);return K},
 /* olay etiketleri ölçülerek yerleşir: üstte ve altta ikişer sıra; çakışan alt sıraya iner, yine sığmazsa yalnız ikon ve dakika kalır */
 lanes(){const ax=$('#lctl .lax');if(!ax)return;const W=ax.getBoundingClientRect().width||1;['h','a'].forEach(sd=>{const end=[-1e9,-1e9];
  [...ax.querySelectorAll('.lte.'+sd)].forEach(el=>{el.classList.remove('l2','sm');const x=parseFloat(el.style.left)/100*W;let w=el.getBoundingClientRect().width,k=x-w/2>end[0]+6?0:x-w/2>end[1]+6?1:-1;
   if(k<0){el.classList.add('sm');w=el.getBoundingClientRect().width;k=x-w/2>end[0]+3?0:1}if(k===1)el.classList.add('l2');end[k]=Math.max(end[k],x+w/2)})})},
 draw(){const j=this.j;if(!j)return;const hc=((j.header||{}).competitions||[])[0]||{},cs=hc.competitors||[],home=cs.find(c=>c.homeAway==='home')||cs[0]||{},away=cs.find(c=>c!==home)||{},st=((hc.status||{}).type||{});
  const nm=c=>esc(trn((c.team||{}).shortDisplayName||(c.team||{}).displayName||''));const lo=c=>{const t=c.team||{};const l=(t.logos&&t.logos[0]&&t.logos[0].href)||t.logo;return l?`<img src="${esc(l)}" alt="">`:`<i>${esc(String((t.abbreviation||'')).slice(0,3))}</i>`};
  const cH=this.col(home),cA=this.col(away,cH.replace('#','')),E=this.evs(j),hid=String((home.team||{}).id),aid=String((away.team||{}).id);
  const live=st.state==='in',clk=String((hc.status||{}).displayClock||'').replace(/\s/g,'');const curM=live?(parseInt(clk)||0):st.state==='post'?90:0;
  const sc=(tid)=>E.filter(e=>(e.kind==='goal'&&e.team===tid)||(e.kind==='og'&&e.team!==tid&&e.team)).map(e=>`${esc(e.who)} ${esc(e.lab)}${e.kind==='og'?' (k.k.)':''}`).join(', ');
  /* üst bant */
  $('#lctop').innerHTML=`<div class="lct1"><div><b>${nm(home)}</b><small>${sc(hid)?'⚽ '+sc(hid):'&nbsp;'}</small></div><span class="lg">${lo(home)}</span></div>
   <div class="lcteams"><span class="lg">${lo(home)}</span><em>${esc((home.team||{}).abbreviation||nm(home))}</em><div class="lct2"><b>${esc(home.score||'0')} – ${esc(away.score||'0')}</b><small class="${live?'lv':''}">${live?'<i></i>':''}${esc(live?(clk||st.shortDetail||''):(st.shortDetail||st.detail||''))}</small></div><em>${esc((away.team||{}).abbreviation||nm(away))}</em><span class="lg">${lo(away)}</span></div><div class="lcsc"><span>${sc(hid)?'⚽ '+sc(hid):''}</span><span>${sc(aid)?'⚽ '+sc(aid):''}</span></div>
   <div class="lct3"><span class="lg">${lo(away)}</span><div><b>${nm(away)}</b><small>${sc(aid)?'⚽ '+sc(aid):'&nbsp;'}</small></div></div><div class="lclg">${esc(SLUGN[this.ev.lg]||'')}</div>`;
  /* sekmeler */
  $$('#lcpan [data-act=lctab]').forEach(t=>t.classList.toggle('on',t.dataset.t===this.tab));$('#lcst').style.display=this.tab==='st'?'':'none';$('#lcl').style.display=this.tab==='ln'?'':'none';
  /* istatistikler: iki renkli çubuk */
  const bt=((j.boxscore||{}).teams)||[],sH=(bt.find(t=>String((t.team||{}).id)===hid)||bt[0]||{}).statistics||[],sA=(bt.find(t=>String((t.team||{}).id)===aid)||bt[1]||{}).statistics||[];
  const keys=Object.keys(STN);
  const rows=keys.map(k=>{const a=sH.find(x=>x.name===k),b=sA.find(x=>x.name===k);if(!a&&!b)return'';const av=parseFloat(a&&a.displayValue)||0,bv=parseFloat(b&&b.displayValue)||0,tot=av+bv,pc=k==='possessionPct'?'%':'';
   return`<div class="lsr"><div class="lsv"><b class="${av>bv?'lsld':''}">${esc(a?a.displayValue:'0')}${pc}</b><span>${STN[k]}</span><b class="${bv>av?'lsld':''}">${esc(b?b.displayValue:'0')}${pc}</b></div><div class="lsb">${tot?`<em style="width:${(av/tot*100).toFixed(1)}%;background:${cH}"></em><em style="width:${(bv/tot*100).toFixed(1)}%;background:${cA}"></em>`:''}</div></div>`}).join('');
  $('#lcst').innerHTML=rows||'<p class="empty">İstatistik henüz yok.</p>';
  /* kadro: saha üzerinde diliş */
  const ro=j.rosters||[],rT=[ro.find(r=>String((r.team||{}).id)===hid)||ro[0],ro.find(r=>String((r.team||{}).id)===aid)||ro[1]],tm=[home,away][this.team],R=rT[this.team],col=[cH,cA][this.team];
  const depth=a=>{a=String(a||'').toUpperCase();return a==='G'||a==='GK'?0:/^(LB|RB|CB|CD|D|LWB|RWB|SW)/.test(a)?1:/^DM/.test(a)?2:/^(CM|LM|RM|M)/.test(a)?3:/^(AM|LW|RW|W)/.test(a)?4:/^(F|CF|ST|S)/.test(a)?5:3};
  const side=a=>{a=String(a||'').toUpperCase();return/^(LB|LWB|LW|LM|L)$/.test(a)?0:/-L$/.test(a)?1:/^(RB|RWB|RW|RM|R)$/.test(a)?4:/-R$/.test(a)?3:2};
  let pitch='';if(R&&R.roster){const S=R.roster.filter(p=>p.starter).map(p=>({p,ab:(p.position||{}).abbreviation||''})).sort((x,y)=>depth(x.ab)-depth(y.ab));
   const F=String(R.formation||'').split('-').map(Number).filter(n=>n>0);const lines=[S.splice(0,1)];if(F.length&&F.reduce((a,b)=>a+b,0)===S.length)F.forEach(n=>lines.push(S.splice(0,n)));else{const by={};S.forEach(x=>{const d=depth(x.ab);(by[d]=by[d]||[]).push(x)});Object.keys(by).sort().forEach(d=>lines.push(by[d]))}
   const txt=(()=>{const v=col.replace('#','');const c=[0,2,4].map(i=>parseInt(v.substr(i,2),16));return .299*c[0]+.587*c[1]+.114*c[2]>150?'#111':'#fff'})(),n=lines.length;
   lines.forEach((L,li)=>{L.sort((x,y)=>side(x.ab)-side(y.ab));const y=n>1?91-li*(82/(n-1)):50;L.forEach((x,k)=>{const xp=(k+1)/(L.length+1)*100,a=x.p.athlete||{};const nmS=String(a.shortName||a.displayName||'').replace(/^\p{Lu}\.\s*/u,'');
    pitch+=`<div class="lpp" style="left:${xp.toFixed(1)}%;top:${y.toFixed(1)}%"><span style="background:${col};color:${txt}">${esc(x.p.jersey||'')}</span><b>${esc(nmS)}</b></div>`})})}
  const subs=R&&R.roster?R.roster.filter(p=>!p.starter).slice(0,9).map(p=>`${esc(p.jersey||'')} ${esc((p.athlete||{}).shortName||(p.athlete||{}).displayName||'')}`).join(' · '):'';
  const keep=cur&&cur.closest&&cur.closest('#lcomp')?{a:cur.dataset.act,t:cur.dataset.t,i:cur.dataset.i}:null;
  $('#lcl').innerHTML=ro.length?`<div class="lnh">${[home,away].map((c,k)=>`<div class="btn${k===this.team?' on':''}" data-f data-act="lcteam" data-i="${k}">${nm(c)}</div>`).join('')}<small>${R&&R.formation?esc(R.formation):''}</small></div><div class="lnp"><div class="lnc"></div><div class="lnb"></div>${pitch}</div>${subs?`<div class="lns"><b>Yedekler:</b> ${subs}</div>`:''}`:'<p class="empty">Kadrolar maç başlamadan kısa süre önce açıklanır.</p>';
  /* maç akışı şeridi */
  const mx=Math.max(90,curM,...E.map(e=>e.m)),pos=m=>Math.min(100,m/mx*100);const ic={goal:'⚽',og:'⚽',yel:'<i class="cy"></i>',red:'<i class="cr"></i>',sub:'⇄'};
  const sur=n=>{const w=String(n||'').trim().split(/\s+/);return w.length>1&&/^\p{Lu}\.?$/u.test(w[0])?w.slice(1).join(' '):w.length>2?w[w.length-1]:w.join(' ')};
  const evh=E.sort((x,y)=>x.m-y.m).map(e=>{const isH=e.team===hid;return`<div class="lte ${isH?'h':'a'} ${e.kind}" style="left:${pos(e.m).toFixed(1)}%"><span style="${e.kind==='goal'||e.kind==='og'?'background:'+(isH?cH:cA)+';color:'+(isH?'#111':'#fff'):''}">${ic[e.kind]}</span><b><u>${esc(e.lab)}</u> ${esc(sur(e.who))}</b><s>${esc(e.lab)}</s></div>`}).join('');
  $('#lctl').innerHTML=`<div class="ltt"><b>Maç akışı</b><small>${E.length?'':'Goller, kartlar ve oyuncu değişiklikleri burada görünecek'}</small><span><em><i style="background:${cH}"></i>${nm(home)} üstte</em><em><i style="background:${cA}"></i>${nm(away)} altta</em></span></div>
   <div class="lax"><div class="lad" style="width:${pos(curM).toFixed(1)}%"></div>${live?`<div class="lnw" style="left:${pos(curM).toFixed(1)}%"><em>${esc(clk||curM+"'")}</em></div>`:''}<div class="lmk" style="left:${pos(45).toFixed(1)}%"><em>İY</em></div><div class="lmk z" style="left:0"><em>0'</em></div>${live&&pos(curM)>90?'':`<div class="lmk z" style="left:100%"><em>${mx}'</em></div>`}${evh}</div>`;
  this.lanes();
  if(keep){const n=$(`#lcomp [data-act="${keep.a}"]${keep.t?`[data-t="${keep.t}"]`:''}${keep.i?`[data-i="${keep.i}"]`:''}`)||$('#lcomp [data-act=lctab].on');if(n)focus(n)}}};
/* ===== STADYUMA GİRİŞ: maç kanalı açıkken başlama düdüğüne 15 dk ve daha az kala ===== */
const PREM={on:false,ev:null,t:null,p:null,saved:null,no:{},asked:{},pend:null,
 btn(){const b=$('#lprem');if(!b)return;const show=!this.on&&LC.ev&&this.can(LC.ev);b.style.display=show?'':'none'},
 offer(m){this.btn();if(!this.can(m)||this.asked[m.id])return;const q=$('#lhq');if(q.classList.contains('on')){this.pend=m;return}this.ask(m)},
 next(){const m=this.pend;this.pend=null;if(m&&LC.ev&&LC.ev.id===m.id)setTimeout(()=>this.offer(m),300)},
 ask(m){this.asked[m.id]=1;const q=$('#lhq');delete q.dataset.pick;delete q.dataset.rmq;q.classList.remove('pick');q.dataset.pmq='1';$('#lhqt').textContent='Stadyuma giriş başlatılsın mı?';
  $('#lhqp').textContent='Maça '+Math.max(1,Math.round((Date.parse(m.e.date)-Date.now())/6e4))+' dakika var. Yayın küçülür, iki yanda takımlar ve ilk 11\'ler, ortada geri sayım'+(HUE.ok()?'; ışıklar takım renklerine bürünür':'')+'. Bantdaki "Stadyuma giriş" düğmesiyle maç başlayana kadar istediğin zaman açıp kapatabilirsin.';
  $('#lhqb').innerHTML='<div class="btn pri" data-f data-act="pmy">Evet</div><div class="btn" data-f data-act="pmn">Hayır</div>';q.classList.add('on');focus($('#lhqb [data-f]'))},
 can(m){if(!m||!m.e||this.no[m.id])return false;const c=(m.e.competitions||[])[0]||{},st=((c.status||{}).type||{}).state,k=Date.parse(m.e.date),left=k-Date.now();return st==='pre'&&left>0&&left<=15*6e4},
 async start(m){if(this.on)return;this.on=true;this.ev=m;const el=$('#prem'),c=(m.e.competitions||[])[0]||{},cs=c.competitors||[],h=cs.find(x=>x.homeAway==='home')||cs[0]||{},a=cs.find(x=>x!==h)||{};
  /* yayın tam ekran kalır; tasarım yayının üstüne, TV maç grafiği gibi oturur (video konumu hesaplanmadığı için kayma olmaz) */
  const col=x=>{try{return LC.col(x)}catch(e){return'#ffffff'}},cH=col(h),cA=col(a);
  const side=(x,cls,cc)=>{const t=x.team||{},lo=t.logo||((t.logos||[])[0]||{}).href||'';return`<div class="pm2 ${cls}" style="--tc:${cc}"><div class="pm2h">${lo?`<img src="${esc(lo)}" alt="">`:''}<div><b>${esc(trn(t.shortDisplayName||t.displayName||''))}</b><small class="pm2fm" data-id="${esc(t.id||'')}">İlk 11 bekleniyor</small></div></div><div class="pml" data-id="${esc(t.id||'')}"></div></div>`};
  const ko=new Date(m.e.date),hh=String(ko.getHours()).padStart(2,'0')+':'+String(ko.getMinutes()).padStart(2,'0');
  el.innerHTML=`<div class="pm2sh l"></div><div class="pm2sh r"></div><div class="pm2sh b"></div>${side(h,'l',cH)}${side(a,'r',cA)}
   <div class="pm2c"><div class="pm2tag"><i></i>STADYUMA GİRİŞ</div><div class="pm2vs"><span style="background:${cH}"></span><b>${esc(trn((h.team||{}).shortDisplayName||''))}</b><em>–</em><b>${esc(trn((a.team||{}).shortDisplayName||''))}</b><span style="background:${cA}"></span></div><small>${esc(SLUGN[m.lg]||'')}${c.venue&&c.venue.fullName?' · '+esc(c.venue.fullName):''} · ${hh}</small></div>
   <div class="pm2cd"><small>BAŞLAMA DÜDÜĞÜNE</small><b id="pmcd"></b></div><div class="pmf" id="pmf"></div>`;
  el.classList.add('on');$$('#live .lf').forEach(x=>x.classList.add('fade'));AV.rect(null);
  LOG.add('info','Stadyuma giriş',{lig:m.lg});this.tick();clearInterval(this.t);this.t=setInterval(()=>this.tick(),1000);this.lineups();clearInterval(this.p);this.p=setInterval(()=>this.lineups(),60000);this.lights(h,a)},
 tick(){if(!this.on){this.btn();return}const left=Date.parse(this.ev.e.date)-Date.now();if(left<=0)return this.end();const m=Math.floor(left/6e4),s2=Math.floor(left/1e3)%60;const b=$('#pmcd');if(b)b.textContent=m+':'+String(s2).padStart(2,'0')},
 async lineups(){if(!this.on)return;const{id,lg}=this.ev;let j=null;try{const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);const r=await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/summary?event=${id}`,{signal:c.signal});clearTimeout(to);j=await r.json()}catch(e){return}
  if(!this.on||!j)return;const st=((((j.header||{}).competitions||[])[0]||{}).status||{}).type||{};if(st.state==='in')return this.end();
  for(const ro of j.rosters||[]){const box=$(`#prem .pml[data-id="${(ro.team||{}).id}"]`);if(!box)continue;const XI=(ro.roster||[]).filter(p=>p.starter);
   const fm=$(`#prem .pm2fm[data-id="${(ro.team||{}).id}"]`);if(fm)fm.textContent=XI.length?(ro.formation?ro.formation+' · ':'')+'İlk 11':'Kadro henüz açıklanmadı';
   box.innerHTML=XI.map(p=>`<div><i>${esc(p.jersey||'')}</i><span>${esc((p.athlete||{}).shortName||(p.athlete||{}).displayName||'')}</span></div>`).join('')}
  /* son 5 maç: alttaki boş alanı iki takımın formuyla doldur */
  const L5=j.lastFiveGames||[],fb=$('#pmf');if(fb&&L5.length){const R={W:['G','w'],L:['M','l'],D:['B','d']};
   fb.innerHTML='<div class="pmfr">'+L5.slice(0,2).map(t=>{const tm=t.team||{},E=(t.events||[]).slice(0,5);
    return`<div class="pmft"><b>${esc(trn(tm.shortDisplayName||tm.displayName||''))} · son 5</b><div class="pmfp">${E.map(e=>{const r=R[String(e.gameResult||e.result||'').toUpperCase().charAt(0)]||['–',''];const op=(e.opponent||{}).abbreviation||'';return`<span class="${r[1]}"><i>${r[0]}</i><em>${esc(e.score||'')}</em><u>${esc((e.atVs==='@'?'@ ':'')+op)}</u></span>`}).join('')}</div></div>`}).join('')+'</div>'}},
 async lights(h,a){if(!HUE.ok()||!GOAL.on())return;try{const S=await hueStates(),ids=Object.keys(S).filter(id=>S[id].on&&S[id].reachable!==false);if(!ids.length||!this.on)return;this.saved=S;
  const mine=teamsOf().find(T=>[h,a].some(x=>x.team&&String(x.team.id)===String(T.id)))||(GOAL.pick[this.ev.id]&&GOAL.pick[this.ev.id].team);
  let cols;if(mine){const[c1,c2]=await GOAL.colors(mine);cols=[c1,c2]}else cols=[(clubColors((h.team||{}).displayName)||[(h.team||{}).color||'ffffff'])[0],(clubColors((a.team||{}).displayName)||[(a.team||{}).color||'ffffff'])[0]];
  const dark=x=>{const v=String(x||'');return v.length>=6&&[0,2,4].every(i=>parseInt(v.substr(i,2),16)<40)};
  ids.forEach((id,i)=>{const hx=cols[i%cols.length]||'ffffff';HUE.req('/lights/'+id+'/state','PUT',dark(hx)?{xy:hexXY('ffffff'),bri:20,transitiontime:40}:{xy:hexXY(hx),bri:Math.min(200,Math.max(80,S[id].bri)),transitiontime:40}).catch(()=>{})})}catch(e){}},
 end(dismiss){if(!this.on)return false;if(dismiss&&this.ev)this.no[this.ev.id]=1;this.on=false;clearInterval(this.t);clearInterval(this.p);const el=$('#prem');el.classList.remove('on');el.innerHTML='';AV.rect(null);showBand&&showBand();
  const S=this.saved;this.saved=null;if(S)hueRestoreStates(S);this.btn();if(LV&&scr==='live')focus($('#lprem').style.display!=='none'?$('#lprem'):$('#lpp'));return true}};
/* ===== GOL KUTLAMASI: takımın gol atınca salon takım renklerine bürünür ===== */
/* kulüplerin bilinen renkleri: ESPN'in verdiği renkler bazen eksik ya da yanlış (ör. ikinci renk beyaz) */
const CLUBC=[['FENERBAHCE','ffed00','0a2a6c'],['GALATASARAY','fdb912','a6192e'],['BESIKTAS','ffffff','111111'],['TRABZONSPOR','8b1538','5bc2e7'],['BASAKSEHIR','f37021','0a2240'],['GOZTEPE','ffd200','d71920'],['SAMSUNSPOR','e30613','ffffff'],['KONYASPOR','00843d','ffffff'],['ANTALYASPOR','e30613','ffffff'],['KASIMPASA','0d3b8c','ffffff'],['KAYSERISPOR','ffd200','e30613'],['RIZESPOR','00843d','0055a5'],['ALANYASPOR','f37021','00843d'],['EYUPSPOR','5b2c83','ffd200'],['GAZIANTEP','e30613','111111'],['KOCAELISPOR','00843d','111111'],['GENCLERBIRLIGI','e30613','111111'],['KARAGUMRUK','e30613','111111'],
 ['REAL MADRID','ffffff','febe10'],['BARCELONA','a50044','004d98'],['ATLETICO','cb3524','272e61'],['ARSENAL','ef0107','ffffff'],['MANCHESTER UNITED','da291c','fbe122'],['MANCHESTER CITY','6cabdd','1c2c5b'],['LIVERPOOL','c8102e','00b2a9'],['CHELSEA','034694','ffffff'],['TOTTENHAM','ffffff','132257'],['NEWCASTLE','ffffff','111111'],['JUVENTUS','ffffff','111111'],['INTER','0068a8','111111'],['MILAN','fb090b','111111'],['NAPOLI','12a0d7','ffffff'],['ROMA','8e1f2f','f0bc42'],['BAYERN','dc052d','0066b2'],['DORTMUND','fde100','111111'],['LEVERKUSEN','e32221','111111'],['PARIS','004170','da291c'],['MARSEILLE','2faee0','ffffff'],['AJAX','d2122e','ffffff'],['PSV','ed1c24','ffffff'],['FEYENOORD','e30613','ffffff'],['BENFICA','e83030','ffffff'],['PORTO','00428c','ffffff'],['SPORTING','008057','ffffff']];
const clubColors=n=>{const t=tnorm(n);const x=CLUBC.find(c=>t.includes(c[0]));return x?[x[1],x[2]]:null};
const GOAL={last:{},pend:{},busy:false,pick:load('rg-goalpick',{}),
 setPick(ev,v){this.pick[ev]=Object.assign({t:Date.now()},v);for(const k in this.pick)if(Date.now()-this.pick[k].t>2*864e5)delete this.pick[k];save('rg-goalpick',this.pick)},
 delay(){return[0,15,30,45,60,90][ST.goalDl==null?3:ST.goalDl]},
 on(){return PRO()&&HUE.ok()&&ST.goalOn!==1},
 watching(ev,P){return scr==='live'&&!!LV&&((P&&P.ch&&LV.id===P.ch)||(LC.ev&&String(LC.ev.id)===String(ev)))},
 async watch(evId,lg,T,active){let sb=null;try{const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);const r=await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/scoreboard`,{signal:c.signal});clearTimeout(to);sb=await r.json()}catch(e){return}
  const ev=(sb.events||[]).find(e=>String(e.id)===String(evId));if(!ev)return;const c=(ev.competitions||[])[0]||{},me=(c.competitors||[]).find(x=>x.team&&String(x.team.id)===String(T.id));if(!me)return;
  if(me.team.color&&!T.c1){T.c1=me.team.color;T.c2=me.team.alternateColor||'ffffff'}const sc=+me.score||0,k='x'+evId,prev=this.last[k];this.last[k]=sc;const st=((c.status||{}).type||{}).state;
  if(prev!=null&&sc>prev&&st==='in'&&active){const op=(c.competitors||[]).find(x=>x!==me);const txt=trn(T.name)+' '+sc+' – '+(op?op.score:'');clearTimeout(this.pend[k]);this.pend[k]=setTimeout(()=>{if((this.last[k]||0)>=sc&&this.watching(evId,this.pick[evId])){toast('GOOOL!',txt,'',8000);this.party(T,'seçilen maç')}},this.delay()*1000)}
  if(prev!=null&&sc<prev)clearTimeout(this.pend[k]);
  this.cards(k,c,active)},
 async colors(T){const k=clubColors(T.name);if(k)return k;if(T.c1)return[T.c1,T.c2||'ffffff'];try{const j=await SP.get(TU.teams(T.lg),7*864e5);const L=(((j.sports||[])[0]||{}).leagues||[{}])[0].teams.map(x=>x.team);const t=L.find(x=>String(x.id)===String(T.id));if(t&&t.color){T.c1=t.color;T.c2=t.alternateColor||'ffffff';save('rg-profs',PROFS);return[T.c1,T.c2]}}catch(e){}return['ffcc00','1a2a6c']},
 async party(T,why){if(this.busy||!HUE.ok())return;this.busy=true;try{const[c1,c2]=await this.colors(T),x1=hexXY(c1),x2=hexXY(c2)||x1;const S=await hueStates(),ids=Object.keys(S).filter(id=>S[id].on&&S[id].reachable!==false);
  if(!ids.length){this.busy=false;return}LOG.add('info','Gol kutlaması',{neden:why,renk:c1+'/'+c2});
  for(let k=0;k<10;k++){const dark=h=>{const v=String(h||'').replace('#','');return v.length>=6&&[0,2,4].every(i=>parseInt(v.substr(i,2),16)<40)};for(let i=0;i<ids.length;i++){const odd=(i+k)%2,hx=odd?c2:c1,xy=odd?x2:x1;HUE.req('/lights/'+ids[i]+'/state','PUT',dark(hx)?{on:true,xy:hexXY('ffffff'),bri:1,transitiontime:2}:{on:true,xy,bri:254,transitiontime:2}).catch(()=>{})}await new Promise(r=>setTimeout(r,900))}
  await hueRestoreStates(S);await hueVerify(S)}catch(e){LOG.add('warn','Gol kutlaması hatası: '+e.message,{})}finally{this.busy=false}},
 async poll(){if(!PRO()||!this.on())return;
  for(const[ev,P]of Object.entries(this.pick)){if(!P.team||Date.now()-P.t>4*3600e3)continue;await this.watch(ev,P.lg,P.team,this.watching(ev,P))}
  for(const T of teamsOf()){const j=SP.fresh(TU.fix(T.id),12*36e5);if(!j){SP.get(TU.fix(T.id),30*6e4).catch(()=>{});continue}
   const m=(j.events||[]).map(e=>evParse(e,T.id)).find(m=>!m.done&&m.t<Date.now()+5*6e4&&m.t>Date.now()-170*6e4);if(!m)continue;
   const lg=m.slug||T.lg;let sb=null;try{const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);const r=await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/scoreboard`,{signal:c.signal});clearTimeout(to);sb=await r.json()}catch(e){continue}
   if(!this.pick[m.id]||!this.pick[m.id].yes)continue;
   const ev=(sb.events||[]).find(e=>String(e.id)===String(m.id));if(!ev)continue;const c=(ev.competitions||[])[0]||{},me=(c.competitors||[]).find(x=>x.team&&String(x.team.id)===String(T.id));if(!me)continue;
   if(me.team.color&&!T.c1){T.c1=me.team.color;T.c2=me.team.alternateColor||'ffffff';save('rg-profs',PROFS)}
   const sc=+me.score||0,k=m.id,prev=this.last[k];this.last[k]=sc;const st=((c.status||{}).type||{}).state;
   if(prev!=null&&sc>prev&&st==='in'){const op=(c.competitors||[]).find(x=>x!==me);const txt=trn(T.name)+' '+sc+' – '+(op?op.score:'');
    clearTimeout(this.pend[k]);this.pend[k]=setTimeout(()=>{if((this.last[k]||0)>=sc){toast('GOOOL!',txt,'',8000);this.party(T,'gol')}},this.delay()*1000)}
   if(prev!=null&&sc<prev){clearTimeout(this.pend[k]);LOG.add('info','Gol iptal (VAR)',{})}
   this.cards('f'+m.id,c,true)}},
 cards(k,c,active){const st=((c.status||{}).type||{}).state,n=(c.details||[]).filter(d=>d.redCard||/red card/i.test(((d.type||{}).text)||'')).length,key='r'+k,prev=this.last[key];this.last[key]=n;
  if(prev!=null&&n>prev&&st==='in'&&active){clearTimeout(this.pend[key]);this.pend[key]=setTimeout(()=>{if(this.cardOk(k))this.red()},this.delay()*1000)}},
 cardOk(k){if(k[0]==='f')return true;const ev=k.slice(1);return this.watching(ev,this.pick[ev])},
 async red(){if(this.busy||!HUE.ok())return;this.busy=true;try{const S=await hueStates(),ids=Object.keys(S).filter(id=>S[id].on&&S[id].reachable!==false);if(!ids.length)return;LOG.add('info','Kırmızı kart ışığı',{});toast('Kırmızı kart','','',5000);
  const xy=hexXY('ff0000');for(const id of ids)HUE.req('/lights/'+id+'/state','PUT',{on:true,xy,bri:254,transitiontime:2}).catch(()=>{});await new Promise(r=>setTimeout(r,7500));await hueRestoreStates(S);await hueVerify(S)}catch(e){}finally{this.busy=false}}};
setInterval(()=>GOAL.poll(),20000);
let HPAIR=null,HIP='';
V.hue=()=>{const c=HUE.ok(),h=ST.hue||{};return`<h1>Hue ışıkları</h1><p class="sub2">Film ya da dizi başlayınca seçtiğin odanın ışıkları yavaşça kısılır; duraklatınca biraz açılır, çıkınca izlemeden önceki hâline döner. Kapalı lambalar açılmaz.</p>
 ${!h.u?`<div class="set" data-f data-act="nav" data-v="huepair">Hue köprüsünü bağla<span>›</span></div>`:`<div class="set" data-f data-act="huegrp">Oda<span>‹ ${esc(h.gname||'Seç')} ›</span></div>
 <div class="set" data-f data-act="hset" data-k="hueOn">Otomatik ışık<span>‹ ${['Açık','Kapalı'][ST.hueOn||0]} ›</span></div>
 <div class="set" data-f data-act="hset" data-k="hueLv">Film ve dizide ışık seviyesi<span>‹ ${HUEO.lvN[ST.hueLv==null?1:ST.hueLv]} ›</span></div>
 <div class="set" data-f data-act="hset" data-k="huePz">Duraklatınca<span>‹ ${HUEO.pzN[ST.huePz||0]} ›</span></div>
 <div class="set" data-f data-act="hset" data-k="hueLive">Canlı TV'de de kıs<span>‹ ${['Hayır','Evet'][ST.hueLive||0]} ›</span></div>
 <div class="set" data-f data-act="hset" data-k="hueEve">Ne zaman<span>‹ ${['Her zaman','Sadece akşamları'][HUE.eve()]} ›</span></div>
 ${HUE.eve()===1?`<div class="set" data-f data-act="hset" data-k="hueHr">Akşam başlangıcı<span>‹ ${String(HUE.hour()).padStart(2,'0')}:00 sonrası (sabah 06:00'ya kadar) ›</span></div>
 <div class="set" data-f data-act="hset" data-k="hueAsk">Her film ve bölümden önce sor<span>‹ ${['Evet','Hayır'][ST.hueAsk||0]} ›</span></div>`:''}
 <div class="set" data-f data-act="huetest">Şimdi dene<span>5 saniye kıs, sonra geri getir ›</span></div>
 <div class="set" data-f data-act="hset" data-k="hueCine">Sinema ışığı (ayrıntı sayfasında afişin rengi)<span>‹ ${['Açık','Kapalı'][ST.hueCine||0]} ›</span></div>
 ${PRO()?`<div class="set" data-f data-act="hset" data-k="goalOn">Gol kutlaması (takımın gol atınca takım renkleri)<span>‹ ${['Açık','Kapalı'][ST.goalOn||0]} ›</span></div>
 <div class="set" data-f data-act="hset" data-k="goalDl">Kutlama gecikmesi<span>‹ ${GOAL.delay()} saniye ›</span></div>
 <div class="set" data-f data-act="goaltest">Gol kutlamasını dene<span>${esc(trn((curTeam()||{}).name||'Takım seçilmedi'))} ›</span></div>`:''}
 <div class="set" data-f data-act="hueoff">Bağlantıyı kaldır<span>${esc(h.ip||'')} ›</span></div>`}`};
let HGROUPS=[];
AF.hue=async(a,tok)=>{if(!(ST.hue&&ST.hue.u))return;try{const g=await HUE.req('/groups');HGROUPS=Object.entries(g||{}).filter(([,x])=>x&&(x.type==='Room'||x.type==='Zone')).map(([id,x])=>({id,name:x.name}))}catch(e){HGROUPS=[]}};
V.huepair=()=>`<h1>Hue köprüsünü bağla</h1><div id="hpst" class="sub2">Köprü aranıyor…</div><div id="hpip" style="display:none"><div class="srch"><div><div class="qbox" id="hipbox">${esc(HIP)||'<span style="color:var(--dim)">Örnek: 192.168.1.20</span>'}</div><div class="kb">${[...'1234567890.'].map(k=>`<div class="key" data-f data-act="hipk" data-v="${k}">${k}</div>`).join('')}<div class="key w" data-f data-act="hipk" data-v="DEL">Sil</div></div><div class="btn" data-f data-act="hipgo" style="margin-top:16px">Bu adresi dene</div></div></div></div>`;
AF.huepair=async(a,tok)=>{let ip='';try{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);const r=await fetch('https://discovery.meethue.com/',{signal:c.signal});clearTimeout(t);const j=await r.json();ip=(j&&j[0]&&j[0].internalipaddress)||''}catch(e){}
 if(tok!==RT)return;if(!ip){$('#hpst').textContent='Köprü otomatik bulunamadı. Köprünün IP adresini yaz (Hue uygulamasında Ayarlar → Köprüler → köprünün adı altında görünür).';$('#hpip').style.display='';return focus($('#hpip [data-f]'))}huePair(ip,tok)};
async function keepRender(v,sel){const vw=$('#view'),st=vw?vw.scrollTop:0;render(v);const n=$('#view');if(n)n.scrollTop=st;const f=sel&&$(sel);if(f)focus(f)}
async function huePair(ip,tok){clearInterval(HPAIR);$('#hpip').style.display='none';$('#hpst').innerHTML=`Köprü bulundu: <b>${esc(ip)}</b><br>Şimdi köprünün üstündeki <b>yuvarlak düğmeye</b> bas. 30 saniye bekleniyor…`;let n=0;
 const tryOnce=async()=>{if(tok!==RT||cv!=='huepair'){clearInterval(HPAIR);return}try{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);const r=await fetch(`http://${ip}/api`,{method:'POST',body:JSON.stringify({devicetype:'ragnar#tv'}),signal:c.signal});clearTimeout(t);const j=await r.json();const ok=j&&j[0]&&j[0].success;
   if(ok){clearInterval(HPAIR);ST.hue={ip,u:ok.username};saveST();LOG.add('info','Hue köprüsü bağlandı',{});nav.pop();render('hue');osd('Hue köprüsü bağlandı. Şimdi odanı seç.');return focus($('[data-act=huegrp]'))}}
  catch(e){if(++n>=3&&n<5)$('#hpst').innerHTML=`Köprüye ulaşılamıyor (${esc(ip)}). TV ile köprü aynı ağda mı? Tekrar deneniyor…`}
  if(++n>=16){clearInterval(HPAIR);$('#hpst').innerHTML='Düğmeye basılmadı ya da köprüye ulaşılamadı. Geri dönüp tekrar deneyebilirsin.'}};
 HPAIR=setInterval(tryOnce,2000);tryOnce()}
V.diag=()=>{const b=load('rg-logbuf',[]);return`<h1>Son hatalar</h1><p class="sub2">Bir sorun olduğunda bu ekranın fotoğrafını göndermen yeterli. Sürüm ${APPV} (${APPSRC}), cihaz ${DEV}. Akıcılık: ${PERF.text()}${ACC&&ACC.ui&&ACC.ui.max_connections?`, bağlantı hakkı ${ACC.ui.max_connections}`:''}.</p>`+(b.length?b.map(x=>`<div class="set" data-f><b style="font-weight:700;max-width:640px">${esc(x.m)}</b><span>${esc(x.l)} · ${hhmm(x.t)}</span></div>`).join(''):'<p class="empty">Kayıtlı hata yok.</p>')}
V.cats=t=>`<h1>Kategoriler</h1><div class="chips">${[['live','Canlı TV'],['vod','Filmler'],['series','Diziler']].map(([k,n])=>`<div class="chip${k===t?' sel':''}" data-f data-act="ctab" data-t="${k}">${n}</div>`).join('')}</div><p class="sub2">Gizlediğin kategoriler listede, aramada ve kanal geçişinde görünmez. Yetişkin kategoriler otomatik algılanır ve PIN ile korunur.</p><div id="cbox"><div class="spin sm"></div></div>`;
AF.cats=async(t,tok,sel)=>{const cs=await API.cats(t);if(tok!==RT)return;drawCats(t,cs,sel)};
function fullOrd(t,cs){const ord=ST['o_'+t]||[],pos=id=>{const i=ord.indexOf(id);return i<0?1e6:i};return cs.map((c,i)=>({...c,i})).sort((a,b)=>pos(a.id)-pos(b.id)||a.i-b.i)}
function drawCats(t,cs,sel){const h=ST['h_'+t]||[],nm={};visCats(t,cs).forEach(c=>nm[c.id]=c.nm);const o=fullOrd(t,cs).map(c=>({...c,nm:nm[c.id],adult:isAdult(c.name)}));
 $('#cbox').innerHTML=o.map((c,j)=>`<div class="crow${h.includes(c.id)?' off':''}"><div><b>${c.adult?IC.lock+' ':''}${esc(catNm(c))}</b><small>Sağlayıcıdaki adı: ${esc(c.name)}</small></div><div class="btn sm" data-f data-act="cmv" data-t="${t}" data-c="${esc(c.id)}" data-d="-1">▲</div><div class="btn sm" data-f data-act="cmv" data-t="${t}" data-c="${esc(c.id)}" data-d="1">▼</div><div class="btn sm" data-f data-act="chide" data-t="${t}" data-c="${esc(c.id)}">${h.includes(c.id)?'Göster':'Gizle'}</div></div>`).join('')||'<p class="empty">Kategori yok.</p>';
 if(sel)focus($('#cbox '+sel))}

/* ---------- gezinme ---------- */
function go(s){const was=scr;scr=s;if(was==='live'&&s!=='live')PREM.end();if(was==='live'&&s!=='live'){RMOOD.stop();RMOOD.ans=null}if(s==='live'&&was!=='live'&&ST.hueLive===1)HUE.dim('canlı');else if((s==='app'||s==='login')&&(was==='player'||was==='live')){if(s==='app'&&cv==='detail'&&CINE.xy)CINE.apply(60);else HUE.restore()}if(s==='login'){if(was!=='login'||!PAIR.t)PAIR.start()}else PAIR.stop();$$('.scr').forEach(x=>x.classList.toggle('on',x.id===s));document.documentElement.classList.toggle('vid',s==='player'||s==='live')}
function sideMark(v,a){const sv={cl:'team',hue:'settings',huepair:'settings',rsearch:'radio',teams:'team',radio:'radio',city:'settings',team:'team',amb:'amb',teampick:'team',pinrec:'settings',who:'who',profs:'settings',pname:'settings',kidcats:'settings',diag:'settings',cat:a&&a.t==='vod'?'films':'series',tv:'live',detail:REG.get(a)&&REG.get(a).k==='vod'?'films':'series',cats:'settings',search:a==='live'?'live':a==='vod'?'films':a==='series'?'series':'search'}[v]||v;$$('.sn').forEach(s=>s.classList.toggle('cur',s.dataset.v===sv))}
async function render(v,a,push=true,sel){if(!PRO()&&GATE.bad.has(v)){v='home';a=undefined}if(cv==='home'&&v!=='home')homeSave();if(v!=='who')nav=nav.filter(x=>x[0]!=='who');if(push||!nav.length)nav.push([v,a]);else nav[nav.length-1]=[v,a];$('#app').classList.toggle('noside',v==='who'||v==='detail'||v==='eps');['home','series','films','me'].forEach(x=>$('#app').classList.toggle('vv-'+x,v===x));if(v!==cv){PBGK=null;const pb=$('#pbg');if(pb){pb.classList.remove('on')}}if(v!=='detail'&&CINE.key){CINE.key=null;CINE.xy=null;if(HUE.on&&scr==='app')HUE.restore()}if(cv==='tv'||v!=='tv')miniStop();if(cv==='search'&&v!=='search'&&v!=='detail')API.purge();if(REG.size>6000&&(v==='home'||v==='tv'||v==='series'||v==='films'))REG.clear();cv=v;GRID=null;BR=null;COLDR=null;
 $('#catov').classList.remove('on');const w=$('#view'),tok=++RT;w.className=v==='home'||v==='series'||v==='films'||v==='me'?'home':v==='tv'?'tvv':'';w.innerHTML=V[v](a);w.scrollTop=0;sideMark(v,a);focus((sel&&$('#view '+sel))||$('#view [data-f]:not(.subc)')||$('#view [data-f]'));
 if(AF[v]){try{await AF[v](a,tok,sel)}catch(e){if(tok===RT)toast('Yüklenemedi',e.message);LOG.add('api',e.message,{gorunum:v})}}}
let WANTEPS=null,WANTEP=null;
/* oynatıcıdan çıkınca: bölüm ya da film ayrıntı sayfasından açılmadıysa önce onun ayrıntı sayfasına dön; eps=true ise bölüm listesini aç */
function exitTo(eps){const it=PL;if(!it||(it.k!=='ep'&&it.k!=='vod'))return exit();
 const key=it.k==='ep'?reg({k:'series',id:it.sid,name:it.sname,icon:it.scover}):reg(it);const[v,a]=nav[nav.length-1]||['home'];
 if(eps&&it.k==='ep'){WANTEPS=key;WANTEP=it.id}
 exit();if((v==='detail'||v==='eps')&&a===key){if(eps&&it.k==='ep'&&v==='detail'&&SEAS&&SEAS.it&&SEAS.it.id===it.sid){WANTEPS=null;SEAS.cur=it.season;render('eps',key)}else if(eps&&v==='eps'){WANTEPS=null}return}
 setTimeout(()=>render('detail',key),30)}
function exit(){scanStop();extStop();s2Stop();LRN=null;AV.close();clearTimeout(SLEEP);go('app');const[v,a]=nav[nav.length-1]||['home'];render(v,a,false,retSel);if(UPD)setTimeout(updApply,400)}
function back(){if(scr!=='app')return;if($('#catov').classList.contains('on')){$('#catov').classList.remove('on');return focus($('[data-act=catpick]'))}if(nav.length>1){nav.pop();const[v,a]=nav[nav.length-1];render(v,a,false)}else if(cv!=='home'&&cur&&!cur.closest('#side'))focus(sideCur());else{$('#exitov').classList.add('on');focus($('[data-act=noquit]'))}}
const selOf=e=>{const d=e.dataset;return`[data-act="${d.act}"]`+(d.key?`[data-key="${d.key}"]`:'')};
let IO=null;const VSET=new Set();
function ioScan(){if(!('IntersectionObserver' in window))return;if(!IO)IO=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?VSET.add(e.target):VSET.delete(e.target)),{rootMargin:'300px'});
 document.querySelectorAll('[data-f]:not([data-io])').forEach(el=>{el.setAttribute('data-io','');IO.observe(el)})}
if('MutationObserver' in window){let mt=0;new MutationObserver(ms=>{if(mt)return;let el=false;for(const m of ms){for(const n of m.addedNodes)if(n.nodeType===1){el=true;break}if(el)break}if(!el)return;mt=requestAnimationFrame(()=>{mt=0;ioScan();IMG.scan()})}).observe(document.body,{childList:true,subtree:true})}
function vis(){if(SUBP.on)return $$('#sov [data-f]');if(PAD)return $$('#pad [data-f]');if($('#exitov').classList.contains('on'))return $$('#exitov [data-f]');
 const ov=$('#'+scr+' .ov.on');if(ov)return [...ov.querySelectorAll('[data-f]'),...(scr==='app'&&ov.id==='catov'?$$('#side [data-f]'):[])];if(IO&&VSET.size){for(const e of VSET)if(!e.isConnected)VSET.delete(e);const L=[...VSET].filter(e=>e.closest('#'+scr)&&e.offsetParent!==null);if(L.length)return L}
 return $$('#'+scr+' [data-f]').filter(e=>e.offsetParent!==null)}
const HROW='.row,.lvrow,.lvcats,.chips,.bt,.seas';
function unf(){cur&&cur.classList.remove('fx');cur=null}
let HT=null,REP=false,KT=0;
/* afiş satırları: odaklanan satır hep aynı yükseklikte dursun, yatayda sadece gerekince kay */
function rowScroll(e,beh){const rw=e.parentElement,box=rw&&rw.classList.contains('row')&&rw.parentElement;if(!box||!box.scrollTo||(!box.classList.contains('rows')&&box.id!=='brows'&&box.id!=='hmore'&&box.id!=='hrows'))return false;
 const sc=e.closest('.rows');if(!sc)return false;const sr=sc.getBoundingClientRect(),rt=rw.previousElementSibling,top=(rt&&rt.classList.contains('rt')?rt:rw).getBoundingClientRect(),z=sr.height/(sc.clientHeight||1)||1;
 const ty=Math.max(0,Math.round(sc.scrollTop+(top.top-sr.top)/z+(rt&&rt.classList.contains('rt')?2:0)));if(Math.abs(ty-sc.scrollTop)>2)try{sc.scrollTo({top:ty,behavior:beh})}catch(x){sc.scrollTop=ty}
 const rr=rw.getBoundingClientRect(),er=e.getBoundingClientRect(),zx=rr.width/(rw.clientWidth||1)||1;let tx=null;if(er.left<rr.left+4)tx=rw.scrollLeft+(er.left-rr.left)/zx-24;else if(er.right>rr.right-4)tx=rw.scrollLeft+(er.right-rr.right)/zx+24;
 if(tx!=null)try{rw.scrollTo({left:Math.max(0,Math.round(tx)),behavior:beh})}catch(x){rw.scrollLeft=tx}return true}
const tail=(e,n)=>{let c=0,x=e;while(c<n&&(x=x.nextElementSibling))c++;return c};
function focus(e){if(!e)return;if(e.closest&&e.closest('#side')&&$('#app').classList.contains('noside'))return;if(!PAD&&!e.closest('#'+scr)&&!e.closest('#toast,#exitov,#pad,#kov,#sov'))return;const ae=document.activeElement;if(ae&&ae.tagName==='INPUT'&&ae!==e)ae.blur();cur&&cur.classList.remove('fx');cur=e;e.classList.add('fx');const now=Date.now(),beh=REP||ST.anim===1||now-KT<260?'auto':'smooth';KT=now;if(scr==='app'&&!PAD&&e.parentElement&&e.parentElement.classList.contains('row'))rinfo(e);rowScroll(e,beh)||(()=>{try{e.scrollIntoView({block:'nearest',inline:'nearest',behavior:beh})}catch(x){}})();
 /* yukarı çıkarken: odak kaydırılan alanın en üst satırına geldiyse alanı tamamen başa al (başlıklar ve üstteki kartlar görünsün) */
 {const vw=e.closest('#view');if(vw){const er=e.getBoundingClientRect();let p=e.parentElement;while(p&&p!==vw.parentElement){if(p.scrollTop>0&&p.scrollHeight>p.clientHeight+2&&!p.classList.contains('row')){let first=null;for(const x of p.querySelectorAll('[data-f]')){if(x.offsetParent){first=x;break}}
  if(first&&first.getBoundingClientRect().top>=er.top-6){try{p.scrollTo({top:0,behavior:beh})}catch(x){p.scrollTop=0}}}p=p.parentElement}}}
 if(!e.closest('#psub'))psubClose();if(scr!=='app'||PAD)return;const so=!!e.closest('#side');if(so)$('#catov').classList.remove('on');$('#side').classList.toggle('open',so);$('#app').classList.toggle('sopen',so);const d=e.dataset;
 if(d.pv)miniDraw(REG.get(d.key));
 if(d.act==='season'&&e.closest('#eseas')){clearTimeout(focus.st);focus.st=setTimeout(()=>{if(cur===e&&SEAS&&SEAS.cur!==+d.s)drawSeason(+d.s)},260)}
 if(d.act==='cat'){clearTimeout(CT);if(!e.classList.contains('sel')&&!(d.ad&&pinOn()&&!UNL))CT=setTimeout(()=>{if(cur===e)loadCat(d.t,d.c)},350)}
 if(BR){const rw=e.closest('#brows .row');if(rw){if(tail(rw,8)<8)browseMore();rowsTrim(rw)}}
 if((cv==='home'||cv==='series'||cv==='films')&&d.key&&e.closest('.rows')){clearTimeout(HT);HT=setTimeout(()=>{const it=REG.get(d.key);if(it&&it.k!=='live')setHero(it)},550)}
 if(CTX.length>LCN&&e.parentElement&&e.parentElement.id==='chl'&&tail(e,7)<7){e.parentElement.insertAdjacentHTML('beforeend',CTX.slice(LCN,LCN+40).map(lcc).join(''));LCN+=40}
 if(GRID&&e.parentElement&&e.parentElement.id==='vg'){if(tail(e,13)<13)gridMore();gridTrim(e)}}
function move(d){if(!cur||!cur.isConnected)return focus(vis()[0]);
 /* bölümler sayfası: sezon listesinden sağa basınca o sezonun sıradaki/ilk bölümü, bölümden sola basınca seçili sezon */
 if(d==='r'&&cur.closest('#eseas'))return focus($('#dmore .ep.nxt')||$('#dmore .ep.prog')||$('#dmore .ep'));
 if(d==='l'&&cur.closest('.epN #dmore'))return focus($('#eseas .sn2.sel')||$('#eseas .sn2'));
 /* arama ızgarasının en üst satırında yukarı: varsa üstteki filtre çiplerine, yoksa yerinde kal (klavyeye kaymasın) */
 if(d==='u'&&cur.closest('#sres .sgrid')){const r=cur.getBoundingClientRect(),g=cur.closest('.sgrid');if(![...g.querySelectorAll('[data-f]')].some(x=>x.getBoundingClientRect().bottom<=r.top+4)){const ch=$('#sres .sfil .chip.sel')||$('#sres .sfil [data-f]');if(ch)return focus(ch);try{$('#sres').scrollTo({top:0,behavior:'smooth'})}catch(x){}return}}
 if(d==='l'&&scr==='app'&&cur.classList.contains('key')&&cur.closest('.kb')){const K=[...cur.parentElement.children],r0=cur.getBoundingClientRect();
  const leftKey=K.some(k=>{if(k===cur)return false;const r=k.getBoundingClientRect();return r.right<=r0.left+4&&Math.abs((r.top+r.bottom)/2-(r0.top+r0.bottom)/2)<r0.height*0.6});
  if(!leftKey){if(Date.now()-(move.kbEdge||0)>900){move.kbEdge=Date.now();cur.classList.add('edge');setTimeout(()=>cur&&cur.classList.remove('edge'),350);return}move.kbEdge=0}}
 if(d==='l'&&scr==='app'&&!PAD&&cur.closest('#view')){const r0=cur.getBoundingClientRect();const left=$$('#view [data-f]').some(e=>{if(e===cur||e.offsetParent===null)return false;const r=e.getBoundingClientRect();return r.right<=r0.left+4&&Math.min(r.bottom,r0.bottom)-Math.max(r.top,r0.top)>-60});
  if(!left&&!(cur.parentElement&&cur.parentElement.matches(HROW)&&cur.previousElementSibling)){const sn=sideCur();if(sn)return focus(sn)}}
 /* yan menüde sağ ok = seç: başka bir sayfaysa aç ve içeriğe geç */
 if(d==='r'&&scr==='app'&&!PAD&&cur.classList.contains('sn')&&cur.closest('#side')&&!cur.classList.contains('cur')){ok(cur);return}
 if((d==='u'||d==='d')&&cur.hasAttribute('data-scroll')){const b=cur,st=b.scrollTop,mx=b.scrollHeight-b.clientHeight;if(d==='d'&&st<mx-2){b.scrollTop=Math.min(mx,st+180);return}if(d==='u'&&st>2){b.scrollTop=Math.max(0,st-180);return}}
 /* afiş şeritleri arasında yukarı/aşağı: ekranda görünmese de bir üst/alt şeride sırayla geç */
 if((d==='u'||d==='d')&&!PAD&&!cur.closest('.ov')&&cur.parentElement&&cur.parentElement.classList.contains('row')){const sc=cur.closest('.rows')||cur.closest('#view');
  if(sc){const R=[...sc.querySelectorAll('.row')].filter(r=>r.dataset.cold||r.querySelector('[data-f]')),i=R.indexOf(cur.parentElement),n=R[i+(d==='u'?-1:1)];
   if(n){const pick=()=>{const f=n.querySelector('[data-f]');try{n.scrollLeft=0}catch(e){}return f};
    if(n.dataset.cold&&BR){delete n.dataset.cold;rowFill(BR,n.dataset.cat,n.dataset.n).then(()=>{const b=pick();if(b)focus(b)});return}
    const best=pick();if(best)return focus(best)}
   else if(d==='u'){const hb=sc.querySelector('.hb2 .btn');if(hb)return focus(hb)}}}
 if((d==='l'||d==='r')&&cur.parentElement&&cur.parentElement.matches(HROW)){let n=d==='r'?cur.nextElementSibling:cur.previousElementSibling;
  while(n&&!n.hasAttribute('data-f'))n=d==='r'?n.nextElementSibling:n.previousElementSibling;if(n)return focus(n);if(d==='r')return}const c=cur.getBoundingClientRect(),cx=c.x+c.width/2,cy=c.y+c.height/2,ver=d==='u'||d==='d',inSide=!!cur.closest('#side');
 const pickFrom=L=>{let best=null,bd=1e9;for(const e of L){if(e===cur)continue;if(ver&&scr==='app'&&!PAD&&(!!e.closest('#side'))!==inSide)continue;const r=e.getBoundingClientRect(),dx=r.x+r.width/2-cx,dy=r.y+r.height/2-cy;
  if(!{l:dx<-4,r:dx>4,u:dy<-4,d:dy>4}[d])continue;const h=!ver,ov=h?Math.min(r.y+r.height,c.y+c.height)-Math.max(r.y,c.y)>2:Math.min(r.x+r.width,c.x+c.width)-Math.max(r.x,c.x)>2;
  const sc=(h?Math.abs(dx):Math.abs(dy))+(h?Math.abs(dy):Math.abs(dx))*(ov?0.15:2.5);if(sc<bd){bd=sc;best=e}}return best};
 let best=null;if(ver&&scr==='app'&&!inSide&&!PAD){const ovo=cur.closest('.ov'),A=ovo?[...ovo.querySelectorAll('[data-f]')]:$$('#view [data-f]');if(A.length<=400)best=pickFrom(A.filter(e=>e.offsetParent!==null))}
 if(!best)best=pickFrom(vis());
 if(d==='l'&&best&&scr==='app'&&!inSide&&best.closest('#side'))best=sideCur()||best;
 if(d==='u'&&best&&scr==='app'&&cur.closest('#chl')&&best.closest('#catl'))best=$('#catl .chip.sel')||best;
 if(!best&&IO&&!PAD&&!$('#exitov').classList.contains('on')&&!$('#'+scr+' .ov.on'))best=pickFrom($$('#'+scr+' [data-f]').filter(e=>e.offsetParent!==null));
 focus(best)}

/* ---------- giriş ---------- */
function parseLogin(a,u,p){a=a.trim();u=u.trim();p=p.trim();if(!a)throw new Error('Sunucu adresini veya M3U linkini gir. Örnek: http://sunucu.com:8080');
 if(!/^https?:\/\//i.test(a))a='http://'+a;const m=a.match(/^(https?:\/\/[^/?#]+)[^?]*\/get\.php\?(.+)$/i);
 if(m){const q=new URLSearchParams(m[2]);if(q.get('username')&&q.get('password'))return{type:'xt',srv:m[1],u:q.get('username'),p:q.get('password')}}
 if(u&&p)return{type:'xt',srv:a.replace(/\/(player_api\.php|get\.php).*$/i,'').replace(/\/+$/,''),u,p};return{type:'m3u',url:a}}
async function doLogin(acc){const pr=$('#lprog'),bar=$('#lprog i'),lab=$('#lprog b');$('#lerr').textContent='';pr.classList.add('on');
 const step=(t,w)=>{lab.textContent=t;bar.style.width=w+'%'};
 try{API.C={};step('Sunucuya bağlanılıyor',15);
  if(acc.type==='xt'){ACC=acc;acc.ui=await API.login();step('Kategoriler yükleniyor',55);await Promise.all(['live','vod','series'].map(k=>API.cats(k).catch(()=>[])))}
  else{ACC=acc;step('Liste indiriliyor',40);await M3U.load(acc.url);step('Liste düzenleniyor',85)}
  save('rg-acc',ACC);step('Hazır',100);setTimeout(()=>{pr.classList.remove('on');bar.style.width='0';startApp()},250)}
 catch(e){pr.classList.remove('on');bar.style.width='0';$('#lerr').textContent=e.message;LOG.add('warn','Giriş başarısız: '+e.message,{tip:acc.type});if(!PAIR.code)PAIR.start();if(!load('rg-acc',null))ACC=null;else ACC=load('rg-acc',null);focus($('[data-act=login]'))}}

/* LG: geliştirici modu süresini sormadan uzat (en çok 1000 saat; dolarsa TV, Developer Mode ile kurulan Ragnar'ı siler).
   Dev Manager'daki "Renew session" düğmesinin yaptığı gibi Developer Mode uygulaması extend=true ile açılır, birkaç saniye sonra Ragnar geri getirilir.
   İki haftada bir, yalnızca açılışta ve bir şey oynatılmıyorken. Samsung'da hiç çalışmaz. */
const DEVX={every:14*864e5,
 luna(uri,p){return new Promise((ok,no)=>{let done=0;try{const B=window.PalmServiceBridge;if(!B)return no(new Error('PalmServiceBridge yok'));const b=new B();DEVX.b=b;
   b.onservicecallback=r=>{if(done)return;done=1;let j={};try{j=JSON.parse(r)}catch(e){}ok(j)};b.call(uri,JSON.stringify(p||{}));setTimeout(()=>{if(!done){done=1;ok({returnValue:null,timeout:true})}},6000)}catch(e){no(e)}})},
 self(){const w=window.webOSSystem||window.PalmSystem||{};return String(w.identifier||w.appId||'com.cudapps.ragnar').split(' ')[0]||'com.cudapps.ragnar'},
 async run(force){if(!isLG)return;const last=load('rg-devx',0)||0;if(!force&&Date.now()-last<this.every)return;if(PL||scr==='player'||scr==='live')return;
  save('rg-devx',Date.now());const me=this.self();
  try{const r=await this.luna('luna://com.webos.applicationManager/launch',{id:'com.palmdts.devmode',params:{extend:true}});
   LOG.add('info','LG geliştirici modu uzatma isteği',{sonuc:r.returnValue===true?'ok':r.timeout?'yanıt yok':'hata',hata:r.errorText||undefined});
   if(r.returnValue===false){save('rg-devx',last);return}
   setTimeout(()=>{this.luna('luna://com.webos.applicationManager/launch',{id:me}).then(x=>LOG.add('info','LG: Ragnar öne getirildi',{sonuc:x.returnValue===true?'ok':'hata',hata:x.errorText||undefined})).catch(()=>{})},4000)}
  catch(e){save('rg-devx',last);LOG.add('warn','LG geliştirici modu uzatılamadı: '+e.message,{})}}};
function startApp(){if(isLG)setTimeout(()=>DEVX.run(),3000);setTimeout(()=>{try{wtPull()}catch(e){}},2500);go('app');nav=[];LOG.add('info','Uygulama açıldı',{model:LGDEV.modelName||undefined,webos:LGDEV.platformVersion||LGDEV.sdkVersion||undefined,kaynak:APPSRC,tip:ACC.type,ekran:innerWidth+'x'+innerHeight});if(ACC.ui&&+ACC.ui.exp_date){const dl=Math.ceil((+ACC.ui.exp_date*1000-Date.now())/864e5);if(dl<=14)setTimeout(()=>toast('Aboneliğin bitmek üzere',`${dl} gün kaldı.`),1500)}
 if(PROFS.length>1&&!ST.noAsk)return render('who');if(ST.start===1&&ST.lastCh){render('tv');openLive(reg(ST.lastCh),[ST.lastCh])}else render('home')}


/* =========================================================
   TELEFONLA EŞLEŞTİRME (Supabase + GitHub Pages)
   ========================================================= */
const HELM='<path fill="#e0a028" d="M95 10C66 14 44 40 38 86L36 104L95 113Z"/><path fill="#c98a1c" d="M105 10C134 14 156 40 162 86L164 104L105 113Z"/><path fill="#f2b84a" d="M96 3L104 3L109 113L104 160L100 170L96 160L91 113Z"/><g><path fill="#e0a028" d="M35 109L90 119L90 137L75 147L49 142L35 127Z"/><path fill="#000" d="M49 121L88 130L83 137L54 130Z"/></g><g><path fill="#c98a1c" d="M165 109L110 119L110 137L125 147L151 142L165 127Z"/><path fill="#000" d="M151 121L112 130L117 137L146 130Z"/></g><path fill="#e0a028" d="M33 131L49 146L57 198L51 208L39 186L31 147Z"/><path fill="#c98a1c" d="M167 131L151 146L143 198L149 208L161 186L169 147Z"/><path fill="#f2b84a" d="M62 157L90 148L100 157L110 148L138 157L129 180L110 164L100 170L90 164L71 180Z"/><path fill="#e0a028" d="M59 173L76 171L81 228L68 240Z"/><path fill="#e0a028" d="M80 174L92 176L94 252L83 239Z"/><path fill="#f2b84a" d="M96 177L104 177L104 258L100 268L96 258Z"/><path fill="#c98a1c" d="M108 176L120 174L117 239L106 252Z"/><path fill="#c98a1c" d="M124 171L141 173L132 240L119 228Z"/>';
/* açılış: RAGNAR ve slogan, doğru yazı tipi inene kadar bekler (en fazla 1,5 sn); yazı tipi sonradan değişmez */
(()=>{const sp=document.getElementById('splash');if(!sp||!document.fonts||!document.fonts.load)return;sp.classList.add('fw');const done=()=>sp.classList.remove('fw');
 Promise.all([document.fonts.load('600 56px Oswald','RAGNAR'),document.fonts.load('700 13px Manrope','NEW GENERATION TV'),document.fonts.load('700 18px Inter','Ağıl Şİ'),document.fonts.load('400 14px Inter','Ağıl'),document.fonts.load('800 34px "Fraunces CUD"','cudlabs')]).then(done,done);setTimeout(done,1500)})();
const APPBASE=((document.currentScript&&document.currentScript.src)||'').replace(/js\/app\.js.*$/,'');
function needQR(cb){if(window.qrcode)return cb();const sc=document.createElement('script');sc.src=APPBASE+'js/qr.js';sc.onload=()=>cb();sc.onerror=()=>cb();document.head.appendChild(sc)}
function qrSvg(text){const q=qrcode(0,'H');q.addData(text);q.make();const n=q.getModuleCount(),L=Math.round(n*.26),o=(n-L)/2;let d='';
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c} ${r}h1v1h-1z`;
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}" fill="#0a0d12"/><rect x="${o-.6}" y="${o-.6}" width="${L+1.2}" height="${L+1.2}" rx="${L*.22}" fill="#fff"/><rect x="${o}" y="${o}" width="${L}" height="${L}" rx="${L*.18}" fill="#0a0d12"/><svg x="${o+L*.14}" y="${o+L*.08}" width="${L*.72}" height="${L*.84}" viewBox="0 0 200 270" shape-rendering="geometricPrecision">${HELM}</svg></svg>`}
const CFG=window.RAGNAR_CONFIG||{};
/* eşleştirme sayfası cudlabs.com'a taşındı; TV'deki kurulu config eski GitHub adresini taşısa da yenisi kullanılır */
if(!CFG.pairPage||/ceude\.github\.io\/ragnar-pair/i.test(CFG.pairPage))CFG.pairPage='https://cudlabs.com/ragnar/pair/';
const PAIR={code:null,secret:null,t:null,exp:0,
 ok(){return!!(CFG.supabaseUrl&&CFG.supabaseAnonKey&&CFG.pairPage)},
 async rpc(fn,body){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(`${CFG.supabaseUrl.replace(/\/+$/,'')}/rest/v1/rpc/${fn}`,{method:'POST',signal:c.signal,headers:Object.assign({apikey:CFG.supabaseAnonKey,'Content-Type':'application/json'},/^eyJ/.test(CFG.supabaseAnonKey)?{Authorization:'Bearer '+CFG.supabaseAnonKey}:{}),body:JSON.stringify(body)});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}},
 rnd(n){const a=new Uint8Array(n);crypto.getRandomValues(a);return a},
 async start(){this.stop();if(!this.ok()){$('#pair').style.display=$('#lor').style.display='none';return}$('#pair').style.display=$('#lor').style.display='';
  const n=new Uint32Array(this.rnd(4).buffer)[0],code=String(100000+n%900000),secret=[...this.rnd(18)].map(b=>b.toString(16).padStart(2,'0')).join('');
  let created=false;try{created=await this.rpc('ragnar_pair_create',{p_code:code,p_secret:secret})}catch(e){$('#pcode').textContent='––– –––';$('#qr').style.visibility='hidden';$('#pinfo').textContent='Eşleştirme şu an kullanılamıyor. Bilgilerini soldan girebilirsin.';this.t=setTimeout(()=>scr==='login'&&this.start(),30000);return}
  if(scr!=='login')return;if(!created){this.t=setTimeout(()=>this.start(),400);return}
  this.code=code;this.secret=secret;this.exp=Date.now()+9.5*60000;const base=CFG.pairPage.replace(/\/?$/,'/'),url=`${base}?c=${code}`;
  $('#pcode').textContent=code.slice(0,3)+' '+code.slice(3);
  $('#pinfo').innerHTML=`Kamera okumazsa <span id="purl">${esc(base.replace(/^https?:\/\//,'').replace(/\/$/,''))}</span> adresine gir, bu kodu yaz:`;
  $('#qr').style.visibility='hidden';needQR(()=>{try{$('#qr').innerHTML=qrSvg(url);$('#qr').style.visibility=''}catch(e){}});
  this.poll()},
 poll(){clearTimeout(this.t);this.t=setTimeout(async()=>{if(scr!=='login'||!this.code)return;if(Date.now()>this.exp)return this.start();
  let p=null;try{p=await this.rpc('ragnar_pair_take',{p_code:this.code,p_secret:this.secret})}catch(e){}
  if(!p||scr!=='login')return this.poll();this.stop();let o={};try{o=JSON.parse(p)}catch(e){}
  $('#in1').value=o.a||'';$('#in2').value=o.u||'';$('#in3').value=o.p||'';let acc;
  try{acc=parseLogin(o.a||'',o.u||'',o.p||'')}catch(e){$('#lerr').textContent='Telefondan gelen bilgi eksikti, tekrar dene.';return this.start()}
  $('#pinfo').textContent='Bilgiler telefondan geldi, liste yükleniyor.';doLogin(acc)},3000)},
 stop(){clearTimeout(this.t);this.t=null;this.code=null}};


/* =========================================================
   HATA RAPORLAMA (Supabase'e, şifreler gizlenerek)
   ========================================================= */
const APPV=(window.RAGNAR_REMOTE&&window.RAGNAR_REMOTE.version)||'1.0.0',APPSRC=window.RAGNAR_SOURCE||'yerel';
const DEV=(()=>{let d=load('rg-dev',null);if(!d){d=Math.random().toString(36).slice(2,8).toUpperCase();save('rg-dev',d)}return d})();
/* ÖZEL ÖZELLİKLER (ESPN verisi, Takımım, İstatistikler, Stadyuma giriş, Tahmin ligi, şehir kameraları): yalnız izinli cihaz kodlarında açılır.
   Liste Supabase'de (ragnar_pro tablosu, supabase/ozel.sql); sunucuya ulaşılamazsa son bilinen değer, hiç bilinmiyorsa kapalı. */
const GATE={seed:['1LDQ1Y','3E8ZIR'],v:load('rg-pro',null),bad:new Set(['team','teams','teampick','cl','cities','cityc']),
 on(){return this.seed.indexOf(DEV)>=0||!!(this.v&&this.v.d===DEV&&this.v.on)},
 async refresh(){if(!PAIR.ok())return;try{const r=await PAIR.rpc('ragnar_pro_get',{p_device:DEV});if(typeof r!=='boolean')return;const was=this.on();this.v={d:DEV,on:r};save('rg-pro',this.v);if(was!==this.on())this.changed();if(this.on()){const k=await PAIR.rpc('ragnar_os_key',{p_device:DEV});if(typeof k==='string'&&k){OS_KEY=k;save('rg-osk',k)}}else if(OS_KEY){OS_KEY='';save('rg-osk','')}}catch(e){}},
 changed(){try{if(scr==='app'){drawSide();if(!this.on()&&this.bad.has(cv))render('home',null,false)}}catch(e){}}};
const PRO=()=>GATE.on();
/*I18N-BEGIN*/
const I18N=(()=>{
const DICT={"en":{"Ana sayfa":"Home","Diziler":"Series","Filmler":"Movies","Canlı TV":"Live TV","Radyo":"Radio","Ambiyans":"Ambience","Ayarlar":"Settings","Ara":"Search","Takımım":"My team","Profilim":"My profile","Profili değiştir":"Switch profile","Profilim · Profili değiştir":"My profile · Switch profile","Profiller":"Profiles","Profilleri yönet":"Manage profiles","Profil adı":"Profile name","Profil:":"Profile:","Yeni profil":"New profile","Çocuk profili":"Kids profile","Çocuk":"Kids","çocuk":"kids","Bir profil seçin":"Choose a profile","Kim izliyor?":"Who's watching?","Açılışta \"Kim izliyor?\" sorulsun":"Ask \"Who's watching?\" at startup","Seçtiğin avatar profil seçiminde ve menüde görünür.":"Your avatar appears on the profile screen and in the menu.","Her profilin kendi izleme geçmişi, favorileri, listesi ve varsayılan ses ve altyazı dili var. Liste ve kategori düzeni ortak.":"Each profile has its own watch history, favorites, list and default audio and subtitle language. The list and category layout are shared.","Önce bir ad yaz":"Enter a name first","için avatar":"avatar for","Merhaba,":"Hello,","Ben":"Me","Evet":"Yes","Hayır":"No","Tamam":"OK","Onayla":"Confirm","Vazgeç":"Cancel","Kapat":"Close","Kaydet":"Save","Sil":"Delete","Temizle":"Clear","Sıfırla":"Reset","Yenile":"Refresh","Düzelt":"Fix","Doldur":"Fill","Durdur":"Stop","Oynat":"Play","Seç":"Select","İzle":"Watch","Devam":"Continue","Devam et":"Continue","Devam et ·":"Continue ·","Baştan izle":"Watch from start","İzlemeye devam et":"Continue watching","İzlemeye devam et ·":"Continue watching ·","Devam ettiklerim":"Continue watching","Kaldığın yerden devam":"Resume where you left off","noktasında kalmıştın.":"You stopped here.","Yarım kaldı,":"Unfinished,","Başladı":"Started","Bitti":"Ended","Bitiş":"End","Bitirilen diziler":"Finished series","İzlendi":"Watched","İzledim":"Watched","İzledim · kaldır":"Watched · remove","İzlendi olarak işaretlendi":"Marked as watched","İzlendi işareti kaldırıldı":"Watched mark removed","İzlendi işaretini kaldır":"Remove watched mark","Önceki bölümler de işaretlendi.":"Earlier episodes were marked too.","Sonraki bölümlerin işareti de kalktı.":"Marks on later episodes were removed too.","İzlenen filmler":"Watched movies","Yeni eklenenler":"Recently added","Yeni eklenenleri getir ›":"Load recently added ›","Yeni eklenenler hesaplandı":"Recently added calculated","Öne çıkan dizi":"Featured series","Öne çıkan film":"Featured movie","Senin için öneriler":"Recommended for you","Tümü":"All","Tümü (":"All (","Tümünü gör":"See all","Daha fazla bölüm":"More episodes","Diğer":"Other","Dizi":"Series","Film":"Movie","Dizi kategorileri":"Series categories","Film kategorileri":"Movie categories","Kanal kategorileri":"Channel categories","Kategoriler":"Categories","Kategori":"Category","Kategoriler yükleniyor":"Loading categories","Kategorileri düzenle":"Edit categories","Kanallar":"Channels","Kanal":"Channel","Kanallarda ara":"Search channels","Kanalından":"from channel","Kanal ayarları":"Channel settings","Tüm kanallar":"All channels","Favoriler":"Favorites","Favoriler ve tüm kanallar":"Favorites and all channels","Favori kanal":"Favorite channel","Favori değil":"Not a favorite","Favorilerde":"In favorites","Favorilere ekle":"Add to favorites","Favorilere eklendi":"Added to favorites","Favorilerden çıkar":"Remove from favorites","Favorilerden çıkarıldı":"Removed from favorites","Listem":"My list","Listemde":"In my list","Listeme ekle":"Add to my list","Listede ·":"In list ·","Listeyi değiştir":"Change playlist","Listeyi yenile":"Refresh playlist","Liste düzenleniyor":"Organizing playlist","Liste indiriliyor":"Downloading playlist","Liste aramaya hazırlanıyor. Büyük listelerde bu ilk seferde biraz sürebilir.":"Preparing the playlist for search. This can take a while the first time for large playlists.","Liste çok uzun sürede indi, tekrar dene":"The playlist took too long to download, try again","Liste indirilemedi (HTTP":"Playlist could not be downloaded (HTTP","Listeye ulaşılamadı. Linki kontrol et.":"Could not reach the playlist. Check the link.","Bilgiler telefondan geldi, liste yükleniyor.":"Details received from your phone, loading playlist.","Giriş yap":"Sign in","Giriş yapılıyor…":"Signing in…","Giriş yapılamadı.":"Could not sign in.","Giriş başarısız:":"Sign-in failed:","Çıkış yap":"Sign out","Kullanıcı adı":"Username","Şifre":"Password","Kullanıcı adı veya şifre hatalı":"Wrong username or password","Kullanıcı adı ya da şifre yanlış.":"Wrong username or password.","Kullanıcı adı en az 2, şifre en az 6 karakter olmalı.":"Username must be at least 2 and password at least 6 characters.","Bilgileri kontrol edip tekrar giriş yap.":"Check your details and sign in again.","Telefonla giriş":"Sign in with phone","Telefondan giriş geldi, bağlanıyor…":"Sign-in received from your phone, connecting…","Telefondan gelen bilgi okunamadı, tekrar dene.":"Could not read the details from your phone, try again.","Eşleştirme şu an kullanılamıyor. Bilgilerini soldan girebilirsin.":"Pairing is unavailable right now. You can enter your details on the left.","Telefonla giriş şu an kullanılamıyor. Soldan girebilirsin.":"Phone sign-in is unavailable right now. You can sign in on the left.","Kod alınıyor…":"Getting code…","Kod alınamadı, tekrar deneniyor…":"Could not get a code, retrying…","Kodun süresi doldu, yenisi alınıyor…":"The code expired, getting a new one…","Televizyon kodu":"TV code","Cihaz kodu:":"Device code:","Kamera okumazsa":"If the camera can't read it","Bu adresi dene":"Try this address","adresine gir, bu kodu yaz.":"go to this address and enter this code.","adresine gir, bu kodu yaz:":"go to this address and enter this code:","adresine girip televizyon kodunu yaz.":"go to this address and enter the TV code.","Bağlanamadı, tekrar dene.":"Could not connect, try again.","Hesabının şifresini gir (listeyi eklerken kullandığın şifre). Doğruysa PIN sıfırlanır ve yenisini belirlersin.":"Enter your account password (the one you used when adding the list). If correct, the PIN is reset and you can set a new one.","PIN değiştirildi":"PIN changed","PIN hatalı, tekrar dene":"Wrong PIN, try again","PIN kodunu değiştir":"Change PIN","PIN'i sıfırla":"Reset PIN","Ebeveyn kilidi":"Parental lock","Açık: yetişkin kategoriler":"On: adult categories","Gizlediğin kategoriler listede, aramada ve kanal geçişinde görünmez. Yetişkin kategoriler otomatik algılanır ve PIN ile korunur.":"Categories you hide won't appear in lists, search or channel switching. Adult categories are detected automatically and protected with a PIN.","Gizle":"Hide","Gizli":"Hidden","Göster":"Show","Görünür":"Visible","Yetişkin":"Adult","yetişkin":"adult","Varsayılan ses":"Default audio","Varsayılan altyazı":"Default subtitle","Türkçe dublaj":"Turkish dub","Orijinal dil":"Original language","Oynatıcı tamponu":"Player buffer","Dengeli":"Balanced","Güçlü, takılmaya karşı":"Strong, anti-stutter","Hızlı kanal geçişi":"Fast channel switching","Açılışta":"At startup","Son izlenen kanal":"Last watched channel","Kanal önizleme (2 bağlantı hakkı gerekir)":"Channel preview (needs 2 connections)","Kanal ve kategori adlarını temizle":"Clean up channel and category names","Saat":"Clock","Rehber saat düzeltmesi":"Guide time correction","Yok":"None","saat":"h","Ambient: boşta kalınca aç":"Ambient: start when idle","5 dakika sonra":"After 5 minutes","10 dakika sonra":"After 10 minutes","Yumuşak kaydırma":"Smooth scrolling","Açılış sesi":"Startup sound","Hata raporlarını gönder":"Send error reports","Açık":"On","Kapalı":"Off","Takımımın maçı başlarken haber ver":"Notify me when my team's match starts","Altyazı çevirisi (DeepL)":"Subtitle translation (DeepL)","Dil":"Language","Otomatik":"Automatic","Sorun bildirmek için ›":"Report a problem ›","Bir sorun olduğunda bu ekranın fotoğrafını göndermen yeterli. Sürüm":"If something goes wrong, just send a photo of this screen. Version","Son hatalar":"Recent errors","Son güncelleme":"Last update","Güncelleme":"Update","Güncelleniyor…":"Updating…","Yeni sürüm yükleniyor.":"Loading the new version.","Yeni sürüme geçiliyor:":"Switching to the new version:","Depolama temizlendi":"Storage cleared","Aboneliğimi yenile":"Renew my subscription","Aboneliğini uzat":"Extend your subscription","Aboneliğin yarın bitiyor":"Your subscription ends tomorrow","Aboneliğinin süresi doldu":"Your subscription has expired","Aboneliğin uzatıldı":"Your subscription was extended","Abonelik uzatıldı":"Subscription extended","Abonelik bitiş tarihi bilinmiyor.":"Subscription end date unknown.","Uzat":"Extend","RAGNAR · 1 yıllık":"RAGNAR · 1 year","Uzatırsan aboneliğine 1 yıl eklenir.":"Extending adds 1 year to your subscription.","· Uzatırsan kalan sürenin üstüne 1 yıl eklenir":"· Extending adds 1 year on top of the remaining time","İzlemeye devam etmek için aboneliğini 1 yıl uzat.":"Extend your subscription by 1 year to keep watching.","Sitede gördüğün kodun bu ekrandaki kodla aynı olduğundan emin ol. Ödeme tamamlanınca bu ekran kendiliğinden kapanır.":"Make sure the code you see on the website matches the code on this screen. This screen closes by itself once payment is complete.","boyunca geçerli. Kod değişirse sitede yeni kodu gir.":"is valid for. If the code changes, enter the new code on the website.","Ödeme henüz görünmüyor. Ödeme bittiyse birkaç saniye sonra tekrar dene.":"Payment not visible yet. If you have paid, try again in a few seconds.","Ödeme sistemi şu an kullanılamıyor.":"The payment system is unavailable right now.","bas. 30 saniye bekleniyor…":"press. Waiting 30 seconds…","Yeni bitiş:":"New end date:","Ara: dizi, film, kanal":"Search: series, movie, channel","Aranıyor…":"Searching…","Sonuç":"Result","Sonuç bulunamadı":"No results found","Bunu mu aradın?":"Did you mean this?","Bu listede bu numara yok":"This number isn't in your playlist","Radyo ara":"Search radio","Canlı radyo":"Live radio","İnternet radyoları":"Internet radio","Canlı · tam ekran":"Live · full screen","Işıkla radyo":"Radio with lights","Işıkla radyo bitti":"Radio with lights ended","Radyo sesi kesildi, yeniden başlatılıyor":"Radio audio dropped, restarting","Ülkelere göre canlı radyolar. Sağlayıcında radyo varsa onlar, yoksa ücretsiz internet radyoları (Radio Browser) listelenir.":"Live radio by country. If your provider has radio channels they are listed, otherwise free internet radio stations (Radio Browser).","Spor":"Sports","Haber ve sohbet":"News and talk","Caz":"Jazz","Dans":"Dance","Klasik":"Classical","Türkü ve halk":"Turkish folk","Arabesk":"Arabesk","Dini":"Religious","Nostalji":"Nostalgia","Balkanlar":"Balkans","Rock":"Rock","Pop":"Pop","Rap":"Rap","Şimdi canlı":"Live now","Şu an:":"Now:","Sıradaki":"Next","Sıradaki bölüm":"Next episode","· Sıradaki bölüm":"· Next episode","Sıradaki bölüm: S":"Next episode: S","Son bölüm":"Last episode","İlk bölüm":"First episode","Bölüm":"Episode","· Bölüm":"· Episode",". Bölüm":". Episode","Bölümler":"Episodes","Bölümler yüklenmedi":"Episodes did not load","Sezon":"Season",". Sezon":". Season","Ayrıntılar":"Details","Yönetmen:":"Director:","Oyuncu kadrosu:":"Cast:","TV rehberi":"TV guide","Rehber saatleri":"Guide times","Program bilgisi yok":"No programme info","Program bilgisi yükleniyor…":"Loading programme info…","Rehber saat kayması fark edildi":"Guide time offset detected","Bugün":"Today","Yarın":"Tomorrow","Yukarı":"Higher","Alt":"Bottom","Üst":"Top","üstte":"at top","Ses":"Audio","Altyazı":"Subtitles","altyazı":"subtitles","Ses ve altyazı":"Audio and subtitles","Altyazı dilleri:":"Subtitle languages:","Altyazı dilleri dosyadan okundu":"Subtitle languages read from the file","altyazı dilleri tanınıyor":"subtitle languages detected","Altyazı DeepL ile çevrildi":"Subtitles translated with DeepL","Altyazı aranamadı:":"Could not search subtitles:","Altyazı dosyası indirilemedi":"Subtitle file could not be downloaded","Altyazı dosyası okunamadı":"Subtitle file could not be read","Altyazı indirilemedi:":"Subtitle could not be downloaded:","altyazı (internet)":"subtitles (online)","altyazı (makine çevirisi)":"subtitles (machine translation)","altyazı ara":"search subtitles","altyazı internetten eklendi":"subtitles added from the internet","altyazı kapalı":"subtitles off","altyazı parçası yok":"no subtitle track","MP4 altyazı parçası yok":"No MP4 subtitle track","İnternetten altyazı":"Subtitles from the internet","İnternette altyazı arandı":"Searched the internet for subtitles","İnternette altyazı yok":"No subtitles online","İnternetten · 1080p ve üstü":"Online · 1080p and above","İngilizce yedek altyazı bulundu":"English fallback subtitles found","İkinci altyazı":"Second subtitle","İkinci altyazı:":"Second subtitle:","İkinci altyazı açıldı":"Second subtitle on","İkinci altyazı kapalı":"Second subtitle off","İkinci altyazı açılamadı":"Could not open the second subtitle","İkinci altyazı birinciyle eşitlendi":"Second subtitle synced to the first","İkinci altyazı birinciyle eşitlendi (":"Second subtitle synced to the first (","İkinci altyazı eşitlenemedi":"Could not sync the second subtitle","İkinci altyazı otomatik eşitlenemedi, elle ayarla":"Could not sync the second subtitle automatically, adjust it manually","İkinci altyazı dosyası seçildi":"Second subtitle file selected","İkinci altyazı ekranda görünürken tekrar dene.":"Try again while the second subtitle is on screen.","ikinci altyazı bulunamadı":"second subtitle not found","Birinciyle eşitle":"Sync to the first","İki altyazı birlikte: ikinci altyazı internetten gelir, sarı renkte birincinin hemen üstünde durur. Seçim bu dizi ya da film için hatırlanır.":"Two subtitles together: the second comes from the internet, appears in yellow just above the first. Your choice is remembered for this series or movie.","Bilinmeyen dil":"Unknown language","Yayında tek ses var":"Single audio track","Yayının kendi dilinde konuşmanın birebir dökümü olan dosyalar öne alınır.":"Files that are an exact transcript of the speech in the video's own language are listed first.","Altyazı sayısı tutmadı":"Subtitle count didn't match","Türkçe":"Turkish","İngilizce":"English","Almanca":"German","Fransızca":"French","İspanyolca":"Spanish","İtalyanca":"Italian","Rusça":"Russian","Arapça":"Arabic","Korece":"Korean","Japonca":"Japanese","Kürtçe":"Kurdish","İsveççe":"Swedish","Çevriliyor…":"Translating…","Çevriliyor… %":"Translating… %","Çeviri yapılamadı:":"Could not translate:","Türkçeye çevir":"Translate to Turkish","İngilizceyi Türkçeye çevir":"Translate English to Turkish","İngilizce altyazı Türkçeye çevriliyor…":"Translating English subtitles to Turkish…","İngilizce altyazıyı makine çevirisiyle Türkçeye çevirmek için önce DeepL anahtarını bağla.":"Connect your DeepL key first to machine-translate English subtitles to Turkish.","Şu an DeepL makine çevirisi gösteriliyor. Bu dizinin sonraki bölümlerinde kendiliğinden çevrilir.":"DeepL machine translation is showing. It will be translated automatically for the next episodes of this series.","İngilizce altyazı DeepL ile Türkçeye çevrilir; bölüm başına birkaç saniye sürer.":"English subtitles are translated to Turkish with DeepL; it takes a few seconds per episode.","DeepL anahtarını bağla":"Connect DeepL key","DeepL makine çevirisi":"DeepL machine translation","Türkçe çeviri hazır (makine çevirisi)":"Turkish translation ready (machine translation)","Türkçe çeviri yüklendi":"Turkish translation loaded","Bağlı":"Connected","Bağlı değil":"Not connected","Bağlı değil · bağla ›":"Not connected · connect ›","Bağlı · anahtarı değiştir ›":"Connected · change key ›","Bu ay kalan çeviri hakkı:":"Translation quota left this month:","Bu ayki DeepL çeviri hakkı doldu":"This month's DeepL translation quota is used up","karakter. Altyazı panelinde \"İngilizceyi Türkçeye çevir\" seçeneği çıkacak.":"characters. A \"Translate English to Turkish\" option will appear in the subtitle panel.","Anahtar deneniyor…":"Trying key…","Kabuk:":"Shell:","Jeneriği atla":"Skip intro","Özeti atla":"Skip recap","Atla":"Skip","Sonraki bölüm":"Next episode","Önizleme açılamadı":"Preview could not be opened","Önizleme başlatıldı":"Preview started","OK ile tam ekran izle":"Press OK to watch full screen","Tam ekranda tekrar denenecek.":"Will retry in full screen.","Tam ·":"Full ·","Yükleniyor":"Loading","Yükleniyor…":"Loading…","yükleniyor…":"loading…","Yüklenemedi":"Failed to load","Arabelleğe alınıyor":"Buffering","Sunucuya bağlanılıyor":"Connecting to server","Yeniden bağlanılıyor":"Reconnecting","Bağlantı koptu, yeniden bağlanılıyor (":"Connection lost, reconnecting (","Kopan yayın geri geldi:":"Stream restored:","Yayın takıldı (":"Stream stalled (","Yayın takıldı ve yeniden bağlanılamadı. Biraz sonra tekrar dene.":"The stream stalled and could not reconnect. Try again in a moment.","Yayın kapatıldı.":"Stream closed.","Diğer yayın biçimi deneniyor":"Trying another stream format","Tekrar dene":"Try again","Biraz sonra tekrar dene.":"Try again in a moment.","Canlı yayın hatası (":"Live stream error (","Canlı yayın hatası":"Live stream error","Bu kanalda arşiv yok":"No archive on this channel","Bu kanalda geri sarma yok":"No rewind on this channel","Bu içerikte sarma yok":"Seeking isn't available for this content","Arşivden oynatılıyor":"Playing from archive","geçmiş: arşivden izle":"past: watch from archive","gelecek: hatırlat":"upcoming: remind me","Hatırlatıcı kuruldu":"Reminder set","Hatırlatıcı kaldırıldı":"Reminder removed","Sağlayıcının sunucusu şu an yanıt vermiyor":"The provider's server isn't responding right now","Sunucu bu içeriği şu an açamadı. İnternet bağlantını kontrol edip tekrar deneyebilirsin. (Kod:":"The server could not open this content right now. Check your internet connection and try again. (Code:","şu an açılamıyor. Kanal yayında olmayabilir ya da sunucu yoğun olabilir. (Kod:":"can't be opened right now. The channel may be off air or the server may be busy. (Code:","Sunucu hata verdi (HTTP":"Server error (HTTP","Sunucu isteği reddetti: HTTP":"The server rejected the request: HTTP","Sunucu zamanında yanıt vermedi":"The server did not respond in time","Sunucu şu an istekleri reddediyor. Yarım dakika bekleyip tekrar dene.":"The server is rejecting requests right now. Wait half a minute and try again.","Sunucudan geçersiz yanıt geldi":"Invalid response from the server","Sunucuya ulaşılamadı, biraz sonra tekrar dene.":"Could not reach the server, try again shortly.","Sunucuya ulaşılamadı. Adresi ve internet bağlantını kontrol et.":"Could not reach the server. Check the address and your internet connection.","Açılışta sağlayıcıya bağlanılamadı":"Could not connect to the provider at startup","İnternet bağlantısı yok":"No internet connection","Wi-Fi ya da kablo bağlantını kontrol et. Bağlantı gelince uygulama kaldığı yerden devam eder.":"Check your Wi-Fi or cable connection. The app continues where it left off once you're back online.","Bağlantı geri geldi":"Connection restored","Bu bölümün":"This episode's","Bu filmin":"This movie's","dosyası sağlayıcıda boş ya da bozuk":"file is empty or corrupted at your provider","Bu bölümün dosyası sağlayıcıda boş ya da bozuk. Sağlayıcına bildir.":"This episode's file is empty or corrupted at your provider. Tell your provider.","Bu filmin dosyası sağlayıcıda boş ya da bozuk. Sağlayıcına bildir.":"This movie's file is empty or corrupted at your provider. Tell your provider.","Film/dizi açılamadı:":"Could not open movie/series:","Başka dosya dene (":"Try another file (","dosya okunamadı":"file could not be read","dosya":"file",". dosya":". file","bilinmeyen hata":"unknown error","zaman aşımı":"timed out","ağ hatası":"network error","yanıt yok":"no response","Bu bölüm için jenerik bilgisi yok":"No intro info for this episode","Jenerik bilgisi bulundu":"Intro info found","Önizleme":"Preview","Geri":"Back","Sahneye git":"Go to scene","Takılma":"Stutter","Kutu":"Box","Sığdır":"Fit","Kırp":"Crop","Uzaklaştırma":"Zoom out","Renk":"Colour","Görüntü":"Picture","görüntü":"picture","Konum":"Position","Boyut":"Size","Küçük":"Small","Orta":"Medium","Büyük":"Large","Yarı saydam":"Translucent","Arka plan":"Background","Sarı":"Yellow","Beyaz":"White","Ambient açıldı":"Ambient started","Ambient görseli yüklenemedi":"Could not load ambient image","Tablolar":"Paintings","Afişler":"Posters","Bebek uyutma":"Baby sleep","Bebek uyutma: Hue %20 kırmızı":"Baby sleep: Hue 20% red","Bebek uyutmadan önceki ışıklara döner.":"Lights return to how they were before baby sleep.","Hue ışıkları":"Hue lights","Hue köprüsünü bağla":"Connect Hue bridge","Hue köprüsü bağlandı":"Hue bridge connected","Hue köprüsü bağlandı. Şimdi odanı seç.":"Hue bridge connected. Now choose your room.","Köprü aranıyor…":"Searching for bridge…","Köprü bulundu:":"Bridge found:","Şimdi köprünün üstündeki":"Now press the","yuvarlak düğmeye":"round button","Köprü otomatik bulunamadı. Köprünün IP adresini yaz (Hue uygulamasında Ayarlar → Köprüler → köprünün adı altında görünür).":"Bridge not found automatically. Enter the bridge's IP address (shown in the Hue app under Settings → Bridges → your bridge).","Düğmeye basılmadı ya da köprüye ulaşılamadı. Geri dönüp tekrar deneyebilirsin.":"The button wasn't pressed or the bridge couldn't be reached. Go back and try again.","Geçerli bir IP adresi yaz":"Enter a valid IP address","Köprüye ulaşılamıyor (":"Can't reach the bridge (","Oda":"Room","Önce oda seç":"Choose a room first","Odadaki lambalar kapalı ya da köprüye ulaşılamadı":"The room's lights are off or the bridge couldn't be reached","Önce Hue bağlantısını kur":"Set up the Hue connection first","Hue ışıkları bağlı değil. Önce bağlamak ister misin?":"Hue lights aren't connected. Connect them now?","Hue ışıkları %20 parlaklıkta kırmızıya ayarlansın mı?":"Set the Hue lights to red at 20% brightness?","Evet, kırmızı yap":"Yes, make it red","Işıklar eski hâline dönsün mü?":"Restore the lights to how they were?","Otomatik ışık":"Automatic lighting","Film ve dizide ışık seviyesi":"Light level for movies and series","Duraklatınca":"When paused","Değişmesin":"Don't change","Canlı TV'de de kıs":"Dim for live TV too","Ne zaman":"When","Her zaman":"Always","Sadece akşamları":"Evenings only","Akşam başlangıcı":"Evening starts","Her film ve bölümden önce sor":"Ask before every movie and episode","Şimdi dene":"Try now","5 saniye kıs, sonra geri getir ›":"Dim for 5 seconds, then restore ›","Sinema ışığı (ayrıntı sayfasında afişin rengi)":"Cinema light (poster colour on the details page)","Bağlantıyı kaldır":"Remove connection","Emin misin? Tekrar bas":"Are you sure? Press again","Film ve dizi başlayınca seçtiğin odanın ışıkları yavaşça kısılır.":"When a movie or series starts, the lights in your chosen room dim slowly.","Hue: ışıklar kısıldı":"Hue: lights dimmed","Hue: ışıklar eski hâline döndü":"Hue: lights restored","Hue: ışıklar kendi renginde kısıldı":"Hue: lights dimmed in their own colour","Beyaz gürültü":"White noise","Uyku zamanlayıcısı":"Sleep timer","Dünya şehirleri":"World cities","Şehir kameraları":"City cameras","Yenilenemedi:":"Could not refresh:","Hata raporları":"Error reports","Önceki açılışta hata":"Error at the previous startup","Uygulama açıldı":"App started","TV bellek uyarısı verdi, önbellekler boşaltıldı":"TV low-memory warning, caches cleared","Sanat görselleri açılamadı, düzen atlandı":"Art images could not be opened, layout skipped","Chicago Sanat Enstitüsü · kamu malı":"Art Institute of Chicago · public domain","Ermitaj Müzesi · kamu malı":"Hermitage Museum · public domain","▲ ▼ şehir, ◀ ▶ afiş ve tablolar":"▲ ▼ city, ◀ ▶ posters and paintings","◀ ▶ kamera, ▲ ▼ şehir":"◀ ▶ camera, ▲ ▼ city","Şömine, doğa, akvaryum gibi arka plan yayınları, ya da TV'yi saat, hava durumu, takvim ve sanat eserleriyle dekoratif bir ekrana çeviren RAGNAR Ambient.":"Background streams like fireplace, nature and aquarium, or RAGNAR Ambient, which turns the TV into a decorative display with clock, weather, calendar and artwork.","Tahmin ligi":"Prediction league","Stadyuma giriş":"Stadium entrance","Takım":"Team","Takımlarım":"My teams","Takımını seç":"Choose your team","Maç":"Match","Maçlar":"Matches","Gelecek maçlar":"Upcoming matches","Canlı maç bulundu":"Live match found","Hata":"Error","Yetişkin kategoriler":"Adult categories","Yeniden dene":"Retry","Değişiklikler kaydedildi":"Changes saved","dk kaldı":"min left","dk önce":"min ago","sa önce":"h ago","gün önce":"days ago","gün kaldı.":"days left.","gün kaldı":"days left","saniye ›":"seconds ›","saniye sonra otomatik başlayacak":"seconds until it starts automatically","saniye sonra kendiliğinden tekrar denenecek.":"seconds until it retries automatically.","sn içinde başlıyor":"s until it starts","son 7 gün":"last 7 days","son 7 gün ·":"last 7 days ·","son 7 gün · yükleniyor…":"last 7 days · loading…","· son 5":"· last 5","tam ·":"full ·","henüz ölçüm yok":"no measurements yet","arabellek 10 sn sürdü":"buffering took 10 s","canlı":"live","● Canlı":"● Live","CANLI ·":"LIVE ·","güncel":"current","hazır":"ready","Hazır":"Ready","açık":"on","kapalı":"off","süre doldu":"expired","kayıt":"recording","menü":"menu","cümle":"sentence","bölüm":"episode","ya da":"or","ve İngilizce":"and English","Defterim ·":"My notebook ·","Deftere eklendi":"Added to notebook","Deftere cümle eklendi":"Sentence added to notebook","Bu cümle zaten defterde":"This sentence is already in the notebook","Kaydedilecek cümle yok":"No sentence to save","Abonelik süresi dolmuş, ödeme ekranı açıldı":"Subscription expired, payment screen opened","Abonelik yenileme ekranı açıldı":"Subscription renewal screen opened","Abonelik ekranı (süre doldu)":"Subscription screen (expired)","Abonelik aktif değil (":"Subscription isn't active (","Bu adla bir sonuç yok. Farklı bir kelime dene.":"No results for that name. Try a different word.","Bu içerik için bulunamadı.":"Not found for this content.","Bu kategoride içerik yok.":"No content in this category.","Bu listede içerik yok.":"No content in this playlist.","Bu sezonda bölüm yok.":"No episodes in this season.","Bu ülke için radyo bulunamadı ya da internet radyo servisine ulaşılamadı.":"No radio found for this country, or the internet radio service couldn't be reached.","Listende ambiyans kanalı bulunamadı.":"No ambience channel found in your playlist.","Listende radyo yayını bulunamadı.":"No radio stream found in your playlist.","Son aramaları temizle":"Clear recent searches","PIN ile aç":"Unlock with PIN","İstemiyorum":"No thanks","Evet, eski hâline dönsün":"Yes, restore","Hayır, kırmızı kalsın":"No, keep it red","Akış türü":"Stream type","Bağlantı:":"Connection:","Şehir":"City","Geçersiz":"Invalid","Kayıtlı hata yok.":"No errors logged.","Boşluk":"Space","BÜYÜK HARF":"CAPS","Örnek: 192.168.1.20":"Example: 192.168.1.20","Bilgi alınamadı ›":"Couldn't get info ›","İndirme bağlantısı alınamadı":"Couldn't get the download link","RAGNAR ABONELİĞİ":"RAGNAR SUBSCRIPTION","Ödedim, kontrol et":"I've paid, check","Sadece ekranı karart":"Dim screen only","Hayır, sadece ekranı karart":"No, just dim the screen","Uygulamadan çık":"Exit app","Kaldır":"Remove","Gösterilen":"Shown","Son sonuçlar":"Recent results","(erken gösteriliyor)":"(showing early)","(işitme engelli)":"(hard of hearing)","(yalnız yabancı konuşmalar)":"(foreign speech only)","M3U listesi":"M3U playlist","Xtream hesabı":"Xtream account","Sürüm":"Version","(güncel)":"(up to date)","filmler":"movies","diziler":"series","kanallar":"channels","Bu listede film veya dizi bulunamadı. Sol menüden Canlı TV'ye geçebilirsin.":"No movies or series in this playlist. You can switch to Live TV from the left menu.","Filmlerde ara":"Search movies","Dizilerde ara":"Search series","Soldaki klavyeyle yazmaya başla; sonuçlar yazdıkça gelir.":"Start typing with the keyboard on the left; results appear as you type.","Film ya da dizi başlayınca seçtiğin odanın ışıkları yavaşça kısılır; duraklatınca biraz açılır, çıkınca izlemeden önceki hâline döner. Kapalı lambalar açılmaz.":"When a movie or series starts, the lights in your chosen room dim slowly; they brighten a little when paused and return to how they were when you leave. Lamps that are off are not turned on.","Kategori yok.":"No categories.","Almanya":"Germany","İngiltere":"United Kingdom","ABD":"USA","Fransa":"France","Hollanda":"Netherlands","Avusturya":"Austria","Azerbaycan":"Azerbaijan","Kıbrıs":"Cyprus","Türkiye":"Turkey","Yunanistan":"Greece","Rusya":"Russia","Polonya":"Poland","Romanya":"Romania","Bulgaristan":"Bulgaria","Arnavutluk":"Albania","Bosna":"Bosnia","Sırbistan":"Serbia","Hırvatistan":"Croatia","İsveç":"Sweden","Danimarka":"Denmark","Norveç":"Norway","Portekiz":"Portugal","İran":"Iran","İspanya":"Spain","İtalya":"Italy","Belçika":"Belgium","İsviçre":"Switzerland","Kanal numarası":"Channel number","PIN kodunu gir":"Enter PIN","Yeni PIN kodu":"New PIN","Listeni ekle ve izlemeye başla":"Add your playlist and start watching","Bilgilerini gir":"Enter your details","Bilgilerin yalnızca bu televizyonda saklanır.":"Your details are stored only on this TV.","Telefonla bağlan":"Connect with your phone","Sonraki bölüm ›":"Next episode ›","Jeneriği atla ›":"Skip intro ›","Diğer…":"Other…","Deftere ekle":"Add to notebook","Duraklatıldı":"Paused","Işıklar kısılsın mı?":"Dim the lights?","Hue ışıkları bu film ya da bölüm boyunca kısılır, çıkınca eski hâline döner.":"Hue lights dim for this movie or episode and return to normal when you leave.","Evet, kıs":"Yes, dim","Kaldığın yerden devam edilsin mi?":"Resume where you left off?","Baştan başla":"Start over","Şimdi izle":"Watch now","İptal":"Cancel","Oynatılamadı":"Couldn't play","Geri dön":"Go back","CH ↑↓ kanal · ↑↓ OK menü · ← → sar · Oynat/Duraklat durdurur · 0–9 numara":"CH ↑↓ channel · ↑↓ OK menu · ← → seek · Play/Pause stops · 0–9 number","Şimdi:":"Now:","Sonra:":"Next:","RAGNAR Ambient'i başlat":"Start RAGNAR Ambient","Önceki":"Previous","Rehber":"Guide","Yayın açılamadı":"Couldn't open the stream","Kanal listesi":"Channel list","PIN'i unuttum":"I forgot my PIN","Ragnar kapatılsın mı?":"Close Ragnar?","Uygulamadan çıkıp TV ana ekranına dönersin.":"You will exit the app and return to the TV home screen.","Kod":"Code","Çık":"Exit","İstatistikler":"Statistics","Kadrolar":"Line-ups","Telefonunla QR kodu okut ve açılan sayfaya DeepL hesabındaki API anahtarını yapıştır. Anahtar yalnızca bu televizyonda saklanır.":"Scan the QR code with your phone and paste the API key from your DeepL account into the page that opens. The key is stored only on this TV.","Sunucu adresi veya M3U linki":"Server address or M3U link","Kullanıcı adı (M3U için boş bırak)":"Username (leave empty for M3U)","Şifre (M3U için boş bırak)":"Password (leave empty for M3U)","Canlı yayında ileri sarma yok":"Can't skip forward in a live stream","Altyazı zamanlaması":"Subtitle timing","(geç gösteriliyor)":"(showing late)","− 5 sn":"− 5 s","+ 5 sn":"+ 5 s","− 0,5 sn":"− 0.5 s","+ 0,5 sn":"+ 0.5 s","Seçimlerin bu kanal için hatırlanır":"Your choices are remembered for this channel","Seçimlerin bu dizi için hatırlanır":"Your choices are remembered for this series","Seçimlerin bu film için hatırlanır":"Your choices are remembered for this movie","Varsayılan":"Default","Uygulama ya da TV kaynaklı değil; sağlayıcına bildir.":"This is not an app or TV problem; tell your provider.","Hue: lamba eski hâline dönmedi, tekrar deneniyor":"Hue: light did not return, retrying"}};
const LW=/[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]+/g,LC=/[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]/;
const PAT={en:[[/Varsayılan ses/g,'Default audio'],[/ ses\b/g,' audio'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Türkçe(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Turkish'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])İngilizce(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1English'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Almanca(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1German'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Fransızca(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1French'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])İspanyolca(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Spanish'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])İtalyanca(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Italian'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Rusça(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Russian'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Arapça(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Arabic'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Korece(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Korean'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Japonca(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Japanese'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Kürtçe(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Kurdish'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])İsveççe(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Swedish'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Portekizce(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Portuguese'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Hollandaca(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Dutch'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Yunanca(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Greek'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Farsça(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Persian'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Çince(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Chinese'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Hintçe(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Hindi'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Lehçe(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Polish'],[/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])Bilinmeyen dil(?![A-Za-zÇĞİÖŞÜçğıöşü])/g,'$1Unknown language'],[/Şu an: /g,'Now: '],[/(\d) sn\b/g,'$1 s'],[/\bSürüm /g,'Version '],[/(\d+) film\b/g,'$1 movies'],[/(\d+) dizi\b/g,'$1 series'],[/(\d+) kanal\b/g,'$1 channels'],[/(\d+)\. Sezon/g,'Season $1'],[/(\d+)\. Bölüm/g,'Episode $1'],[/\bSezon (\d+)/g,'Season $1'],[/\bBölüm (\d+)/g,'Episode $1'],[/(\d+) Sezon\b/g,'$1 seasons'],[/(\d+) Bölüm\b/g,'$1 episodes'],[/(\d+) dakika/g,'$1 min'],[/(\d+) gün kaldı/g,'$1 days left'],[/(\d+) dk kaldı/g,'$1 min left'],[/(\d+) gün önce/g,'$1 days ago'],[/(\d+) dk önce/g,'$1 min ago'],[/(\d+) sa önce/g,'$1 h ago'],[/(\d+) saniye/g,'$1 s'],[/Abonelik (.+) tarihine kadar, (\d+) days left\./,'Subscription valid until $1, $2 days left.']]};
const LOCS={en:'en-GB',tr:'tr-TR'};
const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,CANVAS:1,VIDEO:1,AUDIO:1};
const ATTR=['placeholder','title','aria-label'];
let L='tr',ex=new Map(),idx=new Map(),obs=null,cache=new Map(),orig=new WeakMap();
function pick(){const p=(typeof ST==='object'&&ST&&ST.lang)|0;if(p===1)return'tr';if(p===2)return'en';let n='';try{n=((navigator.languages&&navigator.languages[0])||navigator.language||'').toLowerCase().slice(0,2)}catch(e){}if(DICT[n])return n;return(!n||n==='tr')?'tr':'en'}
function build(){ex=new Map();idx=new Map();const d=DICT[L]||{};for(const k in d){const v=d[k];ex.set(k,v);const t=k.trim();if(t!==k)ex.set(t,v);if(k.length>=7){LW.lastIndex=0;const m=LW.exec(k);if(m){let a=idx.get(m[0]);if(!a){a=[];idx.set(m[0],a)}a.push({k,v,o:m.index})}}}}
function sub(s){let t=s;const P=PAT[L];if(P)for(let i=0;i<P.length;i++)t=t.replace(P[i][0],P[i][1]);
 const hits=[];LW.lastIndex=0;let m;while((m=LW.exec(t))){const c=idx.get(m[0]);if(!c)continue;for(let i=0;i<c.length;i++){const e=c[i],p=m.index-e.o;if(p<0||!t.startsWith(e.k,p))continue;const en=p+e.k.length;if(LC.test(e.k[e.k.length-1])&&en<t.length&&LC.test(t[en]))continue;hits.push([p,en,e.v,e.k.length])}}
 if(!hits.length)return t;hits.sort((a,b)=>b[3]-a[3]||a[0]-b[0]);const used=[];for(const h of hits){if(used.some(u=>h[0]<u[1]&&h[1]>u[0]))continue;used.push(h)}used.sort((a,b)=>a[0]-b[0]);let o='',i=0;for(const u of used){o+=t.slice(i,u[0])+u[2];i=u[1]}return o+t.slice(i)}
function tr(s){if(!s||L==='tr')return s;const c=cache.get(s);if(c!==undefined)return c;const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);if(!m[2])return s;let out;if(ex.has(m[2]))out=m[1]+ex.get(m[2])+m[3];else{const w=/^([‹›·•\s]*)([\s\S]*?)([‹›·•\s]*)$/.exec(s);if(w[2]&&w[2]!==m[2]&&ex.has(w[2]))out=w[1]+ex.get(w[2])+w[3];else out=sub(s)}if(s.length<160){if(cache.size>4000)cache.clear();cache.set(s,out)}return out}
function tn(n){const v=n.nodeValue,o=orig.get(n);if(o&&o.out===v)return;const r=tr(v);if(r!==v){orig.set(n,{src:v,out:r});n.nodeValue=r}}
function at(el){for(const a of ATTR){const v=el.getAttribute&&el.getAttribute(a);if(!v)continue;const k='_i'+a,o=el[k];if(o&&o.out===v)continue;const r=tr(v);if(r!==v){el[k]={src:v,out:r};el.setAttribute(a,r)}}}
function walk(root){if(!root)return;if(root.nodeType===3){tn(root);return}if(root.nodeType!==1)return;at(root);if(SKIP[root.tagName])return;const w=document.createTreeWalker(root,5);let n;while((n=w.nextNode())){if(n.nodeType===3)tn(n);else at(n)}}
function restore(root){const w=document.createTreeWalker(root,5);let n;while((n=w.nextNode())){if(n.nodeType===3){const o=orig.get(n);if(o&&o.out===n.nodeValue){n.nodeValue=o.src;orig.delete(n)}}else for(const a of ATTR){const k='_i'+a,o=n[k];if(o&&n.getAttribute(a)===o.out){n.setAttribute(a,o.src);n[k]=null}}}}
function on(){if(obs||!document.body)return;obs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')tn(m.target);else if(m.type==='attributes')at(m.target);else m.addedNodes.forEach(walk)}});obs.observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:ATTR})}
function set(){const nl=pick();if(obs){obs.disconnect();obs=null}if(L!=='tr'&&document.body)restore(document.body);L=nl;cache.clear();build();try{document.documentElement.lang=L}catch(e){}if(L!=='tr'&&document.body){walk(document.body);on()}}
return{set,tr,loc:()=>LOCS[L]||'tr-TR',get lang(){return L},langs:()=>Object.keys(DICT)}})();
/*I18N-END*/
/* =========================================================
   RAGNAR ABONELİĞİ: bitiş tarihi Supabase'de (ragnar_sub, supabase/abonelik.sql).
   Ödeme cudlabs.com/ragnar/payment sayfasında, TV'nin 60 dk geçerli 6 haneli koduyla.
   Sunucuya ulaşılamazsa hiçbir şey engellenmez; yalnız sunucu "süre doldu" derse açılışta ödeme ekranı çıkar.
   ========================================================= */
const SUB={exp:(load('rg-sub',null)||{}).exp||null,
 page(){return String(CFG.payPage||'https://cudlabs.com/ragnar/payment/').replace(/\/?$/,'/')},
 days(){return this.exp?Math.max(0,Math.ceil((this.exp-Date.now())/864e5)):null},
 txt(){const d=this.days();return d==null?'':d<=0?'Süre doldu':d===1?'Son gün':d+' gün kaldı'},
 date(){return this.exp?new Date(this.exp).toLocaleDateString(I18N.loc()):''},
 async refresh(){if(!PAIR.ok())return null;try{const r=await PAIR.rpc('ragnar_sub_get',{p_device:DEV});const t=Date.parse(r);if(r&&!isNaN(t)){this.exp=t;save('rg-sub',{exp:t,at:Date.now()});this.ui();return t}}catch(e){}return null},
 ui(){this.homeCard();$$('.sdl').forEach(x=>{x.textContent=this.txt();x.classList.toggle('low',this.days()!=null&&this.days()<=30)});const r=$('#subrs');if(r)r.textContent=this.exp?`${this.txt()} · ${this.date()} ›`:'Bilgi alınamadı ›'},
 /* 15 günden az kalınca ana sayfanın en üstünde kapatılamayan kart */
 cardOn(){const d=this.days();return d!=null&&d<15},
 cardIn(){const d=this.days();return`<div class="subc" data-f data-act="subrenew"><svg viewBox="16 4 168 262" aria-hidden="true">${HELM}</svg><div class="sct"><small>RAGNAR ABONELİĞİ</small><b>${d<=0?'Aboneliğinin süresi doldu':d===1?'Aboneliğin yarın bitiyor':`Aboneliğinin bitmesine ${d} gün kaldı`}</b><span>Bitiş ${this.date()} · Uzatırsan kalan sürenin üstüne 1 yıl eklenir</span></div><em class="scb">Uzat</em></div>`},
 card(){return this.cardOn()?`<div class="row" id="sday">${this.cardIn()}</div>`:''},
 homeCard(){const h=$('#hrows');if(cv!=='home'||!h)return;const ex=$('#sday'),on=this.cardOn();
  if(on&&!ex)h.insertAdjacentHTML('afterbegin',this.card());else if(!on&&ex){const f=cur&&ex.contains(cur);ex.remove();if(f)focus($('#view [data-f]'))}else if(on&&ex){const f=cur&&ex.contains(cur);ex.innerHTML=this.cardIn();if(f)focus(ex.querySelector('[data-f]'))}},
 async boot(){const t=await this.refresh();if(t&&t<=Date.now()){LOG.add('info','Abonelik süresi dolmuş, ödeme ekranı açıldı',{bitis:new Date(t).toISOString().slice(0,10)});const w=()=>performance.now()<4000?setTimeout(w,300):SUBP.start(true);w()}}};
const SUBP={on:false,force:false,cexp:0,code:null,t:null,tc:null,tk:null,back:null,exp0:0,
 el(){let o=$('#sov');if(!o){o=document.createElement('div');o.id='sov';$('#stage').appendChild(o)}return o},
 start(force){if(this.on){if(force&&!this.force){this.force=true;this.draw();this.focus()}return}this.on=true;this.force=!!force;this.back=cur;this.exp0=SUB.exp||0;this.code=null;
  this.draw();this.el().classList.add('on');this.focus();this.newCode();this.poll();LOG.add('info',force?'Abonelik ekranı (süre doldu)':'Abonelik yenileme ekranı açıldı',{kalan:SUB.days()})},
 focus(){const f=$('#sov [data-f]');if(f)focus(f)},
 draw(){const f=this.force,host=SUB.page().replace(/^https?:\/\//,'').replace(/\/$/,'');
  this.el().innerHTML=`<div class="sob"><div class="sol"><svg viewBox="16 4 168 262" aria-hidden="true">${HELM}</svg><span>RAGNAR</span></div>
  <h3>${f?'Aboneliğinin süresi doldu':'Aboneliğini uzat'}</h3>
  <p>${f?'İzlemeye devam etmek için aboneliğini 1 yıl uzat.':SUB.exp?`Aboneliğin ${SUB.date()} tarihine kadar (${SUB.txt().toLocaleLowerCase('tr-TR')}). Uzatırsan kalan sürenin üstüne 1 yıl eklenir.`:'Uzatırsan aboneliğine 1 yıl eklenir.'} Telefonunla QR kodu okut ya da <b>${esc(host)}</b> adresine girip televizyon kodunu yaz.</p>
  <div class="kq"><div id="sqr"></div><div class="kc"><small>Televizyon kodu</small><b id="scode">––– –––</b><span id="sst">Kod alınıyor…</span></div></div>
  <p class="son">Sitede gördüğün kodun bu ekrandaki kodla aynı olduğundan emin ol. Ödeme tamamlanınca bu ekran kendiliğinden kapanır.</p>
  <div class="bt">${f?'<div class="btn pri" data-f data-act="subchk">Ödedim, kontrol et</div><div class="btn" data-f data-act="quit">Uygulamadan çık</div>':'<div class="btn" data-f data-act="subclose">Kapat</div>'}</div></div>`;
  if(this.code)this.show()},
 async newCode(){clearTimeout(this.tc);if(!this.on)return;if(!PAIR.ok()){$('#sst').textContent='Ödeme sistemi şu an kullanılamıyor.';return}
  for(let i=0;i<4;i++){const n=new Uint32Array(PAIR.rnd(4).buffer)[0],code=String(100000+n%900000);let sec=0;
   try{sec=+(await PAIR.rpc('ragnar_pay_code_new',{p_device:DEV,p_code:code}))||0}catch(e){if(this.on){$('#sst').textContent='Kod alınamadı, tekrar deneniyor…';this.tc=setTimeout(()=>this.newCode(),15000)}return}
   if(!this.on)return;if(sec>0){this.code=code;this.cexp=Date.now()+sec*1000;this.show();return}}
  this.tc=setTimeout(()=>this.newCode(),5000)},
 show(){const b=$('#sqr'),url=`${SUB.page()}?c=${this.code}`;if(!b)return;$('#scode').textContent=this.code.slice(0,3)+' '+this.code.slice(3);b.style.visibility='hidden';needQR(()=>{try{if(this.on&&$('#sqr')){$('#sqr').innerHTML=qrSvg(url);$('#sqr').style.visibility=''}}catch(e){}});this.tick()},
 tick(){clearTimeout(this.tk);if(!this.on||!this.code)return;const l=Math.round((this.cexp-Date.now())/1000);if(l<=0){this.code=null;$('#sst').textContent='Kodun süresi doldu, yenisi alınıyor…';$('#scode').textContent='––– –––';return this.newCode()}
  $('#sst').textContent=`Bu kod ${fmt(l)} boyunca geçerli. Kod değişirse sitede yeni kodu gir.`;this.tk=setTimeout(()=>this.tick(),1000)},
 poll(){clearTimeout(this.t);this.t=setTimeout(async()=>{if(!this.on)return;await this.check(false);this.poll()},8000)},
 async check(manual){const t=await SUB.refresh();if(!this.on)return;
  if(t&&t>Date.now()&&t>this.exp0+60000){LOG.add('info','Abonelik uzatıldı',{bitis:new Date(t).toISOString().slice(0,10)});this.stop(true);toast('Aboneliğin uzatıldı',`Yeni bitiş: ${SUB.date()} · ${SUB.txt()}`,'',7000);return}
  if(manual){const x=$('#sst');if(x)x.textContent=t?'Ödeme henüz görünmüyor. Ödeme bittiyse birkaç saniye sonra tekrar dene.':'Sunucuya ulaşılamadı, biraz sonra tekrar dene.';clearTimeout(this.tk);this.tk=setTimeout(()=>this.tick(),5000)}},
 stop(done){if(!this.on||(this.force&&!done))return;this.on=false;this.force=false;clearTimeout(this.t);clearTimeout(this.tc);clearTimeout(this.tk);this.code=null;const o=$('#sov');if(o){o.classList.remove('on');o.innerHTML=''}
  const b=this.back;this.back=null;if(b&&b.isConnected)focus(b);else if(scr==='app')focus($('#view [data-f]')||sideCur())}};
const LOG={q:[],seen:{},n:0,t0:Date.now(),ft:null,
 clean(x){let s=String(x==null?'':x);if(ACC&&ACC.u&&ACC.u.length>2)s=s.split(ACC.u).join('***');if(ACC&&ACC.p&&ACC.p.length>2)s=s.split(ACC.p).join('***');
  return s.replace(/(username|password|pass|token)=[^&\s"']*/gi,'$1=***').replace(/\/(live|movie|series|timeshift)\/[^/\s"']+\/[^/\s"']+\//gi,'/$1/***/***/')},
 add(l,m,c){try{const b=load('rg-logbuf',[]);b.unshift({t:Date.now(),l,m:this.clean(m).slice(0,200)});save('rg-logbuf',b.slice(0,30))}catch(e){}
  if(ST.logs===1||!PAIR.ok())return;m=this.clean(m).slice(0,500);const k=l+'|'+m,now=Date.now();if(this.seen[k]&&now-this.seen[k]<60000)return;this.seen[k]=now;
  if(now-this.t0>60000){this.t0=now;this.n=0}if(++this.n>20)return;
  let cc={};try{cc=c?JSON.parse(this.clean(JSON.stringify(c))):{}}catch(e){}
  this.q.push({l,m,c:Object.assign({ekran:scr,sayfa:cv,tv:isTV,plat:PLAT,ua:navigator.userAgent.slice(0,140)},cc)});clearTimeout(this.ft);this.ft=setTimeout(()=>this.flush(),4000)},
 async flush(){if(!this.q.length)return;const items=this.q.splice(0,20);try{await PAIR.rpc('ragnar_log',{p_device:DEV,p_ver:APPV,p_items:items})}catch(e){}if(this.q.length)setTimeout(()=>this.flush(),2000)}};
addEventListener('error',e=>LOG.add('error',e.message||'Script hatası',{dosya:String(e.filename||'').split('/').pop(),satir:e.lineno,sutun:e.colno,stack:e.error&&e.error.stack?String(e.error.stack).slice(0,900):''}));
addEventListener('unhandledrejection',e=>{const r=e.reason;LOG.add('error','Promise: '+((r&&r.message)||r),{stack:r&&r.stack?String(r.stack).slice(0,900):''})});

/* =========================================================
   OYNATICI (AVPlay, masaüstünde HTML5 video)
   ========================================================= */
const AV={st:'none',cb:{},url:'',v:null,lt:-1,same:0,buf:false,
 open(url,rect,cb){this.close();this.cb=cb||{};this.url=url;this.lt=-1;this.same=0;this.adv=0;this.buf=false;this.st='open';
  if(isTV){const a=webapis.avplay;try{a.open(url);
   a.setListener({onbufferingstart:()=>{this.buf=true;this.e('buf',true)},onbufferingprogress:()=>{},onbufferingcomplete:()=>{this.buf=false;this.e('buf',false)},oncurrentplaytime:t=>this.e('time',t),onstreamcompleted:()=>this.e('end'),onerror:er=>this.e('error',er),onevent:()=>{},onsubtitlechange:(d,text)=>this.e('sub',text,d),ondrmevent:()=>{}});
   this.rect(rect);const b=[[5,8],[12,16],[2,4]][ST.buf||0];
   try{a.setBufferingParam('PLAYER_BUFFER_FOR_PLAY','PLAYER_BUFFER_SIZE_IN_SECOND',b[0]);a.setBufferingParam('PLAYER_BUFFER_FOR_RESUME','PLAYER_BUFFER_SIZE_IN_SECOND',b[1])}catch(e){}
   try{a.setTimeoutForBuffering(20)}catch(e){}
   try{a.setStreamingProperty('SET_MODE_4K','TRUE')}catch(e){}
   a.prepareAsync(()=>{if(this.url!==url)return;this.st='ready';const go=()=>{try{a.play();this.st='play';this.e('ready')}catch(e){this.e('error',e)}};
    if(this.cb.start>0)a.seekTo(Math.floor(this.cb.start*1000),go,go);else go()},er=>{if(this.url===url)this.e('error',er)})}
   catch(e){this.e('error',e)}}
  else{const v=this.v=$('#hv');this.rect(rect);this.tt=null;this.sp=0;v.onwaiting=()=>{this.buf=true;this.e('buf',true)};v.onplaying=()=>{this.buf=false;this.e('buf',false)};v.ontimeupdate=()=>this.e('time',v.currentTime*1000);v.onended=()=>this.e('end');
   v.onerror=()=>{if(this.url!==url)return;const me=v.error,c=me&&me.code;this.e('error',{name:'MEDIA_ERR_'+(['','ABORTED','NETWORK','DECODE','SRC_NOT_SUPPORTED'][c]||c||'?'),message:(me&&me.message)||''})};
   v.preload='auto';v.src=url;let rd=false;v.onloadedmetadata=()=>{if(rd||this.url!==url)return;rd=true;if(this.cb.start>0)try{v.currentTime=this.cb.start}catch(e){}this.st='ready';const go=()=>{if(this.url!==url)return;v.play().then(()=>{if(this.url!==url)return;this.st='play';this.e('ready')}).catch(er=>{if(this.url===url)this.e('error',er)})};if(isLG&&this.cb.live&&!this.nobuf){const t0=Date.now(),tg=this.pb||3,a0=this.ahead();const w=()=>{if(this.url!==url)return;const a=this.ahead(),dt=Date.now()-t0;if(a>=tg){this.pbi='hazır '+a.toFixed(1)+' sn / '+dt+' ms';return go()}if(dt>1500&&a<=a0+0.2){this.nobuf=1;this.pbi='dolmuyor';return go()}if(dt>6000){this.pbi='süre doldu '+a.toFixed(1)+' sn';return go()}setTimeout(w,200)};w()}else{this.pbi='';go()}}}},
 ahead(){try{const v=this.v,b=v.buffered;return b.length?Math.max(0,b.end(b.length-1)-v.currentTime):0}catch(e){return 0}},
 e(n,...x){const f=this.cb[n];if(f)try{f(...x)}catch(e){}},
 rect(r){if(isTV){try{webapis.avplay.setDisplayRect(r?r.x:0,r?r.y:0,r?r.w:1920,r?r.h:1080)}catch(e){}}else if(this.v){const s=this.v.style,k=innerWidth/1920;if(r)Object.assign(s,{left:r.x*k+'px',top:r.y*k+'px',width:r.w*k+'px',height:r.h*k+'px'});else Object.assign(s,{left:'0',top:'0',width:'100%',height:'100%'})}},
 play(){try{isTV?webapis.avplay.play():this.v.play();this.st='play'}catch(e){}},
 pause(){try{isTV?webapis.avplay.pause():this.v.pause();this.st='pause'}catch(e){}},
 seek(ms){try{isTV?webapis.avplay.seekTo(Math.floor(ms),()=>{},()=>{}):(this.v.currentTime=ms/1000)}catch(e){}},
 time(){try{return isTV?webapis.avplay.getCurrentTime():this.v.currentTime*1000}catch(e){return 0}},
 dur(){try{return isTV?webapis.avplay.getDuration():(isFinite(this.v.duration)?this.v.duration*1000:0)}catch(e){return 0}},
 tracks(t){if(!isTV)return this.h5tracks(t);try{return webapis.avplay.getTotalTrackInfo().filter(x=>x.type===t).map(x=>{let o={};const raw=String(x.extra_info||'');try{o=JSON.parse(raw)}catch(e){}let lang=String(o.language||o.track_lang||o.lang||'').toLowerCase();if(!lang){const m=raw.match(/lang(?:uage)?"?\s*[:=]\s*"?([A-Za-z]{2,3})\b/);if(m)lang=m[1].toLowerCase()}if(lang==='und'||lang==='unk'||lang==='zxx')lang='';return{i:x.index,lang,ch:o.channels||'',codec:o.fourCC||'',raw:raw.slice(0,160)}})}catch(e){return[]}},
 h5list(t){const v=this.v;if(!v)return[];if(t==='AUDIO'){const L=v.audioTracks;if(!L||!L.length)return[];const o=[];for(let i=0;i<L.length;i++)o.push(L[i]);return o}
  const L=v.textTracks;if(!L)return[];const o=[];for(let i=0;i<L.length;i++){const k=L[i];if(k.kind==='subtitles'||k.kind==='captions'||k.kind==='')o.push(k)}return o},
 h5tracks(t){try{return this.h5list(t).map((k,i)=>{let lang=String(k.language||'').toLowerCase().split('-')[0];if(lang==='und'||lang==='unk'||lang==='zxx')lang='';return{i,lang,ch:'',codec:'',raw:String(k.label||'').slice(0,160)}})}catch(e){return[]}},
 h5sel(t,i){const L=this.h5list(t);if(t==='AUDIO'){L.forEach((k,j)=>{try{k.enabled=j===i}catch(e){}});return}
  if(this.tt){this.tt.oncuechange=null;try{this.tt.mode='disabled'}catch(e){}this.tt=null}L.forEach((k,j)=>{if(j!==i)try{k.mode='disabled'}catch(e){}});const k=L[i];if(!k)return;
  try{k.mode='hidden'}catch(e){}this.tt=k;k.oncuechange=()=>{if(this.tt!==k)return;const A=k.activeCues;if(!A||!A.length){this.e('sub','',0);return}let tx=[],end=0;for(let j=0;j<A.length;j++){tx.push(A[j].text||'');end=Math.max(end,A[j].endTime||0)}const v=this.v;this.e('sub',tx.join('\n'),Math.max(0,(end-(v?v.currentTime:0))*1000))}},
 sel(t,i){if(!isTV){try{this.h5sel(t,i)}catch(e){}return}try{webapis.avplay.setSelectTrack(t,i)}catch(e){}if(this.st==='play'&&((scr==='player'&&paused)||(scr==='live'&&lpaused)))try{if(isTV&&webapis.avplay.getState()==='PLAYING')webapis.avplay.pause()}catch(e){}},
 silent(on){if(!isTV){if(on&&this.tt){this.tt.oncuechange=null;try{this.tt.mode='disabled'}catch(e){}this.tt=null;this.e('sub','',0)}return}try{webapis.avplay.setSilentSubtitle(on)}catch(e){}},
 mode(fit){if(!isTV){if(this.v)this.v.style.objectFit=fit?'contain':'fill';return}try{webapis.avplay.setDisplayMethod(fit?'PLAYER_DISPLAY_MODE_LETTER_BOX':'PLAYER_DISPLAY_MODE_FULL_SCREEN')}catch(e){}},
 close(){if(this.st==='none')return;this.url='';try{if(isTV){webapis.avplay.stop();webapis.avplay.close()}else{if(this.tt){this.tt.oncuechange=null;this.tt=null}this.sp=0;const v=this.v;v.onerror=v.onloadedmetadata=null;v.pause();v.removeAttribute('src');v.load()}}catch(e){}this.st='none';this.cb={}},
 suspend(){try{if(isTV){this.st!=='none'&&webapis.avplay.suspend()}else if(this.v&&this.st==='play'&&!this.v.paused){this.sp=1;this.v.pause()}}catch(e){}},restore(){try{if(isTV){this.st!=='none'&&webapis.avplay.restore()}else if(this.sp&&this.v){this.sp=0;this.v.play().catch(()=>{})}}catch(e){}}};
const LN={tur:'Türkçe',tr:'Türkçe',eng:'English',en:'English',ger:'Deutsch',deu:'Deutsch',de:'Deutsch',fre:'Français',fra:'Français',fr:'Français',spa:'Español',es:'Español',ita:'Italiano',it:'Italiano',rus:'Русский',ru:'Русский',ara:'العربية',ar:'العربية',
 por:'Português',pt:'Português',nld:'Nederlands',dut:'Nederlands',nl:'Nederlands',pol:'Polski',pl:'Polski',ron:'Română',rum:'Română',ro:'Română',swe:'Svenska',sv:'Svenska',nor:'Norsk',nob:'Norsk',no:'Norsk',dan:'Dansk',da:'Dansk',ces:'Čeština',cze:'Čeština',cs:'Čeština',hun:'Magyar',hu:'Magyar',fin:'Suomi',fi:'Suomi',ind:'Bahasa Indonesia',id:'Bahasa Indonesia',hrv:'Hrvatski',hr:'Hrvatski',
 ukr:'Українська',uk:'Українська',bul:'Български',bg:'Български',srp:'Srpski',sr:'Srpski',ell:'Ελληνικά',gre:'Ελληνικά',el:'Ελληνικά',heb:'עברית',he:'עברית',fas:'فارسی',per:'فارسی',fa:'فارسی',jpn:'日本語',ja:'日本語',kor:'한국어',ko:'한국어',zho:'中文',chi:'中文',zh:'中文',tha:'ไทย',th:'ไทย',hin:'हिन्दी',hi:'हिन्दी',isl:'Íslenska',ice:'Íslenska',est:'Eesti',lit:'Lietuvių',lav:'Latviešu',mkd:'Македонски',mac:'Македонски',msa:'Bahasa Melayu',may:'Bahasa Melayu',slk:'Slovenčina',slo:'Slovenčina',slv:'Slovenščina',vie:'Tiếng Việt',fil:'Filipino',cat:'Català',eus:'Euskara',glg:'Galego',kaz:'Қазақ',aze:'Azərbaycan',sqi:'Shqip',alb:'Shqip',bos:'Bosanski',kur:'Kurdî',urd:'اردو',ben:'বাংলা',tam:'தமிழ்',tel:'తెలుగు'};
const lname=c=>LN[c]||(c?c.toUpperCase():'Bilinmeyen dil');
/* altyazı metninden dil tanıma */
const LANGS=[['tur',/[ğışİ]/g,'bir ve bu ne için değil evet hayır ben sen var yok çok ama mi mı de da şey gibi daha beni seni nasıl neden tamam'],
 ['eng',null,"the you and is it to of that what i'm don't this are was we he she have my your not yes i"],
 ['deu',/[ßä]/g,'und ich nicht das ist du der die ein wir sie es was mit mir dich ja nein auf haben'],
 ['fra',/[éèêàçùœ]/g,"je vous est pas que les une des et le la tu nous ce oui non mais pour dans c'est"],
 ['spa',/[ñ¿¡]/g,'que no es el la los una está de y en por qué sí pero con para lo me te'],
 ['ita',/[ìò]/g,'che non è il per sono una di mi ti ma sì cosa lo con hai ho questo'],
 ['por',/[ãõ]/g,'não você que uma está de e o os para com eu isso sim mas ele ela meu'],
 ['nld',null,'ik het een niet je dat van en de is wat hij ze maar voor met ja nee dit heb'],
 ['pol',/[łżśćęąńź]/g,'nie się to jest że co na ja ty tak jak ale mnie ci dla'],
 ['ron',/[șțăşţ]/g,'nu este și să că ce un eu tu da cu la pe'],
 ['swe',/[å]/g,'och jag inte det är du en att vi har ja nej vad för som'],
 ['nor',/[øæ]/g,'og jeg ikke det er du en at vi har ja nei hva for som'],
 ['dan',/[øæ]/g,'og jeg ikke det er du en at vi har ja nej hvad af som'],
 ['ces',/[řěů]/g,'je to se na že ne co já ty ale jak ano'],
 ['hun',/[őű]/g,'nem és hogy egy az is én te igen de van mit'],
 ['fin',null,'ei on ja että minä sinä se hän mitä niin kyllä ole en olen'],
 ['ind',null,'yang tidak aku kau ini itu dan di apa saya kamu ada dengan untuk'],
 ['hrv',/[đ]/g,'je ne da se što to sam si ja ti ali kako nije']].map(([c,r,w])=>[c,r,w.split(' '),['tur','pol','ces','hun','ron'].indexOf(c)>=0?3:1.5]);
function detectLang(t,n){t=String(t||'').replace(/<[^>]+>/g,' ');const cnt=re=>(t.match(re)||[]).length;
 if(cnt(/[\u0400-\u04FF]/g)>3)return /[їєі]/i.test(t)&&!/[ыэъ]/i.test(t)?'ukr':/[ђћџљњ]/i.test(t)?'srp':/ъ/i.test(t)&&!/[ыэё]/i.test(t)?'bul':'rus';
 if(cnt(/[\u0600-\u06FF]/g)>3)return /[پچژگ]/.test(t)?'fas':'ara';if(cnt(/[\u0590-\u05FF]/g)>3)return'heb';if(cnt(/[\u0370-\u03FF]/g)>3)return'ell';
 if(cnt(/[\u3040-\u30FF]/g)>1)return'jpn';if(cnt(/[\uAC00-\uD7AF]/g)>1)return'kor';if(cnt(/[\u4E00-\u9FFF]/g)>1)return'zho';if(cnt(/[\u0E00-\u0E7F]/g)>3)return'tha';if(cnt(/[\u0900-\u097F]/g)>3)return'hin';
 if(cnt(/[A-Za-z\u00C0-\u024F]/g)<12)return null;const w=' '+t.toLowerCase().replace(/[^a-z\u00C0-\u024F'’]+/g,' ').replace(/’/g,"'")+' ';
 const sc=LANGS.map(([c,r,ws,cw])=>{let v=r?cnt(r)*cw:0;for(const x of ws){let k=-1,q=' '+x+' ';while((k=w.indexOf(q,k+1))>=0)v+=3}return[c,v]}).sort((a,b)=>b[1]-a[1]);
 if(sc[0][1]>=6&&sc[0][1]>=sc[1][1]*1.5)return sc[0][0];if(sc[0][1]>=9&&sc[0][1]>=sc[1][1]*1.3)return sc[0][0];return n>=6&&sc[0][1]>0?sc[0][0]:null}
const pref=k=>PF[k]||(PF[k]={a:null,s:null,size:'m',color:'#fff',bg:'semi',pos:'alt',fit:1,hls:0});
const savePF=()=>save(pkey('rg-pf'),PF);
(()=>{const ks=Object.keys(PF);if(ks.length>500){ks.slice(0,ks.length-300).forEach(k=>delete PF[k]);savePF()}})();

/* ---------- jenerik ve özet atlama: TheIntroDB (topluluk veritabanı, TMDB kimliği + sezon + bölüm) ----------
   Bölüm başlayınca o bölümün açılış jeneriği (ve varsa önceki bölümler özeti) saniyeleri sorulur.
   Bölüm o kısma gelince 1,5 sn sonra düğme çıkar; OK jeneriğin bitişinden 1,5 sn öncesine götürür. */
const ISK={seg:[],k:'',g:null,fs:null,
 cache(){return this.c||(this.c=load('rg-isk',{}))},
 async load(it){this.seg=[];this.g=null;this.fs=null;this.hide();const k=this.k=it.k+':'+it.id;if(it.k!=='ep')return;
  let id='';try{id=String((await OS.ids(it)).ptmdb||'')}catch(e){}if(k!==this.k)return;
  /* sağlayıcı dizinin TMDB kimliğini vermiyorsa: OpenSubtitles'ın başlık veritabanından adla bul (dizi başına bir kez, hatırlanır) */
  if(!id&&it.sid&&OS.on()){const IDC=load('rg-isk-id',{}),sk=String(it.sid);if(IDC[sk]&&Date.now()-IDC[sk].at<(IDC[sk].id?60:3)*864e5)id=IDC[sk].id;
   else{try{for(const nm of OS.names(it.sname)){const fj=await OS.get('/features?'+OS.qs({query:nm,type:'tvshow'}));const f=((fj&&fj.data)||[]).map(x=>x.attributes||{}).find(a=>a.tmdb_id);if(f){id=String(f.tmdb_id);break}}}catch(e){}
    IDC[sk]={id,at:Date.now()};const ks=Object.keys(IDC);if(ks.length>300)ks.slice(0,ks.length-200).forEach(x=>delete IDC[x]);save('rg-isk-id',IDC);if(id)LOG.add('info','Jenerik: TMDB kimliği adla bulundu',{dizi:it.sname,tmdb:id})}
   if(k!==this.k)return}
  if(!id){LOG.add('info','Jenerik: dizinin TMDB kimliği yok',{dizi:it.sname});return}
  const C=this.cache(),ck=id+':'+it.season+':'+it.num+':2',old=C[ck];let segs=null;
  if(old&&Date.now()-old.at<(old.s.length?30:2)*864e5)segs=old.s;
  else{try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),8000);let j={};
    try{const r=await fetch('https://api.theintrodb.org/v4/media?tmdb_id='+encodeURIComponent(id)+'&season='+(+it.season)+'&episode='+(+it.num),{signal:ctl.signal});
     if(r.status!==404){if(!r.ok)throw new Error('TheIntroDB '+r.status);j=await r.json()}}finally{clearTimeout(t)}
    /* bazı dizilerde (ör. açılış jeneriği bölümün ortasında olanlar) topluluk açılışı yanlışlıkla "credits" diye işaretlemiş: bölümün ilk 15 dakikasında başlayan, 2,5 dakikadan kısa bir "credits" kısmı açılış jeneriği sayılır */
    const I=((j&&j.intro)||[]).filter(x=>x&&x.end_ms!=null&&x.end_ms>(x.start_ms||0)),Cr=((j&&j.credits)||[]).filter(x=>x&&x.end_ms!=null&&(x.start_ms||0)<15*60000&&x.end_ms-(x.start_ms||0)>=8000&&x.end_ms-(x.start_ms||0)<=150000);
    const J={recap:(j&&j.recap)||[],intro:I.length?I:Cr};
    segs=[];[['recap','Özeti atla'],['intro','Jeneriği atla']].forEach(([ty,lb])=>{const a=J[ty]||[];const x=a[0];if(!x||x.end_ms==null)return;const s0=(x.start_ms||0)/1000,e0=x.end_ms/1000;if(e0-s0>=8)segs.push({s:s0,e:e0,l:lb})});
    C[ck]={s:segs,at:Date.now()};const ks=Object.keys(C);if(ks.length>400)ks.slice(0,ks.length-300).forEach(x=>delete C[x]);save('rg-isk',C)}
   catch(e){if(k===this.k)LOG.add('warn','Jenerik bilgisi alınamadı: '+(e.name==='AbortError'?'zaman aşımı':e.message),{dizi:it.sname,bolum:'S'+it.season+'B'+it.num});return}
   if(k===this.k)LOG.add('info',segs.length?'Jenerik bilgisi bulundu':'Bu bölüm için jenerik bilgisi yok',{dizi:it.sname,bolum:'S'+it.season+'B'+it.num,kisimlar:segs.map(g=>g.l+' '+fmt(g.s)+'–'+fmt(g.e)).join(', ')})}
  if(k===this.k)this.seg=segs||[]},
 hide(){const b=$('#isk');if(b&&b.classList.contains('on')){b.classList.remove('on');if(cur===b)unf()}},
 tick(t){const g=this.seg.find(x=>t>=x.s+1.5&&t<x.e-2.5)||null,b=$('#isk');if(!b)return;
  if(!g){this.g=null;return this.hide()}
  if(g!==this.g){this.g=g;const sp=b.querySelector('span');if(sp)sp.textContent=g.l+' ›'}
  if(!b.classList.contains('on'))b.classList.add('on');
  if(this.fs!==g&&!cur&&!$('#player .ov.on')&&$('#pan').classList.contains('hide')){this.fs=g;focus(b)}},
 go(){const g=this.g;if(!g)return;this.hide();this.g=null;try{AV.seek(Math.max(0,g.e-1.5)*1000)}catch(e){}SK=null;drawT.pt=null;drawT(Math.max(0,g.e-1.5));unf();skMark()}};

/* açılmayan film/dizi dosyasını incele: sunucu ne döndürüyor (HTTP, içerik türü, ilk baytlar), MKV ise görüntü/ses/altyazı kodekleri. Neden açılmadığı kayıtlarda görünsün */
const PROBED={};
async function fileProbe(url){const o={},c=new AbortController(),to=setTimeout(()=>c.abort(),8000);let n=0;const parts=[];
 try{const r=await fetch(url,{headers:{Range:'bytes=0-1048575'},signal:c.signal});o.http=r.status;o.tip=(r.headers.get('content-type')||'');o.boyut=(r.headers.get('content-range')||r.headers.get('content-length')||'');
  const rd=r.body&&r.body.getReader?r.body.getReader():null;if(rd){while(n<1048576){const x=await rd.read();if(x.done)break;parts.push(x.value);n+=x.value.length}try{rd.cancel()}catch(e){}}else{const ab=new Uint8Array(await r.arrayBuffer());parts.push(ab.subarray(0,1048576));n=Math.min(1048576,ab.length)}
  const b=MKV.join(parts,n);o.bayt=n;o.bas=Array.from(b.subarray(0,8)).map(z=>z.toString(16).padStart(2,'0')).join('');
  if(b[0]===0x1A&&b[1]===0x45){o.kap='mkv';const T=MKV.parse(b,false,true);o.kodek=T?T.map(t=>({1:'görüntü',2:'ses',0x11:'altyazı'}[t.type]||t.type)+' '+t.codec+(t.lang?'('+t.lang+')':'')).join(', '):'parça listesi ilk 1 MB içinde değil'}
  else if(n>=8&&String.fromCharCode(b[4],b[5],b[6],b[7])==='ftyp')o.kap='mp4';
  else{o.kap='bilinmiyor';const tx=String.fromCharCode.apply(null,Array.from(b.subarray(0,160))).replace(/[^\x20-\x7e]/g,' ').replace(/\s+/g,' ').trim();if(tx)o.metin=tx.slice(0,120)}}
 catch(e){o.hata=(e.name==='AbortError'?'zaman aşımı':e.name||'ağ hatası')+' ('+n+' bayt)'}finally{clearTimeout(to)}return o}
/* ---------- film ve dizi oynatıcı ---------- */
let PL=null,PK='',paused=false,osdT,hold=0,wT,SK=null,SKT,nxOn=0,nxC=0,TRK={au:[],tx:[]},subT,saveT=0,tryN=0;
function openPlayer(it,start){s2Stop();if(scr!=='player')retSel=cur?selOf(cur):null;PL=it;PK=it.k==='ep'?'s:'+it.sid:'v:'+it.id;miniStop();
 go('player');paused=false;nxOn=0;{const nb=$('#nxb');if(nb)nb.classList.remove('on')}ISK.load(it);SK=null;$('#player').classList.add('ui');$('#pt').textContent=dispName(it.k==='ep'?it.sname:it.name).t;
 $('#pe').textContent=it.k==='ep'?`S${it.season}: B${it.num}${epTitle(it)?' “'+epTitle(it)+'”':''}`:'';$('#beps').style.display='none';{const nb=$('#pnx');if(nb)nb.style.display=it.k==='ep'?'':'none';const pe=$('#peps');if(pe)pe.style.display=it.k==='ep'?'':'none'}$('#player').classList.remove('pz');
 $('#player').append($('#pan'));hidePan();unf();['#nx','#rs','#perr','#hueq'].forEach(s=>$(s).classList.remove('on'));$('#sub').style.display='none';$('#player .osd').style.display='none';
 $('#t1').textContent='0:00';$('#t2').textContent='';$('#fl').style.width='0';$('#trk').textContent='';drawPP();
 const go2=()=>{$('#hueq').classList.remove('on');const h=HIST[it.k+':'+it.id];if(start==null&&hPart(h)){$('#rst').textContent=`${fmt(h.t)} noktasında kalmıştın.`;$('[data-act=rsY]').innerHTML=IC.play+' Kaldığın yerden devam et';$('[data-act=rsY]').dataset.t=h.t;$('#rs').classList.add('on');return focus($('[data-act=rsY]'))}
  startPlay(start||0)};HQGO=go2;
 if(HUE.ask()){const me=PL;HUE.need().then(n=>{if(PL!==me||scr!=='player')return;if(!n)return go2();$('#hueq').classList.add('on');focus($('[data-act=hqY]'))});return}if(HUE.auto())HUE.dim('film');go2()}
let HQGO=null;
async function startPlay(t){$('#rs').classList.remove('on');$('#perr').classList.remove('on');unf();tryN=0;loadingOn('player','Yükleniyor');PL.start=t;const me=PL;
 const pr=pref(PK);MKOK=false;if(!pr.mk&&pr.mkx!==2&&(isTV||isLG)){const t0=Date.now(),mk=await MKV.read(API.url(PL));if(PL!==me||scr!=='player')return;
  if(mk&&mk.length){pr.mk=mk;savePF();LOG.add('info','Altyazı dilleri dosyadan okundu',{ms:Date.now()-t0,diller:mk.map(x=>x.lang+(x.forced?'*':'')+(x.sdh?'+':'')).join(' '),kodekler:[...new Set(mk.map(x=>x.codec))].join(' ')})}else{pr.mkx=2;savePF();LOG.add('info','Dosyadan altyazı dili okunamadı',{ms:Date.now()-t0,neden:MKV.why||(mk&&!mk.length?'altyazı parçası yok':'bilinmiyor'),uzanti:PL.ext||''})}}
 AV.open(API.url(PL),null,{start:t,ready:()=>{loadingOff('player');AV.mode(1);applyTracks();wake()},buf:b=>b?loadingOn('player','Arabelleğe alınıyor'):loadingOff('player'),
  time:ms=>{if(SK==null&&$('#player').classList.contains('ui'))drawT(ms/1000)},end:()=>{if(PL&&PL.loop){try{AV.seek(0);AV.play()}catch(e){openPlayer(PL,0)}return}histSet(PL,AV.dur()/1000,AV.dur()/1000);const n=nextEp();n?openPlayer(n,0):exit()},sub:(tx,d)=>showSub(tx,d),
  error:er=>{loadingOff('player');LOG.add('player','Film/dizi açılamadı: '+((er&&(er.name||er.message||er.code))||(typeof er==='string'?er:'bilinmeyen hata')),{deneme:tryN,tur:PL.k,ad:PL.name,url:API.url(PL),sure:Math.round(AV.time()/1000)});if(tryN++<1){const cb0=AV.cb,at=Math.max(0,AV.time()/1000||PL.start||0);AV.close();loadingOn('player','Yeniden bağlanılıyor');setTimeout(()=>{if(scr==='player')AV.open(API.url(PL),null,Object.assign(cb0,{start:at}))},1500);return}
   {const it=PL,u=API.url(it),bad=o=>{const m=String(o.boyut||'').match(/\/(\d+)\s*$/),tot=m?+m[1]:(o.http===200&&o.bayt<1048576?o.bayt:0);return o.http>=400||(tot>0&&tot<2097152)};
    const show=o=>{if(PL!==it||scr!=='player'||!bad(o))return;$('#perrt').textContent=(it.k==='ep'?'Bu bölümün':'Bu filmin')+' dosyası sağlayıcıda boş ya da bozuk'+(o.http>=400?' (HTTP '+o.http+')':'')+'. Uygulama ya da TV kaynaklı değil; sağlayıcına bildir.'};
    if(PROBED[u]&&PROBED[u].then)PROBED[u].then(show);else{PROBED[u]=fileProbe(u).then(o=>{LOG.add('player','Açılmayan dosya incelendi',Object.assign({ad:it.name,url:u,bozuk:bad(o)},o));return o});PROBED[u].then(show)}}
   $('#perrt').textContent='Sunucu bu içeriği şu an açamadı. İnternet bağlantını kontrol edip tekrar deneyebilirsin. (Kod: '+((er&&(er.name||er.message||er.code))||er||'-')+')';$('#perr').classList.add('on');focus($('[data-act=retry]'))}})}
let TLD={},SC=null,LRN=null,MKN={},MKOK=false,MKCHK=0;
/* ---- harici altyazı: OpenSubtitles ---- */
let OS_KEY=load('rg-osk','');/* anahtar kodda durmaz: izinli cihaza Supabase'den gelir (ragnar_os_key) */
/* sağlayıcının başka dildeki adı ile altyazı sitesindeki adı tutmayan yapımlar: asıl ad ve İngilizce ad da denenir */
const TALIAS={'was der schnee verbirgt':['Det som göms i snö','The Truth Will Out']};
const OS={res:null,busy:false,left:null,
 names(n){const q=this.qname(n),k=q.toLocaleLowerCase('tr-TR').replace(/\s+/g,' ').trim(),hit=Object.entries(TALIAS).find(([a])=>k.indexOf(a)>=0),al=TALIAS[k]||(hit&&hit[1])||[];return[q,...al]},
 on(){return PRO()&&!!OS_KEY},
 h(){return{'Api-Key':OS_KEY,'X-User-Agent':'Ragnar v'+APPV,'Content-Type':'application/json',Accept:'application/json'}},
 async get(path){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const r=await fetch('https://api.opensubtitles.com/api/v1'+path,{headers:this.h(),signal:c.signal});if(!r.ok)throw new Error('OpenSubtitles '+r.status);return await r.json()}finally{clearTimeout(t)}},
 async post(path,body){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const r=await fetch('https://api.opensubtitles.com/api/v1'+path,{method:'POST',headers:this.h(),body:JSON.stringify(body),signal:c.signal});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.message||('OpenSubtitles '+r.status));return j}finally{clearTimeout(t)}},
 iso2(l){return({tur:'tr',eng:'en',deu:'de',fra:'fr',spa:'es',ita:'it',rus:'ru',ara:'ar',por:'pt-PT',nld:'nl',pol:'pl',ron:'ro',swe:'sv',nor:'no',dan:'da',ces:'cs',hun:'hu',fin:'fi',ell:'el',heb:'he',fas:'fa',jpn:'ja',kor:'ko',zho:'zh-CN',bul:'bg',srp:'sr',hrv:'hr',ukr:'uk'})[l]||l},
 async ids(it){const o={};try{if(it.k==='vod'){const j=await API.vodInfo(it.id);const i=(j&&j.info)||{};o.tmdb=i.tmdb_id||i.tmdb||'';o.year=String(i.releasedate||i.release_date||'').slice(0,4)}
   else if(it.k==='ep'){const j=await API.seriesInfo(it.sid);const i=(j&&j.info)||{};o.ptmdb=i.tmdb_id||i.tmdb||''}}catch(e){}return o},
 qname(n){return clean(String(n||'')).replace(/\(\d{4}\).*$/,'').replace(/\b(NF|AMZN|DSNP|HMAX|ATVP|TVBU|4K|FHD|HD|UHD)\b/gi,'').replace(/\s+/g,' ').trim()},
 qs(o){return Object.keys(o).filter(k=>o[k]!==''&&o[k]!=null).sort().map(k=>k+'='+encodeURIComponent(String(o[k]).toLowerCase())).join('&')},
 /* önce kimlikle (TMDB), olmazsa adla ara; parametreler OpenSubtitles'ın istediği gibi sıralı ve küçük harf */
 /* sıralama: makine çevirisi en sona. Altyazı dili yayının konuşulan diliyle aynıysa (orig) konuşmanın birebir dökümü aranır:
    işitme engelliler için (SDH) ve yayıncı kaynaklı dosyalar öne alınır, başka dilden çevrilmiş olma ihtimali yüksek olanlar geride kalır */
 rank(r,orig){const kw=x=>/\b(sdh|hi|cc|untertitel|h(ö|oe)rgesch(ä|ae)digte|ard|zdf|sky|orf|srf|mdr|ndr|wdr|br|swr|arte|ut)\b/i.test(x.rel||'')?1:0;
  const L=r.slice();if(orig&&L.some(x=>!x.ai))for(let i=L.length-1;i>=0;i--)if(L[i].ai)L.splice(i,1);
  return L.sort((a,b)=>(a.ai-b.ai)||(orig?((b.hi-a.hi)||(kw(b)-kw(a))||(b.tr-a.tr)):(a.hi-b.hi))||(b.dl-a.dl)).slice(0,8)},
 async search(it,lang,orig){const id=await this.ids(it),L=this.iso2(lang||'tur'),tries=[],base={languages:L,order_by:'download_count'};
  if(it.k==='ep'){const ep={season_number:it.season,episode_number:it.num};if(id.ptmdb)tries.push(Object.assign({parent_tmdb_id:id.ptmdb},base,ep));this.names(it.sname).forEach(nm=>tries.push(Object.assign({query:nm,type:'episode'},base,ep)))}
  else{if(id.tmdb)tries.push(Object.assign({tmdb_id:id.tmdb},base));const y=(String(it.name).match(/\((\d{4})\)/)||[])[1]||id.year;this.names(it.name).forEach(nm=>tries.push(Object.assign({query:nm,type:'movie'},base,y?{year:y}:{})))}
  for(const q of tries){const qs=this.qs(q);const j=await this.get('/subtitles?'+qs);const r0=((j&&j.data)||[]).map(d=>{const a=d.attributes||{},f=(a.files||[])[0]||{};return{fid:f.file_id,rel:a.release||f.file_name||'',dl:a.download_count||0,hi:!!a.hearing_impaired,ai:!!(a.ai_translated||a.machine_translated),tr:a.from_trusted?1:0,lang:normLang(a.language)||lang}}).filter(x=>x.fid);const r=this.rank(r0,orig);
   this.lastQ=qs;this.lastN=((j&&j.total_count)||0);if(r.length)return r}
  /* Kaynaktaki ad başka dilde olabilir (ör. İsveç dizisinin Almanca adı): başlık veritabanında arayıp bulunan yapımın kimliğiyle tekrar dene */
  for(const nm of this.names(it.k==='ep'?it.sname:it.name))try{const fj=await this.get('/features?'+this.qs({query:nm,type:it.k==='ep'?'tvshow':'movie'}));const F=((fj&&fj.data)||[]).slice(0,2);
   for(const f of F){const a=f.attributes||{},fid=a.feature_id||f.id;if(!fid)continue;const q=it.k==='ep'?Object.assign({parent_feature_id:fid,season_number:it.season,episode_number:it.num},base):Object.assign({id:fid},base);
    const qs=this.qs(q),j=await this.get('/subtitles?'+qs);const r=this.rank(((j&&j.data)||[]).map(d=>{const a2=d.attributes||{},fl=(a2.files||[])[0]||{};return{fid:fl.file_id,rel:a2.release||fl.file_name||'',dl:a2.download_count||0,hi:!!a2.hearing_impaired,ai:!!(a2.ai_translated||a2.machine_translated),tr:a2.from_trusted?1:0,lang:normLang(a2.language)||lang}}).filter(x=>x.fid),orig);
    this.lastQ=qs+' ('+(a.original_title||a.title||'')+')';this.lastN=((j&&j.total_count)||0);if(r.length)return r}}catch(e){}
  
  return[]},
 async fetchSub(fid){const ck='rg-os-'+fid;try{const c=localStorage.getItem(ck);if(c)return c}catch(e){}
  const j=await this.post('/download',{file_id:fid,sub_format:'srt'});if(j.remaining!=null)this.left=j.remaining;if(!j.link)throw new Error(j.message||'İndirme bağlantısı alınamadı');
  const r=await fetch(j.link);if(!r.ok)throw new Error('Altyazı dosyası indirilemedi');const tx=await r.text();
  try{const ks=Object.keys(localStorage).filter(k=>k.indexOf('rg-os-')===0);if(ks.length>=4)ks.slice(0,ks.length-3).forEach(k=>localStorage.removeItem(k));localStorage.setItem(ck,tx)}catch(e){}return tx}};
/* SRT / WebVTT çözümleyici */
function parseSrt(t){const out=[],tm=x=>{const m=x.trim().match(/(?:(\d+):)?(\d+):(\d+)[,.](\d+)/);return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3])+(+m[4])/Math.pow(10,m[4].length):null};
 String(t).replace(/\r/g,'').replace(/^\uFEFF/,'').split(/\n\s*\n/).forEach(b=>{const L=b.split('\n'),i=L.findIndex(x=>x.indexOf('-->')>0);if(i<0)return;const[a,z]=L[i].split('-->');const s=tm(a),e=tm(z);if(s==null||e==null)return;const txt=L.slice(i+1).join('\n').trim();if(txt)out.push({s,e,t:txt})});
 return out.sort((x,y)=>x.s-y.s)}
let EXT=null,EXTT=null;
/* ikinci altyazı (dil öğrenme): internetten gelen ayrı bir altyazı, birincinin hemen üstünde */
let EXT2=null,EXT2T=null;
const isDeAudio=()=>{const a=(TRK.au||[]).find(x=>x.i===TRK.ca)||(TRK.au||[])[0];return!!a&&/^(ger|deu|de)$/i.test(a.lang||'')};
function s2Stop(){clearInterval(EXT2T);EXT2T=null;EXT2=null;const q=$('#sub2');if(q)q.style.display='none';dfChip()}
function audLang(){const au=((TRK.au||[]).find(x=>x.i===TRK.ca)||(TRK.au||[])[0]||{}).lang||'';const m={ger:'deu',deu:'deu',de:'deu',fre:'fra',fra:'fra',fr:'fra',swe:'swe',sv:'swe',spa:'spa',es:'spa',ita:'ita',it:'ita',kor:'kor',ko:'kor',jpn:'jpn',ja:'jpn',rus:'rus',ru:'rus',dut:'nld',nld:'nld',nl:'nld',dan:'dan',da:'dan',nor:'nor',no:'nor',fin:'fin',fi:'fin',pol:'pol',pl:'pol',por:'por',pt:'por',ara:'ara',ar:'ara',eng:'eng',en:'eng',tur:'tur',tr:'tur'};return m[String(au).toLowerCase()]||''}
async function s2Start(lang,idx){s2Stop();if(!lang||lang==='off'||!OS.on()||!PL)return;const me=PL;EXT2={cues:[],last:-2,lang,busy:true};panRefresh();
 try{const orig=audLang()===lang;const r=await OS.search(PL,lang,orig);if(PL!==me||!EXT2)return;if(!r.length){EXT2=null;osd(lname(lang)+' ikinci altyazı bulunamadı');panRefresh();return}
  const i=Math.max(0,Math.min(r.length-1,idx|0)),x=r[i];const tx=await OS.fetchSub(x.fid);if(PL!==me||!EXT2)return;const c=parseSrt(tx);if(!c.length)throw new Error('dosya okunamadı');
  EXT2={cues:c,last:-2,lang,fid:x.fid,rel:null,r,i,orig};LOG.add('info','İkinci altyazı dosyası seçildi',{dil:lang,orijinal:orig?1:0,sira:i+1,toplam:r.length,sdh:x.hi?1:0,ai:x.ai?1:0,dosya:String(x.rel||'').slice(0,80)});EXT2T=setInterval(s2Tick,200);dfChip();LOG.add('info','İkinci altyazı açıldı',{dil:lang});osd('İkinci altyazı: '+lname(lang));if(EXT)s2Sync(false)}
 catch(e){EXT2=null;osd('İkinci altyazı açılamadı');LOG.add('warn','İkinci altyazı hatası: '+e.message,{})}panRefresh()}
const s2Note=o=>'Şu an: '+(o>0?'+':'')+o.toFixed(1)+' sn'+(EXT2&&EXT2.rel!=null?' · birinciyle otomatik eşitlendi':'');
const s2Off=()=>{const pr=pref(PK);return(EXT2&&EXT2.rel!=null?(pr.sd||0)+EXT2.rel:0)+(pr.s2d||0)};
/* ikinci altyazıyı birinciye otomatik eşitle: iki dosyanın satır başlangıçlarını en çok çakıştıran kaymayı bul (±90 sn) */
function s2Sync(manual){if(!EXT||!EXT2||!EXT.cues.length||!EXT2.cues.length)return false;const A=EXT.cues.map(c=>c.s).sort((a,b)=>a-b),B=EXT2.cues.map(c=>c.s);
 const near=x=>{let lo=0,hi=A.length-1;while(lo<hi){const m=(lo+hi)>>1;if(A[m]<x)lo=m+1;else hi=m}let d=Math.abs(A[lo]-x);if(lo>0)d=Math.min(d,Math.abs(A[lo-1]-x));return d};
 const st=B.length>600?3:1,sc=(dl,tol,step)=>{let n=0;for(let i=0;i<B.length;i+=step)if(near(B[i]+dl)<tol)n++;return n};
 let bd=0,bs=-1;for(let dl=-90;dl<=90;dl+=0.5){const n=sc(dl,0.4,st);if(n>bs){bs=n;bd=dl}}
 if(bs*st<Math.max(8,0.2*Math.min(A.length,B.length))){LOG.add('info','İkinci altyazı eşitlenemedi',{skor:bs*st,a:A.length,b:B.length});if(manual)osd('İkinci altyazı otomatik eşitlenemedi, elle ayarla');return false}
 let fs=-1,T=[];for(let dl=bd-0.5;dl<=bd+0.5;dl+=0.05){const n=sc(dl,0.2,1);if(n>fs){fs=n;T=[dl]}else if(n===fs)T.push(dl)}const fd=T.length?(T[0]+T[T.length-1])/2:bd;
 EXT2.rel=Math.round(fd*100)/100;const pr=pref(PK);if(manual||pr.s2d==null)pr.s2d=0;savePF();EXT2.last=-2;
 LOG.add('info','İkinci altyazı birinciyle eşitlendi',{kayma:EXT2.rel,eslesen:fs,a:A.length,b:B.length});osd('İkinci altyazı birinciyle eşitlendi ('+(EXT2.rel>0?'+':'')+EXT2.rel.toFixed(1)+' sn)');return true}
/* ===== ALMANCA (dil) DEFTERİ: çift altyazı açıkken ekrandaki cümle çiftini kaydet; Profilim'de durur ===== */
let DF=[];const dfLoad=()=>{DF=load(pkey('rg-df'),[])},dfSave=()=>save(pkey('rg-df'),DF);dfLoad();
const dfOn=()=>!!(scr==='player'&&EXT2&&EXT2.cues&&EXT2.cues.length);
function dfChip(){const c=$('#dfb');if(c)c.style.display=dfOn()?'':'none'}
function dfAdd(){if(!dfOn()||!PL)return;const t=AV.time()/1000,C=EXT2.cues,tt=t-s2Off();let k=-1;for(let i=0;i<C.length;i++){if(C[i].s<=tt+0.3)k=i;else break}
 if(k<0||tt-C[k].e>4)return toast('Kaydedilecek cümle yok','İkinci altyazı ekranda görünürken tekrar dene.',null,2500);
 const b=subClean(C[k].t).replace(/\n+/g,' ').trim();let a='';
 if(EXT&&EXT.cues){const P=EXT.cues,pt=t-(pref(PK).sd||0);let j=-1;for(let i=0;i<P.length;i++){if(P[i].s<=pt+0.3)j=i;else break}if(j>=0&&pt-P[j].e<4)a=subClean(P[j].t)}
 if(!a&&Date.now()-SUBLAST.at<6000)a=SUBLAST.tx;a=String(a||'').replace(/\n+/g,' ').trim();
 if(DF.some(x=>x.b===b&&x.it&&x.it.id===PL.id))return toast('Bu cümle zaten defterde','',null,2000);
 const al=EXT?EXT.info.lang:((TRK.tx||[]).find(x=>x.i===TRK.cs)||{}).lang||'';
 const it=PL,keep={k:it.k,id:it.id,name:it.name,icon:it.icon,ext:it.ext,url:it.url,sid:it.sid,sname:it.sname,scover:it.scover,season:it.season,num:it.num};
 DF.unshift({id:Date.now().toString(36),ts:Date.now(),t:Math.max(0,Math.floor(C[k].s+s2Off())),b,bl:EXT2.lang,a,al,it:keep});if(DF.length>400)DF.length=400;dfSave();
 toast('Deftere eklendi',b.length>70?b.slice(0,67)+'…':b,null,2200);LOG.add('info','Deftere cümle eklendi',{dil:EXT2.lang,toplam:DF.length})}
const dfCard=(x,i)=>{const it=x.it||{},w=dispName(it.k==='ep'?it.sname:it.name).t+(it.k==='ep'?` · S${it.season}:B${it.num}`:'')+' · '+fmt(x.t);
 return`<div class="dfc" data-f data-act="dfopen" data-i="${esc(x.id)}"><small>${esc(lname(x.bl||''))}</small><b>${esc(x.b)}</b>${x.a?`<p>${esc(x.a)}</p>`:''}<em>${esc(w)}</em></div>`};
function dfOpen(id){const x=DF.find(y=>y.id===id);if(!x)return;toast(x.b,x.a||'',`<div class="bt"><div class="btn sm pri" data-f data-act="dfgo" data-i="${esc(id)}">${IC.play} Sahneye git</div><div class="btn sm" data-f data-act="dfdel" data-i="${esc(id)}">Sil</div><div class="btn sm" data-f data-act="toastx">Vazgeç</div></div>`,15000);focus($('#toast [data-act=dfgo]'))}
function s2Tick(){if(!EXT2||!EXT2.cues.length||scr!=='player')return;const t=AV.time()/1000-s2Off(),C=EXT2.cues;let lo=0,hi=C.length-1,k=-1;while(lo<=hi){const m=(lo+hi)>>1;if(C[m].s<=t){k=m;lo=m+1}else hi=m-1}
 const idx=k>=0&&C[k].e>t?k:-1;if(idx!==EXT2.last){EXT2.last=idx;const q=$('#sub2'),pr=pref(PK);if(idx<0)q.style.display='none';else{q.innerHTML=esc(subClean(C[idx].t)).replace(/\n/g,'<br>');q.style.display='block';
  q.style.fontSize={s:'19px',m:'24px',l:'30px'}[pr.size];q.style.color=pr.color==='#ffd84a'?'#ffffff':'#ffd84a';q.style.background={none:'transparent',semi:'rgba(0,0,0,.55)',box:'#000'}[pr.bg];q.style.textShadow=pr.bg==='none'?'0 2px 6px #000,0 0 2px #000':'none'}}
 s2Pos()}
/* üst üste binmesin: ikinci altyazı her zaman birincinin üst kenarının 8 px üstünde durur */
function s2Pos(){const p=$('#sub'),q=$('#sub2');if(!q||q.style.display==='none')return;const cs=getComputedStyle(p),top=p.className==='p-top';
 if(top){q.style.top='';q.style.bottom='70px';return}const base=parseFloat(cs.bottom)||70,vis=p.style.display!=='none'&&p.innerHTML;q.style.top='';q.style.bottom=(base+(vis?p.offsetHeight+8:0))+'px'}
function extStart(cues,info){extStop();EXT={cues,info,last:-2};if(SUBAPI){try{webapis.avplay.setSubtitlePosition(0)}catch(e){}SUBAPI=false}AV.silent(true);TRK.cs=-1;scanStop();LRN=null;EXTT=setInterval(extTick,200);trkLabel();if(EXT2&&EXT2.cues&&EXT2.cues.length)setTimeout(()=>s2Sync(false),50);else{const pr=pref(PK);if(pr.s2&&pr.s2!=='off'&&!EXT2&&PL){const me=PL;setTimeout(()=>{if(PL===me&&!EXT2)s2Start(pr.s2)},800)}}}
function extStop(){clearInterval(EXTT);EXTT=null;if(EXT){EXT=null;$('#sub').style.display='none'}}
function extTick(){if(!EXT||scr!=='player')return;const t=AV.time()/1000-(pref(PK).sd||0),C=EXT.cues;let lo=0,hi=C.length-1,k=-1;while(lo<=hi){const m=(lo+hi)>>1;if(C[m].s<=t){k=m;lo=m+1}else hi=m-1}
 const idx=k>=0&&C[k].e>t?k:-1;if(idx===EXT.last)return;EXT.last=idx;subPaint(idx>=0?C[idx].t:'')}
function subPaint(tx){const el=$('#sub'),pr=pref(PK);if(tx)SUBLAST={tx:subClean(tx),at:Date.now()};if(!tx){el.style.display='none';s2Pos();return}setTimeout(s2Pos,0);
 el.innerHTML=esc(subClean(tx)).replace(/\n/g,'<br>');el.style.display='block';el.className='p-'+pr.pos;el.style.fontSize={s:'22px',m:'28px',l:'36px'}[pr.size];el.style.color=pr.color;
 el.style.background={none:'transparent',semi:'rgba(0,0,0,.55)',box:'#000'}[pr.bg];el.style.textShadow=pr.bg==='none'?'0 2px 6px #000,0 0 2px #000':'none'}
async function osAuto(){const pr=pref(PK);if(!OS.on()||!PL)return;if(pr.s2&&pr.s2!=='off'&&!EXT2)setTimeout(()=>{if(PL&&!EXT2)s2Start(pr.s2)},1500);if(pr.os&&pr.osid&&PL&&pr.osid!==PL.id)pr.os=null;if(pr.os&&String(pr.os).indexOf('tr:')===0){const c=mtLoad(String(pr.os).slice(3));if(c&&c.length){mtShow(c,String(pr.os).slice(3));osd('Türkçe çeviri yüklendi');return}pr.os=null}
 if(pr.os){const me=PL;OS.fetchSub(pr.os).then(tx=>{if(PL!==me)return;const c=parseSrt(tx);if(c.length){extStart(c,{fid:pr.os,lang:wantSub(),rel:''});osd(lname(wantSub())+' altyazı internetten eklendi')}}).catch(()=>osFind(true));return}osFind(true)}
async function osFind(auto){if(!OS.on()||OS.busy||!PL||PL.k==='live')return;OS.busy=true;const me=PL,ws=wantSub(),lang=ws==='off'?'tur':ws;
 try{OS.fb=null;const r=await OS.search(PL,lang);if(PL!==me)return;OS.res=r;LOG.add('info','İnternette altyazı arandı',{dil:lang,sonuc:r.length,otomatik:!!auto,sorgu:OS.lastQ||'',toplam:OS.lastN});
  if(!r.length&&lang!=='eng'){const r2=await OS.search(PL,'eng');if(PL!==me)return;if(r2.length){OS.res=r2;OS.fb=lang;LOG.add('info','İngilizce yedek altyazı bulundu',{sonuc:r2.length,sorgu:OS.lastQ||''});if(auto){if(pref(PK).mt&&ST.deepl&&lang==='tur')await mtRun(r2[0],true);else await osUse(r2[0],true)}return}}
  if(!r.length){LOG.add('info','İnternette altyazı yok',{dil:lang,sorgu:OS.lastQ||''});if(!auto)osd('İnternette '+lname(lang)+(lang!=='eng'?' ve İngilizce':'')+' altyazı bulunamadı');return}
  if(auto)await osUse(r[0],true)}catch(e){LOG.add('warn','İnternet altyazısı hatası: '+e.message,{});if(!auto)osd('Altyazı aranamadı: '+e.message)}
 finally{OS.busy=false;panRefresh()}}
/* ===== DeepL: İngilizce altyazıyı Türkçeye çevirir. Anahtar sadece bu TV'de (ST.deepl) saklanır, koda yazılmaz ===== */
const DL={base(k){return/:fx$/.test(k||'')?'https://api-free.deepl.com':'https://api.deepl.com'},
 async req(path,body,key){const k=key||ST.deepl;for(let n=0;n<3;n++){const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);let r;
  try{r=await fetch(this.base(k)+path,{method:body?'POST':'GET',headers:{Authorization:'DeepL-Auth-Key '+k,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:c.signal})}finally{clearTimeout(t)}
  if(r.status===429||r.status>=500){await new Promise(z=>setTimeout(z,1500*(n+1)));continue}
  if(r.status===456)throw new Error('Bu ayki DeepL çeviri hakkı doldu');if(r.status===403)throw new Error('DeepL anahtarı geçersiz');if(!r.ok)throw new Error('DeepL '+r.status);return await r.json()}throw new Error('DeepL şu an yoğun, biraz sonra tekrar dene')},
 usage(k){return this.req('/v2/usage',null,k)},
 async tr(texts,onp){const out=[];for(let i=0;i<texts.length;i+=50){const j=await this.req('/v2/translate',{text:texts.slice(i,i+50),source_lang:'EN',target_lang:'TR',split_sentences:'nonewlines',preserve_formatting:true});
  (j.translations||[]).forEach(x=>out.push(x.text));if(onp)onp(Math.min(100,Math.round((i+50)/texts.length*100)))}return out}};
const MTX={busy:false,p:0};
function mtLoad(fid){try{const v=JSON.parse(localStorage.getItem('rg-tr-'+fid)||'null');return Array.isArray(v)?v.map(x=>({s:x[0],e:x[1],t:x[2]})):null}catch(e){return null}}
function mtSave(fid,c){try{const ix=JSON.parse(localStorage.getItem('rg-tr-idx')||'[]').filter(x=>x!==fid);ix.push(fid);while(ix.length>8)localStorage.removeItem('rg-tr-'+ix.shift());
 localStorage.setItem('rg-tr-'+fid,JSON.stringify(c.map(x=>[x.s,x.e,x.t])));localStorage.setItem('rg-tr-idx',JSON.stringify(ix))}catch(e){}}
function mtShow(c,fid){extStart(c,{fid:'tr:'+fid,lang:'tur',rel:'DeepL makine çevirisi',mt:1});const pr=pref(PK);pr.mt=1;pr.os='tr:'+fid;pr.osid=PL&&PL.id;savePF();panRefresh()}
async function mtRun(x,auto){if(!PRO()||MTX.busy||!ST.deepl||!x)return;const me=PL,fid=x.fid;const c0=mtLoad(fid);if(c0&&c0.length){mtShow(c0,fid);return osd('Türkçe çeviri yüklendi')}
 MTX.busy=true;MTX.p=0;panRefresh();osd('İngilizce altyazı Türkçeye çevriliyor…',true);const t0=Date.now();
 try{const tx=await OS.fetchSub(fid);if(PL!==me)return;const c=parseSrt(tx);if(!c.length)throw new Error('Altyazı dosyası okunamadı');
  const out=await DL.tr(c.map(q=>subClean(q.t).replace(/\n+/g,' ')),p=>{MTX.p=p;if(scr==='player')osd('Türkçeye çevriliyor… %'+p,true)});if(PL!==me)return;
  const c2=c.map((q,i)=>({s:q.s,e:q.e,t:out[i]||q.t}));mtSave(fid,c2);mtShow(c2,fid);osd('Türkçe çeviri hazır (makine çevirisi)');
  LOG.add('info','Altyazı DeepL ile çevrildi',{satir:c.length,karakter:c.reduce((a,q)=>a+q.t.length,0),sn:Math.round((Date.now()-t0)/1000),otomatik:!!auto})}
 catch(e){osd('Çeviri yapılamadı: '+e.message);LOG.add('warn','DeepL çeviri hatası: '+e.message,{})}finally{MTX.busy=false;panRefresh()}}
/* telefondan anahtar: TV'de kod ve QR, telefonda anahtarı yapıştırma sayfası (eşleştirme altyapısı) */
const KEYP={on:false,code:null,secret:null,t:null,back:null,
 async start(){this.stop(true);this.back=cur;this.on=true;$('#kov').classList.add('on');$('#kst').textContent='Kod alınıyor…';$('#kcode').textContent='';$('#kqr').innerHTML='';focus($('#kov [data-f]'));
  const n=new Uint32Array(PAIR.rnd(4).buffer)[0],code=String(100000+n%900000),secret=[...PAIR.rnd(18)].map(b=>b.toString(16).padStart(2,'0')).join('');
  let ok=false;try{ok=await PAIR.rpc('ragnar_pair_create',{p_code:code,p_secret:secret})}catch(e){}if(!this.on)return;if(!ok){$('#kst').textContent='Kod alınamadı, tekrar deneniyor…';this.t=setTimeout(()=>this.on&&this.start(),3000);return}
  this.code=code;this.secret=secret;this.exp=Date.now()+9.5*60000;const url='https://ceude.github.io/ragnar-app/key/?c='+code;$('#kcode').textContent=code.slice(0,3)+' '+code.slice(3);$('#kst').textContent='Telefonda anahtar bekleniyor…';
  needQR(()=>{try{$('#kqr').innerHTML=qrSvg(url)}catch(e){}});this.poll()},
 poll(){clearTimeout(this.t);this.t=setTimeout(async()=>{if(!this.on)return;if(Date.now()>this.exp)return this.start();let p=null;try{p=await PAIR.rpc('ragnar_pair_take',{p_code:this.code,p_secret:this.secret})}catch(e){}
  if(!this.on)return;if(!p)return this.poll();let o={};try{o=JSON.parse(p)}catch(e){}const k=String(o.deepl||'').trim();if(!k){$('#kst').textContent='Anahtar boş geldi, tekrar gönder.';return this.start()}
  $('#kst').textContent='Anahtar deneniyor…';try{const u=await DL.usage(k);ST.deepl=k;saveST();const left=Math.max(0,(u.character_limit||0)-(u.character_count||0));this.stop();
   toast('DeepL bağlandı','Bu ay kalan çeviri hakkı: '+left.toLocaleString(I18N.loc())+' karakter. Altyazı panelinde "İngilizceyi Türkçeye çevir" seçeneği çıkacak.','',7000);LOG.add('info','DeepL bağlandı',{kalan:left});if(cv==='settings')render('settings',null,false)}
  catch(e){$('#kst').textContent=e.message+'. Doğru anahtarı tekrar gönder.';LOG.add('warn','DeepL anahtarı denenemedi: '+e.message,{});this.start()}},2500)},
 stop(keep){clearTimeout(this.t);if(!this.on)return;this.on=false;$('#kov').classList.remove('on');if(!keep&&this.back&&this.back.isConnected)focus(this.back)}};
async function osUse(x,auto){const me=PL;try{const tx=await OS.fetchSub(x.fid);if(PL!==me)return;const c=parseSrt(tx);if(!c.length)throw new Error('Altyazı dosyası okunamadı');
  extStart(c,x);pref(PK).os=x.fid;pref(PK).osid=PL&&PL.id;pref(PK).mt=0;savePF();osd(lname(x.lang)+' altyazı internetten eklendi'+(OS.left!=null&&OS.left<3?' (bugün '+OS.left+' indirme hakkı kaldı)':''));panRefresh()}
 catch(e){osd('Altyazı indirilemedi: '+e.message);LOG.add('warn','İnternet altyazısı indirilemedi: '+e.message,{})}}

/* MKV dosyasının başındaki parça listesinden altyazı dillerini oku (yayın açılmadan önce, tek kısa istek) */
const MKV={
 why:'',
 async grab(url,range,max){const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);let parts=[],n=0,st=0,ct='';
  try{const r=await fetch(url,{headers:{Range:range},signal:c.signal});st=r.status;ct=(r.headers&&r.headers.get&&r.headers.get('content-type'))||'';if(!r.ok&&st!==206){this.why='HTTP '+st;return null}
   if(r.body&&r.body.getReader){const rd=r.body.getReader();while(n<max){const x=await rd.read();if(x.done)break;parts.push(x.value);n+=x.value.length;
     if(parts.length===1&&x.value.length>=8){const v=x.value;const ebml=v[0]===0x1A&&v[1]===0x45,mp4=String.fromCharCode(v[4],v[5],v[6],v[7])==='ftyp';if(range.indexOf('bytes=0')===0&&!ebml&&!mp4){this.why='biçim '+Array.from(v.subarray(0,8)).map(z=>z.toString(16).padStart(2,'0')).join('')+' '+ct;try{rd.cancel()}catch(e){}return null}}
     if(parts[0]&&parts[0][0]===0x1A&&n>=65536&&parts.length%8===0){const tk=this.parse(this.join(parts,n));if(tk){try{rd.cancel()}catch(e){}return{tk}}}}
    try{rd.cancel()}catch(e){}}else{const ab=new Uint8Array(await r.arrayBuffer());parts=[ab.subarray(0,max)];n=Math.min(max,ab.length)}
   return{b:this.join(parts,n),st}}catch(e){this.why=(e.name==='AbortError'?'zaman aşımı':'ağ hatası')+' ('+n+' bayt)';return null}finally{clearTimeout(t);try{c.abort()}catch(e){}}},
 async read(url){this.why='';if(!url||!/\/(series|movie)\//.test(url)&&!/\.(mkv|webm|mp4|m4v|mov)(\?|$)/i.test(url)){this.why='canlı/uygun değil';return null}
  const h=await this.grab(url,'bytes=0-1048575',1048576);if(!h)return null;if(h.tk)return h.tk;const b=h.b;
  if(b[0]===0x1A&&b[1]===0x45){const tk=this.parse(b);if(!tk)this.why='MKV parça listesi ilk 1 MB içinde değil';return tk}
  const r=MP4.parse(b);if(r&&r.tk)return r.tk;
  if(r&&r.tail){const t=await this.grab(url,'bytes=-4194304',4194304);if(!t)return null;const r2=MP4.scan(t.b);if(r2)return r2;this.why='MP4 moov dosya sonunda bulunamadı';return null}
  this.why='MP4 altyazı parçası yok';return r?[]:null},
 join(parts,n){const b=new Uint8Array(n);let o=0;for(const p of parts){b.set(p.subarray(0,Math.min(p.length,n-o)),o);o+=p.length;if(o>=n)break}return b},
 tryParse(parts,n){if(n<65536||parts.length%8)return null;return this.parse(this.join(parts,n),true)},
 vint(b,i,keep){const x=b[i];if(x===undefined)return null;let l=1,m=0x80;while(l<=8&&!(x&m)){l++;m>>=1}if(l>8||i+l>b.length)return null;let v=keep?x:(x&(m-1));for(let k=1;k<l;k++)v=v*256+b[i+k];
  const unk=!keep&&v===Math.pow(2,7*l)-1;return{v,l,unk}},
 str(b,i,n){let s='';for(let k=0;k<n;k++)s+=String.fromCharCode(b[i+k]);try{return decodeURIComponent(escape(s)).replace(/\0+$/,'')}catch(e){return s.replace(/\0+$/,'')}},
 uint(b,i,n){let v=0;for(let k=0;k<n;k++)v=v*256+b[i+k];return v},
 parse(b,partial,all){if(b.length<8||b[0]!==0x1A||b[1]!==0x45||b[2]!==0xDF||b[3]!==0xA3)return null;let i=0;
  const el=j=>{const id=this.vint(b,j,true);if(!id)return null;const sz=this.vint(b,j+id.l);if(!sz)return null;return{id:id.v,s:j+id.l+sz.l,e:sz.unk?b.length:j+id.l+sz.l+sz.v,unk:sz.unk}};
  let h=el(0);if(!h)return null;i=h.e;const sg=el(i);if(!sg||sg.id!==0x18538067)return null;i=sg.s;
  while(i<b.length){const x=el(i);if(!x)return null;if(x.id===0x1F43B675)return null;
   if(x.id===0x1654AE6B){if(x.e>b.length)return null;const out=[];let j=x.s;
    while(j<x.e){const te=el(j);if(!te)break;if(te.id===0xAE){const t={type:0,lang:'',bcp:'',name:'',forced:0,def:1,codec:''};let k=te.s;
      while(k<te.e){const f=el(k);if(!f)break;const n=f.e-f.s;
       if(f.id===0x83)t.type=this.uint(b,f.s,n);else if(f.id===0x22B59C)t.lang=this.str(b,f.s,n);else if(f.id===0x22B59D)t.bcp=this.str(b,f.s,n);
       else if(f.id===0x536E)t.name=this.str(b,f.s,n);else if(f.id===0x55AA)t.forced=this.uint(b,f.s,n);else if(f.id===0x88)t.def=this.uint(b,f.s,n);else if(f.id===0x86)t.codec=this.str(b,f.s,n);k=f.e}
      if(all||t.type===0x11)out.push(t)}j=te.e}
    if(all)return out;return out.map(t=>({lang:normLang(t.bcp||t.lang||'eng'),name:t.name,forced:!!t.forced,sdh:/sdh|hearing|cc\b|i[sş]itme|hoh/i.test(t.name),codec:t.codec}))}
   if(x.unk)return null;i=x.e}
  return null}};
const MP4={
 u32(b,i){return((b[i]<<24)>>>0)+(b[i+1]<<16)+(b[i+2]<<8)+b[i+3]},
 typ(b,i){return String.fromCharCode(b[i],b[i+1],b[i+2],b[i+3])},
 kids(b,s,e,cb){let i=s;while(i+8<=e){let sz=this.u32(b,i),hl=8;const t=this.typ(b,i+4);if(sz===1){sz=this.u32(b,i+8)*4294967296+this.u32(b,i+12);hl=16}else if(sz===0)sz=e-i;if(sz<hl)return false;if(cb(t,i+hl,Math.min(e,i+sz),i+sz>e)===false)return false;i+=sz}return true},
 trak(b,s,e){let h='',lang='',el='',nm='';this.kids(b,s,e,(t,a,z)=>{if(t!=='mdia')return;this.kids(b,a,z,(t2,a2,z2)=>{
   if(t2==='hdlr'){h=this.typ(b,a2+8);let k=a2+24,q='';while(k<z2&&b[k])q+=String.fromCharCode(b[k++]);nm=q}
   else if(t2==='mdhd'){const v=b[a2],o=a2+(v===1?32:20),x=(b[o]<<8)|b[o+1];lang=String.fromCharCode(((x>>10)&31)+96,((x>>5)&31)+96,(x&31)+96)}
   else if(t2==='elng'){let k=a2+4,q='';while(k<z2&&b[k])q+=String.fromCharCode(b[k++]);el=q}})});
  return{h,lang:el||lang,nm}},
 moov(b,s,e){const out=[];this.kids(b,s,e,(t,a,z)=>{if(t==='trak'){const r=this.trak(b,a,z);if(['sbtl','subt','text','subp'].indexOf(r.h)>=0)out.push({codec:r.h==='subp'?'subp':'text',lang:normLang(r.lang==='und'?'':r.lang),name:r.nm,forced:/forced|zorunlu/i.test(r.nm),sdh:/sdh|hearing|cc\b/i.test(r.nm)})}});return out},
 parse(b){if(this.typ(b,4)!=='ftyp')return null;let res=null;this.kids(b,0,b.length,(t,a,z,cut)=>{if(t==='moov'){if(cut){res={tail:false,cut:true};return false}res={tk:this.moov(b,a,z)};return false}if(t==='mdat'){res={tail:true};return false}});
  return res&&res.cut?null:res||{tail:true}},
 scan(b){for(let i=4;i+4<b.length;i++){if(b[i]===0x6d&&b[i+1]===0x6f&&b[i+2]===0x6f&&b[i+3]===0x76){const sz=this.u32(b,i-4);if(sz>16&&i-4+sz<=b.length){const tk=this.moov(b,i+4,i-4+sz);return tk}}}return null}};
const normLang=c=>{c=String(c||'').toLowerCase().split(/[-_]/)[0];return({is:'isl',ice:'isl',et:'est',lt:'lit',lv:'lav',mk:'mkd',mac:'mkd',ms:'msa',may:'msa',sk:'slk',slo:'slk',sl:'slv',vi:'vie',ca:'cat',eu:'eus',gl:'glg',kk:'kaz',az:'aze',sq:'sqi',alb:'sqi',bs:'bos',ku:'kur',ur:'urd',bn:'ben',ta:'tam',te:'tel',tr:'tur',en:'eng',de:'deu',ger:'deu',fr:'fra',fre:'fra',es:'spa',it:'ita',ru:'rus',ar:'ara',pt:'por',nl:'nld',dut:'nld',pl:'pol',ro:'ron',rum:'ron',sv:'swe',no:'nor',nob:'nor',da:'dan',cs:'ces',cze:'ces',hu:'hun',fi:'fin',id:'ind',hr:'hrv',uk:'ukr',bg:'bul',sr:'srp',el:'ell',gre:'ell',he:'heb',fa:'fas',per:'fas',ja:'jpn',ko:'kor',zh:'zho',chi:'zho',th:'tha',hi:'hin'})[c]||(c==='und'?'':c)};
const tlang=x=>x?(x.lang||TLD[x.i]||''):'';
const tname=(x,j)=>{const l=tlang(x);if(!l)return'Altyazı '+(j+1);const m=MKN[x.i];if(m&&(m.forced||m.sdh))return lname(l)+(m.forced?' (yalnız yabancı konuşmalar)':' (işitme engelli)');const same=TRK.tx.filter(y=>lname(tlang(y))===lname(l)&&!(MKN[y.i]&&(MKN[y.i].forced||MKN[y.i].sdh)));const k=same.indexOf(x);return lname(l)+(same.length>1&&k>0?' '+(k+1):'')};
const wantSub=()=>{const pr=pref(PK);return pr.s||['tur','off','eng'][ST.sub||0]};
function applyTracks(){extStop();OS.res=null;const pr=pref(PK),au=AV.tracks('AUDIO'),tx=AV.tracks('TEXT');TRK={au,tx,ca:au[0]?au[0].i:-1,cs:-1};scanStop();LRN=null;MKCHK=0;if(pr.tlv!==2){delete pr.tl;pr.tlv=2}TLD=Object.assign({},pr.tl||{});MKN={};MKOK=false;
 if(pr.mk&&tx.length){const txt=pr.mk.filter(m=>!m.codec||/^S_TEXT|^tx3g|^wvtt|^text|^stpp/i.test(m.codec)),trunc=txt.length>tx.length&&tx.length>=20,L=pr.mk.length===tx.length?pr.mk:txt.length===tx.length?txt:trunc?txt.slice(0,tx.length):null;
  if(L){TLD={};tx.forEach((x,j)=>{const m=L[j];if(m.lang)TLD[x.i]=m.lang;MKN[x.i]=m});MKOK=tx.every(x=>!!tlang(x));if(trunc)MKCHK=1}
  else{LOG.add('warn','Altyazı sayısı tutmadı',{dosyada:pr.mk.length,metin:txt.length,tv:tx.length,kodekler:[...new Set(pr.mk.map(m=>m.codec))].join(' ')});delete pr.mk;delete pr.mkx;savePF()}}
 if(au.length||tx.length)LOG.add('info','Parçalar: '+clean(PL.k==='ep'?PL.sname:PL.name),{ses:au.map(x=>x.raw).join(' | ').slice(0,700),altyazi:tx.map(x=>x.raw).join(' | ').slice(0,1200)});
 const want=pr.a||(ST.aud?null:'tur');const ta=want&&au.find(x=>lname(x.lang)===lname(want));if(ta){AV.sel('AUDIO',ta.i);TRK.ca=ta.i}
 const ws=wantSub(),same=ws!=='off'?tx.filter(x=>tlang(x)&&lname(tlang(x))===lname(ws)):[];const ts=same.find(x=>!(MKN[x.i]&&(MKN[x.i].forced||MKN[x.i].sdh)))||same[0];
 if(ts){AV.silent(false);AV.sel('TEXT',ts.i);TRK.cs=ts.i;if(!ts.lang)LRN={i:ts.i,txt:'',n:0,verify:ws,chk:MKCHK}}
 else{AV.silent(true);if(tx.some(x=>!tlang(x)))scanStart(ws==='off'?null:ws);else if(ws!=='off')osAuto()}
 trkLabel();applySubOff()}
function trkLabel(){const a=TRK.au.find(x=>x.i===TRK.ca),j=TRK.tx.findIndex(x=>x.i===TRK.cs);$('#trk').textContent=`${a?lname(a.lang)+' ses':'Varsayılan ses'}, ${EXT?lname(EXT.info.lang)+(EXT.info.mt?' altyazı (makine çevirisi)':' altyazı (internet)'):SC?'altyazı dilleri tanınıyor':j>=0?tname(TRK.tx[j],j)+' altyazı':'altyazı kapalı'}`}
/* dili yazmayan altyazıları sırayla dinleyip tanı; istenen dil bulununca onu aç */
function scanStart(want,restore,pan){scanStop();const q=TRK.tx.filter(x=>!tlang(x)).map(x=>x.i);if(!q.length)return;SC={q,want:want||null,restore:restore==null?-1:restore,pan:pan?1:0,miss:0,cur:-1,txt:'',n:0,t:null,t0:Date.now()};$('#sub').style.display='none';AV.silent(false);scanNext();trkLabel()}
function panRefresh(){if(scr==='player'&&!$('#pan').classList.contains('hide')&&!panLive){const f=cur&&cur.dataset.k?`#pan [data-k="${cur.dataset.k}"][data-v="${cur.dataset.v}"]`:null;drawPan();focus((f&&$(f))||$('#pan [data-f]'))}}
function scanNext(timeout){if(!SC)return;clearTimeout(SC.t);if(paused&&scr==='player')return;if(timeout===true&&SC.cur>=0&&!TLD[SC.cur]&&SC.miss<TRK.tx.length*2){SC.miss++;SC.q.push(SC.cur)}if(!SC.q.length)return scanEnd(SC.restore);SC.prev=SC.lastTx||'';SC.cur=SC.q.shift();SC.txt='';SC.n=0;SC.seen={};SC.sw=Date.now();AV.sel('TEXT',SC.cur);SC.t=setTimeout(()=>scanNext(true),SC.pan?6000:9000);panRefresh()}
function scanEnd(sel){const c=SC;if(!c)return;clearTimeout(c.t);SC=null;if(c.want&&!c.pan&&sel===c.restore&&!TRK.tx.some(x=>lname(tlang(x))===lname(c.want)))setTimeout(osAuto,300);LOG.add('info','Altyazı dilleri: '+TRK.tx.map((x,j)=>(j+1)+'='+(tlang(x)||'?')).join(' '),{sure_sn:Math.round((Date.now()-(c.t0||Date.now()))/1000)});const t=TRK.tx.find(x=>x.i===sel);if(t){AV.silent(false);AV.sel('TEXT',t.i);TRK.cs=t.i}else{AV.silent(true);TRK.cs=-1;$('#sub').style.display='none'}
 pref(PK).tl=Object.assign({},TLD);savePF();trkLabel();panRefresh()}
function scanStop(){if(SC){clearTimeout(SC.t);SC=null}}
function subLearn(tx){tx=tx&&subClean(tx);if(SC){if(!tx)return true;const nt=String(tx).trim();if(Date.now()-(SC.sw||0)<1200||nt===SC.prev||(SC.seen&&SC.seen[nt]))return true;SC.seen=SC.seen||{};SC.seen[nt]=1;SC.txt+=' '+tx;SC.n++;const g=detectLang(SC.txt,SC.n);if(g){TLD[SC.cur]=g;if(SC.want&&lname(g)===lname(SC.want)){const i=SC.cur;scanEnd(i);osd(lname(g)+' altyazı bulundu')}else scanNext()}return true}
 if(LRN&&tx&&LRN.i===TRK.cs){LRN.txt+=' '+tx;LRN.n++;const g=detectLang(LRN.txt,LRN.n);if(g){const L=LRN;LRN=null;TLD[L.i]=g;if(L.setPref)pref(PK).s=g;pref(PK).tl=Object.assign({},TLD);savePF();trkLabel();
   if(L.chk)LOG.add(lname(g)===lname(L.verify)?'info':'warn','Kırpılmış altyazı eşlemesi '+(lname(g)===lname(L.verify)?'doğrulandı':'tutmadı'),{beklenen:L.verify,bulunan:g});
   if(L.verify&&lname(g)!==lname(L.verify)){if(L.chk){const pr0=pref(PK);delete pr0.mk;pr0.mkx=2;savePF();MKN={};MKOK=false;TLD={}}$('#sub').style.display='none';AV.silent(true);TRK.cs=-1;scanStart(L.verify);return true}}}
 return false}
const subClean=t=>String(t||'').replace(/\{\\[^}]*\}/g,'').replace(/\\[Nn]/g,'\n').replace(/\\h/g,' ').replace(/<[^>]+>/g,'').trim();
let SUBAPI=false;
/* dosyadaki altyazıyı TV oynatıcısının kendisi kaydırır: iki yöne de çalışır, gecikme ile titremez */
function applySubOff(){SUBAPI=false;if(!isTV||EXT||scr!=='player')return;const n=pref(PK).sd||0;try{webapis.avplay.setSubtitlePosition(Math.round(n*1000));SUBAPI=true}catch(e){SUBAPI=false}}
function showSub(tx,d){if(SC&&tx)SC.lastTx=String(tx).trim();if(scr==='player'&&subLearn(tx))return;if(EXT||TRK.cs<0)return;const sd=scr==='player'&&!SUBAPI?(pref(PK).sd||0):0;if(sd>0){setTimeout(()=>{if(!EXT&&TRK.cs>=0)showSub0(tx,d)},sd*1000);return}showSub0(tx,d)}
let SUBLAST={tx:'',at:0};
function showSub0(tx,d){const el=$('#sub'),pr=pref(PK);clearTimeout(subT);if(tx)SUBLAST={tx:subClean(tx),at:Date.now()};if(!tx){el.style.display='none';s2Pos();return}setTimeout(s2Pos,0);
 el.innerHTML=esc(subClean(tx)).replace(/\n/g,'<br>');el.style.display='block';el.className='p-'+pr.pos;el.style.fontSize={s:'22px',m:'28px',l:'36px'}[pr.size];el.style.color=pr.color;
 el.style.background={none:'transparent',semi:'rgba(0,0,0,.55)',box:'#000'}[pr.bg];el.style.textShadow=pr.bg==='none'?'0 2px 6px #000,0 0 2px #000':'none';subT=setTimeout(()=>el.style.display='none',Math.max(1200,+d||3000))}
/* parça değişince TV oynatıcısı kendiliğinden durup kalkabiliyor: düğmedeki durumu oynatıcıya yeniden uygula */
function ppSync(){setTimeout(()=>{if(scr!=='player'||AV.st==='none')return;try{paused?AV.pause():AV.play()}catch(e){}drawPP();$('#player').classList.toggle('pz',!!paused)},400)}
function drawT(t){if(paused&&SK==null&&scr==='player'){if(drawT.pt!=null&&Math.abs(t-drawT.pt)>0.8){paused=false;try{HUE.pause(false)}catch(e){}drawPP();$('#player').classList.remove('pz')}drawT.pt=t}else drawT.pt=null;const d=AV.dur()/1000;$('#t1').textContent=fmt(t);$('#t2').textContent=d?fmt(d):'';$('#fl').style.width=d?Math.min(100,t/d*100)+'%':'0'}
function drawPP(){$('#bpp').innerHTML=paused?IC.play:IC.pause;$('#bpp').dataset.l=paused?'Devam':'Durdur'}
function osd(t,keep){const o=$('#'+scr+' .osd');if(!o)return;o.innerHTML=t;o.classList.toggle('ic',/^\s*<svg/.test(t));o.style.display='block';clearTimeout(osdT);if(!keep)osdT=setTimeout(()=>o.style.display='none',1100)}
function loadingOn(s,t){const l=$('#'+s+' .ld');l.querySelector('span').textContent=t||'';l.classList.add('on')}
function loadingOff(s){$('#'+s+' .ld').classList.remove('on')}
function wake(){if(!$('#player').classList.contains('ui')&&SK==null&&PL&&AV.st!=='none')drawT(AV.time()/1000);$('#player').classList.add('ui');clearTimeout(wT);wT=setTimeout(()=>{if(scr==='player'&&!paused&&$('#pan').classList.contains('hide')&&!$('#player .ov.on')&&!$('#nx').classList.contains('on')){if(cur&&cur.closest('#player'))unf();$('#player').classList.remove('ui');const o=$('#player .osd');if(o&&!MTX.busy)o.style.display='none'}},5000)}
function pause(){if(AV.st==='none')return;paused=!paused;HUE.pause(paused);paused?AV.pause():AV.play();if(SC){if(paused)clearTimeout(SC.t);else{SC.sw=Date.now();SC.t=setTimeout(()=>scanNext(true),9000)}}if(!$('#player').classList.contains('ui'))osd(paused?IC.pause:IC.play);$('#player').classList.toggle('pz',!!paused);drawPP();wake();if(paused)histSet(PL,AV.time()/1000,AV.dur()/1000)}
function seek(st){const d=AV.dur()/1000;if(!d)return osd('Bu içerikte sarma yok');if(SK==null)SK=AV.time()/1000;SK=Math.max(0,Math.min(d-2,SK+st));drawT(SK);osd(fmt(SK));
 clearTimeout(SKT);SKT=setTimeout(()=>{AV.seek(SK*1000);SK=null;drawT.pt=null},700)}
function nextEp(){if(!PL||PL.k!=='ep')return null;const i=EPS.findIndex(e=>e.id===PL.id);return i>=0?EPS[i+1]||null:null}
function prevEp(){if(!PL||PL.k!=='ep')return null;const i=EPS.findIndex(e=>e.id===PL.id);return i>0?EPS[i-1]:null}
function showNext(){nxOn=1;const n=nextEp();if(!n)return;nxC=10;$('#nxt').textContent=`S${n.season}:B${n.num}, ${n.name}`;$('#nxc').textContent='10 sn içinde başlıyor';$('#nx').classList.add('on');wake();focus($('[data-act=nxY]'))}
function playNext(){const n=nextEp();$('#nx').classList.remove('on');if(n){histSet(PL,AV.dur()/1000,AV.dur()/1000);openPlayer(n,0)}}
async function ensureEps(it){if(it.k!=='ep'||EPS.some(e=>e.id===it.id))return;try{const j=await API.seriesInfo(it.sid),E=j.episodes||{};EPS=[];Object.keys(E).sort((a,b)=>a-b).forEach(s=>(E[s]||[]).forEach(e=>EPS.push({k:'ep',id:String(e.id),ext:e.container_extension||'mp4',name:e.title||('Bölüm '+e.episode_num),season:+s,num:+e.episode_num||0,sid:it.sid,sname:it.sname,scover:it.scover,icon:(e.info&&e.info.movie_image)||it.scover,plot:(e.info&&e.info.plot)||''})))}catch(e){}}

/* ---------- ses/altyazı ve kanal ayarları paneli ---------- */
let panLive=false,SLEEP=null;
function openPan(){panLive=scr==='live';$('#'+scr).append($('#pan'));if(!panLive&&!SC&&TRK.tx.some(x=>!tlang(x)))scanStart(null,TRK.cs,1);drawPan();$('#pan').classList.remove('hide');clearTimeout(hideT);focus($('#pan .sel')||$('#pan [data-f]'))}
function panLeftClose(){if(!cur||!cur.closest('#pan'))return false;const g=cur.parentElement;if(g&&g.classList.contains('opts')){let p=cur.previousElementSibling;while(p&&!p.hasAttribute('data-f'))p=p.previousElementSibling;if(p)return false}
 if(scr==='live'){hidePan();return focus($('[data-act=lset]')),true}hidePan();unf();return true}
function hidePan(){$('#pan').classList.add('hide');if(SC&&SC.pan)scanEnd(SC.restore)}
function drawPan(){const k=panLive?'l:'+LV.id:PK,pr=pref(k),au=TRK.au,tx=TRK.tx;let g=[];
 g.push(['Ses','audio',au.length?au.map(x=>[x.i,lname(x.lang),[x.codec,x.ch?x.ch+' kanal':''].filter(Boolean).join(', ')]):[[-1,'Varsayılan','Yayında tek ses var']],TRK.ca]);
 const subNote=!panLive&&!MKOK&&!EXT&&tx.some(x=>!tlang(x));
 g.push([subNote?'Altyazı<small class="pnote">Altyazıların dilini tanımak için ekranda konuşma geçmesi gerekiyor; adlar izledikçe dolar.</small>':'Altyazı','sub',[[-1,'Kapalı'],...tx.map((x,j)=>[x.i,panLive?(x.lang?lname(x.lang):'Altyazı '+(j+1)):tname(x,j)+(SC&&!tlang(x)?' (tanınıyor)':'')])],SC?SC.restore:TRK.cs]);
 if(!panLive&&OS.on()){const R=OS.res;g.push(['İnternetten altyazı'+(OS.busy?'<small class="pnote">Aranıyor…</small>':R&&!R.length?'<small class="pnote">Bu içerik için bulunamadı.</small>':OS.fb?'<small class="pnote">'+lname(OS.fb)+' bulunamadı, İngilizce seçenekler gösteriliyor.</small>':''),'os',R&&R.length?R.map(x=>[x.fid,lname(x.lang)+(x.hi?' (işitme engelli)':'')+(x.ai?' (makine çevirisi)':''),(x.rel||'').slice(0,46)+' · '+x.dl+' indirme']):[['find',OS.busy?'Aranıyor…':(lname(wantSub()==='off'?'tur':wantSub())+' altyazı ara')]],EXT?EXT.info.fid:null])}
 if(!panLive&&OS.on()&&OS.res&&OS.res.some(x=>x.lang==='eng'))g.push(['Türkçeye çevir<small class="pnote">'+(!ST.deepl?'İngilizce altyazıyı makine çevirisiyle Türkçeye çevirmek için önce DeepL anahtarını bağla.':MTX.busy?'Çevriliyor… %'+MTX.p:EXT&&EXT.info.mt?'Şu an DeepL makine çevirisi gösteriliyor. Bu dizinin sonraki bölümlerinde kendiliğinden çevrilir.':'İngilizce altyazı DeepL ile Türkçeye çevrilir; bölüm başına birkaç saniye sürer.')+'</small>','mt',[[ST.deepl?'go':'key',!ST.deepl?'DeepL anahtarını bağla':MTX.busy?'Çevriliyor…':'İngilizceyi Türkçeye çevir']],null]);
 if(!panLive&&OS.on()){const o2=[['off','Kapalı'],['tur','Türkçe'],['eng','İngilizce'],['deu','Almanca']],au=((TRK.au||[]).find(x=>x.i===TRK.ca)||(TRK.au||[])[0]||{}).lang||'',ac={ger:'deu',fre:'fra',swe:'swe',spa:'spa',ita:'ita',kor:'kor',jpn:'jpn',rus:'rus',dut:'nld',nld:'nld',fra:'fra',dan:'dan',nor:'nor',fin:'fin',pol:'pol',por:'por',ara:'ara'}[String(au).toLowerCase()]||'';if(ac&&!o2.some(x=>x[0]===ac))o2.push([ac,lname(ac)+' (orijinal)']);
  if(EXT2&&EXT2.r&&EXT2.r.length>1)o2.push(['next','Başka dosya dene ('+(EXT2.i+2>EXT2.r.length?1:EXT2.i+2)+'/'+EXT2.r.length+')']);
  g.push(['İkinci altyazı<small class="pnote">'+(EXT2&&EXT2.busy?'Aranıyor…':'İki altyazı birlikte: ikinci altyazı internetten gelir, sarı renkte birincinin hemen üstünde durur. Seçim bu dizi ya da film için hatırlanır.'+(EXT2&&EXT2.orig?' Yayının kendi dilinde konuşmanın birebir dökümü olan dosyalar öne alınır.':''))+'</small>','s2',o2,EXT2?EXT2.lang:'off'])}
 if(!panLive&&EXT2&&EXT2.cues&&EXT2.cues.length){const o=s2Off();g.push(['İkinci altyazı zamanlaması<small class="pnote">'+s2Note(o)+'</small>','s2d',[['-5','− 5'],['-0.5','− 0,5'],EXT?['sync','Birinciyle eşitle']:['0','Sıfırla'],['0.5','+ 0,5'],['5','+ 5']],null])}
 if(!panLive){const sd=pref(PK).sd||0;g.push(['Altyazı zamanlaması<small class="pnote">Şu an: '+(sd>0?'+':'')+sd.toFixed(1)+' sn'+(sd?(sd>0?' (geç gösteriliyor)':' (erken gösteriliyor)'):'')+'</small>','sd',[['-5','− 5'],['-0.5','− 0,5'],['0','Sıfırla'],['0.5','+ 0,5'],['5','+ 5']],null])}
 if(!panLive){g.push(['Boyut','size',[['s','Küçük'],['m','Orta'],['l','Büyük']],pr.size],['Renk','color',[['#fff'],['#ffd84a'],['#7fdcff'],['#b6f08a']],pr.color],['Arka plan','bg',[['none','Yok'],['semi','Yarı saydam'],['box','Kutu']],pr.bg],['Konum','pos',[['alt','Alt'],['mid','Yukarı'],['top','Üst']],pr.pos])}
 else g.push(['Görüntü','fit',[[1,'Sığdır'],[0,'Doldur']],pr.fit],['Akış türü','hls',[[0,'TS'],[1,'HLS']],pr.hls],['Uyku zamanlayıcısı','sleep',[[0,'Kapalı'],[30,'30 dk'],[60,'60 dk'],[90,'90 dk']],ST.sleepSel||0],['Favori kanal','fav',[[0,'Favori değil'],[1,'Favorilerde']],isFav(LV.id)?1:0]);
 $('#pan').innerHTML=`<div class="btn sm" data-f data-act="panx" style="float:right">Kapat</div><h2>${panLive?'Kanal ayarları':'Ses ve altyazı'}</h2><small>${panLive?'Seçimlerin bu kanal için hatırlanır':PL&&PL.k==='ep'?'Seçimlerin bu dizi için hatırlanır':'Seçimlerin bu film için hatırlanır'}</small>`+g.map(([t,k,o,sel])=>`<div class="lbl">${t}</div><div class="${k==='audio'||k==='os'||k==='sub'&&o.length>3?'':'opts'}">${o.map(x=>{const s=String(x[0])===String(sel)?' sel':'';
  return k==='audio'||k==='os'&&x[2]?`<div class="op au${s}" data-f data-k="${k}" data-v="${x[0]}"><span>${esc(x[1])}</span><small>${esc(x[2]||'')}</small></div>`:k==='color'?`<div class="op sw${s}" data-f data-k="${k}" data-v="${x[0]}" style="background:${x[0]}"></div>`:`<div class="op${s}${k==='sub'&&o.length>3?' au':''}" data-f data-k="${k}" data-v="${x[0]}">${esc(x[1])}</div>`}).join('')}</div>`).join('')}
function pick(k,v){const pk=panLive?'l:'+LV.id:PK,pr=pref(pk);
 if(k==='mt'){if(v==='key'){KEYP.start();return}if(v==='go'){const x=(OS.res||[]).find(r=>r.lang==='eng');if(x)mtRun(x,false);return}return}
 if(k==='s2'){if(v==='next'){if(EXT2&&EXT2.r){const L=EXT2.lang,n=(EXT2.i+1)%EXT2.r.length;s2Start(L,n).then(()=>{if(EXT2&&EXT2.cues&&EXT2.cues.length)osd('İkinci altyazı: '+(n+1)+'. dosya')})}return drawPan()}pr.s2=v;savePF();if(v==='off'){s2Stop();osd('İkinci altyazı kapalı')}else s2Start(v);return drawPan()}
 if(k==='audio'){const t=TRK.au.find(x=>String(x.i)===v);if(t){AV.sel('AUDIO',t.i);TRK.ca=t.i;pr.a=t.lang;ppSync()}}
 else if(k==='os'){if(v==='find'){osFind(false);drawPan();return focus($('#pan [data-k="os"]'))}const x=(OS.res||[]).find(r=>String(r.fid)===v);if(x)osUse(x,false);return}
 else if(k==='s2d'){if(!EXT2)return;if(v==='sync'){s2Sync(true)}else if(v==='0'){pr.s2d=0;EXT2.rel=null}else{pr.s2d=Math.max(-90,Math.min(90,Math.round(((pr.s2d||0)+(+v))*10)/10))}EXT2.last=-2;savePF();
  {const ob=$(`#pan [data-k="s2d"][data-v="${v}"]`),nt=ob&&ob.parentElement.previousElementSibling&&ob.parentElement.previousElementSibling.querySelector('.pnote');if(nt)nt.textContent=s2Note(s2Off());else{drawPan();focus($(`#pan [data-k="s2d"][data-v="${v}"]`))}}return}
 else if(k==='sd'){const was=pr.sd||0;let n=v==='0'?0:Math.round((was+(+v))*10)/10;n=Math.max(-60,Math.min(60,n));pr.sd=n;applySubOff();if(n<0&&!EXT&&!SUBAPI){osd('Dosyadaki altyazı bu TV\'de yalnızca geciktirilebilir');n=0;pr.sd=0}if(EXT)EXT.last=-2;if(EXT2)EXT2.last=-2;savePF();
  {const ob=$(`#pan [data-k="sd"][data-v="${v}"]`),nt=ob&&ob.parentElement.previousElementSibling&&ob.parentElement.previousElementSibling.querySelector('.pnote');if(nt)nt.textContent='Şu an: '+(n>0?'+':'')+n.toFixed(1)+' sn'+(n?(n>0?' (geç gösteriliyor)':' (erken gösteriliyor)'):'');else{drawPan();focus($(`#pan [data-k="sd"][data-v="${v}"]`))}}osd('Altyazı: '+(n>0?'+':'')+n.toFixed(1)+' sn');return}
 else if(k==='sub'){extStop();pr.os=null;scanStop();LRN=null;if(v==='-1'){AV.silent(true);TRK.cs=-1;pr.s='off';$('#sub').style.display='none'}else{const t=TRK.tx.find(x=>String(x.i)===v);if(t){AV.silent(false);AV.sel('TEXT',t.i);ppSync();applySubOff();TRK.cs=t.i;if(panLive)pr.s=t.lang;else{const l=tlang(t);if(l)pr.s=l;else LRN={i:t.i,txt:'',n:0,setPref:1}}}}}
 else if(k==='fit'){pr.fit=+v;AV.mode(+v===1)}
 else if(k==='hls'){pr.hls=+v;pr.hs=1;savePF();drawPan();tuneLive(LV,true);return focus($(`#pan [data-k="${k}"][data-v="${v}"]`))}
 else if(k==='sleep'){ST.sleepSel=+v;clearTimeout(SLEEP);if(+v)SLEEP=setTimeout(()=>{exit();toast('Uyku zamanlayıcısı','Yayın kapatıldı.')},+v*60000)}
 else if(k==='fav'){favToggle(LV);favDraw()}
 else pr[k]=v;
 savePF();if(!panLive)trkLabel();drawPan();focus($(`#pan [data-k="${k}"][data-v="${v}"]`))}

const skMark=()=>$('#player').classList.toggle('sk',!cur);
function pKey(e,m,b,cu,cd,pp,ff,rw){wake();setTimeout(skMark,0);const pan=!$('#pan').classList.contains('hide'),ov=$('#player .ov.on'),nx=$('#nx').classList.contains('on');
 if(b){if(pan){hidePan();return unf()}if(nx){$('#nx').classList.remove('on');return unf()}if(cur&&!ov)return unf();histSet(PL,AV.time()/1000,AV.dur()/1000);return exitTo(false)}
 if(pan&&!ov&&m==='l'&&panLeftClose())return;
 if(pan||ov){if(m)move(m);else if(e.keyCode===13)ok(cur);return}
 if(pp)return pause();if(ff||rw)return seek(ff?30:-30);
 if(cu||cd){const n=cu?nextEp():prevEp();if(n){histSet(PL,AV.time()/1000,AV.dur()/1000);return openPlayer(n,0)}return osd(PL.k!=='ep'?'Film':cu?'Son bölüm':'İlk bölüm')}
 if(cur){if(m){const nbOn=()=>{const n=$('#nxb');return n&&n.classList.contains('on')?n:null};if(cur.id==='nxb'||cur.id==='isk'){if(m==='d'){unf();return skMark()}if(m==='u')return focus($('#player [data-act=back]'));return}const bot=cur.closest('.cbot'),top=cur.closest('.ctop'),row=cur.closest('.prow'),chips=cur.closest('.cb');if(cur.id==='bpp'&&(m==='l'||m==='r')){if(!e.repeat)hold=0;hold++;const st=hold<5?10:hold<15?30:60;return seek(m==='r'?st:-st)}if(m==='u'&&chips)return focus($('#bpp'));if(m==='d'&&row)return focus($('#player .cb [data-f]'));if(m==='d'&&top&&nbOn())return focus(nbOn());if((m==='u'&&row)||(m==='d'&&top)){unf();return skMark()}if((m==='u'&&top)||(m==='d'&&chips))return;move(m);return}if(e.keyCode===13)return ok(cur)}
 if(m==='l'||m==='r'){if(!e.repeat)hold=0;hold++;const st=hold<5?10:hold<15?30:60;return seek(m==='r'?st:-st)}
 if(m==='u'){const nb=$('#isk.on')||$('#nxb');if(nb&&nb.classList.contains('on')&&$('#player').classList.contains('ui'))return focus(nb);return focus($('#player [data-act=back]'))}
 if(e.keyCode===13){if(!paused&&AV.st!=='none')pause();return focus($('#bpp'))}
 if(m==='d')return focus($('#bpp'))}

/* ---------- canlı tv ---------- */
let LV=null,prevLV=null,hideT,lag=0,lpaused=false,pausedAt=0,LGT,LEPG=[],ltry=0;
const chNum=c=>CTX.own?CTX.findIndex(x=>x.id===c.id)+1:(c.num||'');
function openLive(key,ctx){const it=REG.get(key);if(!it)return;
 if(!(ctx&&ctx.own)&&it.cat&&ACC&&ACC.type==='xt')API.items('live',it.cat).then(L=>{if(!LV||LV.id!==it.id||!L.length||!L.some(c=>c.id===it.id))return;CTX=L.slice().sort((a,b)=>(a.num||1e9)-(b.num||1e9));if(scr==='live')liveDraw()}).catch(()=>{});const hadMini=scr==='app'&&AV.st!=='none';if(scr!=='live')retSel=cur?selOf(cur):null;if(ctx)CTX=ctx;else if(!CTX.some(c=>c.id===it.id))CTX=[it];
 miniStop();go('live');$('#live').append($('#pan'));hidePan();$('#epg').classList.remove('on');$('#lerr2').classList.remove('on');unf();
 if(hadMini){LV=null;liveDraw0(it);setTimeout(()=>tuneLive(it),900)}else tuneLive(it)}
function liveDraw0(it){LV=it;liveDraw();loadingOn('live','')}
function tuneLive(it,force){if(!it)return;if(!LV||LV.id!==it.id)LREC=[];if(LV&&LV.id!==it.id)prevLV=LV;LV=it;lag=0;lpaused=false;ltry=0;ST.lastCh=it;saveST();liveDraw();clearTimeout(tuneLive.t);AV.close();loadingOn('live','');tuneLive.t=setTimeout(()=>{if(LV===it)liveOpen(force)},250)}
const fmtKey=()=>'fmt_'+((ACC&&ACC.srv)||'');let LREC=[];
function recOK(){const n=Date.now();LREC=LREC.filter(t=>n-t<300000);if(LREC.length>=2)return false;LREC.push(n);return true}
const erTx=er=>(er&&(er.name||er.message||er.code))||(typeof er==='string'?er:'bilinmeyen hata');
function liveFail(it,er){loadingOff('live');$('#lerrt').textContent=`${clean(it.name)} şu an açılamıyor. Kanal yayında olmayabilir ya da sunucu yoğun olabilir. (Kod: ${erTx(er)})`;$('#lerr2').classList.add('on');focus($('[data-act=lretry]'))}
let LRC=0;
function liveOpen(rc){const it=LV,pr=pref('l:'+it.id);LRC=rc||0;if(!it.radio&&RADS.some(r=>r.id===it.id))it.radio=true;if(it.web&&RADS.some(r=>r.id===it.id)){CTX=RADS.slice();CTX.own=true}radView(it);$('#lerr2').classList.remove('on');loadingOn('live','');TRK={au:[],tx:[],ca:-1,cs:-1};
 const arch=lag>0&&it.arch,pf=pr.hls===1||ST[fmtKey()]==='m3u8'||false,alt=LRC?pf:ltry===1?!pf:pf,url=arch?API.tsUrl(it,Date.now()-lag*1000,Math.max(60,Math.ceil(lag/60)+30)):API.url(it,alt),t0=Date.now();let ready=false;
 AV.open(url,null,{live:!arch,ready:()=>{ready=true;loadingOff('live');AV.mode(pr.fit!==0);const au=AV.tracks('AUDIO'),tx=AV.tracks('TEXT');TRK={au,tx,ca:au[0]?au[0].i:-1,cs:-1};const w=pr.a&&au.find(x=>lname(x.lang)===lname(pr.a));if(w){AV.sel('AUDIO',w.i);TRK.ca=w.i}AV.silent(true);
   if(!arch&&!it.url&&ltry===1){ST[fmtKey()]=alt?'m3u8':'ts';saveST()}
   LOG.add('info',(LRC?'Kopan yayın geri geldi: ':'Kanal açıldı: ')+clean(it.name),{ms:Date.now()-t0,bicim:arch?'arsiv':alt?'m3u8':'ts',deneme:LRC||ltry,onbellek:isLG?AV.pbi:undefined});LRC=0},
  buf:b=>b?loadingOn('live','Arabelleğe alınıyor'):loadingOff('live'),
  error:er=>{if(LV!==it)return;const rc=LRC;LOG.add('player','Canlı yayın hatası ('+clean(it.name)+'): '+erTx(er)+(ready?'':rc?' · yeniden bağlanma '+rc:''),{deneme:rc||ltry,acildi:ready,ms:Date.now()-t0,bicim:alt?'m3u8':'ts',url:url,arsiv:arch});AV.close();
   if(ready||rc){const n=ready?1:rc+1;if(ready&&!recOK())return liveFail(it,er);if(n<=3){loadingOn('live','Bağlantı koptu, yeniden bağlanılıyor ('+n+'/3)');setTimeout(()=>{if(LV===it&&scr==='live')liveOpen(n)},[2000,5000,10000][n-1]);return}LRC=0;return liveFail(it,er)}
   if(ltry<1&&!arch&&!it.url){ltry=1;loadingOn('live','Diğer yayın biçimi deneniyor');setTimeout(()=>{if(LV===it)liveOpen()},1200);return}
   liveFail(it,er)}})}
function zap(d){const L=CTX.length?CTX:[LV];let p=L.findIndex(c=>c.id===LV.id);if(p<0)p=0;tuneLive(L[(p+d+L.length)%L.length])}
function liveDraw(){const L=CTX.length?CTX:[LV],n=L.length,p=Math.max(0,L.findIndex(c=>c.id===LV.id));
 $('#strip').innerHTML=(n>1?[2,1,0,-1,-2]:[0]).map(o=>{const c=L[(p+o+n*5)%n];return`<div class="chi${o?'':' cur'}" data-key="${reg(c)}"><span>${chNum(c)}</span>${esc(clean(c.name))}</div>`}).join('');
 $('#bn').innerHTML=img(LV.icon)||String(chNum(LV));favDraw();$('#bt').textContent=(isFav(LV.id)?'★ ':'')+clean(LV.name);$('#lvl').textContent='';
 $('#bnow').textContent='…';$('#bnowt').textContent='';$('#bnext').textContent='';$('#bp').style.width='0';drawLag();showBand();const it=LV;
 LEPG=[];LC.hide();PREM.end();CLL.hide();CLL.ev=null;CLL.m=null;{const pb=$('#lprem');if(pb)pb.style.display='none'}{const b=$('#lstat');if(b)b.style.display='none';const q=$('#lhq');if(q&&!(q.dataset.rmq&&LV&&LV.radio)){q.classList.remove('on');delete q.dataset.pmq}}clearTimeout(liveDraw.t);liveDraw.t=setTimeout(()=>API.epg(it.id,4).then(ep=>{if(LV!==it)return;LEPG=ep;bandEpg();LC.check()}).catch(()=>{}),800)}
function bandEpg(){const t=Date.now()-lag*1000,n=LEPG.find(e=>e.s<=t&&e.e>t),x=LEPG.find(e=>e.s>t);
 $('#bnow').textContent=n?n.title:'Program bilgisi yok';$('#bnowt').textContent=n?`${hhmm(n.s)} – ${hhmm(n.e)}`:'';$('#bp').style.width=n?Math.min(100,(t-n.s)/(n.e-n.s)*100)+'%':'0';$('#bnext').textContent=x?`${x.title}, ${hhmm(x.s)}`:'–'}
function showBand(){$$('#live .lf').forEach(x=>x.classList.remove('fade'));clearTimeout(hideT);hideT=setTimeout(()=>{if($('#clpop')||lpaused||!$('#pan').classList.contains('hide')||$('#epg').classList.contains('on')||LC.open||$('#lhq').classList.contains('on')||$('#lerr2').classList.contains('on')||PAD)return;if(cur&&cur.closest('#live'))unf();$$('#live .lf').forEach(x=>x.classList.add('fade'))},6000)}
function drawLag(){const b=$('#blag');b.textContent=lag?'−'+fmt(lag)+' geride':'● Canlı';b.classList.toggle('on',!lag);$('#lpp').innerHTML=lpaused?IC.play:IC.pause}
function lpause(){if(!lpaused){AV.pause();lpaused=true;pausedAt=Date.now();osd(IC.pause,true)}else{lpaused=false;const gone=(Date.now()-pausedAt)/1000;osd(IC.play);
  if(LV.arch&&gone>20){lag+=Math.round(gone);liveOpen()}else AV.play()}drawLag();showBand()}
function liveSeek(st){if(!LV.arch)return osd(st>0?'Canlı yayında ileri sarma yok':'Bu kanalda geri sarma yok');lag=Math.max(0,Math.min((LV.archD||1)*86400,lag+st));drawLag();showBand();bandEpg();osd(lag?'−'+fmt(lag):'● Canlı',lpaused);
 clearTimeout(LGT);LGT=setTimeout(()=>{lpaused=false;liveOpen()},900)}
function liveBack(){if(CLL.close())return;if(PREM.end())return;if(LC.hide())return;if(!$('#pan').classList.contains('hide')){hidePan();return focus($('[data-act=lset]'))}if($('#epg').classList.contains('on'))return closeEpg();const vis=$$('#live .lf').some(x=>!x.classList.contains('fade'));if(!$('#lerr2').classList.contains('on')&&(cur||vis)){unf();clearTimeout(hideT);if(!lpaused)$$('#live .lf').forEach(x=>x.classList.add('fade'));return}exit()}
function lKey(e,m,b,cu,cd,pp,ff,rw){if(PREM.on&&!$('#lhq').classList.contains('on')){if(b){PREM.end();return}if(cu||cd)PREM.end();else if(m||e.keyCode===13)return}
if($('#lhq').classList.contains('on')){if(b){const n=$('#lhq [data-act=lhn]')||$('#lhq [data-act=pmn]');if(n)ok(n);return}if(m){const B=$$('#lhqb [data-f]'),i=B.indexOf(cur),fw=$('#lhq').classList.contains('pick')?(m==='d'||m==='r'):(m==='r');const bw=$('#lhq').classList.contains('pick')?(m==='u'||m==='l'):(m==='l');const n=fw?B[i+1]:bw?B[i-1]:null;if(n)focus(n);else if(i<0)focus(B[0])}else if(!cur||!cur.closest('#lhq'))focus($('#lhqb [data-f]'));if(e.keyCode===13&&cur&&cur.closest('#lhq'))ok(cur);return}
if(LC.open){if(b){LC.hide();return}if(m){if(!cur||!cur.closest('#lcomp'))return focus($('#lcomp [data-act=lctab].on')||$('#lcomp [data-f]'));
  const P=[...$$('#lcomp [data-f]')].filter(x=>x.offsetParent!==null),r=cur.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let best=null,bd=1e9;
  for(const x of P){if(x===cur)continue;const q=x.getBoundingClientRect(),qx=q.left+q.width/2,qy=q.top+q.height/2,dx=qx-cx,dy=qy-cy;
   const ok=m==='r'?dx>4&&Math.abs(dy)<r.height:m==='l'?dx<-4&&Math.abs(dy)<r.height:m==='d'?dy>4:dy<-4;if(!ok)continue;const d=m==='l'||m==='r'?Math.abs(dx)+Math.abs(dy)*3:Math.abs(dy)+Math.abs(dx)*0.5;if(d<bd){bd=d;best=x}}
  if(best)focus(best);return}if(e.keyCode===13&&cur&&cur.closest('#lcomp'))return ok(cur);if(pp||e.keyCode===13)return;if(cu||cd){LC.hide();return lKey(e,m,b,cu,cd,pp,ff,rw)}return}
const epg=$('#epg').classList.contains('on'),pan=!$('#pan').classList.contains('hide'),ov=$('#lerr2').classList.contains('on');
 if(b)return liveBack();
 if((cu||cd)&&!ov)return zap(cu?1:-1);if(pp&&!ov)return lpause();
 if(!epg&&!pan&&!ov&&cur&&cur.closest('#band')&&m==='u'){unf();showBand();return}
 if(pan&&!ov&&m==='l'&&panLeftClose())return;
 if(epg||pan||ov||(cur&&cur.closest('#band'))){if(!epg)showBand();if(m)move(m);else if(e.keyCode===13)ok(cur);return}
 if(pp)return lpause();if(cu||cd)return zap(cu?1:-1);if(ff||rw)return liveSeek(rw?60:-60);
 if(m==='u'||m==='d'){showBand();if(m==='d')focus($('[data-act=epg]'));return}
 if(m){if(!e.repeat)hold=0;hold++;const st=hold<5?10:hold<15?30:60;return liveSeek(m==='l'?st:-st)}
 if(e.keyCode===13){showBand();focus($('[data-act=epg]'))}}

/* ---------- tv rehberi ---------- */
async function openEpg(sel){const L=CTX.length?CTX:[LV],p=Math.max(0,L.findIndex(c=>c.id===LV.id)),rows=L.slice(Math.max(0,p-4),p+8),now=Date.now(),ws=now-90*60000,span=240*60000,W=960;
 const x=ms=>Math.max(0,Math.min(W,(ms-ws)/span*W));
 let h=`<div class="eh"><h2>TV rehberi</h2><div style="display:flex;gap:18px;align-items:center"><span class="hk3">${IC.re} geçmiş: arşivden izle</span><span class="hk3">${IC.bell} gelecek: hatırlat</span><div class="btn sm" data-f data-act="epgx">Kapat</div></div></div><div class="hd2">`;
 for(let t=Math.ceil(ws/1800000)*1800000;t<ws+span;t+=1800000)h+=`<span style="left:${x(t)}px">${hhmm(t)}</span>`;
 h+=`</div>`+rows.map(c=>`<div class="er" data-row="${esc(c.id)}"><div class="nm"><span>${chNum(c)}</span>${esc(clean(c.name))}</div><div class="tlw"><div class="nowl" style="left:${x(now)}px"></div><div class="pgm now" data-f data-act="tune" data-key="${reg(c)}" style="left:0;width:${W}px">Yükleniyor…</div></div></div>`).join('');
 $('#epg').innerHTML=h;$('#epg').classList.add('on');clearTimeout(hideT);focus((sel&&$('#epg '+sel))||$(`#epg [data-row="${LV.id}"] [data-f]`));
 for(let i=0;i<rows.length;i+=4)await Promise.all(rows.slice(i,i+4).map(async c=>{if(!$('#epg').classList.contains('on'))return;let ep=[];try{ep=await API.epg(c.id,10)||[]}catch(e){}const box=$(`#epg [data-row="${c.id}"] .tlw`);if(!box||!$('#epg').classList.contains('on'))return;
  const k=reg(c),vis=ep.filter(e=>e.e>ws&&e.s<ws+span),wasF=cur&&box.contains(cur);
  if(!vis.length){const p0=box.querySelector('.pgm');if(p0)p0.textContent='Program bilgisi yok';return}box.innerHTML=`<div class="nowl" style="left:${x(now)}px"></div>`+vis.map(e=>{const past=e.e<=now,nw=e.s<=now&&e.e>now,rk=c.id+'@'+e.s,rm=REM.some(r=>r.rk===rk);
   const act=past?`data-act="catch" data-s="${e.s}" data-e="${e.e}"`:nw?'data-act="tune"':`data-act="remind" data-rk="${rk}" data-s="${e.s}" data-t="${esc(e.title)}"`;
   return`<div class="pgm ${past?'past':nw?'now':'next'}" data-f ${act} data-key="${k}" style="left:${x(e.s)}px;width:${Math.max(4,x(e.e)-x(e.s)-4)}px">${past&&c.arch?IC.re:''}${rm?IC.bell:''}${esc(e.title)}<small>${hhmm(e.s)} – ${hhmm(e.e)}</small></div>`}).join('');
  if(wasF)focus(box.querySelector('.now')||box.querySelector('[data-f]'))}))}
function closeEpg(){$('#epg').classList.remove('on');unf();showBand()}
function checkRem(){const now=Date.now();let ch=false;REM=REM.filter(r=>{if(r.s-now<=60000&&!r.fired){r.fired=1;ch=true;const k=reg(r.ch);toast(`${r.t} başlıyor`,clean(r.ch.name),`<div class="bt"><div class="btn sm pri" data-f data-act="remgo" data-key="${k}">İzle</div><div class="btn sm" data-f data-act="toastx">Kapat</div></div>`,30000);focus($('#toast [data-act=remgo]'))}return r.s>now-3600000});if(ch)save('rg-rem',REM)}

/* ---------- numara ve PIN tuş takımı ---------- */
function pad(mode,cb){PAD={mode,val:'',cb,prev:cur,err:0};$('#ptitle').textContent={pin:'PIN kodunu gir',newpin:'Yeni PIN kodu',ch:'Kanal numarası'}[mode];drawPad();$('#pad').classList.add('on');cur&&cur.classList.remove('fx');cur=null;focus($('#pad [data-v="1"]'))}
function drawPad(){const v=PAD.val;const fg=$('#pforgot');if(fg)fg.style.display=PAD.mode==='pin'?'':'none';$('#pdisp').textContent=PAD.mode!=='ch'?'●'.repeat(v.length)+'○'.repeat(4-v.length):(v||'–');let s='';
 if(PAD.mode==='ch'&&v){const c=CTX.find(x=>String(x.num)===v);s=c?clean(c.name):'Bu listede bu numara yok'}if(PAD.mode==='pin')s=PAD.err?'PIN hatalı, tekrar dene':'';if(PAD.mode==='newpin')s='4 haneli yeni PIN';$('#psub').textContent=s}
function padKey(k){if(!PAD)return;if(k==='DEL')PAD.val=PAD.val.slice(0,-1);else if(k==='ok')return padDone();else if(PAD.val.length<(PAD.mode==='ch'?5:4)){PAD.val+=k;PAD.err=0}drawPad();
 if(PAD.mode!=='ch'&&PAD.val.length===4)setTimeout(padDone,180);if(PAD.mode==='ch'){clearTimeout(padKey.t);padKey.t=setTimeout(()=>PAD&&PAD.val&&padDone(),1600)}}
function padDone(){const p=PAD;if(!p)return;if(p.mode==='pin'){if(p.val!==pinCode()){p.err=1;p.val='';return drawPad()}UNL=true;closePad();return p.cb()}
 if(p.mode==='newpin'){if(p.val.length!==4)return;ST.pinCode=p.val;saveST();closePad();return toast('PIN değiştirildi','')}
 const c=CTX.own?CTX[(+p.val)-1]:CTX.find(x=>String(x.num)===p.val);if(c){closePad();p.cb(c)}else{p.val='';drawPad()}}
function closePad(){$('#pad').classList.remove('on');const pv=PAD&&PAD.prev;PAD=null;unf();if(pv&&pv.isConnected)focus(pv)}

/* =========================================================
   EYLEMLER
   ========================================================= */
function ok(e){if(!e)return;if(e.tagName==='INPUT')return e.focus();const d=e.dataset,a=d.act,it=d.key&&REG.get(d.key);
 if(a==='pk')return padKey(d.v);
 if(cv==='search'&&Q&&scr==='app'&&['open','live','playv'].includes(a)){RECS=[Q,...RECS.filter(x=>x!==Q)].slice(0,8);save(pkey('rg-rec'),RECS)}
 switch(a){
 case'clopen':return render('cl');
 case'clpop':return CLL.open();
 case'clpopx':return CLL.close();
 case'clref':return clLoad(!!CLT.d);
 case'cllogin':return clLogin();
 case'clk':return CLKB.key(d.v);
 case'clfld':CLKB.f=d.k;CLKB.draw();return focus($('#clkb [data-f]'));
 case'clout':{const tok=RT;CLT.run(R=>R.out()).catch(()=>{}).then(()=>{CLT.d=null;try{localStorage.removeItem('rg-cl')}catch(e){}if(tok===RT&&cv==='cl')clLoginView()});return}
 case'clm':{CLT.sel=isNaN(+d.id)?d.id:+d.id;document.querySelectorAll('#clb .clmt').forEach(x=>x.classList.toggle('sel',x===e));return clPreds()}
 case'login':{let acc;try{acc=parseLogin($('#in1').value,$('#in2').value,$('#in3').value)}catch(x){$('#lerr').textContent=x.message;return focus($('#in1'))}return doLogin(acc)}
 case'logout':AV.close();ACC=null;save('rg-acc',null);API.C={};go('login');return focus($('#in1'));
 case'reload':API.C={};['live','vod','series'].forEach(k=>save('rg-c-'+k+'-'+(ACC.u||''),null));toast('Liste yenileniyor','');return(ACC.type==='m3u'?M3U.load(ACC.url):Promise.resolve()).then(()=>render('home')).catch(x=>toast('Yenilenemedi',x.message));
 case'nav':if(d.v==='who')return profGate(()=>render('who'));if(d.v==='settings'&&PROF().kid)return pad('pin',()=>{render('settings');focus($('.sn[data-v="settings"]'))});if(d.v==='search'&&!Q)SF=null;render(d.v==='live'?'tv':d.v);focus($(`.sn[data-v="${d.v}"]`));{const v=d.v;let n=0;const go2=()=>{if(PAD||(cv==='who'&&v!=='who'))return;const t=$('#view [data-f]');if(t&&cur&&cur.closest('#side'))return focus(t);if(++n<14&&cur&&cur.closest('#side'))setTimeout(go2,150)};setTimeout(go2,60)}return;
 case'srch':Q='';SF=null;return render('search',d.s);
 case'prof':{const go2=()=>{useProfile(d.id);nav=[];render('home');focus($('#view [data-f]'))};const tgt=PROFS.find(p=>p.id===d.id);if(PROF().kid&&!tgt.kid&&d.id!==PID&&!PGOK)return pad('pin',go2);return go2()}
 case'padd':PEDIT={kid:d.kid==='1'};PNAME='';return render('pname');
 case'pava':return render('pava',d.id);
 case'pavs':{const p=PROFS.find(x=>x.id===d.id);if(p){p.av=d.a;save('rg-profs',PROFS);drawSide()}nav.pop();return render('profs',null,false)}
 case'pren':{const p=PROFS.find(x=>x.id===d.id);PEDIT={id:p.id};PNAME=p.name;return render('pname')}
 case'pkey':PNAME=d.v==='DEL'?PNAME.slice(0,-1):(PNAME+(PNAME&&d.v!==' '?d.v.toLocaleLowerCase('tr-TR'):d.v)).slice(0,16);$('#pnbox').innerHTML=esc(PNAME)||'<span style="color:var(--dim)">Ad yaz</span>';return;
 case'psave':{const nm=PNAME.trim();if(!nm)return osd('Önce bir ad yaz');if(PEDIT.id){PROFS.find(x=>x.id===PEDIT.id).name=nm}else{const id='p'+Date.now().toString(36);PROFS.push({id,name:nm,col:PROFS.length,kid:!!PEDIT.kid})}save('rg-profs',PROFS);drawSide();nav.pop();render('profs');return focus($('#view [data-f]'))}
 case'pdel':{if(!e.dataset.arm){e.dataset.arm='1';e.textContent='Emin misin? Tekrar bas';return setTimeout(()=>{if(e.isConnected){delete e.dataset.arm;e.textContent='Sil'}},4000)}PROFS=PROFS.filter(x=>x.id!==d.id);save('rg-profs',PROFS);['rg-hist','rg-fav','rg-my','rg-pf'].forEach(k=>{try{localStorage.removeItem(k+'@'+d.id)}catch(x){}});if(PID===d.id)useProfile('p1');drawSide();render('profs');return focus($('#view [data-f]'))}
 case'pask':ST.noAsk=!ST.noAsk;saveST();render('profs');return focus($('[data-act=pask]'));
 case'pkc':KCK='vod';return render('kidcats',d.id);
 case'kck':KCK=d.k;render('kidcats',d.id);return focus($(`[data-act=kck][data-k="${d.k}"]`));
 case'kct':{const p=PROFS.find(x=>x.id===d.id);p.kc=p.kc||{};API.cats(KCK).then(cs=>{if(!p.kc[KCK])p.kc[KCK]=cs.filter(c=>!isAdult(c.name)&&!KIDBAD.test(c.name)&&KIDRX.test(c.name)).map(c=>c.id);const L=p.kc[KCK],i=L.indexOf(d.c);i>=0?L.splice(i,1):L.push(d.c);save('rg-profs',PROFS);e.querySelector('span').textContent=i>=0?'Gizli':'Görünür'});return}
 case'pforgot':{closePad();RECQ='';RECUP=false;render('pinrec');return focus($('#view [data-act=rkey]'))}
 case'rkey':if(d.v==='SH'){RECUP=!RECUP;render('pinrec');return focus($('#view [data-act=rkey][data-v="SH"]'))}RECQ=d.v==='DEL'?RECQ.slice(0,-1):(RECQ+d.v).slice(0,40);$('#rbox').innerHTML='●'.repeat(RECQ.length)||'<span style="color:var(--dim)">Şifre</span>';return;
 case'rok':{const ok2=ACC&&((ACC.p&&RECQ===ACC.p)||(!ACC.p&&ACC.u&&RECQ===ACC.u));LOG.add('info','PIN sıfırlama denemesi',{basarili:!!ok2});if(!ok2){RECQ='';$('#rbox').innerHTML='<span style="color:#ff8a8a">Şifre tutmadı, tekrar dene</span>';return}
  ST.pinCode=null;saveST();RECQ='';nav.pop();render(nav.length?nav[nav.length-1][0]:'home');return pad('newpin',()=>{})}
 case'ambw':return openPlayer({k:'vod',id:'amb:'+d.u,name:d.n,url:d.u,loop:1},0);
 case'tplg':TPL=d.l;render('teampick');return focus($(`[data-act=tplg][data-l="${d.l}"]`));
 case'tpset':{const p=PROF(),L=teamsOf(p);p.teams=L;const i=L.findIndex(t=>String(t.id)===String(d.id));if(i>=0)p.ti=i;else{L.push({lg:TPL,id:d.id,name:d.n,logo:d.lo});p.ti=L.length-1}save('rg-profs',PROFS);LOG.add('info','Takım seçildi',{lig:TPL});nav=[];render('team');return focus($('.sn[data-v="team"]'))}
 case'tmadd':TPL=(curTeam()||{}).lg||'tur.1';return render('teampick');
 case'tday':{const p=PROF(),i=teamsOf(p).findIndex(t=>String(t.id)===d.id);if(i>=0){p.ti=i;save('rg-profs',PROFS)}return render('team')}
 case'tmsel':{PROF().ti=+d.i;save('rg-profs',PROFS);nav=[];render('team');return focus($('.tmsw [data-f]'))}
 case'tmdel':{if(!e.dataset.arm){e.dataset.arm='1';e.textContent='Emin misin?';return setTimeout(()=>{if(e.isConnected){delete e.dataset.arm;e.textContent='Kaldır'}},4000)}const p=PROF(),L=teamsOf(p);L.splice(+d.i,1);p.ti=Math.max(0,Math.min(p.ti||0,L.length-1));save('rg-profs',PROFS);render('teams');return focus($('#view [data-f]'))}
 case'tmtab':{const eu=d.w==='eu';$('#tmtl').style.display=eu?'none':'';$('#tmte').style.display=eu?'':'none';{const b=$(eu?'#tmte':'#tmtl'),r=b.querySelector('tr.me');if(r)b.scrollTop=Math.max(0,r.offsetTop-b.clientHeight/2)}$$('[data-act=tmtab]').forEach(x=>x.classList.toggle('sel',x===e));return}
 case'ambgo':return ssShow(true,d.m||'art');
 case'rgen':RGEN=d.g;$$('#rtg .chip').forEach(x=>x.classList.toggle('sel',x===e));return radWebDraw();
 case'radk':RQ=d.v==='DEL'?RQ.slice(0,-1):(RQ+(RQ&&d.v!==' '?d.v.toLocaleLowerCase('tr'):d.v)).slice(0,30);$('#rqbox').innerHTML=esc(RQ)||'<span style="color:var(--dim)">İstasyon adı</span>';return rSearch();
 case'rcc':RCC=d.c;$$('#rcc .chip').forEach(x=>x.classList.toggle('sel',x===e));if(RWEB)return radWeb();return radDraw();
 case'hipk':HIP=d.v==='DEL'?HIP.slice(0,-1):(HIP+d.v).slice(0,15);$('#hipbox').innerHTML=esc(HIP)||'<span style="color:var(--dim)">Örnek: 192.168.1.20</span>';return;
 case'hipgo':if(!/^\d+\.\d+\.\d+\.\d+$/.test(HIP))return osd('Geçerli bir IP adresi yaz');return huePair(HIP,RT);
 case'huegrp':{if(!HGROUPS.length){osd('Odalar alınamadı; köprü bağlantısını kontrol et');return}const h=ST.hue,i=HGROUPS.findIndex(g=>g.id===h.g),n=HGROUPS[(i+1)%HGROUPS.length];h.g=n.id;h.gname=n.name;saveST();return keepRender('hue','[data-act=huegrp]')}
 case'hset':{if(d.k==='hueHr'){ST.hueHr=(HUE.hour()+1)%24;saveST();return keepRender('hue','[data-act=hset][data-k="hueHr"]')}const k=d.k,m={hueOn:2,hueLv:4,huePz:3,hueLive:2,hueEve:2,hueAsk:2,goalOn:2,goalDl:6,hueCine:2}[k];if(k==='goalDl'&&ST.goalDl==null)ST.goalDl=3;const c=ST[k]==null?(k==='hueLv'||k==='hueEve'||k==='hueH'?1:0):ST[k];ST[k]=(c+1)%m;saveST();return keepRender('hue',`[data-act=hset][data-k="${k}"]`)}
 case'goaltest':{const T=curTeam();if(!T)return osd('Önce Takımım\'dan bir takım seç');if(!HUE.ok())return osd('Önce Hue bağlantısını kur');osd('Kutlama başlıyor');GOAL.party(T,'deneme');return}
 case'huetest':{if(!HUE.ok())return osd('Önce oda seç');const ev=ST.hueEve,on=ST.hueOn;ST.hueEve=0;ST.hueOn=0;HUE.dim('deneme').then(()=>{ST.hueEve=ev;ST.hueOn=on;osd(HUE.on?'Işıklar kısıldı; 5 saniye sonra geri gelecek':'Odadaki lambalar kapalı ya da köprüye ulaşılamadı');if(HUE.on)setTimeout(()=>HUE.restore(),5000)});return}
 case'hueoff':{if(!e.dataset.arm){e.dataset.arm='1';e.querySelector('span').textContent='Emin misin? Tekrar bas';return}HUE.restore().then(()=>{delete ST.hue;saveST();render('hue');focus($('#view [data-f]'))});return}
 case'hqY':HUE.dim('film');return HQGO&&HQGO();
 case'hqN':return HQGO&&HQGO();
 case'epgfix':{ST.epgOffI=+d.i;ST.epgOff=[0,-1,-2,-3,1,2,3][ST.epgOffI];saveST();Object.keys(API.C).forEach(k=>{if(k[0]==='e')delete API.C[k]});$('#toast').classList.remove('on');osd('Rehber saatleri düzeltildi');if(LV){API.epg(LV.id,4).then(ep=>{LEPG=ep;bandEpg()})}return}
 case'ramb':return rambGo('posters');
 case'camo':return CAM.open(+d.c,+d.k,false);
 case'citygo':return render('cities');
 case'babyask':return BABY.ask(e);
 case'babyrs':return BABY.rs(d.v==='1');
 case'babygo':$('#toast').classList.remove('on');unf();if(d.h==='pair')return render('huepair');return BABY.start(d.h==='1');
 case'cityo':CAM.ci=+d.a;CAM.ki=0;return render('cityc',d.a);
 case'pmy':{const q=$('#lhq');q.classList.remove('on');delete q.dataset.pmq;if(LC.ev)PREM.start(LC.ev);return}
 case'pmn':{const q=$('#lhq');q.classList.remove('on');delete q.dataset.pmq;PREM.btn();return focus($('#lprem').style.display!=='none'?$('#lprem'):$('#lpp'))}
 case'lprem':{if(LC.ev&&PREM.can(LC.ev))PREM.start(LC.ev);return}
 case'lctab':LC.tab=d.t;return LC.draw();
 case'lcteam':LC.team=+d.i;return LC.draw();
 case'lcall':LC.all=!LC.all;return LC.draw();
 case'lstat':if(!LC.ev&&LC.list&&LC.list.length)return LC.pickShow();return LC.show();
 case'lcchg':LC.hide();if(LV)delete LC.man[LV.id];LC.ev=null;CLL.hide();if(LC.list&&LC.list.length)LC.pickShow();return;
 case'lpick':{const x=LC.list[+d.i];const q=$('#lhq');q.classList.remove('on','pick');delete q.dataset.pick;if(!x)return;LC.ev={id:x.e.id,lg:x.lg,e:x.e};if(LV)LC.man[LV.id]=x.e.id;LOG.add('info','Maç elle seçildi',{lig:x.lg});setTimeout(()=>CLL.check(),300);if(PREM.can(LC.ev)){PREM.asked[LC.ev.id]=0;LC.ask(LC.ev);PREM.offer(LC.ev);return}LC.show().then(()=>LC.ask(LC.ev));return}
 case'lhy':{const q=$('#lhq');q.classList.remove('on');GOAL.setPick(q.dataset.ev,{yes:1});osd('Gol kutlaması bu maç için açık');PREM.next();return focus(LC.open?($('#lcomp [data-act=lctab].on')||$('#lcomp [data-act=lctab]')):$('#lstat'))}
 case'rmy':{$('#lhq').classList.remove('on');delete $('#lhq').dataset.rmq;RMOOD.ans=true;if(LV&&LV.radio)RMOOD.start(LV);return focus($('#lpp'))}
 case'lhn':{const q=$('#lhq');if(d.rm){q.classList.remove('on');delete q.dataset.rmq;RMOOD.ans=false;return focus($('#lpp'))}if(q.dataset.pick){q.classList.remove('on','pick');delete q.dataset.pick;return focus(LC.open?($('#lcomp [data-act=lctab].on')||$('#lcomp [data-act=lctab]')):$('#lstat'))}q.classList.remove('on');GOAL.setPick(q.dataset.ev,{no:1});PREM.next();return focus(LC.open?$('#lcl [data-f]'):$('#lstat'))}
 case'lht':{const q=$('#lhq');q.classList.remove('on');GOAL.setPick(q.dataset.ev,{lg:q.dataset.lg,ch:LV&&LV.id,team:{id:d.id,name:d.n,c1:d.c1||null,c2:d.c2||null,lg:q.dataset.lg}});LOG.add('info','Maç için takım seçildi',{});osd(trn(d.n)+' gol atınca salon kutlayacak');PREM.next();return focus(LC.open?($('#lcomp [data-act=lctab].on')||$('#lcomp [data-act=lctab]')):$('#lstat'))}
 case'sfil':SF=d.k||null;drawSearch();return focus($(`#sres [data-act=sfil][data-k="${d.k||''}"]`));
 case'rq':Q=d.q;drawSearch();return focus($('#sres [data-f]')||$('[data-act=key]'));
 case'rqclr':RECS=[];save(pkey('rg-rec'),RECS);drawSearch();return focus($('[data-act=key]'));
 case'key':{Q=d.v==='DEL'?Q.slice(0,-1):(Q+d.v).slice(0,24);FZ++;$('#qbox').innerHTML=Q?esc(Q.toLocaleLowerCase('tr-TR'))+'<i class="caret"></i>':`<span class="ph">Ara: dizi, film, kanal</span>`;clearTimeout(KDT);KDT=setTimeout(()=>{if(cv==='search')drawSearch()},Q.length<=1?60:200);return}
 case'cat':{const lockd=d.ad&&pinOn()&&!UNL;const goIn=()=>{const f=$(d.t==='live'?'#chl [data-f]':'#vg [data-f]');if(f)focus(f)};
  if(lockd)return pad('pin',async()=>{e.innerHTML=e.textContent;await loadCat(d.t,d.c);goIn()});if(!e.classList.contains('sel')){clearTimeout(CT);return loadCat(d.t,d.c).then(goIn)}return goIn()}
 case'catpick':return catPick(d.t);
 case'catall':{const goC=()=>{$('#catov').classList.remove('on');if(d.t==='live'){return loadCat('live',d.c).then(()=>focus($('#chl [data-f]')||$(`#catl [data-c="${CSS.escape(d.c)}"]`)))}return render('cat',{t:d.t,c:d.c,n:d.n})};if(d.ad&&pinOn()&&!UNL)return pad('pin',goC);return goC()}
 case'open':if(!it)return;if(it.k==='live')return openLive(d.key);return render('detail',d.key);
 case'playv':return openPlayer(it);
 case'deepl':return KEYP.start();
 case'kclose':return KEYP.stop();
 case'subrenew':return SUBP.start(false);
 case'subclose':return SUBP.stop();
 case'subchk':return SUBP.check(true);
 case'heps':{const k=d.key;WANTEPS=k;WANTEP=null;return render('detail',k)}
 case'playv0':return openPlayer(it,0);
 case'deps':if(SEAS)SEAS.cur=SEAS.cur||+SEAS.ss[0];return render('eps',d.key);
 case'playe':if(e.dataset.lpd){delete e.dataset.lpd;return}return ensureEps(it).then(()=>openPlayer(it));
 case'psub':return psubOpen();
 case'dfadd':return dfAdd();
 case'dfopen':return dfOpen(d.i);
 case'dfgo':{const x=DF.find(y=>y.id===d.i);$('#toast').classList.remove('on');if(!x||!x.it)return;const it=x.it;return(it.k==='ep'?ensureEps(it):Promise.resolve()).then(()=>openPlayer(it,Math.max(0,x.t-3)))}
 case'dfdel':{DF=DF.filter(y=>y.id!==d.i);dfSave();$('#toast').classList.remove('on');if(cv==='me')render('me',null,false);return}
 case'psgo':{const v=d.v;psubClose();if(v==='who')return profGate(()=>render('who'));render('me');return focus($('#view [data-f]'))}
 case'wtog':return wtToggle(it,e);
 case'wtep':return wtEpAct(d.key,d.m);
 case'cw':return it.k==='ep'?ensureEps(it).then(()=>openPlayer(it)):openPlayer(it);
 case'live':return openLive(d.key,e.closest('#ambl')?AMBL:e.closest('#chl')?CTX:e.closest('#hlive')?HL:e.closest('#hrows')?FAVL:null);
 case'season':return drawSeason(+d.s,`[data-s="${d.s}"]`);
 case'mylist':{if(inMy(it))MYL=MYL.filter(m=>!(m.k===it.k&&m.id===it.id));else MYL.push(it);save(pkey('rg-my'),MYL);wtListOp(it,inMy(it));if(e.classList.contains('epib')){e.innerHTML=inMy(it)?IC.check:ICX.plus;e.dataset.l=inMy(it)?'Listemde':'Listeme ekle';return}if(e.classList.contains('da'))e.innerHTML=(inMy(it)?IC.check:ICX.plus)+`<span>${inMy(it)?'Listemde':'Listeme ekle'}</span>`;else e.textContent=inMy(it)?'Listemde':'Listeme ekle';return}
 case'set':{const o=SET.find(s=>s[0]===d.k);ST[d.k]=((ST[d.k]||0)+1)%o[2].length;if(d.k==='epgOffI'){ST.epgOff=[0,-1,-2,-3,1,2,3][ST.epgOffI];Object.keys(API.C).forEach(k=>{if(k[0]==='e')delete API.C[k]})}if(d.k==='pin')UNL=false;saveST();if(d.k==='lang')I18N.set();clock();const sp=e.querySelector('span');if(sp)sp.textContent='‹ '+o[2][ST[d.k]]+' ›';return}
 case'pinchg':return pad('pin',()=>setTimeout(()=>pad('newpin',()=>{}),50));
 case'cats':return render('cats',d.t);
 case'diag':return render('diag');
 case'ctab':return render('cats',d.t,false,`[data-t="${d.t}"]`);
 case'cmv':case'chide':{const t=d.t;API.cats(t).then(cs=>{const h=ST['h_'+t]||[];const full=fullOrd(t,cs).map(c=>c.id);if(a==='chide'){ST['o_'+t]=full;ST['h_'+t]=h.includes(d.c)?h.filter(x=>x!==d.c):[...h,d.c]}
  else{const o=full,j=o.indexOf(d.c),k=j+(+d.d);if(j<0||k<0||k>=o.length)return;[o[j],o[k]]=[o[k],o[j]];ST['o_'+t]=o}saveST();drawCats(t,cs,`[data-act="${a}"][data-c="${CSS.escape(d.c)}"]${a==='cmv'?`[data-d="${d.d}"]`:''}`)});return}
 case'back':return scr==='player'?(histSet(PL,AV.time()/1000,AV.dur()/1000),exitTo(false)):exit();
 case'eps':{histSet(PL,AV.time()/1000,AV.dur()/1000);const k=reg({k:'series',id:PL.sid,name:PL.sname,icon:PL.scover});exit();return render('detail',k)}
 case'pp':return pause();
 case'rsY':return startPlay(+d.t||0);case'rsN':return startPlay(0);
 case'prst':return startPlay(0);
 case'peps':histSet(PL,AV.time()/1000,AV.dur()/1000);return exitTo(true);
 case'nxY':return playNext();
 case'iskY':return ISK.go();case'nxN':$('#nx').classList.remove('on');return unf();
 case'retry':return startPlay(Math.max(0,AV.time()/1000||PL.start||0));
 case'panel':case'lset':return openPan();
 case'panx':hidePan();return panLive?focus($('[data-act=lset]')):unf();
 case'lpp':return lpause();case'prevch':return prevLV&&tuneLive(prevLV);case'num':return pad('ch',c=>tuneLive(c));
 case'lretry':ltry=0;LREC=[];return liveOpen();
 case'lfav':if(LV){favToggle(LV);favDraw();osd(isFav(LV.id)?'Favorilere eklendi':'Favorilerden çıkarıldı')}return;
 case'epg':return openEpg();case'epgx':return closeEpg();
 case'tune':closeEpg();return it.id===LV.id?(lag=0,liveOpen()):tuneLive(it);
 case'catch':{if(!it.arch)return osd('Bu kanalda arşiv yok');closeEpg();if(it.id!==LV.id){prevLV=LV;LV=it;liveDraw()}lag=Math.round((Date.now()-+d.s)/1000);drawLag();liveOpen();return osd('Arşivden oynatılıyor')}
 case'remind':{const i=REM.findIndex(r=>r.rk===d.rk);if(i>=0)REM.splice(i,1);else REM.push({rk:d.rk,s:+d.s,t:d.t,ch:{k:'live',id:it.id,name:it.name,icon:it.icon,num:it.num,arch:it.arch,url:it.url}});save('rg-rem',REM);
  osd(i>=0?'Hatırlatıcı kaldırıldı':'Hatırlatıcı kuruldu');const s=`[data-rk="${CSS.escape(d.rk)}"]`;e.innerHTML=(i>=0?'':IC.bell)+e.innerHTML.replace(/^<svg[\s\S]*?<\/svg>/,'');return}
 case'remgo':$('#toast').classList.remove('on');return openLive(d.key,[it]);
 case'toastx':$('#toast').classList.remove('on');return unf();
 case'quit':try{if(isTV)tizen.application.getCurrentApplication().exit();else if(isLG&&window.webOSSystem&&webOSSystem.close)webOSSystem.close();else window.close()}catch(x){window.close()}return;
 case'noquit':$('#exitov').classList.remove('on');return focus(scr==='login'?$('#in1'):sideCur());
 }
 if(d.k)pick(d.k,d.v)}

/* =========================================================
   KUMANDA
   ========================================================= */
const KEYS=['MediaPlayPause','MediaPlay','MediaPause','MediaStop','MediaFastForward','MediaRewind','ChannelUp','ChannelDown','ChannelList','0','1','2','3','4','5','6','7','8','9','ColorF0Red','ColorF1Green','ColorF2Yellow','ColorF3Blue','Info'];
try{KEYS.forEach(k=>{try{tizen.tvinputdevice.registerKey(k)}catch(e){}})}catch(e){}
/* akıcılık ölçer: yalnızca tuşa basıldıktan sonraki 0,7 sn boyunca kare sürelerini sayar */
const PKEY={k:'',t:0};
const timed=(n,f)=>function(){const t0=performance.now();try{return f.apply(this,arguments)}finally{PERF.op(n,performance.now()-t0)}};
const PERF={n:0,slow:0,jank:0,max:0,sent:0,until:0,last:0,on:false,
 kick(){this.until=performance.now()+700;if(!this.on){this.on=true;this.last=0;requestAnimationFrame(t=>this.tick(t))}},
 tick(t){if(this.last){const d=t-this.last;this.n++;if(d>34)this.slow++;if(d>100)this.jank++;if(d>this.max)this.max=d;if(d>250)this.why(d)}this.last=t;if(t<this.until)requestAnimationFrame(x=>this.tick(x));else this.on=false},
 /* ağır işlemler kendi sürelerini bırakır; uzun bir kare olunca son işlemlerle birlikte kayda geçer (oturum başına en fazla 25) */
 ops:[],op(n,ms){if(ms>=30){this.ops.push({n,ms:Math.round(ms),t:performance.now()});if(this.ops.length>8)this.ops.shift()}},logged:0,
 why(d){if(this.logged>=25)return;const now=performance.now(),rec=this.ops.filter(o=>now-o.t<d+400).sort((a,b)=>b.ms-a.ms);this.logged++;
  LOG.add('perf','Takılma '+Math.round(d)+' ms',{sayfa:cv,ekran:scr,tus:PKEY.k,tustan_ms:Math.round(now-PKEY.t),odak:cur?(cur.className||cur.tagName).toString().split(' ').slice(0,2).join(' '):'',islem:rec.slice(0,3).map(o=>o.n+' '+o.ms+' ms').join(', ')||'kayıt yok (resim, ağ ya da çöp toplama)'})},
 text(){return this.n?`${this.n} kare ölçüldü, yüzde ${Math.round(this.slow/this.n*100)} yavaş, ${this.jank} takılma, en uzun kare ${Math.round(this.max)} ms`:'henüz ölçüm yok'},
 report(){if(this.n-this.sent<400)return;this.sent=this.n;LOG.add('perf','Akıcılık: '+this.text(),{sayfa:cv})}};
/* ---- sinematik ekran koruyucu: menülerde tuşa basılmazsa ---- */
let LASTK=Date.now(),SSI=null;
function ssPics(){const out=[],seen=new Set(),add=(src,title,sub)=>{if(src&&!seen.has(src)){seen.add(src);out.push({src,title,sub})}};
 cwList().forEach(h=>{const sr=h.sid&&REG.get('series:'+h.sid);add(isz((sr&&sr.bd)||h.scover||h.icon,'w1280'),h.sid?h.sname:h.name,'İzlemeye devam et')});
 MYL.forEach(it=>add(isz(it.bd||it.icon,'w1280'),it.name,'Listem'));
 return out.slice(0,24)}
/* ---- RAGNAR Ambient: saat ve hava, takvim, sanat, afişler ---- */
let SSNOART=false;
async function artList(){const L=await new Promise(r=>{const t=setTimeout(()=>r([]),8000);const sc=document.createElement('script');sc.src=APPBASE+'art/list.js?v='+APPV;sc.onload=()=>{clearTimeout(t);r(window.RAGNAR_ART||[]);sc.remove()};sc.onerror=()=>{clearTimeout(t);r([]);sc.remove()};document.head.appendChild(sc)});
 const out=L.map(x=>({src:APPBASE+'art/'+x.f,t:x.t,a:[x.a,x.y].filter(Boolean).join(', '),src2:x.f.indexOf('h_')===0?'Ermitaj Müzesi · kamu malı':'Chicago Sanat Enstitüsü · kamu malı',local:1}));for(let i=out.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[out[i],out[k]]=[out[k],out[i]]}return out}
let SSM=null,SSMI=0,SSART=[],SSAI=0;
let SSMAN=false;
let SSMODE='mix';
/* mode: 'art' (yalnız tablolar), 'posters' (yalnız afişler), 'mix' (ekran koruyucu: afiş ve tablo sırayla) */
function ssShow(force,mode){if($('#ss')||BABY.on)return;SSMAN=!!force;SSMODE=mode||(force?'art':'mix');const d=document.createElement('div');d.id='ss';
 d.innerHTML=`<div class="ssb" id="ssa"></div><div class="ssb" id="ssb2"></div><div class="ssv"></div><div id="ssw"><div class="ssl"><svg viewBox="16 4 168 262">${HELM}</svg><span>RAGNAR</span></div><div id="ssm"></div></div>`;
 $('#stage').appendChild(d);d.classList.add('on');SSMI=0;SSM=SSMODE==='mix'?'posters':SSMODE;if(SSMODE==='mix'&&!ssPics().length)SSM='art';ssRender();
 const per=()=>SSMODE==='mix'?40:SSM==='art'?60:30;
 let sec=0;SSI=setInterval(()=>{sec++;ssTick();if(sec%per()===0){if(SSMODE==='mix'&&!SSNOART&&ssPics().length){SSM=SSM==='posters'?'art':'posters';ssRender()}else ssStep()}
  if(sec%180===0){const w=$('#ssw');if(w)w.style.transform=`translate(${Math.round(Math.random()*16-8)}px,${Math.round(Math.random()*12-6)}px)`}},1000);
 LOG.add('info','Ambient açıldı',{duzen:SSMODE,elle:!!force})}
const SSLN={art:'Tablolar',posters:'Afişler'};
const ssList=()=>[SSM];
/* sağ/sol: aynı türde sonraki ya da önceki görsel (türler arası geçiş yok) */
function ssNav(d){if(!$('#ss'))return;if(d<0){if(SSM==='art')SSAI=Math.max(0,SSAI-2);else SSPI=Math.max(0,SSPI-2)}ssStep()}
function ssDots(){}
let SSMS=0;
let SSBT=0;
function ssBg(src,done,alt,land){const a=$('#ssa'),b=$('#ssb2');if(!a)return;const tk=++SSBT,on=a.classList.contains('on'),el=on?b:a,ot=on?a:b;if(!src){a.classList.remove('on');b.classList.remove('on');return}
 let fin=false;const im=new Image(),to=setTimeout(()=>fail('zaman aşımı'),20000);
 function fail(why){if(fin)return;fin=true;clearTimeout(to);if(alt&&tk===SSBT&&why!=='dikey')return ssBg(alt,done,null,land);if(!ssBg.logged){ssBg.logged=1;LOG.add('warn','Ambient görseli yüklenemedi',{neden:why,adres:String(src).split('/').slice(0,3).join('/')})}done&&done(false)}
 im.onerror=()=>fail('hata');im.onload=()=>{if(fin)return;if(land&&im.naturalWidth&&im.naturalWidth<im.naturalHeight*1.15)return fail('dikey');fin=true;clearTimeout(to);if(!$('#ss')||tk!==SSBT)return;el.style.backgroundImage=`url("${im.src}")`;el.classList.remove('kb');void el.offsetWidth;el.classList.add('kb','on');ot.classList.remove('on');done&&done(true)};im.src=src}
function ssTick(){const n=new Date(),c=$('#ssclk');if(c){c.textContent=hhmm(n);const dd=$('#ssd');if(dd)dd.textContent=n.toLocaleDateString(I18N.loc(),{weekday:'long',day:'numeric',month:'long'})}}
let SSP=[],SSPI=0;
async function artNext(){
 SSNOART=true;LOG.add('warn','Sanat görselleri açılamadı, düzen atlandı',{});if(SSM==='art'&&$('#ss')){SSM='posters';ssRender();ssDots()}}
const artTitle=t=>String(t||'').replace(/,?\s*from the series[\s\S]*$/i,'').replace(/\s*\([^)]*\)\s*$/,'').trim();
function ssStep(tries){tries=tries||0;if(tries>4){if(SSM==='art')artNext();return}const my=SSM;
 if(SSM==='posters'){if(!SSP.length)return;const p=SSP[SSPI++%SSP.length];ssBg(p.src,ok=>{if(SSM!==my)return;if(!ok)return ssStep(tries+1);const n=$('#ssn');if(n){n.textContent=dispName(p.title).t;$('#sss').textContent=p.sub}})}
 else if(SSM==='art'){if(!SSART.length)return;const a=SSART[SSAI++%SSART.length];ssBg(a.src,ok=>{if(SSM!==my)return;if(!ok)return ssStep(tries+1);const n=$('#ssn');if(n){n.textContent=a.local?a.t:artTitle(a.t);$('#sss').textContent=(a.a?a.a+' · ':'')+(a.src2||'Chicago Sanat Enstitüsü')}},a.alt||a.src.replace('/1686,/','/843,/'),a.land)}}
async function ssRender(){const m=$('#ssm');if(!m)return;const my=SSM;
 const clockB=`<div class="ssc"><b id="ssclk"></b><small id="ssd"></small></div>`;
 if(my==='posters'){SSP=ssPics();SSPI=0;m.innerHTML=`<div class="sst"><small id="sss"></small><b id="ssn"></b></div>${clockB}`;ssTick();if(SSP.length)ssStep();else ssBg('');return}
 if(my==='art'){m.innerHTML=`<div class="sst art"><small id="sss"></small><b id="ssn"></b></div>${clockB}`;ssTick();try{if(!SSART.length){SSART=await artList();SSAI=Math.floor(Math.random()*SSART.length)}}catch(e){}if(SSM!==my)return;if(SSART.length)ssStep();else artNext();return}
 ssBg('')}
function ssHide(){const d=$('#ss');if(!d)return false;clearInterval(SSI);d.remove();return true}
setInterval(()=>{const m=[5,10,0][ST.ssv||0];if(!m||scr!=='app'||PAD||AV.st!=='none'||$('#ss')||BABY.on||CAM.on)return;if($('#exitov').classList.contains('on')||SUBP.on)return;if(Date.now()-LASTK>m*60000)ssShow()},10000);
let MQ=null;function qmove(d){if(MQ){MQ=d;return}MQ=d;requestAnimationFrame(()=>{const x=MQ;MQ=null;move(x)})}
addEventListener('keydown',e=>{REP=e.repeat;PKEY.k=e.key||String(e.keyCode);PKEY.t=performance.now();LASTK=Date.now();if(BABY.on){e.preventDefault();const k=e.keyCode;if(k===447||k===448||k===449||e.repeat)return;return BABY.exit()}if(CAM.on){e.preventDefault();return CAM.key(e.keyCode)}if($('#ss')){e.preventDefault();const k=e.keyCode;if(RAMB&&(k===37||k===39)){rambNav(k===39?1:-1);return}if(k===37||k===39||k===427||k===428){ssNav(k===39||k===427?1:-1);return}RAMB=null;ssHide();return}if(scr==='app')PERF.kick();const kc=e.keyCode,inp=e.target.tagName==='INPUT';if(inp&&(kc===65376||kc===65385)){e.target.blur();return}if(inp&&![38,40,27,13,10009,461].includes(kc))return;
 const m={37:'l',39:'r',38:'u',40:'d'}[kc],b=kc===10009||kc===461||kc===27||(kc===8&&!inp)||(kc===413&&(scr==='player'||scr==='live')),cu=kc===427||kc===33,cd=kc===428||kc===34,pp=kc===10252||kc===415||kc===19||(kc===32&&!inp),ff=kc===417,rw=kc===412,dg=kc>=48&&kc<=57&&!inp?String(kc-48):null;
 if((scr==='player'||scr==='live')&&((kc===415&&!(scr==='live'?lpaused:paused)&&AV.st!=='none')||(kc===19&&(scr==='live'?lpaused:paused)))){e.preventDefault();return}
 if(m||b||cu||cd||pp||ff||rw||kc===13)e.preventDefault();
 if(SUBP.on){if(b){if(!SUBP.force)SUBP.stop();return}if(m)return move(m);if(kc===13&&!e.repeat)return ok(cur);return}
 if($('#toast').classList.contains('on')&&$('#toast').contains(cur)){if(m){if(m==='l'||m==='r'){const B=[...$('#toast').querySelectorAll('[data-f]')],i=B.indexOf(cur),n=B[i+(m==='r'?1:-1)];if(n)focus(n)}return}if(kc===13)return ok(cur);if(b){$('#toast').classList.remove('on');return unf()}}
 if(PAD){if(dg)return padKey(dg);if(b)return closePad();if(m)return move(m);if(kc===13&&!e.repeat)return ok(cur);return}
 if(scr==='app'&&cur&&cur.closest&&cur.closest('#psub')){if(b||m==='l')return psubClose(1);if(m==='u'||m==='d'){const L=[...$$('#psub .psi')],n=L[L.indexOf(cur)+(m==='d'?1:-1)];if(n)focus(n);return}if(m==='r')return}
 if(KEYP.on){if(b)return KEYP.stop();if(m)return;if(kc===13)return ok(cur);return}
 if($('#exitov').classList.contains('on')){if(b)return ok($('[data-act=noquit]'));if(m)return move(m);if(kc===13)return ok(cur);return}
 if(kc===13&&e.repeat)return;
 if(kc===13&&scr==='app'&&cur&&cur.dataset&&cur.dataset.lp==='ep'){return lpStart(cur)}
 if(scr==='live'&&dg&&!$('#epg').classList.contains('on')){pad('ch',c=>tuneLive(c));return padKey(dg)}
 if(scr==='player')return pKey(e,m,b,cu,cd,pp,ff,rw);if(scr==='live')return lKey(e,m,b,cu,cd,pp,ff,rw);
 if(m)qmove(m);else if(kc===13)ok(cur);else if(b){if(scr==='app')back();else if(scr==='login'){$('#exitov').classList.add('on');focus($('[data-act=noquit]'))}}});
document.addEventListener('click',e=>{const f=e.target.closest('[data-f]'),sd=e.target.closest('#side'),op=$('#side').classList.contains('open');
 if(PAD){if(f){focus(f);ok(f)}else if(!e.target.closest('.pbox'))closePad();return}
 const co=$('#catov');if(co.classList.contains('on')&&!e.target.closest('.catbox')){co.classList.remove('on');if(!sd){focus($('[data-act=catpick]'));return}}
 if(sd&&!op){focus(f||sideCur());return}
 if(!sd&&op&&!f){$('#side').classList.remove('open');$('#app').classList.remove('sopen');if(cur&&cur.closest('#side'))unf()}
 if(f){focus(f);return ok(f)}
 if(scr==='player'){if(e.target.closest('#pan,.ov,#nx'))return;if($('#player').classList.contains('ui')&&!cur&&!paused)$('#player').classList.remove('ui');else wake()}
 else if(scr==='live'){const ci=e.target.closest('.chi');if(ci)return tuneLive(REG.get(ci.dataset.key));if(!e.target.closest('#epg,#pan,.ov'))showBand()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(scr==='player'&&PL)histSet(PL,AV.time()/1000,AV.dur()/1000);
  /* LG: arka plana alınınca canlı yayını kapat (sağlayıcı bağlantı hakkı boşa gitmesin), öne gelince güncel yerden yeniden aç */
  if(isLG&&scr==='live'&&LV&&AV.st!=='none'){LGBG=1;AV.close()}else AV.suspend()}
 else{if(LGBG){LGBG=0;if(scr==='live'&&LV)tuneLive(LV,true)}else AV.restore();updCheck()}});
/* güncelleme: TV uygulamayı kapatmadan arka planda tuttuğu için, öne gelince ve saatte bir yeni sürüm var mı diye bak */
let UPD=null;
function updCheck(){const cfg=window.RAGNAR_CONFIG||{};if(!cfg.appBase||updCheck.busy||scr==='login')return;updCheck.busy=1;const el=document.createElement('script'),fin=()=>{updCheck.busy=0;el.remove()};
 el.src=cfg.appBase.replace(/\/?$/,'/')+'version.js?t='+Date.now();el.onerror=fin;
 el.onload=()=>{fin();const v=window.RAGNAR_REMOTE&&window.RAGNAR_REMOTE.version;let bad=null;try{bad=localStorage.getItem('rg-bad')}catch(e){}if(v&&v!==APPV&&v!==bad){UPD=v;updApply()}};document.head.appendChild(el)}
function updApply(){if(!UPD||scr!=='app'||Date.now()-(load('rg-upd-t',0)||0)<600000)return;save('rg-upd-t',Date.now());LOG.add('info','Yeni sürüme geçiliyor: '+APPV+' -> '+UPD,{});LOG.flush();toast('Güncelleme','Yeni sürüm yükleniyor.',0,1500);setTimeout(()=>location.reload(),1300)}
setInterval(updCheck,3600000);

/* ---------- saat, ilerleme kaydı, bekçi ---------- */
function clock(){$('#clk').style.display=ST.clock?'none':''}
let CLK='';
setInterval(()=>{const d=new Date(),hm=hhmm(d);if(hm!==CLK){CLK=hm;$('#clk').textContent=hm}
 if(AV.st==='play'&&(scr==='player'||scr==='live')&&!(scr==='player'&&paused)&&!(scr==='live'&&lpaused)){const t=AV.time();AV.bufN=AV.buf?(AV.bufN||0)+1:0;
  /* donma: oynatıcı oynuyorum derken 6 sn ilerlemezse; canlıda arabellek 10 sn sürerse */
  if(!AV.buf&&t!==AV.lt){AV.same=0;AV.lt=t;AV.adv++}
  else if(AV.adv>3&&((!AV.buf&&++AV.same>=6)||(AV.buf&&scr==='live'&&AV.bufN>=10))){const why=AV.buf?'arabellek 10 sn sürdü':'6 sn ilerlemedi';AV.same=0;AV.bufN=0;const okR=recOK();LOG.add('warn','Yayın takıldı ('+why+')'+(okR?', yeniden bağlanılıyor':', yeniden deneme hakkı doldu'),{ad:scr==='live'?(LV&&LV.name):(PL&&PL.name),ileri:isTV?undefined:+AV.ahead().toFixed(1),hedef:isLG&&scr==='live'?(AV.pb||3):undefined});if(isLG&&scr==='live'&&!AV.nobuf)AV.pb=Math.min(8,(AV.pb||3)+2);
   if(scr==='player'){const cb0=AV.cb;AV.close();if(okR){loadingOn('player','Yeniden bağlanılıyor');setTimeout(()=>{if(scr==='player')AV.open(API.url(PL),null,Object.assign(cb0,{start:t/1000}))},1200)}else{$('#perrt').textContent='Yayın takıldı ve yeniden bağlanılamadı. Biraz sonra tekrar dene.';$('#perr').classList.add('on');focus($('[data-act=retry]'))}}
   else{const it=LV;AV.close();if(okR){loadingOn('live','Yeniden bağlanılıyor');setTimeout(()=>{if(LV===it&&scr==='live')liveOpen()},1200)}else liveFail(it,'takıldı')}}}
 if(scr==='player'&&PL&&AV.st==='play'&&!paused){const t=AV.time()/1000,du=AV.dur()/1000;if(++saveT>=10){saveT=0;histSet(PL,t,du)}
  if($('#nx').classList.contains('on')){nxC--;$('#nxc').textContent=nxC+' sn içinde başlıyor';if(nxC<=0)playNext()}
  ISK.tick(t);
  {const nb=$('#nxb'),on=PL&&PL.k==='ep'&&du>120&&du-t<=tail8(du,true)&&!!nextEp();if(nb&&nb.classList.contains('on')!==on){nb.classList.toggle('on',on);if(!on&&cur===nb)unf()}
   if(nb&&on){const left=Math.max(0,Math.ceil(du-t)),txt=left<=15?`${left} saniye sonra otomatik başlayacak`:'';const sm=nb.querySelector('small');if(sm&&sm.textContent!==txt){sm.textContent=txt;nb.classList.toggle('cd',!!txt)}}}}
 if(scr==='live'&&LV&&d.getSeconds()%30===0)bandEpg();
 if(d.getSeconds()%20===0)checkRem();if(d.getSeconds()===7)PERF.report()},1000);


/* ---------- açılış sesi (Web Audio ile üretilir, dosya gerekmez) ---------- */
function introSound(){if(ST.snd===1)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=introSound.c||(introSound.c=new AC());if(c.state==='suspended')c.resume();introSynth(c)}catch(e){}}
/* tok, sinematik açılış: parçalar boğuk vuruşlarla yerine oturur, sonunda derin bir gümbürtü ve alçak metal yankı */
function introSynth(c){const t0=c.currentTime+.05,M=c.createGain(),cp=c.createDynamicsCompressor(),out0=c.createBiquadFilter();
 out0.type='lowpass';out0.frequency.value=5200;M.gain.value=.38;M.connect(out0);out0.connect(cp);cp.connect(c.destination);
 const sr=c.sampleRate,nz=c.createBuffer(1,sr*2,sr),nd=nz.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 /* oda yankısı: kısa, koyu */
 const rv=c.createConvolver(),ir=c.createBuffer(2,sr*2.2|0,sr);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2)}
 rv.buffer=ir;const rlp=c.createBiquadFilter(),rg=c.createGain();rlp.type='lowpass';rlp.frequency.value=1400;rg.gain.value=.34;rv.connect(rlp);rlp.connect(rg);rg.connect(M);
 const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 const bus=v=>{const g=c.createGain();g.connect(M);g.connect(rv);if(!c.createStereoPanner)return g;const p=c.createStereoPanner();p.pan.value=v*.7;p.connect(g);return p};
 /* parçalar: alçak hava süpürmesi + boğuk ahşap/metal vuruş */
 [[.1,-.6],[.1,.6],[.25,0],[.35,-.4],[.35,.4],[.45,-.7],[.45,.7],[.6,0],[.7,-.5],[.7,.5],[.78,-.3],[.78,.3],[.86,0]].forEach(([d,pv],i)=>{const ta=t0+d+.42,o=bus(pv);
  const n=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();n.buffer=nz;bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(180,ta-.32);bp.frequency.exponentialRampToValueAtTime(700,ta);env(g,ta-.32,.28,.07,.06);
  n.connect(bp);bp.connect(g);g.connect(o);n.start(ta-.33,Math.random()*1.5);n.stop(ta+.08);
  const k=c.createOscillator(),kg=c.createGain(),f0=78-(i%4)*6;k.type='sine';k.frequency.setValueAtTime(f0*2.1,ta);k.frequency.exponentialRampToValueAtTime(f0,ta+.09);env(kg,ta,.004,.32,.2);k.connect(kg);kg.connect(o);k.start(ta);k.stop(ta+.3);
  const hn=c.createBufferSource(),hl=c.createBiquadFilter(),hg=c.createGain();hn.buffer=nz;hl.type='lowpass';hl.frequency.value=650;env(hg,ta,.002,.16,.06);hn.connect(hl);hl.connect(hg);hg.connect(o);hn.start(ta,Math.random()*1.5);hn.stop(ta+.1);
  [182,251].forEach((f,j)=>{const m=c.createOscillator(),mg=c.createGain();m.type='sine';m.frequency.value=f*(1+i*.012);env(mg,ta,.003,.035/(j+1),.18);m.connect(mg);mg.connect(o);m.start(ta);m.stop(ta+.25)})});
 /* miğfer tamamlanınca: derin gümbürtü */
 const ti=t0+1.12,k=c.createOscillator(),kg=c.createGain();k.type='sine';k.frequency.setValueAtTime(90,ti);k.frequency.exponentialRampToValueAtTime(30,ti+.7);env(kg,ti,.006,1.1,1.35);k.connect(kg);kg.connect(M);kg.connect(rv);k.start(ti);k.stop(ti+1.5);
 const s2=c.createOscillator(),sg=c.createGain();s2.type='triangle';s2.frequency.setValueAtTime(58,ti);s2.frequency.exponentialRampToValueAtTime(41,ti+1.2);env(sg,ti,.01,.22,1.6);s2.connect(sg);sg.connect(M);s2.start(ti);s2.stop(ti+1.8);
 const nb=c.createBufferSource(),lp=c.createBiquadFilter(),ng=c.createGain();nb.buffer=nz;lp.type='lowpass';lp.frequency.setValueAtTime(700,ti);lp.frequency.exponentialRampToValueAtTime(120,ti+.5);env(ng,ti,.003,.5,.45);nb.connect(lp);lp.connect(ng);ng.connect(M);ng.connect(rv);nb.start(ti);nb.stop(ti+.6);
 /* alçak metal yankı (çan değil, kalkan) */
 [98,147.5,203,268].forEach((f,j)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;env(g,ti+.01,.02,.09/(1+j*.6),2.2-j*.3);o.connect(g);g.connect(M);g.connect(rv);o.start(ti);o.stop(ti+2.6)});
 /* isim belirirken koyu, kabaran gövde */
 const ts=t0+1.35,lp2=c.createBiquadFilter(),dg=c.createGain();lp2.type='lowpass';lp2.frequency.setValueAtTime(120,ts);lp2.frequency.linearRampToValueAtTime(380,ts+1.1);
 dg.gain.setValueAtTime(.0001,ts);dg.gain.exponentialRampToValueAtTime(.22,ts+.6);dg.gain.exponentialRampToValueAtTime(.0001,ts+2.5);lp2.connect(dg);dg.connect(M);dg.connect(rv);
 [41.2,55,61.7].forEach(f=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp2);o.start(ts);o.stop(ts+2.6)})}
function replayIntro(){const s=$('#splash');s.replaceWith(s.cloneNode(true));introSound()}
/* ---------- başlangıç ---------- */
/* profil alt menüsü: profil kutusunun sağında Profilim ve Profili değiştir; odak üsttekinde başlar */
const ICX_SWP=ic('<path d="M7 7h11l-3-3M17 17H6l3 3"/>');
function psubOpen(){const p=$('#psub');if(!p)return;p.classList.add('on');$('.snp').classList.add('po');focus($('#psub .psi'))}
function psubClose(back){const p=$('#psub');if(!p||!p.classList.contains('on'))return;p.classList.remove('on');const s=$('.snp');if(s)s.classList.remove('po');if(back&&s)focus(s)}
/* yan menüde odaklanacak öğe: içinde bulunulan sayfa; Profilim/Profil değiştir alt menüde gizli olduğu için üstteki profil kutusu */
function sideCur(){const c=$('#side .sn.cur');if(c&&c.closest('#psub'))return $('#side .snp');return c||$('#side .sn')}
function drawSide(){try{avFill()}catch(e){}setTimeout(()=>SUB.ui(),0);const cv0=$('.sn.cur')&&$('.sn.cur').dataset.v;$('#side').innerHTML=`<div class="sn snp" data-f data-act="psub">${av(PROF(),'s')}<span><b>${esc(PROF().name)}</b><small>Profilim · Profili değiştir</small></span><em>›</em></div><div id="psub"><div class="sn psi" data-f data-act="psgo" data-v="me">${IC.me}<span>Profilim</span></div><div class="sn psi" data-f data-act="psgo" data-v="who">${ICX_SWP}<span>Profili değiştir</span></div></div><div class="snl">`+[['search','Ara'],['home','Ana sayfa'],['series','Diziler'],['films','Filmler'],['live','Canlı TV'],...(PRO()?[['team','Takımım']]:[]),['radio','Radyo'],['amb','Ambiyans'],['settings','Ayarlar']].map(([v,n])=>`<div class="sn" data-f data-act="nav" data-v="${v}">${IC[v]}<span>${n}${v==='settings'?`<small class="sdl">${SUB.txt()}</small>`:''}</span></div>`).join('')+'</div><div class="sbr"><svg viewBox="16 4 168 262" aria-hidden="true">'+HELM+'</svg></div>';if(cv0){const e=$(`.sn[data-v="${cv0}"]`);if(e)e.classList.add('cur')}}
try{document.documentElement.lang='tr'}catch(e){}
try{render=timed('sayfa',render);drawSearch=timed('arama',drawSearch);drawSeason=timed('sezon',drawSeason);rinfo=timed('bilgi',rinfo);drawSide=timed('menü',drawSide)}catch(e){}
drawSide();
$('#pad .pgrid').innerHTML=['1','2','3','4','5','6','7','8','9','DEL','0','ok'].map(k=>`<div class="pk" data-f data-act="pk" data-v="${k}">${k==='ok'?'Tamam':k==='DEL'?'Sil':k}</div>`).join('');
$$('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',IC[e.dataset.ic]));
introSound();$('#login .wm').style.cursor='pointer';$('#login .wm').onclick=replayIntro;
let STS=1,STX=0,STY=0;
function fit(){const de=document.documentElement,W=innerWidth||de.clientWidth||1920,H=innerHeight||de.clientHeight||1080,s=Math.min(W/1280,H/720),st=$('#stage');
 STS=s;STX=Math.round((W-1280*s)/2);STY=Math.round((H-720*s)/2);
 if(Math.abs(W/H-16/9)<0.02&&'zoom' in st.style){st.style.transform='';st.style.zoom=s;STX=0;STY=0}
 else{st.style.zoom='1';st.style.transform=`translate(${STX}px,${STY}px) scale(${s})`}}
addEventListener('resize',fit);fit();setTimeout(fit,300);setTimeout(fit,1500);clock();
/* LG (webOS): TV performans ayarları geçerli, oynatıcı HTML5 video */
if(isLG)document.documentElement.classList.add('tv','lg');
/* TV'de: HTML5 yedek videoyu kaldır (AVPlay görüntüsünü örtmesin), AVPlay yüzeyini ekle */
if(isTV){try{tizen.systeminfo.addPropertyValueChangeListener('MEMORY',m=>{if(m&&m.status==='WARNING'){API.purge(true);IMG.bad.clear();LOG.add('warn','TV bellek uyarısı verdi, önbellekler boşaltıldı',{})}})}catch(e){}
 document.documentElement.classList.add('tv');const hv=$('#hv');if(hv)hv.remove();
 if(!$('#avp')){const o=document.createElement('object');o.id='avp';o.type='application/avplayer';o.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:-2';document.body.insertBefore(o,document.body.firstChild)}}
(async()=>{scr='login';$$('.scr').forEach(x=>x.classList.toggle('on',x.id==='login'));if(!ACC)PAIR.start();focus($('#in1'));
 if(ACC){$('#in1').value=ACC.type==='xt'?ACC.srv:ACC.url;$('#in2').value=ACC.u||'';$('#in3').value=ACC.p||'';const wait=new Promise(r=>setTimeout(r,2200));
  if(ACC.type==='m3u'){await wait;return doLogin(ACC)}
  /* sağlayıcının sunucusu geçici olarak yanıt vermiyorsa (5xx, 52x, zaman aşımı) bilgiler silinmez; kendiliğinden yeniden denenir */
  const boot=async(n)=>{try{API.C={};const lp=API.login();lp.catch(()=>{});if(!n)await wait;ACC.ui=await lp;save('rg-acc',ACC);if(scr==='login')startApp()}
   catch(e){if(scr!=='login')return;const tmp=e.code>=500||(!e.code&&/zaman aşımı|abort|failed to fetch|networkerror|network|load failed/i.test(e.message||''));LOG.add('warn','Açılışta sağlayıcıya bağlanılamadı',{hata:e.message,kod:e.code||'',deneme:n+1});
    if(tmp&&n<40){const sec=n<3?15:60;$('#lerr').textContent=`Sağlayıcının sunucusu şu an yanıt vermiyor${e.code?' (HTTP '+e.code+')':''}. Bilgilerin kayıtlı, ${sec} saniye sonra kendiliğinden tekrar denenecek.`;
     const v=[$('#in1').value,$('#in2').value,$('#in3').value].join('|');setTimeout(()=>{if(scr==='login'&&[$('#in1').value,$('#in2').value,$('#in3').value].join('|')===v){$('#lerr').textContent='Tekrar deneniyor…';boot(n+1)}},sec*1000)}
    else $('#lerr').textContent=e.message+' Bilgileri kontrol edip tekrar giriş yap.';PAIR.start();if(!n)focus($('[data-act=login]'))}};
  boot(0)}})();

/* depolama temizliği: önbellek yazılmaya devam eder, açılıştan 20 sn sonra ve sonra 30 dakikada bir temizlenir.
   Kurallar: kalkmış servislerin kayıtları; 14 günden eski önbellek; 300 KB'tan büyük ve 1 günden eski önbellek;
   önbelleğin toplamı 1,5 MB'ı aşarsa en eskiler silinir. Geçmiş, liste, ayarlar gibi kayıtlara dokunulmaz. */
function storJan(first){try{let kb=0,rm=0;const now=Date.now(),DEAD=/artic|metmuseum|openmeteo|nagerat|ipapi|ipwhois|geocoding|scoreboard|summary/i,big=[],sp=[];
 const age=v=>{try{return now-(JSON.parse(v).t||0)}catch(e){return 1e13}};
 for(const k of Object.keys(localStorage)){const v=localStorage.getItem(k)||'',kk=Math.round((k.length+v.length)*2/1024);kb+=kk;big.push([k,kk]);
  if(k==='rg-geo'){localStorage.removeItem(k);rm++;continue}
  if(k.indexOf('rg-sp-')!==0)continue;const a=age(v);
  if(DEAD.test(k)||a>14*864e5||(kk>300&&a>864e5)){localStorage.removeItem(k);rm++;kb-=kk;continue}
  sp.push([k,kk,a])}
 let tot=sp.reduce((x,y)=>x+y[1],0);sp.sort((a,b)=>b[2]-a[2]);
 for(const[k,kk]of sp){if(tot<=1500)break;localStorage.removeItem(k);rm++;tot-=kk;kb-=kk}
 big.sort((a,b)=>b[1]-a[1]);if(rm||(first&&kb>2500))LOG.add('info','Depolama temizlendi',{silinen:rm,kb:Math.round(kb),onbellek_kb:Math.round(tot),en_buyuk:big.slice(0,6).map(x=>x[0].replace(/^rg-/,'').slice(0,40)+':'+x[1]).join(' ')});return rm}catch(e){return 0}}
setTimeout(()=>storJan(true),20000);setInterval(()=>storJan(false),30*6e4);
try{localStorage.setItem('rg-boot','ok');if(window.RAGNAR_SOURCE==='güncel'){localStorage.removeItem('rg-bad');localStorage.setItem('rg-fail','0')}const le=localStorage.getItem('rg-lasterr');if(le){localStorage.removeItem('rg-lasterr');LOG.add('error','Önceki açılışta hata',JSON.parse(le))}
 const sl=localStorage.getItem('rg-shelllog');if(sl){localStorage.removeItem('rg-shelllog');JSON.parse(sl).forEach(x=>LOG.add('warn','Kabuk: '+x.m,{zaman:new Date(x.t).toISOString()}))}}catch(e){}
/* abonelik: açılışta bir kez, sonra 6 saatte bir */
setTimeout(()=>SUB.boot(),1500);I18N.set();setTimeout(()=>GATE.refresh(),2500);
/* AĞ KESİLİNCE UYARI (Samsung: bağlantı koparsa açıklayıcı bir mesaj çıkmalı, gelince uygulama devam etmeli) */
(()=>{let off=false;const net=()=>{try{if(window.webapis&&webapis.network&&webapis.network.isConnectedToGateway)return!!webapis.network.isConnectedToGateway()}catch(e){}return navigator.onLine!==false};
 const chk=()=>{const ok=net();if(!ok&&!off){off=true;try{LOG.add('warn','Ağ bağlantısı koptu',{})}catch(e){}toast('İnternet bağlantısı yok','Wi-Fi ya da kablo bağlantını kontrol et. Bağlantı gelince uygulama kaldığı yerden devam eder.','',9000)}else if(ok&&off){off=false;$('#toast').classList.remove('on');try{osd('Bağlantı geri geldi')}catch(e){}}};
 addEventListener('offline',chk);addEventListener('online',chk);setInterval(chk,5000)})();
setInterval(()=>{if(!SUBP.on)SUB.refresh()},6*3600000);setInterval(()=>GATE.refresh(),6*3600000);
