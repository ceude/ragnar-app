/* Ragnar · Son Kart: TV'de oynanan renk ve sayı eşleştirme kart oyunu (ambiyans, yalnız gizli özellikleri açık TV'lerde).
   TV hakemdir: desteyi karıştırır, elleri dağıtır, sırayı ve kuralları yürütür. Telefonlar cudlabs.com/ragnar/kart üzerinden katılır,
   kendi ellerini görür ve kart atar. Aynı odaya bağlanan ikinci bir TV masayı aynen gösterir (yalnız okur).
   Kurallar: 108 kart (4 renk: bir 0, ikişer 1–9, ikişer Atla, Yön, +2; 4 Renk seç, 4 +4), kişi başı 7 kart.
   Hedef puan lobide seçilir: 200 (kısa), 300, 500 (klasik, varsayılan).
   Birikme: +2 üstüne +2 ya da +4, +4 üstüne yalnız +4; atamayan birikeni çeker ve sırası geçer.
   Tek kart kalınca 4 sn içinde "Son kart!" denmezse 2 ceza kartı. Çekilen kart uyuyorsa hemen atılabilir, yoksa pas.
   El bitince kazanan, diğerlerinin elindeki kartların puanını alır (sayı kadar, Atla/Yön/+2 20, Renk seç/+4 50). Hedefe ilk ulaşan kazanır.
   Ekran tamamen yayınlanan durumdan çizilir: ana TV de ikinci ekran da aynı çizim ve animasyon kodunu kullanır. */
