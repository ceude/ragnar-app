/* Dünya şehirleri: canlı şehir kameraları (YouTube canlı yayınları).
   Her şehir: {c:'Ad', ulke:'Ülke', tz:'Saat dilimi', cams:[{n:'Kamera adı', v:'YouTube video kimliği'} ya da {n:'Kamera adı', ch:'YouTube kanal kimliği (UC…), kanalın o anki canlı yayını'} ya da {n:'Kamera adı', h:'HLS adresi (.m3u8), YouTube dışı yayın'}]}
   Yayında olmayan ya da gömülmeye kapalı olanlar TV'de atlanır ve kayda düşer. */
window.RAGNAR_CAMS=[
 {c:'İstanbul',ulke:'Türkiye',tz:'Europe/Istanbul',cams:[
  {n:'Haliç · Clarion Golden Horn',ch:'UCsuYe1DdSCqki_HlwalNNLg'}]},
 {c:'Hamburg',ulke:'Almanya',tz:'Europe/Berlin',cams:[
  {n:'Michel ve liman',v:'OmyDLXvaus4'}]},
 {c:'Münih',ulke:'Almanya',tz:'Europe/Berlin',cams:[
  {n:'Marienplatz',v:'VAS9A0LRGHA'}]},
 {c:'Bremen',ulke:'Almanya',tz:'Europe/Berlin',cams:[
  {n:'Marktplatz ve Belediye',v:'SsyiWrkUjy4'}]},
 {c:'Hildesheim',ulke:'Almanya',tz:'Europe/Berlin',cams:[
  {n:'Marktplatz',v:'671yJ4jELFg'}]},
 {c:'Landshut',ulke:'Almanya',tz:'Europe/Berlin',cams:[
  {n:'Heilig-Geist-Kirche',v:'DKRm65o_BBw'},
  {n:'Burg Trausnitz · şahin kamerası',v:'9gqH_HAk6_E'},
  {n:'Kloster Furth',v:'7dMb8NW1fD4'}]},
 {c:'Stade',ulke:'Almanya',tz:'Europe/Berlin',cams:[
  {n:'Stadthafen',h:'https://cdn.livespotting.com/vpu/pc00u42u/3h4he01n.m3u8'},
  {n:'Elbe · Grauerort gemi kamerası',v:'G_XHmIlff9A'}]},
 {c:'Amsterdam',ulke:'Hollanda',tz:'Europe/Amsterdam',cams:[
  {n:'De Dam meydanı',v:'Gd9d4q6WvUY'}]},
 {c:'Prag',ulke:'Çekya',tz:'Europe/Prague',cams:[
  {n:'Şehir manzarası',v:'kvYMIaXclIE'}]},
 {c:'Dolomitler',ulke:'İtalya',tz:'Europe/Rome',cams:[
  {n:'Alp panoraması',v:'Y1qp-EVF_oU'}]},
 {c:'Porto',ulke:'Portekiz',tz:'Europe/Lisbon',cams:[
  {n:'Ribeira ve Vila Nova de Gaia',v:'uHO6kd7pl8U'}]},
 {c:'New York',ulke:'ABD',tz:'America/New_York',cams:[
  {n:'Times Square',v:'VGnFLdQW39A'}]},
 {c:'Miami',ulke:'ABD',tz:'America/New_York',cams:[
  {n:'Hollywood Beach',v:'cmkAbDUEoyA'}]},
 {c:'Las Vegas',ulke:'ABD',tz:'America/Los_Angeles',cams:[
  {n:'The Strip',v:'Lwwtbe-5La0'}]},
 {c:'Los Angeles',ulke:'ABD',tz:'America/Los_Angeles',cams:[
  {n:'Venice Beach',v:'EO_1LWqsCNE'}]},
 {c:'Tokyo',ulke:'Japonya',tz:'Asia/Tokyo',cams:[
  {n:'Şiodome · Şimbaşi',v:'VM18f-IIUTw'}]},
 {c:'Koh Phangan',ulke:'Tayland',tz:'Asia/Bangkok',cams:[
  {n:'Plaj',v:'MW3fisTCXRQ'}]},
 {c:'Almanya turu',ulke:'Karışık',tz:'Europe/Berlin',cams:[
  {n:'Almanya kameraları',v:'Li3Dvqlo5uE'}]},
 {c:'Avusturya turu',ulke:'Karışık',tz:'Europe/Vienna',cams:[
  {n:'Avusturya kameraları',v:'NIuO6hrFTrg'}]},
 {c:'İtalya turu',ulke:'Karışık',tz:'Europe/Rome',cams:[
  {n:'İtalya kameraları',v:'OLEAL-U3CiI'}]},
 {c:'İspanya turu',ulke:'Karışık',tz:'Europe/Madrid',cams:[
  {n:'İspanya kameraları',v:'kUfuwa8mDrA'}]},
 {c:'Dünya turu',ulke:'Karışık',cams:[
  {n:'earthTV dünya',v:'HfgIFGbdGJ0'}]}
];
