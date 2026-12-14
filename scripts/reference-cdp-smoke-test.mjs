import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const url = new URL('../index.html?seed=123', import.meta.url).href;
const output = join(root, 'screenshots', 'start.png');
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const executable = process.env.PAPER_TOWN_BROWSER || (existsSync(edge) ? edge : undefined);
const flags = [
  '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
  '--disable-sync', '--disable-extensions', '--disable-component-update',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox',
];

for (const file of ['src/main.js', 'src/world.js', 'src/audio.js', 'game.js']) {
  const check = spawnSync(process.execPath, ['--check', join(root, file)], { stdio: 'inherit' });
  assert.equal(check.status, 0, `${file} の構文検査`);
}
await mkdir(join(root, 'screenshots'), { recursive: true });

async function openBrowser(profile) {
  let playwright;
  try {
    playwright = await import('playwright-core');
  } catch (error) {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  }
  if (playwright) {
    const browser = await playwright.chromium.launch({ executablePath: executable, args: flags });
    const page = await browser.newPage();
    const session = await page.context().newCDPSession(page);
    return {
      send: (method, params) => session.send(method, params),
      on: (method, callback) => session.on(method, callback),
      close: () => browser.close(),
    };
  }
  if (!executable) throw new Error('ローカルの Edge が見つかりません');

  // Chromium's debugging pipe is local and needs no port or extra package.
  const browser = spawn(executable, [
    ...flags, '--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank',
  ], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
  const pending = new Map();
  const listeners = new Map();
  let id = 0;
  let stderr = '';
  let buffer = '';

  function fail(error) {
    for (const response of pending.values()) response.reject(error);
    pending.clear();
  }
  browser.on('error', fail);
  browser.on('exit', (code) => fail(new Error(`ブラウザーが終了しました (${code}) ${stderr.trim().slice(-600)}`)));
  browser.stderr.on('data', (chunk) => { stderr = (stderr + chunk).slice(-1200); });
  browser.stdio[3].on('error', fail);
  browser.stdio[4].on('error', fail);
  browser.stdio[4].setEncoding('utf8');
  browser.stdio[4].on('data', (chunk) => {
    buffer += chunk;
    let delimiter = buffer.indexOf('\0');
    while (delimiter !== -1) {
      const message = JSON.parse(buffer.slice(0, delimiter));
      buffer = buffer.slice(delimiter + 1);
      if (message.id && pending.has(message.id)) {
        const { resolve, reject } = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result);
      } else if (message.method && listeners.has(message.method)) {
        listeners.get(message.method)(message.params);
      }
      delimiter = buffer.indexOf('\0');
    }
  });

  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const messageId = ++id;
      const deadline = setTimeout(() => {
        pending.delete(messageId);
        reject(new Error(`${method} の応答がありません ${stderr.trim().slice(-600)}`));
      }, 9000);
      pending.set(messageId, {
        resolve(result) { clearTimeout(deadline); resolve(result); },
        reject(error) { clearTimeout(deadline); reject(error); },
      });
      browser.stdio[3].write(JSON.stringify({ id: messageId, method, params, sessionId }) + '\0');
    });
  }

  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId);
    return {
      send: (method, params) => send(method, params, sessionId),
      on: (method, callback) => listeners.set(method, callback),
      close: () => browser.kill(),
    };
  } catch (error) {
    browser.kill();
    throw error;
  }
}

