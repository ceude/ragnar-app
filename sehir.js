/* Ragnar · Şehir Kralı: TV'de oynanan dünya şehirleri emlak oyunu (ambiyans, yalnız gizli özellikleri açık TV'lerde).
   TV hakemdir: zarı atar, piyonları yürütür, kirayı ve kartları uygular. Telefonlar cudlabs.com/ragnar/sehir üzerinden katılır,
   kendi paralarını ve mülklerini görür, zar atar, satın alır, ev kurar, ipotek eder ve birbirine teklif verir.
   Aynı odaya bağlanan ikinci bir TV tahtayı aynen gösterir (yalnız okur). Ekran tamamen yayınlanan durumdan çizilir.
   Kurallar: 2–6 oyuncu, 1500$ ile başlanır, Başlangıç'tan geçen 200$ alır. Sahipsiz yere gelen satın alabilir (açık artırma yok).
   Bir renk grubunun hepsi aynı oyuncudaysa kira iki katı; ev (1–4) ve otel grupta eşit kurulur. İpotekli yerden kira alınmaz.
   Havalimanı kirası sahip olunan havalimanı sayısıyla, şirket kirası zarla artar. Üç kez çift atan hapse girer.
   Hapisten: 50$, çıkış kartı ya da çift zar (üç denemede çıkamazsa 50$ öder). Sırası gelen, başka bir oyuncuya mülk satın alma teklifi verebilir.
   Borcunu ödeyemeyen ev satar, ipotek eder; yine yetmezse iflas eder. Süre dolunca ya da tek oyuncu kalınca oyun biter; servetine göre sıralanır. */
(function(){
'use strict';
var E=null,G=null,S=null,IMG='';
var PC=['#e5484d','#3e8ef7','#30a46c','#f5c518','#a46be0','#f7862a'];
var GC=['#8b5a2b','#6fcdf2','#e05aa8','#f7931e','#e5322d','#f2cf1d','#1fa35b','#2350c8'];
var MAXP=6,START=1500,GO=200,JAILFEE=50,WAIT_MS=45000,OFFER_MS=40000,LOST_MS=25000,TOPIC='rg-sehir-',CODEA='ABCDEFGHJKLMNPRSTUVYZ',TIMES=[30,60,90,0];
var PURL='https://cudlabs.com/ragnar/sehir/?r=';
/* tahta: t=tür, n=ad, g=renk grubu, p=fiyat, r=kira (boş, 1–4 ev, otel), h=ev fiyatı, a=vergi */
var B=[
 {t:'go',n:'Başlangıç'},
 {t:'prop',n:'Kahire',g:0,p:60,h:50,r:[2,10,30,90,160,250]},{t:'chest',n:'Sürpriz'},{t:'prop',n:'Bakü',g:0,p:60,h:50,r:[4,20,60,180,320,450]},{t:'tax',n:'Gelir vergisi',a:200},
 {t:'air',n:'İstanbul Havalimanı',p:200},{t:'prop',n:'Bangkok',g:1,p:100,h:50,r:[6,30,90,270,400,550]},{t:'chance',n:'Şans'},{t:'prop',n:'Manila',g:1,p:100,h:50,r:[6,30,90,270,400,550]},{t:'prop',n:'Cakarta',g:1,p:120,h:50,r:[8,40,100,300,450,600]},
 {t:'jail',n:'Hapis'},
 {t:'prop',n:'Atina',g:2,p:140,h:100,r:[10,50,150,450,625,750]},{t:'util',n:'Elektrik Şirketi',p:150},{t:'prop',n:'Lizbon',g:2,p:140,h:100,r:[10,50,150,450,625,750]},{t:'prop',n:'Prag',g:2,p:160,h:100,r:[12,60,180,500,700,900]},
 {t:'air',n:'Dubai Havalimanı',p:200},{t:'prop',n:'Rio de Janeiro',g:3,p:180,h:100,r:[14,70,200,550,750,950]},{t:'chest',n:'Sürpriz'},{t:'prop',n:'Buenos Aires',g:3,p:180,h:100,r:[14,70,200,550,750,950]},{t:'prop',n:'Meksiko',g:3,p:200,h:100,r:[16,80,220,600,800,1000]},
 {t:'park',n:'Mola'},
 {t:'prop',n:'Berlin',g:4,p:220,h:150,r:[18,90,250,700,875,1050]},{t:'chance',n:'Şans'},{t:'prop',n:'Amsterdam',g:4,p:220,h:150,r:[18,90,250,700,875,1050]},{t:'prop',n:'Barselona',g:4,p:240,h:150,r:[20,100,300,750,925,1100]},
 {t:'air',n:'Frankfurt Havalimanı',p:200},{t:'prop',n:'Roma',g:5,p:260,h:150,r:[22,110,330,800,975,1150]},{t:'prop',n:'Sidney',g:5,p:260,h:150,r:[22,110,330,800,975,1150]},{t:'util',n:'Su İdaresi',p:150},{t:'prop',n:'Seul',g:5,p:280,h:150,r:[24,120,360,850,1025,1200]},
 {t:'gojail',n:'Hapse gir'},
 {t:'prop',n:'Singapur',g:6,p:300,h:200,r:[26,130,390,900,1100,1275]},{t:'prop',n:'Hong Kong',g:6,p:300,h:200,r:[26,130,390,900,1100,1275]},{t:'chest',n:'Sürpriz'},{t:'prop',n:'Tokyo',g:6,p:320,h:200,r:[28,150,450,1000,1200,1400]},
 {t:'air',n:'Londra Havalimanı',p:200},{t:'chance',n:'Şans'},{t:'prop',n:'Paris',g:7,p:350,h:200,r:[35,175,500,1100,1300,1500]},{t:'tax',n:'Lüks vergisi',a:100},{t:'prop',n:'New York',g:7,p:400,h:200,r:[50,200,600,1400,1700,2000]}];
var CARDS={c:[
 {t:'go',to:0,x:'Başlangıca ilerle, $200 al'},{t:'go',to:39,x:'New York\'a uç'},{t:'go',to:24,x:'Barselona\'ya git'},{t:'go',to:11,x:'Atina\'ya git'},
 {t:'air',x:'En yakın havalimanına git'},{t:'back',n:3,x:'3 kare geri git'},{t:'jail',x:'Pasaport sorunu! Hapse gir'},{t:'get',n:50,x:'Döviz kuru lehine: $50 al'},
 {t:'pay',n:15,x:'Hız cezası: $15 öde'},{t:'free',x:'Hapisten çıkış kartı'},{t:'payall',n:50,x:'Tur rehberi oldun: her oyuncuya $50 öde'},
 {t:'rep',h:25,o:100,x:'Bina bakımı: ev başına $25, otel başına $100 öde'},{t:'get',n:150,x:'Yatırımın kazandırdı: $150 al'}],
 s:[{t:'go',to:0,x:'Başlangıca ilerle, $200 al'},{t:'get',n:200,x:'Banka hatası lehine: $200 al'},{t:'pay',n:50,x:'Vize ücreti: $50 öde'},{t:'get',n:50,x:'Hisse satışı: $50 al'},
 {t:'free',x:'Hapisten çıkış kartı'},{t:'jail',x:'Gümrükte yakalandın! Hapse gir'},{t:'getall',n:10,x:'Doğum günün! Her oyuncu sana $10 verir'},{t:'get',n:20,x:'Vergi iadesi: $20 al'},
 {t:'pay',n:100,x:'Kayıp bavul: $100 öde'},{t:'pay',n:50,x:'Dil kursu: $50 öde'},{t:'get',n:25,x:'Rehberlik ücreti: $25 al'},{t:'get',n:100,x:'Miras kaldı: $100 al'},
 {t:'get',n:10,x:'Fotoğraf yarışması: $10 al'},{t:'rep',h:40,o:115,x:'Yol tamiri: ev başına $40, otel başına $115 öde'}]};
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function newRoom(){var s='';for(var i=0;i<4;i++)s+=CODEA.charAt(Math.floor(Math.random()*CODEA.length));return s}
function money(n){n=Math.round(n||0);return (n<0?'−':'')+'$'+String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function avatar(p,cls){return '<span class="sh-av '+(cls||'')+'" style="background-color:'+(PC[p.c]||'#888')+'">'+esc((p.n||'?').trim().charAt(0).toLocaleUpperCase('tr'))+'</span>'}
function own(sq){return B[sq].t==='prop'||B[sq].t==='air'||B[sq].t==='util'}
function groupSq(g){var a=[];B.forEach(function(b,i){if(b.t==='prop'&&b.g===g)a.push(i)});return a}

/* ---------- ses ---------- */
var AC=null;function ac(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC}
function tone(f,t0,d,type,g,f2){var a=ac();if(!a)return;var o=a.createOscillator(),v=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(0.0001,t);v.gain.exponentialRampToValueAtTime(g||0.2,t+0.012);v.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(v);v.connect(a.destination);o.start(t);o.stop(t+d+0.05)}
function noise(t0,d,g){var a=ac();if(!a)return;var n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(var i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);var s=a.createBufferSource(),v=a.createGain();s.buffer=b;v.gain.value=g||0.25;s.connect(v);v.connect(a.destination);s.start(a.currentTime+t0)}
var SND={dice:function(){for(var i=0;i<6;i++)noise(i*0.09,0.06,0.18)},hop:function(){tone(700,0,0.05,'triangle',0.08)},coin:function(){tone(1320,0,0.08,'square',0.07);tone(1760,0.07,0.16,'square',0.07)},
 buy:function(){[523,659,784,1046].forEach(function(f,i){tone(f,i*0.07,0.2,'triangle',0.12)})},pay:function(){tone(440,0,0.12,'sawtooth',0.08,300);tone(300,0.1,0.2,'sawtooth',0.07,200)},
 jail:function(){noise(0,0.25,0.3);tone(110,0,0.4,'square',0.1,70)},card:function(){tone(500,0,0.08,'triangle',0.15,900)},build:function(){tone(300,0,0.08,'square',0.1);tone(450,0.08,0.1,'square',0.1)},
 win:function(){[523,659,784,1046,1318].forEach(function(f,i){tone(f,i*0.12,0.45,'triangle',0.15)})},bad:function(){tone(200,0,0.5,'sawtooth',0.12,90)},tick:function(){tone(1800+Math.random()*500,0,0.035,'square',0.035)}};

/* ---------- haberleşme (öteki oyunlarla aynı yol, ayrı kanal adı) ---------- */
function RTC(url,key,room,onMsg,onSt){
 var wsu=url.replace(/^http/,'ws').replace(/\/+$/,'')+'/realtime/v1/websocket?apikey='+encodeURIComponent(key)+'&vsn=1.0.0',topic='realtime:'+TOPIC+room;
 var ws=null,ref=0,jref=null,hb=null,alive=false,closed=false,retry=0,last=null;
 function send(o){try{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))}catch(e){}}
 function later(){if(closed)return;setTimeout(open,Math.min(8000,700*Math.pow(2,retry++)))}
 function open(){if(closed)return;try{ws=new WebSocket(wsu)}catch(e){onSt('err','ws');return later()}
  ws.onopen=function(){retry=0;jref=String(++ref);var pl={config:{broadcast:{self:false,ack:false},presence:{key:''},postgres_changes:[],private:false}};if(/^eyJ/.test(key))pl.access_token=key;send({topic:topic,event:'phx_join',payload:pl,ref:jref,join_ref:jref});clearInterval(hb);hb=setInterval(function(){send({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)})},25000)};
  ws.onmessage=function(ev){var m;try{m=JSON.parse(ev.data)}catch(e){return}
   if(m.event==='phx_reply'&&m.ref===jref){if(m.payload&&m.payload.status==='ok'){alive=true;onSt('ok');if(last){var l=last;last=null;pub(l)}}else onSt('err',JSON.stringify(m.payload||{}).slice(0,160))}
   else if(m.event==='broadcast'&&m.payload&&m.payload.event==='m'){try{onMsg(m.payload.payload)}catch(e){}}
   else if(m.event==='phx_error'||m.event==='phx_close'){alive=false;onSt('err',m.event)}};
  ws.onclose=function(){alive=false;clearInterval(hb);if(!closed){onSt('off');later()}};ws.onerror=function(){}}
 function pub(p){if(!alive){last=p;return}send({topic:topic,event:'broadcast',payload:{type:'broadcast',event:'m',payload:p},ref:String(++ref),join_ref:jref})}
 open();
 return {pub:pub,close:function(){closed=true;clearInterval(hb);try{if(ws)ws.close()}catch(e){}},get ok(){return alive}}}
function RPC(url,key,fn,body){var c=window.AbortController?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},8000);var h={apikey:key,'Content-Type':'application/json'};if(/^eyJ/.test(key))h.Authorization='Bearer '+key;
 return fetch(url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:h,body:JSON.stringify(body),signal:c?c.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);return r.status===204?null:r.json()},function(e){clearTimeout(t);throw e})}
function NET(url,key,room,onMsg,onSt){var closed=false,seen={},seenQ=[],st={rt:false,db:false},after=null,fail=0,dbDead=false;
 function uniq(m){if(!m||!m.mid)return true;if(seen[m.mid])return false;seen[m.mid]=1;seenQ.push(m.mid);if(seenQ.length>600)delete seen[seenQ.shift()];return true}
 function emit(){onSt(st.rt||st.db?'ok':'off')}
 var rt=RTC(url,key,room,function(m){if(uniq(m))onMsg(m)},function(s,d){st.rt=s==='ok';if(s==='err')onSt('err',d);emit()});
 function rpc(fn,body){return RPC(url,key,fn,body)}
 function loop(){if(closed||dbDead)return;rpc('ragnar_game_inbox',{p_room:room,p_after:after||0}).then(function(rows){rows=rows||[];fail=0;if(!st.db){st.db=true;emit()}
   if(after===null){after=rows.length?rows[rows.length-1].id:0}else rows.forEach(function(r){after=Math.max(after,r.id);var b=r.body||{};if(!b.pid)b.pid=r.pid;if(uniq(b))onMsg(b)});setTimeout(loop,650)},
  function(e){fail++;if(st.db){st.db=false;emit()}if(!after&&fail>=3){dbDead=true;onSt('nodb',String(e&&e.message||e));return}setTimeout(loop,2500)})}
 rpc('ragnar_game_clean',{}).then(function(){},function(){}).then(loop);
 var pend=null,busy=false;function put(s){pend=s;if(busy||dbDead)return;busy=true;var x=pend;pend=null;rpc('ragnar_game_put',{p_room:room,p_state:x}).then(function(){},function(){}).then(function(){busy=false;if(pend)put(pend)})}
 return {pub:function(m){rt.pub(m);if(m&&m.t==='st')put(m)},close:function(){closed=true;rt.close()},get ok(){return st.rt||st.db},get mode(){return (st.rt?'rt':'')+(st.db?'+db':'')}}}
