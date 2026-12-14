# ことりノート

暮らしの予定、ひとこと、気になるリンク、日記、家計簿を一つにまとめた個人用の日本語アプリです。ことりの部屋から各画面を開けます。スマートフォン幅では画面いっぱいに、デスクトップでは最大472pxの中央カラムに表示します。

## 開き方

`index.html` をブラウザーで開いてください。ファイルのダブルクリックで起動し、ローカルサーバーは不要です。最初に、その日の実際の日付を基準にしたサンプルデータが入ります。「サンプルデータを表示中」の案内は閉じられます。

同梱の `app.js` がそのまま使えます。ソースを変更した場合は、既存の `node_modules` に入っている esbuild を使って再ビルドします。

| コマンド | 動作 |
| --- | --- |
| `npm run build` | `src/main.js` を起点に、従来の `<script>` で読み込める `app.js` へバンドル |
| `npm start` | 再ビルドし、開く `index.html` の絶対パスを表示 |
| `npm test` | 再ビルドし、Windowsにインストール済みのEdgeをCDPのパイプで操作してスモークテスト |

テストは専用の一時プロファイルで `file://` から起動します。390×844・倍率2でスクリーンショットを `screenshots/` に保存し、1280×720で中央配置を確認します。主要な追加・編集・削除、再読み込み後の保存、CSVとJSONの取り込み、書き出し、リセット、保存不可時の一時保存も確認します。

## スマホで使う (PWA)