async function playtest({ send, on }) {
  const errors = [];
  on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
    errors.push(exceptionDetails.exception?.description || exceptionDetails.text);
  });
  on('Runtime.consoleAPICalled', ({ type, args }) => {
    if (type === 'error' || type === 'assert') errors.push(args.map((arg) => arg.description || arg.value).join(' '));
  });
  on('Log.entryAdded', ({ entry }) => {
    if (entry.level === 'error') errors.push(entry.text);
  });
  await Promise.all([send('Runtime.enable'), send('Log.enable'), send('Page.enable')]);

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    assert(!result.exceptionDetails, result.exceptionDetails?.exception?.description || result.exceptionDetails?.text);
    return result.result.value;
  }

  async function waitFor(expression, message) {
    for (let attempt = 0; attempt < 24; attempt += 1) {
      if (await evaluate(expression)) return;
      await pause(160);
    }
    assert.fail(`${message} ${errors.join('\n')}`);
  }

  async function keyboard(type, code, key, windowsVirtualKeyCode) {
    await send('Input.dispatchKeyEvent', { type, code, key, windowsVirtualKeyCode });
  }

  async function center(id) {
    return evaluate(`(() => {
      const bounds = document.getElementById('${id}').getBoundingClientRect();
      return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
    })()`);
  }

  async function click(id) {
    const point = { ...await center(id), button: 'left', clickCount: 1 };
    await send('Input.dispatchMouseEvent', { ...point, type: 'mousePressed' });
    await send('Input.dispatchMouseEvent', { ...point, type: 'mouseReleased' });
  }

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const load = await send('Page.navigate', { url });
  assert(!load.errorText, load.errorText);
  await waitFor('Boolean(window.__paperTown)', 'ゲームが起動しませんでした');
  const screenshot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(output, Buffer.from(screenshot.data, 'base64'));

  await click('start');
  await keyboard('keyDown', 'KeyW', 'w', 87);
  await waitFor('window.__paperTown.state().progress > 0.006', 'キーボードで進めませんでした');
  await keyboard('keyUp', 'KeyW', 'w', 87);
  const initialProgress = await evaluate('window.__paperTown.state().progress');
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 300, y: 350, button: 'left', buttons: 1, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 824, y: 350, buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 824, y: 350, button: 'left', clickCount: 1 });
  await keyboard('keyDown', 'KeyS', 's', 83);
  await waitFor(`window.__paperTown.state().progress > ${initialProgress + 0.004}`, 'マウスドラッグで移動の向きが反転しませんでした');
  await keyboard('keyUp', 'KeyS', 's', 83);
  assert.equal(await evaluate('window.__paperTown.takePhoto()'), false);
  await keyboard('keyDown', 'KeyM', 'm', 77);
  await keyboard('keyUp', 'KeyM', 'm', 77);
  assert.equal(await evaluate("document.getElementById('mute').getAttribute('aria-pressed')"), 'true');

  for (let i = 0; i < 5; i += 1) {
    assert.equal(await evaluate(`window.__paperTown.teleportToSpot(${i})`), true);
    if (i === 0) {
      await keyboard('keyDown', 'Space', ' ', 32);
      await keyboard('keyUp', 'Space', ' ', 32);
    } else {
      assert.equal(await evaluate('window.__paperTown.takePhoto()'), true);
    }
    assert.equal(await evaluate('window.__paperTown.state().photos'), i + 1);
    assert.equal(await evaluate('window.__paperTown.takePhoto()'), false);
  }
  assert.equal(await evaluate('window.__paperTown.teleportToGoal()'), true);
  assert.equal(await evaluate('window.__paperTown.state().finished'), true);
  assert.equal(await evaluate("document.querySelectorAll('#photos figure').length"), 5);
  assert.equal(await evaluate(`(async () => {
    const image = document.querySelector('#photos img');
    await image.decode();
    const probe = document.createElement('canvas');
    probe.width = 80;
    probe.height = 60;
    const context = probe.getContext('2d');
    context.drawImage(image, 0, 0, 80, 60);
    const pixels = context.getImageData(8, 8, 64, 44).data;
    const colors = new Set();
    for (let i = 0; i < pixels.length; i += 4) colors.add(pixels[i] + 256 * pixels[i + 1] + 65536 * pixels[i + 2]);
    return colors.size > 100 && context.getImageData(2, 2, 1, 1).data[0] > 245;
  })()`), true, '写真に白い枠と描画内容が必要です');

  await click('restart');
  assert.equal(await evaluate('window.__paperTown.state().photos'), 0);
  assert.equal(await evaluate('window.__paperTown.state().finished'), false);

  async function touch(id) {
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await center(id)] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await send('Page.navigate', { url: url + '&device=phone' });
  await waitFor("location.search.includes('device=phone') && innerWidth === 390 && Boolean(window.__paperTown)",
    'スマートフォン幅でゲームが起動しませんでした');
  await touch('start');
  await waitFor("!document.getElementById('hud').hidden", 'タッチでゲームを開始できませんでした');
  assert.equal(await evaluate(`['hud', 'shutter', 'mute'].every((id) => {
    const bounds = document.getElementById(id).getBoundingClientRect();
    return bounds.width > 0 && bounds.right <= innerWidth && bounds.bottom <= innerHeight;
  })`), true, 'スマートフォン幅で操作ボタンが画面外に出ています');

  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 82, y: 690 }] });
  await waitFor("!document.getElementById('joystick').hidden", 'タッチでジョイスティックが開きませんでした');
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 82, y: 641 }] });
  await waitFor('window.__paperTown.state().progress > 0.006', 'タッチで進めませんでした');
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await evaluate('window.__paperTown.teleportToSpot(0)');
  await touch('shutter');
  assert.equal(await evaluate('window.__paperTown.state().photos'), 1);
  assert.deepEqual(errors, [], 'ブラウザーのコンソールエラー');
  console.log(`起動、キーボード、マウス視点、消音、撮影5枚、ゴール、再開、タッチ移動と撮影を確認しました。\n${output}`);
}

const profile = await mkdtemp(join(tmpdir(), 'paper-town-'));
try {
  let browser;
  try {
    browser = await openBrowser(profile);
  } catch (error) {
    console.warn(`ブラウザー自動操作を開始できませんでした。 ${error.message}`);
    if (!executable) throw error;
    const capture = spawnSync(executable, [
      ...flags, '--headless=new', '--window-size=1280,720', `--user-data-dir=${profile}`,
      `--screenshot=${output}`, url,
    ], { windowsHide: true, timeout: 20000, encoding: 'utf8' });
    assert(capture.status === 0 && existsSync(output), capture.error?.message || capture.stderr || '画像を保存できませんでした');
    console.log(`構文検査と起動画面の保存が完了しました。ブラウザー操作とコンソールは未確認です。\n${output}`);
  }
  if (browser) {
    try {
      await playtest(browser);
    } finally {
      await browser.close();
    }
  }
} finally {
  await rm(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 150 }).catch(() => {});
}
