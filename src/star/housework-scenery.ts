import { Group, type Sprite } from 'three';
import type { Box,Light } from './landmarks';
import type { Letter } from './alley';
import type { Site } from './maps';
import type { Workshop } from './housework';
import { propModel } from '../prop-model';

const oak=0x704035, cedar=0xaa603a, rim=0xdb9144, gold=0xffce68, wax=0xffe8b2,
 ink=0x2b2339, slate=0x49445d, steel=0x989fb4, red=0xc43343, russet=0x882743,
 teal=0x227274, blue=0x355989, ice=0x92e6ff, mint=0x7cf0cb, leaf=0x6b9b49, violet=0xaf91ed;
const sides=[-1,1],tau=Math.PI*2;
const woodgrain=[0x9a5939,0xb87043,0x8e4b39];
const accents=[0xecba48,0x5ed8bb,0xee625d,0xffb861,0x85cfe8,0xc49cfc];

// Work in metres relative to the actual site, including positions from the map editor.
function station(box:Box,root:Group,x:number,z:number){
 const group=new Group();
 root.add(group);group.position.set(x,0,z);
 const part=(a:number,y:number,v:number,w:number,h:number,d:number,c:number,roll=0,glow=false,parent=group,tilt=0)=>
   box(a,y,v,w,h,d,c,glow?-2:-1,parent,tilt,roll);
 const hoop=(a:number,y:number,z:number,r:number,c:number,thick=.05)=>{
   for(let i=0;i<16;i++){
     const f=tau*i/16;
     part(a-r*Math.sin(f),y+r*Math.cos(f),z,r*.42,thick,.09,c,f);
   }
 };
 const sparkle=(a:number,y:number,z:number,size:number,c:number,parent=group)=>{
   part(a,y,z,size*.28,size,.045,c,0,true,parent);
   part(a,y,z,size*.87,size*.28,.05,c,0,true,parent);
 };
 const table=(w=1.34,h=.65,d=.81)=>{
   for(const i of sides){
     part(i*w*.38,h*.5,0,.13,h,d*.66,oak);
     part(i*w*.38,.09,0,.2,.18,d*.81,cedar);
   }
   part(0,h-.16,0,w-.14,.22,d-.12,oak);
   for(let k=0;k<3;k++)part(0,h-.06,(k-1)*d/3,w,.12,d/3-.008,woodgrain[k]);
   part(0,h-.17,d*.5-.045,.31,.064,.046,rim);
 };
 const sail=(y:number)=>{
   const boat=new Group();group.add(boat);boat.position.y=y;
   part(0,0,0,.79,.15,.33,red,0,false,boat);
   part(0,.057,.01,.88,.045,.356,wax,0,false,boat);
   for(const i of sides)part(i*.41,.065,0,.18,.09,.32,cedar,i*.59,false,boat);
   part(-.08,.36,0,.046,.7,.05,oak,0,false,boat);
   for(let j=0;j<6;j++)part(.111-j*.029,.215+j*.075,.01,.37-j*.055,.078,.05,j===1?teal:wax,0,false,boat);
   part(-.18,.69,0,.22,.11,.057,red,0,false,boat);
   return boat;
 };
 return {group,part,table,sail,hoop,sparkle};
}

