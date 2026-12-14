import { addDays, dayLabel, getData, iso, moods, now, uid, validDate } from './data.js';
import { $, all, button, choices, emptyState, error, esc, icon, iconButton, on, sectionTitle, submit } from './ui.js';

const sections = [['records', '記録'], ['diary', '日記'], ['schedule', '予定'], ['health', '健康']];
const byTime = (a, b) => (a.start || '00:00').localeCompare(b.start || '00:00');
const byDay = (a, b) => a.date.localeCompare(b.date);
const timeRange = (entry) => entry.start && entry.end ? `${entry.start}–${entry.end}` : entry.start || (entry.end ? `〜${entry.end}` : '時刻なし');
const quick = ['起床', 'ごはん', 'おふろ', 'おでかけ', 'ゲーム', 'おやすみ'];
const confirmDelete = (label) => confirm(`${label}を削除しますか？`);

export function renderDiary(root, ctx) {
  const { view } = ctx;
  root.innerHTML = `<div class="page-title"><h1>日記</h1></div>
    ${choices('日記の表示', 'diary-tab-', sections, view.diaryTab)}
    <div class="card date-switch">${iconButton('left', '前の日', 'diary-day-prev')}
      <label class="date-picker">${icon('calendar', 17)}<span>${dayLabel(view.day)}${view.day === iso() ? '<small>今日</small>' : ''}</span>
      <input type="date" value="${view.day}" aria-label="日付を選ぶ" data-testid="diary-date"></label>
      ${iconButton('right', '次の日', 'diary-day-next')}</div>
    <div class="diary-body"></div>`;
  all('[data-value]', root).forEach((item) => item.addEventListener('click', () => { view.diaryTab = item.dataset.value; ctx.render(); }));
  on('[data-testid="diary-day-prev"]', 'click', () => { view.day = addDays(view.day, -1); ctx.render(); }, root);
  on('[data-testid="diary-day-next"]', 'click', () => { view.day = addDays(view.day, 1); ctx.render(); }, root);
  on('[data-testid="diary-date"]', 'change', (event) => {
    if (validDate(event.target.value)) { view.day = event.target.value; ctx.render(); }
    else event.target.value = view.day;
  }, root);
  ({ records, diary, schedule, health })[view.diaryTab]($('.diary-body', root), ctx, getData());
}

function timedDialog(ctx, data, kind, entry) {
  const scheduled = kind === 'schedule';
  const panel = ctx.sheet(entry ? '予定を編集' : scheduled ? '予定を追加' : '記録を追加', `<form>
    <label>${scheduled ? '予定' : 'できごと'}<input name="title" required maxlength="120" value="${esc(entry?.title)}" data-testid="${kind}-title"></label>
    ${scheduled ? `<label>日付<input type="date" name="date" required value="${entry?.date ?? ctx.view.day}" data-testid="schedule-date"></label>` : ''}
    <div class="field-pair"><label>開始（任意）<input type="time" name="start" value="${entry?.start || ''}" data-testid="${kind}-start"></label>
      <label>終了（任意）<input type="time" name="end" value="${entry?.end || ''}" data-testid="${kind}-end"></label></div>
    ${scheduled ? `<label>場所・メモ<textarea name="memo" rows="3" maxlength="1000" data-testid="schedule-memo">${esc(entry?.memo)}</textarea></label>` : ''}
    <p class="form-error" role="alert"></p>${submit('保存する', `${kind}-save`)}</form>`);
  on('form', 'submit', (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const title = fields.get('title').trim();
    const date = scheduled ? fields.get('date') : ctx.view.day;
    const start = fields.get('start');
    const end = fields.get('end');
    if (!title || !validDate(date)) { error('タイトルと日付を入力してください。', panel); return; }
    if (start && end && end < start) { error('終了時刻は開始時刻以降にしてください。', panel); return; }
    const values = { title, date, start, end };
    if (scheduled) {
      values.memo = fields.get('memo').trim();
      values.done = entry?.done || false;
    }
    if (entry) Object.assign(entry, values);
    else data[scheduled ? 'schedule' : 'records'].push({ id: uid(), ...values });
    if (scheduled) ctx.view.day = date;
    ctx.closeSheet();
    ctx.save(scheduled ? '予定を保存しました' : '記録を追加しました');
  }, panel);
}

