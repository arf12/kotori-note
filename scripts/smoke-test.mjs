import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const url = new URL('../index.html', import.meta.url).href;
const output = join(root, 'screenshots');
const executable = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

async function checkPwaFiles() {
  const read = (file) => readFile(join(root, file), 'utf8');
  const [html, manifestText, worker] = await Promise.all(['index.html', 'manifest.webmanifest', 'sw.js'].map(read));
  const { icons, ...manifest } = JSON.parse(manifestText);
  assert.deepEqual(manifest, {
    name: 'ことりノート', short_name: 'ことりノート', lang: 'ja', start_url: './', scope: './', id: './',
    display: 'standalone', orientation: 'portrait', background_color: '#faf6ee', theme_color: '#faf6ee',
  });
  assert.deepEqual(icons.map(({ sizes, purpose }) => `${sizes} ${purpose}`).sort(), [
    '180x180 any', '192x192 any', '512x512 any', '512x512 maskable',
  ]);
  assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(html, /<link rel="apple-touch-icon" href="icons\/apple-touch-icon\.png">/);
  assert(icons.some(({ src, sizes }) => src === 'icons/apple-touch-icon.png' && sizes === '180x180'));
  for (const tag of [
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
    '<meta name="apple-mobile-web-app-title" content="ことりノート">',
  ]) assert(html.includes(tag), tag);

  assert.doesNotMatch(html, /\b(?:href|src)\s*=\s*["']\//i);
  assert.doesNotMatch(manifestText, /:\s*"\//);
  assert.doesNotMatch(worker, /["'`]\//);
  const list = worker.match(/const APP_SHELL = (\[[\s\S]*?\]);/);
  assert(list, 'Service Worker の事前キャッシュ一覧がありません');
  const shell = JSON.parse(list[1]);
  for (const path of ['./', './index.html', './app.js', './styles.css', './manifest.webmanifest', ...icons.map(({ src }) => `./${src}`)]) {
    assert(shell.includes(path), `事前キャッシュに ${path} がありません`);
  }
  for (const path of shell) assert(existsSync(join(root, path)), path);
  for (const { src, sizes, type } of icons) {
    assert.equal(type, 'image/png');
    const png = await readFile(join(root, src));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', src);
    assert.equal(png.subarray(12, 16).toString('ascii'), 'IHDR', src);
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  }
  assert.equal(await read('.nojekyll'), '');
  return shell;
}

async function servePwa(shell) {
  const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webmanifest: 'application/manifest+json', png: 'image/png' };
  const files = new Map();
  for (const path of [...shell, './sw.js']) {
    const file = path === './' ? './index.html' : path;
    files.set(new URL(path, 'http://localhost/kotori-note/').pathname, {
      type: types[file.split('.').at(-1)], body: await readFile(join(root, file)),
    });
  }
  const server = createServer((request, response) => {
    const file = files.get(new URL(request.url, 'http://localhost').pathname);
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': file.type, 'Cache-Control': 'no-store' }).end(file.body);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    url: `http://localhost:${server.address().port}/kotori-note/`,
    close: () => new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    }),
  };
}

async function openBrowser(profile) {
  // The dedicated Edge profile is driven through Chromium's null-delimited debugging pipe.
  const browser = spawn(executable, [
    '--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-sync', '--disable-extensions', '--disable-component-update',
    '--no-proxy-server', '--no-sandbox', `--user-data-dir=${profile}`, 'about:blank',
  ], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
  const pending = new Map();
  const listeners = new Map();
  let id = 0;
  let stderr = '';
  let buffer = '';
  const stopped = new Promise((resolve) => browser.once('close', resolve));

  function fail(error) {
    for (const response of pending.values()) response.reject(error);
    pending.clear();
  }
  browser.on('error', fail);
  browser.on('exit', (code) => fail(new Error(`Edge が終了しました (${code}) ${stderr.trim().slice(-600)}`)));
  browser.stderr.on('data', (chunk) => { stderr = (stderr + chunk).slice(-1600); });
  browser.stdio[3].on('error', fail);
  browser.stdio[4].on('error', fail);
  browser.stdio[4].setEncoding('utf8');
  browser.stdio[4].on('data', (chunk) => {
    buffer += chunk;
    let delimiter = buffer.indexOf('\0');
    while (delimiter !== -1) {
      const message = JSON.parse(buffer.slice(0, delimiter));
      buffer = buffer.slice(delimiter + 1);
      if (pending.has(message.id)) {
        const { resolve, reject } = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result);
      } else {
        listeners.get(message.method)?.(message.params);
      }
      delimiter = buffer.indexOf('\0');
    }
  });

  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const messageId = ++id;
      const timer = setTimeout(() => {
        pending.delete(messageId);
        reject(new Error(`${method} の応答がありません ${stderr.trim().slice(-600)}`));
      }, 12000);
      pending.set(messageId, {
        resolve(result) { clearTimeout(timer); resolve(result); },
        reject(error) { clearTimeout(timer); reject(error); },
      });
      browser.stdio[3].write(JSON.stringify({ id: messageId, method, params, sessionId }) + '\0');
    });
  }

  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    return {
      send: (method, params) => send(method, params, sessionId),
      on: (method, callback) => listeners.set(method, callback),
      async close() {
        try { await send('Browser.close'); } catch { browser.kill(); }
        await stopped;
      },
    };
  } catch (failure) {
    browser.kill();
    await stopped;
    throw failure;
  }
}