function WATCH(url,key,room,tvid,onSt){var closed=false,lastRt=0,lastSt=0,v=0,q=-1,hb=null;
 function take(m){if(!m||m.t!=='st'||!m.s)return;if(m.s.ph!=='closed'&&typeof m.q==='number'){if(m.q<=q)return;q=m.q}lastSt=Date.now();onSt(m.s)}
 var rt=RTC(url,key,room,function(m){if(m&&m.t==='st'){lastRt=Date.now();take(m)}},function(){});
 function poll(){if(closed)return;if(Date.now()-lastRt>2500)RPC(url,key,'ragnar_game_get',{p_room:room,p_v:v}).then(function(r){if(r&&r[0]){v=r[0].v;take(r[0].state)}},function(){});setTimeout(poll,700)}
 function send(m){m.g='sehir';m.pid=tvid;m.mid=tvid+'-'+Date.now();rt.pub(m);RPC(url,key,'ragnar_game_send',{p_room:room,p_pid:tvid,p_body:m}).then(function(){},function(){})}
 poll();send({t:'tv',hello:1});hb=setInterval(function(){send({t:'tv'})},5000);
 return {close:function(){closed=true;clearInterval(hb);rt.close()},get ok(){return Date.now()-lastSt<12000},get heard(){return lastSt>0}}}

/* ---------- oyun (yalnız ana TV) ---------- */
function byId(id){for(var i=0;i<G.P.length;i++)if(G.P[i].id===id)return G.P[i];return null}
function addEv(t,o){o=o||{};G.evi=(G.evi||0)+1;o.i=G.evi;o.t=t;G.ev.push(o);if(G.ev.length>10)G.ev.shift();return o}
function alive(){return G.P.filter(function(p){return !p.out})}
function hasGroup(pi,g){return groupSq(g).every(function(i){return G.O[i]===pi})}
function groupHouses(g){return groupSq(g).reduce(function(a,i){return a+G.H[i]},0)}
function countType(pi,t){var n=0;B.forEach(function(b,i){if(b.t===t&&G.O[i]===pi)n++});return n}
function rentOf(sq,dice){var b=B[sq],o=G.O[sq];if(o<0||G.M[sq])return 0;
 if(b.t==='air')return 25*Math.pow(2,countType(o,'air')-1);
 if(b.t==='util')return (countType(o,'util')===2?10:4)*(dice||7);
 var h=G.H[sq];if(h>0)return b.r[h];return b.r[0]*(hasGroup(o,b.g)?2:1)}
function worth(pi){var p=G.P[pi],w=p.m;B.forEach(function(b,i){if(G.O[i]===pi){w+=G.M[i]?b.p/2:b.p;if(b.t==='prop')w+=G.H[i]*b.h}});return w}
function turnKey(){G.tk++;G.turnAt=Date.now();G.wait=false}
function newGame(){G.gid=(G.gid||0)+1;G.O=B.map(function(){return -1});G.H=B.map(function(){return 0});G.M=B.map(function(){return 0});
 G.P.forEach(function(p){p.m=START;p.pos=0;p.j=-1;p.jc=0;p.out=0;p.dbl=0});G.deck={c:shuffle(CARDS.c.map(function(c,i){return i})),s:shuffle(CARDS.s.map(function(c,i){return i}))};
 G.cur=Math.floor(Math.random()*G.P.length);G.step='roll';G.d=[0,0];G.offer=null;G.debt=null;G.rank=null;G.card=null;G.lastTurn=false;
 G.startAt=Date.now();G.endAt=G.tl?Date.now()+G.tl*60000:0;G.ph='play';addEv('start');E.log('info','Oyun başladı',{oyun:'sehir',oyuncu:G.P.length,sure:G.tl||0});turnKey();commit()}
function give(pi,n,why){G.P[pi].m+=n;addEv('get',{p:pi,n:n,w:why||''})}
/* ödeme: yetmezse sıradaki oyuncu kendisi para bulur (ev satar, ipotek eder); sırası olmayan için otomatik yapılır */
function charge(pi,n,to,why){var p=G.P[pi];if(n<=0)return true;
 if(p.m>=n){p.m-=n;if(to>=0)G.P[to].m+=n;addEv(to>=0?'rent':'pay',{p:pi,to:to,n:n,w:why||''});return true}
 if(pi!==G.cur){autoRaise(pi,n);if(p.m>=n){p.m-=n;if(to>=0)G.P[to].m+=n;addEv(to>=0?'rent':'pay',{p:pi,to:to,n:n,w:why||''});return true}bankrupt(pi,to);return true}
 G.debt={n:n,to:to,w:why||'',after:G.step==='buy'?'end':G.after||'end'};G.step='debt';addEv('debt',{p:pi,n:n});return false}
function autoRaise(pi,need){var p=G.P[pi];
 var mine=[];B.forEach(function(b,i){if(G.O[i]===pi)mine.push(i)});
 mine.filter(function(i){return B[i].t==='prop'}).sort(function(a,b){return B[b].h-B[a].h}).forEach(function(i){while(p.m<need&&G.H[i]>0){G.H[i]--;p.m+=B[i].h/2}});
 mine.sort(function(a,b){return B[a].p-B[b].p}).forEach(function(i){if(p.m<need&&!G.M[i]&&!(B[i].t==='prop'&&groupHouses(B[i].g)>0)){G.M[i]=1;p.m+=B[i].p/2}});
 mine.forEach(function(i){if(p.m<need&&!G.M[i]){while(B[i].t==='prop'&&groupHouses(B[i].g)>0)groupSq(B[i].g).forEach(function(k){if(G.H[k]>0){G.H[k]--;p.m+=B[k].h/2}});if(!G.M[i]){G.M[i]=1;p.m+=B[i].p/2}}})}
function payDebt(){var p=G.P[G.cur],d=G.debt;if(!d||p.m<d.n)return false;p.m-=d.n;if(d.to>=0)G.P[d.to].m+=d.n;if(d.split)d.split.forEach(function(qi){if(!G.P[qi].out)G.P[qi].m+=d.each});addEv(d.to>=0?'rent':'pay',{p:G.cur,to:d.to,n:d.n,w:d.w});G.debt=null;G.step=d.after||'end';
 if(d.move){var f=p.pos;moveTo(G.cur,(p.pos+d.move)%40,true);addEv('jump',{p:G.cur,from:f,to:p.pos});land(G.cur,d.move);if(G.step==='roll')G.step='end'}return true}
function bankrupt(pi,to){var p=G.P[pi];E.log('info','Oyun: iflas',{oyun:'sehir',oyuncu:p.n});
 B.forEach(function(b,i){if(G.O[i]===pi){G.H[i]=0;if(to>=0){G.O[i]=to}else{G.O[i]=-1;G.M[i]=0}}});
 if(to>=0){G.P[to].m+=Math.max(0,p.m);G.P[to].jc+=p.jc}p.m=0;p.jc=0;p.out=1;p.j=-1;addEv('bankrupt',{p:pi,to:to});
 if(G.offer&&(G.offer.f===pi||G.offer.t===pi))G.offer=null;
 if(alive().length<=1)return endGame()}
function sendJail(pi){var p=G.P[pi];p.pos=10;p.j=0;p.dbl=0;addEv('jail',{p:pi})}
function moveTo(pi,to,pass){var p=G.P[pi],from=p.pos;p.pos=to;if(pass&&to<from)give(pi,GO,'go')}
function land(pi,dice){var p=G.P[pi],sq=p.pos,b=B[sq];
 if(own(sq)){var o=G.O[sq];if(o<0){G.buy=sq;G.step='buy';return}if(o!==pi&&!G.M[sq]&&!G.P[o].out){charge(pi,rentOf(sq,dice),o,'rent')}return}
 if(b.t==='tax')return charge(pi,b.a,-1,'tax');
 if(b.t==='gojail')return sendJail(pi);
 if(b.t==='chance'||b.t==='chest')return drawCard(pi,b.t==='chance'?'c':'s',dice)}
function drawCard(pi,k,dice){var dk=G.deck[k],ci=dk.shift(),c=CARDS[k][ci];if(c.t!=='free')dk.push(ci);G.card={k:k,i:ci,p:pi};addEv('card',{p:pi,k:k,c:ci});var p=G.P[pi];
 if(c.t==='go'){var f=p.pos;moveTo(pi,c.to,true);addEv('jump',{p:pi,from:f,to:c.to});land(pi,dice)}
 else if(c.t==='air'){var f2=p.pos,t=[5,15,25,35].filter(function(x){return x>p.pos})[0];if(t==null)t=5;moveTo(pi,t,true);addEv('jump',{p:pi,from:f2,to:t});land(pi,dice)}
 else if(c.t==='back'){var f3=p.pos;p.pos=(p.pos+40-c.n)%40;addEv('jump',{p:pi,from:f3,to:p.pos,back:1});land(pi,dice)}
 else if(c.t==='jail')sendJail(pi);
 else if(c.t==='get')give(pi,c.n,'card');
 else if(c.t==='pay')charge(pi,c.n,-1,'card');
 else if(c.t==='free')p.jc++;
 else if(c.t==='payall'){var others=alive().filter(function(q){return q!==p}),tot=c.n*others.length;if(charge(pi,tot,-1,'card'))others.forEach(function(q){q.m+=c.n});else{G.debt.split=others.map(function(q){return G.P.indexOf(q)});G.debt.each=c.n}}
 else if(c.t==='getall'){alive().forEach(function(q){if(q!==p){var qi=G.P.indexOf(q);charge(qi,c.n,pi,'card')}})}
 else if(c.t==='rep'){var n=0;B.forEach(function(b,i){if(G.O[i]===pi&&b.t==='prop')n+=G.H[i]===5?c.o:G.H[i]*c.h});if(n)charge(pi,n,-1,'card')}}
function roll(pi){var p=G.P[pi];if(G.ph!=='play'||G.cur!==pi||G.step!=='roll'||G.offer)return;
 var a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6),dice=a+b,dbl=a===b;G.d=[a,b];G.card=null;
 if(p.j>=0){if(dbl){p.j=-1;addEv('roll',{p:pi,d:[a,b],from:p.pos,to:(p.pos+dice)%40,out:1});moveTo(pi,(p.pos+dice)%40,true);G.after='end';land(pi,dice);if(G.step==='roll')G.step='end';return finish()}
  p.j++;if(p.j<3){addEv('roll',{p:pi,d:[a,b],stay:1});G.step='end';return finish()}
  addEv('roll',{p:pi,d:[a,b],from:p.pos,to:(p.pos+dice)%40,out:1});p.j=-1;G.after='end';G.step='end';
  if(!charge(pi,JAILFEE,-1,'jail')){G.debt.move=dice;return finish()}moveTo(pi,(p.pos+dice)%40,true);land(pi,dice);if(G.step==='roll')G.step='end';return finish()}
 if(dbl){p.dbl=(p.dbl||0)+1;if(p.dbl>=3){addEv('roll',{p:pi,d:[a,b],stay:1});sendJail(pi);G.step='end';return finish()}}else p.dbl=0;
 var from=p.pos,to=(from+dice)%40;addEv('roll',{p:pi,d:[a,b],from:from,to:to});moveTo(pi,to,true);
 G.after=dbl?'roll':'end';G.step=G.after;land(pi,dice);
 if(G.step!=='buy'&&G.step!=='debt'){if(p.j>=0)G.step='end';else G.step=G.after}
 finish()}
function finish(){if(G.ph!=='play')return commit();turnKey();commit()}
function buy(pi){if(G.cur!==pi||G.step!=='buy')return;var sq=G.buy,p=G.P[pi];if(G.O[sq]>=0||p.m<B[sq].p)return;p.m-=B[sq].p;G.O[sq]=pi;addEv('buy',{p:pi,sq:sq});
 E.log('info','Oyun: satın aldı',{oyun:'sehir',oyuncu:p.n,yer:B[sq].n});G.buy=-1;G.step=p.j>=0?'end':(G.after||'end');finish()}
function skip(pi){if(G.cur!==pi||G.step!=='buy')return;G.buy=-1;G.step=G.P[pi].j>=0?'end':(G.after||'end');addEv('skip',{p:pi});finish()}
function nextTurn(){var n=G.P.length,i=G.cur;for(var k=0;k<n;k++){i=(i+1)%n;if(!G.P[i].out)break}G.cur=i;G.P[i].dbl=0;G.step='roll';G.after='end';G.d=[0,0];G.card=null;G.offer=null;addEv('turn',{p:i})}
function endTurn(pi){if(G.cur!==pi||G.step!=='end'||G.offer)return;if(G.lastTurn||(G.endAt&&Date.now()>=G.endAt))return endGame();nextTurn();finish()}
function canBuild(pi,sq){var b=B[sq];if(b.t!=='prop'||G.O[sq]!==pi||!hasGroup(pi,b.g)||G.H[sq]>=5||G.P[pi].m<b.h)return false;var gs=groupSq(b.g);if(gs.some(function(i){return G.M[i]}))return false;var mn=Math.min.apply(null,gs.map(function(i){return G.H[i]}));return G.H[sq]===mn}
function canSell(pi,sq){var b=B[sq];if(b.t!=='prop'||G.O[sq]!==pi||G.H[sq]<=0)return false;var mx=Math.max.apply(null,groupSq(b.g).map(function(i){return G.H[i]}));return G.H[sq]===mx}
function myTurn(pi){return G.ph==='play'&&G.cur===pi}
function build(pi,sq){if(!myTurn(pi)||G.step==='buy'||G.step==='debt'||!canBuild(pi,sq))return;G.P[pi].m-=B[sq].h;G.H[sq]++;addEv('build',{p:pi,sq:sq,h:G.H[sq]});commit()}
function sell(pi,sq){if(!myTurn(pi)||!canSell(pi,sq))return;G.P[pi].m+=B[sq].h/2;G.H[sq]--;addEv('sell',{p:pi,sq:sq});if(G.step==='debt')payDebt();commit()}
function mort(pi,sq){if(!myTurn(pi)||G.O[sq]!==pi||G.M[sq])return;if(B[sq].t==='prop'&&groupHouses(B[sq].g)>0)return;G.M[sq]=1;G.P[pi].m+=B[sq].p/2;addEv('mort',{p:pi,sq:sq});if(G.step==='debt')payDebt();commit()}
function unmort(pi,sq){if(!myTurn(pi)||G.step==='debt'||G.O[sq]!==pi||!G.M[sq])return;var c=Math.ceil(B[sq].p*0.55);if(G.P[pi].m<c)return;G.P[pi].m-=c;G.M[sq]=0;addEv('unmort',{p:pi,sq:sq});commit()}
function jailPay(pi){var p=G.P[pi];if(!myTurn(pi)||G.step!=='roll'||p.j<0||p.m<JAILFEE)return;p.m-=JAILFEE;p.j=-1;addEv('pay',{p:pi,to:-1,n:JAILFEE,w:'jail'});addEv('free',{p:pi});finish()}
function jailCard(pi){var p=G.P[pi];if(!myTurn(pi)||G.step!=='roll'||p.j<0||p.jc<1)return;p.jc--;p.j=-1;var k=G.deck.c.length<CARDS.c.length?'c':'s';G.deck[k].push(CARDS[k].map(function(c,i){return c.t==='free'?i:-1}).filter(function(i){return i>=0})[0]);addEv('free',{p:pi,card:1});finish()}
function offer(pi,sq,amt){if(!myTurn(pi)||G.offer||G.step==='debt'||G.step==='buy')return;var to=G.O[sq];amt=Math.round(+amt||0);
 if(!own(sq)||to<0||to===pi||G.P[to].out||amt<1||amt>G.P[pi].m)return;if(B[sq].t==='prop'&&groupHouses(B[sq].g)>0)return;
 G.offer={f:pi,t:to,sq:sq,n:amt,at:Date.now()};addEv('offer',{p:pi,to:to,sq:sq,n:amt});commit()}
