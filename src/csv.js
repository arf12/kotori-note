import { getData, uid, validDate, yen } from './data.js';
import { $, all, error, esc, icon, on, submit } from './ui.js';

export function decodeCsv(bytes) {
  const text = new TextDecoder('utf-8').decode(bytes);
  return text.includes('\uFFFD') ? new TextDecoder('shift_jis').decode(bytes) : text;
}

export function parseCsv(text) {
  const rows = [];
  let fields = [];
  let field = '';
  let quoted = false;
  let closed = false;
  let bad = false;
  let line = 1;
  let start = 1;
  const finishField = () => { fields.push(field); field = ''; closed = false; };
  const finishRow = () => {
    finishField();
    if (bad || fields.some((value) => value.trim())) rows.push({ fields, line: start, bad });
    fields = [];
    bad = false;
  };
  for (let index = text.charCodeAt(0) === 0xfeff ? 1 : 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') { field += '"'; index += 1; }
      else if (char === '"') { quoted = false; closed = true; }
      else {
        field += char;
        if (char === '\n' || (char === '\r' && text[index + 1] !== '\n')) line += 1;
      }
    } else if (char === ',') finishField();
    else if (char === '\r' || char === '\n') {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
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

const names = [
  /利用日|取引日|日付|年月日|date/i,
  /利用店|内容|摘要|明細|店名|description|memo/i,
  /利用金額|金額|支払額|支払金額|amount/i,
];
function mapping(rows, header) {
  const width = Math.max(0, ...rows.slice(0, 100).map(({ fields }) => fields.length));
  const used = new Set();
  return names.map((matcher, index) => {
    let column = header ? (rows[0]?.fields.findIndex((field, position) => matcher.test(field) && !used.has(position)) ?? -1) : -1;
    if (column < 0) column = Array.from({ length: width }, (_, position) => position).find((position) => !used.has(position) && position >= index)
      ?? Array.from({ length: width }, (_, position) => position).find((position) => !used.has(position)) ?? -1;
    used.add(column);
    return column;
  });
}
function parseDate(text, year) {
  const normalized = text.normalize('NFKC').trim();
  const full = normalized.match(/^(\d{4})([/-])(\d{1,2})\2(\d{1,2})$/);
  const short = normalized.match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!full && !short) return '';
  const [y, m, d] = full ? [full[1], full[3], full[4]] : [year, short[1], short[2]];
  const result = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  return validDate(result) ? result : '';
}
function parseAmount(text) {
  let value = text.normalize('NFKC').replace(/[¥円\s]/g, '').replace(/[−－]/g, '-');
  if (/^\(.+\)$/.test(value)) value = `-${value.slice(1, -1)}`;
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.0+)?$/.test(value)) return NaN;
  return Number(value.replace(/,/g, ''));
}
function expenseCategory(memo) {
  if (/コンビニ|スーパー|セブン|ローソン|ファミマ/i.test(memo)) return '食費';
  if (/\bJR|電車|バス|Suica|PASMO/i.test(memo)) return '交通';
  if (/Netflix|Spotify|月額/i.test(memo)) return 'サブスク';
  if (/docomo|\bau\b|softbank|ドコモ|ソフトバンク/i.test(memo)) return '通信費';
  return 'その他';
}

const fingerprint = ({ date, memo, type, amount }) => JSON.stringify([date, memo, type === 'income' ? -amount : amount]);
function prepare(rows, header, columns, invert, year, existing) {
  const seen = new Set(existing.map(fingerprint));
  const validMapping = !columns.includes(-1) && new Set(columns).size === 3;
  return rows.slice(header ? 1 : 0).map(({ fields, line, bad }) => {
    const [dateText = '', memoText = '', amountText = ''] = columns.map((index) => fields[index]);
    const date = parseDate(dateText, year);
    const memo = memoText.trim();
    const raw = parseAmount(amountText);
    const amount = Math.abs(raw);
    const type = (invert ? -raw : raw) < 0 ? 'income' : 'expense';
    const parsed = { date, memo, type, amount, category: type === 'income' ? 'その他' : expenseCategory(memo) };
    let status = '';
    if (!validMapping) status = '列を選択してください';
    else if (bad) status = '引用符の形式エラー';
    else if (columns.some((column) => column >= fields.length)) status = '列が足りません';
    else if (!date) status = '日付の形式エラー';
    else if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 999999999) status = '金額の形式エラー';
    else if (memo.length > 1000) status = '内容が長すぎます';
    else if (seen.has(fingerprint(parsed))) status = '重複';
    else seen.add(fingerprint(parsed));
    return { line, parsed, dateText, amountText, status };
  });
}