// The original keepsake and the second witness have their own shapes, even when the room is empty.
export function houseObject(box:Box,root:Group,w:Workshop,site:Site,done:boolean){
 const {group,part:b,table,sail,sparkle}=station(box,root,site.x,site.z);
 const local=site.id.startsWith('local-');
 const motif=w.motif;
 if(local&&motif==='wick'){
   for(const i of sides)b(i*.57,.68,0,.12,1.36,.15,oak);
   for(const i of sides)b(0,.93,i*.018,1.52,.17,.095,wax,i*.49);
   b(0,.93,.11,.29,.29,.09,red,.78);b(0,.93,.167,.12,.12,.03,gold,.78);
   return 1.38;
 }
 if(local&&motif==='watch'){
   table(1);
   for(const i of sides){
     b(.28*i,1.026,0,.048,.74,.09,rim);
     b(0,1.027+i*.355,0,.73,.084,.41,oak);
     for(let j=0;j<5;j++)b(0,1.027+i*(.04+.061*j),0,.083+j*.079,.065,.083+j*.046,ice);
   }
   for(let j=0;j<4;j++)b(0,1.027+(done?1:-1)*(.11+.06*j),.134,.048+j*.076,.066,.04,gold,0,true);
   return 1.46;
 }
 if(!local){
   if(motif==='boat'){
     table();if(!done)sail(.745);
     else for(let i=0;i<4;i++)b(-.3+i*.16,.68,-.1+.04*i,.11,.04,.13,ice);
     b(.48,.71,.18,.17,.12,.18,wax);
     return done?.82:1.51;
   }
   if(motif==='wick'||motif==='tags'||motif==='train'||motif==='strap'||motif==='star'||motif==='loaf'){
     table();
     if(motif==='wick'){
       b(0,.669,0,.93,.03,.56,wax);
       for(let i=-1;i<=1;i++)b(i*.19,.716,0,.063,.062,.29,i===0?rim:slate);
       b(.48,.83,0,.19,.34,.25,rim);
     }else if(motif==='strap'){
       for(const i of sides)b(i*.28,1.04,0,.11,.8,.12,oak);
       b(0,1.41,0,.9,.12,.12,cedar);
       for(let j=-1;j<=1;j++){
         b(j*.23,1.24,.054,.075,.32,.066,russet);
         if(j!==0||done){b(j*.23,1.06,.094,.146,.16,.15,j===0?blue:rim);b(j*.23,.99,.1,.18,.043,.155,gold)}
       }
     }else if(motif==='loaf'){
       for(const i of sides){
         b(i*.29,.7,0,.45,.059,.52,slate);
         b(i*.29,.78,0,.43,.137,.45,done?cedar:rim);
         if(!done)b(i*.29,.9,0,i<0?.31:.21,i<0?.18:.1,.35,gold,.12*i);
       }
     }else if(motif==='train'){
       for(let i=-2;i<=2;i++){
         b(i*.157,.94-Math.abs(i)*.043,0,.178,.59,.1,i%2?gold:wax,-i*.303);
         if(i!==-2)b(i*.17,1.08-Math.abs(i)*.05,.061,.093,.079,.03,teal,-i*.303);
       }
       b(0,.694,.076,.139,.08,.043,red);
     }else if(motif==='tags'){
       for(const i of sides){
         const x=i*(done?.184:.29);
         b(x,.955,0,.353,.59,.089,wax,done?0:i*.14);
         b(x,1.17,.05,.069,.069,.033,ink);
         for(let j=0;j<(i<0?2:3);j++)b(x+i*.035,.869+j*.086,.062,.101,.08,.04,red,.72);
         b(x-i*.096,.96,.078,.098,.11,.046,gold);
       }
     }else{
       b(0,1.092,0,1.064,.89,.098,blue);
       for(let j=0;j<10;j++)sparkle(.43*Math.sin(j*2.7),1.07+.34*Math.cos(j*1.65),.064,.056+(j%3)*.023,wax);
       sparkle(0,1.096,.089,.282,done?gold:ice);
     }
     return ['wick','loaf'].includes(motif)?1.08:1.56;
   }
 }
 const h=propModel(site.detail!.model,site.name,(x,y,z,a,v,d,c,roll,tilt)=>b(x,y,z,a,v,d,c,roll,false,group,tilt));
 if(!local){
   if(motif==='mortar'){
     b(0,1.09,0,.344,.064,.34,gold);
     for(const i of sides)b(.16+i*.027,.986,.202,.045,.26,.05,gold,i*.26);
     if(done)b(0,1.27,0,.32,.048,.32,wax);
   }
   if(motif==='winch')b(0,.36,.02,.43,.128,.144,wax);
   if(motif==='lens'||motif==='sight')b(0,.506,.118,.065,.21,.046,wax);
   if(motif==='glove')for(const i of [0,1])b(-.122-i*.071,.789,-.197,.062,.013,.16,done?gold:ink);
   if(motif==='kennel')b(0,1.01,.129,.45,.053,.05,red);
   if(motif==='sling')for(const i of sides)b(i*.259,.862,.183,.104,.57,.102,red,i*.28);
 }
 return h.height;
}

