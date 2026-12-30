import { cases } from './inquiry';
import type { Site } from './maps';

const garden = cases[22];
export const recipeReports: Record<string, string> = {
  see21: '紅棉線從裝訂架穿過來，斷口有兩排細小的牙痕。另一頭一直拖到西橋墩。',
  first21: '麻線吸飽了水，重新繃緊。橋頭的針眼裡透出了一線金光。',
  middle21: '紅線把散頁縫回橋面。沿中間的縫線就能直達橋心，再往東走是七孔線板。',
  last21: '最後一針穿過紙背，橋心的線頭打了個活結。結裡有一小截磨白的袖口。',
  see22: '鹽粒在罐裡跳。每次落定，罐壁就多一道細細的根紋。',
  traceA22: garden.clues[0][1],
  traceB22: garden.clues[1][1],
  traceC22: garden.clues[2][1],
  deduce22: garden.explain,
  first22: '每株苗都分到一小塊陰影。西閘邊那一排正朝著水聲慢慢彎腰。',
  middle22: '水從井底湧上來，托起了西邊的浮板。黑墨在北岸分成了兩股。',
  last22: '最後一層薄冰碎了。北畦那幾張紙正靠在一起，像在練習一個人的名字。',
  see23: '缺口磨得很光滑。碗底有一圈淡淡的鹽霜，旁邊還有一雙筷子等著人拿。',
  first23: '圖案對上了。湯勺朝著送餐臺，叉子朝著烤爐，最後一格是空椅子。',
  middle23: '六班的餐票收齊，兩側的送餐板都架好了。站在中間就能接到兩邊遞來的碗。',
  last23: '爐前的燈全亮了。長桌正中那隻碗，第一次有了影子。',
};
export const recipeHints: Record<string, string> = {
  first21: '轉動竹管，從左上把水引到每一格，讓乾裂的裝訂線重新變軟。',
  middle21: '點亮每個針眼，縫回橋面。按下一格，四周相鄰的針眼也會翻轉。',
  last21: '每行、每列和每個字母區各穿一針。兩針不能相鄰，斜角也不行。',
  first22: '每行、每列和每個字母區各留一株苗。根不能相碰，斜角也要錯開。',
  middle22: '從左上接通每一格水管，讓西邊的浮板升起。別讓井水從管口漏掉。',
  last22: '冰上的鹽粒會一路滑到撞牆。收齊所有星光，再停到金色家門。',
  first23: '照行列數字補齊圖畫餐牌。數字表示連續亮格，兩段間至少留一格空白。',
  middle23: '核對六班的餐票。每行、每列和每個粗框都要填齊 1 到 6，送餐板才能放下。',
  last23: '點亮整串爐燈。按下時，這盞燈和上下左右相鄰的燈都會翻轉。',
};

// Only the raised leaves move. Both banks always have a pedestrian route.
export const bindingHeight = (z: number) => (z > 3 ? 0 : z === 3 ? 0.6 : 1.2);
export const plotHeight = (z: number) => (z > -4 ? 0 : z === -4 ? 0.6 : 1.2);
export const diningHeight = (z: number) => (z > -6 ? 0 : z === -6 ? 0.6 : 1.2);

export function bindingGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x),
    r = Math.abs(z);
  if (r > 11) return true;
  if (r >= 4) return a > [9, 10, 10, 9, 8, 6, 3, 1][r - 4];
  if (x === -6 || (x === 6 && z <= 0) || (x === 0 && z <= 0)) return false;
  if (z === 0 && x >= 0 && x <= 6) return false;
  if (r <= 1 && a <= 1 && z <= 0) return false;
  if (x <= -5 && x >= -9 && r <= 1) return false;
  if (x >= 5 && x <= 9 && z <= 1 && z >= -2) return false;
  return !(x === 0 && flags.includes('middle21'));
}
export const bindingPath = (x: number, z: number) =>
  x === 0 ||
  (z === 0 && x >= 0 && x <= 7) ||
  (x === -6 && z >= -6 && z <= 7) ||
  (x === 6 && z >= -6 && z <= 1) ||
  (z === -6 && x >= -6 && x <= 6) ||
  (z === 7 && x >= -6 && x <= 6) ||
  (z === 4 && x >= -7 && x <= 1) ||
  (z === 1 && x >= 6) ||
  (x === -5 && z === -7);

