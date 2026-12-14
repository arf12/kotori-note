export const KEY = 'kotori-note:v1';
export const genres = ['スポット', 'レシピ', '趣味', '期間限定', '商品'];
export const moods = [['🤩', '最高'], ['😊', 'よい'], ['😌', 'ふつう'], ['😕', 'いまいち'], ['😢', 'つらい']];
export const weatherTypes = ['晴れ', 'くもり', '雨', '雪'];
export const categories = {
  expense: ['食費', '外食費', '日用品', '交通', '交際', '趣味', 'サブスク', '通信費', '医療', 'その他'],
  income: ['給与', '副収入', 'おこづかい', 'その他'],
};
export const artworks = ['coffee', 'flowers', 'river'];
const pad = (value) => String(value).padStart(2, '0');
let fixedDay;

export function now() {
  const date = new Date();
  if (fixedDay) {
    const [year, month, day] = fixedDay.split('-').map(Number);
    date.setFullYear(year, month - 1, day);
  }
  return date;
}
export function iso(date = now()) {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export function dateOf(day) {
  return new Date(`${day}T12:00:00`);
}
export function validDate(day) {
  return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)
    && Number.isFinite(+dateOf(day)) && iso(dateOf(day)) === day;
}
export function setToday(day) {
  if (day != null && !validDate(day)) throw new TypeError('日付は YYYY-MM-DD で指定してください');
  fixedDay = day;
}
export function addDays(day, offset) {
  const date = dateOf(day);
  date.setDate(date.getDate() + offset);
  return iso(date);
}
export function shiftMonth(month, offset) {
  const date = dateOf(`${month}-01`);
  date.setMonth(date.getMonth() + offset);
  return iso(date).slice(0, 7);
}
export function monthTitle(month) {
  const [year, number] = month.split('-');
  return `${year}年${Number(number)}月`;
}
export const weekday = (day) => '日月火水木金土'[dateOf(day).getDay()];
export const dayLabel = (day) => `${Number(day.slice(5, 7))}/${Number(day.slice(8))}（${weekday(day)}）`;
export const yen = (amount) => `${amount < 0 ? '−' : ''}¥${Math.abs(amount).toLocaleString('ja-JP')}`;
export const uid = () => globalThis.crypto.randomUUID?.()
  ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(36)).join('-');
