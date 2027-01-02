/* RAGNAR · Elmas Avı (TV tarafı)
   Yalnız gizli özellikleri açık TV'lerde Ambiyans sayfasından açılır. Telefonlar cudlabs.com/ragnar/oyun/?r=ODA ile katılır.
   Haberleşme: Supabase Realtime yayını (broadcast), tablo yok. TV oyunun hakemidir; telefonlar yalnız karar gönderir.
   Kurallar (klasik mağara kartı oyunu): 5 tur; 15 hazine kartı, 5 tehlike türünden 3'er kart, her tur desteye bir kalıntı eklenir.
   Aynı tehlike bir turda ikinci kez gelirse mağara çöker, içeridekiler o tur taşıdıklarını kaybeder ve o tehlikeden bir kart oyundan çıkar.
   Kampa dönenler yoldaki artan elmasları eşit paylaşır; kalıntıyı yalnız o el tek başına dönen alır (ilk üç kalıntı 5, sonrakiler 10).
   Chromium 85 uyumlu yazıldı (?. ?? .at( yok). */
(function(){
'use strict';
var E=null;                                   /* uygulamadan gelen yardımcılar */
var TREAS=[1,2,3,4,5,5,7,7,9,11,11,13,14,15,17];
var HZ=['orumcek','yilan','ates','kaya','mumya'];
var HZN={orumcek:'Örümcekler',yilan:'Yılanlar',ates:'Ateş',kaya:'Kaya düşmesi',mumya:'Mumya'};
var COLS=['#e5484d','#3e8ef7','#30a46c','#f5c518','#a46be0','#f7862a'];
var ROUNDS=5,MAXP=6,LOST_MS=25000;
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};

/* ---------- çizimler: telefon sayfasıyla (cudlabs-site/ragnar/oyun) aynı özgün SVG semboller; TV'de filtre yok, derinlik degradelerle ---------- */
/* Elmas Avı çizimleri: tek bir gizli SVG'de semboller. TV (game.js) ve telefon sayfası aynı çizimleri kullanır.
   Filtre (bulanıklık) yok: TV'lerde ağır. Derinlik yalnız degradeler, yüzeyler ve parlamalarla veriliyor. */
var EG_DEFS='<svg id="eg-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>'+
/* ---- elmas degradeleri ---- */
'<linearGradient id="egR1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2cc"/><stop offset="1" stop-color="#ff4662"/></linearGradient>'+
'<linearGradient id="egR2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6d85"/><stop offset="1" stop-color="#c3102d"/></linearGradient>'+
'<linearGradient id="egR3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2243f"/><stop offset="1" stop-color="#6e0717"/></linearGradient>'+
'<linearGradient id="egR4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8102a"/><stop offset="1" stop-color="#4a040e"/></linearGradient>'+
'<linearGradient id="egR5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8ea0"/><stop offset="1" stop-color="#d11a38"/></linearGradient>'+
'<linearGradient id="egD1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d6ecff"/></linearGradient>'+
'<linearGradient id="egD2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef8ff"/><stop offset="1" stop-color="#9cc8ee"/></linearGradient>'+
'<linearGradient id="egD3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4e0f8"/><stop offset="1" stop-color="#5f93c9"/></linearGradient>'+
'<linearGradient id="egD4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fb9e2"/><stop offset="1" stop-color="#3c6ea6"/></linearGradient>'+
'<linearGradient id="egD5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9f5ff"/></linearGradient>'+
'<radialGradient id="egGlowR" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff3a58" stop-opacity=".45"/><stop offset="1" stop-color="#ff3a58" stop-opacity="0"/></radialGradient>'+
'<radialGradient id="egGlowD" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfe8ff" stop-opacity=".55"/><stop offset="1" stop-color="#cfe8ff" stop-opacity="0"/></radialGradient>'+
/* ---- tehlike, kalıntı, meşale, çadır degradeleri ---- */
'<radialGradient id="egSpB" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#4b4b52"/><stop offset=".55" stop-color="#17171b"/><stop offset="1" stop-color="#050507"/></radialGradient>'+
'<linearGradient id="egSn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a6e36c"/><stop offset=".5" stop-color="#4f9e2e"/><stop offset="1" stop-color="#1f5212"/></linearGradient>'+
'<linearGradient id="egSnH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9bdc63"/><stop offset="1" stop-color="#2d6b1b"/></linearGradient>'+
'<linearGradient id="egF1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a2a"/><stop offset="1" stop-color="#b3200c"/></linearGradient>'+
'<linearGradient id="egF2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc23a"/><stop offset="1" stop-color="#ff6a1a"/></linearGradient>'+
'<linearGradient id="egF3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffd84a"/></linearGradient>'+
'<linearGradient id="egWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#4a2a12"/></linearGradient>'+
'<radialGradient id="egRock" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c9c0b2"/><stop offset=".6" stop-color="#7d756a"/><stop offset="1" stop-color="#3e3932"/></radialGradient>'+
'<linearGradient id="egMum" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8a478"/><stop offset=".45" stop-color="#f3e8cc"/><stop offset="1" stop-color="#a8956a"/></linearGradient>'+
'<radialGradient id="egEye" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6b0"/><stop offset=".5" stop-color="#ffc21a"/><stop offset="1" stop-color="#ffc21a" stop-opacity="0"/></radialGradient>'+
'<radialGradient id="egGold" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff4b8"/><stop offset=".45" stop-color="#eab63a"/><stop offset="1" stop-color="#8a5806"/></radialGradient>'+
'<linearGradient id="egGoldL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#b57b12"/></linearGradient>'+
'<radialGradient id="egTq" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#b8fff2"/><stop offset="1" stop-color="#138a7a"/></radialGradient>'+
'<linearGradient id="egTent" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3fa27a"/><stop offset=".5" stop-color="#2a7f5e"/><stop offset="1" stop-color="#14503a"/></linearGradient>'+
'<radialGradient id="egFireGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb43a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></radialGradient>'+
/* ---- kırmızı elmas (1) ---- */
'<symbol id="eg-red" viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="48" ry="46" fill="url(#egGlowR)"/><ellipse cx="50" cy="91" rx="26" ry="4" fill="#000" opacity=".35"/>'+
'<g stroke="#ffd6dd" stroke-opacity=".45" stroke-width=".9" stroke-linejoin="round">'+
'<polygon points="6,40 30,18 22,40" fill="url(#egR1)"/><polygon points="30,18 38,40 22,40" fill="url(#egR2)"/><polygon points="30,18 70,18 62,40 38,40" fill="url(#egR5)"/><polygon points="70,18 78,40 62,40" fill="url(#egR2)"/><polygon points="70,18 94,40 78,40" fill="url(#egR3)"/>'+
'<polygon points="6,40 22,40 50,86" fill="url(#egR3)"/><polygon points="22,40 38,40 50,86" fill="url(#egR5)"/><polygon points="38,40 62,40 50,86" fill="url(#egR4)"/><polygon points="62,40 78,40 50,86" fill="url(#egR2)"/><polygon points="78,40 94,40 50,86" fill="url(#egR4)"/></g>'+
'<polygon points="33,20 52,20 46,30 36,30" fill="#fff" opacity=".55"/><polygon points="25,42 34,42 46,74" fill="#fff" opacity=".22"/>'+
'<path d="M28 14l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6z" fill="#fff"/></symbol>'+
/* ---- beyaz elmas (5 kırmızı) ---- */
'<symbol id="eg-white" viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="48" ry="46" fill="url(#egGlowD)"/><ellipse cx="50" cy="92" rx="28" ry="4" fill="#000" opacity=".3"/>'+
'<g stroke="#ffffff" stroke-opacity=".6" stroke-width=".9" stroke-linejoin="round">'+
'<polygon points="4,38 26,14 17,38" fill="url(#egD1)"/><polygon points="26,14 34,38 17,38" fill="url(#egD2)"/><polygon points="26,14 50,14 42,26" fill="url(#egD5)"/><polygon points="50,14 74,14 58,26" fill="url(#egD1)"/><polygon points="26,14 42,26 34,38" fill="url(#egD1)"/><polygon points="42,26 58,26 66,38 34,38" fill="url(#egD5)"/><polygon points="50,14 58,26 42,26" fill="url(#egD2)"/><polygon points="74,14 66,38 58,26" fill="url(#egD3)"/><polygon points="74,14 83,38 66,38" fill="url(#egD2)"/><polygon points="74,14 96,38 83,38" fill="url(#egD3)"/>'+
'<polygon points="4,38 17,38 50,88" fill="url(#egD2)"/><polygon points="17,38 34,38 50,88" fill="url(#egD4)"/><polygon points="34,38 50,38 50,88" fill="url(#egD1)"/><polygon points="50,38 66,38 50,88" fill="url(#egD3)"/><polygon points="66,38 83,38 50,88" fill="url(#egD4)"/><polygon points="83,38 96,38 50,88" fill="url(#egD3)"/></g>'+
'<polygon points="36,39 44,39 49,70" fill="#ffe7a3" opacity=".55"/><polygon points="58,39 64,39 52,72" fill="#bdf3ff" opacity=".6"/><polygon points="30,16 48,16 42,24" fill="#fff" opacity=".9"/>'+
'<path d="M24 8l2 6.4 6.4 2-6.4 2-2 6.4-2-6.4-6.4-2 6.4-2z" fill="#fff"/><path d="M80 44l1.2 3.6 3.6 1.2-3.6 1.2-1.2 3.6-1.2-3.6-3.6-1.2 3.6-1.2z" fill="#fff" opacity=".85"/></symbol>'+
/* ---- örümcek ---- */
'<symbol id="eg-orumcek" viewBox="0 0 100 100"><g stroke="#ffffff" stroke-opacity=".28" stroke-width=".8" fill="none"><path d="M50 2V98M2 50H98M14 14 86 86M86 14 14 86"/><polygon points="50,14 75,25 86,50 75,75 50,86 25,75 14,50 25,25"/><polygon points="50,26 67,33 74,50 67,67 50,74 33,67 26,50 33,33"/></g>'+
'<g stroke="#0b0b0e" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M44 48Q30 36 20 40T8 30"/><path d="M43 54Q28 50 18 56T6 56"/><path d="M44 60Q32 66 24 76T14 86"/><path d="M46 64Q40 76 36 88"/><path d="M56 48Q70 36 80 40T92 30"/><path d="M57 54Q72 50 82 56T94 56"/><path d="M56 60Q68 66 76 76T86 86"/><path d="M54 64Q60 76 64 88"/></g>'+
'<ellipse cx="50" cy="66" rx="14" ry="17" fill="url(#egSpB)"/><path d="M50 56l5 8-5 8-5-8z" fill="#e0213f"/><circle cx="50" cy="44" r="10" fill="url(#egSpB)"/>'+
'<circle cx="46" cy="41" r="2.2" fill="#ff3b3b"/><circle cx="54" cy="41" r="2.2" fill="#ff3b3b"/><circle cx="45.4" cy="40.3" r=".8" fill="#fff"/><circle cx="53.4" cy="40.3" r=".8" fill="#fff"/><ellipse cx="44" cy="60" rx="4" ry="6" fill="#fff" opacity=".18"/></symbol>'+
/* ---- yılan ---- */
'<symbol id="eg-yilan" viewBox="0 0 100 100"><ellipse cx="50" cy="88" rx="34" ry="6" fill="#000" opacity=".25"/>'+
'<path d="M22 80c-14-4-10-22 8-22h30c16 0 18-18 2-20-10-1-14 6-12 12" stroke="#173d0d" stroke-width="15" fill="none" stroke-linecap="round"/>'+
'<path d="M22 80c-14-4-10-22 8-22h30c16 0 18-18 2-20-10-1-14 6-12 12" stroke="url(#egSn)" stroke-width="12" fill="none" stroke-linecap="round"/>'+
'<path d="M22 80c-14-4-10-22 8-22h30c16 0 18-18 2-20-10-1-14 6-12 12" stroke="#d9f5a8" stroke-opacity=".5" stroke-width="3" stroke-dasharray="2 5" fill="none" stroke-linecap="round"/>'+
'<path d="M44 46c-6-12 0-24 12-24s16 10 12 18c-3 6-12 8-18 6z" fill="url(#egSnH)" stroke="#173d0d" stroke-width="1.5"/>'+
'<ellipse cx="60" cy="30" rx="4.2" ry="3.6" fill="#ffe14a"/><ellipse cx="60.4" cy="30" rx="1" ry="3" fill="#111"/><path d="M71 38l9 2-9 2M80 40l4-3M80 40l4 3" stroke="#e5303b" stroke-width="1.6" fill="none" stroke-linecap="round"/>'+
'<path d="M50 26c3-3 8-4 12-2" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/></symbol>'+
/* ---- ateş ---- */
'<symbol id="eg-ates" viewBox="0 0 100 100"><circle cx="50" cy="60" r="44" fill="url(#egFireGlow)"/>'+
'<path d="M50 4c12 14 22 24 20 42 10-6 10-18 8-24 12 14 14 34 4 48-6 9-18 16-32 16s-26-7-32-16c-10-14-6-30 4-40 0 8 4 12 8 14-2-16 8-28 20-40z" fill="url(#egF1)"/>'+
'<path d="M50 30c8 9 14 17 12 28 6-3 7-10 6-14 7 9 7 20 1 28-4 6-11 10-19 10s-15-4-19-10c-6-9-3-18 3-24 0 5 2 8 5 9-1-11 5-19 11-27z" fill="url(#egF2)"/>'+
'<path d="M50 54c5 6 8 11 6 18-2 5-4 8-6 8s-5-3-6-8c-2-5 1-9 3-12 0 2 1 3 2 3 0-3 0-6 1-9z" fill="url(#egF3)"/>'+
'<rect x="20" y="84" width="60" height="8" rx="4" fill="url(#egWood)" transform="rotate(-8 50 88)"/><rect x="20" y="84" width="60" height="8" rx="4" fill="url(#egWood)" transform="rotate(8 50 88)"/>'+
'<circle cx="28" cy="30" r="1.6" fill="#ffd84a"/><circle cx="74" cy="20" r="1.3" fill="#ffb02e"/><circle cx="66" cy="8" r="1" fill="#ffd84a"/></symbol>'+
/* ---- kaya düşmesi ---- */
'<symbol id="eg-kaya" viewBox="0 0 100 100"><ellipse cx="50" cy="92" rx="44" ry="6" fill="#000" opacity=".3"/>'+
'<ellipse cx="30" cy="80" rx="22" ry="12" fill="#cbbfa8" opacity=".25"/><ellipse cx="72" cy="82" rx="20" ry="10" fill="#cbbfa8" opacity=".2"/>'+
'<path d="M8 90l6-20 16-8 14 6 6 22z" fill="url(#egRock)"/><path d="M46 90l4-24 18-10 20 8 6 26z" fill="url(#egRock)"/>'+
'<path d="M34 40l10-12 16 2 6 14-10 12-18-2z" fill="url(#egRock)"/><path d="M62 12l8-4 8 4 0 10-8 4-8-4z" fill="url(#egRock)"/><path d="M18 20l6-3 5 4-2 6-7 1z" fill="url(#egRock)"/>'+
'<g stroke="#2a2620" stroke-width="1.4" fill="none" opacity=".6"><path d="M58 64l6 8-2 10M20 74l6 6M44 36l6 6 6-2"/></g>'+
'<g stroke="#e8dcc6" stroke-width="1.6" stroke-linecap="round" opacity=".55"><path d="M50 30v-8M70 30v-6M26 34v-6"/></g></symbol>'+
/* ---- mumya ---- */
'<symbol id="eg-mumya" viewBox="0 0 100 100"><ellipse cx="50" cy="94" rx="26" ry="4" fill="#000" opacity=".3"/>'+
'<path d="M26 46c-8 0-18-2-22-6M74 46c8 0 18-2 22-6" stroke="#cdbb90" stroke-width="9" stroke-linecap="round" fill="none"/>'+
'<path d="M26 46c-8 0-18-2-22-6M74 46c8 0 18-2 22-6" stroke="#8d7a52" stroke-width="1.4" stroke-dasharray="3 4" fill="none"/>'+
'<rect x="28" y="8" width="44" height="86" rx="20" fill="url(#egMum)"/>'+
'<g stroke="#8d7a52" stroke-width="1.6" fill="none" opacity=".8"><path d="M28 24l44 6M28 36l44-4M28 50l44 7M28 62l44-5M28 74l44 6M30 86l40-4"/></g>'+
'<g stroke="#fff8e6" stroke-width="1.4" fill="none" opacity=".6"><path d="M30 27l40 6M30 53l40 7M30 77l40 6"/></g>'+
'<rect x="34" y="18" width="32" height="10" rx="5" fill="#1a150d"/><circle cx="42" cy="23" r="5" fill="url(#egEye)"/><circle cx="58" cy="23" r="5" fill="url(#egEye)"/></symbol>'+
/* ---- kalıntı (altın put) ---- */
'<symbol id="eg-relic" viewBox="0 0 100 100"><g fill="#ffe08a" opacity=".22"><polygon points="50,50 44,0 56,0"/><polygon points="50,50 100,44 100,56"/><polygon points="50,50 0,44 0,56"/><polygon points="50,50 85,8 92,15"/><polygon points="50,50 15,8 8,15"/></g>'+
'<ellipse cx="50" cy="92" rx="26" ry="4" fill="#000" opacity=".35"/>'+
'<path d="M30 14h40l-5 14H35z" fill="url(#egGoldL)" stroke="#7a4d06" stroke-width="1"/><circle cx="50" cy="44" r="19" fill="url(#egGold)" stroke="#7a4d06" stroke-width="1"/>'+
'<ellipse cx="43" cy="41" rx="4" ry="3.2" fill="url(#egTq)"/><ellipse cx="57" cy="41" rx="4" ry="3.2" fill="url(#egTq)"/><path d="M41 52q9 6 18 0" stroke="#6a3f04" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
'<path d="M32 66h36l6 24H26z" fill="url(#egGoldL)" stroke="#7a4d06" stroke-width="1"/><path d="M40 66v24M60 66v24" stroke="#7a4d06" stroke-width="1" opacity=".6"/><ellipse cx="42" cy="36" rx="5" ry="3" fill="#fff" opacity=".5"/></symbol>'+
/* ---- meşale ---- */
'<symbol id="eg-torch" viewBox="0 0 100 100"><circle cx="50" cy="30" r="30" fill="url(#egFireGlow)"/>'+
'<path d="M44 46h12l-4 50h-4z" fill="url(#egWood)"/><path d="M40 40h20l-2 10H42z" fill="#5b3a1b"/><path d="M40 44h20M41 48h18" stroke="#c9a06a" stroke-width="1.4"/>'+
'<path d="M50 2c9 9 14 16 12 26-1 6-6 12-12 12s-11-6-12-12c-1-8 4-12 7-16 1 5 3 7 5 7 0-6-1-11 0-17z" fill="url(#egF1)"/>'+
'<path d="M50 14c5 5 8 10 6 16-1 4-3 6-6 6s-5-2-6-6c-1-4 1-7 3-9 0 3 1 4 2 4 0-3 0-6 1-11z" fill="url(#egF2)"/><path d="M50 26c2 3 3 5 2 8-1 2-1 3-2 3s-2-1-2-3c-1-3 1-5 2-8z" fill="url(#egF3)"/></symbol>'+
/* ---- kamp çadırı ---- */
'<symbol id="eg-tent" viewBox="0 0 100 100"><circle cx="80" cy="80" r="18" fill="url(#egFireGlow)"/>'+
'<path d="M50 10 8 86h84z" fill="url(#egTent)"/><path d="M50 10 34 86h32z" fill="#0f3d2c"/><path d="M50 44 41 86h18z" fill="#04140e"/><path d="M50 10v4" stroke="#c9a06a" stroke-width="3"/>'+
'<path d="M50 10 8 86" stroke="#7fd1ad" stroke-width="1.6" opacity=".6"/><path d="M4 86h92" stroke="#6b4a2a" stroke-width="4" stroke-linecap="round"/>'+
'<path d="M80 74c3 3 4 5 3 8-1 2-2 3-3 3s-2-1-3-3c-1-3 1-5 3-8z" fill="url(#egF2)"/></symbol>'+
/* ---- kart sırtı deseni ---- */
'<pattern id="egLat" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M8 0L16 8L8 16L0 8Z" fill="none" stroke="#c9a45a" stroke-opacity=".22" stroke-width="1"/></pattern>'+
'<symbol id="eg-back" viewBox="0 0 100 140"><rect width="100" height="140" fill="url(#egLat)"/><rect x="8" y="8" width="84" height="124" rx="8" fill="none" stroke="#c9a45a" stroke-opacity=".55" stroke-width="1.4"/>'+
'<circle cx="50" cy="70" r="24" fill="#1c140b" stroke="#c9a45a" stroke-width="1.6"/></symbol>'+
'</defs></svg>';
/* 3B çizimler (Blender ile render edildi): game/*.webp. Karşılığı olmayanlar için SVG sembol */
var IMGB='',IMGF={red:'gem_red',white:'gem_white',orumcek:'spider',yilan:'snake',ates:'fire',kaya:'rocks',mumya:'mummy',relic:'relic',torch:'torch',tent:'tent',pile:'pile'};
function egUse(id,cls){if(IMGF[id])return '<img class="eg-im '+(cls||'')+'" src="'+IMGB+IMGF[id]+'.webp" alt="">';return '<svg class="'+(cls||'')+'" viewBox="0 0 100 100"><use href="#eg-'+id+'"/></svg>'}

function gi(id){return '<i class="eg-gi">'+egUse(id)+'</i>'}
function gems(n,big){n=Math.max(0,n|0);var w=Math.floor(n/5),r=n%5,h='';
 if(!n)return '<span class="eg-g0">0</span>';
 if(w>5)h+='<span class="eg-gm">'+egUse('white')+'<b>×'+w+'</b></span>';else for(var i=0;i<w;i++)h+=gi('white');
 for(var j=0;j<r;j++)h+=gi('red');
 return '<span class="eg-gs'+(big?' big':'')+'">'+h+'</span>'}
function relicVal(c){if(c.gone)return c.val||0;var n=G&&G.relicsTaken||0,P=G?G.path:[];for(var i=0;i<P.length;i++){var x=P[i];if(x.k==='a'&&!x.gone){n++;if(x===c)break}}return n<=3?5:10}
function rsum(a){var t=0;(a||[]).forEach(function(v){t+=v});return t}
function relics(a){return a&&a.length?'<span class="eg-rcs">'+a.map(function(v){return '<span class="eg-rc">'+egUse('relic')+'<span class="eg-rcv">'+v+'</span></span>'}).join('')+'</span>':''}
function avatar(p,cls){return '<span class="eg-av '+(cls||'')+'" style="background-color:'+COLS[p.c]+'">'+esc((p.n||'?').trim().charAt(0).toLocaleUpperCase('tr'))+'</span>'}
function cardHTML(c,big){var B=big?' big':'';
 if(!c)return '<div class="eg-card eg-bk'+B+'"><svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><use href="#eg-back"/></svg><img class="eg-bkgem" src="'+IMGB+'gem_white.webp" alt=""></div>';
 if(c.k==='t')return '<div class="eg-card eg-t'+B+'"><b class="eg-num">'+c.v+'</b><div class="eg-pile">'+egUse('pile')+'</div>'+(c.rem?'<span class="eg-rem"><i class="eg-gi">'+egUse('red')+'</i><b>'+c.rem+'</b></span>':'')+'</div>';
 if(c.k==='a')return '<div class="eg-card eg-a'+B+(c.gone?' gone':'')+'">'+(relicVal(c)?'<span class="eg-rv"><i class="eg-gi">'+egUse('red')+'</i><b>'+relicVal(c)+'</b></span>':'')+'<div class="eg-art">'+egUse('relic')+'</div><div class="eg-name">Kalıntı</div></div>';
 return '<div class="eg-card eg-h eg-'+c.h+B+(c.boom?' boom':'')+'"><div class="eg-art">'+egUse(c.h)+'</div><div class="eg-name">'+HZN[c.h]+'</div></div>'}

/* ---------- ses: kısa, sentezlenmiş (dosya yok) ---------- */
var AC=null;function ac(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC}
function tone(f,t0,d,type,g){var a=ac();if(!a)return;var o=a.createOscillator(),v=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,a.currentTime+t0);v.gain.setValueAtTime(0.0001,a.currentTime+t0);v.gain.exponentialRampToValueAtTime(g||0.3,a.currentTime+t0+0.015);v.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+t0+d);o.connect(v);v.connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+d+0.05)}
var SND={
 beat:function(n){for(var i=0;i<n;i++){tone(58,i*0.62,0.22,'sine',0.55);tone(52,i*0.62+0.2,0.2,'sine',0.4)}},
 flip:function(){tone(660,0,0.12,'triangle',0.25);tone(990,0.06,0.18,'triangle',0.2)},
 gem:function(){tone(1320,0,0.1,'sine',0.18);tone(1760,0.07,0.14,'sine',0.14)},
 warn:function(){tone(220,0,0.35,'sawtooth',0.12);tone(207,0.18,0.4,'sawtooth',0.1)},
 boom:function(){var a=ac();if(!a)return;var n=a.sampleRate*1.2,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);var s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=420;g.gain.value=0.9;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start();tone(44,0,1,'sine',0.6)},
 camp:function(){tone(523,0,0.16,'sine',0.2);tone(659,0.12,0.2,'sine',0.18);tone(784,0.24,0.28,'sine',0.16)}
};