function answer(pi,ok){var o=G.offer;if(!o||o.t!==pi)return;G.offer=null;
 if(ok&&G.O[o.sq]===pi&&G.P[o.f].m>=o.n){G.P[o.f].m-=o.n;G.P[pi].m+=o.n;G.O[o.sq]=o.f;addEv('deal',{p:o.f,to:pi,sq:o.sq,n:o.n});E.log('info','Oyun: takas',{oyun:'sehir',yer:B[o.sq].n,tutar:o.n})}
 else addEv('nodeal',{p:o.f,to:pi,sq:o.sq});commit()}
function giveUp(pi){if(!myTurn(pi)||G.step!=='debt')return;var d=G.debt;G.debt=null;bankrupt(pi,d.to);if(G.ph==='play'){nextTurn();finish()}else commit()}
/* sırası gelen oyuncu uzun süre bir şey yapmazsa ana TV OK ile onun yerine hamle yapar */
function forceMove(){var pi=G.cur,p=G.P[pi];if(!p)return;E.log('info','Oyun: sıra TV ile ilerletildi',{oyun:'sehir',oyuncu:p.n,adim:G.step});
 if(G.offer){answer(G.offer.t,false);return}
 if(G.step==='roll')return roll(pi);if(G.step==='buy')return skip(pi);if(G.step==='end')return endTurn(pi);
 if(G.step==='debt'){autoRaise(pi,G.debt.n);if(!payDebt())return giveUp(pi);if(G.debt===null&&G.step)finish()}}
function endGame(){G.ph='end';G.offer=null;G.rank=G.P.map(function(p,i){return {i:i,w:p.out?-1:worth(i)}}).sort(function(a,b){return b.w-a.w});
 var w=G.P[G.rank[0].i];addEv('win',{p:G.rank[0].i});E.log('info','Oyun bitti',{oyun:'sehir',kazanan:w.n,servet:G.rank[0].w});turnKey();commit()}
function toLobby(){G.ph='lobby';G.rank=null;G.offer=null;G.debt=null;commit()}

function pubState(){var now=Date.now(),s={g:'sehir',ph:G.ph,room:G.room,gk:G.gid||0,tl:G.tl,
  P:G.P.map(function(p,i){return {id:p.id,n:p.n,c:p.c,m:p.m||0,pos:p.pos||0,j:p.j==null?-1:p.j,jc:p.jc||0,out:p.out?1:0,on:(now-p.seen<LOST_MS)?1:0,of:p.off?1:0,w:G.O?worth(i):0}}),
  O:G.O||[],H:G.H||[],M:G.M||[],cur:G.cur||0,step:G.step||'',buy:G.step==='buy'?G.buy:-1,d:G.d||[0,0],debt:G.debt?{n:G.debt.n,to:G.debt.to}:null,offer:G.offer,card:G.card,
  left:G.endAt&&G.ph==='play'?Math.max(0,G.endAt-now):-1,tk:G.tk||0,ev:G.ev.slice(),wait:G.wait?1:0,rank:G.rank};return s}
function publish(){if(G&&G.rt&&!G.mirror&&S)G.rt.pub({t:'st',q:G.seq,s:S})}
function commit(){if(!G||G.mirror)return;G.seq=(G.seq||0)+1;var prev=S;S=pubState();fxPre(S);render();fxRun(prev,S);publish()}
function tvCount(){var n=0,now=Date.now();Object.keys(G.tvs||{}).forEach(function(k){if(now-G.tvs[k]<15000)n++});return n}
function onMsg(m){if(!G||G.mirror||!m||!m.pid||m.g!=='sehir')return;   /* yalnız bu oyunun telefonları */
 var p=byId(m.pid);if(p)p.seen=Date.now();
 if(m.t==='tv'){G.tvs=G.tvs||{};var nw=!G.tvs[m.pid]||Date.now()-G.tvs[m.pid]>15000;G.tvs[m.pid]=Date.now();if(nw){E.log('info','Oyun: ikinci ekran bağlandı',{oyun:'sehir'});render()}if(nw||m.hello)publish();return}
 if(m.t==='hello'||m.t==='hb'){if(m.t==='hello')publish();return}
 if(m.t==='join'&&G.ph==='lobby'){var nm=String(m.name||'').replace(/\s+/g,' ').trim().slice(0,14)||'Oyuncu';
  if(!p){if(G.P.length>=MAXP)return publish();p={id:m.pid,n:nm,c:-1,seen:Date.now(),m:START,pos:0,j:-1,jc:0};G.P.push(p)}
  p.n=nm;var want=+m.col,taken=G.P.filter(function(x){return x!==p}).map(function(x){return x.c});
  if(!(want>=0&&want<PC.length)||taken.indexOf(want)>=0){want=-1;for(var i=0;i<PC.length;i++)if(taken.indexOf(i)<0){want=i;break}}
  p.c=want;E.log('info','Oyun: oyuncu katıldı',{oyun:'sehir',oyuncu:nm,sayi:G.P.length});return commit()}
 if(m.t==='leave'&&G.ph==='lobby'&&p){G.P.splice(G.P.indexOf(p),1);return commit()}
 if(!p||G.ph!=='play'||p.out)return;var pi=G.P.indexOf(p),sq=+m.sq;
 if(m.t==='ans')return answer(pi,!!m.ok);
 if((m.t==='roll'||m.t==='buy'||m.t==='skip'||m.t==='end')&&m.k!==G.tk)return;
 if(m.t==='roll')return roll(pi);if(m.t==='buy')return buy(pi);if(m.t==='skip')return skip(pi);if(m.t==='end')return endTurn(pi);
 if(!(sq>=0&&sq<40)&&['build','sell','mort','unmort','offer'].indexOf(m.t)>=0)return;
 if(m.t==='build')return build(pi,sq);if(m.t==='sell')return sell(pi,sq);if(m.t==='mort')return mort(pi,sq);if(m.t==='unmort')return unmort(pi,sq);
 if(m.t==='jpay')return jailPay(pi);if(m.t==='jcard')return jailCard(pi);if(m.t==='offer')return offer(pi,sq,m.n);if(m.t==='bust')return giveUp(pi)}
function tick(){if(!G)return;var now=Date.now(),ch=false;
 if(G.mirror){var nt=$('#sh-net');if(nt)nt.className=G.rt&&G.rt.ok?'ok':'bad';if(G.ph==='link'&&!G.nf&&now-G.linkAt>10000&&!(G.rt&&G.rt.heard)){G.nf=1;render()}else if(S&&S.left>0){var tl=$('#sh-left');if(tl)tl.textContent=clock(Math.max(0,S.left-(now-G.gotAt)))}return}
 if(G.ph==='play'){if(G.offer&&now-G.offer.at>OFFER_MS){answer(G.offer.t,false);return}
  if(!G.wait&&now-G.turnAt>WAIT_MS){G.wait=true;ch=true}
  if(G.endAt&&now>=G.endAt&&!G.lastTurn){G.lastTurn=true;ch=true}
  var tl2=$('#sh-left');if(tl2&&G.endAt)tl2.textContent=clock(Math.max(0,G.endAt-now))}
 G.P.forEach(function(p){var off=now-p.seen>(G.ph==='lobby'?LOST_MS:15000);if(!!p.off!==off){p.off=off;ch=true}});
 var tn=tvCount();if(tn!==G.tvn){G.tvn=tn;ch=true}
 if(ch)commit();else if(now-(G.lp||0)>4500){G.lp=now;S=pubState();publish()}
 var s=$('#sh-net');if(s)s.className=G.rt&&G.rt.ok?'ok':'bad'}
function clock(ms){var t=Math.ceil(ms/1000),m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s}

/* ---------- ikinci ekran ---------- */
function startWatch(code){var old=G;
 if(!old.mirror&&old.rt){try{old.rt.pub({t:'st',s:{ph:'closed'}})}catch(e){}var r0=old.rt;setTimeout(function(){r0.close()},400)}else if(old.rt)old.rt.close();
 G={mirror:true,room:code,P:[],ph:'link',ev:[],iv:old.iv,linkAt:Date.now(),tvid:'tv-'+Math.random().toString(36).slice(2,10),qr:''};S=null;FX.seen=0;FX.pend={};var tl=$('#sh-tok');if(tl)tl.innerHTML='';TOK={};
 try{E.needQR(function(){if(!G||G.room!==code)return;try{G.qr=E.qrSvg(PURL+code)}catch(e){G.qr=''}render()})}catch(e){}
 if(E.url&&E.key)G.rt=WATCH(E.url,E.key,code,G.tvid,mApply);
 E.log('info','Oyun: ikinci ekran olarak bağlanıyor',{oyun:'sehir',oda:code});render()}
function mApply(s){if(!G||!G.mirror)return;if(s.ph==='closed'){if(G.ph==='gone')return;G.ph='gone';S=null;render();return}
 if(s.g!=='sehir'){if(G.ph!=='wrong'){G.ph='wrong';S=null;render()}return}
 var prev=S;G.ph=s.ph;G.nf=0;G.gotAt=Date.now();if(!prev){var m=0;(s.ev||[]).forEach(function(e){if(e.i>m)m=e.i});FX.seen=m}S=s;fxPre(s);render();fxRun(prev,s)}

/* ---------- tahta geometrisi ---------- */
var BX=28,BY=66,BS=640,CC=86,CW=52;
function sqRect(i){if(i===0)return {x:BX+BS-CC,y:BY+BS-CC,w:CC,h:CC,s:'c'};if(i<10)return {x:BX+BS-CC-CW*i,y:BY+BS-CC,w:CW,h:CC,s:'b'};
 if(i===10)return {x:BX,y:BY+BS-CC,w:CC,h:CC,s:'c'};if(i<20)return {x:BX,y:BY+BS-CC-CW*(i-10),w:CC,h:CW,s:'l'};
 if(i===20)return {x:BX,y:BY,w:CC,h:CC,s:'c'};if(i<30)return {x:BX+CC+CW*(i-21),y:BY,w:CW,h:CC,s:'t'};
 if(i===30)return {x:BX+BS-CC,y:BY,w:CC,h:CC,s:'c'};return {x:BX+BS-CC,y:BY+CC+CW*(i-31),w:CC,h:CW,s:'r'}}