export function workModel(box:Box,light:Light,root:Group,label:Letter,w:Workshop,site:Site,read:boolean,done:boolean){
 const {x,z}=site;
 const {group,part:b,table,sail,hoop,sparkle}=station(box,root,x,z);
 const motif=w.motif,accent=accents[w.district];
 let height=1.6,animate:((time:number)=>void)|undefined;
 // Squared-off work mats keep the clear aisle visible; a brass catch glints after reading.
 b(0,.046,0,1.49,.026,1.09,[teal,blue,slate,russet,blue,0x573d74][w.district]);
 for(const i of sides)b(i*.65,.063,0,.044,.013,1.06,accent);
 if(read&&!done){sparkle(.49,.134,.49,.171,gold);light(x+.49,.21,z+.49,1.05,gold)}
 switch(motif){
 case 'mortar':{
   table(1.58);
   for(let j=0;j<4;j++)b(-.17,.7+.082*j,0,.4+.107*j,.09,.33+.079*j,j%2?steel:slate);
   b(-.17,.995,0,.566,.03,.44,done?gold:leaf);
   b(-.3,1.19,0,.132,.71,.138,oak,.49);
   b(-.446,1.445,0,.155,.121,.16,rim,.49);
   b(.422,.843,-.074,.31,.39,.327,0xe48a1f);
   b(.422,1.04,-.074,.239,.086,.25,done?oak:gold);
   b(.422,.835,.103,.183,.149,.04,wax);
   if(done)for(let i=0;i<3;i++){
     b(.17+i*.161,.734,.252,.145,.153,.18,wax,.08*i);
     b(.17+i*.161,.744,.252,.032,.172,.19,gold);
   }
   break;
 }
 case 'boat':{
   for(let j=0;j<20;j++){
     const a=j*tau/20,v=new Group();group.add(v);v.rotation.y=a;
     b(0,.38,.669,.243,.66,.11,woodgrain[j%3],0,false,v);
     for(const y of [.203,.547])b(0,y,.729,.247,.068,.036,slate,0,false,v);
   }
   group.scale.z=.79;
   b(0,.455,0,1.01,.214,1.01,teal);
   for(let j=0;j<9;j++)b(0,.57,(j-4)*.138,1.28-.028*(j-4)**2,.042,.145,0x399ea8);
   for(const i of sides)b(i*.23,.599,i*.36,.39,.02,.051,ice,0,true);
   if(done){
     const ship=sail(.615);
     animate=t=>{ship.rotation.z=.066*Math.sin(t*2.19);ship.position.y=.627+.021*Math.sin(t*2.19+.51);ship.position.x=.092*Math.cos(t*.79)};
   }
   height=done?1.42:.75;break;
 }
 case 'wick':case 'sling':{
   const tall=motif==='sling',lit=done;
   table(1.25,.5);
   if(tall){
     for(const i of sides){
       b(i*.456,1.14,0,.098,1.28,.152,cedar);
       b(i*(done?.252:.36),done?1.249:.666,.125,.122,done?.94:.37,.123,red,done?-.34*i:0);
       for(let j=0;j<3;j++)b(i*(done?.256:.36),done?1.36+j*.06:.57+j*.06,.195,.099,.022,.027,wax);
     }
     b(0,1.69,0,1.11,.116,.14,oak);
   }
   const y=tall&&done?1.045:.826;
   if(!tall||done){
     for(const i of sides){
       b(0,y+i*.303,0,.593,.083,.522,slate);
       b(i*.215,y,0,.057,.63,.353,rim);
     }
     hoop(0,y+.438,0,.125,rim);
     b(0,y,0,.387,.553,.367,lit?gold:blue,0,lit);
     b(0,y,.19,.159,.252,.046,lit?wax:ink,0,lit);
     if(lit)light(x,y,z+.225,2.56,0xff8a31);
   }
   height=tall?1.8:1.426;break;
 }
 case 'scale':{
   table(1.58,.57);
   b(0,1.004,0,.083,.89,.125,rim);
   hoop(0,1.44,.03,.107,gold);
   b(0,1.337,0,1.44,.087,.083,slate,done?0:.249);
   for(const i of sides){
     const y=.877+(done?0:i*.151);
     for(const j of sides)b(i*.525+j*.084,y+.221,0,.028,.472,.032,gold,j*.39);
     b(i*.525,y,0,.488,.089,.411,rim);
     if(i<0)b(i*.525,y+.137,0,.293,.206,.27,slate);
     else if(done){
       b(.525,y+.139,0,.32,.245,.28,wax);b(.525,y+.265,0,.228,.048,.242,red);
     }
   }
   break;
 }
 case 'glove':case 'watch':case 'tags':case 'chart':{
   table(1.46);
   const paper=motif!=='glove';
   b(0,1.106,-.117,1.282,.923,.125,oak);
   b(0,1.106,-.041,1.147,.796,.043,paper?wax:teal);
   if(motif==='glove'){
     b(0,1.004,0,.593,.385,.099,cedar);
     b(0,.813,0,.61,.13,.113,blue);
     b(-.34,1.087,0,.17,.344,.11,cedar,.55);
     for(let j=0;j<4;j++){
       b(-.202+j*.139,1.305,0,.116,.269,.115,cedar);
       if(j<2)b(-.202+j*.139,1.366,.052,.117,.151,.032,done?gold:ink);
     }
     for(let j=0;j<8;j++)b(.428,.684+j*.039,.173,.19,.04,.191,j%2?rim:gold);
   }else if(motif==='watch'){
     for(let j=0;j<4;j++){
       b(0,1.293-j*.152,0,1.08,.017,.027,rim);
       if(j!==3||done)for(let i=0;i<5;i++)b(-.286+i*.101,1.367-j*.152,0,.069,.05,.027,j===3?teal:slate,Math.sin(i+j));
     }
     if(done)b(.384,.877,.01,.124,.106,.047,red);
     b(.46,.91,.19,.047,.589,.052,blue,-.29);
   }else if(motif==='tags'){
     for(let j=-1;j<2;j++){
       b(j*.34,1.298,0,.088,.073,.115,slate);
       b(j*.34,1.094,.061,.262,.356,.072,[blue,teal,russet][1+j],j*.085);
     }
     b(0,.835,.264,.769,.329,.366,oak);
     b(0,.837,.275,.094,.354,.38,rim);
     if(done){
       for(let j=0;j<5;j++)b(.102*Math.sin(j*tau/5),.899+.101*Math.cos(j*tau/5),.477,.088,.103,.036,red);
       b(0,.9,.49,.149,.146,.044,gold);
     }
   }else{
     b(0,1.093,0,1.06,.7,.057,teal);
     for(let i=0;i<=12;i++){
       const u=(i-6)*.071,y=1.086+.212*Math.cos(i*.515);
       b(u,y,.046,.074,.045,.037,done?gold:ice,0,done);
       if(i%6===0)sparkle(u,y,.077,.164,done?wax:ice);
     }
     if(done)light(x,1.21,z+.157,2.16,mint);
   }
   break;
 }

 case 'loaf':{
   table(1.52);
   b(0,1.287,-.297,1.399,1.233,.152,oak);
   b(0,1.279,-.204,1.206,1.05,.065,done?0xeda850:blue,0,done);
   b(0,1.263,-.138,1.2,.065,.066,oak);
   b(0,1.263,-.138,.069,1.12,.066,oak);
   for(let i=0;i<8;i++)b((i-3.5)*(done?.31:.162),1.329,-.097,done?.071:.17,1.16,.123,i%2?red:russet);
   b(0,.703,0,1.28,.085,.593,slate);
   if(done){
     for(let j=0;j<2;j++){
       const y=.875+j*.252;
       b(0,y,.1,.936-j*.399,.268,.404,cedar);
       b(0,y+.094,.1,.82-j*.39,.19,.39,rim);
       for(let i=-1;i<=1;i++)b(i*.142,y+.118,.3,.061,.109,.029,wax,-.54);
     }
     light(x,1.427,z,2.43,gold);
   }
   height=2;break;
 }
 case 'lens':case 'sight':case 'clock':{
   const clock=motif==='clock',spy=motif==='sight';
   table(1.224,.512);
   b(0,.772,-.17,.159,.52,.2,slate);
   hoop(0,1.116,0,.532,rim,.118);
   hoop(0,1.116,0,.448,gold,.048);
   for(let i=-4;i<=4;i++){
     b(0,1.116+i*.101,-.031,.928-.031*i*i,.103,.114,clock?wax:spy?0x3c3366:teal);
   }
   if(clock){
     for(let i=0;i<12;i++)b(.383*Math.sin(tau*i/12),1.116+.383*Math.cos(tau*i/12),.058,.033,.063,.037,oak,-tau*i/12);
     b(0,.991,.095,.046,.266,.049,ink);
     b(done?.021:0,1.307,.093,.04,.375,.043,red,done?-tau/60:0);
     b(0,1.116,.117,.091,.091,.052,rim);
     label(group,'市集',0,.34,.374,.153);
   }else{
     for(let j=0;j<4;j++){
       const a=tau*j/4;
       b(.492*Math.sin(a),1.116+.492*Math.cos(a),.09,.116,.116,.06,wax,.785);
     }
     if(spy){
       for(let i=1;i<8;i++)sparkle(.3*Math.sin(i*4.6),1.114+.254*Math.cos(i*1.83),.077,.067,ice);
     }
     const k=done?1:-1;
     b(spy?k*.181:0,1.116-(spy?0:k*.181),.106,spy?.416:.057,spy?.057:.416,.044,red);
     sparkle(0,1.116,.162,done?.344:.164,done?gold:ice);
     if(done)light(x,1.116,z+.206,2.43,spy?violet:ice);
   }
   height=1.719;break;
 }
 case 'winch':{
   for(const i of sides){
     b(i*.57,.634,0,.165,1.188,.42,oak);
     b(i*.498,.923,0,.086,.852,.79,slate);
   }
   for(let k=-4;k<=4;k++)b(k*.096,.921,0,.09,.605,.613,k%2?rim:cedar);
   b(0,.928,0,1.736,.163,.163,steel);
   b(.789,.726,0,.096,.491,.115,oak);
   hoop(0,.692,.315,.316,done?wax:rim,.106);
   if(done)for(const i of sides)b(i*.103,1.019,.397,.216,.112,.091,red,i*.472);
   height=1.4;break;
 }
 case 'kennel':{
   const lift=done?.81:.196;
   for(const i of sides){
     b(i*.637,.818,-.267,.11,1.631,.178,oak);
     for(let j=0;j<5;j++)b(i*.637,.187+.304*j,-.164,.087,.046,.036,j===1?red:wax);
   }
   b(0,.504,-.337,1.411,.08,.136,red);
   b(0,lift,0,1.428,.139,.764,cedar);
   b(0,lift+.384,0,.827,.588,.634,rim);
   b(0,lift+.313,.322,.434,.47,.062,ink);
   b(0,lift+.144,.326,.549,.142,.182,red);
   for(const i of sides)b(i*.248,lift+.767,0,.66,.128,.826,russet,-i*.503);
   b(0,lift+.757,.379,.112,.112,.072,gold,.785);
   height=1.872;break;
 }
 case 'train':{
   table(1.926,.612);
   b(0,.681,0,1.87,.096,.473,slate);
   b(-.762,.924,0,.292,.375,.381,teal);
   b(-.788,1.17,0,.124,.244,.167,ink);
   b(-.788,1.273,0,.193,.069,.18,rim);
   for(let i=0;i<4;i++){
     const a=-.406+i*.375;
     b(a,.989,0,.342,.283,.433,red);
     b(a,1.149,0,.369,.067,.472,oak);
     b(a,1.018,.218,.221,.164,.027,done&&!i?gold:blue,0,done&&!i);
     for(const j of sides)b(a+j*.093,.797,.12,.114,.119,.181,ink,.784);
     if(done&&!i){b(a,1.045,.237,.088,.095,.028,oak);b(a-.08,1.066,.246,.038,.114,.029,wax,.389)}
   }
   height=1.36;break;
 }
 case 'pipes':{
   table(1.489,.491);
   b(0,.676,0,1.38,.354,.572,oak);
   for(let i=-1;i<=1;i++){
     const h=.677-i*.243;
     b(i*.419,.847+h*.5,-.084,.212,h,.238,rim);
     for(const v of [0,1])b(i*.419,.869+h*v,-.084,.277,.086,.292,gold);
     b(i*.419,.99,.043,.144,.076,.052,ink);
     b(i*.419,.696,.298,.26,.147,.092,done?mint:wax,0,done);
     if(done)sparkle(i*.419,1.046+h,-.086,.139,ice);
   }
   height=2.05;break;
 }
 case 'star':{
   table(1.465);
   for(let j=-1;j<=1;j++){
     b(0,.734+j*.067,0,.833-Math.abs(j)*.183,.072,.547,j===0?rim:slate);
   }
   for(const i of sides){
     const a=(done?.07:.327)*i;
     b(a,1.074,i*.084,.51,.538,.059,blue,i*(done?0:.243));
     sparkle(a,1.104,i*.086+.048,.214,mint);
     b(i*.514,.909,0,.078,.528,.105,rim);
   }
   if(done){
     const star=new Group();group.add(star);
     sparkle(0,0,0,.653,gold,star);sparkle(0,0,.037,.348,wax,star);
     for(let j=0;j<7;j++)sparkle(.42*Math.cos(j*2.4),1.525+j*.093,0,.09,ice);
     animate=t=>{star.position.y=1.932+.119*Math.sin(t*1.6);star.rotation.z=.18*Math.sin(t*1.1)};
     light(x,1.923,z,2.57,violet);
   }
   height=done?2.35:1.47;break;
 }
 }
 animate?.(0);
 return {height,animate};
}

