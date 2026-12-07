# controller

状態変更の唯一の確定窓口。保存則・整合性・原子的更新。

## 統合試作の実行

Node.js 24、リポジトリのルートで実行。

```sh
node controller/run-prototype.mjs init save.json
node controller/run-prototype.mjs run save.json 100
node controller/run-prototype.mjs status save.json
```

初期設定JSONは init の第3引数として指定できます。例: {"seed":42,"activeTiles":12}。活動タイル数は2〜29,136（有効な地理参照の範囲内）。allHabitable:true で全適格タイルを選択します。原初六都市と世界分散、戦争影響を使用する例: {"seed":42,"activeTiles":512,"international":true,"genesis":true,"globalSpread":true,"warEffects":true}。既存ファイルの初期化による上書きは拒否されます。

本体地理観測画面の「保存済みシミュレーションを地図に表示」で同じIndexedDBの歴史状態を読み取り表示します。地理参照の生成・JSON保存とは分離し、観測画面は年次状態を変更しません。ブラウザ操作画面: [prototype/index.html](../prototype/index.html)。ローカル実行はリポジトリルートから `python3 -m http.server 8000`、`http://localhost:8000/prototype/`。Seed、活動タイル数、1/10/100年進行、地域指標、年代記、IndexedDB保存・再開を提供します。Nodeと同じ年次コア・乱数を使用し、保存形式は別です。ブラウザのデータ削除・プライベートモード等では保存が失われる可能性があります。

実際の固定地球を参照する暫定シナリオです。現代の地理を古代の実測状態と見なしません。国家・宗教・政党の成立と、別途成功判定された政治変動による政府交代を対象にしています。原初六都市の地理的適性に基づく確率配置、隣接国家の交易・統合・独立、簡易戦争・死亡・生産低下・合意による国境変更も選択できます。自動改宗、戦闘・占領の詳細、承認済み全世界法則の自動適用、非適格570タイルは活動対象外です。全適格28,566タイルの10年稼働と5年目ファイル保存・再開はCI検証済みです。候補の条件、簡易初期値と政治変動の成否マッピングは暫定です。ブラウザの新規世界では集落発展・自発的な近隣移住も有効です。CLIでは settlementDevelopment:true, populationMobility:true を指定できます。新規ブラウザ世界では技術発見・近隣伝播（灌漑・加工・道路技術）、生産物を消費する資本・交通設備投資、原初六文明の権威年次履歴も有効です。CLIでは scienceDevelopment:true, productiveInvestment:true（international必須）, civilizationDevelopment:true（genesis必須）。候補技術、研究と投資の換算率は暫定値です。集落人口は地域人口の内数、昇格・降格は5年持続、移住は同一主権または無主権の隣接地域に限定します。

端末内の地理参照一括JSONをブラウザで選択して新規世界を生成すると、流域・鉱物産出記録・陸上輸送リンクを使用する試作経済に切り替わります。CLIは環境変数 CIVITAS_GEOGRAPHY_BUNDLE に同じファイルを指定し、初期設定 geographicEconomy:true とします。再開時には同じデータを再読込してください。鉱物産出記録のある各活動タイルで独立した試作鉱床・在庫を扱い、実際の地下埋蔵量は推定しません。制限付き参照データそのものは配布しません。512タイル超では年単位で保存し、年次境界で停止可能です。検証済みのゼロ量物理取引のみ確定台帳から省略し、非ゼロ取引・年度記録・金融取引は保持します。表は先頭250タイル・最新250事件の表示に限定しますが全件を保存します。

詳細な検証状態は [ENGINE-CHECKPOINT.json](../engine/ENGINE-CHECKPOINT.json) を参照。
