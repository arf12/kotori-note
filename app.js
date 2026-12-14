(() => {
  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/data.js
  var KEY = "kotori-note:v1";
  var genres = ["\u30B9\u30DD\u30C3\u30C8", "\u30EC\u30B7\u30D4", "\u8DA3\u5473", "\u671F\u9593\u9650\u5B9A", "\u5546\u54C1"];
  var moods = [["\u{1F929}", "\u6700\u9AD8"], ["\u{1F60A}", "\u3088\u3044"], ["\u{1F60C}", "\u3075\u3064\u3046"], ["\u{1F615}", "\u3044\u307E\u3044\u3061"], ["\u{1F622}", "\u3064\u3089\u3044"]];
  var weatherTypes = ["\u6674\u308C", "\u304F\u3082\u308A", "\u96E8", "\u96EA"];
  var categories = {
    expense: ["\u98DF\u8CBB", "\u5916\u98DF\u8CBB", "\u65E5\u7528\u54C1", "\u4EA4\u901A", "\u4EA4\u969B", "\u8DA3\u5473", "\u30B5\u30D6\u30B9\u30AF", "\u901A\u4FE1\u8CBB", "\u533B\u7642", "\u305D\u306E\u4ED6"],
    income: ["\u7D66\u4E0E", "\u526F\u53CE\u5165", "\u304A\u3053\u3065\u304B\u3044", "\u305D\u306E\u4ED6"]
  };
  var artworks = ["coffee", "flowers", "river"];
  var pad = (value) => String(value).padStart(2, "0");
  var fixedDay;
  function now() {
    const date = /* @__PURE__ */ new Date();
    if (fixedDay) {
      const [year, month, day] = fixedDay.split("-").map(Number);
      date.setFullYear(year, month - 1, day);
    }
    return date;
  }
  function iso(date = now()) {
    return `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function dateOf(day) {
    return /* @__PURE__ */ new Date(`${day}T12:00:00`);
  }
  function validDate(day) {
    return typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(+dateOf(day)) && iso(dateOf(day)) === day;
  }
  function setToday(day) {
    if (day != null && !validDate(day)) throw new TypeError("\u65E5\u4ED8\u306F YYYY-MM-DD \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");
    fixedDay = day;
  }
  function addDays(day, offset) {
    const date = dateOf(day);
    date.setDate(date.getDate() + offset);
    return iso(date);
  }
  function shiftMonth(month, offset) {
    const date = dateOf(`${month}-01`);
    date.setMonth(date.getMonth() + offset);
    return iso(date).slice(0, 7);
  }
  function monthTitle(month) {
    const [year, number] = month.split("-");
    return `${year}\u5E74${Number(number)}\u6708`;
  }
  var weekday = (day) => "\u65E5\u6708\u706B\u6C34\u6728\u91D1\u571F"[dateOf(day).getDay()];
  var dayLabel = (day) => `${Number(day.slice(5, 7))}/${Number(day.slice(8))}\uFF08${weekday(day)}\uFF09`;
  var yen = (amount) => `${amount < 0 ? "\u2212" : ""}\xA5${Math.abs(amount).toLocaleString("ja-JP")}`;
  var uid = () => globalThis.crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(36)).join("-");
  function relative(time2) {
    const minutes = Math.max(0, Math.floor((+now() - time2) / 6e4));
    if (!minutes) return "\u305F\u3063\u305F\u4ECA";
    if (minutes < 60) return `${minutes}\u5206\u524D`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}\u6642\u9593\u524D`;
    return dayLabel(iso(new Date(time2)));
  }
  function httpUrl(value) {
    if (typeof value !== "string" || !/^https?:\/\//i.test(value)) return null;
    try {
      const url = new URL(value);
      return url.username || url.password ? null : url;
    } catch {
      return null;
    }
  }
  function isImage(value) {
    return typeof value === "string" && (artworks.includes(value) || /^data:image\/jpeg;base64,[a-z0-9+/]+={0,2}$/i.test(value));
  }
  function empty(sample2 = false) {
    return {
      version: 1,
      sample: sample2,
      sampleBanner: sample2,
      name: "\u3053\u3068\u308A",
      weather: { kind: "\u6674\u308C", temperature: 18, sample: true },
      posts: [],
      bookmarks: [],
      schedule: [],
      records: [],
      diaries: [],
      weights: [],
      money: []
    };
  }
  function seed() {
    const data2 = empty(true);
    const today = iso();
    const month = today.slice(0, 7);
    const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
    const day = (offset) => addDays(today, offset);
    const ago = (minutes) => +now() - minutes * 6e4;
    const schedule2 = [
      [0, "10:30", "10:45", "\u82B1\u5C4B\u3055\u3093\u306B\u5BC4\u308B", "\u99C5\u524D\u306E\u5C0F\u3055\u306A\u304A\u82B1\u5C4B\u3055\u3093"],
      [0, "15:00", "15:45", "\u6B6F\u533B\u8005", "\u8A3A\u5BDF\u5238\u3092\u6301\u3063\u3066\u3044\u304F"],
      [1, "12:00", "13:00", "\u3068\u3082\u3060\u3061\u3068\u30E9\u30F3\u30C1", "\u99C5\u524D\u3067\u5F85\u3061\u5408\u308F\u305B"],
      [2, "19:00", "", "\u56F3\u66F8\u9928\u306E\u672C\u3092\u8FD4\u3059", "\u8FD4\u5374\u30DD\u30B9\u30C8\u3078"],
      [4, "09:30", "", "\u9031\u672B\u306E\u8CB7\u3044\u51FA\u3057", "\u5375\u30FB\u725B\u4E73\u30FB\u7D05\u8336"],
      [6, "14:00", "", "\u304A\u3046\u3061\u6620\u753B\u4F1A", ""]
    ];
    data2.schedule = schedule2.map(([offset, start, end, title, memo]) => ({ id: uid(), date: day(offset), start, end, title, memo, done: false }));
    data2.posts = [
      { text: "\u671D\u306E\u5149\u304C\u304D\u308C\u3044\u3060\u3063\u305F\u304B\u3089\u3001\u7A93\u8FBA\u3067\u3072\u3068\u4F11\u307F\u3002\u30B3\u30FC\u30D2\u30FC\u3068\u3001\u9053\u3070\u305F\u3067\u898B\u3064\u3051\u305F\u6625\u306E\u304A\u3059\u305D\u308F\u3051\u3002", images: ["coffee", "flowers"], starred: true, createdAt: ago(22) },
      { text: "\u5E30\u308A\u9053\u3092\u5C11\u3057\u3060\u3051\u9060\u56DE\u308A\u3002\n\u5DDD\u6CBF\u3044\u3092\u6B69\u304F\u3068\u3001\u6C17\u6301\u3061\u304C\u307B\u3069\u3051\u308B\u3002", images: ["river"], starred: false, createdAt: ago(310) },
      { text: "\u4ECA\u9031\u3084\u308A\u305F\u3044\u3053\u3068\u3092\u30CE\u30FC\u30C8\u306B\u66F8\u3044\u305F\u3002\u3072\u3068\u3064\u305A\u3064\u3001\u3086\u3063\u304F\u308A\u3002", images: [], starred: false, createdAt: ago(1600) }
    ].map((entry2) => ({ id: uid(), ...entry2 }));
    data2.bookmarks = [
      ["\u30B9\u30DD\u30C3\u30C8", "\u5DDD\u6CBF\u3044\u306E\u3001\u3072\u307F\u3064\u306E\u6563\u6B69\u9053", "\u5915\u65B9\u306E\u5149\u304C\u3084\u308F\u3089\u304B\u3044\u3002\u6B21\u306F\u304A\u8336\u3092\u6301\u3063\u3066\u884C\u304F\u3002", "river"],
      ["\u30EC\u30B7\u30D4", "\u304A\u3046\u3061\u3067\u4F5C\u308B\u3001\u306F\u3061\u307F\u3064\u30DF\u30EB\u30AF\u30C6\u30A3\u30FC", "\u96E8\u306E\u65E5\u306E\u304A\u3084\u3064\u306B\u3002", "coffee"],
      ["\u8DA3\u5473", "\u5C0F\u3055\u306A\u30CE\u30FC\u30C8\u306E\u4F7F\u3044\u304B\u305F", "\u5207\u308A\u629C\u304D\u3084\u30B7\u30FC\u30EB\u3092\u8CBC\u3063\u3066\u307F\u305F\u3044\u3002", ""],
      ["\u671F\u9593\u9650\u5B9A", "\u9031\u672B\u3060\u3051\u306E\u82B1\u306E\u5C0F\u3055\u306A\u5E02", "\u571F\u66DC\u306E\u671D\u306B\u7ACB\u3061\u5BC4\u308B\u3002", "flowers"],
      ["\u5546\u54C1", "\u30DA\u30F3\u3092\u4E00\u672C\u5165\u308C\u308B\u5E03\u30B1\u30FC\u30B9", "\u8272\u3092\u6C7A\u3081\u3066\u304B\u3089\u8CB7\u3046\u3002", ""]
    ].map(([genre, title, memo, image], index) => ({
      id: uid(),
      genre,
      title,
      memo,
      image,
      createdAt: ago(55 + index * 1300),
      url: `https://x.com/sample_user/status/${"100000000000000000"}${index + 1}`
    }));
    data2.records = [
      ["07:30", "", "\u8D77\u5E8A"],
      ["08:15", "", "\u671D\u3054\u306F\u3093"],
      ["09:00", "11:00", "\u4F5C\u696D"]
    ].map(([start, end, title]) => ({ id: uid(), date: today, start, end, title }));
    data2.diaries = [
      { date: today, text: "\u671D\u3001\u7A93\u3092\u958B\u3051\u305F\u3089\u98A8\u304C\u6C17\u6301\u3061\u3088\u304B\u3063\u305F\u3002\u4ECA\u65E5\u306F\u3086\u3063\u304F\u308A\u6B69\u3044\u3066\u82B1\u3092\u898B\u306B\u3044\u3053\u3046\u3002", mood: "\u3088\u3044" },
      { date: day(-1), text: "\u5E30\u308A\u9053\u306B\u5BC4\u3063\u305F\u30D1\u30F3\u5C4B\u3055\u3093\u3002\u6B21\u306F\u8C46\u306E\u30D1\u30F3\u3082\u8A66\u3057\u3066\u307F\u305F\u3044\u3002", mood: "\u3075\u3064\u3046" },
      { date: day(-4), text: "\u8AAD\u307F\u304B\u3051\u3060\u3063\u305F\u672C\u3092\u6700\u5F8C\u307E\u3067\u3002\u4F59\u767D\u306B\u597D\u304D\u306A\u4E00\u6587\u3092\u30E1\u30E2\u3057\u305F\u3002", mood: "\u6700\u9AD8" }
    ];
    data2.weights = [54.9, 54.7, 54.8, 54.4, 54.5, 54.3, 54.6, 54.4, 54.2, 54.3, 54.1, 54.4, 54.2, 54].map((kg, index) => ({ date: day(index - 13), kg }));
    const statements = [
      [1, "income", 215e3, "\u7D66\u4E0E", "\u7D66\u4E0E\u632F\u8FBC"],
      [2, "expense", 5460, "\u98DF\u8CBB", "\u3072\u3060\u307E\u308A\u30B9\u30FC\u30D1\u30FC"],
      [3, "expense", 1280, "\u5916\u98DF\u8CBB", "\u55AB\u8336\u307E\u3069\u3079"],
      [5, "expense", 3200, "\u4EA4\u901A", "\u4EA4\u901A\u7CFBIC\u30C1\u30E3\u30FC\u30B8"],
      [7, "expense", 2980, "\u65E5\u7528\u54C1", "\u307E\u3061\u306E\u751F\u6D3B\u96D1\u8CA8\u5E97"],
      [8, "expense", 12400, "\u8DA3\u5473", "\u672C\u3068\u7D19\u306E\u30A2\u30C8\u30EA\u30A8"],
      [10, "expense", 980, "\u30B5\u30D6\u30B9\u30AF", "\u97F3\u697D\u30B9\u30C8\u30EA\u30FC\u30DF\u30F3\u30B0\u6708\u984D"],
      [11, "expense", 3860, "\u98DF\u8CBB", "\u3072\u3060\u307E\u308A\u30B9\u30FC\u30D1\u30FC"],
      [14, "expense", 5260, "\u4EA4\u969B", "\u304A\u795D\u3044\u306E\u8D08\u308A\u3082\u306E"],
      [17, "expense", 1800, "\u533B\u7642", "\u6B6F\u79D1\u5B9A\u671F\u691C\u8A3A"],
      [19, "expense", 1320, "\u4EA4\u901A", "\u9031\u672B\u306E\u96FB\u8ECA\u4EE3"],
      [21, "expense", 3960, "\u901A\u4FE1\u8CBB", "\u643A\u5E2F\u96FB\u8A71\u6599\u91D1"],
      [23, "expense", 6800, "\u5916\u98DF\u8CBB", "\u5C0F\u3055\u306A\u98DF\u5802"],
      [25, "income", 12e3, "\u526F\u53CE\u5165", "\u30A4\u30E9\u30B9\u30C8\u306E\u304A\u624B\u4F1D\u3044"],
      [26, "expense", 6980, "\u98DF\u8CBB", "\u3072\u3060\u307E\u308A\u30B9\u30FC\u30D1\u30FC"],
      [28, "expense", 7980, "\u8DA3\u5473", "\u6625\u306E\u624B\u82B8\u30BB\u30C3\u30C8"]
    ];
    const entry = ([number, type, amount, category, memo], target) => ({
      id: uid(),
      date: `${target}-${pad(number)}`,
      type,
      amount,
      category,
      memo
    });
    data2.money = statements.filter(([number]) => number <= daysInMonth).map((row) => entry(row, month));
    for (let offset = 1; offset < 6; offset += 1) {
      const previous = shiftMonth(month, -offset);
      data2.money.push(entry([1, "income", 205e3 + offset % 3 * 1e4, "\u7D66\u4E0E", "\u7D66\u4E0E\u632F\u8FBC"], previous));
      data2.money.push(entry([12, "expense", 32e3 + offset % 3 * 6500, "\u98DF\u8CBB", "\u98DF\u6750\u307E\u3068\u3081\u8CB7\u3044"], previous));
      data2.money.push(entry([21, "expense", 29500 + offset % 4 * 6500, "\u305D\u306E\u4ED6", "\u30AB\u30FC\u30C9\u307E\u3068\u3081\u7CBE\u7B97"], previous));
    }
    return data2;
  }
  var string = (value, max) => typeof value === "string" && value.length <= max;
  var name = (value, max) => string(value, max) && Boolean(value.trim());
  var time = (value) => value === "" || typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  var timestamp = (value) => Number.isFinite(value) && value >= 0 && value <= 864e13;
  var temperature = (value) => Number.isInteger(value) && value >= -80 && value <= 70;
  var range = (entry) => validDate(entry.date) && time(entry.start) && time(entry.end) && (!entry.start || !entry.end || entry.end >= entry.start);
  var id = (entry) => name(entry.id, 128);
  var collection = (values, check, key = "id") => Array.isArray(values) && values.every((entry) => entry && typeof entry === "object" && check(entry)) && new Set(values.map((entry) => entry[key])).size === values.length;
  function validData(value) {
    return value && value.version === 1 && typeof value.sample === "boolean" && typeof value.sampleBanner === "boolean" && (!value.sampleBanner || value.sample) && name(value.name, 24) && value.weather && weatherTypes.includes(value.weather.kind) && temperature(value.weather.temperature) && typeof value.weather.sample === "boolean" && collection(value.posts, (p) => id(p) && string(p.text, 500) && Array.isArray(p.images) && p.images.length <= 4 && p.images.every(isImage) && (p.text.trim() || p.images.length) && typeof p.starred === "boolean" && timestamp(p.createdAt)) && collection(value.bookmarks, (b) => id(b) && Boolean(httpUrl(b.url)) && string(b.url, 2048) && name(b.title, 120) && string(b.memo, 1e3) && genres.includes(b.genre) && (b.image === "" || isImage(b.image)) && timestamp(b.createdAt)) && collection(value.schedule, (s) => id(s) && range(s) && name(s.title, 120) && string(s.memo, 1e3) && typeof s.done === "boolean") && collection(value.records, (r) => id(r) && range(r) && name(r.title, 120)) && collection(value.diaries, (d) => validDate(d.date) && name(d.text, 5e3) && moods.some(([, label]) => label === d.mood), "date") && collection(value.weights, (w) => validDate(w.date) && Number.isFinite(w.kg) && w.kg >= 1 && w.kg <= 500 && Math.abs(w.kg * 10 - Math.round(w.kg * 10)) < 1e-8, "date") && collection(value.money, (m) => id(m) && validDate(m.date) && Object.hasOwn(categories, m.type) && categories[m.type].includes(m.category) && Number.isSafeInteger(m.amount) && m.amount > 0 && m.amount <= 999999999 && string(m.memo, 1e3));
  }
  var data;
  var persistent = true;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (validData(parsed)) data = parsed;
    }
  } catch (error2) {
    if (!(error2 instanceof SyntaxError)) persistent = false;
  }
  function getData() {
    return data;
  }
  var canPersist = () => persistent;
  function replace(value) {
    data = value;
    try {
      localStorage.setItem(KEY, JSON.stringify(value));
      persistent = true;
    } catch {
      persistent = false;
    }
  }
  if (!data) replace(seed());
  function moneyTotals(entries) {
    const totals = { income: 0, expense: 0 };
    for (const { type, amount } of entries) totals[type] += amount;
    return { ...totals, balance: totals.income - totals.expense };
  }

  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/ui.js
  var paths = {
    logo: '<path d="M4 13c0-4 4-7 8-5 1-4 8-5 8 1l2 2-3 1c-1 5-5 7-10 6L4 21l1-4-3-2z"/><circle cx="16.8" cy="8.7" r="1" fill="currentColor" stroke="none"/><path d="M8 13c2 2 4 2 6 0"/>',
    home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
    sns: '<path d="M20 11a7 7 0 0 1-7 7H6l-4 3V9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5z"/><path d="M7 11h.01M11 11h.01M15 11h.01"/>',
    bookmarks: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
    diary: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4m4-9h5m-5 4h4"/>',
    money: '<path d="M20 7V5a2 2 0 0 0-2-2L5 7m0 0h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3z"/><path d="M22 12h-5a2 2 0 0 0 0 4h5"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4v4H7zm8 0h2m-2 4h2M7 16h10"/>',
    settings: '<path d="m9 3-.8 2.4-2.4 1.4-2.5-.5L2 8.7l1.7 1.9v2.8L2 15.3l1.3 2.4 2.5-.5 2.4 1.4L9 21h3l.8-2.4 2.4-1.4 2.5.5 1.4-2.4-1.7-1.9v-2.8l1.7-1.9-1.4-2.4-2.5.5-2.4-1.4L12 3z" transform="translate(1.5)"/><circle cx="12" cy="12" r="2.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    cloud: '<path d="M7 18h10a4 4 0 1 0-.6-8 5 5 0 0 0-9.7 1.4A3.3 3.3 0 1 0 7 18Z"/>',
    rain: '<path d="M7 15h10a4 4 0 1 0-.6-8 5 5 0 0 0-9.7 1.4A3.3 3.3 0 1 0 7 15Zm2 3-1 3m6-3-1 3m6-3-1 3"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m-6 16 3-3 3 3"/>',
    sparkle: '<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pencil: '<path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4"/>',
    trash: '<path d="M4 6h16M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6"/>',
    star: '<path d="m12 3 2.8 5.8 6.4 1-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-1z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.4"/><path d="m3 17 5-5 4 4 4-5 5 6"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    chart: '<path d="M3 4v16h18M7 15l4-4 4 2 5-7"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    external: '<path d="M13 4h7v7m0-7-9 9m7 0v7H4V6h7"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    refresh: '<path d="M20 10a8 8 0 1 0 0 5M20 4v6h-6"/>'
  };
  var esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
  var icon = (name2, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name2] ?? ""}</svg>`;
  var $ = (selector, root = document) => root.querySelector(selector);
  var all = (selector, root = document) => [...root.querySelectorAll(selector)];
  var on = (selector, event, listener, root = document) => $(selector, root)?.addEventListener(event, listener);
  var opt = (items, selected) => items.map((value) => `<option${value === selected ? " selected" : ""}>${esc(value)}</option>`).join("");
  var button = (label, test, css = "button", attrs = "") => `<button type="button" class="${css}" data-testid="${test}" ${attrs}>${label}</button>`;
  var iconButton = (symbol, label, test, attrs = "") => button(icon(symbol), test, "icon-button", `aria-label="${label}" ${attrs}`);
  var submit = (label, test) => `<button type="submit" class="button primary" data-testid="${test}">${label}</button>`;
  var emptyState = (message, symbol = "logo") => `<div class="empty card">${icon(symbol, 28)}<p>${message}</p></div>`;
  var sectionTitle = (title, symbol, extra = "") => `<div class="section-title"><h2>${icon(symbol, 18)}${title}</h2>${extra}</div>`;
  var error = (message, root = document) => {
    $(".form-error", root).textContent = message;
  };
  function choices(label, prefix, items, active, css = "segmented") {
    return `<div class="${css}" role="group" aria-label="${label}">${items.map(([key, text]) => button(text, `${prefix}${key}`, active === key ? "selected" : "", `data-value="${esc(key)}" aria-pressed="${active === key}"`)).join("")}</div>`;
  }
  function attachImage(file) {
    if (!file?.type.startsWith("image/")) return Promise.reject(new Error("\u753B\u50CF\u30D5\u30A1\u30A4\u30EB\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044"));
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    return image.decode().then(() => {
      const scale = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const ctx = canvas.getContext("2d", { alpha: false });
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.8);
    }).catch(() => {
      throw new Error("\u753B\u50CF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F");
    }).finally(() => URL.revokeObjectURL(url));
  }
  function download(content, type, filename) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }

  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/art.js
  var expressions = ["\u306B\u3053\u306B\u3053", "\u3046\u308C\u3057\u3044", "\u306D\u3080\u3044", "\u304A\u3069\u308D\u304D", "\u3057\u3087\u3093\u307C\u308A"];
  var outline = "#33445c";
  var faceParts = [
    `<g class="eye-blink"><ellipse cx="75" cy="94" rx="4.7" ry="7"/><ellipse cx="116" cy="94" rx="4.7" ry="7"/><g fill="#fff"><circle cx="76.5" cy="92" r="1.6"/><circle cx="117.5" cy="92" r="1.6"/></g></g><path d="M91 106q5 6 10 0" fill="none"/>`,
    '<path d="M68 97q7-11 14 0m27 0q7-11 14 0" fill="none"/><path d="M90 105h12q-1 11-6 11t-6-11" fill="#da8190"/>',
    '<path d="M69 97q6 4 12 0m29 0q6 4 12 0m-31 10q5-2 10 0" fill="none"/>',
    '<g class="eye-blink"><ellipse cx="75" cy="94" rx="5.5" ry="7.8"/><ellipse cx="116" cy="94" rx="5.5" ry="7.8"/><g fill="#fff"><circle cx="76.5" cy="92" r="1.6"/><circle cx="117.5" cy="92" r="1.6"/></g></g><ellipse cx="96" cy="108" rx="4" ry="5" fill="#da8190"/>',
    '<path d="M70 90q5 1 10-2m31 0q5 3 10 2" fill="none"/><g class="eye-blink"><ellipse cx="75" cy="98" rx="4" ry="5.5"/><ellipse cx="116" cy="98" rx="4" ry="5.5"/></g><path d="M91 110q5-5 10 0" fill="none"/>'
  ];
  function character(expression = 0, portrait = false) {
    return `<svg class="${portrait ? "portrait-art" : "character-art"}" viewBox="${portrait ? "39 27 114 114" : "0 0 190 203"}" aria-hidden="true">
    <g class="character-body" stroke="${outline}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">
      <path class="hair-left" d="M58 59C35 47 16 63 17 83q2 18-4 34c-4 14 0 25 12 30q-4-8 5-23 5-9 5-24 7 23-2 38c20-8 24-34 21-54l13-14Z" fill="#7ab8a3"/>
      <path class="hair-right" d="M134 57c25-11 43 4 41 25q-2 20 6 34c6 12 1 24-11 30q4-8-6-22-7-10-7-24-5 24 6 38c-20-8-26-34-23-54l-15-15Z" fill="#7ab8a3"/>
      <path d="M27 81c-1-10 7-17 16-18m104 1c8-4 17 4 20 12" fill="none" stroke="#a9d3bc" stroke-width="4"/>
      <path d="M69 169q-7 12-5 24h24l7-17 7 17h24q2-12-6-24" fill="#697689"/>
      <path d="M65 184q-11 2-11 11 0 4 8 4h25q3-9-2-15m39 0q11 2 11 11 0 4-8 4h-25q-3-9 2-15" fill="#ffeed6"/>
      <path d="M63 132q-14 4-21 22-4 13 3 18 7 5 16-8l4-7m59-25q14 4 21 22 4 13-3 18-7 5-16-8l-4-7" fill="#526483"/>
      <path d="M43 161q-4 5 0 10t10-2m92-8q4 5 0 10t-10-2" fill="#ffddc7"/>
      <path d="M72 131q-11 8-14 39 26 18 72 0-4-29-15-39" fill="#526483"/>
      <path d="M70 162q6 0 8-7h34q3 7 8 7l-1 8q-25 8-48 0Z" fill="#637696" stroke-width="1.5"/>
      <path d="M77 127q-17-1-11 10 8 10 28 10 21 0 29-10 6-11-11-10" fill="#405471"/>
      <path d="M86 143l-1 10m18-10 1 10" stroke="#eadfc9" fill="none"/>
      <path d="M86 129v7q9 8 19 0v-8" fill="#edb59e"/>
      <path d="M49 81Q46 37 84 26q31-9 51 10 17 14 12 46l-7 29-83 4Z" fill="#82bfa9"/>
      <path d="M56 94q-14-11-15 4 0 11 16 12m81-16q14-11 15 4 0 11-16 12" fill="#ffdfc8"/>
      <path d="M52 83q0-37 43-38t44 40v15q-1 32-43 32-38 0-43-29Z" fill="#ffe5d0"/>
      <path d="M49 91q-4-21 7-41 16-23 40-18 23-3 40 15 14 15 7 42-6-7-10-20-7 13-22 12 2-5 1-13-13 15-37 14 4-5 4-13-10 13-28 21Z" fill="#9ed0b7"/>
      <path d="M65 57q10-13 24-16m13-2q18 0 28 14" fill="none" stroke="#c5e5cd" stroke-width="4"/>
      <path d="M49 68q-7-2-9 3m101-4q8-2 11 3" fill="none" stroke="#f4aab0" stroke-width="5"/>
      <g transform="translate(118 50) rotate(15)">
        <path d="M0 10q1-6 9-4 2-7 8-5l3 5 4 2-5 2q-3 8-13 6l-7 1 3-4Z" fill="#fff2cf" stroke-width="1.35"/>
        <circle cx="15.9" cy="4.8" r="1" fill="${outline}" stroke="none"/>
      </g>
      <g fill="#ef9fa0" opacity=".72" stroke="none"><ellipse cx="64" cy="108" rx="6" ry="3"/><ellipse cx="128" cy="108" rx="6" ry="3"/></g>
      <g fill="${outline}" stroke-width="1.8">${faceParts[expression]}</g>
    </g>
  </svg>`;
  }
  var sky = {
    morning: ["#f5c4ae", "#f9e7c9", "#beccb0", "#a4bea6"],
    day: ["#a3cecf", "#e5efd6", "#aecab1", "#90b9a4"],
    evening: ["#c09cc3", "#f4c0ac", "#aaaaaf", "#939e9e"],
    night: ["#454f77", "#8594ae", "#758998", "#576d85"]
  };
  function room(period2) {
    const [top, bottom, hill, hillFront] = sky[period2];
    return `<svg class="room-art" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <pattern id="wallpaper" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M8 6v4m-2-2h4" stroke="#c29978" opacity=".25" stroke-width=".7"/></pattern>
      <pattern id="floorboards" width="60" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5h60M18 0v10m29 0v10M0 10.5h60" stroke="#bb896d" opacity=".38" fill="none"/></pattern>
      <linearGradient id="room-sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
      <clipPath id="window-shape"><path d="M24 145V83a39 39 0 0 1 78 0v62Z"/></clipPath>
    </defs>
    <path fill="#f1dcc3" d="M0 0h360v187H0z"/><path fill="url(#wallpaper)" d="M0 0h360v187H0z"/>
    <path fill="#ddae8b" d="M0 185h360v55H0z"/><path fill="url(#floorboards)" d="M0 187h360v53H0z"/>
    <path d="M0 185h360m-360 4h360" stroke="#bc8f72" stroke-width="1.2"/>
    <path d="M16 153V83a47 47 0 0 1 94 0v70Z" fill="#ffeddb" stroke="#aa806b" stroke-width="1.5"/>
    <g clip-path="url(#window-shape)">
      <rect x="21" y="44" width="85" height="104" fill="url(#room-sky)"/>
      ${period2 === "night" ? '<path d="M77 62a11 11 0 1 0 13 14 10 10 0 0 1-13-14Z" fill="#fff1c7"/><path d="M43 67v6m-3-3h6m4 21v6m-3-3h6m38-3v6m-3-3h6" stroke="#ffe4ba" stroke-linecap="round"/>' : '<circle cx="78" cy="77" r="11" fill="#ffe6b0"/><path d="M29 93q6-7 13-3 5-8 12-1 7-2 11 4Z" fill="#fff5dd" opacity=".85"/>'}
      <path d="M18 122q20-22 41-9 16-17 49-9v45H18Z" fill="${hill}"/>
      <path d="M17 132q38-18 63-4 12-12 31-9v29H17Z" fill="${hillFront}"/>
    </g>
    <path d="M62 46v100M24 100h78" stroke="#ffeddb" stroke-width="4"/>
    <path d="M24 145V83a39 39 0 0 1 78 0v62Z" stroke="#ae886e" fill="none"/>
    <rect x="12" y="145" width="104" height="7" rx="2" fill="#fff0dc" stroke="#aa806b"/>
    <path d="M287 111h57v5h-57z" fill="#b88669"/><path d="M296 117v7m38-7v7" stroke="#aa785f" stroke-width="2"/>
    <g stroke="#9d7564" stroke-linejoin="round"><path d="M315 109h7V89h-7z" fill="#e8a0a0"/><path d="M322 109h5V84h-5z" fill="#f5dba6"/><path d="m328 109 6-1-4-22-6 1z" fill="#83aa99"/></g>
    <path d="M292 103h15l-3 8h-9z" fill="#e7a790" stroke="#a67964"/>
    <path d="M299 103q-2-14-8-16 0 10 8 11 0-13 9-17 1 11-9 17" fill="#87ab8e" stroke="#73927c"/>
    <ellipse cx="214" cy="219" rx="100" ry="18" fill="#c78180" opacity=".38"/>
    <ellipse cx="214" cy="216" rx="96" ry="17" fill="#e4a5a2"/><ellipse cx="214" cy="216" rx="83" ry="12" stroke="#ffdbbe" stroke-dasharray="2 3" fill="none"/>
    <path d="M311 161h41v25h-41z" fill="#dfb08b" stroke="#a77960"/><path d="M309 158h45v6h-45z" fill="#fbddba" stroke="#a77960"/><path d="M316 172h31m-17 3h4" stroke="#a77960" stroke-linecap="round"/>
    <path d="M24 188h20l-4-19H28z" transform="rotate(180 34 178.5)" fill="#e9a68d" stroke="#a87764"/>
    <path d="M34 169q-2-19-13-25-1 12 13 19-1-19 8-25 5 15-8 25 8-12 16-11-2 10-16 13" fill="#83ad97" stroke="#688b78" stroke-linejoin="round"/>
  </svg>`;
  }
  var illustrations = {
    coffee: '<rect width="320" height="200" fill="#dba78c"/><path fill="#efc5a8" d="M0 0h320v117L0 62Z"/><path stroke="#bf8f7b" opacity=".55" d="M-10 135 320 79M-20 171l340-56M50 200l270-45"/><path fill="#f7e1bc" d="m43 143 56-83 95 39-48 89z"/><path fill="none" stroke="#c8827b" stroke-width="2" d="m52 141 52-74 81 36-43 76z"/><ellipse cx="185" cy="111" rx="71" ry="51" fill="#eacaa7"/><ellipse cx="178" cy="104" rx="68" ry="47" fill="#fff1d3"/><ellipse cx="178" cy="104" rx="56" ry="38" fill="none" stroke="#d59a85" stroke-dasharray="2 3"/><path d="M218 91q30-15 26 6-3 14-25 16" fill="none" stroke="#fff3d8" stroke-width="10"/><path d="M135 89q4 50 42 49 38-1 46-47" fill="#eaded0"/><ellipse cx="179" cy="89" rx="44" ry="27" fill="#fff3da"/><ellipse cx="179" cy="89" rx="36" ry="21" fill="#ad755d"/><path d="M178 100q-25-10-17-18 7-8 17 2 7-10 16-4 10 8-16 20Z" fill="#f6d8a9"/><path d="m263 56 18-12m-12 26 22-2m-30-23 7-17" stroke="#fff0cc" stroke-width="3" stroke-linecap="round"/>',
    flowers: '<rect width="320" height="200" fill="#ead0a7"/><path d="M0 0h320v130H0z" fill="#f4dfbd"/><path d="M26 0v200M66 0v200m207-200v200" stroke="#efd5ad" stroke-width="9"/><ellipse cx="171" cy="174" rx="73" ry="12" fill="#b98574" opacity=".3"/><path d="M150 151q-2-61-47-97m54 97q12-61 55-99m-59 98q-8-63 10-107m-4 111q20-50 76-64m-82 65q-18-47-60-58" fill="none" stroke="#729481" stroke-width="4"/><path d="M139 117q-37-14-32-36 23 3 32 36m27-6q6-40 31-33-1 21-31 33m-3-34q-21-4-21-22 16 0 21 22m13 56q23-27 44-19-13 22-44 19" fill="#8eaf91"/><path d="M125 121h64l-9 45q-25 20-47 0Z" fill="#9ab7b7" stroke="#719394" stroke-width="2"/><path d="M137 129q-2 25 7 33" fill="none" stroke="#d0dfcf" stroke-width="5" stroke-linecap="round"/><g fill="#da8b95"><path d="M108 57q-38 3-26-11-18-15 5-17 3-22 16-8 19-10 17 9 22 9 7 19Z"/><path d="M210 58q-25 3-21-9-11-8 3-16 5-21 18-9 18-12 23 5 16 0 11 16-8 9-34 13Z"/></g><g fill="#f0b598"><path d="M163 56q-28 3-22-14-19-14 1-21 2-18 20-13 11-12 24 5 16 7 8 20 5 16-31 23Z"/><circle cx="94" cy="97" r="12"/><circle cx="236" cy="90" r="12"/></g><g fill="#ffecc2"><circle cx="105" cy="39" r="7"/><circle cx="162" cy="29" r="8"/><circle cx="216" cy="39" r="8"/><circle cx="94" cy="97" r="4"/><circle cx="236" cy="90" r="4"/></g>',
    river: '<rect width="320" height="200" fill="#c2d7cd"/><circle cx="247" cy="43" r="23" fill="#f8e2ad"/><path d="M0 114q56-51 107-20 53-51 109-15 69-50 104-8v129H0Z" fill="#9cb79c"/><path d="M0 133q74-53 134-11 68-40 186-39v117H0Z" fill="#789d8d"/><path d="M304 91c-21 22-41 25-101 30-121 9-85 34-155 43-37 6-44 17-48 36h320v-11c-57-7-142-4-159-17-24-17 69-25 99-38 27-12 48-20 60-40Z" fill="#a9c5c9"/><path d="M305 111q-35 22-92 27m-173 53q44-12 100-10m46-24q27-6 56-7" fill="none" stroke="#e2e7cb" stroke-width="2" stroke-linecap="round"/><path d="M18 149v-16l-8-9m8 13 10-11m9 13v-18m0 14 13-8m240 42v-23m0 12-7-6m7 6 7-9" fill="none" stroke="#567d73" stroke-width="2" stroke-linecap="round"/>'
  };
  function imageTag(source, description = "") {
    const art = Object.hasOwn(illustrations, source) && illustrations[source];
    const url = art ? "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">${art}</svg>`) : source;
    return `<img src="${esc(url)}" alt="${esc(description)}" decoding="async">`;
  }

  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/home.js
  var weatherIcons = ["sun", "cloud", "rain", "snow"];
  function period() {
    const hour = now().getHours();
    if (hour >= 5 && hour < 10) return "morning";
    if (hour >= 10 && hour < 16) return "day";
    if (hour >= 16 && hour < 19) return "evening";
    return "night";
  }
  var greetings = {
    morning: ["\u304A\u306F\u3088\u3046\u3002\u7A93\u3092\u958B\u3051\u3066\u3001\u671D\u306E\u7A7A\u6C17\u3092\u5438\u304A\u3046\u3002", "\u304A\u306F\u3088\u3046\uFF01 \u4ECA\u65E5\u306F\u3069\u3093\u306A\u4E00\u65E5\u306B\u306A\u308B\u304B\u306A\u3002"],
    day: ["\u3053\u3093\u306B\u3061\u306F\u3002\u3072\u3068\u606F\u3064\u3044\u3066\u3001\u304A\u8336\u3067\u3082\u3069\u3046\uFF1F", "\u304A\u663C\u306E\u5149\u304C\u6C17\u6301\u3061\u3044\u3044\u306D\u3002\u306E\u3093\u3073\u308A\u3044\u3053\u3046\u3002"],
    evening: ["\u304A\u304B\u3048\u308A\u3002\u5915\u713C\u3051\u304C\u304D\u308C\u3044\u3060\u3063\u305F\u3088\u3002", "\u305D\u308D\u305D\u308D\u5915\u66AE\u308C\u3002\u4ECA\u65E5\u3082\u4E00\u65E5\u304A\u3064\u304B\u308C\u3055\u307E\u3002"],
    night: ["\u3053\u3093\u3070\u3093\u306F\u3002\u6E29\u304B\u3044\u98F2\u307F\u3082\u306E\u3067\u3082\u3069\u3046\uFF1F", "\u3082\u3046\u591C\u3060\u306D\u3002\u4ECA\u65E5\u306F\u305D\u308D\u305D\u308D\u4F11\u3082\u3046\u304B\u3002"]
  };
  var timeText = () => now().toLocaleTimeString("ja-JP", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  var sortSchedule = (a, b) => a.date.localeCompare(b.date) || (a.start || "00:00").localeCompare(b.start || "00:00");
  function speechLines(data2, upcoming, balance) {
    const today = iso();
    const scheduled = upcoming.filter((entry) => entry.date === today && !entry.done);
    const next = scheduled.find((entry) => !entry.start || (entry.end || entry.start) >= timeText().slice(0, 5)) || scheduled[0];
    const lines = next ? [
      `\u4ECA\u65E5\u306F\u300C${next.title}\u300D\u304C\u3042\u308B\u3088\u3002${next.start ? `${next.start}\u3060\u3088\u3001\u5FD8\u308C\u305A\u306B\u306D\u3002` : "\u6642\u9593\u306B\u4F59\u88D5\u3092\u3082\u3063\u3066\u3044\u3053\u3046\u306D\u3002"}`,
      `\u4ECA\u65E5\u306E\u300C${next.title}\u300D\u3001${next.start ? `${next.start}\u306B\u4E88\u5B9A\u3057\u3066\u3044\u308B\u3088\u3002` : "\u30CE\u30FC\u30C8\u306B\u66F8\u3044\u3066\u3042\u3063\u305F\u3088\u3002"}`
    ] : ["\u4ECA\u65E5\u306E\u4E88\u5B9A\u306F\u3072\u3068\u3084\u3059\u307F\u3002\u597D\u304D\u306A\u3053\u3068\u3092\u3057\u3066\u904E\u3054\u305D\u3046\u3002", "\u4ECA\u65E5\u306F\u3086\u3063\u305F\u308A\u3067\u304D\u305D\u3046\u3002\u306F\u306D\u3092\u4F38\u3070\u305D\u3046\u306D\u3002"];
    lines.push(...greetings[period()]);
    if (balance > 0) lines.push(`\u4ECA\u6708\u306E\u53CE\u652F\u306F ${yen(balance)}\uFF01 \u4E0A\u624B\u306B\u3084\u308A\u304F\u308A\u3067\u304D\u3066\u308B\u306D\u3002`, `\u4ECA\u6708\u306F ${yen(balance)} \u30D7\u30E9\u30B9\u3060\u306D\u3002\u3053\u3064\u3053\u3064\u8A18\u9332\u3067\u304D\u3066\u3048\u3089\u3044\uFF01`);
    else if (balance < 0) lines.push(`\u4ECA\u6708\u306E\u53CE\u652F\u306F ${yen(balance)}\u3002\u5C11\u3057\u3060\u3051\u51FA\u8CBB\u3092\u898B\u76F4\u3057\u3066\u307F\u3088\u3046\u304B\u3002`, `\u4ECA\u6708\u306F ${yen(balance)} \u3060\u306D\u3002\u6B21\u306E\u304A\u8CB7\u3044\u7269\u306F\u30CE\u30FC\u30C8\u3092\u898B\u306A\u304C\u3089\u6C7A\u3081\u3088\u3046\u3002`);
    else lines.push("\u4ECA\u6708\u306E\u53CE\u652F\u306F \xA50\u3002\u4ECA\u65E5\u306E\u8A18\u9332\u304B\u3089\u59CB\u3081\u3088\u3046\u3002");
    const weights = [...data2.weights].sort((a, b) => b.date.localeCompare(a.date));
    if (weights.length >= 2) {
      const delta = Math.round((weights[0].kg - weights[1].kg) * 10) / 10;
      lines.push(`\u4F53\u91CD\u306F\u524D\u56DE\u3088\u308A ${delta >= 0 ? "+" : "\u2212"}${Math.abs(delta).toFixed(1)} kg\u3002\u4ECA\u65E5\u3082\u8A18\u9332\u3092\u7D9A\u3051\u3089\u308C\u305F\u306D\u3002`, `\u524D\u56DE\u304B\u3089\u306E\u4F53\u91CD\u306E\u5909\u5316\u306F ${delta >= 0 ? "+" : "\u2212"}${Math.abs(delta).toFixed(1)} kg \u3060\u3088\u3002`);
    }
    return lines;
  }
  function tickHome(root) {
    const time2 = $('[data-testid="live-clock"]', root);
    if (time2) time2.textContent = timeText();
    const art = $(".room-background", root);
    if (art && art.dataset.period !== period()) {
      art.dataset.period = period();
      art.innerHTML = room(period());
    }
  }
  var shortcuts = [
    ["sns", "\u30DE\u30A4SNS", "\u3072\u3068\u3053\u3068\u3092\u6B8B\u3059", "lavender"],
    ["bookmarks", "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF", "\u6C17\u306B\u306A\u308B\u3082\u306E\u3092\u96C6\u3081\u308B", "rose"],
    ["diary", "\u65E5\u8A18", "\u4ECA\u65E5\u3092\u632F\u308A\u8FD4\u308B", "mint"],
    ["money", "\u5BB6\u8A08\u7C3F", "\u304A\u91D1\u306E\u6D41\u308C\u3092\u898B\u308B", "peach"],
    ["news", "\u4ECA\u65E5\u306E\u8A71\u984C", "\u898B\u51FA\u3057\u3092\u306E\u305E\u304F", "blue"]
  ];
  function renderHome(root, ctx) {
    const data2 = getData();
    const today = iso();
    const [year, month, day] = today.split("-");
    const upcoming = data2.schedule.filter((row) => row.date >= today && !row.done).sort(sortSchedule);
    const todayCount = data2.schedule.filter((row) => row.date === today).length;
    const { balance } = moneyTotals(data2.money.filter((row) => row.date.startsWith(today.slice(0, 7))));
    const lines = speechLines(data2, upcoming, balance);
    const weather = data2.weather;
    const weatherIcon = weatherIcons[weatherTypes.indexOf(weather.kind)];
    root.innerHTML = `
    ${data2.sampleBanner ? `<div class="sample-banner">${icon("sparkle", 15)}<span>\u30B5\u30F3\u30D7\u30EB\u30C7\u30FC\u30BF\u3092\u8868\u793A\u4E2D</span>${iconButton("close", "\u30B5\u30F3\u30D7\u30EB\u6848\u5185\u3092\u9589\u3058\u308B", "sample-dismiss")}</div>` : ""}
    <div class="home-title"><div><p class="home-date">${year}\u5E74${Number(month)}\u6708${Number(day)}\u65E5<span>${weekday(today)}</span></p><h1>\u304D\u3087\u3046\u306E\u3053\u3068</h1></div><time class="live-clock" data-testid="live-clock">${timeText()}</time></div>
    <section class="room" aria-label="\u3053\u3068\u308A\u306E\u90E8\u5C4B">
      <div class="room-background" data-period="${period()}">${room(period())}</div>
      <div class="speech"><p data-testid="speech" aria-live="polite">${esc(ctx.view.speech || lines[0])}</p></div>
      ${button(character(ctx.view.expression), "char-tap", "character-button", `aria-label="\u3053\u3068\u308A\u3068\u8A71\u3059\u3002\u8868\u60C5 ${expressions[ctx.view.expression]}"`)}
      <div class="room-label">${button(`${esc(data2.name)} ${icon("pencil", 13)}`, "char-name", "name-button", 'aria-label="\u3053\u3068\u308A\u306E\u540D\u524D\u3092\u7DE8\u96C6"')}<span class="room-mood" data-testid="char-expression">${expressions[ctx.view.expression]}</span></div>
    </section>
    <section class="home-info card" aria-label="\u4ECA\u65E5\u306E\u60C5\u5831">
      ${button(`${icon(weatherIcon, 19)}<span><small>\u5929\u6C17${weather.sample ? "\uFF08\u30B5\u30F3\u30D7\u30EB\uFF09" : ""}</small><strong>${weather.kind} ${weather.temperature}\xB0C</strong></span>`, "weather-open", "weather-stat", 'aria-label="\u5929\u6C17\u3068\u6C17\u6E29\u3092\u7DE8\u96C6"')}
      <div class="home-stat">${icon("calendar", 19)}<span><small>\u4ECA\u65E5\u306E\u4E88\u5B9A</small><strong>${todayCount}<small> \u4EF6</small></strong></span></div>
      <div class="home-stat">${icon("money", 18)}<span><small>\u4ECA\u6708\u306E\u53CE\u652F</small><strong class="${balance < 0 ? "negative" : "positive"}">${yen(balance)}</strong></span></div>
    </section>
    <section class="home-section">
      ${sectionTitle("\u8FD1\u65E5\u306E\u4E88\u5B9A", "calendar", button(`\u4E88\u5B9A\u3092\u898B\u308B ${icon("right", 13)}`, "home-schedule", "text-button"))}
      <div class="card upcoming">${upcoming.length ? upcoming.slice(0, 5).map((entry) => `<div class="upcoming-row">
        <span class="date-tag${entry.date === today ? " today" : ""}">${entry.date === today ? "\u4ECA\u65E5" : dayLabel(entry.date)}</span>
        <strong>${esc(entry.title)}</strong><time>${entry.start || "\u7D42\u65E5"}</time>
      </div>`).join("") + (upcoming.length > 5 ? `<p class="more-count">\u307B\u304B ${upcoming.length - 5}\u4EF6</p>` : "") : '<p class="muted">\u8FD1\u3044\u3046\u3061\u306E\u4E88\u5B9A\u306F\u307E\u3060\u306A\u3044\u3088\u3002</p>'}</div>
    </section>
    <section class="home-section">${sectionTitle("\u304A\u3067\u304B\u3051", "sparkle")}
      <div class="shortcut-grid">${shortcuts.map(([key, label, description, tone]) => button(`<span class="tile-icon ${tone}">${icon(key, 21)}</span><span><strong>${label}</strong><small>${description}</small></span>${icon("right", 14)}`, `shortcut-${key}`, "shortcut card", `data-go="${key}"`)).join("")}</div>
    </section>`;
    on('[data-testid="sample-dismiss"]', "click", () => {
      data2.sampleBanner = false;
      ctx.save();
    }, root);
    on('[data-testid="char-tap"]', "click", (event) => {
      const control = event.currentTarget;
      ctx.view.expression = (ctx.view.expression + 1) % expressions.length;
      const variants = speechLines(data2, upcoming, balance).filter((line) => line !== $('[data-testid="speech"]', root).textContent);
      ctx.view.speech = variants[Math.floor(Math.random() * variants.length)];
      control.innerHTML = character(ctx.view.expression);
      control.setAttribute("aria-label", `\u3053\u3068\u308A\u3068\u8A71\u3059\u3002\u8868\u60C5 ${expressions[ctx.view.expression]}`);
      $('[data-testid="char-expression"]', root).textContent = expressions[ctx.view.expression];
      $('[data-testid="speech"]', root).textContent = ctx.view.speech;
    }, root);
    on('[data-testid="char-name"]', "click", () => {
      const panel = ctx.sheet("\u540D\u524D\u3092\u5909\u3048\u308B", `<form><label>\u540D\u524D<input data-testid="char-name-input" name="name" value="${esc(data2.name)}" required maxlength="24"></label><p class="form-error" role="alert"></p>${submit("\u4FDD\u5B58\u3059\u308B", "char-name-save")}</form>`);
      on("form", "submit", (event) => {
        event.preventDefault();
        const name2 = new FormData(event.currentTarget).get("name").trim();
        if (!name2) {
          error("\u540D\u524D\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", panel);
          return;
        }
        data2.name = name2;
        ctx.closeSheet();
        ctx.save("\u540D\u524D\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F");
      }, panel);
    }, root);
    on('[data-testid="weather-open"]', "click", () => {
      const panel = ctx.sheet("\u4ECA\u65E5\u306E\u5929\u6C17", `<form><label>\u5929\u6C17<select name="kind" data-testid="weather-kind">${opt(weatherTypes, weather.kind)}</select></label>
      <label>\u6C17\u6E29\uFF08\xB0C\uFF09<input type="number" name="temperature" data-testid="weather-temperature" required min="-80" max="70" value="${weather.temperature}"></label>
      ${submit("\u4FDD\u5B58\u3059\u308B", "weather-save")}</form>`);
      on("form", "submit", (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        data2.weather = { kind: fields.get("kind"), temperature: Number(fields.get("temperature")), sample: false };
        ctx.closeSheet();
        ctx.save("\u5929\u6C17\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F");
      }, panel);
    }, root);
    on('[data-testid="home-schedule"]', "click", () => {
      ctx.view.diaryTab = "schedule";
      ctx.view.day = today;
      ctx.selectTab("diary");
    }, root);
    all("[data-go]", root).forEach((item) => item.addEventListener("click", () => {
      if (item.dataset.go === "news") showNews(ctx);
      else ctx.selectTab(item.dataset.go);
    }));
  }
  var headlines = {
    \u30B2\u30FC\u30E0: ["\u68EE\u306E\u90F5\u4FBF\u5C4B\u3055\u3093\u3092\u63CF\u3044\u305F\u5C0F\u3055\u306A\u30D1\u30BA\u30EB\u30B2\u30FC\u30E0", "\u96F2\u3092\u96C6\u3081\u308B\u5354\u529B\u30B2\u30FC\u30E0\u306E\u4F53\u9A13\u7248\u304C\u767B\u5834", "\u661F\u306E\u99C5\u3092\u65C5\u3059\u308B\u65B0\u4F5C\u306E\u30A4\u30E9\u30B9\u30C8\u516C\u958B", "\u67B6\u7A7A\u306E\u5CF6\u3092\u821E\u53F0\u306B\u3057\u305F\u30DC\u30FC\u30C9\u30B2\u30FC\u30E0\u7279\u96C6", "\u30D4\u30AF\u30BB\u30EB\u3067\u63CF\u304F\u91E3\u308A\u30B2\u30FC\u30E0\u306E\u5236\u4F5C\u30CE\u30FC\u30C8"],
    \u30A8\u30F3\u30BF\u30E1: ["\u706F\u308A\u306E\u6E2F\u3092\u63CF\u3044\u305F\u77ED\u7DE8\u30A2\u30CB\u30E1\u3092\u4E0A\u6620", "\u5C0F\u9CE5\u697D\u56E3\u306E\u67B6\u7A7A\u30B3\u30F3\u30B5\u30FC\u30C8\u3092\u7279\u96C6", "\u55AB\u8336\u5E97\u3092\u5DE1\u308B\u6717\u8AAD\u4F1A\u306E\u4E88\u544A\u304C\u516C\u958B", "\u307F\u3069\u308A\u753A\u3067\u7D19\u829D\u5C45\u30D5\u30A7\u30B9\u3092\u958B\u50AC", "\u6708\u591C\u306E\u690D\u7269\u5712\u304C\u821E\u53F0\u306E\u821E\u53F0\u5287"],
    \u7D4C\u6E08: ["\u67B6\u7A7A\u306E\u5546\u5E97\u8857\u3067\u624B\u4F5C\u308A\u5E02\u306E\u58F2\u4E0A\u3092\u8ABF\u67FB", "\u7D19\u306E\u30CE\u30FC\u30C8\u5C02\u9580\u5E97\u3001\u5171\u540C\u914D\u9001\u3092\u8A66\u884C", "\u30B2\u30FC\u30E0\u5185\u5546\u5E97\u306E\u67B6\u7A7A\u30DD\u30A4\u30F3\u30C8\u3092\u691C\u8A3C", "\u6728\u6750\u306E\u518D\u5229\u7528\u3092\u9032\u3081\u308B\u5C0F\u3055\u306A\u5DE5\u623F", "\u753A\u306E\u672C\u5C4B\u304C\u53E4\u672C\u4EA4\u63DB\u5238\u3092\u8A66\u9A13\u767A\u884C"],
    \u30B9\u30DD\u30FC\u30C4: ["\u3064\u3070\u3081\u753A\u306E\u8349\u91CE\u7403\u3001\u6700\u7D42\u56DE\u3067\u540C\u70B9\u306B", "\u4E18\u306E\u4E0A\u306E\u81EA\u8EE2\u8ECA\u30EC\u30FC\u30B9\u306B\u65B0\u30B3\u30FC\u30B9", "\u67B6\u7A7A\u306E\u6D77\u8FBA\u30DE\u30E9\u30BD\u30F3\u306B\u7D66\u6C34\u6240\u3092\u8FFD\u52A0", "\u671D\u306E\u516C\u5712\u3067\u89AA\u5B50\u30E9\u30F3\u30CB\u30F3\u30B0\u4F53\u9A13\u4F1A", "\u3053\u3068\u308A\u676F\u306E\u5353\u7403\u5927\u4F1A\u3067\u65B0\u4EBA\u304C\u6D3B\u8E8D"],
    \u30C6\u30C3\u30AF: ["\u5EAD\u306E\u6E7F\u5EA6\u3092\u6E2C\u308B\u624B\u306E\u3072\u3089\u30B5\u30A4\u30BA\u306E\u7AEF\u672B", "\u6587\u5B57\u304C\u3075\u304F\u3089\u3080\u67B6\u7A7A\u306E\u96FB\u5B50\u30DA\u30FC\u30D1\u30FC", "\u5199\u771F\u306E\u8272\u3092\u518D\u73FE\u3059\u308B\u5DE5\u4F5C\u30AD\u30C3\u30C8", "\u96E8\u97F3\u3092\u7D75\u306B\u3059\u308B\u30AA\u30D5\u30E9\u30A4\u30F3\u30C4\u30FC\u30EB", "\u30CE\u30FC\u30C8\u3092\u6574\u7406\u3059\u308B\u65B0\u3057\u3044\u5165\u529B\u65B9\u5F0F\u3092\u8A66\u4F5C"]
  };
  var news = Object.entries(headlines).flatMap(([genre, titles]) => titles.map((title) => ({ genre, title })));
  var shuffled = (items) => {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
  };
  function showNews(ctx) {
    let genre = "\u7DCF\u5408";
    let page = 0;
    let order = news;
    function refresh() {
      const entries = genre === "\u7DCF\u5408" ? order : order.filter((item) => item.genre === genre);
      const start = page * 10;
      const panel = ctx.sheet("\u4ECA\u65E5\u306E\u8A71\u984C", `<div class="news-intro"><span class="pill rose">\u30B5\u30F3\u30D7\u30EB\uFF08\u30AA\u30D5\u30E9\u30A4\u30F3\uFF09</span>${button(`${icon("refresh", 16)} \u66F4\u65B0`, "news-refresh", "text-button")}</div>
      ${choices("\u30CB\u30E5\u30FC\u30B9\u306E\u30B8\u30E3\u30F3\u30EB", "news-genre-", ["\u7DCF\u5408", ...Object.keys(headlines)].map((value, index) => [index, value]), ["\u7DCF\u5408", ...Object.keys(headlines)].indexOf(genre), "chips")}
      <ol class="news-list">${entries.slice(start, start + 10).map((entry) => `<li><span class="pill mint">${entry.genre}</span><strong>${entry.title}</strong></li>`).join("")}</ol>
      <div class="pager">${button("\u524D\u3078", "news-prev", "button", page ? "" : "disabled")}<span>${start + 1}-${Math.min(entries.length, start + 10)}\u4EF6\u76EE / \u5168${entries.length}\u4EF6</span>${button("\u6B21\u3078", "news-next", "button", start + 10 < entries.length ? "" : "disabled")}</div>`);
      all("[data-value]", panel).forEach((item) => item.addEventListener("click", () => {
        genre = ["\u7DCF\u5408", ...Object.keys(headlines)][Number(item.dataset.value)];
        page = 0;
        refresh();
      }));
      on('[data-testid="news-prev"]', "click", () => {
        page -= 1;
        refresh();
      }, panel);
      on('[data-testid="news-next"]', "click", () => {
        page += 1;
        refresh();
      }, panel);
      on('[data-testid="news-refresh"]', "click", () => {
        order = shuffled(order);
        page = 0;
        refresh();
        ctx.notify("\u898B\u51FA\u3057\u3092\u4E26\u3079\u66FF\u3048\u307E\u3057\u305F");
      }, panel);
    }
    refresh();
  }

  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/social.js
  var avatar = () => `<span class="avatar">${character(0, true)}</span>`;
  var formError = '<p class="form-error" role="alert"></p>';
  function linkedText(text) {
    const matches = text.matchAll(/https?:\/\/[^\s<>"'、。）」』【】！？]+/gi);
    let html = "";
    let cursor = 0;
    for (const match of matches) {
      let url = match[0].replace(/[.,!?;:]+$/, "");
      while (url.endsWith(")") && (url.match(/\)/g)?.length ?? 0) > (url.match(/\(/g)?.length ?? 0)) url = url.slice(0, -1);
      html += esc(text.slice(cursor, match.index));
      html += httpUrl(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>` : esc(url);
      cursor = match.index + url.length;
    }
    return html + esc(text.slice(cursor));
  }
  function attachmentFields(prefix, multiple) {
    return `<label class="file-field">${icon("image", 18)}<span>${multiple ? "\u753B\u50CF\u3092\u6DFB\u4ED8\uFF08\u6700\u59274\u679A\uFF09" : "\u753B\u50CF\u3092\u6DFB\u4ED8\uFF08\u4EFB\u610F\uFF09"}</span>
    <input type="file" accept="image/*" ${multiple ? "multiple" : ""} data-testid="${prefix}-image"></label>
    <div class="attachment-preview" data-testid="${prefix}-preview"></div>${formError}`;
  }
  function attachments(form, prefix, max, initial = []) {
    const items = [...initial];
    const preview = $(`[data-testid="${prefix}-preview"]`, form);
    const input = $(`[data-testid="${prefix}-image"]`, form);
    const save2 = $('[type="submit"]', form);
    function render2() {
      preview.innerHTML = items.map((image, index) => `<div>${imageTag(image, `\u6DFB\u4ED8\u753B\u50CF ${index + 1}`)}
      ${iconButton("close", `\u6DFB\u4ED8\u753B\u50CF ${index + 1} \u3092\u5916\u3059`, `${prefix}-image-remove`, `data-index="${index}"`)}</div>`).join("");
      all("[data-index]", preview).forEach((item) => item.addEventListener("click", () => {
        items.splice(Number(item.dataset.index), 1);
        render2();
      }));
    }
    input.addEventListener("change", async () => {
      const files = [...input.files];
      input.value = "";
      if (!files.length) return;
      error("", form);
      if (max > 1 && items.length + files.length > max) {
        error("\u753B\u50CF\u306F4\u679A\u307E\u3067\u6DFB\u4ED8\u3067\u304D\u307E\u3059\u3002", form);
        return;
      }
      input.disabled = true;
      save2.disabled = true;
      try {
        const images = await Promise.all(files.map(attachImage));
        if (max === 1) items.splice(0, items.length, ...images);
        else items.push(...images);
        render2();
      } catch (failure) {
        error(failure.message, form);
      } finally {
        input.disabled = false;
        save2.disabled = false;
      }
    });
    render2();
    return items;
  }
  function compose(ctx, data2) {
    const panel = ctx.sheet("\u65B0\u3057\u3044\u6295\u7A3F", `<form>
    <div class="profile-row">${avatar()}<div><strong>${esc(data2.name)}</strong><small>@kotori_note</small></div></div>
    <label>\u672C\u6587<textarea name="text" data-testid="compose-text" maxlength="500" rows="5" placeholder="\u3044\u307E\u306E\u6C17\u5206\u3092\u3001\u3072\u3068\u3053\u3068\u3002"></textarea></label>
    <output class="counter" data-testid="compose-count">0 / 500</output>
    ${attachmentFields("compose", true)}
    ${submit("\u6295\u7A3F\u3059\u308B", "compose-submit")}
  </form>`);
    const form = $("form", panel);
    const images = attachments(form, "compose", 4);
    on("textarea", "input", (event) => {
      $(".counter", form).textContent = `${event.target.value.length} / 500`;
    }, form);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = new FormData(form).get("text").trim();
      if (!text && !images.length) {
        error("\u672C\u6587\u304B\u753B\u50CF\u3092\u8FFD\u52A0\u3057\u3066\u304F\u3060\u3055\u3044\u3002", form);
        return;
      }
      data2.posts.push({ id: uid(), text, images, starred: false, createdAt: +now() });
      ctx.view.snsTab = "posts";
      ctx.closeSheet();
      ctx.save("\u6295\u7A3F\u3057\u307E\u3057\u305F");
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  function postCard(post, displayName, editing) {
    return `<article class="card post" data-testid="post-item" data-item="${esc(post.id)}">
    <header class="post-header">${avatar()}<div class="post-author"><strong>${esc(displayName)}</strong><small>@kotori_note</small></div><time>${relative(post.createdAt)}</time></header>
    ${editing ? `<form class="edit-post"><label>\u6295\u7A3F\u3092\u7DE8\u96C6<textarea name="text" maxlength="500" rows="4" data-testid="post-edit-text">${esc(post.text)}</textarea></label>${formError}
      <div class="form-actions">${button("\u30AD\u30E3\u30F3\u30BB\u30EB", "post-edit-cancel")}${submit("\u4FDD\u5B58\u3059\u308B", "post-edit-save")}</div></form>` : post.text ? `<p class="post-text">${linkedText(post.text)}</p>` : ""}
    ${post.images.length ? `<div class="post-images images-${post.images.length}">${post.images.map((image, index) => imageTag(image, `\u6295\u7A3F\u753B\u50CF ${index + 1}`)).join("")}</div>` : ""}
    ${editing ? "" : `<footer class="post-actions">
      ${button(`${icon("star", 18)}<span>\u3044\u3044\u306D ${Number(post.starred)}</span>`, "post-star", `text-button star${post.starred ? " starred" : ""}`, `aria-pressed="${post.starred}"`)}
      ${iconButton("pencil", "\u6295\u7A3F\u3092\u7DE8\u96C6", "post-edit")}${iconButton("trash", "\u6295\u7A3F\u3092\u524A\u9664", "post-delete")}
    </footer>`}
  </article>`;
  }
  function renderSNS(root, ctx) {
    const data2 = getData();
    const tab = ctx.view.snsTab;
    const posts = [...data2.posts].sort((a, b) => b.createdAt - a.createdAt);
    const visible = posts.filter((entry) => tab === "images" ? entry.images.length : tab === "starred" ? entry.starred : true);
    root.innerHTML = `<div class="page-title"><h1>\u30DE\u30A4SNS</h1></div>
    <div class="card profile profile-row">${avatar()}<div><strong>${esc(data2.name)}</strong><small>@kotori_note</small></div><span class="profile-total">${posts.length} \u6295\u7A3F</span></div>
    ${choices("SNS\u306E\u8868\u793A", "sns-tab-", [["posts", "\u6295\u7A3F"], ["images", "\u753B\u50CF"], ["starred", "\u3044\u3044\u306D"]], tab)}
    ${!visible.length ? emptyState(tab === "images" ? "\u307E\u3060\u5199\u771F\u306F\u306A\u3044\u3088\u3002" : tab === "starred" ? "\u304A\u6C17\u306B\u5165\u308A\u306E\u6295\u7A3F\u306B\u661F\u3092\u3064\u3051\u3088\u3046\u3002" : "\u6700\u521D\u306E\u3072\u3068\u3053\u3068\u3092\u3001\u3053\u3053\u306B\u3002", "sns") : tab === "images" ? `<div class="gallery">${visible.map((post) => button(imageTag(post.images[0], post.text || "\u6295\u7A3F\u753B\u50CF"), "post-image-item", "gallery-item", `data-item="${esc(post.id)}" aria-label="\u753B\u50CF\u4ED8\u304D\u6295\u7A3F\u3092\u8868\u793A"`)).join("")}</div>` : `<div class="stack">${visible.map((post) => postCard(post, data2.name, ctx.view.editPost === post.id)).join("")}</div>`}
    ${button(`${icon("pencil", 21)}<span>\u6295\u7A3F\u3059\u308B</span>`, "compose-open", "fab", 'aria-label="\u65B0\u3057\u3044\u6295\u7A3F"')}`;
    all("[data-value]", root).forEach((item) => item.addEventListener("click", () => {
      ctx.view.snsTab = item.dataset.value;
      ctx.view.editPost = void 0;
      ctx.render();
    }));
    on('[data-testid="compose-open"]', "click", () => compose(ctx, data2), root);
    all(".gallery-item", root).forEach((item) => item.addEventListener("click", () => {
      const post = posts.find((entry) => entry.id === item.dataset.item);
      const panel = ctx.sheet("\u753B\u50CF\u4ED8\u304D\u6295\u7A3F", postCard(post, data2.name, false));
      bindPost($(".post", panel), post, data2, ctx, true);
    }));
    all(".post", root).forEach((item) => bindPost(item, posts.find((entry) => entry.id === item.dataset.item), data2, ctx));
  }
  function bindPost(item, post, data2, ctx, inSheet = false) {
    on('[data-testid="post-delete"]', "click", () => {
      if (!confirm("\u3053\u306E\u6295\u7A3F\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F")) return;
      data2.posts = data2.posts.filter((entry) => entry.id !== post.id);
      if (inSheet) ctx.closeSheet();
      ctx.save("\u6295\u7A3F\u3092\u524A\u9664\u3057\u307E\u3057\u305F");
    }, item);
    on('[data-testid="post-star"]', "click", () => {
      post.starred = !post.starred;
      if (inSheet) {
        const star = $('[data-testid="post-star"]', item);
        star.setAttribute("aria-pressed", post.starred);
        star.classList.toggle("starred", post.starred);
        $("span", star).textContent = `\u3044\u3044\u306D ${Number(post.starred)}`;
      }
      ctx.save();
    }, item);
    on('[data-testid="post-edit"]', "click", () => {
      if (inSheet) {
        ctx.closeSheet();
        ctx.view.snsTab = "posts";
      }
      ctx.view.editPost = post.id;
      ctx.render();
      $('[data-testid="post-edit-text"]')?.focus();
    }, item);
    on('[data-testid="post-edit-cancel"]', "click", () => {
      ctx.view.editPost = void 0;
      ctx.render();
      all("[data-item]").find((entry) => entry.dataset.item === post.id)?.querySelector('[data-testid="post-edit"]')?.focus();
    }, item);
    on("form", "submit", (event) => {
      event.preventDefault();
      const text = new FormData(event.currentTarget).get("text").trim();
      if (!text && !post.images.length) {
        error("\u672C\u6587\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", item);
        return;
      }
      post.text = text;
      ctx.view.editPost = void 0;
      ctx.save("\u6295\u7A3F\u3092\u66F4\u65B0\u3057\u307E\u3057\u305F");
    }, item);
  }
  function bookmarkTitle(url) {
    const segments = url.pathname.split("/").filter(Boolean);
    if (/^(?:www\.|mobile\.)?(x|twitter)\.com$/i.test(url.hostname) && /^[a-z0-9_]+$/i.test(segments[0] || "") && segments[1] === "status") return `@${segments[0]} \u306E\u30DD\u30B9\u30C8`;
    return url.hostname.slice(0, 120);
  }
  function bookmarkDialog(ctx, data2, item) {
    const panel = ctx.sheet(item ? "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u7DE8\u96C6" : "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u8FFD\u52A0", `<form>
    <label>URL<input type="url" name="url" data-testid="bm-url" required maxlength="2048" placeholder="https://x.com/\u2026" value="${esc(item?.url)}"></label>
    <label>\u30BF\u30A4\u30C8\u30EB\uFF08\u4EFB\u610F\uFF09<input name="title" data-testid="bm-title" maxlength="120" value="${esc(item?.title)}"></label>
    <label>\u30E1\u30E2<textarea name="memo" data-testid="bm-memo" rows="3" maxlength="1000">${esc(item?.memo)}</textarea></label>
    <fieldset><legend>\u30B8\u30E3\u30F3\u30EB</legend><div class="chips radio-chips">${genres.map((label, index) => `<label><input type="radio" name="genre" value="${label}" data-testid="bm-genre-${index}" ${label === (item?.genre || genres[0]) ? "checked" : ""}><span>${label}</span></label>`).join("")}</div></fieldset>
    ${attachmentFields("bm", false)}
    ${submit("\u4FDD\u5B58\u3059\u308B", "bm-save")}
  </form>`);
    const form = $("form", panel);
    const images = attachments(form, "bm", 1, item?.image ? [item.image] : []);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = new FormData(form);
      const url = fields.get("url").trim();
      const parsed = httpUrl(url);
      if (!parsed) {
        error("http:// \u307E\u305F\u306F https:// \u3067\u59CB\u307E\u308BURL\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", form);
        return;
      }
      const values = { url, title: fields.get("title").trim() || bookmarkTitle(parsed), memo: fields.get("memo").trim(), genre: fields.get("genre"), image: images[0] || "" };
      if (item) Object.assign(item, values);
      else {
        data2.bookmarks.push({ id: uid(), ...values, createdAt: +now() });
        ctx.view.bookmarkGenre = "all";
        ctx.view.bookmarkSearch = "";
      }
      ctx.closeSheet();
      ctx.save(item ? "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u66F4\u65B0\u3057\u307E\u3057\u305F" : "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F");
    });
  }
  function bookmarkCard(item) {
    const display = httpUrl(item.url);
    if (/^(?:www\.|mobile\.)?twitter\.com$/i.test(display.hostname)) display.hostname = "x.com";
    const url = display.href.replace(/^https?:\/\//i, "");
    const when = relative(item.createdAt);
    return `<article class="card bookmark${item.image ? " with-image" : ""}" data-testid="bm-item" data-item="${esc(item.id)}">
    ${item.image ? `<div class="bookmark-image">${imageTag(item.image, "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306E\u6DFB\u4ED8\u753B\u50CF")}</div>` : ""}
    <div class="bookmark-content"><div class="bookmark-top"><span class="pill genre-${genres.indexOf(item.genre)}">${item.genre}</span><time>${when}${when === "\u305F\u3063\u305F\u4ECA" ? "\u4FDD\u5B58" : "\u306B\u4FDD\u5B58"}</time></div>
      <h2>${esc(item.title)}</h2><a href="${esc(item.url)}" title="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url.length > 38 ? `${url.slice(0, 35)}\u2026` : url)}${icon("external", 13)}</a>
      ${item.memo ? `<p>${esc(item.memo)}</p>` : ""}
      <footer>${iconButton("pencil", "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u7DE8\u96C6", "bm-edit")}${iconButton("trash", "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u524A\u9664", "bm-delete")}</footer>
    </div>
  </article>`;
  }
  function renderBookmarks(root, ctx) {
    const data2 = getData();
    const counts = genres.map((genre) => data2.bookmarks.filter((entry) => entry.genre === genre).length);
    const filters = [["all", `\u3059\u3079\u3066 <span>${data2.bookmarks.length}</span>`], ...genres.map((genre, index) => [String(index), `${genre} <span>${counts[index]}</span>`])];
    root.innerHTML = `<div class="page-title"><div><h1>\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF</h1><p class="muted">${data2.bookmarks.length}\u4EF6\u3092\u4FDD\u5B58</p></div>${button(`${icon("plus", 17)}\u8FFD\u52A0\u3059\u308B`, "bm-add", "button primary compact")}</div>
    <label class="search-field">${icon("search", 19)}<input type="search" aria-label="\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u691C\u7D22" placeholder="\u30BF\u30A4\u30C8\u30EB\u30FBURL\u30FB\u30E1\u30E2\u3092\u691C\u7D22" data-testid="bm-search" value="${esc(ctx.view.bookmarkSearch)}"></label>
    ${choices("\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306E\u30B8\u30E3\u30F3\u30EB", "bm-filter-", filters, ctx.view.bookmarkGenre, "chips filter-chips")}
    <div class="stack" data-testid="bm-list"></div>`;
    const list = $('[data-testid="bm-list"]', root);
    function renderList() {
      const query = ctx.view.bookmarkSearch.trim().toLowerCase();
      const visible = [...data2.bookmarks].filter((entry) => (ctx.view.bookmarkGenre === "all" || genres[Number(ctx.view.bookmarkGenre)] === entry.genre) && [entry.title, entry.url, entry.url.replace(/twitter\.com/i, "x.com"), entry.memo].some((field) => field.toLowerCase().includes(query))).sort((a, b) => b.createdAt - a.createdAt);
      list.innerHTML = visible.length ? visible.map(bookmarkCard).join("") : emptyState(query ? "\u4E00\u81F4\u3059\u308B\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306F\u306A\u304B\u3063\u305F\u3088\u3002" : "\u6C17\u306B\u306A\u308B\u30DD\u30B9\u30C8\u3092\u4FDD\u5B58\u3057\u3088\u3046\u3002", "bookmarks");
      all(".bookmark", list).forEach((card) => {
        const item = visible.find((entry) => entry.id === card.dataset.item);
        on('[data-testid="bm-edit"]', "click", () => bookmarkDialog(ctx, data2, item), card);
        on('[data-testid="bm-delete"]', "click", () => {
          if (!confirm("\u3053\u306E\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F")) return;
          data2.bookmarks = data2.bookmarks.filter((entry) => entry.id !== item.id);
          ctx.save("\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u524A\u9664\u3057\u307E\u3057\u305F");
        }, card);
      });
    }
    on('[data-testid="bm-add"]', "click", () => bookmarkDialog(ctx, data2), root);
    on('[data-testid="bm-search"]', "input", (event) => {
      ctx.view.bookmarkSearch = event.target.value;
      renderList();
    }, root);
    all("[data-value]", root).forEach((item) => item.addEventListener("click", () => {
      ctx.view.bookmarkGenre = item.dataset.value;
      all("[data-value]", root).forEach((filter) => {
        filter.classList.toggle("selected", filter === item);
        filter.setAttribute("aria-pressed", filter === item);
      });
      renderList();
    }));
    renderList();
  }

  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/diary.js
  var sections = [["records", "\u8A18\u9332"], ["diary", "\u65E5\u8A18"], ["schedule", "\u4E88\u5B9A"], ["health", "\u5065\u5EB7"]];
  var byTime = (a, b) => (a.start || "00:00").localeCompare(b.start || "00:00");
  var byDay = (a, b) => a.date.localeCompare(b.date);
  var timeRange = (entry) => entry.start && entry.end ? `${entry.start}\u2013${entry.end}` : entry.start || (entry.end ? `\u301C${entry.end}` : "\u6642\u523B\u306A\u3057");
  var quick = ["\u8D77\u5E8A", "\u3054\u306F\u3093", "\u304A\u3075\u308D", "\u304A\u3067\u304B\u3051", "\u30B2\u30FC\u30E0", "\u304A\u3084\u3059\u307F"];
  var confirmDelete = (label) => confirm(`${label}\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F`);
  function renderDiary(root, ctx) {
    const { view: view2 } = ctx;
    root.innerHTML = `<div class="page-title"><h1>\u65E5\u8A18</h1></div>
    ${choices("\u65E5\u8A18\u306E\u8868\u793A", "diary-tab-", sections, view2.diaryTab)}
    <div class="card date-switch">${iconButton("left", "\u524D\u306E\u65E5", "diary-day-prev")}
      <label class="date-picker">${icon("calendar", 17)}<span>${dayLabel(view2.day)}${view2.day === iso() ? "<small>\u4ECA\u65E5</small>" : ""}</span>
      <input type="date" value="${view2.day}" aria-label="\u65E5\u4ED8\u3092\u9078\u3076" data-testid="diary-date"></label>
      ${iconButton("right", "\u6B21\u306E\u65E5", "diary-day-next")}</div>
    <div class="diary-body"></div>`;
    all("[data-value]", root).forEach((item) => item.addEventListener("click", () => {
      view2.diaryTab = item.dataset.value;
      ctx.render();
    }));
    on('[data-testid="diary-day-prev"]', "click", () => {
      view2.day = addDays(view2.day, -1);
      ctx.render();
    }, root);
    on('[data-testid="diary-day-next"]', "click", () => {
      view2.day = addDays(view2.day, 1);
      ctx.render();
    }, root);
    on('[data-testid="diary-date"]', "change", (event) => {
      if (validDate(event.target.value)) {
        view2.day = event.target.value;
        ctx.render();
      } else event.target.value = view2.day;
    }, root);
    ({ records, diary, schedule, health })[view2.diaryTab]($(".diary-body", root), ctx, getData());
  }
  function timedDialog(ctx, data2, kind, entry) {
    const scheduled = kind === "schedule";
    const panel = ctx.sheet(entry ? "\u4E88\u5B9A\u3092\u7DE8\u96C6" : scheduled ? "\u4E88\u5B9A\u3092\u8FFD\u52A0" : "\u8A18\u9332\u3092\u8FFD\u52A0", `<form>
    <label>${scheduled ? "\u4E88\u5B9A" : "\u3067\u304D\u3054\u3068"}<input name="title" required maxlength="120" value="${esc(entry?.title)}" data-testid="${kind}-title"></label>
    ${scheduled ? `<label>\u65E5\u4ED8<input type="date" name="date" required value="${entry?.date ?? ctx.view.day}" data-testid="schedule-date"></label>` : ""}
    <div class="field-pair"><label>\u958B\u59CB\uFF08\u4EFB\u610F\uFF09<input type="time" name="start" value="${entry?.start || ""}" data-testid="${kind}-start"></label>
      <label>\u7D42\u4E86\uFF08\u4EFB\u610F\uFF09<input type="time" name="end" value="${entry?.end || ""}" data-testid="${kind}-end"></label></div>
    ${scheduled ? `<label>\u5834\u6240\u30FB\u30E1\u30E2<textarea name="memo" rows="3" maxlength="1000" data-testid="schedule-memo">${esc(entry?.memo)}</textarea></label>` : ""}
    <p class="form-error" role="alert"></p>${submit("\u4FDD\u5B58\u3059\u308B", `${kind}-save`)}</form>`);
    on("form", "submit", (event) => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const title = fields.get("title").trim();
      const date = scheduled ? fields.get("date") : ctx.view.day;
      const start = fields.get("start");
      const end = fields.get("end");
      if (!title || !validDate(date)) {
        error("\u30BF\u30A4\u30C8\u30EB\u3068\u65E5\u4ED8\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", panel);
        return;
      }
      if (start && end && end < start) {
        error("\u7D42\u4E86\u6642\u523B\u306F\u958B\u59CB\u6642\u523B\u4EE5\u964D\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", panel);
        return;
      }
      const values = { title, date, start, end };
      if (scheduled) {
        values.memo = fields.get("memo").trim();
        values.done = entry?.done || false;
      }
      if (entry) Object.assign(entry, values);
      else data2[scheduled ? "schedule" : "records"].push({ id: uid(), ...values });
      if (scheduled) ctx.view.day = date;
      ctx.closeSheet();
      ctx.save(scheduled ? "\u4E88\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F" : "\u8A18\u9332\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F");
    }, panel);
  }
  function schedule(root, ctx, data2) {
    const day = ctx.view.day;
    const today = data2.schedule.filter((entry) => entry.date === day).sort(byTime);
    const upcoming = data2.schedule.filter((entry) => entry.date > day).sort((a, b) => byDay(a, b) || byTime(a, b));
    const cards = (entries, showDate) => entries.map((entry) => `<article class="card schedule-item${entry.done ? " completed" : ""}" data-testid="schedule-item" data-item="${esc(entry.id)}">
    ${iconButton("check", entry.done ? "\u672A\u5B8C\u4E86\u306B\u623B\u3059" : "\u5B8C\u4E86\u306B\u3059\u308B", "schedule-done", `aria-pressed="${entry.done}"`)}
    <div class="schedule-copy"><small>${showDate ? `${dayLabel(entry.date)} \u30FB ` : ""}${timeRange(entry)}</small><h3>${esc(entry.title)}</h3>${entry.memo ? `<p>${esc(entry.memo)}</p>` : ""}</div>
    <div class="row-actions">${iconButton("pencil", "\u4E88\u5B9A\u3092\u7DE8\u96C6", "schedule-edit")}${iconButton("trash", "\u4E88\u5B9A\u3092\u524A\u9664", "schedule-delete")}</div>
  </article>`).join("");
    root.innerHTML = `${sectionTitle("\u3053\u306E\u65E5\u306E\u4E88\u5B9A", "calendar", button(`${icon("plus", 16)}\u4E88\u5B9A\u3092\u8FFD\u52A0`, "schedule-add", "button compact primary"))}
    <div class="stack">${today.length ? cards(today, false) : emptyState("\u3053\u306E\u65E5\u306E\u4E88\u5B9A\u306F\u307E\u3060\u306A\u3044\u3088\u3002", "calendar")}</div>
    ${sectionTitle("\u3053\u308C\u304B\u3089\u306E\u4E88\u5B9A", "clock")}<div class="stack">${upcoming.length ? cards(upcoming, true) : emptyState("\u5148\u306E\u4E88\u5B9A\u3092\u8FFD\u52A0\u3059\u308B\u3068\u3001\u3053\u3053\u306B\u4E26\u3076\u3088\u3002", "calendar")}</div>`;
    on('[data-testid="schedule-add"]', "click", () => timedDialog(ctx, data2, "schedule"), root);
    all(".schedule-item", root).forEach((card) => {
      const entry = data2.schedule.find((item) => item.id === card.dataset.item);
      on('[data-testid="schedule-edit"]', "click", () => timedDialog(ctx, data2, "schedule", entry), card);
      on('[data-testid="schedule-done"]', "click", () => {
        entry.done = !entry.done;
        ctx.save();
      }, card);
      on('[data-testid="schedule-delete"]', "click", () => {
        if (!confirmDelete("\u3053\u306E\u4E88\u5B9A")) return;
        data2.schedule = data2.schedule.filter((item) => item.id !== entry.id);
        ctx.save("\u4E88\u5B9A\u3092\u524A\u9664\u3057\u307E\u3057\u305F");
      }, card);
    });
  }
  function records(root, ctx, data2) {
    const date = ctx.view.day;
    const list = data2.records.filter((entry) => entry.date === date).sort(byTime);
    root.innerHTML = `${sectionTitle("\u3053\u306E\u65E5\u306E\u8A18\u9332", "clock", button(`${icon("plus", 16)}\u8A18\u9332\u3092\u8FFD\u52A0`, "record-add", "button compact primary"))}
    <div class="chips quick-chips" aria-label="\u30AF\u30A4\u30C3\u30AF\u8FFD\u52A0">${quick.map((title, index) => button(`${icon("plus", 14)}${title}`, `record-quick-${index}`, "", `data-quick="${index}"`)).join("")}</div>
    ${list.length ? `<ol class="timeline">${list.map((entry) => `<li class="timeline-entry" data-testid="record-item" data-item="${esc(entry.id)}">
      <span class="timeline-dot"></span><div class="timeline-time">${timeRange(entry)}</div><div class="card timeline-card"><h3>${esc(entry.title)}</h3>${iconButton("trash", "\u8A18\u9332\u3092\u524A\u9664", "record-delete")}</div>
    </li>`).join("")}</ol>` : emptyState("\u671D\u306E\u3067\u304D\u3054\u3068\u304B\u3089\u8A18\u9332\u3057\u3066\u307F\u3088\u3046\u3002", "clock")}`;
    on('[data-testid="record-add"]', "click", () => timedDialog(ctx, data2, "record"), root);
    all("[data-quick]", root).forEach((item) => item.addEventListener("click", () => {
      const start = date === iso() ? now().toTimeString().slice(0, 5) : "";
      data2.records.push({ id: uid(), title: quick[item.dataset.quick], date, start, end: "" });
      ctx.save("\u8A18\u9332\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F");
    }));
    all(".timeline-entry", root).forEach((item) => on('[data-testid="record-delete"]', "click", () => {
      if (!confirmDelete("\u3053\u306E\u8A18\u9332")) return;
      data2.records = data2.records.filter((entry) => entry.id !== item.dataset.item);
      ctx.save("\u8A18\u9332\u3092\u524A\u9664\u3057\u307E\u3057\u305F");
    }, item));
  }
  function diary(root, ctx, data2) {
    const date = ctx.view.day;
    const entry = data2.diaries.find((item) => item.date === date);
    const list = [...data2.diaries].sort((a, b) => byDay(b, a));
    root.innerHTML = `${sectionTitle(date === iso() ? "\u4ECA\u65E5\u306E\u6C17\u5206\u3068\u65E5\u8A18" : "\u3053\u306E\u65E5\u306E\u6C17\u5206\u3068\u65E5\u8A18", "pencil")}
    <form class="card diary-form">
      <fieldset><legend>\u6C17\u5206</legend><div class="mood-options">${moods.map(([emoji, label], index) => `<label><input type="radio" name="mood" value="${label}" data-testid="diary-mood-${index}" ${(entry?.mood || "\u3075\u3064\u3046") === label ? "checked" : ""}><span><b aria-hidden="true">${emoji}</b>${label}</span></label>`).join("")}</div></fieldset>
      <label>\u672C\u6587<textarea name="text" data-testid="diary-text" required maxlength="5000" rows="5" placeholder="\u4ECA\u65E5\u306F\u3069\u3093\u306A\u4E00\u65E5\u3060\u3063\u305F\uFF1F">${esc(entry?.text)}</textarea></label>
      <p class="form-error" role="alert"></p>${submit("\u65E5\u8A18\u3092\u4FDD\u5B58", "diary-save")}
    </form>
    ${sectionTitle("\u65E5\u8A18\u4E00\u89A7", "diary")}
    <div class="stack">${list.length ? list.map((item) => `<article class="card diary-item" data-testid="diary-item" data-item="${item.date}"><header><span>${dayLabel(item.date)}</span><span class="pill mint">${moods.find(([, label]) => label === item.mood)[0]} ${item.mood}</span>${iconButton("trash", "\u65E5\u8A18\u3092\u524A\u9664", "diary-delete")}</header>
      <p>${esc(item.text)}</p>${item.date === date ? "" : button("\u3053\u306E\u65E5\u3092\u958B\u304F", "diary-open", "text-button")}</article>`).join("") : emptyState("\u65E5\u8A18\u3092\u66F8\u304F\u3068\u3001\u3053\u3053\u3067\u8AAD\u307F\u8FD4\u305B\u308B\u3088\u3002", "diary")}</div>`;
    on("form", "submit", (event) => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const text = fields.get("text").trim();
      if (!text) {
        error("\u65E5\u8A18\u306E\u672C\u6587\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", event.currentTarget);
        return;
      }
      const saved = { date, mood: fields.get("mood"), text };
      data2.diaries = data2.diaries.filter((item) => item.date !== date).concat(saved);
      ctx.save("\u65E5\u8A18\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F");
    }, root);
    all(".diary-item", root).forEach((item) => {
      on('[data-testid="diary-open"]', "click", () => {
        ctx.view.day = item.dataset.item;
        ctx.render();
      }, item);
      on('[data-testid="diary-delete"]', "click", () => {
        if (!confirmDelete("\u3053\u306E\u65E5\u8A18")) return;
        data2.diaries = data2.diaries.filter((row) => row.date !== item.dataset.item);
        ctx.save("\u65E5\u8A18\u3092\u524A\u9664\u3057\u307E\u3057\u305F");
      }, item);
    });
  }
  function weightChart(entries) {
    const points = entries.slice(-14);
    if (!points.length) return emptyState("\u4F53\u91CD\u3092\u8A18\u9332\u3059\u308B\u3068\u30B0\u30E9\u30D5\u304C\u80B2\u3064\u3088\u3002", "chart");
    const w = 328;
    const h = 166;
    const left = 51;
    const right = 312;
    const top = 12;
    const bottom = 135;
    const min = Math.min(...points.map(({ kg }) => kg));
    const max = Math.max(...points.map(({ kg }) => kg));
    const step = Math.max(0.1, Math.ceil((max - min + 0.2) / 4 * 10) / 10);
    const low = (Math.round(min * 10) - 1) / 10;
    const ticks = [0, 1, 2, 3, 4].map((index) => ({ value: low + step * index, y: bottom - (bottom - top) * index / 4 }));
    const positions = points.map((entry, index) => ({
      ...entry,
      x: points.length === 1 ? (left + right) / 2 : left + index / (points.length - 1) * (right - left),
      y: bottom - (entry.kg - low) / (step * 4) * (bottom - top)
    }));
    const line = positions.map(({ x, y }) => `${x},${y}`).join(" ");
    const labelPositions = positions.filter((_, index) => index === positions.length - 1 || index + 2 < positions.length && index % Math.max(1, Math.ceil(positions.length / 4)) === 0);
    return `<div class="weight-chart" data-testid="weight-chart">
    <svg viewBox="0 0 ${w} ${h}" aria-label="\u76F4\u8FD1${points.length}\u4EF6\u306E\u4F53\u91CD\u63A8\u79FB">
      <defs><linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d8eddf"/><stop offset="1" stop-color="#f8faf2"/></linearGradient></defs>
      ${ticks.map(({ value, y }) => `<path d="M${left} ${y}H${right}" class="chart-gridline"/><text x="${left - 7}" y="${y + 4}" text-anchor="end">${value.toFixed(1)} kg</text>`).join("")}
      ${positions.length > 1 ? `<polygon points="${positions[0].x},${bottom} ${line} ${positions.at(-1).x},${bottom}" fill="url(#weight-fill)"/><polyline points="${line}" class="weight-line"/>` : ""}
      ${labelPositions.map(({ date, x }) => `<text x="${x}" y="157" text-anchor="middle">${dayLabel(date).split("\uFF08")[0]}</text>`).join("")}
      ${positions.map(({ x, y, date, kg }, index) => `<g class="weight-point" tabindex="0" role="button" aria-label="${dayLabel(date)} ${kg.toFixed(1)} kg" data-testid="weight-point" data-index="${index}" data-x="${x}" data-y="${y}" data-label="${dayLabel(date)} ${kg.toFixed(1)} kg"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/><circle cx="${x}" cy="${y}" r="4.1" class="point-dot"/></g>`).join("")}
    </svg><output role="status" class="weight-tooltip" hidden></output>
  </div>`;
  }
  function health(root, ctx, data2) {
    const list = [...data2.weights].sort(byDay);
    const latest = list.at(-1);
    const previous = list.at(-2);
    const delta = latest && previous ? Math.round((latest.kg - previous.kg) * 10) / 10 : null;
    const value = data2.weights.find((item) => item.date === ctx.view.day)?.kg;
    root.innerHTML = `${sectionTitle("\u4F53\u91CD", "chart")}
    <section class="card health-card"><div class="health-top"><div><span class="muted">\u6700\u65B0\u306E\u4F53\u91CD</span><div class="weight-value">${latest ? latest.kg.toFixed(1) : "\u2013"} <small>kg</small></div></div>
      ${delta === null ? "" : `<div class="delta pill mint">\u524D\u56DE\u3088\u308A ${delta < 0 ? "\u2212" : "+"}${Math.abs(delta).toFixed(1)} kg</div>`}</div>
      ${weightChart(list)}</section>
    <form class="card weight-form"><label>\u3053\u306E\u65E5\u306E\u4F53\u91CD\uFF08kg\uFF09<input type="number" inputmode="decimal" min="1" max="500" step="0.1" required name="kg" value="${value?.toFixed(1) ?? ""}" placeholder="54.0" data-testid="weight-input"></label>${submit("\u4F53\u91CD\u3092\u8A18\u9332", "weight-save")}</form>
    ${sectionTitle("\u4F53\u91CD\u306E\u8A18\u9332", "diary")}<div class="card weight-list">${list.length ? [...list].reverse().map((item) => `<div data-testid="weight-item" data-item="${item.date}">
      <time>${dayLabel(item.date)}</time><strong>${item.kg.toFixed(1)} kg</strong>${iconButton("trash", "\u4F53\u91CD\u8A18\u9332\u3092\u524A\u9664", "weight-delete")}</div>`).join("") : '<p class="muted">\u307E\u3060\u8A18\u9332\u306F\u306A\u3044\u3088\u3002</p>'}</div>`;
    on("form", "submit", (event) => {
      event.preventDefault();
      const kg = Number(new FormData(event.currentTarget).get("kg"));
      const date = ctx.view.day;
      if (!Number.isFinite(kg) || kg < 1 || kg > 500) return;
      data2.weights = data2.weights.filter((item) => item.date !== date).concat({ date, kg });
      ctx.save("\u4F53\u91CD\u3092\u8A18\u9332\u3057\u307E\u3057\u305F");
    }, root);
    all('[data-testid="weight-item"]', root).forEach((item) => on('[data-testid="weight-delete"]', "click", () => {
      if (!confirmDelete("\u3053\u306E\u4F53\u91CD\u8A18\u9332")) return;
      data2.weights = data2.weights.filter((row) => row.date !== item.dataset.item);
      ctx.save("\u4F53\u91CD\u8A18\u9332\u3092\u524A\u9664\u3057\u307E\u3057\u305F");
    }, item));
    const chart = $(".weight-chart", root);
    if (!chart) return;
    const tooltip = $(".weight-tooltip", chart);
    const points = all(".weight-point", chart);
    const show = (point) => {
      tooltip.textContent = point.dataset.label;
      tooltip.style.left = `${Math.min(78, Math.max(24, Number(point.dataset.x) / 328 * 100))}%`;
      tooltip.style.top = `${Math.max(23, Number(point.dataset.y) / 166 * 100)}%`;
      tooltip.hidden = false;
    };
    for (const point of points) {
      point.addEventListener("focus", () => show(point));
      point.addEventListener("blur", () => {
        tooltip.hidden = true;
      });
      point.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          show(point);
        }
      });
    }
    const svg = $("svg", chart);
    function nearest(event) {
      const bounds = svg.getBoundingClientRect();
      const x = (event.clientX - bounds.left) * 328 / bounds.width;
      show(points.reduce((closest, point) => Math.abs(point.dataset.x - x) < Math.abs(closest.dataset.x - x) ? point : closest));
    }
    svg.addEventListener("pointermove", nearest);
    svg.addEventListener("click", nearest);
    svg.addEventListener("pointerleave", () => {
      if (!chart.contains(document.activeElement)) tooltip.hidden = true;
    });
  }

  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/csv.js
  function decodeCsv(bytes) {
    const text = new TextDecoder("utf-8").decode(bytes);
    return text.includes("\uFFFD") ? new TextDecoder("shift_jis").decode(bytes) : text;
  }
  function parseCsv(text) {
    const rows = [];
    let fields = [];
    let field = "";
    let quoted = false;
    let closed = false;
    let bad = false;
    let line = 1;
    let start = 1;
    const finishField = () => {
      fields.push(field);
      field = "";
      closed = false;
    };
    const finishRow = () => {
      finishField();
      if (bad || fields.some((value) => value.trim())) rows.push({ fields, line: start, bad });
      fields = [];
      bad = false;
    };
    for (let index = text.charCodeAt(0) === 65279 ? 1 : 0; index < text.length; index += 1) {
      const char = text[index];
      if (quoted) {
        if (char === '"' && text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else if (char === '"') {
          quoted = false;
          closed = true;
        } else {
          field += char;
          if (char === "\n" || char === "\r" && text[index + 1] !== "\n") line += 1;
        }
      } else if (char === ",") finishField();
      else if (char === "\r" || char === "\n") {
        if (char === "\r" && text[index + 1] === "\n") index += 1;
        finishRow();
        line += 1;
        start = line;
      } else if (closed) {
        if (!/\s/.test(char)) bad = true;
      } else if (char === '"' && !field.length) quoted = true;
      else {
        if (char === '"') bad = true;
        field += char;
      }
    }
    if (quoted) bad = true;
    finishRow();
    return rows;
  }
  var names = [
    /利用日|取引日|日付|年月日|date/i,
    /利用店|内容|摘要|明細|店名|description|memo/i,
    /利用金額|金額|支払額|支払金額|amount/i
  ];
  function mapping(rows, header) {
    const width = Math.max(0, ...rows.slice(0, 100).map(({ fields }) => fields.length));
    const used = /* @__PURE__ */ new Set();
    return names.map((matcher, index) => {
      let column = header ? rows[0]?.fields.findIndex((field, position) => matcher.test(field) && !used.has(position)) ?? -1 : -1;
      if (column < 0) column = Array.from({ length: width }, (_, position) => position).find((position) => !used.has(position) && position >= index) ?? Array.from({ length: width }, (_, position) => position).find((position) => !used.has(position)) ?? -1;
      used.add(column);
      return column;
    });
  }
  function parseDate(text, year) {
    const normalized = text.normalize("NFKC").trim();
    const full = normalized.match(/^(\d{4})([/-])(\d{1,2})\2(\d{1,2})$/);
    const short = normalized.match(/^(\d{1,2})\/(\d{1,2})$/);
    if (!full && !short) return "";
    const [y, m, d] = full ? [full[1], full[3], full[4]] : [year, short[1], short[2]];
    const result = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    return validDate(result) ? result : "";
  }
  function parseAmount(text) {
    let value = text.normalize("NFKC").replace(/[¥円\s]/g, "").replace(/[−－]/g, "-");
    if (/^\(.+\)$/.test(value)) value = `-${value.slice(1, -1)}`;
    if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.0+)?$/.test(value)) return NaN;
    return Number(value.replace(/,/g, ""));
  }
  function expenseCategory(memo) {
    if (/コンビニ|スーパー|セブン|ローソン|ファミマ/i.test(memo)) return "\u98DF\u8CBB";
    if (/\bJR|電車|バス|Suica|PASMO/i.test(memo)) return "\u4EA4\u901A";
    if (/Netflix|Spotify|月額/i.test(memo)) return "\u30B5\u30D6\u30B9\u30AF";
    if (/docomo|\bau\b|softbank|ドコモ|ソフトバンク/i.test(memo)) return "\u901A\u4FE1\u8CBB";
    return "\u305D\u306E\u4ED6";
  }
  var fingerprint = ({ date, memo, type, amount }) => JSON.stringify([date, memo, type === "income" ? -amount : amount]);
  function prepare(rows, header, columns, invert, year, existing) {
    const seen = new Set(existing.map(fingerprint));
    const validMapping = !columns.includes(-1) && new Set(columns).size === 3;
    return rows.slice(header ? 1 : 0).map(({ fields, line, bad }) => {
      const [dateText = "", memoText = "", amountText = ""] = columns.map((index) => fields[index]);
      const date = parseDate(dateText, year);
      const memo = memoText.trim();
      const raw = parseAmount(amountText);
      const amount = Math.abs(raw);
      const type = (invert ? -raw : raw) < 0 ? "income" : "expense";
      const parsed = { date, memo, type, amount, category: type === "income" ? "\u305D\u306E\u4ED6" : expenseCategory(memo) };
      let status = "";
      if (!validMapping) status = "\u5217\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044";
      else if (bad) status = "\u5F15\u7528\u7B26\u306E\u5F62\u5F0F\u30A8\u30E9\u30FC";
      else if (columns.some((column) => column >= fields.length)) status = "\u5217\u304C\u8DB3\u308A\u307E\u305B\u3093";
      else if (!date) status = "\u65E5\u4ED8\u306E\u5F62\u5F0F\u30A8\u30E9\u30FC";
      else if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 999999999) status = "\u91D1\u984D\u306E\u5F62\u5F0F\u30A8\u30E9\u30FC";
      else if (memo.length > 1e3) status = "\u5185\u5BB9\u304C\u9577\u3059\u304E\u307E\u3059";
      else if (seen.has(fingerprint(parsed))) status = "\u91CD\u8907";
      else seen.add(fingerprint(parsed));
      return { line, parsed, dateText, amountText, status };
    });
  }
  var sample = '\uFEFF\u5229\u7528\u65E5,\u5229\u7528\u5E97\u540D,\u5229\u7528\u91D1\u984D\r\n12/03,\u3072\u3060\u307E\u308A\u30B9\u30FC\u30D1\u30FC,"\xA52,450"\r\n12/04,"JR, \u96FB\u8ECA",680\r\n12/05,Spotify \u6708\u984D,980\r\n12/06,\u30AD\u30E3\u30C3\u30B7\u30E5\u30D0\u30C3\u30AF,-500\r\n12/03,\u3072\u3060\u307E\u308A\u30B9\u30FC\u30D1\u30FC,"\xA52,450"\r\n';
  var sampleUrl;
  function openCsv(ctx) {
    sampleUrl ?? (sampleUrl = URL.createObjectURL(new Blob([sample], { type: "text/csv;charset=utf-8" })));
    const year = ctx.view.month.slice(0, 4);
    const panel = ctx.sheet("\u30AB\u30FC\u30C9\u660E\u7D30\u3092\u53D6\u308A\u8FBC\u3080", `<form class="csv-form">
    <label>CSV\u30D5\u30A1\u30A4\u30EB\uFF08UTF-8 / Shift_JIS\uFF09<input type="file" accept=".csv,text/csv" data-testid="csv-input"></label>
    <a class="sample-download" data-testid="csv-sample" href="${esc(sampleUrl)}" download="kotori-note-sample.csv">${icon("download", 16)}\u30B5\u30F3\u30D7\u30EBCSV\u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9</a>
    <p class="muted">\u65E5\u4ED8\u306F YYYY/MM/DD\u3001YYYY-MM-DD\u3001M/D \u306B\u5BFE\u5FDC\u3002\u5E74\u304C\u306A\u3044\u5834\u5408\u306F ${year}\u5E74\u3067\u8AAD\u307F\u8FBC\u307F\u307E\u3059\u3002</p>
    <div data-testid="csv-mapping" hidden>
      <label class="check-field"><input type="checkbox" data-testid="csv-header" checked>\u5148\u982D\u884C\u3092\u898B\u51FA\u3057\u306B\u3059\u308B</label>
      <div class="csv-columns">${["\u65E5\u4ED8", "\u5185\u5BB9", "\u91D1\u984D"].map((label, index) => `<label>${label}<select data-testid="csv-column-${index}"></select></label>`).join("")}</div>
      <label class="check-field"><input type="checkbox" data-testid="csv-invert">\u91D1\u984D\u306E\u7B26\u53F7\u3092\u53CD\u8EE2\uFF08\u6B63\u306E\u91D1\u984D\u3092\u53CE\u5165\u306B\u3059\u308B\uFF09</label>
      <div class="csv-preview" data-testid="csv-preview"></div><p class="muted" data-testid="csv-status" role="status"></p>
      ${submit("0\u4EF6\u3092\u53D6\u308A\u8FBC\u3080", "csv-import")}
    </div><p class="form-error" role="alert"></p></form>`);
    const form = $("form", panel);
    const mappingBox = $('[data-testid="csv-mapping"]', form);
    const header = $('[data-testid="csv-header"]', form);
    const invert = $('[data-testid="csv-invert"]', form);
    const columns = all("select", form);
    const save2 = $('[data-testid="csv-import"]', form);
    const preview = $('[data-testid="csv-preview"]', form);
    let rows = [];
    let prepared = [];
    let readNumber = 0;
    function updatePreview() {
      const data2 = getData();
      prepared = prepare(rows, header.checked, columns.map((column) => Number(column.value)), invert.checked, year, data2.money);
      const duplicates = prepared.filter(({ status }) => status === "\u91CD\u8907").length;
      const failures = prepared.filter(({ status }) => status && status !== "\u91CD\u8907").length;
      const ready = prepared.length - duplicates - failures;
      preview.innerHTML = prepared.length ? `<table><caption>\u30D7\u30EC\u30D3\u30E5\u30FC\uFF08\u5148\u982D ${Math.min(10, prepared.length)}\u4EF6\uFF09</caption><thead><tr><th scope="col">\u884C</th><th scope="col">\u65E5\u4ED8\u30FB\u5185\u5BB9</th><th scope="col">\u91D1\u984D\u30FB\u72B6\u614B</th></tr></thead>
      <tbody>${prepared.slice(0, 10).map(({ line, parsed, dateText, amountText, status }) => `<tr class="${status ? "csv-flagged" : ""}"><td>${line}</td>
        <td><strong>${esc(parsed.date || dateText || "\u2013")}</strong><br>${esc(parsed.memo || "\u2013")}</td>
        <td>${Number.isSafeInteger(parsed.amount) ? yen(parsed.type === "income" ? -parsed.amount : parsed.amount) : esc(amountText || "\u2013")}<br><small>${esc(status || `${parsed.type === "income" ? "\u53CE\u5165" : "\u652F\u51FA"}\u30FB${parsed.category}`)}</small></td></tr>`).join("")}</tbody></table>` : "\u53D6\u308A\u8FBC\u3081\u308B\u884C\u304C\u3042\u308A\u307E\u305B\u3093\u3002";
      $('[data-testid="csv-status"]', form).textContent = `\u53D6\u308A\u8FBC\u307F ${ready}\u4EF6 \u30FB \u91CD\u8907 ${duplicates}\u4EF6 \u30FB \u30A8\u30E9\u30FC ${failures}\u4EF6`;
      save2.textContent = `${ready}\u4EF6\u3092\u53D6\u308A\u8FBC\u3080`;
      save2.disabled = ready === 0;
    }
    function updateMapping() {
      const width = Math.max(0, ...rows.slice(0, 100).map(({ fields }) => fields.length));
      const guessed = mapping(rows, header.checked);
      columns.forEach((column, index) => {
        column.innerHTML = '<option value="-1">\u5217\u3092\u9078\u629E</option>' + Array.from({ length: width }, (_, position) => {
          const label = header.checked && rows[0]?.fields[position] ? ` ${rows[0].fields[position].slice(0, 60)}` : "";
          return `<option value="${position}">${position + 1}\u5217\u76EE${esc(label)}</option>`;
        }).join("");
        column.value = guessed[index];
      });
      updatePreview();
    }
    on('[data-testid="csv-input"]', "change", async (event) => {
      const file = event.target.files[0];
      if (!file) return;
      const request = ++readNumber;
      mappingBox.hidden = true;
      error("", form);
      try {
        const contents = decodeCsv(await file.arrayBuffer());
        if (request !== readNumber) return;
        rows = parseCsv(contents);
        if (!rows.length) throw new Error("CSV\u306B\u660E\u7D30\u304C\u3042\u308A\u307E\u305B\u3093\u3002");
        mappingBox.hidden = false;
        updateMapping();
      } catch (failure) {
        if (request === readNumber) error(failure.message, form);
      }
    }, form);
    header.addEventListener("change", updateMapping);
    invert.addEventListener("change", updatePreview);
    columns.forEach((column) => column.addEventListener("change", updatePreview));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (mappingBox.hidden) return;
      updatePreview();
      const imported = prepared.filter((row) => !row.status).map(({ parsed }) => ({ id: uid(), ...parsed }));
      if (!imported.length) return;
      const duplicates = prepared.filter(({ status }) => status === "\u91CD\u8907").length;
      getData().money.push(...imported);
      ctx.view.month = imported[0].date.slice(0, 7);
      ctx.closeSheet();
      ctx.save(`${imported.length}\u4EF6\u3092\u53D6\u308A\u8FBC\u307F\u307E\u3057\u305F\uFF08\u91CD\u8907 ${duplicates}\u4EF6\u3092\u30B9\u30AD\u30C3\u30D7\uFF09`);
    });
  }

  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/money.js
  var palette = ["#6d9f8a", "#df9d9f", "#e4b583", "#8194b3", "#ad94ba", "#8cb8bd", "#cc8f7e", "#a5ab7c", "#b29071", "#a5aabd"];
  var tabLabels = [["summary", "\u53CE\u652F\u8868"], ["details", "\u660E\u7D30"], ["history", "\u5408\u8A08"]];
  var typeLabel = { expense: "\u652F\u51FA", income: "\u53CE\u5165" };
  var classFor = (value) => value < 0 ? "negative" : "positive";
  var signedYen = (entry) => entry.type === "income" ? `+${yen(entry.amount)}` : `\u2212${yen(entry.amount)}`;
  var byDate = (a, b) => b.date.localeCompare(a.date);
  function renderMoney(root, ctx) {
    const data2 = getData();
    const month = ctx.view.month;
    const entries = data2.money.filter((entry) => entry.date.startsWith(month)).sort(byDate);
    const totals = moneyTotals(entries);
    root.innerHTML = `<div class="page-title"><h1>\u5BB6\u8A08\u7C3F</h1></div>
    <div class="card date-switch month-switch">${iconButton("left", "\u524D\u6708", "money-month-prev")}
      <h2 data-testid="money-month">${icon("calendar", 17)}${monthTitle(month)}</h2>${iconButton("right", "\u7FCC\u6708", "money-month-next")}</div>
    ${choices("\u5BB6\u8A08\u7C3F\u306E\u8868\u793A", "money-tab-", tabLabels, ctx.view.moneyTab)}
    <div class="money-body"></div>${button(`${icon("plus", 21)}<span>\u8A18\u9332\u3059\u308B</span>`, "money-add", "fab", 'aria-label="\u5BB6\u8A08\u7C3F\u306B\u8A18\u9332\u3059\u308B"')}`;
    on('[data-testid="money-month-prev"]', "click", () => {
      ctx.view.month = shiftMonth(month, -1);
      ctx.render();
    }, root);
    on('[data-testid="money-month-next"]', "click", () => {
      ctx.view.month = shiftMonth(month, 1);
      ctx.render();
    }, root);
    all("[data-value]", root).forEach((item) => item.addEventListener("click", () => {
      ctx.view.moneyTab = item.dataset.value;
      ctx.render();
    }));
    on('[data-testid="money-add"]', "click", () => moneyDialog(ctx, data2), root);
    ({ summary, details, history })[ctx.view.moneyTab]($(".money-body", root), ctx, { month, entries, totals, data: data2 });
  }
  function moneyDialog(ctx, data2, date = iso()) {
    const panel = ctx.sheet("\u5BB6\u8A08\u7C3F\u306B\u8A18\u9332\u3059\u308B", `<form>
    <fieldset><legend>\u7A2E\u985E</legend><div class="segmented radio-chips">${Object.entries(typeLabel).map(([key, label]) => `<label><input type="radio" name="type" value="${key}" data-testid="money-type-${key}" ${key === "expense" ? "checked" : ""}><span>${label}</span></label>`).join("")}</div></fieldset>
    <label>\u91D1\u984D\uFF08\u5186\uFF09<input type="number" inputmode="numeric" required min="1" max="999999999" step="1" placeholder="0" name="amount" data-testid="money-amount"></label>
    <div class="field-pair"><label>\u65E5\u4ED8<input type="date" required name="date" value="${date}" data-testid="money-date"></label><label>\u9805\u76EE<select name="category" data-testid="money-category">${opt(categories.expense)}</select></label></div>
    <label>\u30E1\u30E2<textarea rows="3" name="memo" maxlength="1000" data-testid="money-memo"></textarea></label>
    <p class="form-error" role="alert"></p>${submit("\u4FDD\u5B58\u3059\u308B", "money-save")}</form>`);
    all('[name="type"]', panel).forEach((radio) => radio.addEventListener("change", () => {
      $("select", panel).innerHTML = opt(categories[radio.value]);
    }));
    on("form", "submit", (event) => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const type = fields.get("type");
      const amount = Number(fields.get("amount"));
      const date2 = fields.get("date");
      const category = fields.get("category");
      if (!validDate(date2) || !Number.isSafeInteger(amount) || amount <= 0 || amount > 999999999 || !categories[type].includes(category)) {
        error("\u65E5\u4ED8\u3001\u91D1\u984D\u3001\u9805\u76EE\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", panel);
        return;
      }
      data2.money.push({ id: uid(), amount, date: date2, type, category, memo: fields.get("memo").trim() });
      ctx.view.month = date2.slice(0, 7);
      ctx.closeSheet();
      ctx.save("\u5BB6\u8A08\u7C3F\u306B\u4FDD\u5B58\u3057\u307E\u3057\u305F");
    }, panel);
  }
  function breakdown(entries, total) {
    const result = categories.expense.map((label, index) => ({ label, color: palette[index], amount: 0, count: 0 }));
    entries.filter((entry) => entry.type === "expense").forEach(({ category, amount }) => {
      const row = result.find(({ label }) => label === category);
      row.amount += amount;
      row.count += 1;
    });
    return result.filter(({ count }) => count).sort((a, b) => b.amount - a.amount).map((row) => ({ ...row, percent: row.amount / total * 100 }));
  }
  function summary(root, ctx, { month, entries, totals, data: data2 }) {
    const breakdownRows = breakdown(entries, totals.expense);
    root.innerHTML = `<section class="summary-card card" data-testid="money-summary"><div class="balance"><span>${icon("money", 18)}${month === iso().slice(0, 7) ? "\u4ECA\u6708\u306E\u53CE\u652F" : "\u3053\u306E\u6708\u306E\u53CE\u652F"}</span><strong class="${classFor(totals.balance)}">${yen(totals.balance)}</strong></div>
    <div class="summary-columns"><div><span><i class="income-dot"></i>\u53CE\u5165\u5408\u8A08</span><strong class="positive">${yen(totals.income)}</strong></div><div><span><i class="expense-dot"></i>\u652F\u51FA\u5408\u8A08</span><strong class="negative">${yen(totals.expense)}</strong></div></div></section>
    <section class="money-calendar-section">${sectionTitle("\u652F\u51FA\u30AB\u30EC\u30F3\u30C0\u30FC", "calendar")}${heatCalendar(month, entries, totals.expense)}</section>
    <section>${sectionTitle("\u9805\u76EE\u5225\u306E\u652F\u51FA", "chart")}
    ${breakdownRows.length ? `<div class="card bars">${breakdownRows.map(({ label, color, amount, count, percent }) => `<div class="category-bar"><div><span class="legend-dot" style="--tone:${color}"></span><strong>${label}</strong><small>${count}\u4EF6</small><strong>${yen(amount)}</strong><small>${Math.round(percent)}%</small></div>
      <div class="bar-track"><span style="--tone:${color};width:${percent}%"></span></div></div>`).join("")}</div>` : emptyState("\u652F\u51FA\u3092\u8A18\u9332\u3059\u308B\u3068\u9805\u76EE\u5225\u306B\u307E\u3068\u307E\u308B\u3088\u3002", "chart")}</section>`;
    all("[data-calendar-day]", root).forEach((day) => day.addEventListener("click", () => {
      daySheet(ctx, data2, day.dataset.calendarDay);
    }));
  }
  function heatCalendar(month, entries, total) {
    const byDay2 = /* @__PURE__ */ new Map();
    for (const entry of entries) {
      const items = byDay2.get(entry.date) || [];
      items.push(entry);
      byDay2.set(entry.date, items);
    }
    const totalFor = (items) => moneyTotals(items).expense;
    const dailyAmounts = [...byDay2.values()].map(totalFor);
    const high = Math.max(1, ...dailyAmounts);
    const spentDays = dailyAmounts.filter(Boolean).length;
    const first = dateOf(`${month}-01`);
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const cells = Array.from({ length: days }, (_, index) => {
      const number = index + 1;
      const day = `${month}-${String(number).padStart(2, "0")}`;
      const items = byDay2.get(day) || [];
      const { expense, income } = moneyTotals(items);
      const today = day === iso();
      const level = expense ? Math.min(4, Math.max(1, Math.ceil(expense / high * 4))) : 0;
      return button(
        `<span>${number}${income ? '<i class="income-dot"></i>' : ""}</span><small title="${yen(expense)}">${yen(expense)}</small>`,
        "money-day",
        `heat-day heat-${level}${today ? " is-today" : ""}`,
        `data-calendar-day="${day}" aria-label="${dayLabel(day)} \u652F\u51FA ${yen(expense)}${income ? ` \u53CE\u5165 ${yen(income)}` : ""}"${today ? ' aria-current="date"' : ""}`
      );
    });
    return `<div class="card calendar-card"><p class="calendar-stats">\u652F\u51FA\u304C\u3042\u3063\u305F\u65E5 <strong>${spentDays}\u65E5</strong> <span>\u30FB</span> 1\u65E5\u5E73\u5747 <strong>${yen(spentDays ? Math.round(total / spentDays) : 0)}</strong></p>
    <div class="calendar-grid" data-testid="money-calendar">
      ${[..."\u65E5\u6708\u706B\u6C34\u6728\u91D1\u571F"].map((day, index) => `<span class="weekday week-${index}">${day}</span>`).join("")}
      ${'<span aria-hidden="true"></span>'.repeat(first.getDay())}${cells.join("")}
    </div><div class="calendar-legend"><span><i class="income-dot"></i>\u53CE\u5165\u3042\u308A</span><span>\u5C11 <i class="heat-1"></i><i class="heat-2"></i><i class="heat-3"></i><i class="heat-4"></i> \u591A</span></div></div>`;
  }
  function daySheet(ctx, data2, date) {
    const entries = data2.money.filter((entry) => entry.date === date).sort(byDate);
    const panel = ctx.sheet(`${dayLabel(date)}\u306E\u660E\u7D30`, `${entries.length ? `<div class="stack">${entries.map((entry) => `<div class="card day-money-item"><div><strong>${esc(entry.memo || entry.category)}</strong><small>${entry.category}</small></div><strong class="${entry.type === "income" ? "positive" : "negative"}">${signedYen(entry)}</strong></div>`).join("")}</div>` : emptyState("\u3053\u306E\u65E5\u306E\u660E\u7D30\u306F\u307E\u3060\u306A\u3044\u3088\u3002", "money")}
    ${button(`${icon("plus", 18)}\u3053\u306E\u65E5\u306B\u8A18\u9332\u3059\u308B`, "money-day-add", "button primary")}`);
    on('[data-testid="money-day-add"]', "click", () => moneyDialog(ctx, data2, date), panel);
  }
  function donut(rows, total) {
    if (!total) return emptyState("\u4ECA\u6708\u306E\u652F\u51FA\u306F\u307E\u3060\u306A\u3044\u3088\u3002", "chart");
    let offset = 0;
    const arcs = rows.map(({ percent, color }) => {
      const piece = `<circle cx="62" cy="62" r="47" fill="none" stroke="${color}" stroke-width="15" pathLength="100" stroke-dasharray="${percent} ${100 - percent}" stroke-dashoffset="${-offset}" transform="rotate(-90 62 62)"/>`;
      offset += percent;
      return piece;
    }).join("");
    return `<div class="card donut-card" data-testid="money-donut"><div class="donut-wrap"><svg viewBox="0 0 124 124" role="img" aria-label="\u9805\u76EE\u5225\u306E\u652F\u51FA\u5272\u5408">${arcs}</svg><div><small>\u652F\u51FA\u5408\u8A08</small><strong>${yen(total)}</strong></div></div>
    <ul>${rows.map(({ label, amount, percent, color }) => `<li><i class="legend-dot" style="--tone:${color}"></i><span>${label}</span><small>${Math.round(percent)}%</small><strong>${yen(amount)}</strong></li>`).join("")}</ul></div>`;
  }
  function details(root, ctx, { month, entries, totals, data: data2 }) {
    root.innerHTML = `${sectionTitle("\u652F\u51FA\u306E\u5185\u8A33", "chart")}${donut(breakdown(entries, totals.expense), totals.expense)}
    ${sectionTitle(month === iso().slice(0, 7) ? "\u4ECA\u6708\u306E\u660E\u7D30" : "\u3053\u306E\u6708\u306E\u660E\u7D30", "diary", button(`${icon("upload", 17)}\u53D6\u308A\u8FBC\u307F`, "csv-open", "button compact"))}
    <div class="stack">${entries.length ? entries.map((item) => `<article class="card money-item" data-testid="money-item" data-item="${esc(item.id)}">
      <div><time datetime="${item.date}">${dayLabel(item.date)}</time><h3>${esc(item.memo || item.category)}</h3>
        <select aria-label="\u660E\u7D30\u306E\u9805\u76EE\u3092\u5909\u66F4" class="category-select" data-testid="money-item-category">${opt(categories[item.type], item.category)}</select>
      </div><div class="money-item-end"><strong class="${item.type === "income" ? "positive" : "negative"}">${signedYen(item)}</strong>${iconButton("trash", "\u660E\u7D30\u3092\u524A\u9664", "money-delete")}</div>
    </article>`).join("") : emptyState("\u3053\u306E\u6708\u306E\u660E\u7D30\u306F\u307E\u3060\u306A\u3044\u3088\u3002", "money")}</div>`;
    on('[data-testid="csv-open"]', "click", () => openCsv(ctx), root);
    all(".money-item", root).forEach((item) => {
      const entry = entries.find((row) => row.id === item.dataset.item);
      on("select", "change", (event) => {
        entry.category = event.target.value;
        ctx.save("\u9805\u76EE\u3092\u66F4\u65B0\u3057\u307E\u3057\u305F");
      }, item);
      on('[data-testid="money-delete"]', "click", () => {
        if (!confirm("\u3053\u306E\u660E\u7D30\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F")) return;
        data2.money = data2.money.filter((row) => row.id !== entry.id);
        ctx.save("\u660E\u7D30\u3092\u524A\u9664\u3057\u307E\u3057\u305F");
      }, item);
    });
  }
  function history(root, ctx, { month, data: data2 }) {
    const months = Array.from({ length: 6 }, (_, index) => shiftMonth(month, index - 5));
    const rows = months.map((value) => ({ month: value, ...moneyTotals(data2.money.filter((entry) => entry.date.startsWith(value))) }));
    const max = Math.max(1, ...rows.flatMap(({ income, expense }) => [income, expense]));
    root.innerHTML = `${sectionTitle("6\u304B\u6708\u306E\u53CE\u652F", "chart")}<div class="card history-card">
    <div class="history-legend"><span><i class="income-dot"></i>\u53CE\u5165</span><span><i class="expense-dot"></i>\u652F\u51FA</span></div>
    <div class="history-chart" role="img" aria-label="6\u304B\u6708\u306E\u53CE\u5165\u3068\u652F\u51FA\u306E\u68D2\u30B0\u30E9\u30D5" data-testid="money-history-chart">${rows.map((row) => `<div>
      <div class="history-bars"><span class="income-bar" style="height:${row.income / max * 100}%"></span><span class="expense-bar" style="height:${row.expense / max * 100}%"></span></div><small>${Number(row.month.slice(5))}\u6708</small>
    </div>`).join("")}</div></div>
    <div class="card history-table"><table><caption>\u6708\u5225\u5408\u8A08</caption><thead><tr><th scope="col">\u6708</th><th scope="col">\u53CE\u5165</th><th scope="col">\u652F\u51FA</th><th scope="col">\u53CE\u652F</th></tr></thead>
    <tbody>${[...rows].reverse().map((row) => `<tr><th scope="row">${monthTitle(row.month)}</th><td>${yen(row.income)}</td><td>${yen(row.expense)}</td><td class="${classFor(row.balance)}">${yen(row.balance)}</td></tr>`).join("")}</tbody></table></div>`;
  }

  // local:file:///C:/Users/dxjui/codex-prototypes/20261214-my-hub/src/main.js
  var tabs = [
    ["home", "\u30DB\u30FC\u30E0"],
    ["sns", "SNS"],
    ["bookmarks", "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF"],
    ["diary", "\u65E5\u8A18"],
    ["money", "\u5BB6\u8A08\u7C3F"]
  ];
  var screen = $("#screen");
  var dialog = $("#sheet");
  var view = {
    page: "home",
    day: iso(),
    month: iso().slice(0, 7),
    diaryTab: "records",
    snsTab: "posts",
    moneyTab: "summary",
    bookmarkGenre: "all",
    bookmarkSearch: "",
    expression: 0,
    speech: ""
  };
  var renderers = {
    home: renderHome,
    sns: renderSNS,
    bookmarks: renderBookmarks,
    diary: renderDiary,
    money: renderMoney,
    settings
  };
  var noticeTimer;
  var sheetTrigger;
  function notify(message) {
    const notice = $("#notice");
    notice.textContent = message;
    notice.classList.add("show");
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.classList.remove("show"), 2400);
  }
  function sheet(title, content) {
    const open = dialog.open;
    if (!open) sheetTrigger = document.activeElement;
    dialog.innerHTML = `<div class="sheet-handle"></div><header class="sheet-header"><h2 id="sheet-title">${title}</h2>${iconButton("close", "\u9589\u3058\u308B", "sheet-close", "autofocus")}</header><div class="sheet-body">${content}</div>`;
    on('[data-testid="sheet-close"]', "click", closeSheet, dialog);
    dialog.scrollTop = 0;
    if (!open) dialog.showModal();
    else $('[data-testid="sheet-close"]', dialog).focus();
    return dialog;
  }
  function closeSheet() {
    dialog.close();
  }
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientY < rect.top || event.clientX < rect.left || event.clientX > rect.right)) closeSheet();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open && sheetTrigger?.isConnected) sheetTrigger.focus({ preventScroll: true });
  });
  function selectTab(page) {
    if (dialog.open) closeSheet();
    clearTimeout(noticeTimer);
    $("#notice").classList.remove("show");
    view.page = page;
    view.editPost = void 0;
    view.speech = "";
    render(true);
    screen.focus({ preventScroll: true });
  }
  function render(resetScroll = false) {
    const active = document.activeElement;
    const test = screen.contains(active) ? active.dataset.testid : "";
    const id2 = test && active.closest("[data-item]")?.dataset.item;
    const masthead = $("#masthead");
    masthead.innerHTML = `<div class="masthead-inner"><button class="brand" type="button" data-testid="brand-home" aria-label="\u3053\u3068\u308A\u30CE\u30FC\u30C8 \u30DB\u30FC\u30E0"><span class="brand-mark">${icon("logo", 23)}</span><span>\u3053\u3068\u308A\u30CE\u30FC\u30C8</span></button>${view.page === "home" ? iconButton("settings", "\u8A2D\u5B9A", "settings-open") : view.page === "settings" ? iconButton("home", "\u30DB\u30FC\u30E0\u306B\u623B\u308B", "settings-back") : ""}</div>`;
    on('[data-testid="brand-home"]', "click", () => selectTab("home"), masthead);
    on('[data-testid="settings-open"]', "click", () => selectTab("settings"), masthead);
    on('[data-testid="settings-back"]', "click", () => selectTab("home"), masthead);
    const navigation = $("#navigation");
    if (!navigation.childElementCount) {
      navigation.innerHTML = tabs.map(([key, label]) => button(`<span class="nav-glyph">${icon(key, 20)}</span><span>${label}</span>`, `nav-${key}`, "nav-button", `data-page="${key}"`)).join("");
      all("button", navigation).forEach((item) => item.addEventListener("click", () => selectTab(item.dataset.page)));
    }
    all("button", navigation).forEach((item) => {
      if (view.page === item.dataset.page) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    screen.innerHTML = `${canPersist() ? "" : '<div class="storage-warning" role="status">\u30D6\u30E9\u30A6\u30B6\u30FC\u306B\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3002\u5909\u66F4\u306F\u3053\u306E\u753B\u9762\u3092\u958B\u3044\u3066\u3044\u308B\u9593\u3060\u3051\u4FDD\u6301\u3057\u307E\u3059\u3002</div>'}<div class="screen-content${resetScroll ? " enter" : ""}" data-view="${view.page}"></div>`;
    renderers[view.page]($(".screen-content", screen), context);
    if (resetScroll) window.scrollTo({ top: 0, behavior: "instant" });
    else if (test && !dialog.open) {
      all("[data-testid]", screen).find((item) => item.dataset.testid === test && (!id2 || item.closest("[data-item]")?.dataset.item === id2))?.focus({ preventScroll: true });
    }
  }
  function save(message) {
    replace(getData());
    view.speech = "";
    render();
    if (message) notify(message);
  }
  function reset() {
    replace(seed());
    view.day = iso();
    view.month = iso().slice(0, 7);
    view.bookmarkGenre = "all";
    view.bookmarkSearch = "";
    view.editPost = void 0;
    view.speech = "";
    view.expression = 0;
    render();
  }
  function settings(root) {
    root.innerHTML = `<div class="page-title"><h1>\u8A2D\u5B9A</h1></div>
    <div class="stack">
    <section class="card settings-card"><h2>\u30C7\u30FC\u30BF\u7BA1\u7406</h2>
    <p class="muted">\u8A18\u9332\u306F\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u30FC\u306B\u4FDD\u5B58\u3055\u308C\u307E\u3059\u3002JSON\u3067\u66F8\u304D\u51FA\u3057\u3066\u3001\u3042\u3068\u304B\u3089\u8AAD\u307F\u8FBC\u3081\u307E\u3059\u3002</p>
    ${button(`${icon("download")}\u30C7\u30FC\u30BF\u3092\u66F8\u304D\u51FA\u3059`, "settings-export")}
    ${button(`${icon("upload")}\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3080`, "settings-import")}
    ${button(`${icon("refresh")}\u30B5\u30F3\u30D7\u30EB\u30C7\u30FC\u30BF\u306B\u623B\u3059`, "settings-reset")}
    ${button(`${icon("trash")}\u5168\u30C7\u30FC\u30BF\u524A\u9664`, "settings-clear", "button danger")}</section>
    <section class="card settings-card"><h2>\u30B9\u30DE\u30DB\u306E\u30DB\u30FC\u30E0\u753B\u9762\u306B\u8FFD\u52A0\u3059\u308B</h2>
    <p class="muted">iPhone\u306ESafari\u3067\u958B\u304F \u2192 \u5171\u6709\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7 \u2192 \u300C\u30DB\u30FC\u30E0\u753B\u9762\u306B\u8FFD\u52A0\u300D\u3092\u9078\u3076</p></section>
    </div>`;
    on('[data-testid="settings-export"]', "click", () => download(JSON.stringify(getData(), null, 2), "application/json", `kotori-note-${iso()}.json`), root);
    on('[data-testid="settings-import"]', "click", () => {
      const panel = sheet("\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3080", `<form><label>\u3053\u3068\u308A\u30CE\u30FC\u30C8\u306EJSON\u30D5\u30A1\u30A4\u30EB<input type="file" required accept=".json,application/json" data-testid="settings-file"></label><p class="muted">\u8AAD\u307F\u8FBC\u3080\u3068\u73FE\u5728\u306E\u30C7\u30FC\u30BF\u304C\u7F6E\u304D\u63DB\u308F\u308A\u307E\u3059\u3002</p><p class="form-error" role="alert"></p>${submit("\u7F6E\u304D\u63DB\u3048\u308B", "settings-import-submit")}</form>`);
      on("form", "submit", async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        try {
          const file = $("input", form).files[0];
          const value = JSON.parse(await file.text());
          if (!form.isConnected || !dialog.open) return;
          if (!validData(value)) throw new Error("\u5F62\u5F0F\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093");
          replace(value);
          view.speech = "";
          closeSheet();
          render();
          notify("\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3057\u305F");
        } catch {
          if (form.isConnected && dialog.open) error("\u66F8\u304D\u51FA\u3057\u305F\u5F62\u5F0F\u306EJSON\u30D5\u30A1\u30A4\u30EB\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002", form);
        }
      }, panel);
    }, root);
    on('[data-testid="settings-reset"]', "click", () => {
      if (!confirm("\u73FE\u5728\u306E\u8A18\u9332\u3092\u30B5\u30F3\u30D7\u30EB\u30C7\u30FC\u30BF\u306B\u7F6E\u304D\u63DB\u3048\u307E\u3059\u304B\uFF1F")) return;
      reset();
      notify("\u30B5\u30F3\u30D7\u30EB\u30C7\u30FC\u30BF\u306B\u623B\u3057\u307E\u3057\u305F");
    }, root);
    on('[data-testid="settings-clear"]', "click", () => {
      if (!confirm("\u4FDD\u5B58\u3057\u305F\u6295\u7A3F\u3084\u8A18\u9332\u3092\u3059\u3079\u3066\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F")) return;
      replace(empty());
      view.speech = "";
      render();
      notify("\u3059\u3079\u3066\u306E\u8A18\u9332\u3092\u524A\u9664\u3057\u307E\u3057\u305F");
    }, root);
  }
  var context = { view, render, save, sheet, closeSheet, notify, selectTab };
  window.__hub = {
    state: () => JSON.parse(JSON.stringify(getData())),
    reset,
    setToday(day) {
      setToday(day);
      view.day = iso();
      view.month = iso().slice(0, 7);
      view.speech = "";
      render();
    }
  };
  render();
  var lastDay = iso();
  setInterval(() => {
    if (lastDay !== iso()) {
      if (view.day === lastDay) view.day = iso();
      if (view.month === lastDay.slice(0, 7)) view.month = iso().slice(0, 7);
      lastDay = iso();
      view.speech = "";
      if (!dialog.open && view.page === "home") render();
    }
    if (view.page === "home") tickHome(screen);
  }, 1e3);
  if (location.protocol === "http:" || location.protocol === "https:") {
    document.head.append($("#pwa-manifest").content.cloneNode(true));
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {
        });
      }, { once: true });
    }
  }
})();
