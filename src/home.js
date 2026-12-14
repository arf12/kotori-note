import { dayLabel, getData, iso, moneyTotals, now, weatherTypes, weekday, yen } from './data.js';
import { character, expressions, room } from './art.js';
import { $, all, button, choices, error, esc, icon, iconButton, on, opt, sectionTitle, submit } from './ui.js';

const weatherIcons = ['sun', 'cloud', 'rain', 'snow'];
function period() {
  const hour = now().getHours();
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 16) return 'day';
  if (hour >= 16 && hour < 19) return 'evening';
  return 'night';
}
const greetings = {
  morning: ['おはよう。窓を開けて、朝の空気を吸おう。', 'おはよう！ 今日はどんな一日になるかな。'],
  day: ['こんにちは。ひと息ついて、お茶でもどう？', 'お昼の光が気持ちいいね。のんびりいこう。'],
  evening: ['おかえり。夕焼けがきれいだったよ。', 'そろそろ夕暮れ。今日も一日おつかれさま。'],
  night: ['こんばんは。温かい飲みものでもどう？', 'もう夜だね。今日はそろそろ休もうか。'],
};
const timeText = () => now().toLocaleTimeString('ja-JP', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
export const sortSchedule = (a, b) => a.date.localeCompare(b.date) || (a.start || '00:00').localeCompare(b.start || '00:00');
function speechLines(data, upcoming, balance) {
  const today = iso();
  const scheduled = upcoming.filter((entry) => entry.date === today && !entry.done);
  const next = scheduled.find((entry) => !entry.start || (entry.end || entry.start) >= timeText().slice(0, 5)) || scheduled[0];
  const lines = next ? [
    `今日は「${next.title}」があるよ。${next.start ? `${next.start}だよ、忘れずにね。` : '時間に余裕をもっていこうね。'}`,
    `今日の「${next.title}」、${next.start ? `${next.start}に予定しているよ。` : 'ノートに書いてあったよ。'}`,
  ] : ['今日の予定はひとやすみ。好きなことをして過ごそう。', '今日はゆったりできそう。はねを伸ばそうね。'];
  lines.push(...greetings[period()]);
  if (balance > 0) lines.push(`今月の収支は ${yen(balance)}！ 上手にやりくりできてるね。`, `今月は ${yen(balance)} プラスだね。こつこつ記録できてえらい！`);
  else if (balance < 0) lines.push(`今月の収支は ${yen(balance)}。少しだけ出費を見直してみようか。`, `今月は ${yen(balance)} だね。次のお買い物はノートを見ながら決めよう。`);
  else lines.push('今月の収支は ¥0。今日の記録から始めよう。');
  const weights = [...data.weights].sort((a, b) => b.date.localeCompare(a.date));
  if (weights.length >= 2) {
    const delta = Math.round((weights[0].kg - weights[1].kg) * 10) / 10;
    lines.push(`体重は前回より ${delta >= 0 ? '+' : '−'}${Math.abs(delta).toFixed(1)} kg。今日も記録を続けられたね。`, `前回からの体重の変化は ${delta >= 0 ? '+' : '−'}${Math.abs(delta).toFixed(1)} kg だよ。`);
  }
  return lines;
}
export function tickHome(root) {
  const time = $('[data-testid="live-clock"]', root);
  if (time) time.textContent = timeText();
  const art = $('.room-background', root);
  if (art && art.dataset.period !== period()) {
    art.dataset.period = period();
    art.innerHTML = room(period());
  }
}

const shortcuts = [
  ['sns', 'マイSNS', 'ひとことを残す', 'lavender'], ['bookmarks', 'ブックマーク', '気になるものを集める', 'rose'],
  ['diary', '日記', '今日を振り返る', 'mint'], ['money', '家計簿', 'お金の流れを見る', 'peach'],
  ['news', '今日の話題', '見出しをのぞく', 'blue'],
];
export function renderHome(root, ctx) {
  const data = getData();
  const today = iso();
  const [year, month, day] = today.split('-');
  const upcoming = data.schedule.filter((row) => row.date >= today && !row.done).sort(sortSchedule);
  const todayCount = data.schedule.filter((row) => row.date === today).length;
  const { balance } = moneyTotals(data.money.filter((row) => row.date.startsWith(today.slice(0, 7))));
  const lines = speechLines(data, upcoming, balance);
  const weather = data.weather;
  const weatherIcon = weatherIcons[weatherTypes.indexOf(weather.kind)];
  root.innerHTML = `
    ${data.sampleBanner ? `<div class="sample-banner">${icon('sparkle', 15)}<span>サンプルデータを表示中</span>${iconButton('close', 'サンプル案内を閉じる', 'sample-dismiss')}</div>` : ''}
    <div class="home-title"><div><p class="home-date">${year}年${Number(month)}月${Number(day)}日<span>${weekday(today)}</span></p><h1>きょうのこと</h1></div><time class="live-clock" data-testid="live-clock">${timeText()}</time></div>
    <section class="room" aria-label="ことりの部屋">
      <div class="room-background" data-period="${period()}">${room(period())}</div>
      <div class="speech"><p data-testid="speech" aria-live="polite">${esc(ctx.view.speech || lines[0])}</p></div>
      ${button(character(ctx.view.expression), 'char-tap', 'character-button', `aria-label="ことりと話す。表情 ${expressions[ctx.view.expression]}"`)}
      <div class="room-label">${button(`${esc(data.name)} ${icon('pencil', 13)}`, 'char-name', 'name-button', 'aria-label="ことりの名前を編集"')}<span class="room-mood" data-testid="char-expression">${expressions[ctx.view.expression]}</span></div>
    </section>
    <section class="home-info card" aria-label="今日の情報">
      ${button(`${icon(weatherIcon, 19)}<span><small>天気${weather.sample ? '（サンプル）' : ''}</small><strong>${weather.kind} ${weather.temperature}°C</strong></span>`, 'weather-open', 'weather-stat', 'aria-label="天気と気温を編集"')}
      <div class="home-stat">${icon('calendar', 19)}<span><small>今日の予定</small><strong>${todayCount}<small> 件</small></strong></span></div>
      <div class="home-stat">${icon('money', 18)}<span><small>今月の収支</small><strong class="${balance < 0 ? 'negative' : 'positive'}">${yen(balance)}</strong></span></div>
    </section>
    <section class="home-section">
      ${sectionTitle('近日の予定', 'calendar', button(`予定を見る ${icon('right', 13)}`, 'home-schedule', 'text-button'))}
      <div class="card upcoming">${upcoming.length ? upcoming.slice(0, 5).map((entry) => `<div class="upcoming-row">
        <span class="date-tag${entry.date === today ? ' today' : ''}">${entry.date === today ? '今日' : dayLabel(entry.date)}</span>
        <strong>${esc(entry.title)}</strong><time>${entry.start || '終日'}</time>
      </div>`).join('') + (upcoming.length > 5 ? `<p class="more-count">ほか ${upcoming.length - 5}件</p>` : '') : '<p class="muted">近いうちの予定はまだないよ。</p>'}</div>
    </section>
    <section class="home-section">${sectionTitle('おでかけ', 'sparkle')}
      <div class="shortcut-grid">${shortcuts.map(([key, label, description, tone]) => button(`<span class="tile-icon ${tone}">${icon(key, 21)}</span><span><strong>${label}</strong><small>${description}</small></span>${icon('right', 14)}`, `shortcut-${key}`, 'shortcut card', `data-go="${key}"`)).join('')}</div>
    </section>`;

  on('[data-testid="sample-dismiss"]', 'click', () => { data.sampleBanner = false; ctx.save(); }, root);
  on('[data-testid="char-tap"]', 'click', (event) => {
    const control = event.currentTarget;
    ctx.view.expression = (ctx.view.expression + 1) % expressions.length;
    const variants = speechLines(data, upcoming, balance).filter((line) => line !== $('[data-testid="speech"]', root).textContent);
    ctx.view.speech = variants[Math.floor(Math.random() * variants.length)];
    control.innerHTML = character(ctx.view.expression);
    control.setAttribute('aria-label', `ことりと話す。表情 ${expressions[ctx.view.expression]}`);
    $('[data-testid="char-expression"]', root).textContent = expressions[ctx.view.expression];
    $('[data-testid="speech"]', root).textContent = ctx.view.speech;
  }, root);
  on('[data-testid="char-name"]', 'click', () => {
    const panel = ctx.sheet('名前を変える', `<form><label>名前<input data-testid="char-name-input" name="name" value="${esc(data.name)}" required maxlength="24"></label><p class="form-error" role="alert"></p>${submit('保存する', 'char-name-save')}</form>`);
    on('form', 'submit', (event) => {
      event.preventDefault();
      const name = new FormData(event.currentTarget).get('name').trim();
      if (!name) { error('名前を入力してください。', panel); return; }
      data.name = name;
      ctx.closeSheet();
      ctx.save('名前を保存しました');
    }, panel);
  }, root);
  on('[data-testid="weather-open"]', 'click', () => {
    const panel = ctx.sheet('今日の天気', `<form><label>天気<select name="kind" data-testid="weather-kind">${opt(weatherTypes, weather.kind)}</select></label>
      <label>気温（°C）<input type="number" name="temperature" data-testid="weather-temperature" required min="-80" max="70" value="${weather.temperature}"></label>
      ${submit('保存する', 'weather-save')}</form>`);
    on('form', 'submit', (event) => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      data.weather = { kind: fields.get('kind'), temperature: Number(fields.get('temperature')), sample: false };
      ctx.closeSheet();
      ctx.save('天気を保存しました');
    }, panel);
  }, root);
  on('[data-testid="home-schedule"]', 'click', () => {
    ctx.view.diaryTab = 'schedule';
    ctx.view.day = today;
    ctx.selectTab('diary');
  }, root);
  all('[data-go]', root).forEach((item) => item.addEventListener('click', () => {
    if (item.dataset.go === 'news') showNews(ctx);
    else ctx.selectTab(item.dataset.go);
  }));
}
const headlines = {
  ゲーム: ['森の郵便屋さんを描いた小さなパズルゲーム', '雲を集める協力ゲームの体験版が登場', '星の駅を旅する新作のイラスト公開', '架空の島を舞台にしたボードゲーム特集', 'ピクセルで描く釣りゲームの制作ノート'],
  エンタメ: ['灯りの港を描いた短編アニメを上映', '小鳥楽団の架空コンサートを特集', '喫茶店を巡る朗読会の予告が公開', 'みどり町で紙芝居フェスを開催', '月夜の植物園が舞台の舞台劇'],
  経済: ['架空の商店街で手作り市の売上を調査', '紙のノート専門店、共同配送を試行', 'ゲーム内商店の架空ポイントを検証', '木材の再利用を進める小さな工房', '町の本屋が古本交換券を試験発行'],
  スポーツ: ['つばめ町の草野球、最終回で同点に', '丘の上の自転車レースに新コース', '架空の海辺マラソンに給水所を追加', '朝の公園で親子ランニング体験会', 'ことり杯の卓球大会で新人が活躍'],
  テック: ['庭の湿度を測る手のひらサイズの端末', '文字がふくらむ架空の電子ペーパー', '写真の色を再現する工作キット', '雨音を絵にするオフラインツール', 'ノートを整理する新しい入力方式を試作'],
};
const news = Object.entries(headlines).flatMap(([genre, titles]) => titles.map((title) => ({ genre, title })));
const shuffled = (items) => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
};
function showNews(ctx) {
  let genre = '総合';
  let page = 0;
  let order = news;
  function refresh() {
    const entries = genre === '総合' ? order : order.filter((item) => item.genre === genre);
    const start = page * 10;
    const panel = ctx.sheet('今日の話題', `<div class="news-intro"><span class="pill rose">サンプル（オフライン）</span>${button(`${icon('refresh', 16)} 更新`, 'news-refresh', 'text-button')}</div>
      ${choices('ニュースのジャンル', 'news-genre-', ['総合', ...Object.keys(headlines)].map((value, index) => [index, value]), ['総合', ...Object.keys(headlines)].indexOf(genre), 'chips')}
      <ol class="news-list">${entries.slice(start, start + 10).map((entry) => `<li><span class="pill mint">${entry.genre}</span><strong>${entry.title}</strong></li>`).join('')}</ol>
      <div class="pager">${button('前へ', 'news-prev', 'button', page ? '' : 'disabled')}<span>${start + 1}-${Math.min(entries.length, start + 10)}件目 / 全${entries.length}件</span>${button('次へ', 'news-next', 'button', start + 10 < entries.length ? '' : 'disabled')}</div>`);
    all('[data-value]', panel).forEach((item) => item.addEventListener('click', () => {
      genre = ['総合', ...Object.keys(headlines)][Number(item.dataset.value)]; page = 0; refresh();
    }));
    on('[data-testid="news-prev"]', 'click', () => { page -= 1; refresh(); }, panel);
    on('[data-testid="news-next"]', 'click', () => { page += 1; refresh(); }, panel);
    on('[data-testid="news-refresh"]', 'click', () => { order = shuffled(order); page = 0; refresh(); ctx.notify('見出しを並べ替えました'); }, panel);
  }
  refresh();
}
