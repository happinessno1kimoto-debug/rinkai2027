# 臨界2027

ブラウザで遊ぶ、第三次世界大戦シミュレーション。19か国から1つを選び、外交と戦争で世界の勢力図を動かします。

## 構成

- `public/` … 配信するファイル（`index.html`、BGM、アイコン）
- `src/` … ゲームの部品。`core.tpl.js` 本体、`war.js` 作戦と占領、`empire.js` 統一後、`events.js` 出来事、`shell.html` 画面、`map.js` 地図
- `build.mjs` … `src/` を `public/index.html` にまとめる

`src/` を直したら `node build.mjs` を実行し、`main` に push すると Cloudflare Workers に自動で公開されます。

## データについて

2026年12月下旬の報道と公開統計を出発点にしたフィクションです。出典はゲーム内の「開始時の情勢と出典」にあります。セーブは各ブラウザの中だけに保存され、サーバーには送られません。

地図: Natural Earth（world-atlas）
