(()=>{
'use strict';
const $=s=>document.querySelector(s), storage='mgCollections296', names=['Yolda','Çalışırken','Akşam'];
const norm=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim();
const url=s=>s?._url||s?.url_resolved||s?.url;
const valid=s=>s&&typeof s.name==='string'&&s.name.trim()&&typeof url(s)==='string'&&/^https?:\/\//i.test(url(s));
const same=(a,b)=>!!(a&&b&&((a.stationuuid&&a.stationuuid===b.stationuuid)||url(a)===url(b)));
const pack=s=>({name:s.name,stationuuid:s.stationuuid||'',url:url(s),_url:url(s),tags:String(s.tags||''),bitrate:Number(s.bitrate)||0});
let d;try{d=JSON.parse(localStorage.getItem(storage))}catch{}
let active=[0,1,2].includes(d?.active)?d.active:0;
let groups=names.map((n,i)=>{const g=d?.groups?.[i];return {name:typeof g?.name==='string'&&g.name.trim()?g.name.slice(0,22):n,items:Array.isArray(g?.items)?g.items.filter(valid).slice(0,30).map(pack):[]}});
const group=()=>groups[active];
const bar=document.createElement('div');bar.id='mgShelf';$('.hero').append(bar);
const dialog=document.createElement('dialog');dialog.id='mgLibrary';dialog.setAttribute('aria-labelledby','mgHeading');document.body.append(dialog);
const el=(tag,txt,cls)=>{let e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
function btn(label,fn,cls,aria){const b=el('button',label,cls);b.type='button';b.onclick=fn;if(aria)b.setAttribute('aria-label',aria);return b}
let message='',view='lists';
function note(text){message=text;if($('#mgMessage'))$('#mgMessage').textContent=text}
function save(){try{localStorage.setItem(storage,JSON.stringify({active,groups}));return true}catch{note('Depolama dolu. Değişiklik yalnızca bu oturumda geçerli.');return false}}
function playItem(s){
 const list=stations;
 let i=list.findIndex(x=>same(x,s));
 if(i<0){list.push(pack(s));i=list.length-1}
 if(dialog.open)dialog.close();
 window.select(i,true);
}
function shelf(){
 bar.replaceChildren(btn('Listelerim',()=>open('lists'),'mgOpen'),btn('Uyku',()=>open('sleep'),'mgSleep'));
 if(group().items.length){
 const strip=el('div',null,'mgStrip');strip.setAttribute('aria-label',group().name);
 group().items.forEach((s,i)=>strip.append(btn((i+1)+'  '+s.name,()=>playItem(s),'mgPreset',s.name+' çal')));
 bar.append(strip);
 }
}
function add(s){
 if(!valid(s))return note('Önce bir radyo seç.');
 if(group().items.some(x=>same(x,s)))return note('Bu radyo zaten listede.');
 if(group().items.length>=30)return note('Bir listeye en çok 30 radyo eklenebilir.');
 group().items.push(pack(s));note(s.name+' eklendi.');save();shelf();rows();
}
function rows(){
 const root=$('#mgRows');if(!root)return;root.replaceChildren();
 if(!group().items.length)root.append(el('p','Bu liste boş. Dinlediğin radyoyu ekle veya aşağıdan ara.'));
 group().items.forEach((s,i)=>{
 const row=el('div',null,'mgRow');
 const move=btn('↑',()=>{const a=group().items;[a[i-1],a[i]]=[a[i],a[i-1]];save();shelf();rows()},'mgMove',s.name+' yukarı taşı');move.disabled=!i;
 row.append(btn('▶  '+s.name,()=>playItem(s),'mgPlay'),move,btn('×',()=>{
 const list=group().items;list.splice(i,1);note(s.name+' çıkarıldı.');save();shelf();rows();
 const undo=btn('Geri al',()=>{if(list.length<30&&!list.some(x=>same(x,s))){list.splice(Math.min(i,list.length),0,s);save();shelf();rows();note('Radyo geri eklendi.')}else note('Listeyi kontrol et.')},'mgUndo');
 $('#mgMessage').append(undo)
 },'mgRemove',s.name+' listeden çıkar'));root.append(row)
 })
}
function open(tab){
 view=tab;message='';draw();
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function draw(){
 const top=el('div',null,'mgTop'),title=el('h2',view==='lists'?'Listelerim':'Uyku zamanlayıcısı');title.id='mgHeading';
 top.append(title,btn('Bitti',()=>dialog.close(),'mgDone'));
 const body=el('div',null,'mgBody'),msg=el('div',message);msg.id='mgMessage';msg.setAttribute('role','status');
 dialog.replaceChildren(top,body);
 if(view==='sleep'){
 const read=()=>{try{return JSON.parse(window.RadioNative.getSleepTimer())}catch{return {}}};
 const status=el('p');status.id='mgDeadline';
 const refresh=t=>{status.textContent=t.when>Date.now()?'Kapanış '+new Date(t.when).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+(t.fade?' · Yumuşak geçiş':''):'Etkin zamanlayıcı yok'};
 const old=read();refresh(old);
 const box=el('label','Son dakikada sesi azalt'),check=el('input');check.type='checkbox';check.checked=old.when>Date.now()?!!old.fade:true;box.prepend(check);
 function apply(n){
 try{
 const a=window.RadioNative,t=JSON.parse(n?a.setSleepTimer(n,check.checked):a.clearSleepTimer());
 if(t.error||n&&!(t.when>Date.now()))return note(t.error||'Süre ayarlanamadı.');
 refresh(t);note(n?'Süre ayarlandı.':'Zamanlayıcı iptal edildi.');
 window.dispatchEvent(new Event('turkradyo-schedules-changed'))
 }catch{note('Zamanlayıcıya ulaşılamadı.')}
 }
 const times=el('div',null,'mgTabs');for(const n of [15,30,60])times.append(btn(n+' dk',()=>apply(n)));
 body.append(status,box,times,btn('Zamanlayıcıyı iptal et',()=>apply(0),'mgCancel'),msg);return
 }
 const tabs=el('div',null,'mgTabs');
 groups.forEach((g,i)=>{let b=btn(g.name,()=>{active=i;message='';save();shelf();draw()});b.setAttribute('aria-pressed',String(i===active));tabs.append(b)});
 const editor=el('div',null,'mgEditor'),input=el('input');input.value=group().name;input.maxLength=22;input.setAttribute('aria-label','Liste adı');
 editor.append(input,btn('Kaydet',()=>{const value=input.value.trim();if(!value||groups.some((g,i)=>i!==active&&norm(g.name)===norm(value)))return note('Farklı bir liste adı yaz.');group().name=value;note('Ad kaydedildi.');save();draw();shelf()}));
 const list=el('div');list.id='mgRows';
 const search=el('input');search.type='search';search.placeholder='Radyo, tür veya şehir ara';search.setAttribute('aria-label',search.placeholder);search.id='mgQuery';
 const results=el('div');results.id='mgMatches';
 const catalogue=[];for(const s of [...stations,...storedArray('trCatalogCache')]){
 if(valid(s)&&!BAD.test([s.name,s.language,s.languagecodes,s.tags].join(' '))&&!catalogue.some(x=>same(x,s)))catalogue.push(s)
 }
 function find(){
 const terms=norm(search.value).split(/\s+/);
 const matches=catalogue.filter(s=>{const text=norm([s.name,s.tags,s.state,s.city].join(' '));return terms.every(t=>text.includes(t))});
 results.replaceChildren();if(!matches.length)results.append(el('p','Eşleşme yok.'));
 for(const s of matches.slice(0,30)){const row=el('div',null,'mgRow');row.append(btn('▶  '+s.name,()=>playItem(s),'mgPlay'),btn('+ Ekle',()=>add(s),'mgAdd',s.name+' ekle'));results.append(row)}
 if(matches.length>30)results.append(el('p','İlk 30 sonuç gösteriliyor. Aramayı daraltabilirsin.'));
 }
 search.oninput=find;
 body.append(tabs,editor,btn('Dinlediğim radyoyu ekle',()=>add(stations[index]),'mgNow'),msg,list,search,results);rows();find()
}
window.mgClose296=()=>{if(!dialog.open)return false;dialog.close();return true};
shelf();
})();