export function relative(time) {
  const minutes = Math.max(0, Math.floor((+now() - time) / 60000));
  if (!minutes) return 'たった今';
  if (minutes < 60) return `${minutes}分前`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}時間前`;
  return dayLabel(iso(new Date(time)));
}
export function httpUrl(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}
export function isImage(value) {
  return typeof value === 'string' && (artworks.includes(value)
    || /^data:image\/jpeg;base64,[a-z0-9+/]+={0,2}$/i.test(value));
}

export function empty(sample = false) {
  return {
    version: 1, sample, sampleBanner: sample, name: 'ことり',
    weather: { kind: '晴れ', temperature: 18, sample: true },
    posts: [], bookmarks: [], schedule: [], records: [], diaries: [], weights: [], money: [],
  };
}
export function seed() {
  const data = empty(true);
  const today = iso();
  const month = today.slice(0, 7);
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  const day = (offset) => addDays(today, offset);
  const ago = (minutes) => +now() - minutes * 60000;
  const schedule = [
    [0, '10:30', '10:45', '花屋さんに寄る', '駅前の小さなお花屋さん'],
    [0, '15:00', '15:45', '歯医者', '診察券を持っていく'],
    [1, '12:00', '13:00', 'ともだちとランチ', '駅前で待ち合わせ'],
    [2, '19:00', '', '図書館の本を返す', '返却ポストへ'],
    [4, '09:30', '', '週末の買い出し', '卵・牛乳・紅茶'],
    [6, '14:00', '', 'おうち映画会', ''],
  ];
  data.schedule = schedule.map(([offset, start, end, title, memo]) => ({ id: uid(), date: day(offset), start, end, title, memo, done: false }));
  data.posts = [
    { text: '朝の光がきれいだったから、窓辺でひと休み。コーヒーと、道ばたで見つけた春のおすそわけ。', images: ['coffee', 'flowers'], starred: true, createdAt: ago(22) },
    { text: '帰り道を少しだけ遠回り。\n川沿いを歩くと、気持ちがほどける。', images: ['river'], starred: false, createdAt: ago(310) },
    { text: '今週やりたいことをノートに書いた。ひとつずつ、ゆっくり。', images: [], starred: false, createdAt: ago(1600) },
  ].map((entry) => ({ id: uid(), ...entry }));
  data.bookmarks = [
    ['スポット', '川沿いの、ひみつの散歩道', '夕方の光がやわらかい。次はお茶を持って行く。', 'river'],
    ['レシピ', 'おうちで作る、はちみつミルクティー', '雨の日のおやつに。', 'coffee'],
    ['趣味', '小さなノートの使いかた', '切り抜きやシールを貼ってみたい。', ''],
    ['期間限定', '週末だけの花の小さな市', '土曜の朝に立ち寄る。', 'flowers'],
    ['商品', 'ペンを一本入れる布ケース', '色を決めてから買う。', ''],
  ].map(([genre, title, memo, image], index) => ({
    id: uid(), genre, title, memo, image, createdAt: ago(55 + index * 1300),
    url: `https://x.com/sample_user/status/${'100000000000000000'}${index + 1}`,
  }));
  data.records = [
    ['07:30', '', '起床'], ['08:15', '', '朝ごはん'], ['09:00', '11:00', '作業'],
  ].map(([start, end, title]) => ({ id: uid(), date: today, start, end, title }));
  data.diaries = [
    { date: today, text: '朝、窓を開けたら風が気持ちよかった。今日はゆっくり歩いて花を見にいこう。', mood: 'よい' },
    { date: day(-1), text: '帰り道に寄ったパン屋さん。次は豆のパンも試してみたい。', mood: 'ふつう' },
    { date: day(-4), text: '読みかけだった本を最後まで。余白に好きな一文をメモした。', mood: '最高' },
  ];
  data.weights = [54.9, 54.7, 54.8, 54.4, 54.5, 54.3, 54.6, 54.4, 54.2, 54.3, 54.1, 54.4, 54.2, 54.0]
    .map((kg, index) => ({ date: day(index - 13), kg }));
  const statements = [
    [1, 'income', 215000, '給与', '給与振込'], [2, 'expense', 5460, '食費', 'ひだまりスーパー'],
    [3, 'expense', 1280, '外食費', '喫茶まどべ'], [5, 'expense', 3200, '交通', '交通系ICチャージ'],
    [7, 'expense', 2980, '日用品', 'まちの生活雑貨店'], [8, 'expense', 12400, '趣味', '本と紙のアトリエ'],
    [10, 'expense', 980, 'サブスク', '音楽ストリーミング月額'], [11, 'expense', 3860, '食費', 'ひだまりスーパー'],
    [14, 'expense', 5260, '交際', 'お祝いの贈りもの'], [17, 'expense', 1800, '医療', '歯科定期検診'],
    [19, 'expense', 1320, '交通', '週末の電車代'], [21, 'expense', 3960, '通信費', '携帯電話料金'],
    [23, 'expense', 6800, '外食費', '小さな食堂'], [25, 'income', 12000, '副収入', 'イラストのお手伝い'],
    [26, 'expense', 6980, '食費', 'ひだまりスーパー'], [28, 'expense', 7980, '趣味', '春の手芸セット'],
  ];
  const entry = ([number, type, amount, category, memo], target) => ({
    id: uid(), date: `${target}-${pad(number)}`, type, amount, category, memo,
  });
  data.money = statements.filter(([number]) => number <= daysInMonth).map((row) => entry(row, month));
  for (let offset = 1; offset < 6; offset += 1) {
    const previous = shiftMonth(month, -offset);
    data.money.push(entry([1, 'income', 205000 + (offset % 3) * 10000, '給与', '給与振込'], previous));
    data.money.push(entry([12, 'expense', 32000 + (offset % 3) * 6500, '食費', '食材まとめ買い'], previous));
    data.money.push(entry([21, 'expense', 29500 + (offset % 4) * 6500, 'その他', 'カードまとめ精算'], previous));
  }
  return data;
}