async function playtest({ send, on }, profile, shell) {
  const errors = [];
  const requests = [];
  let pendingDialog;
  on('Runtime.exceptionThrown', ({ exceptionDetails }) => errors.push(exceptionDetails.exception?.description || exceptionDetails.text));
  on('Runtime.consoleAPICalled', ({ type, args }) => {
    if (type === 'error' || type === 'assert') errors.push(args.map((arg) => arg.description || arg.value).join(' '));
  });
  on('Log.entryAdded', ({ entry }) => { if (entry.level === 'error') errors.push(entry.text); });
  on('Network.requestWillBeSent', ({ request }) => { if (/^https?:/i.test(request.url)) requests.push(request.url); });
  on('Page.javascriptDialogOpening', ({ message, type }) => {
    if (!pendingDialog) errors.push(`予期しないダイアログ: ${type} ${message}`);
    const accept = pendingDialog;
    pendingDialog = undefined;
    void send('Page.handleJavaScriptDialog', { accept: Boolean(accept) }).then(() => accept?.(message));
  });
  await Promise.all(['Runtime', 'Log', 'Page', 'Network'].map((domain) => send(`${domain}.enable`)));
  async function evaluate(expression) {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    assert(!response.exceptionDetails, response.exceptionDetails?.exception?.description || response.exceptionDetails?.text);
    return response.result.value;
  }
  async function waitFor(check, message) {
    for (let attempt = 0; attempt < 120; attempt += 1) {
      if (await check()) return;
      await pause(50);
    }
    assert.fail(`${message}\n${errors.join('\n')}`);
  }
  const test = (id) => `[data-testid="${id}"]`;
  const byItem = (item, control) => `[data-item=${JSON.stringify(item)}] ${test(control)}`;
  const dom = (selector) => `document.querySelector(${JSON.stringify(selector)})`;
  const state = () => evaluate('window.__hub.state()');
  const exists = (selector) => evaluate(`Boolean(${dom(selector)})`);
  const content = (selector) => evaluate(`${dom(selector)}?.textContent.trim()`);
  async function click(selector) {
    return evaluate(`(() => {
      const control = ${dom(selector)};
      if (!control || control.disabled) throw Error(${JSON.stringify(`操作できません: ${selector}`)});
      control.click();
    })()`);
  }
  const press = (id) => click(test(id));
  async function confirmClick(selector, prompt) {
    let message;
    pendingDialog = (value) => { message = value; };
    await click(selector);
    await waitFor(() => message, '確認ダイアログがありません');
    assert.match(message, prompt);
  }
  async function fill(id, value) {
    await evaluate(`(() => {
      const control = ${dom(test(id))};
      if (!control) throw Error(${JSON.stringify(`入力欄がありません: ${id}`)});
      control.value = ${JSON.stringify(value)};
      control.dispatchEvent(new Event('input', { bubbles: true }));
      control.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
  }
  async function injectFile(id, bytes, type, filename) {
    await evaluate(`(() => {
      const input = ${dom(test(id))};
      const transfer = new DataTransfer();
      transfer.items.add(new File([new Uint8Array(${JSON.stringify([...bytes])})], ${JSON.stringify(filename)}, { type: ${JSON.stringify(type)} }));
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
  }
  async function snapshot(name) {
    await evaluate(`Promise.all(Array.from(document.images, (image) => image.decode())).then(() => window.scrollTo(0, 0))`);
    await waitFor(async () => !(await exists('#notice.show')), '通知が閉じません');
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
    await pause(80);
    const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(output, `${name}.png`), Buffer.from(data, 'base64'));
  }
  async function touch(id) {
    const point = await evaluate(`(() => {
      const { x, y, width, height } = ${dom(test(id))}.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    })()`);
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const phone = { width: 390, height: 844, deviceScaleFactor: 2, mobile: true };
  await send('Emulation.setDeviceMetricsOverride', phone);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url });
  await waitFor(() => evaluate('Boolean(window.__hub) && innerWidth === 390 && devicePixelRatio === 2'), 'file:// のモバイル表示が起動しません');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  for (const [width, height] of [[375, 667], [430, 932]]) {
    await send('Emulation.setDeviceMetricsOverride', { ...phone, width, height });
    for (const tab of ['home', 'sns', 'bookmarks', 'diary', 'money']) {
      await press(`nav-${tab}`);
      assert.equal(await evaluate('document.documentElement.scrollWidth'), width, `${tab} が ${width}×${height} で横にはみ出す`);
    }
    assert(await evaluate(`Array.from(document.querySelectorAll('.nav-button, .heat-day'), (control) => {
      const { width, height } = control.getBoundingClientRect();
      return width >= 44 && height >= 44;
    }).every(Boolean)`), `${width}×${height} のナビゲーションとカレンダーのタップ領域`);
    await press('money-add');
    assert(await evaluate(`Array.from(document.querySelectorAll('#sheet input, #sheet select'), (control) =>
      parseFloat(getComputedStyle(control).fontSize)).every((size) => size >= 16)`), '設定・入力欄のフォントサイズ');
    assert(await evaluate('document.querySelector("#sheet").scrollWidth === document.querySelector("#sheet").clientWidth'), '入力シートが横にはみ出す');
    await press('sheet-close');
  }
  await send('Emulation.setDeviceMetricsOverride', phone);
  await press('nav-home');
  const initial = await state();
  const today = initial.schedule[0].date;
  const month = today.slice(0, 7);
  assert.equal(initial.version, 1);
  assert.equal(initial.sample, true);
  assert.equal(initial.name, 'ことり');
  assert.equal(initial.weather.kind, '晴れ');
  assert.equal(initial.weights.length, 14);
  assert(initial.schedule.some(({ date }) => date === today));
  assert.equal(new Set(initial.bookmarks.map(({ genre }) => genre)).size, 5);
  assert(initial.bookmarks.every(({ url: link }) => /^https:\/\/x\.com\/sample_user\/status\/\d+$/.test(link)));
  assert(initial.posts.length > 0 && initial.diaries.length > 0 && initial.records.length > 0);
  assert(initial.money.some((row) => row.date.startsWith(month)));
  assert(await exists('.sample-banner'));
  await snapshot('home');
  await press('nav-sns');
  await snapshot('sns');
  await press('nav-bookmarks');
  await snapshot('bookmarks');
  await press('nav-diary');
  await press('diary-tab-health');
  await snapshot('diary');
  await press('diary-tab-records');
  await press('nav-money');
  await snapshot('kakeibo');
  await press('money-tab-details');
  await snapshot('kakeibo-detail');
  await press('money-tab-summary');
  await press('nav-home');

  const speech = await content(test('speech'));
  const clock = await content(test('live-clock'));
  const expressions = new Set([await content(test('char-expression'))]);
  await touch('char-tap');
  assert.notEqual(await content(test('speech')), speech);
  for (let index = 0; index < 4; index += 1) {
    expressions.add(await content(test('char-expression')));
    await press('char-tap');
  }
  assert.equal(expressions.size, 5);
  await waitFor(async () => (await content(test('live-clock'))) !== clock, '時計が更新されません');
  await press('sample-dismiss');
  assert.equal((await state()).sampleBanner, false);
  await press('char-name');
  await fill('char-name-input', 'こはる');
  await press('char-name-save');
  assert.equal((await state()).name, 'こはる');
  await press('weather-open');
  await fill('weather-kind', '雨');
  await fill('weather-temperature', '13');
  await press('weather-save');
  assert.deepEqual((await state()).weather, { kind: '雨', temperature: 13, sample: false });
  await press('shortcut-news');
  assert.equal(await content('.pager span'), '1-10件目 / 全25件');
  await press('news-next');
  assert.equal(await content('.pager span'), '11-20件目 / 全25件');
  await press('news-genre-1');
  assert.equal(await content('.pager span'), '1-5件目 / 全5件');
  await press('news-refresh');
  await press('sheet-close');

  await touch('nav-sns');
  await waitFor(() => exists(test('compose-open')), 'SNSタブが開きません');
  assert(await evaluate(`${dom(test('compose-open'))}.getBoundingClientRect().bottom < document.getElementById('navigation').getBoundingClientRect().top`), '投稿ボタンがナビゲーションの上に表示される');
  await press('compose-open');
  await fill('compose-text', 'テスト投稿\nhttps://example.test/page <img src=x onerror=alert(1)>');
  const image = await evaluate(`(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1500; canvas.height = 750;
    const context = canvas.getContext('2d');
    context.fillStyle = '#83b6a2';
    context.fillRect(0, 0, 1500, 750);
    return canvas.toDataURL('image/png').split(',')[1];
  })()`);
  await injectFile('compose-image', Buffer.from(image, 'base64'), 'image/png', 'sample.png');
  await waitFor(() => exists('.attachment-preview img[src^="data:image/jpeg"]'), 'JPEGへの変換が完了しません');
  assert.equal(await evaluate(`document.querySelector('.attachment-preview img').decode().then(() => document.querySelector('.attachment-preview img').naturalWidth)`), 1024);
  await press('compose-submit');
  let post = (await state()).posts.find((entry) => entry.text.startsWith('テスト投稿'));
  assert(post);
  assert.equal(post.images.length, 1);
  assert.equal(await evaluate(`${dom(byItem(post.id, 'post-star'))}.closest('.post').querySelector('.post-text a').getAttribute('rel')`), 'noopener noreferrer');
  assert.equal(await exists('.post-text img'), false, '投稿のHTMLが実行されない');
  await click(byItem(post.id, 'post-edit'));
  await fill('post-edit-text', '編集した投稿');
  await press('post-edit-save');
  await click(byItem(post.id, 'post-star'));
  post = (await state()).posts.find(({ id }) => id === post.id);
  assert.equal(post.text, '編集した投稿');
  assert.equal(post.starred, true);
  await press('sns-tab-starred');
  assert(await exists(byItem(post.id, 'post-star')));
  await press('sns-tab-images');
  await click(`${test('post-image-item')}[data-item=${JSON.stringify(post.id)}]`);
  assert.equal(await content('#sheet-title'), '画像付き投稿');
  await press('sheet-close');

  await press('nav-bookmarks');
  await press('bm-add');
  const bookmarkUrl = 'https://twitter.com/sample_test/status/1000000000000001234';
  await fill('bm-url', bookmarkUrl);
  await fill('bm-memo', '煙突のあるお店');
  await press('bm-genre-1');
  await press('bm-save');
  const bookmark = (await state()).bookmarks.find(({ url: link }) => link === bookmarkUrl);
  assert.equal(bookmark.title, '@sample_test のポスト');
  await fill('bm-search', '煙突');
  assert.equal(await evaluate(`document.querySelectorAll(${JSON.stringify(test('bm-item'))}).length`), 1);
  assert.match(await content('.bookmark a'), /^x\.com\/sample_test/);
  await press('bm-filter-0');
  assert.equal(await exists(test('bm-item')), false);
  await press('bm-filter-1');
  assert(await exists(test('bm-item')));
  await click(byItem(bookmark.id, 'bm-edit'));
  await fill('bm-title', '保存した目印');
  await press('bm-save');

  await press('nav-diary');
  await press('diary-tab-schedule');
  await press('schedule-add');
  await fill('schedule-title', 'テスト予定');
  await fill('schedule-start', '15:00');
  await fill('schedule-end', '16:00');
  await press('schedule-save');
  const schedule = (await state()).schedule.find(({ title }) => title === 'テスト予定');
  assert.equal(schedule.date, today);
  await click(byItem(schedule.id, 'schedule-edit'));
  await fill('schedule-title', '編集した予定');
  await press('schedule-save');
  await click(byItem(schedule.id, 'schedule-done'));
  assert((await state()).schedule.find(({ id }) => id === schedule.id).done);
  await press('diary-tab-records');
  await press('record-add');
  await fill('record-title', 'テスト記録');
  await fill('record-start', '09:00');
  await press('record-save');
  const record = (await state()).records.find(({ title }) => title === 'テスト記録');
  assert.equal(record.start, '09:00');
  const recordCount = (await state()).records.length;
  await press('record-quick-0');
  assert.equal((await state()).records.length, recordCount + 1);
  await press('diary-tab-diary');
  await press('diary-day-next');
  const tomorrow = await evaluate(`${dom(test('diary-date'))}.value`);
  assert.notEqual(tomorrow, today);
  await fill('diary-text', 'たのしかった、テスト日記。');
  await press('diary-mood-0');
  await press('diary-save');
  assert.equal((await state()).diaries.find(({ date }) => date === tomorrow).mood, '最高');
  await press('diary-tab-health');
  await fill('weight-input', '53.7');
  await press('weight-save');
  assert.equal((await state()).weights.find(({ date }) => date === tomorrow).kg, 53.7);
  assert.match(await content('.weight-value'), /53\.7/);
  await evaluate(`document.querySelectorAll(${JSON.stringify(test('weight-point'))})[13].focus()`);
  assert.match(await content('.weight-tooltip'), /53\.7 kg/);

  await press('nav-money');
  assert(await evaluate(`${dom(test('money-add'))}.getBoundingClientRect().bottom < document.getElementById('navigation').getBoundingClientRect().top`), '記録ボタンがナビゲーションの上に表示される');
  assert(await evaluate(`document.querySelector('.calendar-grid').getBoundingClientRect().bottom < document.getElementById('navigation').getBoundingClientRect().top`), '収支表のカレンダー全体が見える');
  const monthText = await content(test('money-month'));
  await press('money-month-prev');
  assert.notEqual(await content(test('money-month')), monthText);
  await press('money-month-next');
  assert.equal(await content(test('money-month')), monthText);
  await click(`[data-calendar-day="${today}"]`);
  assert.match(await content('#sheet-title'), /の明細/);
  await press('sheet-close');
  for (const [type, amount, category] of [['expense', '1234', '食費'], ['income', '4321', '副収入']]) {
    await press('money-add');
    await press(`money-type-${type}`);
    await fill('money-amount', amount);
    await fill('money-category', category);
    await fill('money-memo', `テスト明細 ${type}`);
    await press('money-save');
    assert((await state()).money.some((entry) => entry.memo === `テスト明細 ${type}` && entry.amount === Number(amount) && entry.type === type && entry.category === category));
  }
  await press('money-tab-history');
  assert(await exists(test('money-history-chart')));
  assert.equal(await evaluate('document.querySelectorAll(".history-table tbody tr").length'), 6);
  await press('money-tab-details');
  assert(await exists(test('money-donut')));
  const manualExpense = (await state()).money.find(({ memo }) => memo === 'テスト明細 expense');
  await evaluate(`(() => {
    const select = ${dom(byItem(manualExpense.id, 'money-item-category'))};
    select.value = '趣味';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  assert.equal((await state()).money.find(({ id }) => id === manualExpense.id).category, '趣味');

  const csv = [
    '摘要,支払金額,ご利用日',
    `"JR, ""電車""","¥1,250",${today.replaceAll('-', '/')}`,
    `"スーパー\n第2売場",980,${today}`,
    `キャッシュバック,-400,${today}`,
    `"JR, ""電車""","¥1,250",${today}`,
    '不正日付,100,2025/02/29',
  ].join('\r\n');
  await press('csv-open');
  assert.match(await evaluate(`${dom(test('csv-sample'))}.href`), /^blob:/);
  await injectFile('csv-input', Buffer.from(csv), 'text/csv', 'test.csv');
  await waitFor(() => exists('td'), '取り込みプレビューが表示されません');
  assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('.csv-columns select'), (item) => item.value)`), ['2', '0', '1']);
  assert.match(await content(test('csv-status')), /取り込み 3件 ・ 重複 1件 ・ エラー 1件/);
  await fill('csv-column-0', '0');
  assert.equal(await evaluate(`${dom(test('csv-import'))}.disabled`), true);
  await fill('csv-column-0', '2');
  await press('csv-header');
  assert.equal(await evaluate(`${dom(test('csv-header'))}.checked`), false);
  await press('csv-header');
  await press('csv-invert');
  assert.match(await content('.csv-preview tbody tr:first-child td:last-child'), /収入・その他/);
  await press('csv-invert');
  await press('csv-import');
  const imported = (await state()).money.filter(({ memo }) => ['JR, "電車"', 'スーパー\n第2売場', 'キャッシュバック'].includes(memo));
  assert.deepEqual(imported.map(({ category, type, amount }) => [category, type, amount]), [['交通', 'expense', 1250], ['食費', 'expense', 980], ['その他', 'income', 400]]);
  await press('csv-open');
  await injectFile('csv-input', Buffer.from(csv), 'text/csv', 'same.csv');
  await waitFor(async () => (await content(test('csv-status')))?.includes('重複 4件'), '再取り込みの重複を検出できません');
  const shiftJis = Buffer.concat([Buffer.from(`${Number(today.slice(5, 7))}/${Number(today.slice(8))},`), Buffer.from([0x95, 0x5c]), Buffer.from(',150\r\n')]);
  await press('csv-header');
  await injectFile('csv-input', shiftJis, 'text/csv', 'shift-jis.csv');
  await waitFor(async () => (await content(test('csv-status')))?.includes('取り込み 1件'), 'Shift_JIS の行を読み込めません');
  assert.match(await content(test('csv-preview')), /表/);
  await press('csv-import');

  await press('nav-home');
  await press('settings-open');
  assert.match(await content('[data-view="settings"]'), /Safariで開く → 共有ボタンをタップ → 「ホーム画面に追加」/);
  const saved = await state();
  assert.equal(await evaluate('Object.keys(localStorage).join()'), 'kotori-note:v1');
  assert.deepEqual(await evaluate('JSON.parse(localStorage.getItem("kotori-note:v1"))'), saved);
  const downloads = join(profile, 'downloads');
  await mkdir(downloads);
  await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
  await press('settings-export');
  let filename;
  await waitFor(async () => Boolean(filename = (await readdir(downloads)).find((name) => /^kotori-note-.*\.json$/.test(name))), 'JSONの書き出しを確認できません');
  const exported = await readFile(join(downloads, filename));
  assert.deepEqual(JSON.parse(exported), saved);
  await press('settings-import');
  await injectFile('settings-file', Buffer.from('{"version": 1}'), 'application/json', 'invalid.json');
  await press('settings-import-submit');
  await waitFor(async () => (await content('#sheet .form-error'))?.includes('JSON'), '設定の不正ファイルが拒否されません');
  assert.deepEqual(await state(), saved);
  const replacement = { ...saved, name: '読み込み確認' };
  await injectFile('settings-file', Buffer.from(JSON.stringify(replacement)), 'application/json', 'exported.json');
  await press('settings-import-submit');
  await waitFor(async () => (await state()).name === replacement.name, 'JSON の置き換えが完了しません');
  assert.deepEqual(await state(), replacement);

  async function reload(expected) {
    await send('Page.reload', { ignoreCache: true });
    await waitFor(() => exists(test('settings-open')), '再読み込み後のホームが表示されません');
    assert.deepEqual(await state(), expected);
  }
  await reload(replacement);
  await press('nav-sns');
  await confirmClick(byItem(post.id, 'post-delete'), /投稿/);
  assert(!(await state()).posts.some(({ id }) => id === post.id));
  await press('nav-bookmarks');
  await confirmClick(byItem(bookmark.id, 'bm-delete'), /ブックマーク/);
  assert(!(await state()).bookmarks.some(({ id }) => id === bookmark.id));
  await press('nav-diary');
  await confirmClick(byItem(record.id, 'record-delete'), /記録/);
  assert(!(await state()).records.some(({ id }) => id === record.id));
  await press('diary-tab-schedule');
  await confirmClick(byItem(schedule.id, 'schedule-delete'), /予定/);
  assert(!(await state()).schedule.some(({ id }) => id === schedule.id));
  await press('diary-tab-diary');
  await confirmClick(byItem(tomorrow, 'diary-delete'), /日記/);
  assert(!(await state()).diaries.some(({ date }) => date === tomorrow));
  await press('diary-tab-health');
  await confirmClick(byItem(tomorrow, 'weight-delete'), /体重/);
  assert(!(await state()).weights.some(({ date }) => date === tomorrow));
  await press('nav-money');
  await press('money-tab-details');
  for (const entry of replacement.money.filter(({ memo }) => memo.startsWith('テスト明細'))) {
    await confirmClick(byItem(entry.id, 'money-delete'), /明細/);
    assert(!(await state()).money.some(({ id }) => id === entry.id));
  }
  await reload(await state());

  await press('settings-open');
  await confirmClick(test('settings-clear'), /すべて削除/);
  const clear = await state();
  assert.equal(clear.sample, false);
  assert.equal(Object.values(clear).filter(Array.isArray).every((items) => items.length === 0), true);
  await confirmClick(test('settings-reset'), /サンプルデータ/);
  const restored = await state();
  assert(restored.sample && restored.sampleBanner && restored.weights.length === 14);
  assert.deepEqual(restored.schedule.map(({ title }) => title), initial.schedule.map(({ title }) => title));
  assert.equal(restored.name, initial.name);
  assert.equal(restored.bookmarks.length, initial.bookmarks.length);
  assert.equal(restored.money.length, initial.money.length);
  assert.equal(await evaluate(`(() => { const copy = window.__hub.state(); copy.posts.length = 0; return window.__hub.state().posts.length; })()`), initial.posts.length);
  await press('nav-home');

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const layout = await evaluate(`(() => {
    const { left, width } = document.getElementById('app').getBoundingClientRect();
    const nav = document.getElementById('navigation').getBoundingClientRect();
    const { clientWidth, scrollWidth } = document.documentElement;
    return { left, width, navLeft: nav.left, navBottom: nav.bottom, clientWidth, scrollWidth, viewport: innerWidth };
  })()`);
  assert.equal(layout.viewport, 1280);
  assert.equal(layout.scrollWidth, layout.clientWidth, 'デスクトップで横にはみ出さない');
  assert.equal(layout.width, 472);
  assert.equal(layout.left, (layout.clientWidth - layout.width) / 2, 'スクロールバーを除いた中央に配置する');
  assert.equal(layout.navLeft, layout.left);
  assert.equal(layout.navBottom, 720);
  const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('storage disabled', 'SecurityError'); } });` });
  await send('Page.reload');
  await waitFor(() => exists('.storage-warning'), '一時保存への切り替え案内が出ません');
  assert((await state()).sample);
  await press('char-name');
  await fill('char-name-input', '一時保存');
  await press('char-name-save');
  assert.equal((await state()).name, '一時保存');

  assert.deepEqual(errors, [], 'ブラウザーのコンソールエラー');
  assert.deepEqual(requests, [], '外部へのHTTP通信');
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  // Windows の AdGuard が HTTP ページに挿入するローカルの補助リクエストを遮断する。
  const adGuard = 'http://local.adguard.org/';
  await send('Network.setBlockedURLs', { urls: [`${adGuard}*`] });
  const pwa = await servePwa(shell);
  try {
    await send('Page.navigate', { url: pwa.url });
    await waitFor(() => evaluate('Boolean(navigator.serviceWorker?.controller && window.__hub)'), 'Service Worker が有効になりません');
    assert.equal(await evaluate('navigator.serviceWorker.ready.then((registration) => registration.scope)'), pwa.url);
    assert.equal(await evaluate('document.querySelector("link[rel=manifest]").href'), `${pwa.url}manifest.webmanifest`);
    const result = await send('Page.getAppManifest');
    assert.equal(result.url, `${pwa.url}manifest.webmanifest`);
    assert.deepEqual(result.errors, []);
    await press('char-name');
    await fill('char-name-input', 'オフラインのことり');
    await press('char-name-save');
  } finally {
    await pwa.close();
  }
  // The query URL is absent from the cache and exercises the navigation fallback.
  for (const offlineUrl of [pwa.url, `${pwa.url}?offline=1`]) {
    await send('Page.navigate', { url: offlineUrl });
    await waitFor(() => evaluate(`location.href === ${JSON.stringify(offlineUrl)} && Boolean(window.__hub)`), 'オフラインの再起動に失敗しました');
    assert.equal((await state()).name, 'オフラインのことり');
    assert.match(await evaluate('getComputedStyle(document.querySelector("#navigation")).position'), /^fixed$/);
  }
  assert.deepEqual(errors, [], 'PWAのコンソールエラー');
  assert.deepEqual(requests.filter((url) => !url.startsWith(adGuard) && new URL(url).origin !== new URL(pwa.url).origin), [], '外部へのHTTP通信');
  console.log('PWAファイル、サブパス配信とオフラインの再起動、375×667・390×844・430×932と1280×720の表示、全タブの編集・削除、再読み込み、CSV・JSON、初期化、一時保存、コンソールと通信を確認しました。');
}

const shell = await checkPwaFiles();
assert(existsSync(executable), `ローカルの Edge が見つかりません: ${executable}`);
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(root, '.kotori-note-test-'));
try {
  const browser = await openBrowser(profile);
  try { await playtest(browser, profile, shell); } finally { await browser.close(); }
} finally {
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
}