1. iPhoneのSafariで [ことりノート](https://arf12.github.io/kotori-note/) を開きます。
2. 共有ボタンをタップし、「ホーム画面に追加」を選びます。
3. 「追加」をタップし、ホーム画面のことりアイコンから開きます。初回の読み込みが完了するとオフラインでも使えます。

記録はその端末のブラウザーの `localStorage` に保存され、ほかの端末とは同期されません。SafariのWebサイトデータを消去したり、ホーム画面からアプリを削除したりすると記録が消えます。先に「設定」→「データを書き出す」でJSONをバックアップしてください。`file://` で使っていた記録も、JSONを書き出してスマホ側の設定から読み込めます。

配信ファイルを更新するときは、`npm run build` で `app.js` を再生成し、`sw.js` の `VERSION` を `v1` から `v2` のように上げてから、GitHub Pagesの配信元（`main` ブランチのルート）へ反映します。アイコンは `node scripts/make-icons.mjs` で再生成できます。

## 機能

| 画面 | 主な機能 |
| --- | --- |
| ホーム | ことりの名前と5種類の表情、予定・収支・体重から変わる会話、実際の時刻に応じた窓の景色、時計、手入力の天気、近日の予定、各画面へのショートカット |
| 今日の話題 | 架空のオフライン見出しを6ジャンルで閲覧。1ページ10件で、更新ボタンは順番を入れ替えます |
| マイSNS | 本文500文字、画像4枚までの投稿、本文編集、削除、いいね、画像一覧、いいね一覧 |
| ブックマーク | URL・タイトル・メモ・画像の保存と編集、5ジャンル、件数付き絞り込み、検索 |
| 日記 | 日付移動、時刻付きの記録とクイック追加、気分付き日記、場所やメモ付きの予定と完了チェック、体重の折れ線グラフ |
| 家計簿 | 月切り替え、収支と項目別の集計、支出カレンダー、日別明細、円グラフ、表示月までの6か月比較、カード明細CSV取り込み |
| 設定 | JSONの書き出しと読み込み、サンプルデータに戻す、全データ削除 |

## 保存とバックアップ

`localStorage` の `kotori-note:v1` に、次のフィールドを持つJSONオブジェクトを保存します。書き出したJSONは同じ構造です。

| フィールド | 内容 |
| --- | --- |
| `version` | 形式のバージョン。現在は `1` |
| `sample`, `sampleBanner` | サンプルを読み込んだ状態と、ホームの案内の表示状態 |
| `name`, `weather` | ことりの名前と手入力の天気。天気は `kind`、`temperature`、`sample` |
| `posts` | 識別子、本文、画像配列、いいね、作成日時 |
| `bookmarks` | 識別子、元のURL、タイトル、メモ、ジャンル、画像、保存日時 |
| `schedule` | 識別子、日付、開始・終了時刻、タイトル、場所やメモ、完了状態 |
| `records` | 識別子、日付、開始・終了時刻、タイトル |
| `diaries` | 日付、本文、気分 |
| `weights` | 日付、体重（kg） |
| `money` | 識別子、日付、支出・収入の別、正の整数金額（円）、項目、メモ |

日付は `YYYY-MM-DD`、時刻は24時間表記の `HH:mm`、作成・保存日時はUnix時刻のミリ秒です。投稿とブックマークの添付画像は、長辺が最大1024pxのJPEGデータURLとして保存します。同梱のイラストはサンプル用識別子で保持します。

設定の「データを読み込む」で、形式と各フィールドを検証した後に保存データ全体を置き換えます。CSVは家計簿の「明細」から読み込みます。ダイアログ内にサンプルCSVがあります。UTF-8とShift_JISを読み分け、見出し有無、日付・内容・金額の列と符号を指定できます。`M/D` の年は家計簿の表示月の年を使います。日付・内容・収支区分を反映した金額が一致する行は重複としてスキップします。支出カレンダーの1日平均は、支出合計を支出のあった日数で割った値です。

## テスト用の操作点

`window.__hub.state()` は現在のデータのディープコピーを返します。保存できる場合は `localStorage` のJSONと同じ構造です。`window.__hub.reset()` はサンプルを再生成します。`window.__hub.setToday('YYYY-MM-DD')` はテスト用の日付を指定し、`window.__hub.setToday(null)` で端末の日付に戻します。日付指定のあとにサンプルを作り直す場合は `reset()` を呼びます。

主な `data-testid` は次のとおりです。同じ一覧に繰り返し現れる操作は、その行の `data-item` で特定できます。

| 対象 | `data-testid` |
| --- | --- |
| 共通 | `brand-home`, `nav-home`, `nav-sns`, `nav-bookmarks`, `nav-diary`, `nav-money`, `sheet-close` |
| ホーム | `sample-dismiss`, `live-clock`, `char-name`, `char-name-input`, `char-name-save`, `char-tap`, `char-expression`, `speech`, `weather-open`, `weather-kind`, `weather-temperature`, `weather-save`, `home-schedule`, `shortcut-{sns,bookmarks,diary,money,news}` |
| 今日の話題 | `news-genre-0`〜`news-genre-5`, `news-refresh`, `news-prev`, `news-next` |
| SNS | `sns-tab-{posts,images,starred}`, `compose-open`, `compose-text`, `compose-count`, `compose-image`, `compose-preview`, `compose-image-remove`, `compose-submit`, `post-item`, `post-image-item`, `post-edit`, `post-edit-text`, `post-edit-save`, `post-edit-cancel`, `post-delete`, `post-star` |
| ブックマーク | `bm-add`, `bm-url`, `bm-title`, `bm-memo`, `bm-genre-0`〜`bm-genre-4`, `bm-image`, `bm-preview`, `bm-image-remove`, `bm-save`, `bm-search`, `bm-filter-all`, `bm-filter-0`〜`bm-filter-4`, `bm-list`, `bm-item`, `bm-edit`, `bm-delete` |
| 日記共通 | `diary-tab-{records,diary,schedule,health}`, `diary-date`, `diary-day-prev`, `diary-day-next` |
| 記録・予定 | `record-{add,title,start,end,save,item,delete}`, `record-quick-0`〜`record-quick-5`, `schedule-{add,title,date,start,end,memo,save,item,edit,done,delete}` |
| 日記・健康 | `diary-{text,save,item,open,delete}`, `diary-mood-0`〜`diary-mood-4`, `weight-{input,save,item,delete,chart,point}` |
| 家計簿 | `money-tab-{summary,details,history}`, `money-month`, `money-month-prev`, `money-month-next`, `money-{summary,calendar,day,day-add,donut,history-chart}`, `money-{add,amount,date,category,memo,save,item,item-category,delete}`, `money-type-expense`, `money-type-income` |
| CSV | `csv-{open,input,sample,mapping,header,invert,preview,status,import}`, `csv-column-0`（日付）, `csv-column-1`（内容）, `csv-column-2`（金額） |
| 設定 | `settings-{open,back,export,import,file,import-submit,reset,clear}` |

## 仕様上の制約

- ブラウザーやファイルの場所を変えると、`file://` の保存領域を引き継げない場合があります。移動前の記録は設定からJSONに書き出せます。
- ブラウザーがローカル保存を拒否した場合や容量を超えた場合は、その画面を開いている間だけデータを保持します。画像を多く添付すると保存容量に達しやすくなります。
- 天気は手入力で、ニュースは架空の見出しです。外部リンクはタップしたときにブラウザーで開きます。
- CSVの金額は円単位です。和暦のCSVには対応していません。

## 機能構成の参考

キャラクター、イラスト、名前、画面デザインは「ことりノート」のオリジナルです。機能構成は次の投稿を参考にしました。

- [@00079RA の投稿](https://x.com/00079RA/status/2129903600227045599)
- [@metao002 の投稿](https://x.com/metao002/status/2132094777084748113)