function sqCenter(i){var r=sqRect(i);return {x:r.x+r.w/2,y:r.y+r.h/2}}
var ICON={air:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>',
 util0:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',util1:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2s7 7.6 7 12.5A7 7 0 0 1 5 14.5C5 9.6 12 2 12 2z"/></svg>',
 chance:'<b class="sh-q">?</b>',chest:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9h18v3H3zM4 13h16v8H4zM11 9h2v12h-2zM12 8S9 3 6.5 4.5 8 8 12 8zm0 0s3-5 5.5-3.5S16 8 12 8z"/></svg>',
 tax:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15.9V19h-2v-1.1c-1.7-.3-3-1.4-3.1-3h2c.1.8.9 1.4 2.1 1.4 1.3 0 2-.6 2-1.4 0-.7-.5-1.2-2.3-1.6-2-.5-3.4-1.3-3.4-3 0-1.4 1.1-2.5 2.7-2.8V6.3h2v1.2c1.6.3 2.6 1.4 2.7 2.8h-2c-.1-.7-.8-1.2-1.8-1.2-1.1 0-1.7.5-1.7 1.2 0 .6.6 1 2.3 1.5 2.1.5 3.4 1.3 3.4 3.1 0 1.5-1.1 2.6-2.9 3z"/></svg>'};
function boardHTML(){var h='';B.forEach(function(b,i){var r=sqRect(i),cls='sh-sq sh-'+r.s+' sh-t-'+b.t,inner='';
 if(b.t==='prop')inner='<i class="sh-band" style="background:'+GC[b.g]+'"></i><b class="sh-nm'+(b.n.length>8&&b.n.indexOf(' ')<0&&(r.s==='b'||r.s==='t')?' sm':'')+'">'+esc(b.n)+'</b><span class="sh-pr">'+money(b.p)+'</span>';
 else if(b.t==='air')inner='<i class="sh-ic">'+ICON.air+'</i><b class="sh-nm sm">'+esc(b.n)+'</b><span class="sh-pr">'+money(b.p)+'</span>';
 else if(b.t==='util')inner='<i class="sh-ic">'+(i===12?ICON.util0:ICON.util1)+'</i><b class="sh-nm sm">'+esc(b.n)+'</b><span class="sh-pr">'+money(b.p)+'</span>';
 else if(b.t==='chance')inner='<i class="sh-ic q">'+ICON.chance+'</i><b class="sh-nm">'+esc(b.n)+'</b>';
 else if(b.t==='chest')inner='<i class="sh-ic g">'+ICON.chest+'</i><b class="sh-nm">'+esc(b.n)+'</b>';
 else if(b.t==='tax')inner='<i class="sh-ic">'+ICON.tax+'</i><b class="sh-nm sm">'+esc(b.n)+'</b><span class="sh-pr">'+money(b.a)+'</span>';
 else if(b.t==='go')inner='<b class="sh-cn">'+esc(b.n)+'</b><i class="sh-goar">⟵</i><span class="sh-pr">+'+money(GO)+'</span>';
 else if(b.t==='jail')inner='<i class="sh-cell"><b>'+esc(b.n)+'</b></i><span class="sh-vis">Ziyaret</span>';
 else if(b.t==='park')inner='<i class="sh-ic big">☕</i><b class="sh-cn">'+esc(b.n)+'</b>';
 else if(b.t==='gojail')inner='<i class="sh-ic big">👮</i><b class="sh-cn">'+esc(b.n)+'</b>';
 h+='<div class="'+cls+'" style="left:'+r.x+'px;top:'+r.y+'px;width:'+r.w+'px;height:'+r.h+'px">'+inner+'</div>'});
 return h+'<div class="sh-mid"><div class="sh-logo"><span class="sh-globe"></span><b>Şehir Kralı</b></div>'+
  '<div class="sh-deck c" id="sh-dkc"><i></i><i></i><i><span>Şans</span></i></div><div class="sh-deck s" id="sh-dks"><i></i><i></i><i><span>Sürpriz</span></i></div></div>'}
/* sahiplik, ev ve ipotek katmanı */
function ownHTML(s){var h='';if(!s||!s.O||!s.O.length)return '';B.forEach(function(b,i){var o=s.O[i];if(o==null||o<0)return;var r=sqRect(i),p=s.P[o]||{},c=PC[p.c]||'#888',st='';
 if(r.s==='b')st='left:'+r.x+'px;top:'+(r.y+r.h)+'px;width:'+r.w+'px;height:7px';else if(r.s==='t')st='left:'+r.x+'px;top:'+(r.y-7)+'px;width:'+r.w+'px;height:7px';
 else if(r.s==='l')st='left:'+(r.x-7)+'px;top:'+r.y+'px;width:7px;height:'+r.h+'px';else st='left:'+(r.x+r.w)+'px;top:'+r.y+'px;width:7px;height:'+r.h+'px';
 h+='<i class="sh-own" data-sq="'+i+'" style="'+st+';background:'+c+'"></i>';
 var hs=s.H[i]||0;if(hs){var hh='';if(hs===5)hh='<i class="sh-hotel"></i>';else for(var k=0;k<hs;k++)hh+='<i class="sh-house"></i>';
  var bs=r.s==='b'?'left:'+r.x+'px;top:'+r.y+'px;width:'+r.w+'px;height:15px':r.s==='t'?'left:'+r.x+'px;top:'+(r.y+r.h-15)+'px;width:'+r.w+'px;height:15px':r.s==='l'?'left:'+(r.x+r.w-14)+'px;top:'+r.y+'px;width:14px;height:'+r.h+'px;flex-direction:column':'left:'+r.x+'px;top:'+r.y+'px;width:14px;height:'+r.h+'px;flex-direction:column';
  h+='<span class="sh-hs'+(r.s==='l'||r.s==='r'?' v':'')+'" data-sq="'+i+'" style="'+bs+'">'+hh+'</span>'}
 if(s.M[i])h+='<span class="sh-mg" style="left:'+r.x+'px;top:'+r.y+'px;width:'+r.w+'px;height:'+r.h+'px"><b>İpotek</b></span>'});return h}

/* ---------- piyonlar: kalıcı öğeler, kare kare yürür ---------- */
var TOK={};
function tokPos(s,pi,posOverride){var p=s.P[pi],pos=posOverride==null?p.pos:posOverride,c=sqCenter(pos),same=[];
 s.P.forEach(function(q,k){if(!q.out&&(posOverride==null?q.pos:(k===pi?pos:q.pos))===pos&&(pos!==10||(q.j>=0)===(p.j>=0)))same.push(k)});
 var ix=same.indexOf(pi),n=same.length,dx=0,dy=0;if(n>1){var col=ix%3,row=Math.floor(ix/3);dx=(col-Math.min(n-1,2)/2)*15;dy=(row-(n>3?0.5:0))*15}
 if(pos===10){if(p.j>=0&&posOverride==null){c={x:BX+CC-26,y:BY+BS-CC+24}}else{c={x:BX+22,y:BY+BS-24};if(n>1){dx=(ix%3)*16-8;dy=-Math.floor(ix/3)*16}}}
 return {x:c.x+dx,y:c.y+dy}}
function tokSync(s,anim){var L=$('#sh-tok');if(!L||!s||!s.P)return;var seen={};
 s.P.forEach(function(p,i){if(p.out)return;var el=TOK[p.id];seen[p.id]=1;
  if(!el){el=document.createElement('div');el.className='sh-tk';el.innerHTML='<i class="sh-tks"></i><span class="sh-tkp" style="background-image:url('+IMG+'pawn_'+((p.c|0)%6)+'.webp)"><b>'+esc((p.n||'?').trim().charAt(0).toLocaleUpperCase('tr'))+'</b></span>';L.appendChild(el);TOK[p.id]=el;tkMove(el,tokPos(s,i))}
  el.classList.toggle('on',s.ph==='play'&&s.cur===i);if(anim&&anim[i])return;el.classList.toggle('on',s.ph==='play'&&s.cur===i);tkMove(el,tokPos(s,i))});
 Object.keys(TOK).forEach(function(id){if(!seen[id]){TOK[id].remove();delete TOK[id]}})}
function tkMove(el,q){el.style.transform='translate('+q.x+'px,'+q.y+'px)';el.style.zIndex=Math.round(q.y)+(el.classList.contains('on')?900:0)}
function hop(el,c){var a=el.classList.contains(c+'1')?c+'2':c+'1';el.classList.remove(c+'1',c+'2');el.classList.add(a)}
function walk(s,pi,from,to,back,delay,done){var p=s.P[pi],el=p&&TOK[p.id];if(!el)return done&&done();var path=[],x=from;
 while(x!==to&&path.length<40){x=back?(x+39)%40:(x+1)%40;path.push(x)}var k=0;
 setTimeout(function step(){if(k>=path.length){landFx(path[path.length-1],pi,s);return done&&done()}var q=tokPos(s,pi,path[k]);tkMove(el,q);hop(el,'h');SND.hop();k++;setTimeout(step,170)},delay||0)}
/* iniş: toz ve karenin parlaması */
function landFx(sq,pi,s){if(sq==null)return;var p=s&&s.P[pi],el=p&&TOK[p.id],q=s?tokPos(s,pi,sq):sqCenter(sq);puff(q);var d=document.querySelectorAll('#sh-board .sh-sq')[sq];if(d){d.classList.remove('hl');void d.offsetWidth;d.classList.add('hl');setTimeout(function(){d.classList.remove('hl')},1400)}}

/* ---------- ekran ---------- */
function pieceRow(p,i,s){var cnt={},tot=0;if(s.O)s.O.forEach(function(o,k){if(o===i){tot++;if(B[k].t==='prop')cnt[B[k].g]=(cnt[B[k].g]||0)+1}});
 var bars='';for(var g=0;g<8;g++)if(cnt[g]){var need=groupSq(g).length;bars+='<i class="sh-gb'+(cnt[g]===need?' full':'')+'" style="background:'+GC[g]+'">'+cnt[g]+'</i>'}
 var air=0,ut=0;if(s.O)s.O.forEach(function(o,k){if(o===i){if(B[k].t==='air')air++;if(B[k].t==='util')ut++}});
 if(air)bars+='<i class="sh-gb x">✈'+air+'</i>';if(ut)bars+='<i class="sh-gb x">⚡'+ut+'</i>';
 return '<div class="sh-pl'+(s.ph==='play'&&s.cur===i?' on':'')+(p.out?' out':'')+(p.of?' off':'')+'">'+avatar(p)+'<div class="sh-pi"><b>'+esc(p.n)+'</b><span class="sh-gbs">'+(p.out?'<em>İflas etti</em>':bars||'<em>Mülk yok</em>')+'</span></div>'+
  (p.j>=0&&!p.out?'<i class="sh-jl">Hapiste</i>':'')+(p.jc?'<i class="sh-jcard">Çıkış kartı</i>':'')+'<span class="sh-m">'+money(p.m)+'</span></div>'}
function deed(sq,cls){var b=B[sq];if(!b)return '';var top=b.t==='prop'?'<i class="sh-db" style="background:'+GC[b.g]+'"><b>'+esc(b.n)+'</b></i>':'<i class="sh-db dk"><b>'+esc(b.n)+'</b></i>';
 var body=b.t==='prop'?'<p><span>Kira</span><b>'+money(b.r[0])+'</b></p><p><span>1 ev</span><b>'+money(b.r[1])+'</b></p><p><span>2 ev</span><b>'+money(b.r[2])+'</b></p><p><span>3 ev</span><b>'+money(b.r[3])+'</b></p><p><span>4 ev</span><b>'+money(b.r[4])+'</b></p><p><span>Otel</span><b>'+money(b.r[5])+'</b></p><p class="sh-dh"><span>Ev fiyatı</span><b>'+money(b.h)+'</b></p>':
  b.t==='air'?'<p><span>1 havalimanı</span><b>$25</b></p><p><span>2 havalimanı</span><b>$50</b></p><p><span>3 havalimanı</span><b>$100</b></p><p><span>4 havalimanı</span><b>$200</b></p>':'<p><span>Bir şirket</span><b>4 × zar</b></p><p><span>İki şirket</span><b>10 × zar</b></p>';
 return '<div class="sh-deed '+(cls||'')+'">'+top+'<div class="sh-dbody">'+body+'</div><div class="sh-dp">'+money(b.p)+'</div></div>'}
function statusHTML(s){var cp=s.P[s.cur]||{},h='',host=!G.mirror;
 if(s.offer){var o=s.offer,f=s.P[o.f]||{},t=s.P[o.t]||{};return '<div class="sh-st offer">'+avatar(f)+'<div><b>'+esc(f.n)+'</b> <span>teklif verdi</span><p><span class="sh-chip" style="background:'+(B[o.sq].t==='prop'?GC[B[o.sq].g]:'#555')+'">'+esc(B[o.sq].n)+'</span> <b class="sh-gold">'+money(o.n)+'</b></p><small>'+esc(t.n)+' <span>telefonundan yanıtlıyor</span></small></div></div>'}
 var step=s.step;
 if(step==='buy'&&s.buy>=0)h='<div class="sh-st">'+avatar(cp)+'<div><b>'+esc(cp.n)+'</b><p><span>Satın alacak mı?</span></p></div>'+deed(s.buy,'sm')+'</div>';
 else if(step==='debt'&&s.debt)h='<div class="sh-st debt">'+avatar(cp)+'<div><b>'+esc(cp.n)+'</b><p><span>Borcunu ödemesi gerekiyor</span> <b class="sh-red">'+money(s.debt.n)+'</b></p><small>Ev satıp ipotek ederek para bulabilir</small></div></div>';
 else if(step==='roll')h='<div class="sh-st">'+avatar(cp)+'<div><b>'+esc(cp.n)+'</b><p><span>'+(cp.j>=0?'Hapiste: çift atmayı dener ya da $50 öder':'Zar atacak')+'</span></p></div></div>';
 else if(step==='end')h='<div class="sh-st">'+avatar(cp)+'<div><b>'+esc(cp.n)+'</b><p><span>Ev kurabilir, teklif verebilir ya da turu bitirir</span></p></div></div>';
 if(s.wait)h+='<div class="sh-wait"><span>Bekleniyor</span>'+(host?' <span class="sh-k">OK</span> <span>TV ilerletsin</span>':'')+'</div>';
 return h}
var DICE_MS=820;
function diceHTML(d){if(!(d&&d[0]))return '';var el=Date.now()-(FX.rollAt||0),r=el<DICE_MS;
 return '<div class="sh-dice'+(r?' rol':'')+'" id="sh-dice">'+[0,1].map(function(k){var dl=r?' style="animation-delay:'+(k*60-el)+'ms"':'';return '<span class="sh-die"><i class="sh-dsh"'+dl+'></i><img'+dl+' src="'+IMG+'die_'+(r?1+Math.floor(Math.random()*6):d[k])+'.webp"></span>'}).join('')+'</div>'}
function diceRoll(d){FX.rollAt=Date.now();var di=$('#sh-dice');if(di)di.parentNode.innerHTML=diceHTML(d);clearInterval(FX.dv);
 FX.dv=setInterval(function(){var im=document.querySelectorAll('#sh-dice img'),done=Date.now()-FX.rollAt>DICE_MS-160;for(var k=0;k<im.length;k++)im[k].src=IMG+'die_'+(done?d[k]:1+Math.floor(Math.random()*6))+'.webp';if(done)clearInterval(FX.dv)},70)}
function render(){var root=$('#sh-ui');if(!root||!G)return;var s=S,h='',host=!G.mirror,ph=G.mirror?G.ph:(s?s.ph:'lobby');
 var ow=$('#sh-ownl');if(ow)ow.innerHTML=ownHTML(s&&(ph==='play'||ph==='end')?s:null);
 tokSync(s&&(ph==='play'||ph==='end')?s:{P:[]},FX.pend);
 var tvn=G.mirror?0:tvCount();
 h+='<i class="sh-jbars"></i><div class="sh-top"><div class="sh-tl"><b>Şehir Kralı</b>'+(s&&ph==='play'&&s.left>=0?'<span class="sh-time"><span>Kalan süre</span> <b id="sh-left">'+clock(s.left)+'</b></span>':'')+'</div>';
 h+='<div id="sh-net" class="'+(G.rt&&G.rt.ok?'ok':'bad')+'"><i></i><span class="sh-n1">Bağlı</span><span class="sh-n2">Bağlanıyor…</span>'+(G.mirror?'<span class="sh-tvs">İkinci ekran</span>':tvn?'<span class="sh-tvs">+'+tvn+' TV</span>':'')+'</div></div>';
 if(ph==='link'||ph==='gone'||ph==='wrong'){h+='<div class="sh-panel c"><div class="sh-code sm">'+esc(G.room)+'</div><b class="sh-big">'+(ph==='gone'?'Diğer TV oyunu kapattı':ph==='wrong'?'Bu kod başka bir oyuna ait':G.nf?'Bu kodla açık oyun bulunamadı':'Diğer TV\'ye bağlanılıyor…')+'</b><div class="sh-hint">'+(ph==='link'&&G.nf?'<span class="sh-k">OK</span><span>Tekrar dene</span>':'')+'<span class="sh-k">Geri</span><span>Çık</span></div></div>'}
 else if(ph==='lobby'){var P=s?s.P:[];
  h+='<div class="sh-panel"><div class="sh-join"><div class="sh-qr">'+(G.qr||'')+'</div><div><h2>Telefonunla katıl</h2><p class="sh-url">cudlabs.com/ragnar/sehir</p><p>Oda kodu</p><div class="sh-code">'+(G.pend?'····':esc(G.room))+'</div></div></div>';
  h+='<h3>Oyuncular <b>'+P.length+'/'+MAXP+'</b></h3><div class="sh-lp">';for(var k=0;k<MAXP;k++){var p=P[k];h+=p?'<div class="sh-lpl'+(p.of?' off':'')+'">'+avatar(p)+'<b>'+esc(p.n)+'</b></div>':'<div class="sh-lpl sh-empty"><span class="sh-av"></span><b>Bekleniyor</b></div>'}h+='</div>';
  var tl=s?s.tl:60;h+='<div class="sh-tgt"><span>Oyun süresi</span>'+TIMES.map(function(t){return '<b class="'+(tl===t?'sel':'')+'">'+(t?t+' dk':'Sınırsız')+'</b>'}).join('')+(host?'<span class="sh-k">◀▶</span>':'')+'</div>';
  h+='<p class="sh-rl">$1500 ile başla, şehirleri satın al, renk grubunu tamamla, ev ve otel kur. Süre dolunca en zengin olan kazanır.</p>';
  h+=(G.mirror?'<div class="sh-hint"><span>Oyunu diğer TV başlatacak</span><span class="sh-k">Geri</span><span>Çık</span></div>':'<div class="sh-hint">'+(P.length>=2?'<span class="sh-k">OK</span><span>Oyunu başlat</span>':'<span>Başlamak için en az 2 oyuncu gerekiyor</span>')+'<span class="sh-k">Geri</span><span>Çık</span></div><div class="sh-tvbtn'+(G.lf?' sel':'')+'"><span class="sh-k">▼</span><span>TV olarak katıl</span></div>')+'</div>'}
 else if(s){h+='<div class="sh-side"><div class="sh-pls">'+s.P.map(function(p,i){return pieceRow(p,i,s)}).join('')+'</div>'+statusHTML(s)+'</div>';
  h+='<div class="sh-center">'+diceHTML(s.d)+'</div>';
  if(ph==='end'&&s.rank){var w=s.P[s.rank[0].i]||{};h+='<div class="sh-over"><div class="sh-win"><span class="sh-wpn"><i class="sh-rays"></i><span class="sh-tkp big" style="background-image:url('+IMG+'pawn_'+((w.c|0)%6)+'.webp)"></span></span><div><span class="sh-w1">Şehir Kralı</span><b>'+esc(w.n)+'</b></div></div><div class="sh-board">'+
   s.rank.map(function(r,ri){var p=s.P[r.i]||{};return '<div class="sh-row'+(ri===0?' first':'')+'"><span class="sh-pos">'+(ri+1)+'</span>'+avatar(p)+'<b>'+esc(p.n)+'</b>'+(p.out?'<small>İflas etti</small>':'<small><span>Nakit</span> '+money(p.m)+'</small>')+'<em>'+(p.out?'—':money(r.w))+'</em></div>'}).join('')+'</div>'+
   '<div class="sh-hint c">'+(host?'<span class="sh-k">OK</span><span>Yeniden oyna</span>':'')+'<span class="sh-k">Geri</span><span>Çık</span></div></div>'}}
 if(G.entry){var en=G.entry;h+='<div class="sh-conf"><div class="sh-entry"><h3>Diğer TV\'nin oda kodu</h3><p class="sh-esub">Bu TV diğer TV\'deki oyunu gösterir</p><div class="sh-cbs">'+en.c.map(function(ch,i){return '<span class="sh-cb'+(i===en.i?' sel':'')+'"><i>▲</i><b>'+ch+'</b><i>▼</i></span>'}).join('')+'</div>'+(en.err?'<p class="sh-eerr">'+en.err+'</p>':'')+'<p><span class="sh-k">▲▼</span> <span>Harf</span> <span class="sh-k">◀▶</span> <span>Kutu</span> <span class="sh-k">OK</span> <span>Bağlan</span> <span class="sh-k">Geri</span> <span>Vazgeç</span></p></div></div>'}
 if(G.menu){var MO=G.mirror?['Devam et','Oyundan çık']:['Devam et','Oyunu bitir','Oyundan çık'];h+='<div class="sh-conf"><div><h3>Oyun menüsü</h3><div class="sh-menu">'+MO.map(function(t,i){return '<span class="sh-mi'+(i===G.menu.i?' sel':'')+'">'+t+'</span>'}).join('')+'</div><p><span class="sh-k">OK</span> <span>Seç</span> <span class="sh-k">Geri</span> <span>Kapat</span></p></div></div>'}
 root.innerHTML=h}

/* ---------- animasyonlar ---------- */
var FX={seen:0,pend:{},rollAt:0,dv:0};
/* yürüyecek piyonlar yürüyüş bitene kadar yerinde kalır */
function fxPre(s){if(!s||!s.ev)return;s.ev.forEach(function(e){if(e.i>FX.seen&&((e.t==='roll'&&!e.stay)||e.t==='jump'))FX.pend[e.p]=(FX.pend[e.p]||0)+1})}
function moveDone(pi){FX.pend[pi]=(FX.pend[pi]||1)-1;if(FX.pend[pi]<=0){delete FX.pend[pi];tokSync(S,FX.pend)}}
function fxl(){return $('#sh-fx')}
/* parçacıklar: jeton (3B görsel), yıldız, konfeti, ışıltı, toz; tuval yalnız parçacık varken çizilir */
var PT={list:[],run:false,img:{},spr:{}};
function ptImg(k){if(!PT.img[k]){var im=new Image();im.src=(k.indexOf('star_')===0?(E.base||'')+'kart/':IMG)+k+'.webp';PT.img[k]=im}return PT.img[k]}
function ptSpr(col){if(!PT.spr[col]){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,col);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);PT.spr[col]=c}return PT.spr[col]}
function ptAdd(p){p.t0=p.tl=performance.now()+(p.delay||0);PT.list.push(p);if(!PT.run){PT.run=true;requestAnimationFrame(ptStep)}}
function ptDraw(cx,im,p,s,fx){if(!(im.complete&&im.naturalWidth))return;var h=s*im.naturalHeight/im.naturalWidth;cx.save();cx.translate(p.x,p.y);if(fx)cx.scale(Math.max(.12,Math.abs(Math.cos(p.r))),1);else cx.rotate(p.r);cx.drawImage(im,-s/2,-h/2,s,h);cx.restore()}
function ptStep(){var cv=$('#sh-pc');if(!cv){PT.run=false;PT.list=[];return}var cx=cv.getContext('2d'),now=performance.now(),keep=[];cx.clearRect(0,0,1280,720);
 PT.list.forEach(function(p){if(now<p.t0){keep.push(p);return}var a=(now-p.t0)/p.life;if(a>=1){if(p.done){var f=p.done;p.done=null;f()}return}keep.push(p);var dt=Math.min(.05,(now-p.tl)/1000);p.tl=now;p.r+=p.vr*dt;
  if(p.path){var q=p.path,e=a<.5?2*a*a:1-Math.pow(2-2*a,2)/2,u=1-e;p.x=u*u*q[0]+2*u*e*q[2]+e*e*q[4];p.y=u*u*q[1]+2*u*e*q[3]+e*e*q[5];cx.globalAlpha=a<.88?1:Math.max(0,1-(a-.88)/.12)}
  else{p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;cx.globalAlpha=(a<.6?1:Math.max(0,1-(a-.6)/.4))*(p.al||1)}
  var s=p.s*(p.k==='spark'?(1-a*.6):p.k==='dust'?(.6+a*.8):1);
  if(p.k==='conf'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.scale(1,Math.cos(p.r*1.7));cx.fillStyle=p.col;cx.fillRect(-s/2,-s/4,s,s/2);cx.restore()}
  else if(p.k==='star')ptDraw(cx,ptImg('star_'+p.c),p,s);
  else if(p.k==='coin')ptDraw(cx,ptImg('coin'),p,s,1);
  else if(p.k==='house')ptDraw(cx,ptImg('house'),p,s);
  else cx.drawImage(ptSpr(p.col),p.x-s,p.y-s,2*s,2*s)});
 cx.globalAlpha=1;PT.list=keep;if(keep.length)requestAnimationFrame(ptStep);else{PT.run=false;cx.clearRect(0,0,1280,720)}}
