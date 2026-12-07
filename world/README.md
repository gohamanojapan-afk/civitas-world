# world

固定地球（29,136恒久陸域タイル）と計算地域、地理参照、歴史状態の境界。

## 実行入口

Node.js 22、リポジトリルートから使用。

```js
import {readFile} from "node:fs/promises";
import {loadGeographyRuntime} from "./world/load-geography-runtime.mjs";
const {world,runtime,models}=await loadGeographyRuntime(
  async path=>JSON.parse(await readFile(path,"utf8")),
  {local:{climate:"world/data/climate-v1.json"}}
);
const tile=runtime.tile(world.tiles[0].id);
console.log(tile);
```

地理参照は読み取り専用。追加の流域・資源・交通網データは、許諾を確認したローカルファイルを `local.basins`、`local.resources`、`local.physical`、`local.water` に指定する。交通網は physical と water の両方が必要。現代の参照値を歴史状態に自動転記しない。

新規世界のみ、`local.regionCandidate:"geography-regions-local.json"` と `activateInitialRegions:true` で地理条件を反映した地域候補を適用できる。既存保存世界の自動再構成は禁止。

一括読み込みは、必要なローカル参照を明示して次のコマンドで生成する（例）。

```sh
node scripts/build-local-geography-bundle.mjs climate=world/data/climate-v1.json basins=world/data/basins-v1.json regionCandidate=geography-regions-local.json
```

生成した `local-geography-bundle.json` は Git 追跡対象外。ランタイムには `localBundle:"local-geography-bundle.json"` で指定し、ブラウザの地理参照一括JSONでは気候・流域・資源の参照を読み込む。交通網を含めると地理観測画面で陸域標本のみの恒久タイル間経路を確認できる（道路・通行可否ではない）。地域候補はランタイム側のみ。ファイルを公開しないこと。

既存の自律稼働プロトタイプへは同じローダーの `loadPrototypeGeography(read, options)` を使う。返却値を `controller/prototype-core.mjs` の `initializeScenarioState` と `advanceScenarioState` にそのまま渡せる。試作には気候参照が必要。地域候補を適用した場合は再開時にも同じ地理構成を使用する。標準のCLI・ブラウザ起動も同じ統合ローダーを使用する。既定では従来の気候参照を使用し、追加のローカルデータは明示的なローダー呼び出しで指定する。

歴史世界と台帳が初期化済みの場合は `models.annualAgricultureRequests(openingWorld, activeTileIds, read)` で既存の `controller/annual-tile-agriculture.mjs` の年次更新要求を作る。read は歴史耕地面積、収量、気温適性、入力資源、土壌変化要求、人口・食料フローの明示的な値を返す。コントローラーが年次状態と台帳を確定する。

`node scripts/test-geography-model-inputs.mjs` で実データと明示的な試験用歴史状態の接続を実行する。これは全モデル統合や歴史初期化の完成を意味しない。

データ配布条件: [GEODATA-LICENSE-MEMO.md](GEODATA-LICENSE-MEMO.md)。
