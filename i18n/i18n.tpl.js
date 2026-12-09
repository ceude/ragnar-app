/*I18N-BEGIN*/
const I18N=(()=>{
const DICT=/*DICT*/{};
const LW=/[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]+/g,LC=/[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]/;
const PAT={en:[[/Şu an: /g,'Now: '],[/(\d) sn\b/g,'$1 s'],[/\bSürüm /g,'Version '],[/(\d+) film\b/g,'$1 movies'],[/(\d+) dizi\b/g,'$1 series'],[/(\d+) kanal\b/g,'$1 channels'],[/(\d+)\. Sezon/g,'Season $1'],[/(\d+)\. Bölüm/g,'Episode $1'],[/\bSezon (\d+)/g,'Season $1'],[/\bBölüm (\d+)/g,'Episode $1'],[/(\d+) Sezon\b/g,'$1 seasons'],[/(\d+) Bölüm\b/g,'$1 episodes'],[/(\d+) dakika/g,'$1 min'],[/(\d+) gün kaldı/g,'$1 days left'],[/(\d+) dk kaldı/g,'$1 min left'],[/(\d+) gün önce/g,'$1 days ago'],[/(\d+) dk önce/g,'$1 min ago'],[/(\d+) sa önce/g,'$1 h ago'],[/(\d+) saniye/g,'$1 s'],[/Abonelik (.+) tarihine kadar, (\d+) days left\./,'Subscription valid until $1, $2 days left.']]};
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