// Lived-in details stay off the walking plane. Fixed tools belong to the architecture.
export function dressRoom(b:Box,light:Light,root:Group,label:Letter,w:Workshop,d:number,done:boolean,flags:string[]){
 const m=w.motif,wall=-d+.04,accent=accents[w.district];
 const line=(x:number,z:number,n:number,y:number,cloth:boolean)=>{
   b(x,y,z,n*.47+.35,.074,.089,oak);
   for(let i=0;i<n;i++){
     const u=x+(i-(n-1)/2)*.47,v=y-.25-(i%2)*.097;
     b(u,v+.12,z,.026,y-v,.032,rim);
     if(cloth){
       b(u,v-.248,z,.363,.655,.081,[red,teal,blue,wax][i%4],-i*.03);
       for(const t of [-.05,.04])b(u,v-.478+t,z+.049,.352,.033,.043,wax);
     }else{
       for(const t of [-1,0,1]){
         b(u+.073*t,v-.177,z,.106,.472,.15,i%2?leaf:teal,-1,root,0,t*.38);
         b(u+.137*t,v-.403,z,.131,.223,.162,[gold,red,violet][i%3],-1,root,0,t*.43);
       }
       b(u,v,z,.157,.089,.172,gold);
     }
   }
 };
 const scatter=(x:number,z:number,c:number,n:number)=>{
   for(let j=0;j<n;j++)b(x+Math.sin(j*3.7)*(.16+.036*j),.063,z+.42*Math.cos(j*2.45),.056+j%4*.043,.016,.058,c,-1,root,0,(j%3)*.037);
 };
 const boots=(x:number,z:number,c:number)=>{
   for(const j of sides){
     b(x+j*.168,.124,z,.252,.202,.46,c);
     b(x+j*.168,.259,z-.116,.252,.316,.218,c);
     b(x+j*.168,.42,z-.116,.268,.062,.235,rim);
     b(x+j*.168,.452,z-.116,.183,.028,.152,ink);
   }
 };
 const wallChart=(x:number,y:number,z:number,c:number,night=false)=>{
   b(x,y,z,1.53,1.032,.081,oak);
   b(x,y,z+.062,1.421,.932,.062,c);
   for(let j=0;j<13;j++){
     const u=x+(j-6)*.092,v=y+.248*Math.sin(j*.518);
     b(u,v,z+.121,.087,.054,.042,night?ice:teal,night?-2:-1);
     if(j%4===0)b(u,v,z+.161,.112,.112,.046,night?gold:red,night?-2:-1,root,0,.785);
   }
 };
 const footprints=(x:number,z:number,n:number,color:number)=>{
   for(let i=0;i<n;i++){
     const side=i%2?1:-1;
     b(x+side*.116,.055,z-.391*i,.148,.01,.22,color);
     b(x+side*.116,.056,z-.391*i+.17,.13,.01,.068,color);
   }
 };
 switch(m){
 case 'mortar':
   line(-2.846,-3,8,3.564,false);
   if(flags.includes('cure'))line(2.49,-3.08,5,3.306,false);
   scatter(3,.066,leaf,12);
   for(let j=0;j<4;j++){
     b(1.03+j*.612,1.672,-3.41,.419,.296,.047,wax);
     label(root,['葉','根','花','蜜'][j],1.03+j*.612,1.677,-3.375,.187,false,'#733437');
   }
   boots(-2.995,-2.238,russet);break;
 case 'boat':
   wallChart(0,2.383,wall,wax);scatter(-3.653,.175,rim,26);
   for(let i=0;i<4;i++){
     b(-3.843+.385*i,1.75,wall,.107,1.283,.131,cedar,-1,root,0,-.247);
     b(-3.945+.385*i,1.198,wall,.28,.691,.171,i%2?teal:red,-1,root,0,-.247);
   }
   boots(4.813,-3.015,blue);break;
 case 'wick':
   for(let k=0;k<2;k++)b(3.87,1.454,wall+.89,1.206,.15,.076,wax,-1,root,0,k?.61:-.61);
   if(done)footprints(.56,2.566,10,0x6b4638);break;
 case 'scale':
   scatter(-2.655,-.188,wax,19);scatter(2.064,1.12,0xe9ba79,13);
   for(let i=0;i<3;i++){
     b(-.618+i*.577,2.716,wall,.523,.854,.105,wax);
     label(root,['麥','糠','粉'][i],-.618+i*.577,2.721,wall+.058,.296,false,'#7d3431');
   }
   break;
 case 'glove':line(-2.559,wall+.48,4,3.412,true);boots(-2.911,-1.21,oak);footprints(.23,2.51,5,0x80513e);break;
 case 'loaf':
   line(3.203,wall+.59,6,3.531,true);
   scatter(-1.688,-1.05,wax,14);
   for(let i=0;i<5;i++)b(-4.04+i*.081,1.052,-.208,.068,.286+i*.013,.154,wax,-1,root,0,-.13);
   break;
 case 'chart':boots(3.155,-2.09,blue);footprints(1.363,3.486,6,0x52616a);wallChart(0,2.747,wall+.116,wax);break;
 case 'lens':
   wallChart(0,2.786,wall+.265,blue,true);
   if(done)for(let j=0;j<6;j++)b(-2,.052,1.56+j*.303,.41+j*.211,.013,.066,j%2?rim:gold,-2);
   break;
 case 'winch':line(2.869,wall+.477,5,3.428,true);boots(3.861,.371,teal);break;
 case 'kennel':
   for(let i=0;i<9;i++)b(-4.413+.736*i,.069,.912,.529,.02,.056,red);
   for(let j=0;j<4;j++){
     const x=1.32+j*.274,z=.795+(j%2)*.24;
     b(x,.071,z,.152,.024,.121,oak);
     for(const i of [-1,0,1])b(x+.09,.073,z+i*.058,.053,.023,.044,oak);
   }
   break;
 case 'train':case 'tags':{
   const u=m==='train'?-3:2;
   b(u,2.975,-.975,3.16,.546,.185,teal);
   for(const i of sides){
     b(u+i*1.421,3.387,-.975,.06,.49,.061,rim);
     b(u+i*1.408,1.818,-.976,.056,1.807,.066,oak);
   }
   label(root,m==='train'?'灰港　售票':'托運　領件',u,2.975,-.862,.297);
   if(m==='train'){
     for(let i=0;i<3;i++)b(4.871,.663+.086*i,.843,.581,.081,.419,i===1?red:wax);
   }else line(-3.894,wall+.423,5,3.465,true);
   break;
 }
 case 'clock':wallChart(0,2.955,wall+.352,wax);scatter(-1.11,1.368,leaf,7);break;
 case 'pipes':line(1.629,-2.633,5,3.223,true);scatter(-2.763,.141,rim,8);break;
 case 'sling':line(-2.711,-1.476,4,3.205,true);boots(3.374,-2.093,russet);footprints(.61,3.44,5,0x597984);break;
 case 'strap':line(-2.815,wall+.31,5,3.521,true);boots(-3.139,-2.119,blue);break;
 case 'watch':boots(3.317,-1.084,blue);wallChart(0,2.77,wall+.18,blue,true);break;
 case 'sight':case 'star':{
   const sign=m==='sight'?-1:1;
   for(let i=0;i<25;i++){
     const a=tau*i/25;
     b((1.731+i%2*.203)*Math.cos(a),.057,.098+1.716*Math.sin(a),.082,.014,.083,done&&i%5===0?ice:accent,done?-2:-1);
   }
   if(done){
     const {sparkle}=station(b,root,-sign*.43,-d+.48);
     sparkle(0,2.94,0,.447,gold);
     light(-sign*.43,2.94,-d+.58,1.64,violet);
   }
   break;
 }
 }
}