(function(){
'use strict';
var E=null,G=null,S=null,IMG='';
var PC=['#e5484d','#3e8ef7','#30a46c','#f5c518','#a46be0','#f7862a','#2ec4c4','#e85aa8'];
var KCOL=['r','y','g','b'],KC={r:'#e23b43',y:'#f2b705',g:'#27a05f',b:'#2f7fe8'},KN={r:'Kırmızı',y:'Sarı',g:'Yeşil',b:'Mavi'};
var MAXP=8,TGS=[200,300,500],HANDN=7,SK_MS=4000,WAIT_MS=30000,LOST_MS=25000,TOPIC='rg-kart-',CODEA='ABCDEFGHJKLMNPRSTUVYZ';
var PURL='https://cudlabs.com/ragnar/kart/?r=';
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function newRoom(){var s='';for(var i=0;i<4;i++)s+=CODEA.charAt(Math.floor(Math.random()*CODEA.length));return s}

/* ---------- kartlar ---------- */
function build(){var d=[];KCOL.forEach(function(c){d.push(c+'0');for(var k=0;k<2;k++){for(var n=1;n<=9;n++)d.push(c+n);d.push(c+'S',c+'R',c+'D')}});for(var i=0;i<4;i++)d.push('W','F');return d}
function isWild(c){return c==='W'||c==='F'}
function pts(c){if(isWild(c))return 50;var v=c.charAt(1);return /\d/.test(v)?+v:20}
function canPlay(c,s){if(!c)return false;if(s.st>0)return s.stT==='D'?(c==='F'||c.charAt(1)==='D'):c==='F';
 if(isWild(c))return true;return c.charAt(0)===s.col||(!isWild(s.top)&&c.charAt(1)===s.top.charAt(1))}
var SYM={S:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="5.5"/><path d="M10 30 30 10" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/></svg>',
 R:'<svg viewBox="0 0 40 40"><path d="M9 17a11 11 0 0 1 19-6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M31 4v10h-10z" fill="currentColor"/><path d="M31 23a11 11 0 0 1-19 6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M9 36V26h10z" fill="currentColor"/></svg>'};
function face(v){return v==='S'||v==='R'?SYM[v]:v==='D'?'+2':v}
function cardHTML(c,cls,pick){cls=cls||'';
 if(!c)return '<div class="sk-c bk '+cls+'"></div>';
 if(isWild(c))return '<div class="sk-c ck '+cls+(pick?' pick-'+pick:'')+'">'+(c==='F'?'<b class="sk-p4">+4</b>':'')+'<b class="sk-tl">'+(c==='F'?'+4':'★')+'</b><b class="sk-br">'+(c==='F'?'+4':'★')+'</b></div>';
 var col=c.charAt(0),v=c.charAt(1),f=face(v);
 return '<div class="sk-c c'+col+' '+cls+'"><b class="sk-v'+(v==='D'?' sk-d2':'')+'">'+f+'</b><b class="sk-tl">'+f+'</b><b class="sk-br">'+f+'</b></div>'}
function mini(n){var h='',k=Math.min(n,8);for(var i=0;i<k;i++)h+='<i class="sk-mb" style="left:'+(i*9)+'px"></i>';return '<span class="sk-fan" style="width:'+(k?24+(k-1)*9:0)+'px">'+h+'</span>'}
function avatar(p,cls){return '<span class="sk-av '+(cls||'')+'" style="background-color:'+(PC[p.c]||'#888')+'">'+esc((p.n||'?').trim().charAt(0).toLocaleUpperCase('tr'))+'</span>'}

/* ---------- ses: kısa, sentezlenmiş ---------- */
var AC=null;function ac(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC}
function tone(f,t0,d,type,g,f2){var a=ac();if(!a)return;var o=a.createOscillator(),v=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(0.0001,t);v.gain.exponentialRampToValueAtTime(g||0.25,t+0.015);v.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(v);v.connect(a.destination);o.start(t);o.stop(t+d+0.05)}
var SND={
 play:function(){tone(520,0,0.09,'triangle',0.22);tone(780,0.05,0.12,'triangle',0.16)},
 draw:function(){tone(300,0,0.08,'sine',0.14,420)},
 skip:function(){tone(180,0,0.22,'square',0.08);tone(140,0.12,0.25,'square',0.07)},
 rev:function(){tone(330,0,0.28,'sine',0.2,880);tone(880,0.22,0.3,'sine',0.16,330)},
 stack:function(n){var b=260+Math.min(n,20)*28;tone(b,0,0.18,'sawtooth',0.1,b*1.6);tone(b*1.5,0.12,0.22,'sawtooth',0.08,b*2)},
 wild:function(){[523,659,784,1046].forEach(function(f,i){tone(f,i*0.06,0.3,'sine',0.13)})},
 sk:function(){tone(988,0,0.14,'square',0.1);tone(1318,0.16,0.22,'square',0.1)},
 bad:function(){tone(220,0,0.3,'sawtooth',0.12,110)},
 win:function(){[523,659,784,1046,1318].forEach(function(f,i){tone(f,i*0.11,0.4,'triangle',0.16)})}};

/* ---------- haberleşme (Elmas Avı ile aynı yol, ayrı kanal adı) ---------- */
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
/* ikinci ekran: başka TV'deki oyunu yalnız okur; ana TV kaç ekranın bağlı olduğunu görsün diye 5 sn'de bir "buradayım" der */
function WATCH(url,key,room,tvid,onSt){var closed=false,lastRt=0,lastSt=0,v=0,q=-1,hb=null;
 function take(m){if(!m||m.t!=='st'||!m.s)return;if(m.s.ph!=='closed'&&typeof m.q==='number'){if(m.q<=q)return;q=m.q}lastSt=Date.now();onSt(m.s)}
 var rt=RTC(url,key,room,function(m){if(m&&m.t==='st'){lastRt=Date.now();take(m)}},function(){});
 function poll(){if(closed)return;if(Date.now()-lastRt>2500)RPC(url,key,'ragnar_game_get',{p_room:room,p_v:v}).then(function(r){if(r&&r[0]){v=r[0].v;take(r[0].state)}},function(){});setTimeout(poll,700)}
 function send(m){m.g='kart';m.pid=tvid;m.mid=tvid+'-'+Date.now();rt.pub(m);RPC(url,key,'ragnar_game_send',{p_room:room,p_pid:tvid,p_body:m}).then(function(){},function(){})}
 poll();send({t:'tv',hello:1});hb=setInterval(function(){send({t:'tv'})},5000);
 return {close:function(){closed=true;clearInterval(hb);rt.close()},get ok(){return Date.now()-lastSt<12000},get heard(){return lastSt>0}}}

/* ---------- oyun (yalnız ana TV) ---------- */
function byId(id){for(var i=0;i<G.P.length;i++)if(G.P[i].id===id)return G.P[i];return null}
function nx(i,k){var n=G.P.length;return ((i+G.dir*(k==null?1:k))%n+n*8)%n}
function addEv(t,o){o=o||{};G.evi=(G.evi||0)+1;o.i=G.evi;o.t=t;G.ev.push(o);if(G.ev.length>8)G.ev.shift();return o}
function drawCard(){if(!G.deck.length){if(!G.disc.length)return null;G.deck=shuffle(G.disc);G.disc=[];addEv('shuffle')}return G.deck.pop()}
function give(p,n){var got=0;for(var i=0;i<n;i++){var c=drawCard();if(!c)break;p.h.push(c);got++}if(p.h.length>1){p.skT=0}return got}
function turnStart(){G.tk++;G.turnAt=Date.now();G.wait=false;G.drawn=''}
function startGame(){G.gid=(G.gid||0)+1;G.hn=0;G.rank=null;G.P.forEach(function(p){p.sc=0});G.dealer=Math.floor(Math.random()*G.P.length)-1;E.log('info','Oyun başladı',{oyun:'kart',oyuncu:G.P.length});startHand()}
function startHand(){var n=G.P.length;G.hn++;G.deck=shuffle(build());G.disc=[];G.dir=1;G.st=0;G.stT='';G.last=null;
 G.P.forEach(function(p){p.h=[];p.skT=0;p.skPre=0});
 for(var k=0;k<HANDN;k++)G.P.forEach(function(p){p.h.push(G.deck.pop())});
 var t=G.deck.pop();while(t==='F'){G.deck.unshift(t);shuffle(G.deck);t=G.deck.pop()}
 G.top=t;G.col=isWild(t)?KCOL[Math.floor(Math.random()*4)]:t.charAt(0);
 G.dealer=((G.dealer+1)%n+n)%n;G.cur=nx(G.dealer);G.ph='play';addEv('deal');
 var v=t.charAt(1);
 if(v==='S'){addEv('skip',{p:G.cur});G.cur=nx(G.cur)}
 else if(v==='R'){G.dir=-1;addEv('rev',{dir:-1});G.cur=n===2?G.dealer:nx(G.dealer)}
 else if(v==='D'){G.st=2;G.stT='D'}
 else if(t==='W')addEv('wild',{col:G.col});
 turnStart();commit()}
function play(p,c,col,k){
 if(G.ph!=='play'||G.P[G.cur]!==p||k!==G.tk)return;var ix=p.h.indexOf(c);if(ix<0)return;
 if(G.drawn&&c!==G.drawn)return;if(!canPlay(c,G))return;if(isWild(c)&&KCOL.indexOf(col)<0)return;
 p.h.splice(ix,1);G.disc.push(G.top);G.top=c;G.col=isWild(c)?col:c.charAt(0);G.drawn='';
 var me=G.cur,n=G.P.length,e=addEv('play',{p:me,c:c,col:G.col}),v=c.charAt(1);
 if(c==='F'){G.st+=4;G.stT='F';e.st=G.st;G.cur=nx(me)}
 else if(v==='D'){G.st+=2;G.stT='D';e.st=G.st;G.cur=nx(me)}
 else if(v==='S'){e.tg=nx(me);G.cur=nx(me,2)}
 else if(v==='R'){G.dir=-G.dir;e.dir=G.dir;if(n===2){e.tg=nx(me);G.cur=me}else G.cur=nx(me)}
 else G.cur=nx(me);
 if(p.h.length===1){if(p.skPre){p.skPre=0;addEv('sk',{p:me})}else p.skT=Date.now()+SK_MS}else{p.skPre=0;p.skT=0}
 if(!p.h.length){if(G.st>0){var got=give(G.P[G.cur],G.st);addEv('take',{p:G.cur,n:got});G.st=0;G.stT=''}return endHand(p)}
 turnStart();commit()}
function drawAct(p,k){
 if(G.ph!=='play'||G.P[G.cur]!==p||k!==G.tk)return;p.skPre=0;
 if(G.st>0){var got=give(p,G.st);addEv('take',{p:G.cur,n:got});G.st=0;G.stT='';G.cur=nx(G.cur);turnStart();return commit()}
 if(G.drawn)return;var c=drawCard();if(!c){G.cur=nx(G.cur);turnStart();return commit()}
 p.h.push(c);p.skT=0;addEv('draw',{p:G.cur});
 if(canPlay(c,G)){G.drawn=c;G.tk++;commit()}else{G.cur=nx(G.cur);turnStart();commit()}}
function pass(p,k){if(G.ph!=='play'||G.P[G.cur]!==p||k!==G.tk||!G.drawn)return;G.drawn='';addEv('pass',{p:G.cur});G.cur=nx(G.cur);turnStart();commit()}
function skMsg(p){if(G.ph!=='play')return;var i=G.P.indexOf(p);
 if(p.h.length===1&&p.skT){p.skT=0;addEv('sk',{p:i});commit()}
 else if(p.h.length===2&&G.cur===i&&!p.skPre){p.skPre=1;commit()}}
/* sırası gelen oyuncu 30 sn'dir bir şey yapmadıysa ana TV OK ile sırayı geçirebilir (kart çekmiş sayılır) */
function forceSkip(){var p=G.P[G.cur];if(!p)return;E.log('info','Oyun: sırası geçirildi',{oyun:'kart',oyuncu:p.n});
 if(G.st>0){var got=give(p,G.st);addEv('take',{p:G.cur,n:got});G.st=0;G.stT=''}else if(!G.drawn){give(p,1);addEv('draw',{p:G.cur})}
 addEv('pass',{p:G.cur});G.cur=nx(G.cur);turnStart();commit()}
function endHand(w){var wi=G.P.indexOf(w),tot=0,det=[];
 G.P.forEach(function(p,i){if(p===w)return;var s=0;p.h.forEach(function(c){s+=pts(c)});tot+=s;det.push({i:i,s:s,k:p.h.length})});
 w.sc+=tot;G.last={w:wi,pts:tot,det:det};addEv('win',{p:wi,pts:tot});G.ph='hand';G.st=0;G.stT='';
 E.log('info','Oyun: el bitti',{oyun:'kart',el:G.hn,kazanan:w.n,puan:tot});
 if(w.sc>=(G.tg||500)){G.ph='end';G.rank=G.P.map(function(p,i){return {i:i,id:p.id,n:p.n,c:p.c,sc:p.sc}}).sort(function(a,b){return b.sc-a.sc});E.log('info','Oyun bitti',{oyun:'kart',kazanan:w.n,puan:w.sc})}
 G.tk++;commit()}
function toLobby(){G.ph='lobby';G.hn=0;G.rank=null;G.last=null;G.top='';G.st=0;G.P.forEach(function(p){p.sc=0;p.h=[];p.skT=0;p.skPre=0});commit()}

function pubState(){var now=Date.now(),s={g:'kart',ph:G.ph,room:G.room,tg:G.tg||500,hn:G.hn||0,gk:G.gid||0,
  P:G.P.map(function(p){return {id:p.id,n:p.n,c:p.c,k:p.h.length,sc:p.sc||0,on:(now-p.seen<LOST_MS)?1:0,of:p.off?1:0,w:p.skT?1:0,pre:p.skPre?1:0}}),
  top:G.top||'',col:G.col||'',dir:G.dir||1,cur:G.cur||0,st:G.st||0,stT:G.stT||'',dr:G.drawn||'',dk:G.deck?G.deck.length:0,tk:G.tk||0,
  ev:G.ev.slice(),wait:G.wait?1:0,last:G.last,rank:G.rank,H:{}};
 G.P.forEach(function(p){s.H[p.id]=(p.h||[]).slice()});return s}
function publish(){if(G&&G.rt&&!G.mirror&&S)G.rt.pub({t:'st',q:G.seq,s:S})}
function commit(){if(!G||G.mirror)return;G.seq=(G.seq||0)+1;var prev=S;S=pubState();render();fxRun(prev,S);publish()}
function tvCount(){var n=0,now=Date.now();Object.keys(G.tvs||{}).forEach(function(k){if(now-G.tvs[k]<15000)n++});return n}
function onMsg(m){if(!G||G.mirror||!m||!m.pid||m.g!=='kart')return;   /* yalnız bu oyunun telefonları */
 var p=byId(m.pid);if(p)p.seen=Date.now();
 if(m.t==='tv'){G.tvs=G.tvs||{};var nw=!G.tvs[m.pid]||Date.now()-G.tvs[m.pid]>15000;G.tvs[m.pid]=Date.now();if(nw){E.log('info','Oyun: ikinci ekran bağlandı',{oyun:'kart'});render()}if(nw||m.hello)publish();return}
 if(m.t==='hello'||m.t==='hb'){if(m.t==='hello')publish();return}
 if(m.t==='join'&&G.ph==='lobby'){var nm=String(m.name||'').replace(/\s+/g,' ').trim().slice(0,14)||'Oyuncu';
  if(!p){if(G.P.length>=MAXP)return publish();p={id:m.pid,n:nm,c:-1,seen:Date.now(),h:[],sc:0};G.P.push(p)}
  p.n=nm;var want=+m.col,taken=G.P.filter(function(x){return x!==p}).map(function(x){return x.c});
  if(!(want>=0&&want<PC.length)||taken.indexOf(want)>=0){want=-1;for(var i=0;i<PC.length;i++)if(taken.indexOf(i)<0){want=i;break}}
  p.c=want;E.log('info','Oyun: oyuncu katıldı',{oyun:'kart',oyuncu:nm,sayi:G.P.length});return commit()}
 if(m.t==='leave'&&G.ph==='lobby'&&p){G.P.splice(G.P.indexOf(p),1);return commit()}
 if(!p)return;
 if(m.t==='play')return play(p,String(m.c||''),String(m.col||''),m.k);
 if(m.t==='draw')return drawAct(p,m.k);
 if(m.t==='pass')return pass(p,m.k);
 if(m.t==='sk')return skMsg(p)}
function tick(){if(!G)return;var now=Date.now(),ch=false;
 if(G.mirror){var nt=$('#sk-net');if(nt)nt.className=G.rt&&G.rt.ok?'ok':'bad';if(G.ph==='link'&&!G.nf&&now-G.linkAt>10000&&!(G.rt&&G.rt.heard)){G.nf=1;E.log('warn','Oyun: ikinci ekran odayı bulamadı',{oyun:'kart',oda:G.room});render()}return}
 if(G.ph==='play'){G.P.forEach(function(p,i){if(p.skT&&now>p.skT&&p.h.length===1){p.skT=0;var got=give(p,2);addEv('forgot',{p:i,n:got});ch=true}});
  if(!G.wait&&now-G.turnAt>WAIT_MS){G.wait=true;ch=true}}
 G.P.forEach(function(p){var off=now-p.seen>(G.ph==='lobby'?LOST_MS:15000);if(!!p.off!==off){p.off=off;ch=true}});
 var tn=tvCount();if(tn!==G.tvn){G.tvn=tn;ch=true}
 if(ch)commit();else if(now-(G.lp||0)>4500){G.lp=now;publish()}
 var s=$('#sk-net');if(s)s.className=G.rt&&G.rt.ok?'ok':'bad'}

/* ---------- ikinci ekran ---------- */
function startWatch(code){var old=G;
 if(!old.mirror&&old.rt){try{old.rt.pub({t:'st',s:{ph:'closed'}})}catch(e){}var r0=old.rt;setTimeout(function(){r0.close()},400)}else if(old.rt)old.rt.close();
 G={mirror:true,room:code,P:[],ph:'link',ev:[],iv:old.iv,linkAt:Date.now(),tvid:'tv-'+Math.random().toString(36).slice(2,10),qr:''};S=null;FX.seen=0;
 try{E.needQR(function(){if(!G||G.room!==code)return;try{G.qr=E.qrSvg(PURL+code)}catch(e){G.qr=''}render()})}catch(e){}
 if(E.url&&E.key)G.rt=WATCH(E.url,E.key,code,G.tvid,mApply);
 E.log('info','Oyun: ikinci ekran olarak bağlanıyor',{oyun:'kart',oda:code});render()}
function mApply(s){if(!G||!G.mirror)return;
 if(s.ph==='closed'){if(G.ph==='gone')return;G.ph='gone';S=null;render();return}
 if(s.g!=='kart'){if(G.ph!=='wrong'){G.ph='wrong';S=null;render()}return}
 var prev=S;G.ph=s.ph;G.nf=0;if(!prev)FX.seen=maxEv(s);S=s;render();fxRun(prev,s)}
function maxEv(s){var m=0;(s.ev||[]).forEach(function(e){if(e.i>m)m=e.i});return m}

/* ---------- masa düzeni ---------- */
var CX=640,CY=368,RX=520,RY=246,DECK={x:566,y:360},PILE={x:706,y:360};
function seat(i,n){var a=(90+i*360/n)*Math.PI/180;return {x:Math.round(CX+RX*Math.cos(a)),y:Math.round(CY+RY*Math.sin(a))}}
function ringHTML(dir){return '<div class="sk-rt"><div class="sk-rk"><div class="sk-rs'+(dir<0?' ccw':'')+'"><img src="'+IMG+'ring.webp" alt=""></div></div></div>'}
function ringSVG(dir){var arr='';[0,120,240].forEach(function(t){arr+='<g transform="rotate('+t+') translate(136 0) rotate('+(dir>0?180:0)+')"><polygon points="-15,10 15,10 0,-14"/></g>'});
 return '<svg viewBox="0 0 1280 720" width="1280" height="720"><g transform="translate('+CX+' 362) scale(1.72 1)"><g class="sk-spin"><circle r="136" fill="none" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round"/>'+arr+'</g></g></svg>'}

/* ---------- ekran ---------- */
function render(){var root=$('#sk-ui');if(!root||!G)return;var s=S,h='',host=!G.mirror,ph=G.mirror?G.ph:(s?s.ph:'lobby');
 /* masa rengi ve yön halkası */
 var col=s&&s.col&&(ph==='play'||ph==='hand')?s.col:'';var gl=$('#sk-glow');if(gl){gl.style.background=col?'radial-gradient(ellipse 50% 50% at 50% 50%,'+KC[col]+'66 0%,'+KC[col]+'26 48%,rgba(0,0,0,0) 74%)':'none'}
 var rg=$('#sk-ring');if(rg){var dir=s&&s.dir||1,show=ph==='play';rg.style.opacity=show?'1':'0';if(rg.getAttribute('data-d')!==String(dir)){rg.setAttribute('data-d',String(dir));rg.innerHTML=ringHTML(dir)}}
 var tvn=G.mirror?0:tvCount();
 h+='<div class="sk-top"><div class="sk-logo"><i class="sk-lg">'+cardHTML('W','xs')+'</i><b>Son Kart</b></div>';
 if(s&&(ph==='play'||ph==='hand'||ph==='end'))h+='<div class="sk-hn"><span>El</span><b>'+s.hn+'</b><em>·</em><span>Hedef</span><b>'+s.tg+'</b></div>';
 h+='<div id="sk-net" class="'+(G.rt&&G.rt.ok?'ok':'bad')+'"><i></i><span class="sk-n1">Bağlı</span><span class="sk-n2">Bağlanıyor…</span>'+(G.mirror?'<span class="sk-tvs">İkinci ekran</span>':tvn?'<span class="sk-tvs">+'+tvn+' TV</span>':'')+'</div></div>';
 if(ph==='link'||ph==='gone'||ph==='wrong'){h+='<div class="sk-msg"><div class="sk-code sm">'+esc(G.room)+'</div><b>'+(ph==='gone'?'Diğer TV oyunu kapattı':ph==='wrong'?'Bu kod başka bir oyuna ait':G.nf?'Bu kodla açık oyun bulunamadı':'Diğer TV\'ye bağlanılıyor…')+'</b></div>';
  h+='<div class="sk-hint">'+(ph==='link'&&G.nf?'<span class="sk-k">OK</span><span>Tekrar dene</span>':'')+'<span class="sk-k">Geri</span><span>Çık</span></div>'}
 else if(ph==='lobby'){var P=s?s.P:[],room=G.mirror?G.room:G.room;
  h+='<div class="sk-lobby"><div class="sk-join"><h2>Telefonunla katıl</h2><div class="sk-qr">'+(G.qr||'')+'</div><p class="sk-url">cudlabs.com/ragnar/kart</p><p>Oda kodu</p><div class="sk-code">'+(G.pend?'····':esc(room))+'</div></div>';
  h+='<div class="sk-rules"><h3>Nasıl oynanır</h3><p>Rengi ya da sayısı tutan kartı at.</p><p>+2 üstüne +2 ya da +4, +4 üstüne yalnız +4 atılır. Atamayan biriken kartları çeker.</p><p>Tek kartın kalınca telefonda Son kart! düğmesine bas, yoksa 2 kart çekersin.</p><p>Elini bitiren, diğerlerinin elindeki kartların puanını alır. Hedef puana ilk ulaşan kazanır.</p>'+
   '<div class="sk-tgt"><span>Hedef puan</span>'+TGS.map(function(t){return '<b class="'+((s?s.tg:500)===t?'sel':'')+'">'+t+'</b>'}).join('')+(host?'<span class="sk-k">◀▶</span>':'')+'</div></div>';
  h+='<div class="sk-plist"><h3>Oyuncular <b>'+P.length+'/'+MAXP+'</b></h3>';for(var k=0;k<MAXP;k++){var p=P[k];h+=p?'<div class="sk-pl'+(p.of?' off':'')+'">'+avatar(p)+'<b>'+esc(p.n)+'</b></div>':'<div class="sk-pl sk-empty"><span class="sk-av"></span><b>Bekleniyor</b></div>'}h+='</div></div>';
  if(G.mirror)h+='<div class="sk-hint"><span>Oyunu diğer TV başlatacak</span><span class="sk-k">Geri</span><span>Çık</span></div>';
  else{h+='<div class="sk-hint">'+(P.length>=2?'<span class="sk-k">OK</span><span>Oyunu başlat</span>':'<span>Başlamak için en az 2 oyuncu gerekiyor</span>')+'<span class="sk-k">Geri</span><span>Çık</span></div>';
   h+='<div class="sk-tvbtn'+(G.lf?' sel':'')+'"><span class="sk-k">▼</span><span>TV olarak katıl</span></div>'}}
 else if(s){var n=s.P.length,hold=FX.hold&&Date.now()<FX.hold.until?FX.hold:null,top=hold?hold.top:s.top,tcol=hold?hold.col:s.col;
  /* desteler */
  h+='<div class="sk-deck'+(FX.shuf?' shuf':'')+'" style="left:'+DECK.x+'px;top:'+DECK.y+'px">'+cardHTML(null,'','')+'<i class="sk-dk2"></i><span class="sk-dkn">'+s.dk+'</span></div>';
  h+='<div class="sk-pile" style="left:'+PILE.x+'px;top:'+PILE.y+'px"><i class="sk-under u1"></i><i class="sk-under u2"></i>'+(top?cardHTML(top,'',isWild(top)?tcol:''):'')+'</div>';
  if(s.st>0&&ph==='play')h+='<div class="sk-stack'+(s.st>=8?' hot':'')+'" id="sk-stack"><b>+'+s.st+'</b><small>birikti</small></div>';
  if(ph==='play'&&tcol&&isWild(top))h+='<div class="sk-colr" style="left:'+PILE.x+'px;top:'+(PILE.y+104)+'px;background:'+KC[tcol]+'"><span>'+KN[tcol]+'</span></div>';
  /* oyuncular */
  s.P.forEach(function(p,i){var q=seat(i,n),on=ph==='play'&&i===s.cur,nxt=ph==='play'&&i===((s.cur+s.dir)%n+n)%n&&n>2;
   h+='<div class="sk-seat'+(on?' on':'')+(nxt?' nx':'')+(p.of?' off':'')+'" style="left:'+q.x+'px;top:'+q.y+'px">'+(on?'<i class="sk-turn">Sırada</i>':'')+
    '<div class="sk-fanw">'+mini(p.k)+'<b class="sk-cnt'+(p.k===1?' one':'')+'">'+p.k+'</b></div>'+avatar(p)+'<b class="sk-nm">'+esc(p.n)+'</b><span class="sk-sc"><b>'+p.sc+'</b> <span>puan</span></span>'+(p.w?'<i class="sk-wone">Tek kart!</i>':'')+'</div>'});
  /* alt bilgi */
  if(ph==='play'){var cp=s.P[s.cur]||{};h+='<div class="sk-info"><span class="sk-ti">'+avatar(cp)+'<b>'+esc(cp.n)+'</b><span>oynuyor</span></span>'+
   (s.st>0?'<small><b>+'+s.st+'</b> <span>'+(s.stT==='F'?'+4 atamazsa hepsini çeker':'+2 ya da +4 atamazsa hepsini çeker')+'</span></small>':s.dr?'<small>Çektiği kartı atabilir ya da pas geçer</small>':'')+
   (s.wait?'<small class="sk-wait"><span>Bekleniyor</span>'+(host?' <span class="sk-k">OK</span> <span>Sırayı geç</span>':'')+'</small>':'')+'</div>'}
  /* el sonu ve oyun sonu */
  if((ph==='hand'||ph==='end')&&s.last){var w=s.P[s.last.w]||{};
   h+='<div class="sk-over"><div class="sk-win">'+avatar(w,'big')+'<div><span class="sk-w1">'+(ph==='end'?'Oyunu kazandı':'Elini bitirdi')+'</span><b>'+esc(w.n)+'</b></div><em>+'+s.last.pts+'</em></div>';
   var rows=(ph==='end'&&s.rank?s.rank.map(function(r){return s.P[r.i]||r}):s.P.slice().sort(function(a,b){return b.sc-a.sc}));
   h+='<div class="sk-board">'+rows.map(function(p,ri){var d=null;(s.last.det||[]).forEach(function(x){if(s.P[x.i]&&s.P[x.i].id===p.id)d=x});var pct=Math.min(100,Math.round((p.sc||0)*100/s.tg));
    return '<div class="sk-row'+(ph==='end'&&ri===0?' first':'')+'">'+(ph==='end'?'<span class="sk-pos">'+(ri+1)+'</span>':'')+avatar(p)+'<b>'+esc(p.n)+'</b><span class="sk-bar"><i style="width:'+pct+'%;background:'+(PC[p.c]||'#888')+'"></i></span><em>'+(p.sc||0)+'</em>'+(d?'<small><b>'+d.k+'</b> <span>kart</span> · <b>'+d.s+'</b> <span>puan</span></small>':'<small class="sk-wtag">Kazanan</small>')+'</div>'}).join('')+'</div>';
   h+='<div class="sk-hint c">'+(host?'<span class="sk-k">OK</span><span>'+(ph==='end'?'Yeniden oyna':'Sonraki el')+'</span>':'<span>'+(ph==='end'?'':'Sonraki eli diğer TV başlatır')+'</span>')+'<span class="sk-k">Geri</span><span>'+(ph==='end'?'Çık':'Menü')+'</span></div></div>'}}
 if(G.entry){var en=G.entry;h+='<div class="sk-conf"><div class="sk-entry"><h3>Diğer TV\'nin oda kodu</h3><p class="sk-esub">Bu TV diğer TV\'deki oyunu gösterir</p><div class="sk-cbs">'+en.c.map(function(ch,i){return '<span class="sk-cb'+(i===en.i?' sel':'')+'"><i>▲</i><b>'+ch+'</b><i>▼</i></span>'}).join('')+'</div>'+(en.err?'<p class="sk-eerr">'+en.err+'</p>':'')+'<p><span class="sk-k">▲▼</span> <span>Harf</span> <span class="sk-k">◀▶</span> <span>Kutu</span> <span class="sk-k">OK</span> <span>Bağlan</span> <span class="sk-k">Geri</span> <span>Vazgeç</span></p></div></div>'}
 if(G.menu){var MO=G.mirror?['Devam et','Oyundan çık']:['Devam et','Baştan başlat','Oyundan çık'];h+='<div class="sk-conf"><div><h3>Oyun menüsü</h3><div class="sk-menu">'+MO.map(function(t,i){return '<span class="sk-mi'+(i===G.menu.i?' sel':'')+'">'+t+'</span>'}).join('')+'</div><p><span class="sk-k">OK</span> <span>Seç</span> <span class="sk-k">Geri</span> <span>Kapat</span></p></div></div>'}
 root.innerHTML=h}

/* ---------- animasyonlar: yayınlanan olaylardan (ana TV ve ikinci ekran aynı) ---------- */
var FX={seen:0,hold:null,shuf:0};
/* parçacıklar: yıldız (3B görsel), konfeti ve ışıltı; tuval yalnız parçacık varken çizilir */
var PT={list:[],run:false,img:{},spr:{}};
function ptImg(k){if(!PT.img[k]){var im=new Image();im.src=IMG+'star_'+k+'.webp';PT.img[k]=im}return PT.img[k]}
function ptSpr(col){if(!PT.spr[col]){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,col);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);PT.spr[col]=c}return PT.spr[col]}
function ptAdd(p){p.t0=p.tl=performance.now()+(p.delay||0);PT.list.push(p);if(!PT.run){PT.run=true;requestAnimationFrame(ptStep)}}
function ptStep(){var cv=$('#sk-pc');if(!cv){PT.run=false;PT.list=[];return}var cx=cv.getContext('2d'),now=performance.now(),keep=[];cx.clearRect(0,0,1280,720);
 PT.list.forEach(function(p){if(now<p.t0){keep.push(p);return}var a=(now-p.t0)/p.life;if(a>=1)return;keep.push(p);var dt=Math.min(.05,(now-p.tl)/1000);p.tl=now;p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
  cx.globalAlpha=a<.65?1:Math.max(0,1-(a-.65)/.35);var s=p.s*(p.k==='spark'?(1-a*.6):1);
  if(p.k==='conf'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.scale(1,Math.cos(p.r*1.7));cx.fillStyle=p.col;cx.fillRect(-s/2,-s/4,s,s/2);cx.restore()}
  else if(p.k==='star'){var im=ptImg(p.c);if(im.complete&&im.naturalWidth){cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.drawImage(im,-s/2,-s/2,s,s);cx.restore()}}
  else cx.drawImage(ptSpr(p.col),p.x-s,p.y-s,2*s,2*s)});
 cx.globalAlpha=1;PT.list=keep;if(keep.length)requestAnimationFrame(ptStep);else{PT.run=false;cx.clearRect(0,0,1280,720)}}
