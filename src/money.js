import { categories, dateOf, getData, iso, moneyTotals, monthTitle, shiftMonth, validDate, dayLabel, yen, uid } from './data.js';
import { openCsv } from './csv.js';
import { $, all, button, choices, emptyState, error, esc, icon, iconButton, on, opt, sectionTitle, submit } from './ui.js';

const palette = ['#6d9f8a', '#df9d9f', '#e4b583', '#8194b3', '#ad94ba', '#8cb8bd', '#cc8f7e', '#a5ab7c', '#b29071', '#a5aabd'];
const tabLabels = [['summary', '収支表'], ['details', '明細'], ['history', '合計']];
const typeLabel = { expense: '支出', income: '収入' };
const classFor = (value) => value < 0 ? 'negative' : 'positive';
const signedYen = (entry) => entry.type === 'income' ? `+${yen(entry.amount)}` : `−${yen(entry.amount)}`;
const byDate = (a, b) => b.date.localeCompare(a.date);

export function renderMoney(root, ctx) {
  const data = getData();
  const month = ctx.view.month;
  const entries = data.money.filter((entry) => entry.date.startsWith(month)).sort(byDate);
  const totals = moneyTotals(entries);
  root.innerHTML = `<div class="page-title"><h1>家計簿</h1></div>
    <div class="card date-switch month-switch">${iconButton('left', '前月', 'money-month-prev')}
      <h2 data-testid="money-month">${icon('calendar', 17)}${monthTitle(month)}</h2>${iconButton('right', '翌月', 'money-month-next')}</div>
    ${choices('家計簿の表示', 'money-tab-', tabLabels, ctx.view.moneyTab)}
    <div class="money-body"></div>${button(`${icon('plus', 21)}<span>記録する</span>`, 'money-add', 'fab', 'aria-label="家計簿に記録する"')}`;
  on('[data-testid="money-month-prev"]', 'click', () => { ctx.view.month = shiftMonth(month, -1); ctx.render(); }, root);
  on('[data-testid="money-month-next"]', 'click', () => { ctx.view.month = shiftMonth(month, 1); ctx.render(); }, root);
  all('[data-value]', root).forEach((item) => item.addEventListener('click', () => { ctx.view.moneyTab = item.dataset.value; ctx.render(); }));
  on('[data-testid="money-add"]', 'click', () => moneyDialog(ctx, data), root);
  ({ summary, details, history })[ctx.view.moneyTab]($('.money-body', root), ctx, { month, entries, totals, data });
}
function moneyDialog(ctx, data, date = iso()) {
  const panel = ctx.sheet('家計簿に記録する', `<form>
    <fieldset><legend>種類</legend><div class="segmented radio-chips">${Object.entries(typeLabel).map(([key, label]) => `<label><input type="radio" name="type" value="${key}" data-testid="money-type-${key}" ${key === 'expense' ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div></fieldset>
    <label>金額（円）<input type="number" inputmode="numeric" required min="1" max="999999999" step="1" placeholder="0" name="amount" data-testid="money-amount"></label>
    <div class="field-pair"><label>日付<input type="date" required name="date" value="${date}" data-testid="money-date"></label><label>項目<select name="category" data-testid="money-category">${opt(categories.expense)}</select></label></div>
    <label>メモ<textarea rows="3" name="memo" maxlength="1000" data-testid="money-memo"></textarea></label>
    <p class="form-error" role="alert"></p>${submit('保存する', 'money-save')}</form>`);
  all('[name="type"]', panel).forEach((radio) => radio.addEventListener('change', () => {
    $('select', panel).innerHTML = opt(categories[radio.value]);
  }));
  on('form', 'submit', (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const type = fields.get('type');
    const amount = Number(fields.get('amount'));
    const date = fields.get('date');
    const category = fields.get('category');
    if (!validDate(date) || !Number.isSafeInteger(amount) || amount <= 0 || amount > 999999999 || !categories[type].includes(category)) {
      error('日付、金額、項目を確認してください。', panel);
      return;
    }
    data.money.push({ id: uid(), amount, date, type, category, memo: fields.get('memo').trim() });
    ctx.view.month = date.slice(0, 7);
    ctx.closeSheet();
    ctx.save('家計簿に保存しました');
  }, panel);
}
function breakdown(entries, total) {
  const result = categories.expense.map((label, index) => ({ label, color: palette[index], amount: 0, count: 0 }));
  entries.filter((entry) => entry.type === 'expense').forEach(({ category, amount }) => {
    const row = result.find(({ label }) => label === category);
    row.amount += amount;
    row.count += 1;
  });
  return result.filter(({ count }) => count).sort((a, b) => b.amount - a.amount)
    .map((row) => ({ ...row, percent: row.amount / total * 100 }));
}
function summary(root, ctx, { month, entries, totals, data }) {
  const breakdownRows = breakdown(entries, totals.expense);
  root.innerHTML = `<section class="summary-card card" data-testid="money-summary"><div class="balance"><span>${icon('money', 18)}${month === iso().slice(0, 7) ? '今月の収支' : 'この月の収支'}</span><strong class="${classFor(totals.balance)}">${yen(totals.balance)}</strong></div>
    <div class="summary-columns"><div><span><i class="income-dot"></i>収入合計</span><strong class="positive">${yen(totals.income)}</strong></div><div><span><i class="expense-dot"></i>支出合計</span><strong class="negative">${yen(totals.expense)}</strong></div></div></section>
    <section class="money-calendar-section">${sectionTitle('支出カレンダー', 'calendar')}${heatCalendar(month, entries, totals.expense)}</section>
    <section>${sectionTitle('項目別の支出', 'chart')}
    ${breakdownRows.length ? `<div class="card bars">${breakdownRows.map(({ label, color, amount, count, percent }) => `<div class="category-bar"><div><span class="legend-dot" style="--tone:${color}"></span><strong>${label}</strong><small>${count}件</small><strong>${yen(amount)}</strong><small>${Math.round(percent)}%</small></div>
      <div class="bar-track"><span style="--tone:${color};width:${percent}%"></span></div></div>`).join('')}</div>` : emptyState('支出を記録すると項目別にまとまるよ。', 'chart')}</section>`;
  all('[data-calendar-day]', root).forEach((day) => day.addEventListener('click', () => {
    daySheet(ctx, data, day.dataset.calendarDay);
  }));
}
function heatCalendar(month, entries, total) {
  const byDay = new Map();
  for (const entry of entries) {
    const items = byDay.get(entry.date) || [];
    items.push(entry);
    byDay.set(entry.date, items);
  }
  const totalFor = (items) => moneyTotals(items).expense;
  const dailyAmounts = [...byDay.values()].map(totalFor);
  const high = Math.max(1, ...dailyAmounts);
  const spentDays = dailyAmounts.filter(Boolean).length;
  const first = dateOf(`${month}-01`);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: days }, (_, index) => {
    const number = index + 1;
    const day = `${month}-${String(number).padStart(2, '0')}`;
    const items = byDay.get(day) || [];
    const { expense, income } = moneyTotals(items);
    const today = day === iso();
    const level = expense ? Math.min(4, Math.max(1, Math.ceil(expense / high * 4))) : 0;
    return button(`<span>${number}${income ? '<i class="income-dot"></i>' : ''}</span><small title="${yen(expense)}">${yen(expense)}</small>`,
      'money-day', `heat-day heat-${level}${today ? ' is-today' : ''}`,
      `data-calendar-day="${day}" aria-label="${dayLabel(day)} 支出 ${yen(expense)}${income ? ` 収入 ${yen(income)}` : ''}"${today ? ' aria-current="date"' : ''}`);
  });
  return `<div class="card calendar-card"><p class="calendar-stats">支出があった日 <strong>${spentDays}日</strong> <span>・</span> 1日平均 <strong>${yen(spentDays ? Math.round(total / spentDays) : 0)}</strong></p>
    <div class="calendar-grid" data-testid="money-calendar">
      ${[...'日月火水木金土'].map((day, index) => `<span class="weekday week-${index}">${day}</span>`).join('')}
      ${'<span aria-hidden="true"></span>'.repeat(first.getDay())}${cells.join('')}
    </div><div class="calendar-legend"><span><i class="income-dot"></i>収入あり</span><span>少 <i class="heat-1"></i><i class="heat-2"></i><i class="heat-3"></i><i class="heat-4"></i> 多</span></div></div>`;
}
function daySheet(ctx, data, date) {
  const entries = data.money.filter((entry) => entry.date === date).sort(byDate);
  const panel = ctx.sheet(`${dayLabel(date)}の明細`, `${entries.length ? `<div class="stack">${entries.map((entry) => `<div class="card day-money-item"><div><strong>${esc(entry.memo || entry.category)}</strong><small>${entry.category}</small></div><strong class="${entry.type === 'income' ? 'positive' : 'negative'}">${signedYen(entry)}</strong></div>`).join('')}</div>` : emptyState('この日の明細はまだないよ。', 'money')}
    ${button(`${icon('plus', 18)}この日に記録する`, 'money-day-add', 'button primary')}`);
  on('[data-testid="money-day-add"]', 'click', () => moneyDialog(ctx, data, date), panel);
}
function donut(rows, total) {
  if (!total) return emptyState('今月の支出はまだないよ。', 'chart');
  let offset = 0;
  const arcs = rows.map(({ percent, color }) => {
    const piece = `<circle cx="62" cy="62" r="47" fill="none" stroke="${color}" stroke-width="15" pathLength="100" stroke-dasharray="${percent} ${100 - percent}" stroke-dashoffset="${-offset}" transform="rotate(-90 62 62)"/>`;
    offset += percent;
    return piece;
  }).join('');
  return `<div class="card donut-card" data-testid="money-donut"><div class="donut-wrap"><svg viewBox="0 0 124 124" role="img" aria-label="項目別の支出割合">${arcs}</svg><div><small>支出合計</small><strong>${yen(total)}</strong></div></div>
    <ul>${rows.map(({ label, amount, percent, color }) => `<li><i class="legend-dot" style="--tone:${color}"></i><span>${label}</span><small>${Math.round(percent)}%</small><strong>${yen(amount)}</strong></li>`).join('')}</ul></div>`;
}
function details(root, ctx, { month, entries, totals, data }) {
  root.innerHTML = `${sectionTitle('支出の内訳', 'chart')}${donut(breakdown(entries, totals.expense), totals.expense)}
    ${sectionTitle(month === iso().slice(0, 7) ? '今月の明細' : 'この月の明細', 'diary', button(`${icon('upload', 17)}取り込み`, 'csv-open', 'button compact'))}
    <div class="stack">${entries.length ? entries.map((item) => `<article class="card money-item" data-testid="money-item" data-item="${esc(item.id)}">
      <div><time datetime="${item.date}">${dayLabel(item.date)}</time><h3>${esc(item.memo || item.category)}</h3>
        <select aria-label="明細の項目を変更" class="category-select" data-testid="money-item-category">${opt(categories[item.type], item.category)}</select>
      </div><div class="money-item-end"><strong class="${item.type === 'income' ? 'positive' : 'negative'}">${signedYen(item)}</strong>${iconButton('trash', '明細を削除', 'money-delete')}</div>
    </article>`).join('') : emptyState('この月の明細はまだないよ。', 'money')}</div>`;
  on('[data-testid="csv-open"]', 'click', () => openCsv(ctx), root);
  all('.money-item', root).forEach((item) => {
    const entry = entries.find((row) => row.id === item.dataset.item);
    on('select', 'change', (event) => { entry.category = event.target.value; ctx.save('項目を更新しました'); }, item);
    on('[data-testid="money-delete"]', 'click', () => {
      if (!confirm('この明細を削除しますか？')) return;
      data.money = data.money.filter((row) => row.id !== entry.id);
      ctx.save('明細を削除しました');
    }, item);
  });
}
function history(root, ctx, { month, data }) {
  const months = Array.from({ length: 6 }, (_, index) => shiftMonth(month, index - 5));
  const rows = months.map((value) => ({ month: value, ...moneyTotals(data.money.filter((entry) => entry.date.startsWith(value))) }));
  const max = Math.max(1, ...rows.flatMap(({ income, expense }) => [income, expense]));
  root.innerHTML = `${sectionTitle('6か月の収支', 'chart')}<div class="card history-card">
    <div class="history-legend"><span><i class="income-dot"></i>収入</span><span><i class="expense-dot"></i>支出</span></div>
    <div class="history-chart" role="img" aria-label="6か月の収入と支出の棒グラフ" data-testid="money-history-chart">${rows.map((row) => `<div>
      <div class="history-bars"><span class="income-bar" style="height:${row.income / max * 100}%"></span><span class="expense-bar" style="height:${row.expense / max * 100}%"></span></div><small>${Number(row.month.slice(5))}月</small>
    </div>`).join('')}</div></div>
    <div class="card history-table"><table><caption>月別合計</caption><thead><tr><th scope="col">月</th><th scope="col">収入</th><th scope="col">支出</th><th scope="col">収支</th></tr></thead>
    <tbody>${[...rows].reverse().map((row) => `<tr><th scope="row">${monthTitle(row.month)}</th><td>${yen(row.income)}</td><td>${yen(row.expense)}</td><td class="${classFor(row.balance)}">${yen(row.balance)}</td></tr>`).join('')}</tbody></table></div>`;
}
