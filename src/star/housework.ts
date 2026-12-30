import type { Art } from '../prop-art';
import type { MapId, Site } from './maps';
import type { State } from './state';

type Prompt =
 | { kind:'order'|'pair'; labels:string[]; target:number[] }
 | { kind:'dial'; labels:string[]; start:number; target:number; lock:string }
 | { kind:'touch'; action:string };

export const keepsakes = [
 ['霧鐘村與林道',0,'五件舊物都縫著同樣的黃線。原來村裡有人挨家問過，誰還少一雙手。'],
 ['沉星水巷',1,'燈塔照見麵包店，麵包店替渡船留燈。舊航圖上缺的最後一盞燈，就在家裡。'],
 ['沉星水閘',0,'兩間閘房的舊交班條拼起來，最後一項寫著「清點人數，連狗一起算」。'],
 ['灰港車站',1,'小扇子、菜籃和笑臉花都蓋著同一天的戳。那天的末班車，遲了一分鐘，全員到齊。'],
 ['鳴風高地',0,'救援隊把試音的長短記號縫進背帶。即使風蓋過了人聲，還能用指尖讀出「有人來接」。'],
 ['月蝕迴廊',2,'把兩塔的輪值簿對著星圖看，每逢那顆星升起，守夜人就會替彼此多值一刻。'],
] as const;

type Occupant = 'resident-a'|'resident-b'|'resident-c'|'apprentice'|'traveler';
export type Workshop = {
  district:number;
  motif:string;
  local: [x:number,z:number, name:string, art:Occupant|Art, before:string, after:string];
  bench:[x:number,z:number,name:string];
  clue:string;
  prompt:Prompt;
  result:string;
  // Another decision, restoration or household can change what the visitor notices.
  echo?:[flag:string,text:string];
};