const sample = '\uFEFF利用日,利用店名,利用金額\r\n12/03,ひだまりスーパー,"¥2,450"\r\n12/04,"JR, 電車",680\r\n12/05,Spotify 月額,980\r\n12/06,キャッシュバック,-500\r\n12/03,ひだまりスーパー,"¥2,450"\r\n';
let sampleUrl;
export function openCsv(ctx) {
  sampleUrl ??= URL.createObjectURL(new Blob([sample], { type: 'text/csv;charset=utf-8' }));
  const year = ctx.view.month.slice(0, 4);
  const panel = ctx.sheet('カード明細を取り込む', `<form class="csv-form">
    <label>CSVファイル（UTF-8 / Shift_JIS）<input type="file" accept=".csv,text/csv" data-testid="csv-input"></label>
    <a class="sample-download" data-testid="csv-sample" href="${esc(sampleUrl)}" download="kotori-note-sample.csv">${icon('download', 16)}サンプルCSVをダウンロード</a>
    <p class="muted">日付は YYYY/MM/DD、YYYY-MM-DD、M/D に対応。年がない場合は ${year}年で読み込みます。</p>
    <div data-testid="csv-mapping" hidden>
      <label class="check-field"><input type="checkbox" data-testid="csv-header" checked>先頭行を見出しにする</label>
      <div class="csv-columns">${['日付', '内容', '金額'].map((label, index) => `<label>${label}<select data-testid="csv-column-${index}"></select></label>`).join('')}</div>
      <label class="check-field"><input type="checkbox" data-testid="csv-invert">金額の符号を反転（正の金額を収入にする）</label>
      <div class="csv-preview" data-testid="csv-preview"></div><p class="muted" data-testid="csv-status" role="status"></p>
      ${submit('0件を取り込む', 'csv-import')}
    </div><p class="form-error" role="alert"></p></form>`);
  const form = $('form', panel);
  const mappingBox = $('[data-testid="csv-mapping"]', form);
  const header = $('[data-testid="csv-header"]', form);
  const invert = $('[data-testid="csv-invert"]', form);
  const columns = all('select', form);
  const save = $('[data-testid="csv-import"]', form);
  const preview = $('[data-testid="csv-preview"]', form);
  let rows = [];
  let prepared = [];
  let readNumber = 0;

  function updatePreview() {
    const data = getData();
    prepared = prepare(rows, header.checked, columns.map((column) => Number(column.value)), invert.checked, year, data.money);
    const duplicates = prepared.filter(({ status }) => status === '重複').length;
    const failures = prepared.filter(({ status }) => status && status !== '重複').length;
    const ready = prepared.length - duplicates - failures;
    preview.innerHTML = prepared.length ? `<table><caption>プレビュー（先頭 ${Math.min(10, prepared.length)}件）</caption><thead><tr><th scope="col">行</th><th scope="col">日付・内容</th><th scope="col">金額・状態</th></tr></thead>
      <tbody>${prepared.slice(0, 10).map(({ line, parsed, dateText, amountText, status }) => `<tr class="${status ? 'csv-flagged' : ''}"><td>${line}</td>
        <td><strong>${esc(parsed.date || dateText || '–')}</strong><br>${esc(parsed.memo || '–')}</td>
        <td>${Number.isSafeInteger(parsed.amount) ? yen(parsed.type === 'income' ? -parsed.amount : parsed.amount) : esc(amountText || '–')}<br><small>${esc(status || `${parsed.type === 'income' ? '収入' : '支出'}・${parsed.category}`)}</small></td></tr>`).join('')}</tbody></table>` : '取り込める行がありません。';
    $('[data-testid="csv-status"]', form).textContent = `取り込み ${ready}件 ・ 重複 ${duplicates}件 ・ エラー ${failures}件`;
    save.textContent = `${ready}件を取り込む`;
    save.disabled = ready === 0;
  }
  function updateMapping() {
    const width = Math.max(0, ...rows.slice(0, 100).map(({ fields }) => fields.length));
    const guessed = mapping(rows, header.checked);
    columns.forEach((column, index) => {
      column.innerHTML = '<option value="-1">列を選択</option>' + Array.from({ length: width }, (_, position) => {
        const label = header.checked && rows[0]?.fields[position] ? ` ${rows[0].fields[position].slice(0, 60)}` : '';
        return `<option value="${position}">${position + 1}列目${esc(label)}</option>`;
      }).join('');
      column.value = guessed[index];
    });
    updatePreview();
  }
  on('[data-testid="csv-input"]', 'change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const request = ++readNumber;
    mappingBox.hidden = true;
    error('', form);
    try {
      const contents = decodeCsv(await file.arrayBuffer());
      if (request !== readNumber) return;
      rows = parseCsv(contents);
      if (!rows.length) throw new Error('CSVに明細がありません。');
      mappingBox.hidden = false;
      updateMapping();
    } catch (failure) {
      if (request === readNumber) error(failure.message, form);
    }
  }, form);
  header.addEventListener('change', updateMapping);
  invert.addEventListener('change', updatePreview);
  columns.forEach((column) => column.addEventListener('change', updatePreview));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (mappingBox.hidden) return;
    updatePreview();
    const imported = prepared.filter((row) => !row.status).map(({ parsed }) => ({ id: uid(), ...parsed }));
    if (!imported.length) return;
    const duplicates = prepared.filter(({ status }) => status === '重複').length;
    getData().money.push(...imported);
    ctx.view.month = imported[0].date.slice(0, 7);
    ctx.closeSheet();
    ctx.save(`${imported.length}件を取り込みました（重複 ${duplicates}件をスキップ）`);
  });
}