/* patlama: merkezden dışa saçılan parçacıklar */
function burst(at,n,o){o=o||{};var cols=o.cols||['y'];for(var i=0;i<n;i++){var a=(o.a0!=null?o.a0:0)+(o.spread||6.283)*Math.random(),sp=(o.v0||160)+Math.random()*(o.v1||240),k=o.kinds?o.kinds[i%o.kinds.length]:(i%2?'star':'spark'),c=cols[i%cols.length];
 ptAdd({k:k,c:c,col:o.col||({r:'#ff5a5a',y:'#ffd34a',g:'#4be08f',b:'#5aa8ff'}[c]||c),x:at.x+(Math.random()-.5)*(o.jit||10),y:at.y+(Math.random()-.5)*(o.jit||10),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.up||0),g:o.g==null?420:o.g,drag:o.drag==null?1.2:o.drag,r:Math.random()*6,vr:(Math.random()-.5)*(o.spin||10),s:(o.s0||12)+Math.random()*(o.s1||12),life:(o.life||850)+Math.random()*(o.lifeR||450),delay:o.delay?Math.random()*o.delay:0,al:o.al})}}
/* yere inişte toz bulutu */
function puff(q){burst({x:q.x,y:q.y+2},9,{kinds:['dust'],col:'#f4ead6',v0:30,v1:60,g:-20,drag:3,s0:5,s1:5,life:420,lifeR:200,a0:Math.PI*.9,spread:Math.PI*1.2,al:.55})}
/* jeton uçuşu: kavisli yol, dönen jetonlar; sonuncusu varınca ışıltı ve ses */
function coins(from,to,n,delay){n=Math.max(2,Math.min(12,n|0));var my=Math.min(from.y,to.y)-90-Math.random()*60;
 for(var i=0;i<n;i++){var j=function(){return (Math.random()-.5)*18};var last=i===n-1;
  ptAdd({k:'coin',x:from.x,y:from.y,path:[from.x+j(),from.y+j(),(from.x+to.x)/2+j()*4,my+j()*2,to.x+j(),to.y+j()],r:Math.random()*6,vr:9+Math.random()*7,s:24+Math.random()*6,life:760+Math.random()*240,delay:(delay||0)+i*55,
   done:(function(l){return function(){SND.tick();if(l)burst(to,8,{kinds:['spark','star'],v0:60,v1:120,g:120,life:500})}})(last)})}}
var BANK={x:348,y:386};
function moneyAt(pi){var el=document.querySelectorAll('.sh-pl')[pi],st=$('#rshr');if(!el||!st)return {x:1180,y:200};var m=el.querySelector('.sh-m')||el,r=m.getBoundingClientRect(),o=st.getBoundingClientRect(),k=o.width/1280||1;return {x:(r.left-o.left+r.width/2)/k,y:(r.top-o.top+r.height/2)/k}}
function coinN(n){return 2+Math.round(Math.sqrt((n||0)/12))}
function shake(){var r=$('#rshr');if(!r)return;r.classList.remove('shake');void r.offsetWidth;r.classList.add('shake');setTimeout(function(){r.classList.remove('shake')},560)}
/* kart çekme: desteden kalkıp dönerek ortada açılır */
function cardFly(k,txt){var L=fxl(),st=$('#rshr');if(!L||!st)return;var dk=$('#sh-dk'+k),from={x:BANK.x,y:BANK.y+140},o=st.getBoundingClientRect(),z=o.width/1280||1;
 if(dk){var r=dk.getBoundingClientRect();from={x:(r.left-o.left+r.width/2)/z,y:(r.top-o.top+r.height/2)/z}}
 var nm=k==='c'?'Şans':'Sürpriz',el=document.createElement('div');el.className='sh-fly';el.style.left=BANK.x+'px';el.style.top=BANK.y+'px';
 el.innerHTML='<div class="sh-fl3"><i class="sh-ck '+k+' bk"><span>'+nm+'</span></i><i class="sh-ck '+k+' fr"><span>'+nm+'</span><b>'+esc(txt)+'</b></i></div>';L.appendChild(el);
 var dx=from.x-BANK.x,dy=from.y-BANK.y,rt=k==='c'?-9:9,f=el.firstChild,T=function(x,y,r,sc,ry){return 'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+sc+') rotateY('+ry+'deg)'};
 if(f.animate)f.animate([{transform:T(dx,dy,rt,.47,180),opacity:1},{transform:T(dx*.4,dy*.4-70,rt*.4,.85,140),opacity:1,offset:.16},{transform:T(0,-14,0,1.1,0),opacity:1,offset:.32},{transform:T(0,0,0,1,0),opacity:1,offset:.4},{transform:T(0,0,0,1,0),opacity:1,offset:.86},{transform:T(0,24,0,.9,0),opacity:0}],{duration:2700,easing:'ease-out',fill:'forwards'});
 else f.style.transform='none';
 setTimeout(function(){burst(BANK,14,{kinds:['star','spark'],cols:[k==='c'?'r':'g','y'],v0:160,v1:220,g:160})},800);
 setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},2760)}
/* hapis parmaklıkları: hücreye iner ya da kalkar */
function bars(up){var L=fxl(),r=$('#rshr');if(!L||!r)return;var el=document.createElement('div');el.className='sh-bars'+(up?' up':'');L.appendChild(el);r.classList.add('jfx');clearTimeout(FX.jt);FX.jt=setTimeout(function(){r.classList.remove('jfx')},up?1150:420);setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},up?1250:520)}
/* yeni ev ya da otel yukarıdan düşer */
function dropHouse(sq){var hs=document.querySelector('.sh-hs[data-sq="'+sq+'"]'),c=sqCenter(sq);if(hs&&hs.lastChild){var x=hs.lastChild;x.classList.remove('drop');void x.offsetWidth;x.classList.add('drop')}
 setTimeout(function(){burst(c,10,{kinds:['dust'],col:'#f4ead6',v0:40,v1:70,g:-10,drag:3,s0:5,s1:5,life:450,al:.6});burst(c,8,{kinds:['star','spark'],cols:['y','g'],v0:90,v1:140,g:200,life:600})},330)}
function pop(html,at,cls,ms){var L=fxl();if(!L)return;var el=document.createElement('div');el.className='sh-pop '+(cls||'');el.innerHTML=html;el.style.left=at.x+'px';el.style.top=at.y+'px';L.appendChild(el);setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},ms||1600)}
function rowAt(pi){var el=document.querySelectorAll('.sh-pl')[pi];if(!el)return {x:980,y:200};var r=el.getBoundingClientRect(),st=$('#rshr').getBoundingClientRect(),k=st.width/1280||1;return {x:(r.left-st.left)/k+r.width/k-250,y:(r.top-st.top)/k+r.height/k/2}}
function fxRun(prev,s){if(!s||!s.ev)return;var evs=s.ev.filter(function(e){return e.i>FX.seen});if(!evs.length)return;FX.seen=evs[evs.length-1].i;if(evs.length>6)evs=evs.slice(-6);
 var t=0;evs.forEach(function(e){var d=fxDur(e);(function(e,t){setTimeout(function(){fxOne(e,s,prev)},t)})(e,t);t+=d})}
