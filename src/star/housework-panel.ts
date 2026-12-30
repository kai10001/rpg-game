import { button } from '../cover';
import { districts, keepsakes, workshops, type Trial, type Workshop } from './housework';
import { maps } from './maps';
import { items, type State } from './state';

export function workPanel(w:Workshop,t:Trial,room:string){
 const a=w.prompt;
 let controls='',hint='';
 if(a.kind==='touch'){
   controls=button(a.action,'work:0','chosen');
 }else if(a.kind==='dial'){
   const rail=a.labels.map((label,i)=>'<span'+(t.index===i?' aria-current="step"':'')+'>'+label+'</span>').join('');
   controls='<div class="graduations">'+rail+'</div>'+button('‹　往前一格','work:0')+button('往後一格　›','work:1')+button(a.lock,'work:2','chosen');
   hint='目前停在「'+a.labels[t.index]+'」';
 }else{
   const pair=a.kind==='pair';
   hint=pair?'選出兩處相配的記號，重按可收回。':'依次動手，選錯了可以接著試。';
   const strip=a.target.map((_,i)=>'<span>'+(a.labels[t.picks[i]]??'◇')+'</span>').join(pair?' ＋ ':' › ');
   controls='<div class="imprints">'+strip+'</div>'+a.labels.map((label,i)=>{
     const chosen=t.picks.includes(i);
     return button((chosen?'✓ ':'')+label,'work:'+i,chosen?'chosen':'',!pair&&chosen);
   }).join('');
 }
 return `<section class="device handiwork" role="dialog" aria-label="${w.bench[2]}">
 <button class="cross" data-action="close" aria-label="放下工具">×</button>
 <small>${room}　／　屋裡的故事</small><h2>${w.bench[2]}</h2>
 <p>${w.clue}</p>${controls}
 ${hint?'<div role="status" class="'+(t.message?'retry':'')+'">'+(t.message||hint)+'</div>':''}</section>`;
}

export function houseJournal(s:State){
 const seen=(id:string)=>s.flags.includes('inspect-'+id),done=(id:string)=>s.flags.includes('work-'+id);
 const groups=districts.map((rooms,i)=>{
   const found=rooms.filter(seen);
   if(!found.length)return '';
   const n=rooms.filter(done).length,[name,item,story]=keepsakes[i];
   return '<p><b>'+name+'　'+n+' / '+rooms.length+'</b><br>'+ (n===rooms.length?story+'　✦ '+items[item]+' × 1':
     found.map(id=> (done(id)?'✓ ':'◇ ')+maps[id].name+(done(id)?'':'　去看看'+workshops[maps[id].lot!].bench[2])).join('<br>'))+'</p>';
 }).join('');
 return groups?'<h3>屋裡的故事　／　'+districts.flat().filter(done).length+' ・ 19</h3>'+groups:'';
}