/* ---------- Supabase Realtime yayını: en küçük Phoenix istemcisi ---------- */
function RTC(url,key,room,onMsg,onSt){
 var wsu=url.replace(/^http/,'ws').replace(/\/+$/,'')+'/realtime/v1/websocket?apikey='+encodeURIComponent(key)+'&vsn=1.0.0',topic='realtime:rg-elmas-'+room;   /* telefonla aynı kanal adı */
 var ws=null,ref=0,jref=null,hb=null,alive=false,closed=false,retry=0,last=null;
 function send(o){try{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))}catch(e){}}
 function later(){if(closed)return;setTimeout(open,Math.min(8000,700*Math.pow(2,retry++)))}
 function open(){if(closed)return;try{ws=new WebSocket(wsu)}catch(e){onSt('err','ws');return later()}
  ws.onopen=function(){retry=0;jref=String(++ref);var pl={config:{broadcast:{self:false,ack:false},presence:{key:''},postgres_changes:[],private:false}};if(/^eyJ/.test(key))pl.access_token=key;send({topic:topic,event:'phx_join',payload:pl,ref:jref,join_ref:jref});clearInterval(hb);hb=setInterval(function(){send({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)})},25000)};
  ws.onmessage=function(ev){var m;try{m=JSON.parse(ev.data)}catch(e){return}
   if(m.event==='phx_reply'&&m.ref===jref){if(m.payload&&m.payload.status==='ok'){alive=true;onSt('ok');if(last){var l=last;last=null;pub(l)}}else{onSt('err',JSON.stringify(m.payload||{}).slice(0,160))}}
   else if(m.event==='broadcast'&&m.payload&&m.payload.event==='m'){try{onMsg(m.payload.payload)}catch(e){}}
   else if(m.event==='phx_error'||m.event==='phx_close'){alive=false;onSt('err',m.event)}};
  ws.onclose=function(){alive=false;clearInterval(hb);if(!closed){onSt('off');later()}};ws.onerror=function(){}}
 function pub(p){if(!alive){last=p;return}send({topic:topic,event:'broadcast',payload:{type:'broadcast',event:'m',payload:p},ref:String(++ref),join_ref:jref})}
 open();
 return {pub:pub,close:function(){closed=true;clearInterval(hb);try{if(ws)ws.close()}catch(e){}},get ok(){return alive}}}

