# 風神雷神 しょうぶ

俵屋宗達「風神雷神図屏風」を動かして遊ぶ、iPad横向きの連打対戦ゲームです。

## 遊び方

1. 「雷神で あそぶ」「風神で あそぶ」「ふたりで」から選びます。
2. 自分のばんになったら、ボタンを8秒間連打して力をためます。
3. 「しょうぶ！」で風と電撃がぶつかり、力の多いほうが勝ちます。

## 公開のしかた（GitHub Pages）

1. GitHubで新しいリポジトリを作ります。
2. このフォルダの**中身**（`index.html`、`js`、`img`、`sound` など）を、フォルダの形のままアップロードします。`index.html` がリポジトリの一番上に来るようにします。
3. **Settings → Pages** を開き、**Source** を「Deploy from a branch」、**Branch** を「main」「/ (root)」にして保存します。
4. 数分待つと `https://ユーザー名.github.io/リポジトリ名/` で開けます。

iPadではSafariで開き、共有ボタンから「ホーム画面に追加」を選ぶと、全画面で遊べます。

`index.html` をダブルクリックして直接開いても動きません。Webサーバー（GitHub Pagesなど）に置いて開いてください。

## ファイル

| 場所 | 中身 |
| --- | --- |
| `index.html` | 画面と文字 |
| `js/game.js` | 進行。先頭の `TURN` が連打の秒数、`CPU` がコンピューターのばんの秒数 |
| `js/gl.js` | 金箔、人物、風、雷、玉の描画（WebGL） |
| `js/draw.js` | 燭台、ボタン、火花、カットイン |
| `js/sound.js` | 音の鳴らし方と音量（`vol`） |
| `img/` | 屏風の地と、切り抜いた風神・雷神 |
| `sound/bank.bin` | 音をまとめたデータ |

## 素材

- 原画：俵屋宗達「風神雷神図屏風」（17世紀、建仁寺蔵）。画像は [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Wind-God-Fujin-and-Thunder-God-Raijin-by-Tawaraya-Sotatsu.png) のパブリックドメイン表示のものを加工しました。
- 雷の音：On-Jin ～音人～ https://on-jin.com/ （素材の二次配布・無断利用は禁止されています）
- 太鼓の音：このゲームのために合成しました。
- 吹雪の音：（出典を記入）
- 文字：Google Fonts（Yuji Boku、Potta One、Zen Antique）