export function plotGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (z === -4 || z === -3) return x !== 7 && !(x === -5 && flags.includes('middle22'));
  if (z < -4) return z < -11 || a > [9, 10, 10, 10, 8, 4, 1][-z - 5];
  if (z > 11 || a > [10, 11, 11, 10, 11, 11, 11, 11, 11, 11, 10, 8, 5, 3, 1][z + 3]) return true;
  if (a === 2 && z >= -2 && z <= 3 && z !== 1) return true;
  return (z === 2 && x >= 5 && x <= 9) || (z === 4 && x >= -7 && x <= -3);
}
export const plotPath = (x: number, z: number) =>
  (x === 0 && (z >= -1 || z <= -5)) ||
  (z === 6 && x >= -10 && x <= 7) ||
  (z === 4 && x >= 0 && x <= 7) ||
  (z === 1 && x >= -5 && x <= 9) ||
  (x === -5 && z <= 1 && z >= -6) ||
  (x === 7 && z <= 1 && z >= -6) ||
  (z === -1 && x >= -5 && x <= 7) ||
  (z === -6 && x >= -9 && x <= 9) ||
  (x === -8 && z >= 1 && z <= 6) ||
  (x === 3 && z >= 1 && z <= 4) ||
  (Math.abs(x) === 3 && z <= -6 && z >= -9) ||
  (z === -9 && Math.abs(x) <= 3);

export function diningGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (Math.abs(z) > 11 || a > [11, 11, 11, 11, 11, 11, 11, 10, 9, 7, 4, 1][Math.abs(z)]) return true;
  if (z === -6) return a !== 4 && a !== 5;
  if (z <= 1 && z >= -4 && (a === 2 || a === 3)) return z !== -2 || !flags.includes('middle23');
  return z <= -5 && z >= -7 && x <= -9;
}
export const diningPath = (x: number, z: number) =>
  (x === 0 && (z >= -2 || z <= -5)) ||
  (z === 6 && Math.abs(x) <= 7) ||
  (Math.abs(x) === 4 && z >= -7 && z <= 4) ||
  (z === 4 && Math.abs(x) <= 8) ||
  (z === -2 && x >= -7 && x <= 10) ||
  (z === -7 && Math.abs(x) <= 7) ||
  (x === -7 && z >= -2 && z <= 2) ||
  (z === 2 && x >= -7 && x <= 4) ||
  (x === 8 && z >= -2 && z <= 4) ||
  (x === 10 && z === -3) ||
  (z === -5 && Math.abs(x) <= 4);

export const recipeSprites = ['unpicker', 'foldguide', 'inkscare', 'rootshade', 'chairwood', 'ovenwatch'];
export const recipeHands = ['cordPage', 'saltCarrier', 'bowlPage'];
export const recipeFoes = ['raid21', 'stand21', 'raid22', 'stand22', 'raid23', 'stand23'];

