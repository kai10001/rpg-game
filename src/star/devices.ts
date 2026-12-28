// One independent, serializable board per chapter. Partial attempts survive a trip to another map.
export const devices = {
  sluice: {
    initial: [8, 0, 0],
    goal: [4, 4, 0],
    rule: '把八升水平分。每次倒到來源空了，或另一槽裝滿為止。',
    tips: ['先用小槽從中槽量走三升，留下兩升。', '大→中、中→小、小→大、中→小、大→中、中→小、小→大。'],
    success: '水落到門檻之下，守衛的眼睛亮了。',
  },
  shunt: {
    initial: [2, 0, 3, 1],
    goal: [0, 1, 2, 3],
    rule: '交換相鄰車廂。母親要靠著車頭，餐車緊跟在她後面。郵車在行李車之前。',
    tips: [
      '從車頭往車尾排。先把母親所在的車廂移到最左端。',
      '由左至右是客席、餐車、郵車、行李。依序交換第 1、3、2 對。',
    ],
    success: '車門解鎖。西月臺亮起綠燈，客席車門開了。東邊的貨運平交道也放行了。',
  },
  organ: {
    initial: [],
    goal: [0, 2, 1, 3, 2],
    rule: '依序按下五個音。按「聽風」重播山谷裡的旋律，也可以讀取巡燈員留下的圖譜。',
    tips: ['圖譜從左到右讀，由下而上是低到高。山泉比鳥鳴低一階。', '溪流、鳥鳴、山泉、雲鐘、鳥鳴。'],
    success: '風停了一拍。中央風門升起，北臺傳來拍翅聲。',
  },
  catalog: {
    initial: [],
    goal: [2, 0, 3, 1],
    rule: '依故事發生的先後歸檔。麵包在領票前烤好，過橋後才登車，拿到票才能過橋。',
    tips: ['第一頁有麵粉，最後一頁是汽笛。', '揉麵烤鹽麵包 → 取車票 → 走過古橋 → 登上列車。'],
    success: '缺頁回到了書背，北牆的書架沿銅軌滑開，露出白頁密室。',
  },
  orrery: {
    initial: [1, 1, 0, 1, 1],
    goal: [1, 1, 1, 1, 1],
    rule: '點亮環上的五顆星。撥動一顆星會同時翻轉它和左右兩顆鄰星，第一顆與第五顆相接。',
    tips: ['同一顆撥兩次會回到原狀。想留下正中的變化，先從兩端下手。', '重置後，依序撥動一、五、三。'],
    success: '連星盤沉入地面，十二扇門之間架起光橋。第十三扇門通往月蝕鐘塔。',
  },
} satisfies Record<
  string,
  { initial: number[]; goal: number[]; rule: string; tips: string[]; success: string }
>;
export type DeviceId = keyof typeof devices;
export type Boards = Partial<Record<DeviceId, number[]>>;
export const isDevice = (key: string): key is DeviceId => Object.hasOwn(devices, key);
export const organNotes = [262, 330, 392, 523];
export const pour = [
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 2],
  [2, 0],
  [2, 1],
];
export const capacity = [8, 5, 3];
export const solved = (id: DeviceId, v: number[]) => v.join() === devices[id].goal.join();
export function validBoard(id: DeviceId, v: number[]) {
  if (!Array.isArray(v) || !v.every((x) => Number.isInteger(x) && x >= 0)) return false;
  switch (id) {
    case 'sluice':
      return v.length === 3 && v.every((n, i) => n <= capacity[i]) && v[0] + v[1] + v[2] === 8;
    case 'shunt':
      return v.length === 4 && new Set(v).size === 4 && v.every((n) => n < 4);
    case 'catalog':
      return v.length <= 4 && new Set(v).size === v.length && v.every((n) => n < 4);
    case 'organ':
      return v.length <= 5 && v.every((n) => n < 4);
    case 'orrery':
      return v.length === 5 && v.every((n) => n < 2);
  }
}
export function changeBoard(id: DeviceId, board: number[], key: number): number[] {
  const a = [...board];
  if (!Number.isInteger(key) || key < 0) return a;
  if (id === 'sluice' && pour[key]) {
    const [from, to] = pour[key],
      n = Math.min(a[from], capacity[to] - a[to]);
    a[from] -= n;
    a[to] += n;
  }
  if (id === 'shunt' && key < 3) [a[key], a[key + 1]] = [a[key + 1], a[key]];
  if (id === 'organ' || id === 'catalog') {
    if (key === 4) a.pop();
    else if (key < 4 && a.length < devices[id].goal.length && (id === 'organ' || !a.includes(key)))
      a.push(key);
  }
  if (id === 'orrery' && key < 5) for (const i of [key, (key + 1) % 5, (key + 4) % 5]) a[i] = 1 - a[i];
  return a;
}
