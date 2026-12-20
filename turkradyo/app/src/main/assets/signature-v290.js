/* MGtürk Signature: presentation only. Existing nodes retain their event handlers. */
(()=>{'use strict';
const $=s=>document.querySelector(s),A='https://appassets.androidplatform.net/assets/';
const paths={
 heart:'<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 8 15 8 15S25 10 20 5z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 genre:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3m9 6h-3m-6 9v-3m-9-6h3"/>',
 star:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
 zap:'<path d="m13 2-8 12h6l-1 8 9-13h-6z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 back:'<path d="m8 4-5 5 5 5M3 9h11a6 6 0 1 1 0 12"/>',
 top:'<path d="m3 6 3 13h12l3-13-6 5-3-8-3 8zM7 22h10"/>',
 note:'<path d="M9 17V5l10-2v12"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="16" cy="15" rx="3" ry="2.5"/>',
 theme:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
 eq:'<path d="M5 3v7m0 4v7m7-18v12m0 4v2m7-18v3m0 4v11M2 10h6m1 5h6m1-9h6"/>',
 radio:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="m5 6 13-4M7 10h10M7 14h2"/><circle cx="16" cy="16" r="2"/>'
};
const svg=n=>'<svg class="sig-icon" viewBox="0 0 24 24" aria-hidden="true">'+(paths[n]||paths.radio)+'</svg>';
function setText(e,v){if(e&&e.textContent!==v)e.textContent=v}
function attr(e,k,v){if(e&&e.getAttribute(k)!==v)e.setAttribute(k,v)}
function title(id,label,before,p2=false){if(!before)return;let e=$('#'+id);if(!e){e=document.createElement('h2');e.id=id;e.className='sig-section-title'+(p2?' sig-p2-only':'');e.textContent=label}if(e.nextElementSibling!==before)before.before(e)}
function copyCard(el,title,caption,art){
 if(!el)return;
 const old=el.querySelector('.sig-copy');
 if(old&&old.dataset.title===title)return;
 const b=document.createElement('b');b.className='sig-mini-art';b.innerHTML=svg(art);
 const copy=document.createElement('span');copy.className='sig-copy';copy.dataset.title=title;
 const t=document.createElement('strong');t.textContent=title;const c=document.createElement('small');c.textContent=caption;
 copy.append(t,c);el.replaceChildren(b,copy);
}
function mount(){
 document.documentElement.id='trSignature';
 document.body.classList.add('tr-signature');
 const top=$('.top'),hero=$('.hero');if(!top||!hero)return;
 if(!$('.sig-brand')){const brand=document.createElement('div');brand.className='sig-brand';brand.innerHTML='<span>MGtürk<span class="sig-brand-dot">.</span></span><small>RADYO</small>';$('#settingsBtn')?.before(brand)}
 let status=$('.sig-status');if(!status){status=document.createElement('div');status.className='sig-status';hero.prepend(status)}
 for(const el of [$('.live'),$('.nature-profile-pill')])if(el&&el.parentNode!==status)status.appendChild(el);
 const wave=$('.wave');
 if(wave&&!$('.sig-dial-art')){
  const art=document.createElement('div');art.className='sig-dial-art';art.setAttribute('aria-hidden','true');
  art.innerHTML=`<svg viewBox="0 0 720 282" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<linearGradient id="mgSky" x2="0" y2="1"><stop stop-color="#101936"/><stop offset=".42" stop-color="var(--sig-secondary)"/><stop offset=".79" stop-color="var(--sig-accent)"/><stop offset="1" stop-color="#ffcf93"/></linearGradient>
<radialGradient id="mgSun"><stop stop-color="#fff1bf" stop-opacity=".88"/><stop offset="1" stop-color="#ffba8e" stop-opacity="0"/></radialGradient>
<linearGradient id="mgSea" x2="0" y2="1"><stop stop-color="var(--sig-light)"/><stop offset=".28" stop-color="var(--sig-secondary)"/><stop offset="1" stop-color="#101421"/></linearGradient>
</defs>
<rect width="720" height="224" fill="url(#mgSky)"/>
<circle cx="317" cy="165" r="197" fill="url(#mgSun)"/><circle cx="317" cy="165" r="64" fill="#fff1c9"/>
<path d="M0 128Q99 158 143 165T299 199Q368 202 414 188T501 168T636 126L720 118V225H0" fill="#272443" opacity=".44"/>
<path d="M0 134L90 159L180 193L270 213L369 209L482 182L574 177L720 138V226H0" fill="#201e37" opacity=".7"/>
<g fill="#151932"><rect x="0" y="180" width="7" height="42"/><rect x="6" y="167" width="7" height="55"/><rect x="12" y="176" width="7" height="46"/><rect x="18" y="172" width="7" height="50"/><rect x="24" y="173" width="7" height="49"/><rect x="30" y="179" width="7" height="43"/><rect x="36" y="172" width="7" height="50"/><rect x="42" y="187" width="7" height="35"/><rect x="48" y="174" width="7" height="48"/><rect x="54" y="183" width="7" height="39"/><rect x="60" y="179" width="7" height="43"/><rect x="66" y="180" width="7" height="42"/><rect x="72" y="185" width="7" height="37"/><rect x="78" y="178" width="7" height="44"/><rect x="84" y="192" width="7" height="30"/><rect x="90" y="180" width="7" height="42"/><rect x="96" y="190" width="7" height="32"/><rect x="102" y="185" width="7" height="37"/><rect x="108" y="187" width="7" height="35"/><rect x="114" y="191" width="7" height="31"/><rect x="120" y="185" width="7" height="37"/><rect x="126" y="198" width="7" height="24"/><rect x="132" y="186" width="7" height="36"/><rect x="138" y="196" width="7" height="26"/><rect x="144" y="190" width="7" height="32"/><rect x="150" y="192" width="7" height="30"/><rect x="156" y="196" width="7" height="26"/><rect x="162" y="191" width="7" height="31"/><rect x="168" y="204" width="7" height="18"/><rect x="174" y="191" width="7" height="31"/><rect x="180" y="201" width="7" height="21"/><rect x="186" y="195" width="7" height="27"/><rect x="192" y="197" width="7" height="25"/><rect x="198" y="201" width="7" height="21"/><rect x="204" y="196" width="7" height="26"/><rect x="210" y="207" width="7" height="15"/><rect x="216" y="196" width="7" height="26"/><rect x="222" y="205" width="7" height="17"/><rect x="228" y="199" width="7" height="23"/><rect x="234" y="202" width="7" height="20"/><rect x="240" y="204" width="7" height="18"/><rect x="246" y="200" width="7" height="22"/><rect x="252" y="211" width="7" height="11"/><rect x="258" y="200" width="7" height="22"/><rect x="264" y="210" width="7" height="12"/><rect x="270" y="202" width="7" height="20"/><rect x="276" y="205" width="7" height="17"/><rect x="282" y="207" width="7" height="15"/><rect x="288" y="203" width="7" height="19"/><rect x="294" y="214" width="7" height="8"/><rect x="300" y="202" width="7" height="20"/><rect x="306" y="213" width="7" height="9"/><rect x="312" y="205" width="7" height="17"/><rect x="318" y="208" width="7" height="14"/><rect x="324" y="209" width="7" height="13"/><rect x="330" y="204" width="7" height="18"/><rect x="336" y="215" width="7" height="7"/><rect x="342" y="203" width="7" height="19"/><rect x="348" y="212" width="7" height="10"/><rect x="354" y="204" width="7" height="18"/><rect x="360" y="207" width="7" height="15"/><rect x="366" y="207" width="7" height="15"/><rect x="372" y="202" width="7" height="20"/><rect x="378" y="211" width="7" height="11"/><rect x="384" y="200" width="7" height="22"/><rect x="390" y="211" width="7" height="11"/><rect x="396" y="200" width="7" height="22"/><rect x="402" y="204" width="7" height="18"/><rect x="408" y="203" width="7" height="19"/><rect x="414" y="199" width="7" height="23"/><rect x="420" y="208" width="7" height="14"/><rect x="426" y="196" width="7" height="26"/><rect x="432" y="207" width="7" height="15"/><rect x="438" y="196" width="7" height="26"/><rect x="444" y="200" width="7" height="22"/><rect x="450" y="199" width="7" height="23"/><rect x="456" y="194" width="7" height="28"/><rect x="462" y="204" width="7" height="18"/><rect x="468" y="192" width="7" height="30"/><rect x="474" y="202" width="7" height="20"/><rect x="480" y="192" width="7" height="30"/><rect x="486" y="196" width="7" height="26"/><rect x="492" y="194" width="7" height="28"/><rect x="498" y="190" width="7" height="32"/><rect x="504" y="198" width="7" height="24"/><rect x="510" y="187" width="7" height="35"/><rect x="516" y="198" width="7" height="24"/><rect x="522" y="186" width="7" height="36"/><rect x="528" y="190" width="7" height="32"/><rect x="534" y="189" width="7" height="33"/><rect x="540" y="185" width="7" height="37"/><rect x="546" y="192" width="7" height="30"/><rect x="552" y="181" width="7" height="41"/><rect x="558" y="192" width="7" height="30"/><rect x="564" y="180" width="7" height="42"/><rect x="570" y="184" width="7" height="38"/><rect x="576" y="182" width="7" height="40"/><rect x="582" y="179" width="7" height="43"/><rect x="588" y="186" width="7" height="36"/><rect x="594" y="175" width="7" height="47"/><rect x="600" y="186" width="7" height="36"/><rect x="606" y="174" width="7" height="48"/><rect x="612" y="178" width="7" height="44"/><rect x="618" y="175" width="7" height="47"/><rect x="624" y="172" width="7" height="50"/><rect x="630" y="178" width="7" height="44"/><rect x="636" y="168" width="7" height="54"/><rect x="642" y="179" width="7" height="43"/><rect x="648" y="167" width="7" height="55"/><rect x="654" y="172" width="7" height="50"/><rect x="660" y="168" width="7" height="54"/><rect x="666" y="165" width="7" height="57"/><rect x="672" y="171" width="7" height="51"/><rect x="678" y="161" width="7" height="61"/><rect x="684" y="173" width="7" height="49"/><rect x="690" y="159" width="7" height="63"/><rect x="696" y="164" width="7" height="58"/><rect x="702" y="160" width="7" height="62"/><rect x="708" y="157" width="7" height="65"/><path d="M430 204v-23h5q2-15 16-17l1-7 1 7q14 2 16 17h6v25zm-9-6v-43l2-17 2 17v43zm59 0v-43l2-17 2 17v43z"/></g>
<rect y="220" width="720" height="62" fill="url(#mgSea)"/>
<g fill="none" stroke="#13172a"><path stroke-width="5" d="M-10 139Q360 154 730 135"/><path stroke-width="2.7" d="M-10 126Q65 108 131 44Q351 205 571 44Q647 107 730 121"/>
<path stroke-width="1.3" d="M142 52V144"/><path stroke-width="1.3" d="M153 59V144"/><path stroke-width="1.3" d="M164 66V144"/><path stroke-width="1.3" d="M175 73V144"/><path stroke-width="1.3" d="M186 79V144"/><path stroke-width="1.3" d="M197 85V145"/><path stroke-width="1.3" d="M208 90V145"/><path stroke-width="1.3" d="M219 96V145"/><path stroke-width="1.3" d="M230 100V145"/><path stroke-width="1.3" d="M241 104V145"/><path stroke-width="1.3" d="M252 108V145"/><path stroke-width="1.3" d="M263 112V145"/><path stroke-width="1.3" d="M274 115V145"/><path stroke-width="1.3" d="M285 117V146"/><path stroke-width="1.3" d="M296 119V146"/><path stroke-width="1.3" d="M307 121V146"/><path stroke-width="1.3" d="M318 123V146"/><path stroke-width="1.3" d="M329 124V146"/><path stroke-width="1.3" d="M340 124V146"/><path stroke-width="1.3" d="M351 125V146"/><path stroke-width="1.3" d="M362 124V145"/><path stroke-width="1.3" d="M373 124V145"/><path stroke-width="1.3" d="M384 123V145"/><path stroke-width="1.3" d="M395 121V145"/><path stroke-width="1.3" d="M406 119V145"/><path stroke-width="1.3" d="M417 117V145"/><path stroke-width="1.3" d="M428 115V145"/><path stroke-width="1.3" d="M439 112V145"/><path stroke-width="1.3" d="M450 108V144"/><path stroke-width="1.3" d="M461 104V144"/><path stroke-width="1.3" d="M472 100V144"/><path stroke-width="1.3" d="M483 96V144"/><path stroke-width="1.3" d="M494 90V144"/><path stroke-width="1.3" d="M505 85V143"/><path stroke-width="1.3" d="M516 79V143"/><path stroke-width="1.3" d="M527 73V143"/><path stroke-width="1.3" d="M538 66V142"/><path stroke-width="1.3" d="M549 59V142"/><path stroke-width="1.3" d="M560 52V142"/></g>
<path fill="#0b1122" d="M123 216l4-179h9l3 179zm439 1 4-180h10l3 180zM0 181q67 7 157 39l51 13-208 12zm720-16q-42 6-138 41l-88 16 226 22z"/>
<g fill="#ffd0ae"><circle cx="131" cy="36" r="2.6"/><circle cx="571" cy="36" r="2.6"/></g>
<g stroke-linecap="round" fill="none" stroke="#ffedbf"><path opacity="0.7" stroke-width="1" d="M316 221h4"/><path opacity="0.34" stroke-width="2" d="M283 222h11"/><path opacity="0.34" stroke-width="3" d="M343 223h18"/><path opacity="0.7" stroke-width="1" d="M328 224h25"/><path opacity="0.34" stroke-width="2" d="M278 225h7"/><path opacity="0.34" stroke-width="3" d="M334 226h14"/><path opacity="0.7" stroke-width="1" d="M340 227h21"/><path opacity="0.34" stroke-width="2" d="M277 228h28"/><path opacity="0.34" stroke-width="3" d="M322 229h10"/><path opacity="0.7" stroke-width="1" d="M350 230h17"/><path opacity="0.34" stroke-width="2" d="M281 231h24"/><path opacity="0.34" stroke-width="3" d="M309 232h6"/><path opacity="0.7" stroke-width="1" d="M357 233h13"/><path opacity="0.34" stroke-width="2" d="M290 234h20"/><path opacity="0.34" stroke-width="3" d="M295 235h27"/><path opacity="0.7" stroke-width="1" d="M360 236h9"/><path opacity="0.34" stroke-width="2" d="M302 237h16"/><path opacity="0.34" stroke-width="3" d="M282 238h23"/><path opacity="0.7" stroke-width="1" d="M358 239h5"/><path opacity="0.34" stroke-width="2" d="M317 240h12"/><path opacity="0.34" stroke-width="3" d="M273 241h19"/><path opacity="0.7" stroke-width="1" d="M350 242h26"/><path opacity="0.34" stroke-width="2" d="M333 243h8"/><path opacity="0.34" stroke-width="3" d="M267 244h15"/><path opacity="0.7" stroke-width="1" d="M338 245h22"/><path opacity="0.34" stroke-width="2" d="M348 246h4"/><path opacity="0.34" stroke-width="3" d="M268 247h11"/><path opacity="0.7" stroke-width="1" d="M323 248h18"/><path opacity="0.34" stroke-width="2" d="M360 249h25"/><path opacity="0.34" stroke-width="3" d="M273 250h7"/><path opacity="0.7" stroke-width="1" d="M306 251h14"/><path opacity="0.34" stroke-width="2" d="M368 252h21"/><path opacity="0.34" stroke-width="3" d="M284 253h28"/><path opacity="0.7" stroke-width="1" d="M289 254h10"/><path opacity="0.34" stroke-width="2" d="M370 255h17"/><path opacity="0.34" stroke-width="3" d="M300 256h24"/><path opacity="0.7" stroke-width="1" d="M274 257h6"/><path opacity="0.34" stroke-width="2" d="M367 258h13"/><path opacity="0.34" stroke-width="3" d="M318 259h20"/><path opacity="0.7" stroke-width="1" d="M263 260h27"/><path opacity="0.34" stroke-width="2" d="M357 261h9"/><path opacity="0.34" stroke-width="3" d="M337 262h16"/><path opacity="0.7" stroke-width="1" d="M257 263h23"/><path opacity="0.34" stroke-width="2" d="M342 264h5"/><path opacity="0.34" stroke-width="3" d="M355 265h12"/><path opacity="0.7" stroke-width="1" d="M258 266h19"/><path opacity="0.34" stroke-width="2" d="M323 267h26"/><path opacity="0.34" stroke-width="3" d="M369 268h8"/><path opacity="0.7" stroke-width="1" d="M265 269h15"/><path opacity="0.34" stroke-width="2" d="M303 270h22"/><path opacity="0.34" stroke-width="3" d="M378 271h4"/><path opacity="0.7" stroke-width="1" d="M279 272h11"/><path opacity="0.34" stroke-width="2" d="M282 273h18"/><path opacity="0.34" stroke-width="3" d="M381 274h25"/><path opacity="0.7" stroke-width="1" d="M298 275h7"/><path opacity="0.34" stroke-width="2" d="M265 276h14"/><path opacity="0.34" stroke-width="3" d="M376 277h21"/><path opacity="0.7" stroke-width="1" d="M320 278h28"/><path opacity="0.34" stroke-width="2" d="M252 279h10"/><path opacity="0.34" stroke-width="3" d="M364 280h17"/></g>
<g fill="#0a1222"><path d="M364 242h98l-9 8h-77zm11-3v-6h72v6zm10-9v-5h49v5zm24-6v-9h7v9z"/><path d="M0 252l78-6 34 4 78 4 73 28H0zm720-1-105-4-158 35h263z"/></g>
<path stroke="#101829" fill="none" stroke-width="3" stroke-linecap="round" d="M368 61q9-3 16 5 4-10 15-12m11 29q6-3 13 2 2-7 11-10M221 81q8-3 13 2 3-8 13-9"/></svg>`;
  wave.appendChild(art);
 }
 attr($('.logo'),'aria-hidden','true');
 const now=$('#now');attr(now,'role','heading');attr(now,'aria-level','1');
 const quick=$('.tr-product-quick');
 setText($('.tr-product-title'),'Kütüphanen');
 if(quick){const m={favorites:['Favoriler','heart'],all:['Radyolar','radio'],genre:['Tür modu','genre'],smart:['Akıllı radyo','star']};quick.querySelectorAll('button').forEach(b=>{const d=m[b.dataset.q];if(d)copyCard(b,d[0],'',d[1])})}
 const modes=$('.modes');title('sigExploreTitle','Keşfet & kişiselleştir',modes);
 if(modes){
  const modeCopy={favorites:['Akıllı zapping','Yeni bir istasyon keşfet','zap'],recent:['Son dinlenenler','Kaldığın yerden devam','clock'],top:['Top 20','Popüler istasyonlar','top'],themes:['Temalar','Sana ait bir atmosfer','theme'],eq:['Eşitleyici','Sesi kendine göre ayarla','eq'],all:['Tüm radyolar','Türkiye kataloğunu aç','grid']};
  modes.querySelectorAll('.mode').forEach(b=>{const d=b.hasAttribute('data-last-radio')?['Son radyo','Önceki istasyona dön','back']:b.hasAttribute('data-nota-ai')?['NOTA AI','Deneysel nota analizi','note']:modeCopy[b.dataset.mode];if(d)copyCard(b,...d)});
 }
 const grid=$('#p2UnifiedPremiumGrid263');title('sigStudioTitle','Dinleme stüdyosu',grid,true);
 const bazCopy={zap:['Zapping','zap'],favorites:['Favoriler','heart'],back:['Önceki radyo','back'],recent:['Son dinlenenler','clock'],tracks:['Son 50','note'],groups:['Türkiye grupları','grid']};
 document.querySelectorAll('#trBazGrid [data-baz]').forEach(b=>{const d=bazCopy[b.dataset.baz];if(!d)return;const icon=b.querySelector('.trBazIcon');if(icon&&!icon.querySelector('.sig-icon'))icon.innerHTML=svg(d[1]);setText(b.querySelector('strong'),d[0]);attr(b,'aria-label',d[0])});
 const picker=$('#profileModal .nature-shell');
 if(picker){
  setText(picker.querySelector('.nature-sub'),'Tema tüm profillerde korunur');
  setText(picker.querySelector('[data-prof="1"] strong'),'Profil 1 • Standart');
  setText(picker.querySelector('[data-prof="1"] small'),'Radyo ve keşif kısayolları');
  setText(picker.querySelector('[data-prof="2"] strong'),'Profil 2 • Tüm özellikler');
  setText(picker.querySelector('[data-prof="2"] small'),'Kompakt dinleme stüdyosu ve gelişmiş araçlar');
  if(!$('#sigThemeShortcut')){const b=document.createElement('button');b.id='sigThemeShortcut';b.dataset.sigThemes='1';b.innerHTML=svg('theme')+'<span>Temalar</span>';picker.appendChild(b)}
 }
 setText($('#natureThemeModal .nature-sub'),'Tüm profiller • 50 renk paleti');
 setText($('#natureThemeModal .nature-foot'),'Seçtiğin tema arka plana, kartlara ve özellik panellerine uygulanır. Profil değiştirsen de aynı tema korunur.');
 const captions={v12Similar:'Dinlediğine benzer',v12Genres:'Türlere göre keşfet',v12Smart:'Yavaşla, dinlemeye devam et',p2DNA:'Bağlantını yakından tanı',p2Tracks:'Şarkı geçmişin',p2Alarm:'Güne radyoyla başla',p2Sleep:'Süreyi sen belirle',p2Genres:'Türkiye’yi tür tür keşfet'};
 Object.entries(captions).forEach(([id,caption])=>{const e=$('#'+id);attr(e?.querySelector('.p263Label'),'data-caption',caption);if(e)attr(e,'aria-label',(e.querySelector('.p263Label')?.textContent||'')+' — '+caption)});
 const tools=$('.radio-tools-v6');
 if(tools){let box=$('#sigTools');if(!box){box=document.createElement('details');box.id='sigTools';box.className='sig-tools';box.open=window.trMemory?.get('trToolsOpen293',false)===true;box.addEventListener('toggle',()=>window.trMemory?.set('trToolsOpen293',box.open));box.innerHTML='<summary><span>Yayın araçları<small>Ses, kalite ve bağlantı</small></span><span class="sig-chevron" aria-hidden="true">⌄</span></summary>';($('.mini')||modes)?.before(box)}if(tools.parentNode!==box)box.appendChild(tools)}
 document.querySelectorAll('.bottom [data-nav]').forEach(b=>{attr(b,'aria-label',({home:'Ana sayfa',discover:'Keşfet',favorites:'Favoriler',settings:'Ayarlar'})[b.dataset.nav]);attr(b,'aria-current',b.classList.contains('active')?'page':'false')});
 decoratePanel();
}
function decoratePanel(){
 const s=$('#sheet');if(s?.classList.contains('show')){
  const search=$('#search');if(search?.style.display!=='none')attr(search,'placeholder','İstasyon veya tür ara…');
  document.querySelectorAll('#list .item[data-i]').forEach(e=>{attr(e,'tabindex','0');attr(e,'role','button');attr(e,'aria-label',(e.querySelector('.itName')?.textContent||'Radyo')+' dinle');attr(e.querySelector('.fav'),'aria-label','Favoriyi değiştir')});
 }
 document.querySelectorAll('.p2Switch').forEach(b=>{attr(b,'role','switch');attr(b,'aria-checked',String(b.classList.contains('on')));attr(b,'aria-label',b.closest('.p2SettingRow')?.querySelector('strong')?.textContent||'Ses ayarı')});
}
let opener=null;
function topOverlay(){return [...document.querySelectorAll('.sheet.show,.nature-modal.show')].at(-1)}
function settleFocus(){const o=topOverlay();if(!o){if(opener?.isConnected){opener.focus({preventScroll:true});opener=null}return}if(!o.contains(document.activeElement)){const close=o.querySelector('#closeSheet,[data-close],[data-pclose]');close?.focus({preventScroll:true})}}
function boot(){
 if(!$('#signatureV290Css')){const css=document.createElement('link');css.id='signatureV290Css';css.rel='stylesheet';css.href=A+'signature-v290.css?v=293';document.head.appendChild(css)}
 [0,400,1300,3000,5500].forEach(ms=>setTimeout(mount,ms));
 window.addEventListener('click',e=>{
  const b=e.target.closest('button,[role="button"]');if(!b)return;
  if(b.id==='sigThemeShortcut')$('#profileModal')?.classList.remove('show');
  if(!topOverlay())opener=b;
  setTimeout(()=>{decoratePanel();settleFocus()},100);
  if(b.closest('[data-prof],.nature-profile-pill,[data-use],#natureReset'))[300,1100,2700].forEach(ms=>setTimeout(mount,ms));
 },true);
 const closeOverlay=window.trCloseTopOverlay;
 if(closeOverlay)window.trCloseTopOverlay=()=>{const closed=closeOverlay();if(closed)requestAnimationFrame(settleFocus);return closed};
 document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('.item[data-i]')){e.preventDefault();e.target.click();return}
  if(e.key!=='Tab')return;const o=topOverlay();if(!o)return;
  const nodes=[...o.querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter(n=>!n.disabled&&n.getClientRects().length);
  if(!nodes.length)return;const first=nodes[0],last=nodes.at(-1);
  if(e.shiftKey&&(document.activeElement===first||!o.contains(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!o.contains(document.activeElement))){e.preventDefault();first.focus()}
 });
 window.addEventListener('turkradyo-theme-synced',()=>setTimeout(mount,0));
 window.addEventListener('turkradyo-profile-changed',()=>setTimeout(mount,0));
 window.addEventListener('pageshow',()=>setTimeout(mount,0));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