export const workshops:Record<string,Workshop>={
 'square:10:5':{
 district:0,motif:'mortar',
 local:[3,-2,'曬藥的學徒','apprentice','黃線是婆婆自己綁的。她眼睛不好，摸到線結就知道是哪罐。你看過她罐底的畫嗎？','蜂蜜是她自己養的蜂釀的。空罐送回來，十回有九回裝著糖。'],
 bench:[3,1,'石研缽與蜜甕'],
 clue:'紙背畫著三格，乾葉先過篩，磨到看不見葉脈才拌蜜。',
 prompt:{kind:'order',labels:['拌一匙蜜','篩去粗梗','磨成細粉'],target:[1,2,0]},
 result:'黃線繫回了罐口。掀開研缽下的舊布，底下還有一隻小手印，五根指頭都是蜂蜜色。',
 echo:['cure','採藥人剛把你送來的月露草另掛了一排，留給夜裡來敲門的人。']},
 'square:-6:7':{
 district:0,motif:'boat',
 local:[4,-1,'補船縫的木匠','resident-a','她嫌我只肯修大船。你看那張帆，連名字都是她自己寫的。','船身往左偏一點。跟我年輕時造的第一艘一模一樣。'],
 bench:[-2,0,'試水盆'],
 clue:'米菈在船底畫了條線。「放到水盆裡，水不能淹過這兒。」',
 prompt:{kind:'touch',action:'把米菈號輕輕推下水'},
 result:'船身晃了兩下，白線停在水面上。帆背浮出一行蠟筆字。「第一個位子留給爸爸。」',
 echo:['boat','米菈送你的紙船上，也有同樣一道白線。']},
 'square:-5:-9':{
 district:0,motif:'wick',
 local:[-3,0,'梯口的封蠟','wick','封蠟上疊了好幾代村長的指印。只有最下層那道，還留著指甲裡的金砂。','封印完好。燈焰往樓梯彎了一下，像是有人剛從上頭走過。'],
 bench:[2,1,'樓梯下的留夜燈'],
 clue:'剪下的一截恰好填滿銅座的第一格，旁邊兩道長刻痕都燻黑了。',
 prompt:{kind:'dial',labels:['收盡','一格','二格','三格'],start:3,target:1,lock:'點燈'},
 result:'短芯燃得很穩。梯下照出一雙小鞋印，一路走到封條前，又折回門外。',
 echo:['bell','遠處鐘聲停了，封條後面才傳來很輕的一響。']},
 'square:6:-9':{
 district:0,motif:'scale',
 local:[-3,1,'扛麥袋的學工','resident-c','酒館來催了兩回。磨石不能停，麻煩看看壓在算盤下的數目。','把零頭捏成麵疙瘩丟進湯裡，就算我們的早飯了。'],
 bench:[2,0,'分粉秤'],
 clue:'酒館要五斤麵粉，清早已送去兩斤。只秤剩下的份。',
 prompt:{kind:'dial',labels:['一斤','二斤','三斤','四斤','五斤'],start:0,target:2,lock:'紮袋'},
 result:'秤桿回平了。舊袋背面還印著荒年配給的小方格，現在有人把空格填滿了湯麵的畫。'},
 'trail:7:-7':{
 district:0,motif:'glove',
 local:[-3,2,'炭盆旁的針線包','yarn','短針穿著村裡的黃線。布包上縫了幾個歪字，「下回記得把手也帶回來。」','剩下的線剛好夠再補一次。針頭收進磨圓的鹿角套裡。'],
 bench:[2,0,'爐邊的補衣架'],
 clue:'把左手套翻到背面。拇指邊的針腳還緊，透光的是食指和中指。',
 prompt:{kind:'pair',labels:['拇指','食指','中指','無名指','小指'],target:[1,2]},
 result:'兩塊補皮合起來成了一對兔耳朵。窗外有隻兔子也豎起耳朵，雪白的尾巴一閃就不見了。',
 echo:['riddle','補皮背面也有獵人手記裡的三個方向記號。']},
 'quay:-7:5':{
 district:1,motif:'loaf',
 local:[-3,-1,'顧爐的阿姨','resident-b','孩子每年都拿自己的手比麵糰，說再大一點就能跟我一起揉。','我在小的那一個上面抹了蜜。渡船的人聞到，就知道要靠岸了。'],
 bench:[2,1,'窗下的出爐架'],
 clue:'烤盤上兩道記號之間刻著一道小窗，旁邊寫「大的墊底，小的要讓船上看得見」。',
 prompt:{kind:'order',labels:['擺小麵包','拉開窗簾','墊大麵包'],target:[2,0,1]},
 result:'窗簾一開，大小兩個影子立在水面。隔著霧，有船搖了一下鈴。',
 echo:['chalk','門外的粉筆線也剛好高了三公分。']},
 'quay:7:-6':{
 district:1,motif:'chart',
 local:[-1,1,'等船的家人','resident-b','有些航道連父親都忘了。只要留著這張圖，他總能找到家。','每回他到家，第一件事就是吹熄這盞燈。今晚讓它多亮一會兒吧。'],
 bench:[-1,-1,'透光航圖桌'],
 clue:'薄紙上露出三個針孔，從高處的引航燈，經過亮著的小窗，最後才到自家繫船柱。',
 prompt:{kind:'order',labels:['麵包店','繫船柱','引航燈'],target:[2,0,1]},
 result:'沿摺痕連起三點，岸邊多出一條鉛筆畫的小路。盡頭是一雙晾在門邊的雨鞋。',
 echo:['work-room-quay--7--7','紙上那束南去的光和燈塔裡校過的方向重合了。']},
 'quay:-7:-7':{
 district:1,motif:'lens',
 local:[3,0,'霧夜航誌','book','岸線改過三回。每一本航誌的南邊都畫著同樣一個小麵包。','航誌的紙角被燈照亮了。有人偷偷把那個麵包畫成了兩個。'],
 bench:[-2,1,'引航鏡座'],
 clue:'小窗在燈塔正南。沿白線轉動副鏡，別把光打進水裡。',
 prompt:{kind:'dial',labels:['北','東','南','西'],start:0,target:2,lock:'固定副鏡'},
 result:'薄霧裡現出一扇小窗。一個小小的手掌貼著玻璃，回應似的開合了兩下。',
 echo:['work-room-quay--7-5','架上的兩塊麵包把亮光切成一大一小兩個月牙。']},
 'locks:-7:-6':{
 district:2,motif:'winch',
 local:[3,-1,'換班的絞盤手','resident-a','閘門開了也得收好備索。上次潮來得急，繩子差點把我掌心的皮帶走。','這手感我認得。師傅總是拿自己袖口最軟的那一塊來包。'],
 bench:[-2,0,'備索捲筒'],
 clue:'舊布下的三層痕跡從裡到外依次是繩圈、布邊和壓在最外的平結。',
 prompt:{kind:'order',labels:['包上舊布','收成平結','挽起繩圈'],target:[2,0,1]},
 result:'捲筒停在手腕的高度。翻起的袖口露出半枚東閘的印，原來兩邊一直在互補工作服。'},
 'locks:7:-6':{
 district:2,motif:'kennel',
 local:[1,-1,'抄水位的值班員','resident-c','牆上寫的是歷年的最高水位。紅線低一截，那是小傢伙踩不到底的地方。','牠睡得很沉。以前漲水要把整個窩一起搬，搬完牠連眼睛都沒睜。'],
 bench:[3,0,'升降架上的小狗窩'],
 clue:'紅線正好切過第二層。把窩升到高過紅線的第一層，那裡有四枚爪印。',
 prompt:{kind:'dial',labels:['地面','一層','二層','三層','頂層'],start:1,target:3,lock:'插回木銷'},
 result:'小窩穩穩落在爪印上。一隻舊哨子從墊子底下滾了出來，繫著半片西閘的袖口。',
 echo:['kennel','門邊多了一碗乾淨的水，碗沿還在滴水。']},


 'station:-7:1':{
 district:3,motif:'train',
 local:[-3,-2,'剪票的站員','resident-a','小朋友總問我，坐哪裡才能多看媽媽一眼。我就做了這排小車廂，讓他自己指。','從這扇窗能一直望到月臺盡頭。孩子的手揮酸了，才會想起來要坐下。'],
 bench:[-3,0,'售票窗前的小火車'],
 clue:'攤開扇面，車頭在最左邊。找出小孩靠窗的那節客車。',
 prompt:{kind:'dial',labels:['第一節','第二節','第三節','第四節'],start:3,target:0,lock:'打開車窗'},
 result:'小紙人探出頭來，對著售票窗揮手。站員從抽屜摸出一張舊票，缺口正是同一隻小手。'},
 'station:0:-7':{
 district:3,motif:'clock',
 local:[-1,1,'銅鐘下的菜籃','bag','菜籃裡躺著一把蔥和一只懷錶。錶背刻著「市集日請借我一分鐘」。','錶蓋映出一排趕上末班車的影子。最後那個人頭上還頂著菜籃。'],
 bench:[2,0,'市集日的副鐘'],
 clue:'正鐘的末班車是六時整。只調有菜籃印的副鐘，替收攤的人留出那一分鐘。',
 prompt:{kind:'dial',labels:['5：58','5：59','6：00','6：01','6：02'],start:2,target:3,lock:'扣住分針'},
 result:'指針往前挪了一格。鐘殼內側刻滿小小的「謝」字，最早的一個已經磨成淺溝。',
 echo:['stay','這次連月臺上的腳步聲都慢了下來。']},
 'station:9:4':{
 district:3,motif:'tags',
 local:[2,-2,'綁行李牌的學徒','apprentice','她還不會寫自己的名字。寄一包東西，就把畫撕成兩半，自己留一半。','笑臉朝外綁好。她一下車就能認出來了。'],
 bench:[-3,-1,'缺角牌分揀架'],
 clue:'花的左半有兩片圓瓣，右半有三片尖瓣。兩邊的切口都像月牙。',
 prompt:{kind:'pair',labels:['圓瓣・直邊','尖瓣・月牙','圓瓣・月牙','尖瓣・直邊'],target:[1,2]},
 result:'花心剛好合成一個笑臉。箱子裡傳出輕輕一聲，是一整盒蠟筆滾到了一起。',
 echo:['post','已寄出的信件裡也有一封，封口畫著同樣的花。']},
 'ridge:6:6':{
 district:4,motif:'pipes',
 local:[1,2,'烘手套的樂工','traveler','天冷的時候，戴手套也聽得出哪根管在震。伊朵連看不見路的夜裡都試過。','三根都通了。閉著眼摸木板，腳下也能感到最後那一下。'],
 bench:[-2,-1,'試音風箱'],
 clue:'纏線裡藏著救援隊的試音次序。先最長，再最短，最後試中管。木板上也刻著長短。',
 prompt:{kind:'order',labels:['短管','中管','長管'],target:[2,0,1]},
 result:'毛線在第三聲裡輕輕顫動。風箱背面留下幾道小小的指痕，比伊朵現在的手小得多。',
 echo:['windNote','巡燈員記過的那陣山風，也在管底留了一點回音。']},
 'ridge:-7:-8':{
 district:4,motif:'sling',
 local:[2,-2,'剛下山的旅人','traveler','她把燈背在身後，一手牽我，一手拄杖。我一路看著那條紅圍巾，才沒跟丟。','我也會繫了。等雪小一點，換我去接下一隊。'],
 bench:[-2,-1,'暖爐旁的背燈架'],
 clue:'布的兩端各磨出一道肩扣印，腰間的結拉得太緊會壓到裂痕。',
 prompt:{kind:'pair',labels:['左肩扣','腰扣','右肩扣','提把'],target:[0,2]},
 result:'燈穩穩懸在背架上。融雪滴下，圍巾裡一排用藍線縫的小人露了出來，每一個都牽著手。'},
 'dial:-7:6':{
 district:5,motif:'strap',
 local:[-2,-2,'整備間的舊掛牌','tag','每個交班的人都在背面刻了一筆。最近幾道刮痕裡，還嵌著東塔被褥的藍絨毛。','那排刻痕的最後多了一道。明明沒聽見門響。'],
 bench:[2,1,'夜巡掛鈴架'],
 clue:'拆下來的鈴還在布袋裡。把它包進絨布，再扣回肩帶，走動才不會響。',
 prompt:{kind:'order',labels:['扣回肩帶','取出銅鈴','裹住鈴舌'],target:[1,2,0]},
 result:'肩帶抖了兩下，沒有鈴聲。隔壁的呼吸聲隔著一整座廣場，竟然聽得很清楚。',
 echo:['work-room-dial-7-6','東塔的燈暗了半截，替班的人已經就位。']},
 'dial:7:6':{
 district:5,motif:'watch',
 local:[2,-1,'枕邊的砂漏','gauge','砂子快流完了，床鋪還溫著。枕邊藏著兩支筆，一支咬得坑坑疤疤。','砂漏又翻了一面。這次，咬過的那支筆還好好躺在枕邊。'],
 bench:[-2,0,'替班簽到板'],
 clue:'頁尾夾了一張空白替班條。下面的人把自己守過的那一刻留給了下一位。',
 prompt:{kind:'touch',action:'留下筆跡，替他守一刻'},
 result:'寫完最後一筆，旁邊的空格慢慢現出另一種筆跡。「下一刻換我。你也去睡吧。」',
 echo:['work-room-dial--7-6','窗下有很輕的腳步聲，經過時一枚鈴也沒響。']},
 'dial:-7:-7':{
 district:5,motif:'sight',
 local:[1,1,'窗臺的測星手記','book','最早幾頁只抄星位。再往後，每一頁都記著對面窗戶熄燈的時間。','「今晚東窗又亮了。」墨還沒乾，下一頁已經寫好了明晚的時間。'],
 bench:[-2,0,'側向瞄準鏡'],
 clue:'以鐘塔為北。鏡筒上的小缺口要朝著東臺，讓兩邊的人看見彼此。',
 prompt:{kind:'dial',labels:['北','東','南','西'],start:3,target:1,lock:'收緊銅環'},
 result:'缺口裡先亮起一個銀點。眨眼再看，另一頭有人也正從同樣的缺口看過來。',
 echo:['work-room-dial-7--7','那人把手移開了。窗紙上映著一顆有兩個名字的星。']},
 'dial:7:-7':{
 district:5,motif:'star',
 local:[-2,1,'椅背上的描圖紙','paper','兩張紙相隔整整一百年，紙角各有一個座位號。靠近看，針孔邊緣都有一圈焦痕。','描圖紙的邊緣多了一個極小的圓點。兩張紙都有，像是剛剛有人替你也留了位子。'],
 bench:[2,0,'雙層映星燈'],
 clue:'兩個名字下各壓著半枚印。把上弦刻的左片與下弦刻的右片疊在燈前。',
 prompt:{kind:'pair',labels:['左片・上弦','右片・上弦','左片・下弦','右片・下弦'],target:[0,3]},
 result:'兩點光合成同一顆星。它在椅子中間停了一會兒，慢慢升上天花板，像是終於等齊了人。',
 echo:['work-room-dial--7--7','對面西窗恰好閃了一下。這一回，兩張紙上寫的是同一個夜晚。']},
};

