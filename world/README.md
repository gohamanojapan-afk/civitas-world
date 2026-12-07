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

元データから一括生成する場合は Python 3.12、Node.js 22 以降と `pip install geopandas pyogrio shapely numpy scipy rasterio pillow` を用意し、許諾確認済みの手元のZIPを指定する。

```sh
python scripts/prepare-local-geography.py --basins-dir /path/to/basins --natural-earth-dir /path/to/natural-earth --mrds-zip /path/to/mrds-csv.zip
```

各オプションは省略可。Natural Earth は land.zip、lakes.zip、ocean.zip（1:10m）、MRDS は既存ビルダーが要求する検証済み版。MRDS 指定時は既存の石炭・石油参照APIにもアクセスする。既存ビルダーを一時作業ディレクトリで実行し、指定した一括JSONのみ出力する。既存ファイルの上書き・Git登録・自動公開は行わない。

生成した `local-geography-bundle.json` は Git 追跡対象外。ランタイムには `localBundle:"local-geography-bundle.json"` で指定し、ブラウザの地理参照一括JSONでは気候・流域・資源の参照を読み込む。交通網を含めると地理観測画面で陸域標本のみの恒久タイル間経路を確認できる（道路・通行可否ではない）。地域候補はランタイム側のみ。ファイルを公開しないこと。

既存の自律稼働プロトタイプへは同じローダーの `loadPrototypeGeography(read, options)` を使う。返却値を `controller/prototype-core.mjs` の `initializeScenarioState` と `advanceScenarioState` にそのまま渡せる。試作には気候参照が必要。地域候補を適用した場合は再開時にも同じ地理構成を使用する。標準のCLI・ブラウザ起動も同じ統合ローダーを使用する。既定では従来の気候参照を使用し、追加のローカルデータは統合シミュレーション画面の一括JSON入力、またはCLIの環境変数 `CIVITAS_GEOGRAPHY_BUNDLE` で指定する。CLIは設定JSONの `geographicEconomy:true` を明示して起動し、再開時にも同じ参照を使用する。地理政策・数量の設定は数理モデル側の暫定シナリオに従う。

歴史世界と台帳が初期化済みの場合は `models.annualAgricultureRequests(openingWorld, activeTileIds, read)` で既存の `controller/annual-tile-agriculture.mjs` の年次更新要求を作る。read は歴史耕地面積、収量、気温適性、入力資源、土壌変化要求、人口・食料フローの明示的な値を返す。コントローラーが年次状態と台帳を確定する。

`node scripts/test-geography-model-inputs.mjs` で実データと明示的な試験用歴史状態の接続を実行する。これは全モデル統合や歴史初期化の完成を意味しない。

データ配布条件: [GEODATA-LICENSE-MEMO.md](GEODATA-LICENSE-MEMO.md)。
