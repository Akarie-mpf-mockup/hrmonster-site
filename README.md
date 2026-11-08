# hrmonster-site

HRモンスター トップLP「はたらくATS」のソースリポジトリです。
公開URLは `https://hr-monster.io/` のままで、配信は HRモンスター本体（`hrm_project`）の nginx が担当します。
このリポジトリは **LPのソースとビルド成果物の生成** だけを所有します。

## 技術構成

- React 18 / Vite 5 / Three.js
- テスト: Vitest
- パッケージマネージャ: npm（`package-lock.json` をcommitする）

## ローカル開発

```bash
npm ci
npm run dev        # http://localhost:5173/
npm test
npm run build
npm run preview    # http://localhost:4173/hrmonster-lp-assets/
```

- `npm run preview` は本番ビルドの base に合わせ、`/hrmonster-lp-assets/` で開きます。`/` で開くと JS/CSS が404になり白画面になりますが、仕様どおりです。
- LPは `/api/lp/document-requests/` を相対パスで呼びます。`npm run dev` では `vite.config.js` の proxy で本体 backend に転送します。

## ビルド成果物の契約

`hrm_project` はこのリポジトリの **commit SHA を指定して** 取得し、次を実行します。

```bash
npm ci && npm run build
```

成功条件:

- `dist/index.html` が生成される
- `dist/assets/` にハッシュ付きのJS/CSSが生成される
- `dist/index.html` 内のURLが `/hrmonster-lp-assets/` prefix を使う

`dist` 全体は nginx 上で `/var/www/hrmonster-lp/` に配置され、
URL prefix `/hrmonster-lp-assets/` が同ディレクトリに対応します。

| Request URI | 実ファイル |
|---|---|
| `/` | `/var/www/hrmonster-lp/index.html` |
| `/hrmonster-lp-assets/assets/<hash>.js` | `/var/www/hrmonster-lp/assets/<hash>.js` |
| `/hrmonster-lp-assets/<public-file>` | `/var/www/hrmonster-lp/<public-file>` |

## 守るべきルール

- production base は `/hrmonster-lp-assets/` から変えない（変える場合は `hrm_project` の nginx と同時に変更する）
- CTA は `/create_client` を指す
- canonical / OG URL は `https://hr-monster.io/`
- `/working-ats/` パスへのリンクを置かない
- secret・認証情報・サービスアカウントJSONをコミットしない

## 公開手順

1. このリポジトリで PR を作り、CI（test/build）を green にして main へマージする
2. マージ後の commit SHA を控える
3. `hrm_project` の staging build にその SHA を指定する
4. staging で検証後、**同じ SHA** を本番に指定する（FR-12）

GitHub Pages は任意の確認用です。HRモンスター本番の正規配信元ではありません。

## 責任分界

| 領域 | 担当 |
|---|---|
| LPのソース、画像、単体テスト、build設定 | このリポジトリ |
| nginx routing、成果物取込、環境別デプロイ、統合テスト | `hrm_project` |