/* TV iki yoldan birden haberleşir: canlı yayın (anlık) ve Supabase fonksiyonları (yedek, ~0,7 sn gecikmeli).
   Telefonlar mesajlarını iki yoldan da gönderir; aynı mesaj iki kez gelirse mid ile ayıklanır */
function RPC(url,key,fn,body){var c=window.AbortController?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},8000);var h={apikey:key,'Content-Type':'application/json'};if(/^eyJ/.test(key))h.Authorization='Bearer '+key;
 return fetch(url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:h,body:JSON.stringify(body),signal:c?c.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);return r.status===204?null:r.json()},function(e){clearTimeout(t);throw e})}
function NET(url,key,room,onMsg,onSt){var closed=false,seen={},seenQ=[],st={rt:false,db:false},after=null,fail=0,dbDead=false;
 function uniq(m){if(!m||!m.mid)return true;if(seen[m.mid])return false;seen[m.mid]=1;seenQ.push(m.mid);if(seenQ.length>400)delete seen[seenQ.shift()];return true}
 function emit(){onSt(st.rt||st.db?'ok':'off')}
 var rt=RTC(url,key,room,function(m){if(uniq(m))onMsg(m)},function(s,d){st.rt=s==='ok';if(s==='err')onSt('err',d);emit()});
 function rpc(fn,body){return RPC(url,key,fn,body)}
 function loop(){if(closed||dbDead)return;rpc('ragnar_game_inbox',{p_room:room,p_after:after||0}).then(function(rows){rows=rows||[];fail=0;if(!st.db){st.db=true;emit()}
   if(after===null){after=rows.length?rows[rows.length-1].id:0}else rows.forEach(function(r){after=Math.max(after,r.id);var b=r.body||{};if(!b.pid)b.pid=r.pid;if(uniq(b))onMsg(b)});setTimeout(loop,650)},
  function(e){fail++;if(st.db){st.db=false;emit()}if(!after&&fail>=3){dbDead=true;onSt('nodb',String(e&&e.message||e));return}setTimeout(loop,2500)})}
 rpc('ragnar_game_clean',{}).then(function(){},function(){}).then(loop);
 var pend=null,busy=false;function put(s){pend=s;if(busy||dbDead)return;busy=true;var x=pend;pend=null;rpc('ragnar_game_put',{p_room:room,p_state:x}).then(function(){},function(){}).then(function(){busy=false;if(pend)put(pend)})}
 return {pub:function(m){rt.pub(m);if(m&&m.t==='st')put(m)},close:function(){closed=true;rt.close()},get ok(){return st.rt||st.db},get mode(){return (st.rt?'rt':'')+(st.db?'+db':'')}}}

/* İkinci ekran: başka bir TV'deki oyunu izler. Durumu yalnızca okur (canlı yayın + yedek okuma), oyuna yazmaz.
   Ana TV kaç ekranın bağlı olduğunu görsün diye 5 sn'de bir "buradayım" der */
function WATCH(url,key,room,tvid,onSt){var closed=false,lastRt=0,lastSt=0,v=0,q=-1,hb=null;
 function take(m){if(!m||m.t!=='st'||!m.s)return;if(m.s.ph!=='closed'&&typeof m.q==='number'){if(m.q<=q)return;q=m.q}lastSt=Date.now();onSt(m.s)}
 var rt=RTC(url,key,room,function(m){if(m&&m.t==='st'){lastRt=Date.now();take(m)}},function(){});
 function poll(){if(closed)return;if(Date.now()-lastRt>2500)RPC(url,key,'ragnar_game_get',{p_room:room,p_v:v}).then(function(r){if(r&&r[0]){v=r[0].v;take(r[0].state)}},function(){});setTimeout(poll,700)}
 function send(m){m.g='elmas';m.pid=tvid;m.mid=tvid+'-'+Date.now();rt.pub(m);RPC(url,key,'ragnar_game_send',{p_room:room,p_pid:tvid,p_body:m}).then(function(){},function(){})}
 poll();send({t:'tv',hello:1});hb=setInterval(function(){send({t:'tv'})},5000);
 return {close:function(){closed=true;clearInterval(hb);rt.close()},get ok(){return Date.now()-lastSt<12000},get heard(){return lastSt>0},pub:function(){}}}

/* ---------- oyun durumu ---------- */
var G=null;
function newRoom(){var A='ABCDEFGHJKLMNPRSTUVYZ',s='';for(var i=0;i<4;i++)s+=A.charAt(Math.floor(Math.random()*A.length));return s}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function inCave(){return G.P.filter(function(p){return p.inC})}
function byId(id){for(var i=0;i<G.P.length;i++)if(G.P[i].id===id)return G.P[i];return null}

function pubState(){if(!G||!G.rt||G.mirror)return;var rev=G.ph==='reveal'||G.ph==='draw'||G.ph==='round'||G.ph==='end';
 G.seq=(G.seq||0)+1;G.rt.pub({t:'st',q:G.seq,s:{g:'elmas',ph:G.ph,r:G.r,R:ROUNDS,room:G.room,
  P:G.P.map(function(p){return {id:p.id,n:p.n,c:p.c,i:p.inC?1:0,cy:p.cy,tn:p.tn,rl:p.rl.length,rv:p.rl,d:p.dec?1:0,ch:rev&&p.shown?p.shown:'',lo:p.lost||0,rc:p.rc||0,rr:p.rr||[],au:p.auto?1:0,of:p.off?1:0,on:(Date.now()-p.seen<LOST_MS)?1:0}}),
  path:G.path.map(function(c){return c.k==='t'?{k:'t',v:c.v,m:c.rem,s:c.sh||0}:c.k==='a'?{k:'a',g:c.gone?1:0,v:relicVal(c)}:{k:'h',h:c.h,b:c.boom?1:0}}),
  ev:G.ev||'',rm:G.removed||{},rank:G.ph==='end'?G.rank:null,
  x:{mi:G.mines,se:G.seen||{},rt:G.relicsTaken||0,'in':G.intro?1:0,w:G.wait?1:0,lw:G.lastWhy||'',su:G.sus||0,gk:G.gid||0}}})}

function tvCount(){var n=0,now=Date.now();Object.keys(G.tvs||{}).forEach(function(k){if(now-G.tvs[k]<15000)n++});return n}
function onMsg(m){if(!G||!m||!m.pid)return;if(m.g&&m.g!=='elmas')return;   /* başka bir oyunun telefonu */
 var p=byId(m.pid);if(p)p.seen=Date.now();
 if(m.t==='tv'){G.tvs=G.tvs||{};var nw=!G.tvs[m.pid]||Date.now()-G.tvs[m.pid]>15000;G.tvs[m.pid]=Date.now();if(nw){E.log('info','Oyun: ikinci ekran bağlandı',{oyun:'elmas'});draw()}if(nw||m.hello)pubState();return}
 if(m.t==='hello'||m.t==='hb'){if(m.t==='hello')pubState();return}
 if(m.t==='join'&&G.ph==='lobby'){var nm=String(m.name||'').replace(/\s+/g,' ').trim().slice(0,14)||'Oyuncu';
  if(!p){if(G.P.length>=MAXP)return pubState();p={id:m.pid,n:nm,c:-1,seen:Date.now(),inC:false,cy:0,tn:0,rl:[],dec:null,shown:''};G.P.push(p)}
  p.n=nm;var want=+m.col,taken=G.P.filter(function(x){return x!==p}).map(function(x){return x.c});
  if(!(want>=0&&want<COLS.length)||taken.indexOf(want)>=0){want=-1;for(var i=0;i<COLS.length;i++)if(taken.indexOf(i)<0){want=i;break}}
  p.c=want;E.log('info','Oyun: oyuncu katıldı',{oyun:'elmas',oyuncu:nm,sayi:G.P.length});mapDraw();draw();return pubState()}
 if(m.t==='leave'&&G.ph==='lobby'&&p){G.P.splice(G.P.indexOf(p),1);mapDraw();draw();return pubState()}
 if(m.t==='dec'&&G.ph==='turn'&&p&&p.inC&&(m.d==='g'||m.d==='c')){if(m.k&&m.k!==G.r+'-'+G.path.length)return;p.dec=m.d;p.auto=0;draw();pubState();checkAll()}}

function checkAll(){if(!G||G.ph!=='turn')return;var C=inCave();if(C.length&&C.every(function(p){return p.dec}))setTimeout(function(){if(G&&G.ph==='turn'&&inCave().every(function(p){return p.dec}))reveal()},700)}

function restart(){if(!G)return;clearTimeout(G.t);var st=$('#eg-stage');if(st)st.className='';G.P.forEach(function(p){p.tn=0;p.rl=[];p.cy=0;p.inC=false;p.dec=null;p.shown='';p.lost=0;p.rc=0;p.rr=[];p.auto=0});E.log('info','Oyun baştan başlatıldı',{oyun:'elmas'});startGame()}
function startGame(){G.gid=(G.gid||0)+1;G.mines=['idle','idle','idle','idle','idle'];G.r=0;G.removed={};G.relicAdded=0;G.relicInDeck=0;G.relicsTaken=0;G.P.forEach(function(p){p.tn=0;p.rl=[];p.cy=0});E.log('info','Oyun başladı',{oyun:'elmas',oyuncu:G.P.length});startRound()}
function startRound(){G.r++;G.path=[];G.seen={};G.ev='';
 if(G.relicAdded<ROUNDS){G.relicAdded++;G.relicInDeck++}
 var d=TREAS.map(function(v){return {k:'t',v:v}});HZ.forEach(function(h){for(var i=0;i<3-(G.removed[h]||0);i++)d.push({k:'h',h:h})});for(var i=0;i<G.relicInDeck;i++)d.push({k:'a'});G.deck=shuffle(d);
 G.P.forEach(function(p){p.inC=true;p.cy=0;p.dec=null;p.shown='';p.rc=0;p.rr=[];p.auto=0});G.ph='draw';G.intro=1;
 G.mines[G.r-1]='active';var st=$('#eg-stage');if(st)st.className='';mapDraw();mapFocus(null);draw();pubState();
 clearTimeout(G.t);G.t=setTimeout(function(){if(!G)return;mapFocus(G.r-1);SND.flip();G.t=setTimeout(function(){if(!G)return;G.intro=0;draw();suspense(1)},1500)},1100)}