/* patlama: merkezden dışa saçılan parçacıklar */
function burst(at,n,o){o=o||{};var cols=o.cols||['r','y','g','b'];for(var i=0;i<n;i++){var a=(o.a0!=null?o.a0:0)+(o.spread||6.283)*Math.random(),sp=(o.v0||160)+Math.random()*(o.v1||260),k=o.kinds?o.kinds[i%o.kinds.length]:(i%3===0?'star':i%3===1?'conf':'spark'),c=cols[i%cols.length];
 ptAdd({k:k,c:c,col:KC[c]||c,x:at.x+(Math.random()-.5)*(o.jit||10),y:at.y+(Math.random()-.5)*(o.jit||10),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.up||0),g:o.g==null?420:o.g,drag:o.drag==null?1.2:o.drag,r:Math.random()*6,vr:(Math.random()-.5)*(o.spin||10),s:(o.s0||14)+Math.random()*(o.s1||14),life:(o.life||900)+Math.random()*(o.lifeR||500),delay:o.delay?Math.random()*o.delay:0})}}
function rain(n){for(var i=0;i<n;i++){var c='rygb'.charAt(i%4);ptAdd({k:i%5===0?'star':'conf',c:c,col:KC[c],x:Math.random()*1280,y:-30-Math.random()*200,vx:(Math.random()-.5)*60,vy:90+Math.random()*140,g:40,drag:.2,r:Math.random()*6,vr:(Math.random()-.5)*8,s:12+Math.random()*12,life:3400+Math.random()*1600,delay:Math.random()*1400})}}
function shake(){var r=$('#rkart');if(!r)return;r.classList.remove('shake');void r.offsetWidth;r.classList.add('shake');setTimeout(function(){r.classList.remove('shake')},520)}
function ringKick(dir){var k=$('#sk-ring .sk-rk');if(!k)return;k.className='sk-rk';void k.offsetWidth;k.className='sk-rk '+(dir<0?'kl':'kr')}
function fxl(){return $('#sk-fx')}
function fly(html,a,b,delay,rot,dur,cls){var L=fxl();if(!L)return;var el=document.createElement('div');el.className='sk-fly '+(cls||'');el.innerHTML=html;
 el.style.transform='translate('+a.x+'px,'+a.y+'px) rotate(0deg) scale(.55)';el.style.opacity='0';L.appendChild(el);
 setTimeout(function(){el.style.transition='transform '+dur+'ms cubic-bezier(.25,.75,.25,1),opacity 120ms';el.style.opacity='1';el.style.transform='translate('+b.x+'px,'+b.y+'px) rotate('+rot+'deg) scale(1)'},delay+30);
 setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},delay+dur+140)}
