import { genres, getData, httpUrl, now, relative, uid } from './data.js';
import { character, imageTag } from './art.js';
import { $, all, attachImage, button, choices, emptyState, error, esc, icon, iconButton, on, submit } from './ui.js';

const avatar = () => `<span class="avatar">${character(0, true)}</span>`;
const formError = '<p class="form-error" role="alert"></p>';
function linkedText(text) {
  const matches = text.matchAll(/https?:\/\/[^\s<>"'、。）」』【】！？]+/gi);
  let html = '';
  let cursor = 0;
  for (const match of matches) {
    let url = match[0].replace(/[.,!?;:]+$/, '');
    while (url.endsWith(')') && (url.match(/\)/g)?.length ?? 0) > (url.match(/\(/g)?.length ?? 0)) url = url.slice(0, -1);
    html += esc(text.slice(cursor, match.index));
    html += httpUrl(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>` : esc(url);
    cursor = match.index + url.length;
  }
  return html + esc(text.slice(cursor));
}

function attachmentFields(prefix, multiple) {
  return `<label class="file-field">${icon('image', 18)}<span>${multiple ? '画像を添付（最大4枚）' : '画像を添付（任意）'}</span>
    <input type="file" accept="image/*" ${multiple ? 'multiple' : ''} data-testid="${prefix}-image"></label>
    <div class="attachment-preview" data-testid="${prefix}-preview"></div>${formError}`;
}
function attachments(form, prefix, max, initial = []) {
  const items = [...initial];
  const preview = $(`[data-testid="${prefix}-preview"]`, form);
  const input = $(`[data-testid="${prefix}-image"]`, form);
  const save = $('[type="submit"]', form);
  function render() {
    preview.innerHTML = items.map((image, index) => `<div>${imageTag(image, `添付画像 ${index + 1}`)}
      ${iconButton('close', `添付画像 ${index + 1} を外す`, `${prefix}-image-remove`, `data-index="${index}"`)}</div>`).join('');
    all('[data-index]', preview).forEach((item) => item.addEventListener('click', () => {
      items.splice(Number(item.dataset.index), 1);
      render();
    }));
  }
  input.addEventListener('change', async () => {
    const files = [...input.files];
    input.value = '';
    if (!files.length) return;
    error('', form);
    if (max > 1 && items.length + files.length > max) {
      error('画像は4枚まで添付できます。', form);
      return;
    }
    input.disabled = true;
    save.disabled = true;
    try {
      const images = await Promise.all(files.map(attachImage));
      if (max === 1) items.splice(0, items.length, ...images);
      else items.push(...images);
      render();
    } catch (failure) {
      error(failure.message, form);
    } finally {
      input.disabled = false;
      save.disabled = false;
    }
  });
  render();
  return items;
}

function compose(ctx, data) {
  const panel = ctx.sheet('新しい投稿', `<form>
    <div class="profile-row">${avatar()}<div><strong>${esc(data.name)}</strong><small>@kotori_note</small></div></div>
    <label>本文<textarea name="text" data-testid="compose-text" maxlength="500" rows="5" placeholder="いまの気分を、ひとこと。"></textarea></label>
    <output class="counter" data-testid="compose-count">0 / 500</output>
    ${attachmentFields('compose', true)}
    ${submit('投稿する', 'compose-submit')}
  </form>`);
  const form = $('form', panel);
  const images = attachments(form, 'compose', 4);
  on('textarea', 'input', (event) => { $('.counter', form).textContent = `${event.target.value.length} / 500`; }, form);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = new FormData(form).get('text').trim();
    if (!text && !images.length) { error('本文か画像を追加してください。', form); return; }
    data.posts.push({ id: uid(), text, images, starred: false, createdAt: +now() });
    ctx.view.snsTab = 'posts';
    ctx.closeSheet();
    ctx.save('投稿しました');
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}
function postCard(post, displayName, editing) {
  return `<article class="card post" data-testid="post-item" data-item="${esc(post.id)}">
    <header class="post-header">${avatar()}<div class="post-author"><strong>${esc(displayName)}</strong><small>@kotori_note</small></div><time>${relative(post.createdAt)}</time></header>
    ${editing ? `<form class="edit-post"><label>投稿を編集<textarea name="text" maxlength="500" rows="4" data-testid="post-edit-text">${esc(post.text)}</textarea></label>${formError}
      <div class="form-actions">${button('キャンセル', 'post-edit-cancel')}${submit('保存する', 'post-edit-save')}</div></form>` : post.text ? `<p class="post-text">${linkedText(post.text)}</p>` : ''}
    ${post.images.length ? `<div class="post-images images-${post.images.length}">${post.images.map((image, index) => imageTag(image, `投稿画像 ${index + 1}`)).join('')}</div>` : ''}
    ${editing ? '' : `<footer class="post-actions">
      ${button(`${icon('star', 18)}<span>いいね ${Number(post.starred)}</span>`, 'post-star', `text-button star${post.starred ? ' starred' : ''}`, `aria-pressed="${post.starred}"`)}
      ${iconButton('pencil', '投稿を編集', 'post-edit')}${iconButton('trash', '投稿を削除', 'post-delete')}
    </footer>`}
  </article>`;
}
export function renderSNS(root, ctx) {
  const data = getData();
  const tab = ctx.view.snsTab;
  const posts = [...data.posts].sort((a, b) => b.createdAt - a.createdAt);
  const visible = posts.filter((entry) => tab === 'images' ? entry.images.length : tab === 'starred' ? entry.starred : true);
  root.innerHTML = `<div class="page-title"><h1>マイSNS</h1></div>
    <div class="card profile profile-row">${avatar()}<div><strong>${esc(data.name)}</strong><small>@kotori_note</small></div><span class="profile-total">${posts.length} 投稿</span></div>
    ${choices('SNSの表示', 'sns-tab-', [['posts', '投稿'], ['images', '画像'], ['starred', 'いいね']], tab)}
    ${!visible.length ? emptyState(tab === 'images' ? 'まだ写真はないよ。' : tab === 'starred' ? 'お気に入りの投稿に星をつけよう。' : '最初のひとことを、ここに。', 'sns')
      : tab === 'images' ? `<div class="gallery">${visible.map((post) => button(imageTag(post.images[0], post.text || '投稿画像'), 'post-image-item', 'gallery-item', `data-item="${esc(post.id)}" aria-label="画像付き投稿を表示"`)).join('')}</div>`
        : `<div class="stack">${visible.map((post) => postCard(post, data.name, ctx.view.editPost === post.id)).join('')}</div>`}
    ${button(`${icon('pencil', 21)}<span>投稿する</span>`, 'compose-open', 'fab', 'aria-label="新しい投稿"')}`;
  all('[data-value]', root).forEach((item) => item.addEventListener('click', () => {
    ctx.view.snsTab = item.dataset.value;
    ctx.view.editPost = undefined;
    ctx.render();
  }));
  on('[data-testid="compose-open"]', 'click', () => compose(ctx, data), root);
  all('.gallery-item', root).forEach((item) => item.addEventListener('click', () => {
    const post = posts.find((entry) => entry.id === item.dataset.item);
    const panel = ctx.sheet('画像付き投稿', postCard(post, data.name, false));
    bindPost($('.post', panel), post, data, ctx, true);
  }));
  all('.post', root).forEach((item) => bindPost(item, posts.find((entry) => entry.id === item.dataset.item), data, ctx));
}
function bindPost(item, post, data, ctx, inSheet = false) {
  on('[data-testid="post-delete"]', 'click', () => {
    if (!confirm('この投稿を削除しますか？')) return;
    data.posts = data.posts.filter((entry) => entry.id !== post.id);
    if (inSheet) ctx.closeSheet();
    ctx.save('投稿を削除しました');
  }, item);
  on('[data-testid="post-star"]', 'click', () => {
    post.starred = !post.starred;
    if (inSheet) {
      const star = $('[data-testid="post-star"]', item);
      star.setAttribute('aria-pressed', post.starred);
      star.classList.toggle('starred', post.starred);
      $('span', star).textContent = `いいね ${Number(post.starred)}`;
    }
    ctx.save();
  }, item);
  on('[data-testid="post-edit"]', 'click', () => {
    if (inSheet) { ctx.closeSheet(); ctx.view.snsTab = 'posts'; }
    ctx.view.editPost = post.id;
    ctx.render();
    $('[data-testid="post-edit-text"]')?.focus();
  }, item);
  on('[data-testid="post-edit-cancel"]', 'click', () => {
    ctx.view.editPost = undefined;
    ctx.render();
    all('[data-item]').find((entry) => entry.dataset.item === post.id)?.querySelector('[data-testid="post-edit"]')?.focus();
  }, item);
  on('form', 'submit', (event) => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get('text').trim();
    if (!text && !post.images.length) { error('本文を入力してください。', item); return; }
    post.text = text;
    ctx.view.editPost = undefined;
    ctx.save('投稿を更新しました');
  }, item);
}

function bookmarkTitle(url) {
  const segments = url.pathname.split('/').filter(Boolean);
  if (/^(?:www\.|mobile\.)?(x|twitter)\.com$/i.test(url.hostname)
    && /^[a-z0-9_]+$/i.test(segments[0] || '') && segments[1] === 'status') return `@${segments[0]} のポスト`;
  return url.hostname.slice(0, 120);
}
function bookmarkDialog(ctx, data, item) {
  const panel = ctx.sheet(item ? 'ブックマークを編集' : 'ブックマークを追加', `<form>
    <label>URL<input type="url" name="url" data-testid="bm-url" required maxlength="2048" placeholder="https://x.com/…" value="${esc(item?.url)}"></label>
    <label>タイトル（任意）<input name="title" data-testid="bm-title" maxlength="120" value="${esc(item?.title)}"></label>
    <label>メモ<textarea name="memo" data-testid="bm-memo" rows="3" maxlength="1000">${esc(item?.memo)}</textarea></label>
    <fieldset><legend>ジャンル</legend><div class="chips radio-chips">${genres.map((label, index) => `<label><input type="radio" name="genre" value="${label}" data-testid="bm-genre-${index}" ${label === (item?.genre || genres[0]) ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div></fieldset>
    ${attachmentFields('bm', false)}
    ${submit('保存する', 'bm-save')}
  </form>`);
  const form = $('form', panel);
  const images = attachments(form, 'bm', 1, item?.image ? [item.image] : []);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const url = fields.get('url').trim();
    const parsed = httpUrl(url);
    if (!parsed) { error('http:// または https:// で始まるURLを入力してください。', form); return; }
    const values = { url, title: fields.get('title').trim() || bookmarkTitle(parsed), memo: fields.get('memo').trim(), genre: fields.get('genre'), image: images[0] || '' };
    if (item) Object.assign(item, values);
    else {
      data.bookmarks.push({ id: uid(), ...values, createdAt: +now() });
      ctx.view.bookmarkGenre = 'all';
      ctx.view.bookmarkSearch = '';
    }
    ctx.closeSheet();
    ctx.save(item ? 'ブックマークを更新しました' : 'ブックマークを追加しました');
  });
}

function bookmarkCard(item) {
  const display = httpUrl(item.url);
  if (/^(?:www\.|mobile\.)?twitter\.com$/i.test(display.hostname)) display.hostname = 'x.com';
  const url = display.href.replace(/^https?:\/\//i, '');
  const when = relative(item.createdAt);
  return `<article class="card bookmark${item.image ? ' with-image' : ''}" data-testid="bm-item" data-item="${esc(item.id)}">
    ${item.image ? `<div class="bookmark-image">${imageTag(item.image, 'ブックマークの添付画像')}</div>` : ''}
    <div class="bookmark-content"><div class="bookmark-top"><span class="pill genre-${genres.indexOf(item.genre)}">${item.genre}</span><time>${when}${when === 'たった今' ? '保存' : 'に保存'}</time></div>
      <h2>${esc(item.title)}</h2><a href="${esc(item.url)}" title="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url.length > 38 ? `${url.slice(0, 35)}…` : url)}${icon('external', 13)}</a>
      ${item.memo ? `<p>${esc(item.memo)}</p>` : ''}
      <footer>${iconButton('pencil', 'ブックマークを編集', 'bm-edit')}${iconButton('trash', 'ブックマークを削除', 'bm-delete')}</footer>
    </div>
  </article>`;
}
export function renderBookmarks(root, ctx) {
  const data = getData();
  const counts = genres.map((genre) => data.bookmarks.filter((entry) => entry.genre === genre).length);
  const filters = [['all', `すべて <span>${data.bookmarks.length}</span>`], ...genres.map((genre, index) => [String(index), `${genre} <span>${counts[index]}</span>`])];
  root.innerHTML = `<div class="page-title"><div><h1>ブックマーク</h1><p class="muted">${data.bookmarks.length}件を保存</p></div>${button(`${icon('plus', 17)}追加する`, 'bm-add', 'button primary compact')}</div>
    <label class="search-field">${icon('search', 19)}<input type="search" aria-label="ブックマークを検索" placeholder="タイトル・URL・メモを検索" data-testid="bm-search" value="${esc(ctx.view.bookmarkSearch)}"></label>
    ${choices('ブックマークのジャンル', 'bm-filter-', filters, ctx.view.bookmarkGenre, 'chips filter-chips')}
    <div class="stack" data-testid="bm-list"></div>`;
  const list = $('[data-testid="bm-list"]', root);
  function renderList() {
    const query = ctx.view.bookmarkSearch.trim().toLowerCase();
    const visible = [...data.bookmarks].filter((entry) => (
      (ctx.view.bookmarkGenre === 'all' || genres[Number(ctx.view.bookmarkGenre)] === entry.genre)
      && [entry.title, entry.url, entry.url.replace(/twitter\.com/i, 'x.com'), entry.memo].some((field) => field.toLowerCase().includes(query))
    )).sort((a, b) => b.createdAt - a.createdAt);
    list.innerHTML = visible.length ? visible.map(bookmarkCard).join('') : emptyState(query ? '一致するブックマークはなかったよ。' : '気になるポストを保存しよう。', 'bookmarks');
    all('.bookmark', list).forEach((card) => {
      const item = visible.find((entry) => entry.id === card.dataset.item);
      on('[data-testid="bm-edit"]', 'click', () => bookmarkDialog(ctx, data, item), card);
      on('[data-testid="bm-delete"]', 'click', () => {
        if (!confirm('このブックマークを削除しますか？')) return;
        data.bookmarks = data.bookmarks.filter((entry) => entry.id !== item.id);
        ctx.save('ブックマークを削除しました');
      }, card);
    });
  }
  on('[data-testid="bm-add"]', 'click', () => bookmarkDialog(ctx, data), root);
  on('[data-testid="bm-search"]', 'input', (event) => { ctx.view.bookmarkSearch = event.target.value; renderList(); }, root);
  all('[data-value]', root).forEach((item) => item.addEventListener('click', () => {
    ctx.view.bookmarkGenre = item.dataset.value;
    all('[data-value]', root).forEach((filter) => {
      filter.classList.toggle('selected', filter === item);
      filter.setAttribute('aria-pressed', filter === item);
    });
    renderList();
  }));
  renderList();
}