/* gerilim: kart sırtı titrer, kalp atışı; sonra kart açılır */
function suspense(beats){var st=$('#eg-stage');if(st){st.innerHTML=cardHTML(null,true);st.className='on shake'}SND.beat(beats);G.sus=beats;pubState();clearTimeout(G.t);G.t=setTimeout(flipCard,beats*620+250)}
function flipCard(){if(!G)return;G.sus=0;var c=G.deck.pop();if(!c){return endRound('')}var C=inCave(),n=C.length;
 if(c.k==='t'){var share=Math.floor(c.v/n);c.rem=c.v-share*n;c.sh=share;c.n=n;C.forEach(function(p){p.cy+=share});G.ev=share?'gem':'gem0';G.evs=share}
 else if(c.k==='a'){G.relicInDeck--;G.ev='relic'}
 else{if(G.seen[c.h]){c.boom=1;G.path.push(c);G.removed[c.h]=(G.removed[c.h]||0)+1;G.ev='boom';G.evh=c.h;showStage(c);SND.boom();draw();pubState();
   E.log('info','Oyun: mağara çöktü',{oyun:'elmas',tur:G.r,tehlike:c.h});clearTimeout(G.t);G.t=setTimeout(function(){endRound('boom')},2600);return}
  G.seen[c.h]=1;G.ev='warn';G.evh=c.h}
 G.path.push(c);showStage(c);if(c.k==='t')SND.gem();else if(c.k==='a')SND.flip();else SND.warn();
 G.ph='turn';G.P.forEach(function(p){p.dec=null;p.shown=''});G.tt=Date.now();G.wait=false;draw();pubState()}
function showStage(c){var st=$('#eg-stage');if(!st)return;st.innerHTML=cardHTML(c,true)+(c.k==='t'?'<div class="eg-split"><div><small>Kişi başı</small><b>'+(c.sh||0)+'</b></div><div><small>Kartta kalan</small><b>'+(c.rem||0)+'</b></div></div>':'');st.className='on pop';SND.flip();clearTimeout(G.st);G.st=setTimeout(function(){var s=$('#eg-stage');if(s&&G&&s.className.indexOf('shake')<0&&!c.boom)s.className=''},1500)}

/* herkes karar verdi: kararlar birlikte açılır, dönenler paylaşır, kalan varsa sıradaki kart */
function reveal(){var C=inCave(),L=C.filter(function(p){return p.dec==='c'});G.ph='reveal';C.forEach(function(p){p.shown=p.dec});draw();pubState();SND.flip();
 clearTimeout(G.t);G.t=setTimeout(function(){
  if(L.length){var pool=0;G.path.forEach(function(c){if(c.k==='t')pool+=c.rem||0});var sh=Math.floor(pool/L.length),take=sh*L.length;
   G.path.forEach(function(c){if(c.k==='t'&&take>0){var x=Math.min(c.rem||0,take);c.rem-=x;take-=x}});
   var rel=0,rv=[];if(L.length===1)G.path.forEach(function(c){if(c.k==='a'&&!c.gone){c.gone=1;G.relicsTaken++;var v=G.relicsTaken<=3?5:10;c.val=v;L[0].rl.push(v);rv.push(v);rel+=v}});
   L.forEach(function(p){p.rr=L.length===1?rv:[];p.rc=p.cy+sh+(L.length===1?rel:0);p.tn+=p.rc;p.cy=0;p.inC=false});SND.camp();
   E.log('info','Oyun: kampa dönüş',{oyun:'elmas',tur:G.r,donen:L.map(function(p){return p.n}).join(','),pay:sh,kalinti:rel})}
  G.P.forEach(function(p){p.shown=''});draw();pubState();
  if(!inCave().length){clearTimeout(G.t);G.t=setTimeout(function(){endRound('')},1400);return}
  G.ph='draw';draw();pubState();clearTimeout(G.t);G.t=setTimeout(function(){suspense(3)},L.length?1300:500)},2200)}

function endRound(why){clearTimeout(G.t);G.sus=0;G.path.forEach(function(c){if(c.k==='a'&&!c.gone)c.gone=1});
 G.P.forEach(function(p){if(p.inC){p.lost=why==='boom'?p.cy:0;if(why!=='boom'){p.tn+=p.cy;p.rc=p.cy}p.cy=0;p.inC=false}else p.lost=0});
 G.lastWhy=why;G.ph='round';G.ev=why==='boom'?'boom':'';
 if(G.r>=ROUNDS){G.rank=G.P.slice().sort(function(a,b){return b.tn-a.tn||b.rl.length-a.rl.length}).map(function(p){return {id:p.id,n:p.n,c:p.c,tn:p.tn,rl:p.rl.slice()}});G.ph='end';
  E.log('info','Oyun bitti',{oyun:'elmas',kazanan:G.rank[0]&&G.rank[0].n,puan:G.rank[0]&&G.rank[0].tn})}
 var s2=$('#eg-stage');if(s2)s2.className='';var mi=G.r-1;mapFocus(null);draw();pubState();
 clearTimeout(G.t);G.t=setTimeout(function(){if(!G)return;G.mines[mi]=why==='boom'?'boom':'done';mapDraw(mi);if(why==='boom')SND.boom();else SND.camp();pubState()},1500)}

/* bağlantısı kopan oyuncu oyunu kilitlemesin: 25 sn görünmezse kampa döner */
function tick(){if(!G)return;if(G.mirror)return mTick();var now=Date.now();
 if(G.tvs&&now-(G.tvc||0)>5000){G.tvc=now;var tn=tvCount();if(tn!==G.tvn){G.tvn=tn;draw()}}
 /* kimse otomatik karar vermiş sayılmaz. 20 sn beklenince TV kimin kaldığını gösterir; istenirse OK ile o oyuncular kampa döner */
 if(G.ph==='turn'){var w=now-(G.tt||now)>20000&&inCave().some(function(p){return !p.dec});if(w!==!!G.wait){G.wait=w;draw()}
  var ch=false;G.P.forEach(function(p){var off=now-p.seen>15000;if(!!p.off!==off){p.off=off;ch=true}});if(ch)draw()}
 if(now-(G.lp||0)>4500){G.lp=now;pubState()}var s=$('#eg-net');if(s){s.className=G.rt&&G.rt.ok?'ok':'bad'}
 if(G.ph==='lobby'){var ch2=false;G.P.forEach(function(p){var on=now-p.seen<LOST_MS;if(!!p.off!==!on){p.off=!on;ch2=true}});if(ch2)draw()}}


/* ---------- ikinci ekran: başka TV'deki oyunu aynen gösterir ---------- */
var CODEA='ABCDEFGHJKLMNPRSTUVYZ';
function inGame(){return ['draw','turn','reveal','round','end'].indexOf(G.ph)>=0}
function startWatch(code){if(!G)return;var old=G;clearTimeout(old.t);clearTimeout(old.st);
 if(!old.mirror&&old.rt){try{old.rt.pub({t:'st',s:{ph:'closed'}})}catch(e){}var r0=old.rt;setTimeout(function(){r0.close()},400)}else if(old.rt)old.rt.close();
 var st=$('#eg-stage');if(st){st.className='';st.innerHTML=''}
 G={mirror:true,room:code,P:[],ph:'link',path:[],seen:{},r:0,qr:'',mines:['idle','idle','idle','idle','idle'],iv:old.iv,linkAt:Date.now(),tvid:'tv-'+Math.random().toString(36).slice(2,10),prevS:null};
 var url='https://cudlabs.com/ragnar/oyun/?r='+code;try{E.needQR(function(){if(!G||G.room!==code)return;try{G.qr=E.qrSvg(url)}catch(e){G.qr=''}draw()})}catch(e){}
 if(E.url&&E.key)G.rt=WATCH(E.url,E.key,code,G.tvid,mApply);
 E.log('info','Oyun: ikinci ekran olarak bağlanıyor',{oyun:'elmas',oda:code});mapDraw();mapFocus(null);draw()}
function mTick(){var now=Date.now();var s=$('#eg-net');if(s)s.className=G.rt&&G.rt.ok?'ok':'bad';
 if(G.ph==='link'&&!G.nf&&now-G.linkAt>10000&&!(G.rt&&G.rt.heard)){G.nf=1;E.log('warn','Oyun: ikinci ekran odayı bulamadı',{oyun:'elmas',oda:G.room});draw()}}
function mApply(s){if(!G||!G.mirror)return;var prev=G.prevS,px=prev&&prev.x||{},x=s.x||{};
 if(s.ph==='closed'){if(G.ph==='gone')return;G.prevS=null;G.ph='gone';clearTimeout(G.t);var st0=$('#eg-stage');if(st0)st0.className='';mapFocus(null);draw();return}
 if(s.g&&s.g!=='elmas'){if(G.ph!=='wrong'){G.ph='wrong';G.prevS=null;draw()}return}
 G.prevS=s;G.nf=0;
 G.ph=s.ph;G.r=s.r||0;G.ev=s.ev||'';G.rank=s.rank||[];G.removed=s.rm||{};G.seen=x.se||{};G.relicsTaken=x.rt||0;G.intro=x['in']?1:0;G.wait=!!x.w;G.lastWhy=x.lw||'';
 G.P=(s.P||[]).map(function(p){return {id:p.id,n:p.n,c:p.c,inC:!!p.i,cy:p.cy||0,tn:p.tn||0,rl:p.rv||[],dec:p.d?'x':null,shown:p.ch||'',lost:p.lo||0,rc:p.rc||0,rr:p.rr||[],auto:p.au,off:p.of||(p.on===0&&s.ph==='lobby')}});
 G.path=(s.path||[]).map(function(c){return c.k==='t'?{k:'t',v:c.v,rem:c.m||0,sh:c.s||0}:c.k==='a'?{k:'a',gone:c.g?1:0,val:c.g?c.v:0}:{k:'h',h:c.h,boom:c.b?1:0}});
 var stg=$('#eg-stage'),newGame=!prev||px.gk!==x.gk||prev.r!==s.r||prev.ph==='lobby';
 if(s.ph==='lobby'){clearTimeout(G.t);G.anim=0;G.mines=['idle','idle','idle','idle','idle'];if(stg)stg.className='';mapDraw();mapFocus(null);draw();return}
 if(newGame&&(s.ph==='draw'||s.ph==='turn'||s.ph==='reveal')){clearTimeout(G.t);G.anim=0;G.mines=(x.mi||G.mines).slice();if(stg)stg.className='';mapDraw();
  if(prev&&x['in']){mapFocus(null);var rr=G.r;G.t=setTimeout(function(){if(G&&G.mirror&&G.r===rr){mapFocus(rr-1);SND.flip()}},1100)}else mapFocus(G.r-1)}
 else if(!prev){G.mines=(x.mi||G.mines).slice();mapDraw();mapFocus(null)}
 if(prev&&!newGame&&px['in']&&!x['in'])mapFocus(G.r-1);
 if(x.su&&!px.su&&stg){stg.innerHTML=cardHTML(null,true);stg.className='on shake';SND.beat(x.su)}
 if(prev&&!newGame&&(s.path||[]).length>(prev.path||[]).length){var c=G.path[G.path.length-1];showStage(c);if(c.k==='t')SND.gem();else if(c.k==='a')SND.flip();else if(c.boom)SND.boom();else SND.warn()}
 if(prev&&prev.ph!=='reveal'&&s.ph==='reveal')SND.flip();
 if(prev&&!newGame&&(s.ph==='draw'||s.ph==='turn'||s.ph==='reveal')){var a=(prev.P||[]).filter(function(p){return p.i}).length,b=(s.P||[]).filter(function(p){return p.i}).length;if(b<a&&b>0)SND.camp()}
 var ended=(s.ph==='round'||s.ph==='end');
 if(ended&&prev&&prev.ph!=='round'&&prev.ph!=='end'){var mi=G.r-1,why=G.lastWhy;if(stg)stg.className='';mapFocus(null);G.anim=1;clearTimeout(G.t);
  G.t=setTimeout(function(){if(!G||!G.mirror)return;G.anim=0;G.mines[mi]=why==='boom'?'boom':'done';mapDraw(mi);if(why==='boom')SND.boom();else SND.camp()},1500)}
 else if(ended&&!prev)mapFocus(null);
 if(!G.anim&&x.mi&&JSON.stringify(x.mi)!==JSON.stringify(G.mines)&&!(prev&&newGame&&x['in'])){G.mines=x.mi.slice();mapDraw()}
 draw()}

/* ---------- harita: üstten görünüm, beşgenin köşelerinde 5 maden, ortada kamp ----------
   Her tur o turun madenine yakınlaşılır; tur bitince uzaklaşılır ve maden kapanır (çöktüyse moloz, bittiyse tahta). */