function pop(html,at,cls,ms){var L=fxl();if(!L)return;var el=document.createElement('div');el.className='sk-pop '+(cls||'');el.innerHTML=html;el.style.left=at.x+'px';el.style.top=at.y+'px';L.appendChild(el);setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},ms||1500)}
function fxRun(prev,s){if(!s||!s.ev)return;var evs=s.ev.filter(function(e){return e.i>FX.seen});if(!evs.length)return;FX.seen=evs[evs.length-1].i;evs=evs.slice(-4);
 evs.forEach(function(e,j){setTimeout(function(){fxOne(e,s,prev)},j*260)})}
function fxOne(e,s,prev){var n=s.P.length;if(!n)return;var sp=function(i){var q=seat(i,n);return {x:q.x,y:q.y-14}};
 if(e.t==='deal'){for(var i=0;i<n;i++)for(var k=0;k<3;k++)fly(cardHTML(null,'fm'),DECK,sp(i),(k*n+i)*45,0,420,'m');SND.draw()}
 else if(e.t==='play'){var pt=prev&&prev.top?{top:prev.top,col:prev.col,until:Date.now()+470}:null;if(pt){FX.hold=pt;setTimeout(render,480)}
  fly(cardHTML(e.c,'',isWild(e.c)?e.col:''),sp(e.p),PILE,0,Math.round(Math.random()*16-8),440);SND.play();
  setTimeout(function(){burst(PILE,10,{kinds:['spark'],cols:['#fff8d0','#ffffff'],v0:60,v1:120,g:0,s0:8,s1:8,life:420,lifeR:200})},420);
  var v=e.c.charAt(1);
  setTimeout(function(){
   if(isWild(e.c)){burst(PILE,44,{cols:[e.col],v0:220,v1:380,s0:14,s1:16,life:1100});pop('<i style="border-color:'+KC[e.col]+'"></i>',PILE,'sk-rip',1100);pop('<b style="background:'+KC[e.col]+'">'+KN[e.col]+'</b>',{x:PILE.x,y:PILE.y-118},'sk-cname',1500);SND.wild()}
   if(v==='S'&&e.tg!=null){pop(SYM.S+'<b>Atlandı</b>',sp(e.tg),'sk-stamp',1500);burst(sp(e.tg),16,{cols:['r','y'],kinds:['star','spark'],v0:120,v1:180,life:800});SND.skip()}
   if(v==='R'){pop(SYM.R+'<b>Yön değişti</b>',{x:CX,y:362},'sk-rev'+(e.dir<0?' ccw':''),1500);ringKick(e.dir);for(var q=0;q<18;q++){var aa=q/18*6.283;burst({x:CX+Math.cos(aa)*262,y:362+Math.sin(aa)*118},1,{kinds:['spark'],cols:['#ffffff'],v0:10,v1:30,g:0,s0:10,s1:8,life:700,delay:300})}SND.rev();if(e.tg!=null)pop(SYM.S+'<b>Atlandı</b>',sp(e.tg),'sk-stamp',1500)}
   if(e.st){var st=$('#sk-stack');if(st){st.classList.remove('pop');void st.offsetWidth;st.classList.add('pop')}burst({x:881,y:371},14+Math.min(30,e.st*3),{cols:['r','y'],v0:200,v1:300+e.st*12,s0:12,s1:14,life:900});if(e.st>=4)shake();SND.stack(e.st)}
  },430)}
 else if(e.t==='take'){var m=Math.min(e.n,12);for(var j=0;j<m;j++)fly(cardHTML(null,'fm'),DECK,sp(e.p),j*70,0,420,'m');setTimeout(function(){pop('<b>+'+e.n+'</b>',sp(e.p),'sk-plus hot',1600);burst(sp(e.p),12+Math.min(24,e.n*2),{cols:['r','#ff9a3c'],kinds:['spark','conf'],v0:120,v1:200,life:800})},200);if(e.n>=6)shake();SND.bad()}
 else if(e.t==='draw'){fly(cardHTML(null,'fm'),DECK,sp(e.p),0,0,380,'m');SND.draw()}
 else if(e.t==='pass'){pop('<b>Pas geçti</b>',sp(e.p),'sk-tag',1100)}
 else if(e.t==='sk'){pop('<b>Son kart!</b>',sp(e.p),'sk-one',1900);burst(sp(e.p),26,{cols:['y'],kinds:['star','spark'],v0:140,v1:220,up:120,life:1100});SND.sk()}
 else if(e.t==='forgot'){pop('<b>Son kart demedi</b><small>+2</small>',sp(e.p),'sk-plus hot wide',2000);for(var f=0;f<2;f++)fly(cardHTML(null,'fm'),DECK,sp(e.p),f*80,0,420,'m');SND.bad()}
 else if(e.t==='skip'){pop(SYM.S+'<b>Atlandı</b>',sp(e.p),'sk-stamp',1500);SND.skip()}
 else if(e.t==='rev'){pop(SYM.R+'<b>Yön değişti</b>',{x:CX,y:362},'sk-rev ccw',1500);ringKick(-1);SND.rev()}
 else if(e.t==='wild'){pop('<i style="border-color:'+KC[e.col]+'"></i>',PILE,'sk-rip',1100);burst(PILE,30,{cols:[e.col],v0:200,v1:320,life:1000})}
 else if(e.t==='shuffle'){FX.shuf=1;render();setTimeout(function(){FX.shuf=0;render()},900)}
 else if(e.t==='win'){SND.win();rain(170);burst(PILE,50,{v0:260,v1:420,up:120,s0:16,s1:16,life:1400});var cs=['r5','yS','g7','bR','W','r2','yD','b9','F','g3'];for(var c=0;c<10;c++){var a=(c/10)*Math.PI*2;fly(cardHTML(cs[c],'fm'),PILE,{x:PILE.x+Math.cos(a)*560,y:PILE.y+Math.sin(a)*330},c*40,Math.round(Math.random()*240-120),1100,'m burst')}}}

