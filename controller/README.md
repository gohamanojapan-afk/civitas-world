# controller

状態変更の唯一の確定窓口。保存則・整合性・原子的更新。

## 統合試作の実行

Node.js 24、リポジトリのルートで実行。

```sh
node controller/run-prototype.mjs init save.json
node controller/run-prototype.mjs run save.json 100
node controller/run-prototype.mjs status save.json
```

初期設定JSONは init の第3引数として指定できます。例: {"seed":42,"activeTiles":12}。活動タイル数は2〜128。既存ファイルの初期化による上書きは拒否されます。

ブラウザ操作画面: [prototype/index.html](../prototype/index.html)。ローカル実行はリポジトリルートから `python3 -m http.server 8000`、`http://localhost:8000/prototype/`。Seed、活動タイル数、1/10/100年進行、地域指標、年代記、IndexedDB保存・再開を提供します。Nodeと同じ年次コア・乱数を使用し、保存形式は別です。ブラウザのデータ削除・プライベートモード等では保存が失われる可能性があります。

実際の固定地球を参照する暫定シナリオです。現代の地理を古代の実測状態と見なしません。国家・宗教・政党の成立と、別途成功判定された政治変動による政府交代を対象にしています。自動改宗、戦争・領土併合、承認済み全世界法則の自動適用、原初六文明の初期化、全地球の自律稼働は未完成です。候補の条件、簡易初期値と政治変動の成否マッピングは暫定です。

詳細な検証状態は [ENGINE-CHECKPOINT.json](../engine/ENGINE-CHECKPOINT.json) を参照。