function schedule(root, ctx, data) {
  const day = ctx.view.day;
  const today = data.schedule.filter((entry) => entry.date === day).sort(byTime);
  const upcoming = data.schedule.filter((entry) => entry.date > day).sort((a, b) => byDay(a, b) || byTime(a, b));
  const cards = (entries, showDate) => entries.map((entry) => `<article class="card schedule-item${entry.done ? ' completed' : ''}" data-testid="schedule-item" data-item="${esc(entry.id)}">
    ${iconButton('check', entry.done ? '未完了に戻す' : '完了にする', 'schedule-done', `aria-pressed="${entry.done}"`)}
    <div class="schedule-copy"><small>${showDate ? `${dayLabel(entry.date)} ・ ` : ''}${timeRange(entry)}</small><h3>${esc(entry.title)}</h3>${entry.memo ? `<p>${esc(entry.memo)}</p>` : ''}</div>
    <div class="row-actions">${iconButton('pencil', '予定を編集', 'schedule-edit')}${iconButton('trash', '予定を削除', 'schedule-delete')}</div>
  </article>`).join('');
  root.innerHTML = `${sectionTitle('この日の予定', 'calendar', button(`${icon('plus', 16)}予定を追加`, 'schedule-add', 'button compact primary'))}
    <div class="stack">${today.length ? cards(today, false) : emptyState('この日の予定はまだないよ。', 'calendar')}</div>
    ${sectionTitle('これからの予定', 'clock')}<div class="stack">${upcoming.length ? cards(upcoming, true) : emptyState('先の予定を追加すると、ここに並ぶよ。', 'calendar')}</div>`;
  on('[data-testid="schedule-add"]', 'click', () => timedDialog(ctx, data, 'schedule'), root);
  all('.schedule-item', root).forEach((card) => {
    const entry = data.schedule.find((item) => item.id === card.dataset.item);
    on('[data-testid="schedule-edit"]', 'click', () => timedDialog(ctx, data, 'schedule', entry), card);
    on('[data-testid="schedule-done"]', 'click', () => { entry.done = !entry.done; ctx.save(); }, card);
    on('[data-testid="schedule-delete"]', 'click', () => {
      if (!confirmDelete('この予定')) return;
      data.schedule = data.schedule.filter((item) => item.id !== entry.id);
      ctx.save('予定を削除しました');
    }, card);
  });
}
function records(root, ctx, data) {
  const date = ctx.view.day;
  const list = data.records.filter((entry) => entry.date === date).sort(byTime);
  root.innerHTML = `${sectionTitle('この日の記録', 'clock', button(`${icon('plus', 16)}記録を追加`, 'record-add', 'button compact primary'))}
    <div class="chips quick-chips" aria-label="クイック追加">${quick.map((title, index) => button(`${icon('plus', 14)}${title}`, `record-quick-${index}`, '', `data-quick="${index}"`)).join('')}</div>
    ${list.length ? `<ol class="timeline">${list.map((entry) => `<li class="timeline-entry" data-testid="record-item" data-item="${esc(entry.id)}">
      <span class="timeline-dot"></span><div class="timeline-time">${timeRange(entry)}</div><div class="card timeline-card"><h3>${esc(entry.title)}</h3>${iconButton('trash', '記録を削除', 'record-delete')}</div>
    </li>`).join('')}</ol>` : emptyState('朝のできごとから記録してみよう。', 'clock')}`;
  on('[data-testid="record-add"]', 'click', () => timedDialog(ctx, data, 'record'), root);
  all('[data-quick]', root).forEach((item) => item.addEventListener('click', () => {
    const start = date === iso() ? now().toTimeString().slice(0, 5) : '';
    data.records.push({ id: uid(), title: quick[item.dataset.quick], date, start, end: '' });
    ctx.save('記録を追加しました');
  }));
  all('.timeline-entry', root).forEach((item) => on('[data-testid="record-delete"]', 'click', () => {
    if (!confirmDelete('この記録')) return;
    data.records = data.records.filter((entry) => entry.id !== item.dataset.item);
    ctx.save('記録を削除しました');
  }, item));
}
function diary(root, ctx, data) {
  const date = ctx.view.day;
  const entry = data.diaries.find((item) => item.date === date);
  const list = [...data.diaries].sort((a, b) => byDay(b, a));
  root.innerHTML = `${sectionTitle(date === iso() ? '今日の気分と日記' : 'この日の気分と日記', 'pencil')}
    <form class="card diary-form">
      <fieldset><legend>気分</legend><div class="mood-options">${moods.map(([emoji, label], index) => `<label><input type="radio" name="mood" value="${label}" data-testid="diary-mood-${index}" ${(entry?.mood || 'ふつう') === label ? 'checked' : ''}><span><b aria-hidden="true">${emoji}</b>${label}</span></label>`).join('')}</div></fieldset>
      <label>本文<textarea name="text" data-testid="diary-text" required maxlength="5000" rows="5" placeholder="今日はどんな一日だった？">${esc(entry?.text)}</textarea></label>
      <p class="form-error" role="alert"></p>${submit('日記を保存', 'diary-save')}
    </form>
    ${sectionTitle('日記一覧', 'diary')}
    <div class="stack">${list.length ? list.map((item) => `<article class="card diary-item" data-testid="diary-item" data-item="${item.date}"><header><span>${dayLabel(item.date)}</span><span class="pill mint">${moods.find(([, label]) => label === item.mood)[0]} ${item.mood}</span>${iconButton('trash', '日記を削除', 'diary-delete')}</header>
      <p>${esc(item.text)}</p>${item.date === date ? '' : button('この日を開く', 'diary-open', 'text-button')}</article>`).join('') : emptyState('日記を書くと、ここで読み返せるよ。', 'diary')}</div>`;
  on('form', 'submit', (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const text = fields.get('text').trim();
    if (!text) { error('日記の本文を入力してください。', event.currentTarget); return; }
    const saved = { date, mood: fields.get('mood'), text };
    data.diaries = data.diaries.filter((item) => item.date !== date).concat(saved);
    ctx.save('日記を保存しました');
  }, root);
  all('.diary-item', root).forEach((item) => {
    on('[data-testid="diary-open"]', 'click', () => { ctx.view.day = item.dataset.item; ctx.render(); }, item);
    on('[data-testid="diary-delete"]', 'click', () => {
      if (!confirmDelete('この日記')) return;
      data.diaries = data.diaries.filter((row) => row.date !== item.dataset.item);
      ctx.save('日記を削除しました');
    }, item);
  });
}