var CSS='#rkart{position:absolute;left:0;top:0;right:0;bottom:0;z-index:97;color:#fff;font-family:inherit;overflow:hidden;background:#1a0a45}'+
'#sk-bg{position:absolute;left:0;top:0;right:0;bottom:0;background:radial-gradient(ellipse 75% 70% at 50% 48%,#7a35d0 0%,#4a1a9e 42%,#24106a 75%,#140838 100%)}'+
'#sk-deco{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden}.dz{position:absolute;opacity:.22;animation:skfloat 12s ease-in-out infinite alternate}.dz.o{border-radius:50%}.dz.q{border-radius:22%}.dz.t{clip-path:polygon(50% 0,100% 100%,0 100%)}.dz.s{clip-path:polygon(50.0% 0.0%,59.6% 14.3%,75.0% 6.7%,76.2% 23.8%,93.3% 25.0%,85.7% 40.4%,100.0% 50.0%,85.7% 59.6%,93.3% 75.0%,76.2% 76.2%,75.0% 93.3%,59.6% 85.7%,50.0% 100.0%,40.4% 85.7%,25.0% 93.3%,23.8% 76.2%,6.7% 75.0%,14.3% 59.6%,0.0% 50.0%,14.3% 40.4%,6.7% 25.0%,23.8% 23.8%,25.0% 6.7%,40.4% 14.3%)}.dz.r{border-radius:50%;background:transparent!important;border:9px solid currentColor;box-sizing:border-box}'+
'@keyframes skfloat{from{transform:translate(0,0) rotate(0)}to{transform:translate(26px,-34px) rotate(40deg)}}'+
'#sk-glow{position:absolute;left:250px;top:150px;width:780px;height:430px;border-radius:50%;transition:background .6s}'+
'.sk-arena{position:absolute;left:318px;top:196px;width:644px;height:334px;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,rgba(255,255,255,.16),rgba(255,255,255,.05) 70%);box-shadow:inset 0 0 0 4px rgba(255,255,255,.14),0 20px 60px rgba(20,0,60,.45)}'+
'#sk-ring{position:absolute;left:0;top:0;width:1280px;height:720px;pointer-events:none;transition:opacity .4s,color .6s;color:#fff}#sk-ring svg{width:1280px;height:720px;overflow:visible}#sk-ring circle{stroke:currentColor;opacity:.85}#sk-ring polygon{fill:currentColor;stroke:#fff;stroke-width:3;stroke-linejoin:round}'+
'.sk-spin{animation:skspin 12s linear infinite;transform-origin:0 0}#sk-ring[data-d="-1"] .sk-spin{animation-direction:reverse}@keyframes skspin{to{transform:rotate(360deg)}}'+
'#sk-ui{position:absolute;left:0;top:0;right:0;bottom:0;z-index:1}#sk-fx{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:2}'+
'.sk-top{position:relative;display:flex;align-items:center;gap:22px;padding:20px 44px 0;z-index:3}.sk-logo{display:flex;align-items:center;gap:10px;font-size:28px;font-weight:900;letter-spacing:.5px}.sk-logo b{background:linear-gradient(90deg,#ff6b70,#ffd33d 35%,#4be08f 65%,#5cb1ff);-webkit-background-clip:text;background-clip:text;color:transparent}.sk-lg{position:relative;width:26px;height:36px;transform:rotate(-10deg)}'+
'.sk-hn{display:flex;align-items:baseline;gap:8px;margin-left:6px;padding:4px 14px;border-radius:14px;background:rgba(255,255,255,.12);color:#e7dcff;font-size:16px;font-weight:700}.sk-hn b{font-size:19px;color:#fff}.sk-hn em{font-style:normal;opacity:.5}'+
'#sk-net{display:flex;align-items:center;gap:7px;font-size:14px;color:#e0d4ff;margin-left:auto}#sk-net i{width:9px;height:9px;border-radius:5px;background:#ff5a6a}#sk-net.ok i{background:#4be08f;box-shadow:0 0 8px #4be08f}#sk-net.ok .sk-n2,#sk-net.bad .sk-n1{display:none}.sk-tvs{margin-left:8px;padding:2px 9px;border-radius:9px;background:rgba(255,255,255,.14);color:#fff;font-size:13px;font-weight:800}'+
/* kart */
'.sk-c{position:relative;width:118px;height:172px;border-radius:14px;overflow:hidden;box-sizing:border-box;color:#fff;font-weight:900;box-shadow:0 0 0 2px rgba(255,255,255,.95),0 12px 26px rgba(0,0,0,.5)}'+
'.sk-c:before{content:"";position:absolute;left:7px;top:7px;right:7px;bottom:7px;border-radius:10px;border:2px solid rgba(255,255,255,.42);z-index:1}'+
'.sk-c:after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:linear-gradient(125deg,rgba(255,255,255,.28) 0%,rgba(255,255,255,0) 38%);z-index:3;pointer-events:none}'+
'.sk-c.cr{background:linear-gradient(155deg,#ff7a7e 0%,#e23b43 46%,#a3152a 100%)}.sk-c.cy{background:linear-gradient(155deg,#ffe07a 0%,#f2b705 46%,#b27a00 100%)}.sk-c.cg{background:linear-gradient(155deg,#5fd896 0%,#27a05f 46%,#116637 100%)}.sk-c.cb{background:linear-gradient(155deg,#79b2ff 0%,#2f7fe8 46%,#174aa3 100%)}'+
'.sk-c.ck{background:linear-gradient(155deg,#3d3d52 0%,#1d1d2a 50%,#0b0b12 100%)}.sk-c.bk{background:linear-gradient(155deg,#2c3652 0%,#141a2c 58%,#0a0d18 100%)}'+
'.sk-dm{position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:18px;background:rgba(255,255,255,.95);transform:rotate(45deg);box-shadow:0 5px 12px rgba(0,0,0,.28);z-index:1}'+
'.sk-v{position:absolute;left:0;right:0;top:50%;height:70px;margin-top:-35px;display:flex;align-items:center;justify-content:center;font-size:56px;line-height:1;z-index:2;text-shadow:0 2px 0 rgba(0,0,0,.18)}.sk-v.sk-d2{font-size:44px;letter-spacing:-1px}.sk-v svg{width:50px;height:50px}'+
'.cr .sk-v{color:#d4303a}.cy .sk-v{color:#d99a00}.cg .sk-v{color:#1f8b51}.cb .sk-v{color:#2569cf}'+
'.sk-tl,.sk-br{position:absolute;font-size:20px;line-height:1;z-index:2;text-shadow:0 2px 0 rgba(0,0,0,.3)}.sk-tl{left:12px;top:11px}.sk-br{right:12px;bottom:11px;transform:rotate(180deg)}.sk-tl svg,.sk-br svg{width:19px;height:19px}'+
'.sk-wq{position:absolute;left:50%;top:50%;width:82px;height:82px;margin:-41px 0 0 -41px;border-radius:50%;background:conic-gradient(#e23b43 0 25%,#f2b705 0 50%,#27a05f 0 75%,#2f7fe8 0);box-shadow:0 0 0 4px #fff,0 6px 14px rgba(0,0,0,.45);z-index:2}'+
'.sk-p4{position:absolute;left:0;right:0;top:50%;margin-top:-26px;text-align:center;font-size:44px;line-height:52px;z-index:2;color:#fff;text-shadow:0 0 6px rgba(0,0,0,.9),0 2px 0 #000}'+
'.sk-c.pick-r{box-shadow:0 0 0 2px #fff,0 0 0 9px #e23b43,0 0 34px #e23b43,0 12px 26px rgba(0,0,0,.5)}.sk-c.pick-y{box-shadow:0 0 0 2px #fff,0 0 0 9px #f2b705,0 0 34px #f2b705,0 12px 26px rgba(0,0,0,.5)}.sk-c.pick-g{box-shadow:0 0 0 2px #fff,0 0 0 9px #27a05f,0 0 34px #27a05f,0 12px 26px rgba(0,0,0,.5)}.sk-c.pick-b{box-shadow:0 0 0 2px #fff,0 0 0 9px #2f7fe8,0 0 34px #2f7fe8,0 12px 26px rgba(0,0,0,.5)}'+
'.sk-band{position:absolute;left:-40%;right:-40%;top:50%;height:44px;margin-top:-22px;transform:rotate(-28deg);background:linear-gradient(90deg,#e23b43 0 25%,#f2b705 25% 50%,#27a05f 50% 75%,#2f7fe8 75% 100%);display:flex;align-items:center;justify-content:center;z-index:2;box-shadow:0 0 0 3px rgba(255,255,255,.85)}.sk-band b{font-size:13px;letter-spacing:2px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7)}'+
'.sk-c.xs{width:26px;height:36px;border-radius:5px;box-shadow:0 0 0 1.5px #fff}.sk-c.xs:before,.sk-c.xs .sk-tl,.sk-c.xs .sk-br{display:none}.sk-c.xs .sk-wq{width:18px;height:18px;margin:-9px 0 0 -9px;box-shadow:0 0 0 1.5px #fff}'+
'.sk-c.fm{width:48px;height:70px;border-radius:7px;box-shadow:0 0 0 1.5px #fff,0 6px 14px rgba(0,0,0,.5)}.sk-c.fm:before{left:3px;top:3px;right:3px;bottom:3px;border-radius:5px;border-width:1px}.sk-c.fm .sk-band{height:18px;margin-top:-9px;box-shadow:0 0 0 1.5px #fff}.sk-c.fm .sk-band b{display:none}.sk-c.fm .sk-dm{width:32px;height:32px;margin:-16px 0 0 -16px;border-radius:8px}.sk-c.fm .sk-v{font-size:22px}.sk-c.fm .sk-v svg{width:20px;height:20px}.sk-c.fm .sk-tl,.sk-c.fm .sk-br{display:none}.sk-c.fm .sk-wq{width:34px;height:34px;margin:-17px 0 0 -17px;box-shadow:0 0 0 2px #fff}.sk-c.fm .sk-p4{font-size:18px;margin-top:-11px;line-height:22px}'+
'.sk-mb{position:absolute;top:0;width:24px;height:34px;border-radius:5px;background:linear-gradient(155deg,#2c3652,#0f1424);box-shadow:0 0 0 1.5px #fff,0 3px 6px rgba(0,0,0,.45);overflow:hidden}.sk-mb:after{content:"";position:absolute;left:-10px;right:-10px;top:13px;height:8px;transform:rotate(-28deg);background:linear-gradient(90deg,#e23b43 0 25%,#f2b705 25% 50%,#27a05f 50% 75%,#2f7fe8 75%)}'+
'.sk-fan{position:relative;display:inline-block;height:34px}'+
/* masa öğeleri */
'.sk-deck,.sk-pile{position:absolute;width:118px;height:172px;margin:-86px 0 0 -59px}.sk-deck{transform:rotate(-6deg)}.sk-deck .sk-c{position:absolute;left:0;top:0;z-index:2}.sk-dk2{position:absolute;left:6px;top:6px;width:118px;height:172px;border-radius:14px;background:#0d1120;box-shadow:0 0 0 2px rgba(255,255,255,.7),0 12px 24px rgba(0,0,0,.5)}'+
'.sk-dkn{position:absolute;left:50%;top:-34px;transform:translateX(-50%);padding:2px 10px;border-radius:10px;background:rgba(0,0,0,.35);font-size:14px;color:#fff;font-weight:800;white-space:nowrap}.sk-deck.shuf .sk-c{animation:skshuf .3s ease-in-out 3}@keyframes skshuf{0%,100%{transform:none}30%{transform:translateX(-10px) rotate(-8deg)}70%{transform:translateX(10px) rotate(8deg)}}'+
'.sk-pile .sk-c{position:absolute;left:0;top:0;z-index:2;transform:rotate(4deg)}.sk-under{position:absolute;left:0;top:0;width:118px;height:172px;border-radius:14px;box-shadow:0 0 0 2px rgba(255,255,255,.8),0 8px 18px rgba(0,0,0,.35)}.sk-under.u1{transform:rotate(-14deg);background:linear-gradient(155deg,#5cb1ff,#2f7fe8)}.sk-under.u2{transform:rotate(16deg);background:linear-gradient(155deg,#4be08f,#27a05f)}'+
'.sk-stack{position:absolute;left:806px;top:296px;width:150px;height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle,#fff36b 0%,#ffb21a 48%,#ff3b3b 100%);clip-path:polygon(50.0% 0.0%,59.6% 14.3%,75.0% 6.7%,76.2% 23.8%,93.3% 25.0%,85.7% 40.4%,100.0% 50.0%,85.7% 59.6%,93.3% 75.0%,76.2% 76.2%,75.0% 93.3%,59.6% 85.7%,50.0% 100.0%,40.4% 85.7%,25.0% 93.3%,23.8% 76.2%,6.7% 75.0%,14.3% 59.6%,0.0% 50.0%,14.3% 40.4%,6.7% 25.0%,23.8% 23.8%,25.0% 6.7%,40.4% 14.3%);transform:rotate(-8deg)}.sk-stack b{font-size:50px;line-height:1;font-weight:900;color:#fff;text-shadow:0 3px 0 #a3001a,0 0 10px rgba(160,0,30,.7)}.sk-stack small{margin-top:2px;font-size:12px;font-weight:900;color:#7a0016;text-transform:uppercase;letter-spacing:1px}'+
'.sk-stack.hot{animation:skhot .45s ease-in-out infinite}@keyframes skhot{0%,100%{transform:rotate(-8deg) scale(1)}50%{transform:rotate(-2deg) scale(1.12)}}.sk-stack.pop{animation:skpop .55s cubic-bezier(.2,1.7,.4,1)}@keyframes skpop{from{transform:rotate(-40deg) scale(2)}to{transform:rotate(-8deg) scale(1)}}'+
'.sk-colr{position:absolute;transform:translateX(-50%) rotate(-3deg);padding:4px 16px;white-space:nowrap;border-radius:14px;box-shadow:0 0 0 3px #fff,0 6px 14px rgba(0,0,0,.35);font-size:16px;font-weight:900;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5);transition:background .4s}'+
'.sk-seat{position:absolute;width:150px;margin-left:-75px;margin-top:-76px;padding:8px 6px 9px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:3px;border-radius:24px;background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.07));box-shadow:inset 0 0 0 2px rgba(255,255,255,.22),0 12px 26px rgba(20,0,60,.4);transition:transform .25s,opacity .3s}.sk-seat.off{opacity:.45}'+
'.sk-seat.on{background:linear-gradient(180deg,rgba(255,226,90,.55),rgba(255,160,30,.25));box-shadow:inset 0 0 0 3px #ffe25a,0 0 34px rgba(255,220,80,.6),0 12px 26px rgba(20,0,60,.4);animation:skbob 1s ease-in-out infinite}@keyframes skbob{0%,100%{transform:translateY(0) scale(1.06)}50%{transform:translateY(-7px) scale(1.1)}}'+
'.sk-fanw{position:relative;height:36px;display:flex;align-items:flex-end;gap:6px}.sk-cnt{min-width:28px;height:28px;padding:0 7px;border-radius:14px;background:#fff;color:#2a0f5e;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;box-sizing:border-box;box-shadow:0 3px 0 rgba(0,0,0,.2)}.sk-cnt.one{background:#ffe25a;color:#5a0010;animation:skon .5s infinite}'+
'.sk-av{display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;font-weight:900;font-size:24px;color:#1a0f08;flex:none;background-image:radial-gradient(circle at 34% 28%,rgba(255,255,255,.6),rgba(255,255,255,0) 45%),linear-gradient(180deg,rgba(255,255,255,0),rgba(0,0,0,.18));box-shadow:0 0 0 3px #fff,0 5px 0 rgba(0,0,0,.22)}.sk-av.big{width:76px;height:76px;font-size:34px}'+
'.sk-nm{font-size:18px;font-weight:900;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 2px 0 rgba(0,0,0,.25)}.sk-sc{font-size:13px;color:#f3ecff;font-weight:800;padding:1px 9px;border-radius:8px;background:rgba(0,0,0,.22)}'+
'@keyframes skon{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}.sk-seat.nx{box-shadow:inset 0 0 0 2px rgba(255,255,255,.5),0 12px 26px rgba(20,0,60,.4)}'+
'.sk-turn{position:absolute;top:-18px;right:-12px;padding:3px 10px;border-radius:9px;background:#ff4d6d;color:#fff;font-style:normal;font-weight:900;font-size:14px;text-transform:uppercase;letter-spacing:1px;transform:rotate(10deg);box-shadow:0 0 0 2px #fff,0 4px 0 rgba(0,0,0,.25)}'+
'.sk-wone{position:absolute;left:-14px;top:22px;padding:3px 9px;border-radius:9px;background:#ffe25a;color:#5a0010;font-style:normal;font-weight:900;font-size:13px;transform:rotate(-10deg);box-shadow:0 0 0 2px #fff;animation:skon .6s infinite}'+
'.sk-info{position:absolute;left:0;right:0;top:488px;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}.sk-ti{display:flex;align-items:center;gap:10px;padding:5px 18px 5px 5px;border-radius:28px;background:#fff;color:#2a0f5e;font-size:19px;font-weight:900;box-shadow:0 5px 0 rgba(0,0,0,.2)}.sk-ti .sk-av{width:34px;height:34px;font-size:16px;box-shadow:none}.sk-ti span{color:#6b55a0;font-weight:700}.sk-info small{font-size:15px;font-weight:800;color:#fff;background:rgba(20,0,60,.45);padding:3px 12px;border-radius:12px}.sk-info small.sk-wait{background:#ff4d6d}'+
/* lobi */
'.sk-lobby{position:absolute;left:0;right:0;top:76px;bottom:80px}.sk-join{position:absolute;left:56px;top:0;width:300px;padding:20px 22px 18px;border-radius:26px;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 2px rgba(255,255,255,.22),0 18px 40px rgba(20,0,60,.45)}.sk-join h2{margin:0 0 14px;font-size:26px;font-weight:900}.sk-join p{margin:10px 0 0;color:#e7dcff;font-size:16px}'+
'.sk-qr{width:256px;height:256px;background:#fff;border-radius:22px;padding:14px;box-sizing:border-box;box-shadow:0 0 0 6px #ffd33d,0 0 0 12px #ff6b70,0 18px 40px rgba(0,0,0,.45)}.sk-qr svg{width:100%;height:100%}.sk-url{font-weight:800;color:#fff!important}'+
'.sk-code{font-size:58px;font-weight:900;letter-spacing:12px;line-height:1.1;background:linear-gradient(180deg,#fff6b0,#ffd33d 55%,#ff9a1a);-webkit-background-clip:text;background-clip:text;color:transparent}.sk-code.sm{font-size:40px}'+
'.sk-rules{position:absolute;left:400px;top:120px;width:460px;padding:22px 26px;border-radius:26px;background:#fff;color:#2a0f5e;box-shadow:0 14px 0 rgba(0,0,0,.15),0 24px 50px rgba(20,0,60,.45);transform:rotate(-1.5deg)}.sk-rules h3{margin:0 0 10px;font-size:22px;font-weight:900;color:#7a35d0}.sk-rules p{margin:9px 0 0;font-size:17px;line-height:1.4;color:#3a2470;font-weight:600}'+
'.sk-tgt{display:flex;align-items:center;gap:8px;margin-top:16px;padding-top:14px;border-top:2px dashed #e3d8ff}.sk-tgt span:first-child{font-size:17px;color:#7a35d0;font-weight:800;margin-right:6px}.sk-tgt b{padding:4px 12px;border-radius:10px;font-size:18px;color:#7a6aa8;background:#f1ebff}.sk-tgt b.sel{background:#ffd33d;color:#2a0f5e;box-shadow:0 3px 0 #d99a00}.sk-tgt .sk-k{margin-left:6px;background:#2a0f5e;color:#fff}'+
'.sk-plist{position:absolute;right:56px;top:0;width:300px;padding:16px 16px 6px;border-radius:26px;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 2px rgba(255,255,255,.22),0 18px 40px rgba(20,0,60,.45)}.sk-plist h3{margin:0 0 10px;padding-left:4px;font-size:20px;color:#e7dcff;font-weight:700}.sk-plist h3 b{color:#fff}'+
'.sk-pl{display:flex;align-items:center;gap:12px;height:46px;margin-bottom:7px;padding:0 10px;border-radius:16px;background:rgba(255,255,255,.14)}.sk-pl .sk-av{width:34px;height:34px;font-size:16px;box-shadow:0 0 0 2px #fff}.sk-pl b{font-size:18px;font-weight:800}.sk-pl.sk-empty{background:rgba(255,255,255,.05)}.sk-pl.sk-empty b{color:#a896d8;font-weight:600}.sk-pl.sk-empty .sk-av{background:rgba(255,255,255,.08)!important;box-shadow:inset 0 0 0 2px rgba(255,255,255,.18)}.sk-pl.off{opacity:.45}'+
'.sk-hint{position:absolute;left:64px;bottom:30px;display:flex;align-items:center;gap:10px;color:#efe6ff;font-size:17px;z-index:4}.sk-hint span:not(.sk-k){margin-right:14px}.sk-k{display:inline-block;padding:3px 10px;border-radius:7px;background:#fff;color:#2a0f5e;font-weight:900;font-size:14px}'+
'.sk-tvbtn{position:absolute;right:64px;bottom:26px;display:flex;align-items:center;gap:8px;padding:6px 14px 6px 8px;border-radius:12px;color:#efe6ff;font-size:16px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}.sk-tvbtn.sel{color:#2a0f5e;background:#fff;box-shadow:0 0 0 3px #ffd33d,0 0 20px rgba(255,211,61,.5)}.sk-tvbtn.sel .sk-k{background:#2a0f5e;color:#fff}'+
'.sk-msg{position:absolute;left:0;right:0;top:250px;display:flex;flex-direction:column;align-items:center;gap:18px}.sk-msg b{font-size:30px;font-weight:800}'+
/* el sonu */
'.sk-over{position:absolute;left:0;top:0;right:0;bottom:0;z-index:5;background:rgba(30,8,80,.88);display:flex;flex-direction:column;align-items:center;padding-top:92px;box-sizing:border-box;animation:skfade .5s}@keyframes skfade{from{opacity:0}to{opacity:1}}'+
'.sk-win{display:flex;align-items:center;gap:20px;animation:skwin .7s cubic-bezier(.2,1.6,.4,1)}@keyframes skwin{from{transform:scale(.3) rotate(-10deg)}to{transform:none}}.sk-win div{display:flex;flex-direction:column}.sk-w1{font-size:18px;color:#e7dcff;font-weight:800;text-transform:uppercase;letter-spacing:2px}.sk-win b{font-size:46px;font-weight:900;line-height:1.1}.sk-win em{font-style:normal;font-size:56px;font-weight:900;margin-left:16px;background:linear-gradient(180deg,#fff6b0,#ffd33d 60%,#ff9a1a);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'.sk-board{margin-top:28px;display:flex;flex-direction:column;gap:8px;width:780px}.sk-row{position:relative;display:flex;align-items:center;gap:14px;height:52px;padding:0 18px;border-radius:18px;background:rgba(255,255,255,.12)}.sk-row.first{background:linear-gradient(90deg,rgba(255,211,61,.45),rgba(255,211,61,.1));box-shadow:inset 0 0 0 3px #ffd33d}'+
'.sk-row .sk-av{width:34px;height:34px;font-size:16px;box-shadow:0 0 0 2px #fff}.sk-row b{width:150px;font-size:20px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sk-bar{flex:1;height:14px;border-radius:7px;background:rgba(255,255,255,.14);overflow:hidden}.sk-bar i{display:block;height:100%;border-radius:7px}.sk-row em{font-style:normal;width:56px;text-align:right;font-size:24px;font-weight:900;color:#ffd33d}.sk-row small{width:150px;text-align:right;font-size:14px;color:#e7dcff}.sk-row small.sk-wtag{color:#ffd33d;font-weight:900}.sk-pos{font-size:20px;font-weight:900;color:#e7dcff;width:20px}'+
'.sk-hint.c{position:static;margin-top:26px}'+
/* menü, kod girişi */
'.sk-conf{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:6}.sk-conf>div{background:linear-gradient(180deg,#4a1a9e,#2a0f6e);box-shadow:inset 0 0 0 2px #7a4ad8,0 20px 50px rgba(0,0,0,.6);border-radius:22px;padding:30px 40px;text-align:center}.sk-conf h3{margin:0 0 16px;font-size:28px}.sk-conf p{display:flex;gap:10px;align-items:center;justify-content:center;color:#e7dcff;font-size:18px;margin:0}'+
'.sk-menu{display:flex;gap:12px;justify-content:center;margin:0 0 20px}.sk-mi{padding:12px 20px;border-radius:14px;background:rgba(255,255,255,.08);font-size:20px;font-weight:700}.sk-mi.sel{background:#f4efe6;color:#2a0f5e;box-shadow:0 0 0 3px #f5c518}'+
'.sk-entry{min-width:520px}.sk-esub{margin:-8px 0 18px!important;font-size:17px}.sk-cbs{display:flex;justify-content:center;gap:16px;margin:0 0 20px}.sk-cb{display:flex;flex-direction:column;align-items:center;width:78px;padding:6px 0;border-radius:16px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(255,255,255,.3)}.sk-cb b{font-size:50px;font-weight:800;line-height:1.1}.sk-cb i{font-style:normal;font-size:14px;color:transparent}.sk-cb.sel{background:rgba(245,197,24,.16);box-shadow:inset 0 0 0 3px #f5c518,0 0 22px rgba(245,197,24,.35)}.sk-cb.sel i{color:#f5c518}.sk-eerr{color:#ff8a7a!important;margin:0 0 14px!important;font-size:17px}'+
/* animasyon katmanı */
'.sk-fly{position:absolute;left:0;top:0;margin:-86px 0 0 -59px;will-change:transform}.sk-fly.m{margin:-35px 0 0 -24px}.sk-fly.burst{transition-timing-function:cubic-bezier(.1,.6,.3,1)!important}'+
'.sk-pop{position:absolute;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);animation:skpopin 1.5s ease-out forwards;white-space:nowrap}@keyframes skpopin{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}14%{opacity:1;transform:translate(-50%,-50%) scale(1.12)}24%{transform:translate(-50%,-50%) scale(1)}78%{opacity:1}100%{opacity:0;transform:translate(-50%,-64%) scale(1)}}'+
'.sk-stamp svg{width:92px;height:92px;padding:8px;border-radius:50%;background:#fff;color:#ff3b55;box-shadow:0 0 0 4px #ff3b55,0 8px 0 rgba(0,0,0,.25)}.sk-stamp b,.sk-rev b,.sk-tag b{margin-top:6px;padding:4px 14px;border-radius:12px;background:#fff;color:#2a0f5e;font-size:19px;font-weight:900;box-shadow:0 4px 0 rgba(0,0,0,.25);transform:rotate(-4deg)}'+
'.sk-rev svg{width:130px;height:130px;padding:14px;border-radius:50%;background:#fff;color:#7a35d0;box-shadow:0 0 0 6px #ffd33d,0 0 40px rgba(255,211,61,.7),0 10px 0 rgba(0,0,0,.25);animation:skrev 1.2s cubic-bezier(.3,.8,.3,1)}.sk-rev.ccw svg{animation-name:skrevb}@keyframes skrev{from{transform:rotate(-200deg) scale(.5)}to{transform:rotate(0) scale(1)}}@keyframes skrevb{from{transform:rotate(200deg) scale(.5)}to{transform:rotate(0) scale(1)}}'+
'.sk-plus b{font-size:64px;font-weight:900;color:#fff;text-shadow:0 0 18px rgba(255,80,100,.9),0 4px 0 #7a0c1c}.sk-plus.hot b{color:#ffe3e6}.sk-plus.wide b{font-size:26px;padding:4px 14px;border-radius:12px;background:#b3142b;text-shadow:none}.sk-plus small{font-size:40px;font-weight:900;color:#fff;text-shadow:0 0 14px rgba(255,80,100,.9)}'+
'.sk-one b{font-size:34px;font-weight:900;padding:6px 18px;border-radius:16px;background:linear-gradient(180deg,#ffe27a,#f5c518);color:#1a1204;box-shadow:0 0 30px rgba(245,197,24,.8);transform:rotate(-4deg)}'+
'.sk-rip i{display:block;width:120px;height:120px;border-radius:50%;border:10px solid #fff;animation:skrip 1.1s ease-out forwards}@keyframes skrip{from{transform:scale(.6);opacity:1}to{transform:scale(4.6);opacity:0}}.sk-rip{animation:none}'+
'.sk-cname b{padding:5px 16px;border-radius:12px;color:#fff;font-size:20px;font-weight:900;box-shadow:0 0 0 2px #fff,0 8px 18px rgba(0,0,0,.5);text-shadow:0 1px 2px rgba(0,0,0,.5)}';

CSS+='#sk-bg{position:absolute;left:0;top:0;right:0;bottom:0;background:#3a1898 url(__IMG__bg.webp) center/cover no-repeat}'+
'#sk-glow{position:absolute;left:215px;top:178px;width:850px;height:376px;border-radius:50%;transition:background .6s}'+
'#sk-ring{position:absolute;left:0;top:0;width:1280px;height:720px;pointer-events:none;transition:opacity .4s}.sk-rt{position:absolute;left:340px;top:62px;width:600px;height:600px;transform:scaleY(.45)}.sk-rk,.sk-rs{width:100%;height:100%}.sk-rs{animation:skspin 14s linear infinite}.sk-rs.ccw{animation-direction:reverse}.sk-rs img{display:block;width:100%;height:100%;opacity:.92}.sk-rs.ccw img{transform:scaleX(-1)}'+
'.sk-rk.kr{animation:skkick 1.1s cubic-bezier(.2,.7,.3,1)}.sk-rk.kl{animation:skkickl 1.1s cubic-bezier(.2,.7,.3,1)}@keyframes skkick{from{transform:rotate(0)}to{transform:rotate(360deg)}}@keyframes skkickl{from{transform:rotate(0)}to{transform:rotate(-360deg)}}'+
'#sk-pc{position:absolute;left:0;top:0;width:1280px;height:720px;pointer-events:none;z-index:2}'+
'#rkart.shake #sk-ui,#rkart.shake #sk-bg{animation:skshk .5s ease-out}@keyframes skshk{0%,100%{transform:none}15%{transform:translate(-9px,5px)}30%{transform:translate(8px,-6px)}45%{transform:translate(-6px,4px)}60%{transform:translate(5px,-3px)}80%{transform:translate(-2px,1px)}}'+
'.sk-c{background-color:transparent!important;background-size:104.5% 104.5%!important;background-position:center!important;background-repeat:no-repeat!important;box-shadow:0 12px 24px rgba(20,0,60,.5)!important}.sk-c:before,.sk-c:after{display:none!important}'+
'.sk-c.cr{background-image:url(__IMG__card_r.webp)!important}.sk-c.cy{background-image:url(__IMG__card_y.webp)!important}.sk-c.cg{background-image:url(__IMG__card_g.webp)!important}.sk-c.cb{background-image:url(__IMG__card_b.webp)!important}.sk-c.ck{background-image:url(__IMG__card_w.webp)!important}.sk-c.bk{background-image:url(__IMG__card_k.webp)!important}'+
'.sk-c.pick-r{box-shadow:0 0 0 4px #e23b43,0 0 30px #e23b43,0 12px 24px rgba(20,0,60,.5)!important}.sk-c.pick-y{box-shadow:0 0 0 4px #f2b705,0 0 30px #f2b705,0 12px 24px rgba(20,0,60,.5)!important}.sk-c.pick-g{box-shadow:0 0 0 4px #27a05f,0 0 30px #27a05f,0 12px 24px rgba(20,0,60,.5)!important}.sk-c.pick-b{box-shadow:0 0 0 4px #2f7fe8,0 0 30px #2f7fe8,0 12px 24px rgba(20,0,60,.5)!important}'+
'.sk-v{text-shadow:0 1px 0 rgba(255,255,255,.9),0 -1px 0 rgba(0,0,0,.18)!important;font-size:52px!important}.sk-v.sk-d2{font-size:40px!important}.sk-tl,.sk-br{text-shadow:0 1px 2px rgba(0,0,0,.55)!important}.sk-tl{left:13px!important;top:12px!important}.sk-br{right:13px!important;bottom:12px!important}.sk-p4{font-size:40px!important;text-shadow:0 0 8px rgba(0,0,0,.95),0 2px 0 #000!important}'+
'.sk-mb{background:url(__IMG__card_k.webp) center/104.5% 104.5% no-repeat!important;box-shadow:0 3px 6px rgba(0,0,0,.45)!important}.sk-mb:after{display:none!important}.sk-under.u1,.sk-under.u2{background:url(__IMG__card_w.webp) center/104.5% 104.5% no-repeat!important;box-shadow:0 8px 18px rgba(0,0,0,.35)!important}.sk-under.u2{background-image:url(__IMG__card_b.webp)!important}.sk-dk2{background:url(__IMG__card_k.webp) center/104.5% 104.5% no-repeat!important;box-shadow:0 12px 24px rgba(0,0,0,.45)!important}';

var api={on:false,
 open:function(env){E=env;if(api.on)return;api.on=true;IMG=(E.base||'')+'kart/';
  if(!$('#rkart-css')){var st=document.createElement('style');st.id='rkart-css';st.textContent=CSS.split('__IMG__').join(IMG);document.head.appendChild(st)}
  ['card_r','card_y','card_g','card_b','card_w','card_k','bg','ring','star_r','star_y','star_g','star_b'].forEach(function(n){var im=new Image();im.src=IMG+n+'.webp'});
  var el=document.createElement('div');el.id='rkart';el.innerHTML='<div id="sk-bg"></div><div id="sk-glow"></div><div id="sk-ring" data-d=""></div><div id="sk-ui"></div><canvas id="sk-pc" width="1280" height="720"></canvas><div id="sk-fx"></div>';(document.getElementById('stage')||document.body).appendChild(el);
  G={room:newRoom(),P:[],ph:'lobby',ev:[],evi:0,tk:0,seq:0,qr:'',pend:1,dir:1,tvs:{},tg:500};S=null;FX.seen=0;FX.hold=null;
  /* oda kodu açık başka bir oyunda kullanılıyorsa yenisi seçilir */
  var me=G,tries=0;function pick(){if(G!==me)return;if(!(E.url&&E.key)||tries>=6)return ready();
   RPC(E.url,E.key,'ragnar_game_get',{p_room:G.room,p_v:0}).then(function(r){if(G!==me)return;var x=r&&r[0]&&r[0].state,busy=x&&x.s&&x.s.ph&&x.s.ph!=='closed';if(busy){G.room=newRoom();tries++;pick()}else ready()},function(){ready()})}
  function ready(){if(G!==me)return;G.pend=0;
   try{E.needQR(function(){if(G!==me)return;try{G.qr=E.qrSvg(PURL+G.room)}catch(e){G.qr=''}render()})}catch(e){}
   if(E.url&&E.key)G.rt=NET(E.url,E.key,G.room,onMsg,function(s,d){if(s==='err')E.log('warn','Oyun: canlı bağlantı hatası',{oyun:'kart',ayrinti:d||''});if(s==='nodb')E.log('warn','Oyun: yedek bağlantı yok',{oyun:'kart',ayrinti:d||''});var n=$('#sk-net');if(n)n.className=G&&G.rt&&G.rt.ok?'ok':'bad';if(s==='ok')publish()});
   E.log('info','Oyun açıldı',{oyun:'kart',oda:G.room});commit();setTimeout(function(){if(G&&G.rt&&!G.mirror)E.log('info','Oyun bağlantısı',{oyun:'kart',yol:G.rt.mode||'yok'})},9000)}
  G.iv=setInterval(tick,1000);commit();pick()},
 close:function(){if(!api.on)return;api.on=false;if(G){clearInterval(G.iv);try{if(G.rt&&G.mirror)G.rt.close();else if(G.rt){G.rt.pub({t:'st',s:{ph:'closed'}});var r=G.rt;setTimeout(function(){r.close()},400)}}catch(e){}}G=null;S=null;var el=$('#rkart');if(el)el.remove();if(E&&E.onClose)E.onClose()},
 key:function(kc){if(!G)return;var ok=kc===13,bk=kc===10009||kc===461||kc===27||kc===8;ac();
  if(G.menu){var mn=G.mirror?2:3;if(kc===37||kc===38){G.menu.i=(G.menu.i+mn-1)%mn;render()}else if(kc===39||kc===40){G.menu.i=(G.menu.i+1)%mn;render()}else if(ok){var i=G.menu.i;G.menu=null;if(i===0)render();else if(i===mn-1)api.close();else{E.log('info','Oyun baştan başlatıldı',{oyun:'kart'});startGame()}}else if(bk){G.menu=null;render()}return}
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
   if(kc===37||kc===39){var ti=TGS.indexOf(G.tg);ti=Math.max(0,Math.min(TGS.length-1,ti+(kc===39?1:-1)));if(TGS[ti]!==G.tg){G.tg=TGS[ti];commit()}return}
   if(ok&&G.lf){G.entry={c:['A','A','A','A'],i:0};render();return}if(ok&&G.P.length>=2)startGame();else if(bk){if(G.lf){G.lf=0;render()}else api.close()}return}
  if(ph==='end'){if(ok)toLobby();else if(bk)api.close();return}
  if(ph==='hand'){if(ok)startHand();else if(bk){G.menu={i:0};render()}return}
  if(ph==='play'&&ok&&G.wait)return forceSkip();
  if(bk){G.menu={i:0};render()}},
 /* test için */
 _g:function(){return G},_s:function(){return S},_msg:function(m){onMsg(m)},_ma:function(s){mApply(s)},_can:canPlay,_build:build
};
window.RKART=api;
})();
