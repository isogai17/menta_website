# PHOTO BOOK — HTML/CSS コーディング練習(入門編:フォトサイト/1カラム)

[Codejump 入門編:フォトサイト/1カラム](https://code-jump.com/photo-menu/) を題材にした
コーディング練習です。

- お手本デモ: https://code-jump.com/demo/html/photo/

## フォルダ構成

```
menta_website/
├── index.html        # トップページ
├── css/
│   └── style.css     # スタイルシート(FLOCSSベース)
└── img/              # 素材画像
    ├── favicon.ico
    ├── logo.svg
    ├── mainvisual.jpg
    └── detail.jpg
```

## CSS設計のポイント(修正しやすいCSS)

[FLOCSS](https://github.com/hiloki/flocss) をベースに、1ファイル内をレイヤーで区切っています。

| レイヤー | 接頭辞 | 役割 | 例 |
| --- | --- | --- | --- |
| Foundation | なし | 変数・リセット・ベース | `:root`, `body` |
| Layout | `l-` | ページの骨格 | `.l-container`, `.l-header` |
| Component | `c-` | 再利用できる部品 | `.c-heading`, `.c-text-link` |
| Project | `p-` | ページ固有のまとまり | `.p-mainvisual`, `.p-index`, `.p-detail` |

- **命名は BEM**(`Block__Element--Modifier`)。クラス名を見れば所属がわかる
- **色・余白・幅は CSS変数(デザイントークン)に集約**。`:root` を直すだけで全体に反映
- **セレクタはクラス単体のみ**(タグセレクタや入れ子への依存を避け、詳細度を低く保つ)
- **HTML側にスタイルの都合を持ち込まない**(レイアウト用の `l-inner` で幅を制御)

## 表示確認

`index.html` をブラウザで開くだけで表示できます。
レスポンシブは 1024px 以下で DETAIL セクションが縦並びになります。