export function houseSites(lot:string,map:MapId):Site[]{
 const w=workshops[lot];
 if(!w)return [];
 const [x,z,name,art,text]=w.local,[u,v,label]=w.bench;
 const person=art==='resident-a'||art==='resident-b'||art==='resident-c'||art==='apprentice'||art==='traveler';
 return [
 {id:'local-'+map,x,z,layer:0,name,art:person?art:'detail',...(!person && {detail:{model:art,text}})},
 {id:'work-'+map,x:u,z:v,layer:0,name:label,art:'detail',detail:{model:'table',text:w.clue}}
 ];
}

export function houseLine(w:Workshop,p:Site,s:State){
 const map=s.location.map;
 const done=s.flags.includes('work-'+map);
 const echo=done&&w.echo&&s.flags.includes(w.echo[0])?' '+w.echo[1]:'';
 if(p.id==='local-'+map)return done?w.local[5]+echo:w.local[4];
 if(p.id==='inspect-'+map)return done?p.detail!.text+' '+w.result:p.detail!.text+' '+w.clue+'　去看看「'+w.bench[2]+'」。';
 if(p.id==='work-'+map&&done)return w.result+echo;
}

export type Trial={picks:number[];index:number;message:string};
export const beginWork=(w:Workshop):Trial=>({picks:[],index:w.prompt.kind==='dial'?w.prompt.start:0,message:''});