function fxDur(e){if(e.t==='roll')return e.stay?900:900+Math.min(12,((e.to-e.from+40)%40))*170;if(e.t==='jump')return 700+(e.back?3*170:0);if(e.t==='card')return 1900;if(e.t==='jail')return 600;if(e.t==='start'||e.t==='turn')return 0;return 350}
function fxOne(e,s,prev){var p=s.P[e.p]||{};
 if(e.t==='roll'){if(e.d&&e.d[0])diceRoll(e.d);SND.dice();
  if(!e.stay)setTimeout(function(){walk(s,e.p,e.from,e.to,false,0,function(){moveDone(e.p)})},800)
  if(e.d&&e.d[0]===e.d[1])setTimeout(function(){pop('<b>Çift!</b>',{x:350,y:446},'sh-tag dbl',1300);burst({x:348,y:374},18,{kinds:['star','spark'],cols:['y','r'],v0:150,v1:230,g:260})},700)}
 else if(e.t==='jump'){if(e.back)walk(s,e.p,e.from,e.to,true,300,function(){moveDone(e.p)});else{var tk=p&&TOK[p.id];if(tk){var q=tokPos(s,e.p,e.to);tk.style.transition='transform .55s cubic-bezier(.3,.7,.3,1)';tkMove(tk,q);hop(tk,'j');SND.hop();setTimeout(function(){tk.style.transition='';landFx(e.to,e.p,s);moveDone(e.p)},600)}else moveDone(e.p)}}
 else if(e.t==='buy'){var c=sqCenter(e.sq);pop('<b style="background:'+(PC[p.c]||'#888')+'">Satıldı</b>',c,'sh-stamp',1500);SND.buy();setTimeout(function(){burst(c,16,{kinds:['spark','star','spark'],cols:['y'],col:PC[p.c]||'#ffd34a',v0:120,v1:200,g:240});var ob=document.querySelector('.sh-own[data-sq="'+e.sq+'"]');if(ob){ob.classList.remove('fl');void ob.offsetWidth;ob.classList.add('fl')}},220);coins(moneyAt(e.p),c,coinN(B[e.sq].p),0)}
 else if(e.t==='rent'){var to=s.P[e.to]||{};coins(moneyAt(e.p),moneyAt(e.to),coinN(e.n),0);pop('<b>−'+money(e.n)+'</b>',rowAt(e.p),'sh-minus',1700);setTimeout(function(){pop('<b>+'+money(e.n)+'</b>',rowAt(e.to),'sh-plus',1700)},300);if(e.w==='rent')pop('<b>'+esc(p.n)+' → '+esc(to.n)+'</b><small>'+money(e.n)+'</small>',{x:350,y:470},'sh-note',1900);SND.pay()}
 else if(e.t==='pay'){pop('<b>−'+money(e.n)+'</b>',rowAt(e.p),'sh-minus',1700);SND.pay();coins(moneyAt(e.p),BANK,coinN(e.n),0)}
 else if(e.t==='get'){pop('<b>+'+money(e.n)+'</b>',rowAt(e.p),'sh-plus',1700);if(e.w==='go'){pop('<b>+'+money(e.n)+'</b>',sqCenter(0),'sh-plus',1500);burst(sqCenter(0),12,{kinds:['star','spark'],cols:['y'],v0:100,v1:160,g:200})}coins(e.w==='go'?sqCenter(0):BANK,moneyAt(e.p),coinN(e.n),e.w==='go'?120:0);SND.coin()}
 else if(e.t==='card'){var c2=CARDS[e.k][e.c];cardFly(e.k,c2.x);SND.card()}
 else if(e.t==='jail'){bars(0);setTimeout(function(){shake();pop('<b>Hapis!</b>',{x:BX+CC/2+8,y:BY+BS-CC-26},'sh-jailp',1500)},260);SND.jail()}
 else if(e.t==='free'){bars(1);pop('<b>'+(e.card?'Çıkış kartı':'Hapisten çıktı')+'</b>',{x:BX+CC/2+8,y:BY+BS-CC-26},'sh-tag',1400);burst(sqCenter(10),12,{kinds:['star','spark'],cols:['y','g'],v0:100,v1:160,g:200})}
 else if(e.t==='build'){dropHouse(e.sq);setTimeout(function(){pop('<b>'+(e.h===5?'Otel':'Ev')+'</b>',sqCenter(e.sq),'sh-tag',1200)},300);SND.build()}
 else if(e.t==='sell'){var c3=sqCenter(e.sq);ptAdd({k:'house',x:c3.x,y:c3.y,vx:0,vy:-90,g:-40,drag:.5,r:0,vr:(Math.random()-.5)*3,s:18,life:900});pop('<b>Ev satıldı</b>',c3,'sh-tag',1200)}
 else if(e.t==='mort'){pop('<b>İpotek</b>',sqCenter(e.sq),'sh-tag',1200)}
 else if(e.t==='unmort'){pop('<b>İpotek kalktı</b>',sqCenter(e.sq),'sh-tag',1200)}
 else if(e.t==='deal'){pop('<b>Anlaşma!</b><small>'+esc(B[e.sq].n)+' · '+money(e.n)+'</small>',{x:350,y:430},'sh-note ok',2000);SND.buy();burst({x:350,y:430},20,{kinds:['star','conf','spark'],cols:['y','g','b'],v0:160,v1:240,g:300})}
 else if(e.t==='nodeal'){pop('<b>Teklif reddedildi</b>',{x:350,y:430},'sh-note',1600)}
 else if(e.t==='bankrupt'){pop('<b>'+esc(p.n)+'</b><small>İflas etti</small>',{x:350,y:430},'sh-note bad',2200);SND.bad();shake()}
 else if(e.t==='skip'){pop('<b>Almadı</b>',sqCenter(p.pos||0),'sh-tag',1100)}
 else if(e.t==='win'){var L=fxl();if(L)L.innerHTML='';SND.win();rain(110)}}
function rain(n){var C=PC.concat(['#ffffff']);for(var i=0;i<n;i++){ptAdd({k:i%4===0?'star':'conf',c:'rygb'.charAt(i%4),col:C[i%C.length],x:Math.random()*1280,y:-30-Math.random()*220,vx:(Math.random()-.5)*60,vy:90+Math.random()*140,g:40,drag:.2,r:Math.random()*6,vr:(Math.random()-.5)*8,s:12+Math.random()*12,life:3600+Math.random()*1600,delay:Math.random()*1600})}}

var CSS='#rshr{position:absolute;left:0;top:0;right:0;bottom:0;z-index:97;color:#fff;font-family:inherit;overflow:hidden;background:#0c2a4a}'+
'#sh-bg{position:absolute;left:0;top:0;right:0;bottom:0;background:radial-gradient(ellipse 70% 80% at 30% 50%,#2d7fd1 0%,#1a4f96 45%,#0f2d5c 80%,#0a1c3c 100%)}'+
'#sh-bg:after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background-image:radial-gradient(circle,rgba(255,255,255,.08) 1.5px,transparent 2px);background-size:26px 26px}'+
'#sh-board{position:absolute;left:0;top:0;width:1280px;height:720px}#sh-ownl,#sh-tok,#sh-ui,#sh-fx{position:absolute;left:0;top:0;right:0;bottom:0}#sh-ownl{pointer-events:none}#sh-tok{z-index:2;pointer-events:none}#sh-ui{z-index:3}#sh-fx{z-index:4;pointer-events:none}'+
'.sh-sq{position:absolute;box-sizing:border-box;background:#fdf8ec;color:#1d2a44;border:1px solid #c9bfa8;overflow:hidden;display:flex;flex-direction:column;align-items:center;text-align:center}'+
'.sh-band{position:absolute;display:block}.sh-b .sh-band{left:0;right:0;top:0;height:14px}.sh-t .sh-band{left:0;right:0;bottom:0;height:14px}.sh-l .sh-band{top:0;bottom:0;right:0;width:13px}.sh-r .sh-band{top:0;bottom:0;left:0;width:13px}'+
'.sh-nm{font-size:10px;line-height:11px;font-weight:800;word-break:break-word;hyphens:auto;padding:0 2px}.sh-nm.sm{font-size:8px;line-height:9px;letter-spacing:-.3px}.sh-pr{font-size:9.5px;font-weight:700;color:#4b5a76}'+
'.sh-b{justify-content:space-between;padding:17px 0 5px}.sh-t{justify-content:space-between;padding:5px 0 17px}.sh-l{padding:4px 15px 4px 3px;justify-content:center;gap:2px}.sh-r{padding:4px 3px 4px 15px;justify-content:center;gap:2px}'+
'.sh-t-air,.sh-t-util,.sh-t-chance,.sh-t-chest,.sh-t-tax{padding:4px 2px!important;justify-content:center;gap:1px}.sh-ic{display:block;width:22px;height:22px;color:#1d2a44}.sh-ic svg{width:100%;height:100%}.sh-ic.q{color:#e0560f}.sh-ic.g{color:#0d8f86}.sh-q{font-size:22px;line-height:22px;font-weight:900}.sh-l .sh-ic,.sh-r .sh-ic{width:18px;height:18px}'+
'.sh-c{background:#fdf1d6;justify-content:center;gap:4px;padding:6px}.sh-cn{font-size:12.5px;line-height:13px;font-weight:900;text-transform:uppercase}.sh-goar{font-style:normal;font-size:26px;line-height:22px;color:#e5322d;font-weight:900}.sh-ic.big{width:auto;height:auto;font-size:28px;font-style:normal}'+
'.sh-t-go{background:linear-gradient(135deg,#fff3c4,#ffd86b)}.sh-t-gojail{background:linear-gradient(135deg,#ffe0dc,#ffb3a8)}.sh-t-park{background:linear-gradient(135deg,#dff7e8,#b6ecc9)}'+
'.sh-t-jail{background:#fdf1d6;padding:0;justify-content:flex-start;align-items:stretch}.sh-cell{display:flex;align-items:center;justify-content:center;position:absolute;right:0;top:0;width:60px;height:60px;background:repeating-linear-gradient(90deg,#f39c3d 0 7px,#1d2a44 7px 10px);border-left:2px solid #1d2a44;border-bottom:2px solid #1d2a44;box-sizing:border-box}.sh-cell b{font-size:10px;font-weight:900;background:#fdf1d6;padding:1px 4px;border-radius:4px;text-transform:uppercase}.sh-vis{position:absolute;left:4px;bottom:3px;font-size:9px;font-weight:900;text-transform:uppercase;color:#4b5a76;transform:rotate(45deg);transform-origin:0 100%}'+
'.sh-mid{position:absolute;left:'+(BX+CC)+'px;top:'+(BY+CC)+'px;width:'+(BS-2*CC)+'px;height:'+(BS-2*CC)+'px;background:radial-gradient(ellipse at 50% 35%,#e9f5ff 0%,#c8e3fa 60%,#a9d0f2 100%);box-shadow:inset 0 0 0 2px #c9bfa8}'+
'.sh-logo{position:absolute;left:0;right:0;top:34px;display:flex;flex-direction:column;align-items:center;gap:4px;transform:rotate(-8deg)}.sh-logo b{font-size:42px;font-weight:900;color:#e5322d;letter-spacing:1px;text-shadow:0 3px 0 #fff,0 5px 0 rgba(0,0,0,.15);text-transform:uppercase}'+
'.sh-globe{display:block;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8ee0ff,#2d8ae0 55%,#154a99);box-shadow:inset -8px -6px 0 rgba(0,0,0,.18),0 0 0 3px #fff,0 6px 14px rgba(0,0,0,.25);position:relative;overflow:hidden}.sh-globe:after{content:"";position:absolute;left:12px;top:14px;width:26px;height:18px;border-radius:40% 60% 50% 50%;background:#4cc36b;box-shadow:16px 20px 0 -3px #4cc36b,-4px 26px 0 -6px #4cc36b}'+
'.sh-own{position:absolute;display:block;border-radius:2px;box-shadow:0 0 0 1px rgba(255,255,255,.8)}'+
'.sh-hs{position:absolute;display:flex;align-items:center;justify-content:center;gap:2px}.sh-house{display:block;width:9px;height:9px;background:#2ecc71;border:1px solid #0d5e2e;border-radius:1px}.sh-hotel{display:block;width:22px;height:10px;background:#e5322d;border:1px solid #7a0f0c;border-radius:2px}.sh-l .sh-hotel,.sh-r .sh-hotel{width:10px;height:22px}'+
'.sh-mg{position:absolute;display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(45deg,rgba(40,40,60,.55) 0 5px,rgba(40,40,60,.35) 5px 10px)}.sh-mg b{font-size:9px;font-weight:900;color:#fff;background:#1d2a44;padding:1px 4px;border-radius:4px;text-transform:uppercase}'+
'.sh-tk{position:absolute;left:0;top:0;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#160f08;box-shadow:0 0 0 2.5px #fff,0 4px 8px rgba(0,0,0,.45);transition:transform .16s ease-out;background-image:radial-gradient(circle at 34% 28%,rgba(255,255,255,.6),rgba(255,255,255,0) 50%)}.sh-tk.on{box-shadow:0 0 0 3px #ffe25a,0 0 16px #ffe25a,0 4px 8px rgba(0,0,0,.45);z-index:2}'+
'.sh-top{position:absolute;left:28px;right:28px;top:14px;display:flex;align-items:center;gap:20px}.sh-tl{display:flex;align-items:center;gap:16px}.sh-tl>b{font-size:26px;font-weight:900;color:#ffe25a;text-shadow:0 3px 0 rgba(0,0,0,.25);text-transform:uppercase;letter-spacing:.5px}.sh-time{padding:4px 12px;border-radius:12px;background:rgba(255,255,255,.14);font-size:15px;color:#dbe9ff}.sh-time b{color:#fff;font-size:17px}'+
'#sh-net{display:flex;align-items:center;gap:7px;font-size:14px;color:#cfe0ff;margin-left:auto}#sh-net i{width:9px;height:9px;border-radius:5px;background:#ff5a6a}#sh-net.ok i{background:#4be08f;box-shadow:0 0 8px #4be08f}#sh-net.ok .sh-n2,#sh-net.bad .sh-n1{display:none}.sh-tvs{margin-left:8px;padding:2px 9px;border-radius:9px;background:rgba(255,255,255,.14);color:#fff;font-size:13px;font-weight:800}'+
'.sh-side{position:absolute;left:700px;top:62px;width:552px;bottom:16px;display:flex;flex-direction:column;gap:10px}.sh-pls{display:flex;flex-direction:column;gap:7px}'+
'.sh-pl{position:relative;display:flex;align-items:center;gap:12px;height:58px;padding:0 14px 0 8px;border-radius:18px;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18);transition:transform .25s}.sh-pl.on{background:linear-gradient(90deg,rgba(255,226,90,.5),rgba(255,226,90,.15));box-shadow:inset 0 0 0 3px #ffe25a;transform:translateX(-10px)}.sh-pl.out{opacity:.4}.sh-pl.off{opacity:.55}'+
'.sh-av{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;font-weight:900;font-size:19px;color:#160f08;flex:none;background-image:radial-gradient(circle at 34% 28%,rgba(255,255,255,.6),rgba(255,255,255,0) 45%);box-shadow:0 0 0 2.5px #fff,0 4px 0 rgba(0,0,0,.2)}.sh-av.big{width:76px;height:76px;font-size:34px}'+
'.sh-pi{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.sh-pi b{font-size:18px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sh-gbs{display:flex;gap:3px;flex-wrap:nowrap;overflow:hidden}.sh-gbs em{font-style:normal;font-size:12px;color:#cfe0ff}.sh-gb{font-style:normal;min-width:16px;height:16px;padding:0 4px;border-radius:5px;font-size:11px;font-weight:900;color:#fff;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;text-shadow:0 1px 1px rgba(0,0,0,.4);opacity:.75}.sh-gb.full{opacity:1;box-shadow:0 0 0 1.5px #fff}.sh-gb.x{background:rgba(255,255,255,.22);opacity:1}'+
'.sh-m{font-size:22px;font-weight:900;color:#aef5c4;text-shadow:0 2px 0 rgba(0,0,0,.2)}.sh-jl,.sh-jcard{font-style:normal;padding:2px 7px;border-radius:7px;font-size:11px;font-weight:900;margin-right:2px}.sh-jl{background:#f39c3d;color:#1d2a44}.sh-jcard{background:#fff;color:#1d2a44}'+
'.sh-st{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:#fff;color:#1d2a44;box-shadow:0 6px 0 rgba(0,0,0,.18)}.sh-st>div{flex:1;min-width:0}.sh-st b{font-size:19px;font-weight:900}.sh-st p{margin:3px 0 0;font-size:16px;color:#4b5a76;font-weight:700}.sh-st small{display:block;margin-top:3px;font-size:13px;color:#6b7a96}.sh-st .sh-av{box-shadow:0 0 0 2.5px #1d2a44}.sh-st.debt{box-shadow:inset 0 0 0 3px #e5322d,0 6px 0 rgba(0,0,0,.18)}.sh-st.offer{box-shadow:inset 0 0 0 3px #ffb21a,0 6px 0 rgba(0,0,0,.18)}'+
'.sh-red{color:#e5322d}.sh-gold{color:#c98a00}.sh-chip{display:inline-block;padding:1px 9px;border-radius:7px;color:#fff;font-weight:900;font-size:14px;text-shadow:0 1px 1px rgba(0,0,0,.4)}'+
'.sh-wait{align-self:flex-start;padding:5px 12px;border-radius:12px;background:#ff4d6d;font-size:15px;font-weight:800}'+
'.sh-deed{flex:none;width:118px;border-radius:8px;background:#fff;box-shadow:0 0 0 1.5px #1d2a44;overflow:hidden;color:#1d2a44}.sh-db{display:flex;align-items:center;justify-content:center;height:30px;padding:0 4px;text-align:center}.sh-db b{font-size:13px!important;color:#fff;text-shadow:0 1px 1px rgba(0,0,0,.5);line-height:13px}.sh-db.dk{background:#1d2a44}.sh-dbody{padding:4px 7px}.sh-dbody p{display:flex;justify-content:space-between;margin:0!important;font-size:10.5px!important;line-height:14px}.sh-dbody p b{font-size:10.5px!important}.sh-dh{border-top:1px dashed #c9bfa8;margin-top:2px!important}.sh-dp{text-align:center;font-size:14px;font-weight:900;padding:2px 0 5px}'+
'.sh-center{position:absolute;left:'+(BX+CC)+'px;top:'+(BY+CC)+'px;width:'+(BS-2*CC)+'px;height:'+(BS-2*CC)+'px;pointer-events:none}'+
'.sh-dice{position:absolute;left:50%;top:205px;transform:translateX(-50%);display:flex;gap:16px}.sh-die{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);width:58px;height:58px;padding:8px;box-sizing:border-box;border-radius:13px;background:#fff;box-shadow:0 0 0 2px #1d2a44,0 6px 0 rgba(0,0,0,.25)}.sh-die i{display:block;margin:2px;border-radius:50%}.sh-die i.on{background:#1d2a44}.sh-dice.rol .sh-die{animation:shroll .8s cubic-bezier(.2,.8,.3,1)}.sh-dice.rol .sh-die+.sh-die{animation-delay:.05s}@keyframes shroll{0%{transform:translateY(-70px) rotate(-260deg) scale(.6)}60%{transform:translateY(6px) rotate(20deg)}100%{transform:none}}'+
'.sh-panel{position:absolute;left:700px;top:62px;width:552px;bottom:16px;padding:20px 22px;box-sizing:border-box;border-radius:24px;background:rgba(255,255,255,.13);box-shadow:inset 0 0 0 2px rgba(255,255,255,.2)}.sh-panel.c{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}.sh-big{font-size:26px;font-weight:800;text-align:center}'+
'.sh-join{display:flex;gap:18px;align-items:center}.sh-join h2{margin:0 0 6px;font-size:24px;font-weight:900}.sh-join p{margin:4px 0 0;color:#dbe9ff;font-size:15px}.sh-qr{flex:none;width:170px;height:170px;background:#fff;border-radius:18px;padding:10px;box-sizing:border-box;box-shadow:0 0 0 5px #ffe25a}.sh-qr svg{width:100%;height:100%}.sh-url{font-weight:800;color:#fff!important}'+
'.sh-code{font-size:46px;font-weight:900;letter-spacing:10px;line-height:1.1;color:#ffe25a;text-shadow:0 3px 0 rgba(0,0,0,.25)}.sh-code.sm{font-size:40px}'+
'.sh-panel h3{margin:16px 0 8px;font-size:18px;color:#dbe9ff;font-weight:700}.sh-panel h3 b{color:#fff}.sh-lp{display:grid;grid-template-columns:1fr 1fr;gap:7px}.sh-lpl{display:flex;align-items:center;gap:10px;height:42px;padding:0 10px;border-radius:14px;background:rgba(255,255,255,.14)}.sh-lpl .sh-av{width:30px;height:30px;font-size:14px}.sh-lpl b{font-size:16px;font-weight:800}.sh-lpl.sh-empty{background:rgba(255,255,255,.05)}.sh-lpl.sh-empty b{color:#9fb6d8;font-weight:600}.sh-lpl.sh-empty .sh-av{background:rgba(255,255,255,.08)!important;box-shadow:inset 0 0 0 2px rgba(255,255,255,.18)}.sh-lpl.off{opacity:.45}'+
'.sh-tgt{display:flex;align-items:center;gap:7px;margin-top:14px}.sh-tgt span:first-child{font-size:16px;color:#dbe9ff;font-weight:700;margin-right:4px}.sh-tgt b{padding:4px 10px;border-radius:10px;font-size:15px;color:#cfe0ff;background:rgba(255,255,255,.1)}.sh-tgt b.sel{background:#ffe25a;color:#1d2a44}.sh-rl{margin:12px 0 0;font-size:15px;line-height:1.4;color:#dbe9ff}'+
'.sh-hint{position:absolute;left:22px;bottom:18px;display:flex;align-items:center;gap:8px;color:#e6efff;font-size:16px}.sh-panel.c .sh-hint{position:static}.sh-hint span:not(.sh-k){margin-right:10px}.sh-k{display:inline-block;padding:3px 9px;border-radius:7px;background:#fff;color:#1d2a44;font-weight:900;font-size:13px}'+
'.sh-tvbtn{position:absolute;right:20px;bottom:14px;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 7px;border-radius:12px;color:#e6efff;font-size:15px;background:rgba(255,255,255,.1)}.sh-tvbtn.sel{color:#1d2a44;background:#fff;box-shadow:0 0 0 3px #ffe25a}.sh-tvbtn.sel .sh-k{background:#1d2a44;color:#fff}'+
'.sh-over{position:absolute;left:0;top:0;right:0;bottom:0;z-index:5;background:rgba(8,24,52,.88);display:flex;flex-direction:column;align-items:center;padding-top:80px;box-sizing:border-box;animation:shfade .5s}@keyframes shfade{from{opacity:0}to{opacity:1}}'+
'.sh-win{display:flex;align-items:center;gap:20px}.sh-win div{display:flex;flex-direction:column}.sh-w1{font-size:18px;color:#ffe25a;font-weight:900;text-transform:uppercase;letter-spacing:2px}.sh-win b{font-size:46px;font-weight:900}'+
'.sh-board{margin-top:26px;display:flex;flex-direction:column;gap:8px;width:720px}.sh-row{display:flex;align-items:center;gap:14px;height:54px;padding:0 18px;border-radius:18px;background:rgba(255,255,255,.12)}.sh-row.first{background:linear-gradient(90deg,rgba(255,226,90,.45),rgba(255,226,90,.1));box-shadow:inset 0 0 0 3px #ffe25a}.sh-row .sh-av{width:36px;height:36px;font-size:17px}.sh-row b{flex:1;font-size:20px;font-weight:800}.sh-row small{font-size:14px;color:#cfe0ff}.sh-row em{font-style:normal;min-width:110px;text-align:right;font-size:24px;font-weight:900;color:#aef5c4}.sh-pos{font-size:20px;font-weight:900;color:#cfe0ff;width:20px}.sh-hint.c{position:static;margin-top:24px}'+
'.sh-conf{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;z-index:6}.sh-conf>div{background:linear-gradient(180deg,#1f5aa8,#123a76);box-shadow:inset 0 0 0 2px #4d8ee0,0 20px 50px rgba(0,0,0,.6);border-radius:22px;padding:30px 40px;text-align:center}.sh-conf h3{margin:0 0 16px;font-size:28px}.sh-conf p{display:flex;gap:10px;align-items:center;justify-content:center;color:#dbe9ff;font-size:18px;margin:0}'+
'.sh-menu{display:flex;gap:12px;justify-content:center;margin:0 0 20px}.sh-mi{padding:12px 20px;border-radius:14px;background:rgba(255,255,255,.1);font-size:20px;font-weight:700}.sh-mi.sel{background:#fff;color:#1d2a44;box-shadow:0 0 0 3px #ffe25a}'+
'.sh-entry{min-width:520px}.sh-esub{margin:-8px 0 18px!important;font-size:17px}.sh-cbs{display:flex;justify-content:center;gap:16px;margin:0 0 20px}.sh-cb{display:flex;flex-direction:column;align-items:center;width:78px;padding:6px 0;border-radius:16px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 2px rgba(255,255,255,.3)}.sh-cb b{font-size:50px;font-weight:800;line-height:1.1}.sh-cb i{font-style:normal;font-size:14px;color:transparent}.sh-cb.sel{background:rgba(255,226,90,.18);box-shadow:inset 0 0 0 3px #ffe25a}.sh-cb.sel i{color:#ffe25a}.sh-eerr{color:#ff8a7a!important;margin:0 0 14px!important;font-size:17px}'+
'.sh-pop{position:absolute;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);animation:shpop 1.6s ease-out forwards;white-space:nowrap}@keyframes shpop{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}14%{opacity:1;transform:translate(-50%,-50%) scale(1.12)}24%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-70%) scale(1)}}'+
'.sh-minus b,.sh-plus b{font-size:26px;font-weight:900;text-shadow:0 2px 0 rgba(0,0,0,.35)}.sh-minus b{color:#ff8a8a}.sh-plus b{color:#aef5c4}'+
'.sh-stamp b{padding:4px 10px;border-radius:9px;font-size:16px;font-weight:900;color:#fff;box-shadow:0 0 0 2px #fff,0 5px 0 rgba(0,0,0,.25);transform:rotate(-12deg);text-transform:uppercase}'+
'.sh-tag b{padding:4px 12px;border-radius:11px;background:#fff;color:#1d2a44;font-size:17px;font-weight:900;box-shadow:0 4px 0 rgba(0,0,0,.25)}'+
'.sh-note b{padding:6px 16px;border-radius:14px;background:#1d2a44;color:#fff;font-size:20px;font-weight:900;box-shadow:0 0 0 3px #fff,0 6px 0 rgba(0,0,0,.25)}.sh-note small{margin-top:6px;padding:2px 10px;border-radius:9px;background:#fff;color:#1d2a44;font-size:16px;font-weight:900}.sh-note.ok b{background:#1fa35b}.sh-note.bad b{background:#e5322d}'+
'.sh-jailp b{padding:6px 14px;border-radius:12px;background:#f39c3d;color:#1d2a44;font-size:22px;font-weight:900;box-shadow:0 0 0 3px #fff}'+
'.sh-cardpop{animation:shcard 2.6s ease-out forwards}@keyframes shcard{0%{opacity:0;transform:translate(-50%,-50%) rotateY(90deg) scale(.6)}15%{opacity:1;transform:translate(-50%,-50%) rotateY(0) scale(1.05)}22%{transform:translate(-50%,-50%) scale(1)}85%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(.9)}}'+
'.sh-ck{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;width:300px;height:180px;padding:16px;box-sizing:border-box;border-radius:18px;font-style:normal;box-shadow:0 0 0 4px #fff,0 14px 30px rgba(0,0,0,.4);white-space:normal;text-align:center}.sh-ck.c{background:linear-gradient(160deg,#ffb347,#f0641a)}.sh-ck.s{background:linear-gradient(160deg,#5fe0c8,#0d8f86)}.sh-ck span{font-size:16px;font-weight:900;text-transform:uppercase;letter-spacing:2px;color:rgba(255,255,255,.9)}.sh-ck b{font-size:21px;line-height:1.3;font-weight:900;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.2)}';