export function carriedTools(box:Box,npc:Sprite,w:Workshop,done:boolean){
 const item=new Group();npc.add(item);
 const b=(x:number,y:number,width:number,height:number,c:number,roll=0)=>box(x,y,.448,width,height,.068,c,-1,item,0,roll);
 const m=w.motif;
 if(m==='mortar'){
   for(let i=-1;i<=1;i++){
     b(-.168+i*.038,-.054,.029,.193,leaf,i*.322);
     b(-.168+i*.059,.033,.049,.059,done?gold:violet);
   }
   b(-.167,-.087,.108,.025,gold);
 }else if(m==='boat'){
   b(.182,-.087,.036,.276,cedar,.42);b(.14,.026,.134,.088,steel,.42);
 }else if(m==='loaf'||m==='scale'){
   b(0,-.105,.378,.039,oak);
   b(0,-.039,.227,.094,m==='scale'?wax:rim);
   b(0,.015,.16,.036,m==='scale'?red:gold);
 }else if(m==='winch'||m==='pipes'||m==='sling'){
   for(const i of sides)b(i*.151,-.069,.088,.106,m==='winch'?wax:red);
   b(.171,-.056,.029,.098,gold);
 }else{
   b(-.141,-.054,.16,.159,wax,-.169);
   b(-.133,-.087,.104,.025,accents[w.district]);
 }
}