var MCX=640,MCY=290,MR=194,MS=2.2;
function mpt(i){var a=(-90+i*72)*Math.PI/180;return {x:MCX+MR*Math.cos(a),y:MCY+MR*Math.sin(a),a:a}}
function rnd(seed){var x=seed;return function(){x=(x*16807)%2147483647;return (x-1)/2147483646}}
function mineSVG(i,st,anim){var p=mpt(i),deg=Math.round(p.a*180/Math.PI)+90,r=rnd(101+i*7),h='';
 h+='<g transform="translate('+p.x.toFixed(1)+','+p.y.toFixed(1)+') rotate('+deg+')" class="eg-mine m-'+st+'">';
 if(st==='active')h+='<circle r="78" fill="none" stroke="#f5c518" stroke-width="3" class="eg-mpulse"/><circle r="70" fill="url(#egMglow)"/>';
 for(var k=0;k<14;k++){var a=k/14*Math.PI*2+r()*.3,d=50+r()*16,rx=10+r()*9,ry=7+r()*6;if(Math.abs(Math.sin(a))<.35&&Math.cos(a)<0)continue;h+='<ellipse cx="'+(Math.cos(a)*d).toFixed(1)+'" cy="'+(Math.sin(a)*d*.8).toFixed(1)+'" rx="'+rx.toFixed(1)+'" ry="'+ry.toFixed(1)+'" fill="url(#egMrock)" transform="rotate('+Math.round(r()*180)+' '+(Math.cos(a)*d).toFixed(1)+' '+(Math.sin(a)*d*.8).toFixed(1)+')"/>'}
 h+='<g stroke="#5a4226" stroke-width="3"><path d="M-9 -34V-120M9 -34V-120"/></g><g stroke="#3a2a16" stroke-width="4">';for(var y=-40;y>-120;y-=11)h+='<path d="M-14 '+y+'H14"/>';h+='</g>';
 h+='<ellipse cx="0" cy="0" rx="42" ry="32" fill="url(#egMhole)"/>';
 h+='<rect x="-50" y="-40" width="100" height="11" rx="2" fill="url(#egMwood)"/><rect x="-50" y="-40" width="11" height="34" rx="2" fill="url(#egMwood)"/><rect x="39" y="-40" width="11" height="34" rx="2" fill="url(#egMwood)"/>';
 if(st==='active'||st==='idle')h+='<circle cx="-44" cy="-50" r="'+(st==='active'?14:8)+'" fill="url(#egMlamp)"/><circle cx="-44" cy="-50" r="3.2" fill="#ffd36a"/>';
 if(st==='boom'){h+='<g class="'+(anim?'eg-mfall':'')+'">';var r2=rnd(999+i);for(var q=0;q<16;q++){var ax=(r2()-.5)*80,ay=(r2()-.5)*56,s2=9+r2()*12;h+='<polygon points="'+[0,1,2,3,4].map(function(t){var aa=t/5*Math.PI*2+r2()*.4,dd=s2*(.7+r2()*.5);return (ax+Math.cos(aa)*dd).toFixed(1)+','+(ay+Math.sin(aa)*dd).toFixed(1)}).join(' ')+'" fill="url(#egMrock)" stroke="#2a2620" stroke-width="1"/>'}
  h+='<ellipse rx="60" ry="44" fill="#d8c8a8" opacity=".18"/></g><g transform="rotate('+(-deg)+') translate(0,-4)"><circle r="15" fill="#8e1a12" stroke="#ffd0c0" stroke-width="2"/><path d="M-6 -6L6 6M6 -6L-6 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>'}
 if(st==='done'){h+='<g class="'+(anim?'eg-mboard':'')+'"><g fill="url(#egMwood)" stroke="#2a1a0a" stroke-width="1"><rect x="-48" y="-16" width="96" height="11" rx="2" transform="rotate(-9)"/><rect x="-48" y="-2" width="96" height="11" rx="2" transform="rotate(7)"/><rect x="-48" y="12" width="96" height="11" rx="2" transform="rotate(-4)"/></g><g fill="#c9b99a"><circle cx="-40" cy="-11" r="1.6"/><circle cx="40" cy="-11" r="1.6"/><circle cx="-40" cy="4" r="1.6"/><circle cx="40" cy="4" r="1.6"/></g></g>'}
 h+='</g>';
 var lx=p.x+Math.cos(p.a)*86,ly=p.y+Math.sin(p.a)*86;h+='<g class="eg-mnum m-'+st+'" transform="translate('+lx.toFixed(1)+','+ly.toFixed(1)+')"><circle r="17"/><text y="6" text-anchor="middle">'+(i+1)+'</text></g>';
 return h}
function mapSVG(anim){var h='<svg viewBox="0 0 1280 720" width="1280" height="720" style="overflow:visible"><defs>'+
 '<radialGradient id="egMg" cx=".5" cy=".52" r=".75"><stop offset="0" stop-color="#5a4a30"/><stop offset=".45" stop-color="#3a2e1c"/><stop offset="1" stop-color="#100c07"/></radialGradient>'+
 '<radialGradient id="egMhole" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="#140d06"/><stop offset="1" stop-color="#3a2a18"/></radialGradient>'+
 '<radialGradient id="egMrock" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#a59a88"/><stop offset=".6" stop-color="#6a6256"/><stop offset="1" stop-color="#34302a"/></radialGradient>'+
 '<linearGradient id="egMwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8733e"/><stop offset="1" stop-color="#5a3816"/></linearGradient>'+
 '<radialGradient id="egMlamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd36a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd36a" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="egMglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f5c518" stop-opacity=".25"/><stop offset="1" stop-color="#f5c518" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="egMfire" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff9a2a" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a2a" stop-opacity="0"/></radialGradient>'+
 '</defs><rect x="-400" y="-400" width="2080" height="1520" fill="#100c07"/><rect x="-200" y="-200" width="1680" height="1120" fill="url(#egMg)"/>';
 var r=rnd(42);
 /* kayalık kenarlar */
 for(var k=0;k<34;k++){var t=k/34,edge=k%4,x,y;if(edge===0){x=t*1400-60;y=-30+r()*40}else if(edge===1){x=1290+r()*40;y=t*800-40}else if(edge===2){x=t*1400-60;y=730+r()*40}else{x=-30+r()*40;y=t*800-40}
  var sz=50+r()*70;h+='<ellipse cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" rx="'+sz.toFixed(0)+'" ry="'+(sz*.7).toFixed(0)+'" fill="url(#egMrock)" opacity=".55"/>'}
 /* çakıl ve çalılar */
 for(var q=0;q<110;q++){var px=r()*1280,py=r()*720,s2=2+r()*5;if(Math.hypot(px-MCX,py-MCY)<110)continue;h+=r()<.7?'<ellipse cx="'+px.toFixed(0)+'" cy="'+py.toFixed(0)+'" rx="'+s2.toFixed(1)+'" ry="'+(s2*.7).toFixed(1)+'" fill="#7a6a52" opacity=".5"/>':'<path d="M'+px.toFixed(0)+' '+py.toFixed(0)+'l-4 -9m4 9l0 -11m0 11l5 -8" stroke="#56642e" stroke-width="2" stroke-linecap="round"/>'}
 /* beşgen patika ve kamptan madenlere yollar */
 var P=[0,1,2,3,4].map(mpt),pg=P.map(function(o){return o.x.toFixed(1)+','+o.y.toFixed(1)}).join(' ');
 h+='<polygon points="'+pg+'" fill="none" stroke="#6e5838" stroke-width="16" stroke-linejoin="round" opacity=".7"/><polygon points="'+pg+'" fill="none" stroke="#a08458" stroke-width="2" stroke-dasharray="8 10" opacity=".6"/>';
 P.forEach(function(o){h+='<path d="M'+MCX+' '+MCY+'L'+o.x.toFixed(1)+' '+o.y.toFixed(1)+'" stroke="#6e5838" stroke-width="22" stroke-linecap="round" opacity=".75"/><path d="M'+MCX+' '+MCY+'L'+o.x.toFixed(1)+' '+o.y.toFixed(1)+'" stroke="#a08458" stroke-width="2.5" stroke-dasharray="6 9" opacity=".65"/>'});
 /* kamp: ateş ve oyuncu çadırları */
 h+='<circle cx="'+MCX+'" cy="'+MCY+'" r="96" fill="#4a3a22" opacity=".65"/><circle cx="'+MCX+'" cy="'+MCY+'" r="70" fill="url(#egMfire)"/>';
 h+='<g transform="translate('+MCX+','+MCY+')"><rect x="-22" y="-4" width="44" height="8" rx="4" fill="url(#egMwood)" transform="rotate(30)"/><rect x="-22" y="-4" width="44" height="8" rx="4" fill="url(#egMwood)" transform="rotate(-30)"/><image href="'+IMGB+'fire.webp" x="-30" y="-46" width="60" height="60"/></g>';
 var n=G&&G.P?G.P.length:0;(G&&G.P||[]).forEach(function(pl,k){var a=(-54+k*(360/Math.max(n,1)))*Math.PI/180,tx=MCX+Math.cos(a)*64,ty=MCY+Math.sin(a)*56,c=COLS[pl.c]||'#888';
  h+='<g transform="translate('+tx.toFixed(1)+','+ty.toFixed(1)+')" class="eg-tentm"><ellipse cy="14" rx="22" ry="5" fill="#000" opacity=".35"/><polygon points="0,-18 -21,14 21,14" fill="'+c+'"/><polygon points="0,-18 21,14 7,14" fill="#000" opacity=".28"/><polygon points="0,-18 -21,14 -13,14" fill="#fff" opacity=".22"/><polygon points="0,-2 -6,14 6,14" fill="#1a120a"/><path d="M0 -18v-5" stroke="#c9a06a" stroke-width="2"/><text y="31" text-anchor="middle">'+esc(pl.n)+'</text></g>'});
 for(var i=0;i<5;i++)h+=mineSVG(i,(G&&G.mines&&G.mines[i])||'idle',anim===i);
 return h+'</svg>'}
function mapDraw(anim){var m=$('#eg-mapin');if(m)m.innerHTML=mapSVG(anim)}
function mapFocus(i){var m=$('#eg-mapin'),d=$('#eg-dim');if(!m)return;m.className=i==null?'':'zoomed';if(i==null){m.style.transform='translate(0px,0px) scale(1)';if(d)d.className=G&&(G.ph==='turn'||G.ph==='reveal'||(G.ph==='draw'&&!G.intro))?'on':G&&G.ph==='end'?'end':'soft'}else{var p=mpt(i);m.style.transform='translate('+(150-p.x*MS).toFixed(1)+'px,'+(212-p.y*MS).toFixed(1)+'px) scale('+MS+')';if(d)d.className='on'}}