CSS+='#sh-bg{background:#143767 url(__IMG__table.webp) center/cover no-repeat}#sh-bg:after{display:none}'+
'#sh-lit{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;background:radial-gradient(ellipse 62% 75% at 27% 52%,rgba(255,236,200,.07) 0%,rgba(255,236,200,0) 45%,rgba(4,14,34,.2) 100%)}'+
'#sh-pc{position:absolute;left:0;top:0;width:1280px;height:720px;z-index:6;pointer-events:none}'+
'#rshr.shake #sh-board,#rshr.shake #sh-ownl,#rshr.shake #sh-tok{animation:shshake .52s cubic-bezier(.36,.07,.19,.97)}@keyframes shshake{10%,90%{transform:translate(-2px,1px)}20%,80%{transform:translate(4px,-2px)}30%,50%,70%{transform:translate(-6px,2px)}40%,60%{transform:translate(6px,-1px)}}'+
'.sh-sq{background-image:url(__IMG__paper.webp);box-shadow:inset 0 0 7px rgba(120,90,40,.16)}'+
'.sh-c{background:url(__IMG__paper.webp),#fdf1d6}.sh-t-go{background:url(__IMG__paper.webp),linear-gradient(135deg,#fff3c4,#ffd86b)}.sh-t-gojail{background:url(__IMG__paper.webp),linear-gradient(135deg,#ffe0dc,#ffb3a8)}.sh-t-park{background:url(__IMG__paper.webp),linear-gradient(135deg,#dff7e8,#b6ecc9)}.sh-t-jail{background:url(__IMG__paper.webp),#fdf1d6}'+
'.sh-band{background-image:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,.05) 55%,rgba(0,0,0,.14))!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}'+
'.sh-sq.hl{animation:shhl 1.35s ease-out}@keyframes shhl{0%,60%{box-shadow:inset 0 0 0 3px #ffd23a,inset 0 0 14px rgba(255,210,58,.75)}100%{box-shadow:inset 0 0 7px rgba(120,90,40,.16)}}'+
'.sh-mid{background:url(__IMG__center.webp) center/100% 100% no-repeat;box-shadow:inset 0 0 0 2px #c9bfa8,inset 0 0 30px rgba(60,80,110,.25)}'+
'.sh-logo{top:18px}.sh-globe{width:84px;height:84px;border-radius:0;background:url(__IMG__globe.webp) center/100% 100% no-repeat;box-shadow:none;overflow:visible}.sh-globe:after{display:none}'+
'.sh-globe:before{content:"";position:absolute;left:14px;right:14px;bottom:-9px;height:12px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(20,40,70,.35),rgba(20,40,70,0) 70%)}'+
'.sh-logo b{color:#ffd54a;background:linear-gradient(180deg,#fff6c2 0%,#ffd54a 42%,#f29a12 58%,#ffcf45 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:1.5px #8d1d0c;text-shadow:none;filter:drop-shadow(0 3px 0 #8d1d0c) drop-shadow(0 7px 7px rgba(20,30,60,.35));font-size:44px;letter-spacing:1.5px}'+
'.sh-deck{position:absolute;top:322px;width:150px;height:90px}.sh-deck.c{left:46px;transform:rotate(-9deg)}.sh-deck.s{left:272px;transform:rotate(9deg)}'+
'.sh-deck i{position:absolute;left:0;top:0;width:150px;height:90px;border-radius:9px;background:center/103.5% 103% no-repeat;box-shadow:0 1px 2px rgba(0,0,0,.3)}.sh-deck i:first-child{transform:translate(4px,6px);box-shadow:0 8px 14px rgba(20,30,60,.35)}.sh-deck i:nth-child(2){transform:translate(2px,3px)}'+
'.sh-deck.c i{background-image:url(__IMG__card_c.webp)}.sh-deck.s i{background-image:url(__IMG__card_s.webp)}.sh-deck span{position:absolute;left:14px;top:32px;font-size:18px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:1.5px;text-shadow:0 2px 0 rgba(0,0,0,.25)}'+
'.sh-own{box-shadow:0 0 0 1px rgba(255,255,255,.85),0 2px 3px rgba(0,0,0,.25);background-image:linear-gradient(rgba(255,255,255,.35),rgba(255,255,255,0))}.sh-own.fl{animation:shfl 1.1s ease-out}@keyframes shfl{0%{box-shadow:0 0 0 1px #fff,0 0 18px 6px #fff}100%{box-shadow:0 0 0 1px rgba(255,255,255,.85),0 2px 3px rgba(0,0,0,.25)}}'+
'.sh-hs{gap:1px}.sh-house{width:13px;height:13px;border:0;border-radius:0;background:url(__IMG__house.webp) center/100% 100% no-repeat;filter:none}.sh-hotel{width:24px;height:17px;border:0;border-radius:0;background:url(__IMG__hotel.webp) center/100% 100% no-repeat}.sh-hs.v .sh-house{width:12px;height:12px}.sh-hs.v .sh-hotel{width:20px;height:14px}'+
'.sh-house.drop,.sh-hotel.drop{animation:shdrop .5s cubic-bezier(.35,0,.5,1)}@keyframes shdrop{0%{transform:translateY(-46px) scale(1.5);opacity:0}55%{transform:translateY(0) scale(1.2,.8);opacity:1}75%{transform:translateY(-5px) scale(.95,1.08)}100%{transform:none}}'+
'.sh-mg{background:repeating-linear-gradient(45deg,rgba(40,40,60,.5) 0 5px,rgba(40,40,60,.3) 5px 10px)}'+
'.sh-tk{width:0;height:0;margin:0;border-radius:0;background:none!important;box-shadow:none!important;transition:transform .16s ease-out}.sh-tk.on{box-shadow:none!important}'+
'.sh-tks{position:absolute;left:-15px;top:-6px;width:30px;height:12px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.5),rgba(0,0,0,0) 70%)}'+
'.sh-tk.on .sh-tks{left:-19px;top:-9px;width:38px;height:18px;background:radial-gradient(ellipse at center,rgba(255,226,90,.95) 0,rgba(255,226,90,.55) 45%,rgba(255,226,90,0) 72%);animation:shglow 1.2s ease-in-out infinite alternate}@keyframes shglow{from{opacity:.6}to{opacity:1}}'+
'.sh-tkp{position:absolute;left:-14px;top:-30px;width:28px;height:38px;background:center/100% 100% no-repeat;transform-origin:50% 100%}.sh-tkp b{position:absolute;left:0;top:2px;width:28px;height:14px;line-height:14px;text-align:center;font-size:9.5px;font-weight:900;color:#fff;text-shadow:0 1px 1.5px rgba(0,0,0,.7)}'+
'.sh-tk.h1 .sh-tkp{animation:shhop1 .17s ease-out}.sh-tk.h2 .sh-tkp{animation:shhop2 .17s ease-out}.sh-tk.h1 .sh-tks,.sh-tk.h2 .sh-tks{animation:shsh .17s ease-out}'+
'@keyframes shhop1{0%{transform:none}45%{transform:translateY(-15px) scale(.95,1.05)}82%{transform:translateY(0) scale(1.1,.88)}100%{transform:none}}@keyframes shhop2{0%{transform:none}45%{transform:translateY(-15px) scale(.95,1.05)}82%{transform:translateY(0) scale(1.1,.88)}100%{transform:none}}@keyframes shsh{45%{transform:scale(.6);opacity:.5}100%{transform:none}}'+
'.sh-tk.j1 .sh-tkp{animation:shjmp1 .55s cubic-bezier(.3,.7,.3,1)}.sh-tk.j2 .sh-tkp{animation:shjmp2 .55s cubic-bezier(.3,.7,.3,1)}@keyframes shjmp1{0%{transform:none}45%{transform:translateY(-52px) scale(1.12)}85%{transform:translateY(0) scale(1.1,.86)}100%{transform:none}}@keyframes shjmp2{0%{transform:none}45%{transform:translateY(-52px) scale(1.12)}85%{transform:translateY(0) scale(1.1,.86)}100%{transform:none}}'+
'.sh-dice{top:190px;gap:26px}.sh-die{position:relative;display:block;width:54px;height:61px;padding:0;background:none;border-radius:0;box-shadow:none}.sh-die img{position:relative;display:block;width:54px;height:61px}'+
'.sh-die .sh-dsh{position:absolute;left:3px;right:3px;bottom:-5px;height:16px;margin:0;border-radius:50%;background:radial-gradient(ellipse at center,rgba(10,20,40,.45),rgba(10,20,40,0) 70%)}'+
'.sh-dice.rol .sh-die{animation:none}.sh-dice.rol .sh-die img{animation:shroll2 .82s cubic-bezier(.25,.75,.35,1) both}.sh-dice.rol .sh-dsh{animation:shdsh .82s ease-out both}'+
'@keyframes shroll2{0%{transform:translate(-190px,-170px) rotate(-470deg) scale(.6)}50%{transform:translate(0,6px) rotate(14deg) scale(1.05,.95)}66%{transform:translate(6px,-16px) rotate(-6deg) scale(1)}82%{transform:translate(2px,2px) rotate(2deg) scale(1.03,.97)}100%{transform:none}}@keyframes shdsh{0%{transform:translate(-160px,0) scale(.3);opacity:0}50%{transform:none;opacity:1}66%{transform:scale(.8);opacity:.7}100%{transform:none;opacity:1}}'+
'.sh-fly{position:absolute;width:0;height:0;perspective:1000px}.sh-fl3{position:absolute;left:-160px;top:-96px;width:320px;height:192px;transform-style:preserve-3d;-webkit-transform-style:preserve-3d}'+
'.sh-ck{background:center/103.5% 103% no-repeat!important;box-shadow:0 18px 34px rgba(0,0,0,.45);border-radius:19px;width:320px;height:192px;padding:20px 92px 20px 30px;align-items:flex-start;justify-content:center;text-align:left;gap:10px}.sh-ck.c{background-image:url(__IMG__card_c.webp)!important}.sh-ck.s{background-image:url(__IMG__card_s.webp)!important}'+
'.sh-fl3 .sh-ck{position:absolute;left:0;top:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.sh-ck.bk{transform:rotateY(180deg)}.sh-ck.bk span{font-size:30px;letter-spacing:3px;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.25)}.sh-ck b{font-size:20px;line-height:1.28}'+
'.sh-jbars,.sh-bars{position:absolute;left:'+(BX+CC-59)+'px;top:'+(BY+BS-CC+1)+'px;width:56px;height:47px;background:url(__IMG__bars.webp) center/100% 100% no-repeat}.sh-jbars{display:block;pointer-events:none}#rshr.jfx .sh-jbars{visibility:hidden}'+
'.sh-bars{animation:shbars .5s cubic-bezier(.5,0,.6,1) forwards}.sh-bars.up{animation:shbarsup 1.25s ease-in-out forwards}'+
'@keyframes shbars{0%{transform:translateY(-90px);opacity:0}60%{transform:translateY(0);opacity:1}78%{transform:translateY(-6px)}100%{transform:none}}@keyframes shbarsup{0%{transform:none}35%{transform:translateY(-40px)}70%{transform:translateY(-40px)}100%{transform:none}}'+
'.sh-cell{background:linear-gradient(160deg,#4d576b,#232937);box-shadow:inset 0 5px 10px rgba(0,0,0,.5);align-items:flex-end;padding-bottom:2px}.sh-cell b{font-size:8.5px;padding:0 4px;line-height:10px;background:#f4ead6}'+
'.sh-stamp{animation:shstamp 1.5s ease-out forwards}.sh-stamp b{font-size:17px;padding:5px 12px;border:2px dashed rgba(255,255,255,.75);box-shadow:0 0 0 3px #fff,0 6px 10px rgba(0,0,0,.35)}@keyframes shstamp{0%{transform:translate(-50%,-50%) scale(2.6);opacity:0}16%{transform:translate(-50%,-50%) scale(.92);opacity:1}26%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{transform:translate(-50%,-62%);opacity:0}}'+
'.sh-plus b:before,.sh-minus b:before{content:"";display:inline-block;width:26px;height:18px;margin-right:5px;vertical-align:-1px;background:url(__IMG__coin.webp) center/100% 100% no-repeat}.sh-minus b:before{opacity:.75}'+
'.sh-tag.dbl b{background:linear-gradient(180deg,#fff7c4,#ffd54a);color:#8d1d0c;font-size:22px;box-shadow:0 0 0 3px #fff,0 6px 0 rgba(0,0,0,.25)}'+
'.sh-pl{background:linear-gradient(180deg,rgba(255,255,255,.17),rgba(255,255,255,.07));box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1.5px rgba(255,255,255,.13),0 6px 14px rgba(4,14,34,.28)}'+
'.sh-pl.on{background:linear-gradient(90deg,rgba(255,214,74,.55),rgba(255,214,74,.14));box-shadow:inset 0 0 0 3px #ffd54a,0 0 22px rgba(255,214,74,.35),0 6px 14px rgba(4,14,34,.28)}'+
'.sh-av{box-shadow:0 0 0 2.5px #fff,inset 0 -5px 7px rgba(0,0,0,.22),inset 0 3px 4px rgba(255,255,255,.35),0 4px 6px rgba(0,0,0,.3)}'+
'.sh-st{box-shadow:0 8px 18px rgba(4,14,34,.35)}.sh-deed{box-shadow:0 0 0 1.5px #1d2a44,0 6px 12px rgba(0,0,0,.25)}'+
'.sh-wpn{position:relative;display:block;width:110px;height:110px}.sh-rays{position:absolute;left:-55px;top:-55px;width:220px;height:220px;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,74,.28) 0 10deg,rgba(255,214,74,0) 10deg 20deg);-webkit-mask-image:radial-gradient(circle,#000 30%,transparent 70%);animation:shrays 14s linear infinite}@keyframes shrays{to{transform:rotate(360deg)}}'+
'.sh-tkp.big{left:19px;top:2px;width:72px;height:97px}.sh-tvbtn{bottom:58px}';