function weightChart(entries) {
  const points = entries.slice(-14);
  if (!points.length) return emptyState('体重を記録するとグラフが育つよ。', 'chart');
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
    ...entry, x: points.length === 1 ? (left + right) / 2 : left + index / (points.length - 1) * (right - left),
    y: bottom - (entry.kg - low) / (step * 4) * (bottom - top),
  }));
  const line = positions.map(({ x, y }) => `${x},${y}`).join(' ');
  const labelPositions = positions.filter((_, index) => index === positions.length - 1 || (index + 2 < positions.length && index % Math.max(1, Math.ceil(positions.length / 4)) === 0));
  return `<div class="weight-chart" data-testid="weight-chart">
    <svg viewBox="0 0 ${w} ${h}" aria-label="直近${points.length}件の体重推移">
      <defs><linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d8eddf"/><stop offset="1" stop-color="#f8faf2"/></linearGradient></defs>
      ${ticks.map(({ value, y }) => `<path d="M${left} ${y}H${right}" class="chart-gridline"/><text x="${left - 7}" y="${y + 4}" text-anchor="end">${value.toFixed(1)} kg</text>`).join('')}
      ${positions.length > 1 ? `<polygon points="${positions[0].x},${bottom} ${line} ${positions.at(-1).x},${bottom}" fill="url(#weight-fill)"/><polyline points="${line}" class="weight-line"/>` : ''}
      ${labelPositions.map(({ date, x }) => `<text x="${x}" y="157" text-anchor="middle">${dayLabel(date).split('（')[0]}</text>`).join('')}
      ${positions.map(({ x, y, date, kg }, index) => `<g class="weight-point" tabindex="0" role="button" aria-label="${dayLabel(date)} ${kg.toFixed(1)} kg" data-testid="weight-point" data-index="${index}" data-x="${x}" data-y="${y}" data-label="${dayLabel(date)} ${kg.toFixed(1)} kg"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/><circle cx="${x}" cy="${y}" r="4.1" class="point-dot"/></g>`).join('')}
    </svg><output role="status" class="weight-tooltip" hidden></output>
  </div>`;
}
function health(root, ctx, data) {
  const list = [...data.weights].sort(byDay);
  const latest = list.at(-1);
  const previous = list.at(-2);
  const delta = latest && previous ? Math.round((latest.kg - previous.kg) * 10) / 10 : null;
  const value = data.weights.find((item) => item.date === ctx.view.day)?.kg;
  root.innerHTML = `${sectionTitle('体重', 'chart')}
    <section class="card health-card"><div class="health-top"><div><span class="muted">最新の体重</span><div class="weight-value">${latest ? latest.kg.toFixed(1) : '–'} <small>kg</small></div></div>
      ${delta === null ? '' : `<div class="delta pill mint">前回より ${delta < 0 ? '−' : '+'}${Math.abs(delta).toFixed(1)} kg</div>`}</div>
      ${weightChart(list)}</section>
    <form class="card weight-form"><label>この日の体重（kg）<input type="number" inputmode="decimal" min="1" max="500" step="0.1" required name="kg" value="${value?.toFixed(1) ?? ''}" placeholder="54.0" data-testid="weight-input"></label>${submit('体重を記録', 'weight-save')}</form>
    ${sectionTitle('体重の記録', 'diary')}<div class="card weight-list">${list.length ? [...list].reverse().map((item) => `<div data-testid="weight-item" data-item="${item.date}">
      <time>${dayLabel(item.date)}</time><strong>${item.kg.toFixed(1)} kg</strong>${iconButton('trash', '体重記録を削除', 'weight-delete')}</div>`).join('') : '<p class="muted">まだ記録はないよ。</p>'}</div>`;
  on('form', 'submit', (event) => {
    event.preventDefault();
    const kg = Number(new FormData(event.currentTarget).get('kg'));
    const date = ctx.view.day;
    if (!Number.isFinite(kg) || kg < 1 || kg > 500) return;
    data.weights = data.weights.filter((item) => item.date !== date).concat({ date, kg });
    ctx.save('体重を記録しました');
  }, root);
  all('[data-testid="weight-item"]', root).forEach((item) => on('[data-testid="weight-delete"]', 'click', () => {
    if (!confirmDelete('この体重記録')) return;
    data.weights = data.weights.filter((row) => row.date !== item.dataset.item);
    ctx.save('体重記録を削除しました');
  }, item));
  const chart = $('.weight-chart', root);
  if (!chart) return;
  const tooltip = $('.weight-tooltip', chart);
  const points = all('.weight-point', chart);
  const show = (point) => {
    tooltip.textContent = point.dataset.label;
    tooltip.style.left = `${Math.min(78, Math.max(24, Number(point.dataset.x) / 328 * 100))}%`;
    tooltip.style.top = `${Math.max(23, Number(point.dataset.y) / 166 * 100)}%`;
    tooltip.hidden = false;
  };
  for (const point of points) {
    point.addEventListener('focus', () => show(point));
    point.addEventListener('blur', () => { tooltip.hidden = true; });
    point.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); show(point); }
    });
  }
  const svg = $('svg', chart);
  function nearest(event) {
    const bounds = svg.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * 328 / bounds.width;
    show(points.reduce((closest, point) => Math.abs(point.dataset.x - x) < Math.abs(closest.dataset.x - x) ? point : closest));
  }
  svg.addEventListener('pointermove', nearest);
  svg.addEventListener('click', nearest);
  svg.addEventListener('pointerleave', () => { if (!chart.contains(document.activeElement)) tooltip.hidden = true; });
}