/* ---------- ekran ---------- */
function draw(){var root=$('#eg-ui');if(!root||!G)return;var h='';
 h+='<div class="eg-top"><div class="eg-logo">'+egUse('white')+'<b>Elmas Avı</b></div>';
 var IG=inGame();
 if(IG){h+='<div class="eg-rounds">';for(var i=1;i<=ROUNDS;i++)h+='<i class="'+(i<G.r?'done':i===G.r?'cur':'')+'"></i>';h+='<span>Tur</span><b>'+G.r+'/'+ROUNDS+'</b></div>';
  var warn=Object.keys(G.seen||{}).filter(function(k){return G.ev==='boom'||3-((G.removed||{})[k]||0)>1});h+='<div class="eg-warn">'+(warn.length?'<span>Dikkat</span>'+warn.map(function(k){return '<i title="'+HZN[k]+'">'+egUse(k)+'</i>'}).join(''):'')+'</div>'}
 if(IG){var out=[];HZ.forEach(function(k){for(var i=0;i<((G.removed||{})[k]||0);i++)out.push(k)});if(out.length)h+='<div class="eg-out"><span>Oyundan çıktı</span>'+out.map(function(k){return '<i>'+egUse(k)+'</i>'}).join('')+'</div>'}
 var tvn=G.mirror?0:tvCount();h+='<div id="eg-net" class="'+(G.rt&&G.rt.ok?'ok':'bad')+'"><i></i><span class="eg-n1">Bağlı</span><span class="eg-n2">Bağlanıyor…</span>'+(G.mirror?'<span class="eg-tvs">İkinci ekran</span>':tvn?'<span class="eg-tvs">+'+tvn+' TV</span>':'')+'</div></div>';
 if(G.ph==='lobby'){var url='https://cudlabs.com/ragnar/oyun/?r='+G.room;
  h+='<div class="eg-lobby"><div class="eg-join"><h2>Telefonunla katıl</h2><div class="eg-qr">'+(G.qr||'')+'</div><p class="eg-url">cudlabs.com/ragnar/oyun</p><p>Oda kodu</p><div class="eg-code">'+(G.pend?'····':G.room)+'</div></div>';
  h+='<div class="eg-plist"><h3>Oyuncular <b>'+G.P.length+'/'+MAXP+'</b></h3>';for(var k=0;k<MAXP;k++){var p=G.P[k];h+=p?'<div class="eg-pl'+(p.off?' off':'')+'">'+avatar(p)+'<b>'+esc(p.n)+'</b></div>':'<div class="eg-pl eg-empty"><span class="eg-av"></span><b>Bekleniyor</b></div>'}h+='</div></div>';
  if(G.mirror)h+='<div class="eg-hint"><span>Oyunu diğer TV başlatacak</span><span class="eg-k">Geri</span><span>Çık</span></div>';
  else{h+='<div class="eg-hint">'+(G.P.length>=2?'<span class="eg-k">OK</span><span>Oyunu başlat</span>':'<span>Başlamak için en az 2 oyuncu gerekiyor</span>')+'<span class="eg-k">Geri</span><span>Çık</span></div>';
   h+='<div class="eg-tvbtn'+(G.lf?' sel':'')+'"><span class="eg-k">▼</span><span>TV olarak katıl</span></div>'}
  void url}
 else if(G.ph==='link'||G.ph==='gone'||G.ph==='wrong'){
  h+='<div class="eg-msg"><div class="eg-code sm">'+esc(G.room)+'</div><b>'+(G.ph==='gone'?'Diğer TV oyunu kapattı':G.ph==='wrong'?'Bu kod başka bir oyuna ait':G.nf?'Bu kodla açık oyun bulunamadı':'Diğer TV\'ye bağlanılıyor…')+'</b></div>';
  h+='<div class="eg-hint">'+(G.ph==='link'&&G.nf?'<span class="eg-k">OK</span><span>Tekrar dene</span>':'')+'<span class="eg-k">Geri</span><span>Çık</span></div>'}
 else{
  if(G.ph!=='end'&&G.ph!=='round'&&!G.intro)h+='<div class="eg-path" id="eg-path">'+G.path.map(function(c,i){return '<div class="eg-slot'+(i===G.path.length-1?' last':'')+'">'+cardHTML(c)+'</div>'}).join('')+(G.ph==='draw'?'<div class="eg-slot nx">'+cardHTML(null)+'</div>':'')+'</div>';
  var C=inCave(),dn=C.filter(function(p){return p.dec}).length;
  h+='<div class="eg-mid">';
  var gr=0;G.path.forEach(function(c){if(c.k==='t')gr+=c.rem||0});var grH=(G.ph==='turn'||G.ph==='reveal'||G.ph==='draw')&&!G.intro?'<div class="eg-ground"><small>Yerde</small><b>'+gr+'</b>'+(gr?gems(gr):'')+'</div>':'';h+=grH;
  if(G.ph==='turn')h+='<div class="eg-dec"><b>'+dn+'/'+C.length+'</b><span>karar verdi</span></div><div class="eg-ask"><span>Devam mı, kampa dönüş mü?</span>'+(G.wait?'<small class="eg-wait"><span>Bekleniyor:</span> <b>'+C.filter(function(p){return !p.dec}).map(function(p){return esc(p.n)}).join(', ')+'</b>'+(G.mirror?'':' <span class="eg-k">OK</span> <span>kampa gönder</span>')+'</small>':'<small>Kararını telefonundan ver</small>')+'</div>';
  else if(G.ph==='reveal')h+='<div class="eg-ask big"><span>Kararlar açılıyor</span></div>';
  else if(G.ph==='draw'&&G.intro)h+='<div class="eg-intro"><small>Maden</small><b>'+G.r+'</b><span>/'+ROUNDS+'</span></div>';
  else if(G.ph==='draw')h+='<div class="eg-ask big"><span>Sıradaki kart…</span></div>';
  else if(G.ph==='round')h+='<div class="eg-ask big"><span>'+(G.lastWhy==='boom'?'Mağara çöktü!':'Tur bitti')+'</span>'+(G.mirror?'<small class="eg-k2"><span>Sonraki turu diğer TV başlatır</span></small>':'<small class="eg-k2"><span class="eg-k">OK</span> <span>Sonraki tur</span></small>')+'</div>';
  else if(G.ph==='end'&&G.rank[0])h+='<div class="eg-endt"><span class="eg-et1">Oyun bitti</span><div class="eg-et2">'+avatar(G.rank[0],'big')+'<b>'+esc(G.rank[0].n)+'</b><span class="eg-et3">kazandı</span></div></div>';
  h+='</div>';
  if(G.ph==='end'){h+='<div class="eg-rank">'+G.rank.map(function(r,i){return '<div class="eg-rk'+(i===0?' win':'')+'"><span class="eg-pos">'+(i+1)+'</span>'+avatar(r)+'<b>'+esc(r.n)+'</b>'+gems(r.tn-rsum(r.rl),true)+relics(r.rl)+'<em>'+r.tn+'</em></div>'}).join('')+'</div><div class="eg-hint">'+(G.mirror?'':'<span class="eg-k">OK</span><span>Yeniden oyna</span>')+'<span class="eg-k">Geri</span><span>Çık</span></div>'}
  else{h+='<div class="eg-players">'+G.P.map(function(p){var st=p.inC?'':'camp',ch=p.shown?'<div class="eg-choice '+(p.shown==='g'?'g':'c')+'">'+(p.shown==='g'?egUse('torch'):egUse('tent'))+'</div>':'';
    var line=p.inC?gems(p.cy):(G.ph==='round'&&p.lost?'<span class="eg-lost">−'+p.lost+'</span>':'<span class="eg-campt">'+egUse('tent')+'<span>Kampta</span></span>');
    if(G.ph==='round'&&!p.lost&&p.rc){var gg=p.rc-rsum(p.rr);line=(gg?'<span class="eg-gain">+'+gg+'</span>':'')+relics(p.rr)}
    return '<div class="eg-pc '+st+(p.dec&&G.ph==='turn'?' dec':'')+(p.auto?' auto':'')+(p.off&&p.inC?' off':'')+'">'+ch+avatar(p)+'<b>'+esc(p.n)+'</b><div class="eg-line">'+line+'</div>'+(p.dec&&G.ph==='turn'?'<i class="eg-ok">✓</i>':'')+'</div>'}).join('')+'</div>'}}
 if(G.entry){var en=G.entry;h+='<div class="eg-conf"><div class="eg-entry"><h3>Diğer TV\'nin oda kodu</h3><p class="eg-esub">Bu TV diğer TV\'deki oyunu gösterir</p><div class="eg-cbs">'+en.c.map(function(ch,i){return '<span class="eg-cb'+(i===en.i?' sel':'')+'"><i>▲</i><b>'+ch+'</b><i>▼</i></span>'}).join('')+'</div>'+(en.err?'<p class="eg-eerr">'+en.err+'</p>':'')+'<p><span class="eg-k">▲▼</span> <span>Harf</span> <span class="eg-k">◀▶</span> <span>Kutu</span> <span class="eg-k">OK</span> <span>Bağlan</span> <span class="eg-k">Geri</span> <span>Vazgeç</span></p></div></div>'}
 if(G.menu){var MO=G.mirror?['Devam et','Oyundan çık']:['Devam et','Baştan başlat','Oyundan çık'];h+='<div class="eg-conf"><div><h3>Oyun menüsü</h3><div class="eg-menu">'+MO.map(function(t,i){return '<span class="eg-mi'+(i===G.menu.i?' sel':'')+'">'+t+'</span>'}).join('')+'</div><p><span class="eg-k">OK</span> <span>Seç</span> <span class="eg-k">Geri</span> <span>Kapat</span></p></div></div>'}
 root.innerHTML=h;
 var pa=$('#eg-path');if(pa)pa.scrollLeft=pa.scrollWidth}