// Changes stay on the work surface until the last correct action. Closing discards them.
export function operate(w:Workshop,t:Trial,n:number){
 const a=w.prompt;
 if (!Number.isInteger(n)||n<0)return false;
 t.message='';
 if(a.kind==='touch')return n===0;
 if(a.kind==='dial'){
   if(n===2){
     if(t.index===a.target)return true;
     t.message='還沒對準，看看留下的記號。';
   }else if(n<2)t.index=(t.index+(n===1?1:-1)+a.labels.length)%a.labels.length;
 }else if(n<a.labels.length){
   if(a.kind==='pair'){
     if(t.picks.includes(n)) t.picks=t.picks.filter(i=>i!==n);
     else t.picks.push(n);
     if(t.picks.length===2){
       if(t.picks.every(i=>a.target.includes(i)))return true;
       t.picks=[];t.message='兩處痕跡對不上，再比一比。';
     }
   }else if(a.target[t.picks.length]===n){
     t.picks.push(n);
     return t.picks.length===a.target.length;
   }else t.message='先停一下，依照記號接著做。';
 }
 return false;
}

export const districts = keepsakes.map((_,i)=>Object.keys(workshops).filter(k=>workshops[k].district===i).map(lot=>('room-'+lot.replaceAll(':','-')) as MapId));
export function finishWork(s:State,w:Workshop){
 const id='work-'+s.location.map;
 if(!districts[w.district].includes(s.location.map)||s.flags.includes(id)||!s.flags.includes('inspect-'+s.location.map))return;
 s.flags.push(id);
 if(districts[w.district].every(m=>s.flags.includes('work-'+m))){
   const gift=keepsakes[w.district];
   s.bag[gift[1]]++;
   return gift;
 }
}