var api={on:false,
 open:function(env){E=env;if(api.on)return;api.on=true;IMG=(E.base||'')+'sehir/';
  if(!$('#rshr-css')){var st=document.createElement('style');st.id='rshr-css';st.textContent=CSS.replace(/__IMG__/g,IMG);document.head.appendChild(st)}
  ['table','center','globe','card_c','card_s','coin','house','hotel','bars','paper','die_1','die_2','die_3','die_4','die_5','die_6','pawn_0','pawn_1','pawn_2','pawn_3','pawn_4','pawn_5'].forEach(function(k){ptImg(k)});['r','y','g','b'].forEach(function(c){ptImg('star_'+c)});
  var el=document.createElement('div');el.id='rshr';el.innerHTML='<div id="sh-bg"></div><div id="sh-board">'+boardHTML()+'</div><div id="sh-ownl"></div><div id="sh-lit"></div><div id="sh-tok"></div><div id="sh-ui"></div><div id="sh-fx"></div><canvas id="sh-pc" width="1280" height="720"></canvas>';(document.getElementById('stage')||document.body).appendChild(el);
  G={room:newRoom(),P:[],ph:'lobby',ev:[],evi:0,tk:0,seq:0,qr:'',pend:1,tvs:{},tl:60};S=null;FX.seen=0;FX.pend={};TOK={};
  var me=G,tries=0;function pick(){if(G!==me)return;if(!(E.url&&E.key)||tries>=6)return ready();
   RPC(E.url,E.key,'ragnar_game_get',{p_room:G.room,p_v:0}).then(function(r){if(G!==me)return;var x=r&&r[0]&&r[0].state,busy=x&&x.s&&x.s.ph&&x.s.ph!=='closed';if(busy){G.room=newRoom();tries++;pick()}else ready()},function(){ready()})}
  function ready(){if(G!==me)return;G.pend=0;
   try{E.needQR(function(){if(G!==me)return;try{G.qr=E.qrSvg(PURL+G.room)}catch(e){G.qr=''}render()})}catch(e){}
   if(E.url&&E.key)G.rt=NET(E.url,E.key,G.room,onMsg,function(s,d){if(s==='err')E.log('warn','Oyun: canlı bağlantı hatası',{oyun:'sehir',ayrinti:d||''});if(s==='nodb')E.log('warn','Oyun: yedek bağlantı yok',{oyun:'sehir',ayrinti:d||''});var n=$('#sh-net');if(n)n.className=G&&G.rt&&G.rt.ok?'ok':'bad';if(s==='ok')publish()});
   E.log('info','Oyun açıldı',{oyun:'sehir',oda:G.room});commit();setTimeout(function(){if(G&&G.rt&&!G.mirror)E.log('info','Oyun bağlantısı',{oyun:'sehir',yol:G.rt.mode||'yok'})},9000)}
  G.iv=setInterval(tick,1000);commit();pick()},
 close:function(){if(!api.on)return;api.on=false;clearInterval(FX.dv);PT.list=[];if(G){clearInterval(G.iv);try{if(G.rt&&G.mirror)G.rt.close();else if(G.rt){G.rt.pub({t:'st',s:{ph:'closed'}});var r=G.rt;setTimeout(function(){r.close()},400)}}catch(e){}}G=null;S=null;TOK={};var el=$('#rshr');if(el)el.remove();if(E&&E.onClose)E.onClose()},
 key:function(kc){if(!G)return;var ok=kc===13,bk=kc===10009||kc===461||kc===27||kc===8;ac();
  if(G.menu){var mn=G.mirror?2:3;if(kc===37||kc===38){G.menu.i=(G.menu.i+mn-1)%mn;render()}else if(kc===39||kc===40){G.menu.i=(G.menu.i+1)%mn;render()}else if(ok){var i=G.menu.i;G.menu=null;if(i===0)render();else if(i===mn-1)api.close();else endGame()}else if(bk){G.menu=null;render()}return}
  if(G.entry){var en=G.entry,ix=CODEA.indexOf(en.c[en.i]);en.err='';
   if(kc===38||kc===40)en.c[en.i]=CODEA.charAt((ix+(kc===38?1:CODEA.length-1))%CODEA.length);
   else if(kc===37)en.i=Math.max(0,en.i-1);else if(kc===39)en.i=Math.min(3,en.i+1);
   else if(kc>=65&&kc<=90&&CODEA.indexOf(String.fromCharCode(kc))>=0){en.c[en.i]=String.fromCharCode(kc);en.i=Math.min(3,en.i+1)}
   else if(ok){var code=en.c.join('');if(!G.mirror&&code===G.room)en.err='Bu, bu TV\'nin kendi kodu';else{G.entry=null;if(G.mirror&&G.ph==='link'&&code===G.room){G.nf=0;G.linkAt=Date.now();render();return}return startWatch(code)}}
   else if(bk)G.entry=null;
   render();return}
  if(G.mirror){if(bk){G.menu={i:0};render()}else if(ok&&G.ph==='link'&&G.nf){G.entry={c:G.room.split(''),i:0};render()}return}
  var ph=G.ph;
  if(ph==='lobby'){if(kc===40){if(!G.lf){G.lf=1;render()}return}if(kc===38){if(G.lf){G.lf=0;render()}return}
   if(kc===37||kc===39){var ti=TIMES.indexOf(G.tl);ti=Math.max(0,Math.min(TIMES.length-1,ti+(kc===39?1:-1)));if(TIMES[ti]!==G.tl){G.tl=TIMES[ti];commit()}return}
   if(ok&&G.lf){G.entry={c:['A','A','A','A'],i:0};render();return}if(ok&&G.P.length>=2)newGame();else if(bk){if(G.lf){G.lf=0;render()}else api.close()}return}
  if(ph==='end'){if(ok)toLobby();else if(bk)api.close();return}
  if(ph==='play'&&ok&&G.wait)return forceMove();
  if(bk){G.menu={i:0};render()}},
 /* test için */
 _g:function(){return G},_s:function(){return S},_msg:function(m){onMsg(m)},_ma:function(s){mApply(s)},_B:B,_rent:function(sq,d){return rentOf(sq,d)},_worth:function(i){return worth(i)}
};
window.RSEHIR=api;
})();