var CSS='#rgame{position:absolute;left:0;top:0;right:0;bottom:0;z-index:97;color:#f3ead8;font-family:inherit;overflow:hidden;'+
'background:radial-gradient(ellipse 60% 45% at 8% 30%,rgba(255,150,40,.16),rgba(255,150,40,0) 70%),radial-gradient(ellipse 60% 45% at 92% 30%,rgba(255,150,40,.14),rgba(255,150,40,0) 70%),radial-gradient(ellipse at 50% 20%,#35291c 0%,#181209 55%,#080604 100%)}'+
'#rgame:before{content:"";position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.45));pointer-events:none}'+
'#rgame svg{display:block;width:100%;height:100%;overflow:visible}#rgame .eg-im{display:block;width:100%;height:100%;object-fit:contain}'+
'#rgame .eg-logo .eg-im{width:36px;height:36px}#rgame .eg-gm .eg-im{width:28px;height:28px}#rgame .eg-campt .eg-im{width:26px;height:26px}#rgame .eg-rli .eg-im{width:30px;height:30px}.eg-bkgem{position:absolute;left:50%;top:50%;width:46%;margin-left:-23%;transform:translateY(-50%)}'+
'#eg-map{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden}#eg-mapin{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;transition:transform 1.4s cubic-bezier(.65,0,.25,1)}#eg-mapin svg{width:1280px;height:720px}'+
'#eg-dim{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;transition:opacity .9s;opacity:0;background:radial-gradient(ellipse 70% 60% at 50% 40%,rgba(8,6,4,.4),rgba(8,6,4,.88))}#eg-dim.on{opacity:.9}#eg-dim.soft{opacity:.35}#eg-dim.end{opacity:1}#eg-ui{position:absolute;left:0;top:0;right:0;bottom:0}'+
'.eg-mnum circle{fill:#1c140b;stroke:#c9a45a;stroke-width:2}.eg-mnum text{fill:#f3ead8;font-size:17px;font-weight:800}.eg-mnum.m-active circle{fill:#f5c518;stroke:#fff3b0}.eg-mnum.m-active text{fill:#1c140b}.eg-mnum.m-boom circle{fill:#8e1a12;stroke:#ffb0a0}.eg-mnum.m-done circle{fill:#2a5a44;stroke:#8fd6b5}'+
'.eg-mine.m-boom,.eg-mine.m-done{opacity:.92}.eg-mpulse{animation:egmp 1.6s ease-in-out infinite}@keyframes egmp{0%,100%{opacity:.25}50%{opacity:.9}}'+
'.eg-mfall{animation:egmfall .9s cubic-bezier(.3,1.4,.6,1) both}@keyframes egmfall{from{transform:translateY(-70px);opacity:0}to{transform:none;opacity:1}}.eg-mboard{animation:egmboard .6s ease-out both}@keyframes egmboard{from{transform:scale(.2);opacity:0}to{transform:none;opacity:1}}'+
'.eg-tentm,.eg-mnum{transition:opacity .6s}#eg-mapin.zoomed .eg-tentm,#eg-mapin.zoomed .eg-mnum{opacity:0}'+
'.eg-tentm text{fill:#f3ead8;font-size:14px;font-weight:700;paint-order:stroke;stroke:#120e0a;stroke-width:3px}'+
'.eg-intro{position:absolute;left:16px;top:-150px;display:flex;align-items:baseline;gap:6px}.eg-intro small{position:absolute;top:-30px;left:2px;font-size:20px;color:#c9b99a;text-transform:uppercase;letter-spacing:2px;font-weight:700}.eg-intro b{font-size:96px;font-weight:800;line-height:1;background:linear-gradient(180deg,#fff3c0,#f5c518 60%,#b07a0a);-webkit-background-clip:text;background-clip:text;color:transparent}.eg-intro span{font-size:40px;font-weight:800}'+
'.eg-top{position:relative;display:flex;align-items:center;gap:26px;padding:22px 48px 0}'+
'.eg-logo{display:flex;align-items:center;gap:10px;font-size:25px;font-weight:800;letter-spacing:.4px}.eg-logo svg{width:34px!important;height:34px!important}'+
'.eg-rounds{display:flex;align-items:center;gap:8px;margin-left:18px}.eg-rounds i{width:12px;height:12px;border-radius:6px;background:#3a3026;box-shadow:inset 0 1px 2px rgba(0,0,0,.6)}.eg-rounds i.done{background:#8a7350}.eg-rounds i.cur{background:radial-gradient(circle at 35% 35%,#fff3b0,#f5c518 60%,#b38a06);box-shadow:0 0 0 3px rgba(245,197,24,.25),0 0 12px rgba(245,197,24,.6)}.eg-rounds span{margin-left:8px;color:#b9a888;font-size:16px}.eg-rounds b{font-size:18px}'+
'.eg-warn{display:flex;align-items:center;gap:8px;margin-left:auto}.eg-warn span{color:#ff9a7a;font-size:15px;font-weight:800;text-transform:uppercase;letter-spacing:1.4px}.eg-warn i{width:40px;height:40px;border-radius:10px;padding:3px;box-sizing:border-box;background:radial-gradient(circle at 50% 38%,#f6ebd2,#c9b084 90%);box-shadow:inset 0 0 0 2px #7a1c12,0 4px 10px rgba(0,0,0,.45)}'+
'#eg-net{display:flex;align-items:center;gap:7px;font-size:14px;color:#b9a888}#eg-net i{width:9px;height:9px;border-radius:5px;background:#e5484d}#eg-net.ok i{background:#30a46c;box-shadow:0 0 8px #30a46c}#eg-net.ok .eg-n2,#eg-net.bad .eg-n1{display:none}'+
'.eg-lobby{position:absolute;left:0;right:0;top:70px;bottom:80px}.eg-join{position:absolute;left:56px;top:6px;width:300px;padding:20px 22px 18px;border-radius:22px;background:rgba(18,13,8,.82);box-shadow:inset 0 0 0 1px rgba(201,164,90,.35),0 18px 40px rgba(0,0,0,.5)}.eg-join h2{margin:0 0 14px;font-size:26px}.eg-join p{margin:10px 0 0;color:#c9b99a;font-size:16px}.eg-qr{width:256px;height:256px;background:#fff;border-radius:20px;padding:14px;box-sizing:border-box;box-shadow:0 0 0 6px rgba(201,164,90,.35),0 18px 40px rgba(0,0,0,.6)}'+
'.eg-url{color:#f3ead8!important;font-weight:700;font-size:18px!important;margin-top:14px!important}'+
'.eg-code{font-size:58px;font-weight:800;letter-spacing:12px;margin-top:0;line-height:1.1;background:linear-gradient(180deg,#fff3c0,#f5c518 55%,#b07a0a);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'.eg-plist{position:absolute;right:56px;top:6px;width:300px;padding:18px 16px 8px;border-radius:22px;background:rgba(18,13,8,.82);box-shadow:inset 0 0 0 1px rgba(201,164,90,.35),0 18px 40px rgba(0,0,0,.5)}.eg-plist h3{margin:0 0 12px;padding-left:4px;font-size:20px;color:#c9b99a;font-weight:600}.eg-plist h3 b{color:#f3ead8}.eg-pl{display:flex;align-items:center;gap:12px;height:52px;margin-bottom:8px;padding:0 12px;border-radius:16px;background:linear-gradient(90deg,rgba(255,255,255,.09),rgba(255,255,255,.03))}.eg-pl b{font-size:19px}.eg-pl.eg-empty b{color:#6f6252;font-weight:500}.eg-pl.eg-empty .eg-av{background:#2a2219!important;box-shadow:inset 0 0 0 2px #4a3d2e}.eg-pl.off{opacity:.45}'+
'.eg-av{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;font-weight:800;font-size:19px;color:#1a1208;flex:none;box-sizing:border-box;background-image:radial-gradient(circle at 34% 28%,rgba(255,255,255,.55),rgba(255,255,255,0) 45%),linear-gradient(180deg,rgba(255,255,255,0) 50%,rgba(0,0,0,.28));box-shadow:inset 0 0 0 2px rgba(255,255,255,.35),0 4px 10px rgba(0,0,0,.45)}'+
'.eg-hint{position:absolute;left:64px;bottom:30px;display:flex;align-items:center;gap:10px;color:#c9b99a;font-size:17px}.eg-hint span:not(.eg-k){margin-right:14px}.eg-k{display:inline-block;padding:3px 10px;border-radius:7px;background:#f3ead8;color:#120e0a;font-weight:800;font-size:14px}'+
'.eg-path{position:absolute;left:262px;right:0;top:90px;height:236px;display:flex;align-items:center;gap:16px;padding:0 48px 0 0;overflow:hidden;white-space:nowrap}.eg-slot{flex:none}'+
/* kartlar */
'.eg-card{position:relative;width:124px;height:174px;border-radius:14px;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 12px 24px rgba(0,0,0,.55),inset 0 0 0 2px rgba(255,222,160,.6),inset 0 0 0 6px rgba(0,0,0,.28)}'+
'.eg-card:after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:linear-gradient(120deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,0) 32%);pointer-events:none}'+
'.eg-art{width:112px;height:112px;margin-top:-22px}.eg-name{position:absolute;left:8px;right:8px;bottom:9px;height:26px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;white-space:nowrap;overflow:hidden}'+
'.eg-t{background:radial-gradient(circle at 50% 30%,#654420 0%,#2e1d0b 62%,#170e05 100%)}'+
'.eg-num{position:absolute;top:10px;left:0;right:0;text-align:center;font-size:50px;font-weight:800;line-height:1;background:linear-gradient(180deg,#fff6cc 0%,#f2c04a 55%,#a86d0c 100%);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'.eg-pile{position:absolute;left:6px;right:6px;bottom:8px;height:104px}'+
'.eg-rem{position:absolute;right:-2px;top:-2px;display:flex;align-items:center;gap:2px;padding:3px 9px 3px 5px;border-radius:0 12px 0 12px;background:linear-gradient(180deg,#3a0a12,#1c0408);box-shadow:inset 0 0 0 2px #ff6a7e,0 4px 10px rgba(0,0,0,.6);z-index:2}.eg-rem .eg-gi{width:22px;height:22px}.eg-rem b{font-size:20px;color:#fff;font-weight:800}'+
'.eg-h{background:radial-gradient(circle at 50% 36%,#f8eed8 0%,#dcc79c 55%,#9c8150 100%);box-shadow:0 12px 24px rgba(0,0,0,.55),inset 0 0 0 2px #7a1c12,inset 0 0 0 6px rgba(122,28,18,.22)}.eg-h .eg-name{background:linear-gradient(180deg,#5a1a0e,#341008);color:#f7e6c4}'+
'.eg-h.boom{background:radial-gradient(circle at 50% 40%,#ffd2b8 0%,#ff6a3a 45%,#8e1406 100%);animation:egboom .5s ease-in-out 3}@keyframes egboom{0%,100%{transform:none}25%{transform:translateX(-6px) rotate(-2deg)}75%{transform:translateX(6px) rotate(2deg)}}'+
'.eg-rv{position:absolute;left:-2px;top:-2px;display:flex;align-items:center;gap:2px;padding:3px 10px 3px 5px;border-radius:12px 0 12px 0;background:linear-gradient(180deg,#ffe27a,#c8900f);box-shadow:inset 0 0 0 2px #fff1b8,0 4px 10px rgba(0,0,0,.6);z-index:2}.eg-rv .eg-gi{width:22px;height:22px}.eg-rv b{font-size:21px;color:#2a1a04;font-weight:900}'+
'#eg-stage .eg-card.big .eg-rv{padding:6px 18px 6px 10px;border-radius:24px 0 24px 0}#eg-stage .eg-card.big .eg-rv .eg-gi{width:40px;height:40px}#eg-stage .eg-card.big .eg-rv b{font-size:40px}'+
'.eg-out{position:absolute;right:48px;top:70px;display:flex;align-items:center;gap:6px}.eg-out span{margin-right:4px;color:#9fd6a8;font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:1.2px}.eg-out i{position:relative;width:40px;height:40px;border-radius:10px;padding:3px;box-sizing:border-box;background:radial-gradient(circle at 50% 38%,#ebe4d4,#a89a7e 90%);box-shadow:inset 0 0 0 2px #4f7a47,0 4px 10px rgba(0,0,0,.45)}.eg-out i img,.eg-out i svg{filter:grayscale(.75);opacity:.7}.eg-out i:after{content:"";position:absolute;left:3px;right:3px;top:50%;height:3px;margin-top:-1px;background:#d8323a;border-radius:2px;transform:rotate(-40deg);box-shadow:0 0 0 1px rgba(0,0,0,.5)}'+
'.eg-rcs{display:flex;align-items:center;gap:6px;margin-left:8px}.eg-rc{position:relative;flex:none;width:40px;height:54px;border-radius:7px;background:radial-gradient(circle at 50% 36%,#7b4fb8 0%,#3a2166 60%,#1a0e30 100%);box-shadow:inset 0 0 0 2px #f2c04a,0 4px 10px rgba(0,0,0,.5);padding-top:3px;box-sizing:border-box}#rgame .eg-rc .eg-im{width:32px;height:32px;margin:0 auto}.eg-rcv{position:absolute;left:3px;right:3px;bottom:3px;height:18px;border-radius:9px;background:linear-gradient(180deg,#f7d57a,#b0780e);color:#2a1a04;font-size:13px;font-weight:900;display:flex;align-items:center;justify-content:center}.eg-pc .eg-rcs{margin-left:6px;gap:4px}.eg-pc .eg-rc{width:30px;height:40px;border-radius:6px;padding-top:2px}#rgame .eg-pc .eg-rc .eg-im{width:24px;height:24px}.eg-pc .eg-rcv{height:14px;font-size:11px;left:2px;right:2px;bottom:2px}'+
'.eg-tvs{margin-left:8px;padding:2px 9px;border-radius:9px;background:rgba(255,255,255,.1);color:#d8cbb0;font-size:13px;font-weight:700}'+
'.eg-tvbtn{position:absolute;right:64px;bottom:26px;display:flex;align-items:center;gap:8px;padding:6px 14px 6px 8px;border-radius:12px;color:#c9b99a;font-size:16px;background:rgba(18,13,8,.6);box-shadow:inset 0 0 0 1px rgba(201,164,90,.3)}.eg-tvbtn.sel{color:#120e0a;background:#f3ead8;box-shadow:0 0 0 3px #f5c518,0 0 20px rgba(245,197,24,.45)}.eg-tvbtn.sel .eg-k{background:#120e0a;color:#f3ead8}'+
'.eg-msg{position:absolute;left:0;right:0;top:250px;display:flex;flex-direction:column;align-items:center;gap:18px}.eg-msg b{font-size:30px;font-weight:700}.eg-code.sm{font-size:40px}'+
'.eg-entry{min-width:520px}.eg-esub{margin:-8px 0 18px!important;color:#c9b99a;font-size:17px}.eg-cbs{display:flex;justify-content:center;gap:16px;margin:0 0 20px}.eg-cb{display:flex;flex-direction:column;align-items:center;width:78px;padding:6px 0;border-radius:16px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(201,164,90,.3)}.eg-cb b{font-size:50px;font-weight:800;line-height:1.1}.eg-cb i{font-style:normal;font-size:14px;color:transparent}.eg-cb.sel{background:rgba(245,197,24,.16);box-shadow:inset 0 0 0 3px #f5c518,0 0 22px rgba(245,197,24,.35)}.eg-cb.sel i{color:#f5c518}.eg-eerr{color:#ff8a7a!important;margin:0 0 14px!important;font-size:17px}'+
'.eg-a{background:radial-gradient(circle at 50% 38%,#7b4fb8 0%,#3a2166 60%,#1a0e30 100%)}.eg-a .eg-name{background:linear-gradient(180deg,#f7d57a,#b0780e);color:#2a1a04}.eg-a.gone{opacity:.25}'+
'.eg-bk{background:radial-gradient(circle at 50% 45%,#3a2a16 0%,#1e150a 75%)}.eg-bk svg{position:absolute;left:0;top:0}'+
'.eg-slot.last .eg-card{box-shadow:0 0 0 3px #f5c518,0 0 24px rgba(245,197,24,.55),0 12px 24px rgba(0,0,0,.55),inset 0 0 0 2px rgba(255,222,160,.6)}.eg-slot.last .eg-h{box-shadow:0 0 0 3px #f5c518,0 0 24px rgba(245,197,24,.55),inset 0 0 0 2px #7a1c12}.eg-slot.nx .eg-card{opacity:.6}'+
/* elmas sayaçları */
'.eg-gs{display:inline-flex;align-items:center;gap:0;flex-wrap:wrap}.eg-gi{display:inline-block;width:24px;height:24px;margin:0 -2px}.eg-gs.big .eg-gi{width:32px;height:32px}.eg-gm{display:inline-flex;align-items:center;gap:3px}.eg-gm svg{width:28px!important;height:28px!important}.eg-gm b{font-size:17px}.eg-g0{color:#6f6252}'+
'.eg-mid{position:absolute;left:48px;right:48px;top:340px;height:96px;display:flex;align-items:center;gap:26px}'+
'.eg-ground{width:150px;height:90px;border-radius:18px;background:linear-gradient(180deg,rgba(224,49,75,.22),rgba(224,49,75,.06));box-shadow:inset 0 0 0 2px rgba(255,106,126,.5),0 8px 20px rgba(0,0,0,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}.eg-ground small{font-size:13px;color:#ffb3bf;font-weight:800;text-transform:uppercase;letter-spacing:1px}.eg-ground b{font-size:30px;line-height:1;color:#fff}.eg-ground .eg-gi{width:18px;height:18px}'+
'#eg-stage .eg-split{position:absolute;left:-115px;top:176px;width:230px;display:flex;gap:8px}#eg-stage .eg-split>div{flex:1;border-radius:14px;padding:6px 0;text-align:center;background:rgba(18,13,8,.88);box-shadow:inset 0 0 0 1px rgba(201,164,90,.5)}#eg-stage .eg-split small{display:block;font-size:12px;color:#c9b99a;font-weight:700}#eg-stage .eg-split b{font-size:28px;color:#ffd36a}'+
'.eg-dec{width:124px;height:90px;border-radius:18px;background:radial-gradient(circle at 50% 30%,rgba(245,197,24,.28),rgba(245,197,24,.08));box-shadow:inset 0 0 0 2px rgba(245,197,24,.55),0 8px 20px rgba(0,0,0,.4);display:flex;flex-direction:column;align-items:center;justify-content:center}.eg-dec b{font-size:40px;line-height:1;background:linear-gradient(180deg,#fff3c0,#f5c518 60%,#b07a0a);-webkit-background-clip:text;background-clip:text;color:transparent}.eg-dec span{font-size:14px;color:#c9b99a;margin-top:4px}'+
'.eg-ask span{font-size:30px;font-weight:800}.eg-ask small{display:block;margin-top:6px;color:#c9b99a;font-size:17px}.eg-ask.big>span{font-size:40px;text-shadow:0 4px 18px rgba(0,0,0,.6)}.eg-k2{display:flex!important;align-items:center;gap:8px}.eg-k2 span:not(.eg-k){font-size:17px!important;font-weight:500!important}'+
/* oyuncular */
'.eg-players{position:absolute;left:48px;right:48px;bottom:32px;display:flex;gap:14px}'+
'.eg-pc{position:relative;flex:1;max-width:192px;height:172px;border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03));box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),0 10px 24px rgba(0,0,0,.35);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:22px;box-sizing:border-box;gap:8px}'+
'.eg-pc .eg-av{width:58px;height:58px;font-size:26px}.eg-pc b{font-size:19px;max-width:172px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eg-pc.camp{opacity:.55}.eg-pc.dec{background:linear-gradient(180deg,rgba(245,197,24,.2),rgba(245,197,24,.05));box-shadow:inset 0 0 0 2px rgba(245,197,24,.45)}.eg-pc.auto .eg-av{filter:grayscale(1)}'+
'.eg-line{min-height:32px;display:flex;align-items:center;justify-content:center;padding:0 8px}.eg-campt{display:flex;align-items:center;gap:6px;color:#8fd6b5;font-size:15px;font-weight:700}.eg-campt svg{width:26px!important;height:26px!important}.eg-lost{color:#ff7a6a;font-size:26px;font-weight:800}.eg-gain{color:#8fd6b5;font-size:26px;font-weight:800}'+
'.eg-pc.off:before{content:"";position:absolute;top:12px;left:12px;width:10px;height:10px;border-radius:5px;background:#e5484d;box-shadow:0 0 8px #e5484d}.eg-wait{display:flex!important;align-items:center;gap:6px;flex-wrap:wrap}.eg-wait b{color:#ffd36a}'+
'.eg-ok{position:absolute;top:10px;right:12px;width:28px;height:28px;border-radius:14px;background:radial-gradient(circle at 35% 30%,#fff3b0,#f5c518 60%,#b38a06);color:#120e0a;font-style:normal;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 3px 8px rgba(0,0,0,.4)}'+
'.eg-choice{position:absolute;left:50%;top:-44px;width:76px;height:92px;margin-left:-38px;border-radius:14px;padding:10px 6px;box-sizing:border-box;background:radial-gradient(circle at 50% 35%,#ffe6a8,#f0a52a 90%);box-shadow:0 10px 22px rgba(0,0,0,.55),inset 0 0 0 2px rgba(255,255,255,.55);animation:egflip .55s ease-out}.eg-choice.c{background:radial-gradient(circle at 50% 35%,#c9f3de,#3fa27a 90%)}'+
'@keyframes egflip{from{transform:rotateY(90deg) scale(.6)}to{transform:none}}'+
/* sahne (büyük kart) */
'#eg-stage{position:absolute;left:74%;top:50%;width:0;height:0;display:none}#eg-stage.on{display:block}'+
'#eg-stage .eg-card.big{position:absolute;left:-115px;top:-160px;width:230px;height:322px;border-radius:24px}#eg-stage .eg-card.big .eg-art{width:210px;height:210px;margin-top:-40px}#eg-stage .eg-card.big .eg-num{font-size:96px;top:18px}#eg-stage .eg-card.big .eg-pile{height:200px;bottom:14px;left:10px;right:10px}#eg-stage .eg-card.big .eg-name{height:40px;border-radius:20px;font-size:18px;bottom:16px;left:16px;right:16px}#eg-stage .eg-rem{display:none}'+
'#eg-stage:before{content:"";position:absolute;left:-300px;top:-300px;width:600px;height:600px;background:radial-gradient(circle,rgba(255,200,90,.28),rgba(255,200,90,0) 60%)}'+
'#eg-stage.shake .eg-card{animation:egshake .62s ease-in-out infinite}@keyframes egshake{0%,100%{transform:scale(1)}20%{transform:scale(1.04) rotate(-1.5deg)}40%{transform:scale(1) rotate(1.5deg)}60%{transform:scale(1.05) rotate(-1deg)}}'+
'#eg-stage.pop .eg-card{animation:egpop .45s ease-out}@keyframes egpop{from{transform:rotateY(90deg) scale(.8)}to{transform:none}}'+
'.eg-endt{position:absolute;left:0;right:0;top:-250px;display:flex;flex-direction:column;align-items:center;gap:12px}.eg-et1{font-size:22px;color:#c9b99a;font-weight:700;text-transform:uppercase;letter-spacing:2px}.eg-et2{display:flex;align-items:center;gap:16px}.eg-et2 b{font-size:46px;font-weight:800;background:linear-gradient(180deg,#fff3c0,#f5c518 60%,#b07a0a);-webkit-background-clip:text;background-clip:text;color:transparent}.eg-et3{font-size:30px;font-weight:700}.eg-av.big{width:70px;height:70px;font-size:32px}'+
'.eg-rank{position:absolute;left:0;right:0;top:300px;display:flex;flex-direction:column;align-items:center;gap:10px}.eg-rk{display:flex;align-items:center;gap:16px;width:720px;height:64px;padding:0 20px;border-radius:18px;background:linear-gradient(90deg,rgba(255,255,255,.1),rgba(255,255,255,.03));box-sizing:border-box}.eg-rk.win{background:linear-gradient(90deg,rgba(245,197,24,.28),rgba(245,197,24,.06));box-shadow:inset 0 0 0 2px rgba(245,197,24,.6),0 0 30px rgba(245,197,24,.2)}.eg-rk b{font-size:22px;flex:1}.eg-rk em{font-style:normal;font-size:28px;font-weight:800;color:#ffd36a;min-width:52px;text-align:right}.eg-pos{font-size:22px;font-weight:800;color:#b9a888;width:26px}.eg-rli{display:flex;align-items:center;gap:2px;width:auto}.eg-rli svg{width:30px!important;height:30px!important}.eg-rli small{font-size:15px}'+
'.eg-menu{display:flex;gap:12px;justify-content:center;margin:6px 0 20px}.eg-mi{padding:12px 20px;border-radius:14px;background:rgba(255,255,255,.08);font-size:20px;font-weight:700;color:#c9b99a}.eg-mi.sel{background:linear-gradient(180deg,#fff3c0,#f5c518);color:#1c140b;box-shadow:0 6px 18px rgba(245,197,24,.35)}'+
'.eg-conf{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center}.eg-conf>div{background:linear-gradient(180deg,#2c2216,#1a130b);box-shadow:inset 0 0 0 2px #6a5232,0 20px 50px rgba(0,0,0,.6);border-radius:22px;padding:30px 40px;text-align:center}.eg-conf h3{margin:0 0 16px;font-size:28px}.eg-conf p{display:flex;gap:10px;align-items:center;justify-content:center;color:#c9b99a;font-size:18px;margin:0}';

/* ---------- açılış, tuşlar, kapanış ---------- */
var api={on:false,
 open:function(env){E=env;if(api.on)return;api.on=true;
  if(!$('#rgame-css')){var st=document.createElement('style');st.id='rgame-css';st.textContent=CSS;document.head.appendChild(st)}
  IMGB=(E.base||'')+'game/';Object.keys(IMGF).forEach(function(k){var im=new Image();im.src=IMGB+IMGF[k]+'.webp'});
  if(!document.getElementById('eg-defs'))document.body.insertAdjacentHTML('beforeend',EG_DEFS);
  var el=document.createElement('div');el.id='rgame';el.innerHTML='<div id="eg-map"><div id="eg-mapin"></div></div><div id="eg-dim" class="soft"></div><div id="eg-ui"></div><div id="eg-stage"></div>';(document.getElementById('stage')||document.body).appendChild(el);
  G={room:newRoom(),P:[],ph:'lobby',path:[],seen:{},r:0,qr:'',mines:['idle','idle','idle','idle','idle'],pend:1};
  /* oda kodu: o an açık başka bir oyunda kullanılıyorsa yenisi seçilir (aynı kod iki TV'ye denk gelmez) */
  var me=G,tries=0;function pick(){if(G!==me)return;if(!(E.url&&E.key)||tries>=6)return ready();
   RPC(E.url,E.key,'ragnar_game_get',{p_room:G.room,p_v:0}).then(function(r){if(G!==me)return;var st=r&&r[0]&&r[0].state,busy=st&&st.s&&st.s.ph&&st.s.ph!=='closed';
    if(busy){E.log('info','Oyun: oda kodu kullanımda, yenisi seçildi',{oyun:'elmas',oda:G.room});G.room=newRoom();tries++;pick()}else ready()},function(){ready()})}
  function ready(){if(G!==me)return;G.pend=0;
  var url='https://cudlabs.com/ragnar/oyun/?r='+G.room;try{E.needQR(function(){if(G!==me)return;try{G.qr=E.qrSvg(url)}catch(e){G.qr=''}draw()})}catch(e){}
  if(E.url&&E.key)G.rt=NET(E.url,E.key,G.room,onMsg,function(s,d){if(s==='err')E.log('warn','Oyun: canlı bağlantı hatası',{oyun:'elmas',ayrinti:d||''});if(s==='nodb')E.log('warn','Oyun: yedek bağlantı yok (SQL kurulmamış olabilir)',{oyun:'elmas',ayrinti:d||''});var n=$('#eg-net');if(n)n.className=G&&G.rt&&G.rt.ok?'ok':'bad';if(s==='ok')pubState()});
  E.log('info','Oyun açıldı',{oyun:'elmas',oda:G.room});draw();setTimeout(function(){if(G&&G.rt)E.log('info','Oyun bağlantısı',{oyun:'elmas',yol:G.rt.mode||'yok'})},9000)}
  G.iv=setInterval(tick,1000);mapDraw();mapFocus(null);draw();pick()},
 close:function(){if(!api.on)return;api.on=false;if(G){clearTimeout(G.t);clearTimeout(G.st);clearInterval(G.iv);try{if(G.rt&&G.mirror)G.rt.close();else if(G.rt){G.rt.pub({t:'st',s:{ph:'closed'}});var r=G.rt;setTimeout(function(){r.close()},400)}}catch(e){}}G=null;var el=$('#rgame');if(el)el.remove();if(E&&E.onClose)E.onClose()},
 key:function(kc){if(!G)return;var ok=kc===13,bk=kc===10009||kc===461||kc===27||kc===8;ac();
  /* menü: Devam et · Baştan başlat (aynı oyuncularla yeni oyun) · Oyundan çık */
  if(G.menu){var mn=G.mirror?2:3;if(kc===37||kc===38){G.menu.i=(G.menu.i+mn-1)%mn;draw()}else if(kc===39||kc===40){G.menu.i=(G.menu.i+1)%mn;draw()}else if(ok){var i=G.menu.i;G.menu=null;if(i===0)draw();else if(i===mn-1)api.close();else restart()}else if(bk){G.menu=null;draw()}return}
  /* TV olarak katıl: 4 harfli oda kodu, ▲▼ harf, ◀▶ kutu (klavyesi olan kumandada harfle de yazılır) */
  if(G.entry){var en=G.entry,ix=CODEA.indexOf(en.c[en.i]);en.err='';
   if(kc===38||kc===40){en.c[en.i]=CODEA.charAt((ix+(kc===38?1:CODEA.length-1))%CODEA.length)}
   else if(kc===37){en.i=Math.max(0,en.i-1)}else if(kc===39){en.i=Math.min(3,en.i+1)}
   else if(kc>=65&&kc<=90&&CODEA.indexOf(String.fromCharCode(kc))>=0){en.c[en.i]=String.fromCharCode(kc);en.i=Math.min(3,en.i+1)}
   else if(ok){var code=en.c.join('');if(!G.mirror&&code===G.room)en.err='Bu, bu TV\'nin kendi kodu';else{G.entry=null;if(G.mirror&&G.ph==='link'&&code===G.room){G.nf=0;G.linkAt=Date.now();draw();return}return startWatch(code)}}
   else if(bk){G.entry=null}
   draw();return}
  if(G.mirror){if(bk){G.menu={i:0};draw()}else if(ok&&G.ph==='link'&&G.nf){G.entry={c:G.room.split(''),i:0};draw()}return}
  if(G.ph==='lobby'){if(kc===40||kc===39){if(!G.lf){G.lf=1;draw()}return}if(kc===38||kc===37){if(G.lf){G.lf=0;draw()}return}
   if(ok&&G.lf){G.entry={c:['A','A','A','A'],i:0};draw();return}if(ok&&G.P.length>=2)startGame();else if(bk){if(G.lf){G.lf=0;draw()}else api.close()}return}
  if(G.ph==='end'){if(ok){G.ph='lobby';G.mines=['idle','idle','idle','idle','idle'];mapDraw();mapFocus(null);G.r=0;G.path=[];G.seen={};G.P.forEach(function(p){p.tn=0;p.rl=[];p.cy=0;p.inC=false;p.dec=null;p.shown='';p.lost=0;p.rc=0;p.rr=[];p.auto=0});draw();pubState()}else if(bk)api.close();return}
  if(G.ph==='round'){if(ok)startRound();else if(bk){G.menu={i:0};draw()}return}
  if(G.ph==='turn'&&ok&&G.wait){inCave().forEach(function(p){if(!p.dec){p.dec='c';p.auto=1;E.log('info','Oyun: karar vermeyen oyuncu kampa gönderildi',{oyun:'elmas',oyuncu:p.n})}});draw();pubState();checkAll();return}
  if(bk){G.menu={i:0};draw()}},
 /* test için */
 _g:function(){return G},_msg:function(m){onMsg(m)},_ma:function(m){mApply(m)}
};
window.RGAME=api;
})();