type Reply = { line: string; flag?: string; item?: number };
export function recipeVisit(p: Site, flags: string[]): Reply | undefined {
  const has = (id: string) => flags.includes(id);
  const line = (text: string): Reply => ({ line: text });
  switch (p.id) {
    case 'seamKeeper':
      return line(
        has('tabHome')
          ? '書扣接上了。當年我們連飯錢也湊不齊，食堂卻肯讓兩個人各拿半張票。'
          : has('middle21')
            ? '整本書打了七個孔，少一針都不行。去東墩看一眼，記得手別伸進摺縫裡。'
            : '橋心的紙被抽走了。先走西邊舊橋墩趕走拆線的傢伙，再回來浸線。北岸那本許可簿還在，你幫我翻翻好嗎？',
      );
    case 'cordPage':
      return line(
        has('vow3-1')
          ? '芙蕾留的那一頁是空的，我多放了半寸線。有人想把自己的食譜也縫進去。'
          : '七種筆跡擠在一起，我得把線孔往外挪。差半寸，最後那個「鹽」字就穿破啦。',
      );
    case 'passClerk':
      return line(
        has('tell21')
          ? '那截袖口留著吧。比起我的印章，她大概更想握著那隻手。'
          : '七張許可，一張也沒過期。申請人每次都寫一樣的理由，送女兒上學。',
      );
    case 'lostTab':
      if (has('tabHome')) return line('書籤取出後，簿裡露出一道乾淨的弧線。像是有人把半輪太陽存了七年。');
      if (has('tabFound')) return line('那枚半個太陽的書籤還揣在你兜裡。南岸書車旁的食譜少了一半書扣。');
      return { line: p.detail!.text + '　你取出書籤，背面刻著「南岸書車」。', flag: 'tabFound' };
    case 'halfSun':
      if (has('tabHome')) return line('兩半書扣合成了一輪太陽。翻開書，裡面畫著一顆圓圓的煎蛋。');
      if (!has('tabFound')) return line(p.detail!.text + '　過橋以後，往西找舊簿。');
      return {
        line: '書籤喀噠一聲合進書扣。兩條彎線湊成一個碗，太陽正好落在碗心。夾頁裡藏著一瓶月露藥，瓶底還黏著半張食堂的餐票。',
        flag: 'tabHome',
        item: 0,
      };
    case 'seedGran':
      return line(
        has('secondSpring')
          ? '兩次春天都來了！頭一茬留種，第二茬送去食堂。湯裡只要拈三片葉子就夠。'
          : '門裡的種子按年份排，靠窗那一罐一直沒用。東邊空盆要是再空一季，孩子就不肯來澆水啦。',
      );
    case 'saltCarrier':
      return line(
        has('middle22')
          ? '西邊浮板托起來，我挑一趟水能省下半刻鐘。可別碰北岸那桶，裡頭全是墨。'
          : '東邊石階不怕水，挑擔子的人都從那兒過。去北畦記得看根，老根會認人。',
      );
    case 'soilChild':
      return line(
        has('secondSpring')
          ? '我把兩個春天畫在同一張苗牌上了。它們長得可真不像！'
          : '昨天我才種下「米菈」，今早她的名字就先醒了。新鏟子還插在東畦。',
      );
    case 'inspect-room-reach22--10-4':
      if (has('secondSpring')) return line('空罐裡多了一把新種子。小滿在標籤上畫了兩顆太陽，下面還有第三顆的鉛筆印。');
      if (has('spareSeed')) return line('第二罐種子在你手裡。東畦背後的空盆已經墊好碎瓦了。');
      return { line: p.detail!.text + '　罐底寫著「給東畦後面那個空盆」。你倒出三粒種子。', flag: 'spareSeed' };
    case 'spareFurrow':
      if (has('secondSpring')) return line('盆裡冒出了兩叢不一樣的嫩葉。剪口旁的紙條寫著「三片送去食堂，謝謝你」。');
      if (!has('spareSeed')) return line(p.detail!.text);
      return {
        line: '種子落進土裡，先長出一張畫著嫩葉的紙，紙背又探出一株真的苗。小滿把第一朵復甦花別在你的衣襟上。',
        flag: 'secondSpring',
        item: 2,
      };
    case 'soupHost':
      return line(
        has('sunServed')
          ? '他吃到最後一口才肯把碗翻過來。瞧，底下又有一顆太陽。'
          : has('tabHome')
            ? '你拿著連婆婆的半張票！跟屋裡的碗一樣，都畫了顆太陽。以前她和她妹妹分一顆蛋，總把蛋黃推給對方。'
            : '菜名每天少一個字，索性畫在碗底。東北邊屋裡有一只老碗，翻過來就知道那位老人愛吃什麼。',
      );
    case 'bowlPage':
      return line(
        has('secondSpring')
          ? '菜園送來三片新葉子。我偷嚐了一片，嘴裡一下子多出好幾個春天。'
          : '今天的空碗特別多。橋那頭來的客人，還有人帶著當年的半張餐票。',
      );
    case 'inspect-room-reach23-10--5':
      if (has('sunServed')) return line('碗底的太陽旁添了兩筆。老人替它畫了一雙笑彎的眼睛。');
      if (has('sunMenu')) return line('碗底畫著一顆太陽。把這個記號描回屋外西桌的圖畫餐牌吧。');
      return { line: p.detail!.text + '　你把太陽拓在餐票背面。屋外西桌的餐牌還空著一格。', flag: 'sunMenu' };
    case 'sunOrder':
      if (has('sunServed')) return line('太陽旁邊多了一個小小的勾。有人用匙柄把它描了好幾遍。');
      if (has('sunPlate')) return line('太陽煎蛋正盛在小碟裡。趁熱端到東桌，給攥著餐票的老人。');
      if (!has('sunMenu')) return line(p.detail!.text);
      return {
        line:
          '你補上那顆太陽。湯姨看了一眼就打了顆蛋，盛進小碟裡。' +
          (has('secondSpring') ? '她在蛋邊添了一片菜園送來的嫩葉。' : '') +
          '端去東桌吧。',
        flag: 'sunPlate',
      };
    case 'quietDiner':
      if (has('sunServed')) return line('明天我自己來點。這個圓，我已經會畫了。');
      if (!has('sunPlate')) return line('那個……中間黃黃的，邊上有一圈焦的。名字我又忘了。');
      return {
        line: '他拿麵包角蘸了蘸蛋黃，把攥皺的餐票攤平。紙上畫著一輪太陽。「就是這個。」他把桌上那瓶星泉水推給你。',
        flag: 'sunServed',
        item: 1,
      };
  }
}