const string = (value, max) => typeof value === 'string' && value.length <= max;
const name = (value, max) => string(value, max) && Boolean(value.trim());
const time = (value) => value === '' || (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value));
const timestamp = (value) => Number.isFinite(value) && value >= 0 && value <= 8.64e15;
const temperature = (value) => Number.isInteger(value) && value >= -80 && value <= 70;
const range = (entry) => validDate(entry.date) && time(entry.start) && time(entry.end)
  && (!entry.start || !entry.end || entry.end >= entry.start);
const id = (entry) => name(entry.id, 128);
const collection = (values, check, key = 'id') => Array.isArray(values)
  && values.every((entry) => entry && typeof entry === 'object' && check(entry))
  && new Set(values.map((entry) => entry[key])).size === values.length;

export function validData(value) {
  return value && value.version === 1 && typeof value.sample === 'boolean'
    && typeof value.sampleBanner === 'boolean' && (!value.sampleBanner || value.sample)
    && name(value.name, 24) && value.weather && weatherTypes.includes(value.weather.kind)
    && temperature(value.weather.temperature) && typeof value.weather.sample === 'boolean'
    && collection(value.posts, (p) => id(p) && string(p.text, 500) && Array.isArray(p.images)
      && p.images.length <= 4 && p.images.every(isImage) && (p.text.trim() || p.images.length)
      && typeof p.starred === 'boolean' && timestamp(p.createdAt))
    && collection(value.bookmarks, (b) => id(b) && Boolean(httpUrl(b.url)) && string(b.url, 2048)
      && name(b.title, 120) && string(b.memo, 1000) && genres.includes(b.genre)
      && (b.image === '' || isImage(b.image)) && timestamp(b.createdAt))
    && collection(value.schedule, (s) => id(s) && range(s) && name(s.title, 120)
      && string(s.memo, 1000) && typeof s.done === 'boolean')
    && collection(value.records, (r) => id(r) && range(r) && name(r.title, 120))
    && collection(value.diaries, (d) => validDate(d.date) && name(d.text, 5000)
      && moods.some(([, label]) => label === d.mood), 'date')
    && collection(value.weights, (w) => validDate(w.date) && Number.isFinite(w.kg) && w.kg >= 1 && w.kg <= 500
      && Math.abs(w.kg * 10 - Math.round(w.kg * 10)) < 1e-8, 'date')
    && collection(value.money, (m) => id(m) && validDate(m.date) && Object.hasOwn(categories, m.type)
      && categories[m.type].includes(m.category) && Number.isSafeInteger(m.amount) && m.amount > 0
      && m.amount <= 999999999 && string(m.memo, 1000));
}

let data;
let persistent = true;
try {
  const saved = localStorage.getItem(KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    if (validData(parsed)) data = parsed;
  }
} catch (error) {
  if (!(error instanceof SyntaxError)) persistent = false;
}

export function getData() {
  return data;
}
export const canPersist = () => persistent;
export function replace(value) {
  data = value;
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
    persistent = true;
  } catch {
    persistent = false;
  }
}
if (!data) replace(seed());

export function moneyTotals(entries) {
  const totals = { income: 0, expense: 0 };
  for (const { type, amount } of entries) totals[type] += amount;
  return { ...totals, balance: totals.income - totals.expense };
}
