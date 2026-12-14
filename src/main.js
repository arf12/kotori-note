import { canPersist, empty, getData, iso, replace, seed, setToday, validData } from './data.js';
import { $, all, button, download, error, icon, iconButton, on, submit } from './ui.js';
import { renderHome, tickHome } from './home.js';
import { renderBookmarks, renderSNS } from './social.js';
import { renderDiary } from './diary.js';
import { renderMoney } from './money.js';

const tabs = [
  ['home', 'ホーム'], ['sns', 'SNS'], ['bookmarks', 'ブックマーク'], ['diary', '日記'], ['money', '家計簿'],
];
const screen = $('#screen');
const dialog = $('#sheet');
const view = {
  page: 'home', day: iso(), month: iso().slice(0, 7), diaryTab: 'records', snsTab: 'posts',
  moneyTab: 'summary', bookmarkGenre: 'all', bookmarkSearch: '', expression: 0, speech: '',
};
const renderers = {
  home: renderHome, sns: renderSNS, bookmarks: renderBookmarks, diary: renderDiary, money: renderMoney, settings: settings,
};
let noticeTimer;
let sheetTrigger;

function notify(message) {
  const notice = $('#notice');
  notice.textContent = message;
  notice.classList.add('show');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => notice.classList.remove('show'), 2400);
}
function sheet(title, content) {
  const open = dialog.open;
  if (!open) sheetTrigger = document.activeElement;
  dialog.innerHTML = `<div class="sheet-handle"></div><header class="sheet-header"><h2 id="sheet-title">${title}</h2>${iconButton('close', '閉じる', 'sheet-close', 'autofocus')}</header><div class="sheet-body">${content}</div>`;
  on('[data-testid="sheet-close"]', 'click', closeSheet, dialog);
  dialog.scrollTop = 0;
  if (!open) dialog.showModal();
  else $('[data-testid="sheet-close"]', dialog).focus();
  return dialog;
}
function closeSheet() {
  dialog.close();
}
dialog.addEventListener('click', (event) => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientY < rect.top || event.clientX < rect.left || event.clientX > rect.right)) closeSheet();
});
dialog.addEventListener('close', () => {
  if (!dialog.open && sheetTrigger?.isConnected) sheetTrigger.focus({ preventScroll: true });
});
function selectTab(page) {
  if (dialog.open) closeSheet();
  clearTimeout(noticeTimer);
  $('#notice').classList.remove('show');
  view.page = page;
  view.editPost = undefined;
  view.speech = '';
  render(true);
  screen.focus({ preventScroll: true });
}
function render(resetScroll = false) {
  const active = document.activeElement;
  const test = screen.contains(active) ? active.dataset.testid : '';
  const id = test && active.closest('[data-item]')?.dataset.item;
  const masthead = $('#masthead');
  masthead.innerHTML = `<div class="masthead-inner"><button class="brand" type="button" data-testid="brand-home" aria-label="ことりノート ホーム"><span class="brand-mark">${icon('logo', 23)}</span><span>ことりノート</span></button>${view.page === 'home' ? iconButton('settings', '設定', 'settings-open') : view.page === 'settings' ? iconButton('home', 'ホームに戻る', 'settings-back') : ''}</div>`;
  on('[data-testid="brand-home"]', 'click', () => selectTab('home'), masthead);
  on('[data-testid="settings-open"]', 'click', () => selectTab('settings'), masthead);
  on('[data-testid="settings-back"]', 'click', () => selectTab('home'), masthead);
  const navigation = $('#navigation');
  if (!navigation.childElementCount) {
    navigation.innerHTML = tabs.map(([key, label]) => button(`<span class="nav-glyph">${icon(key, 20)}</span><span>${label}</span>`, `nav-${key}`, 'nav-button', `data-page="${key}"`)).join('');
    all('button', navigation).forEach((item) => item.addEventListener('click', () => selectTab(item.dataset.page)));
  }
  all('button', navigation).forEach((item) => {
    if (view.page === item.dataset.page) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  screen.innerHTML = `${canPersist() ? '' : '<div class="storage-warning" role="status">ブラウザーに保存できません。変更はこの画面を開いている間だけ保持します。</div>'}<div class="screen-content${resetScroll ? ' enter' : ''}" data-view="${view.page}"></div>`;
  renderers[view.page]($('.screen-content', screen), context);
  if (resetScroll) window.scrollTo({ top: 0, behavior: 'instant' });
  else if (test && !dialog.open) {
    all('[data-testid]', screen).find((item) => item.dataset.testid === test && (!id || item.closest('[data-item]')?.dataset.item === id))
      ?.focus({ preventScroll: true });
  }
}
function save(message) {
  replace(getData());
  view.speech = '';
  render();
  if (message) notify(message);
}
function reset() {
  replace(seed());
  view.day = iso();
  view.month = iso().slice(0, 7);
  view.bookmarkGenre = 'all';
  view.bookmarkSearch = '';
  view.editPost = undefined;
  view.speech = '';
  view.expression = 0;
  render();
}
function settings(root) {
  root.innerHTML = `<div class="page-title"><h1>設定</h1></div>
    <div class="stack">
    <section class="card settings-card"><h2>データ管理</h2>
    <p class="muted">記録はこのブラウザーに保存されます。JSONで書き出して、あとから読み込めます。</p>
    ${button(`${icon('download')}データを書き出す`, 'settings-export')}
    ${button(`${icon('upload')}データを読み込む`, 'settings-import')}
    ${button(`${icon('refresh')}サンプルデータに戻す`, 'settings-reset')}
    ${button(`${icon('trash')}全データ削除`, 'settings-clear', 'button danger')}</section>
    <section class="card settings-card"><h2>スマホのホーム画面に追加する</h2>
    <p class="muted">iPhoneのSafariで開く → 共有ボタンをタップ → 「ホーム画面に追加」を選ぶ</p></section>
    </div>`;
  on('[data-testid="settings-export"]', 'click', () => download(JSON.stringify(getData(), null, 2), 'application/json', `kotori-note-${iso()}.json`), root);
  on('[data-testid="settings-import"]', 'click', () => {
    const panel = sheet('データを読み込む', `<form><label>ことりノートのJSONファイル<input type="file" required accept=".json,application/json" data-testid="settings-file"></label><p class="muted">読み込むと現在のデータが置き換わります。</p><p class="form-error" role="alert"></p>${submit('置き換える', 'settings-import-submit')}</form>`);
    on('form', 'submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      try {
        const file = $('input', form).files[0];
        const value = JSON.parse(await file.text());
        if (!form.isConnected || !dialog.open) return;
        if (!validData(value)) throw new Error('形式が一致しません');
        replace(value);
        view.speech = '';
        closeSheet();
        render();
        notify('データを読み込みました');
      } catch {
        if (form.isConnected && dialog.open) error('書き出した形式のJSONファイルを選んでください。', form);
      }
    }, panel);
  }, root);
  on('[data-testid="settings-reset"]', 'click', () => {
    if (!confirm('現在の記録をサンプルデータに置き換えますか？')) return;
    reset();
    notify('サンプルデータに戻しました');
  }, root);
  on('[data-testid="settings-clear"]', 'click', () => {
    if (!confirm('保存した投稿や記録をすべて削除しますか？')) return;
    replace(empty());
    view.speech = '';
    render();
    notify('すべての記録を削除しました');
  }, root);
}

const context = { view, render, save, sheet, closeSheet, notify, selectTab };
window.__hub = {
  state: () => JSON.parse(JSON.stringify(getData())),
  reset,
  setToday(day) {
    setToday(day);
    view.day = iso();
    view.month = iso().slice(0, 7);
    view.speech = '';
    render();
  },
};
render();
let lastDay = iso();
setInterval(() => {
  if (lastDay !== iso()) {
    if (view.day === lastDay) view.day = iso();
    if (view.month === lastDay.slice(0, 7)) view.month = iso().slice(0, 7);
    lastDay = iso();
    view.speech = '';
    if (!dialog.open && view.page === 'home') render();
  }
  if (view.page === 'home') tickHome(screen);
}, 1000);

if (location.protocol === 'http:' || location.protocol === 'https:') {
  // Browsers can only fetch the manifest from a web origin.
  document.head.append($('#pwa-manifest').content.cloneNode(true));
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }, { once: true });
  }
}
