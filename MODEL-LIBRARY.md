# CIVITAS 数理モデル・研究資産ライブラリ（MODEL-LIBRARY v1）

## P2-SET-URBAN-U02 — 飽和生産×相乗平均独立比較（採用保留）
- [記録](roadmap-history/2026-12-31-p2-set-urban-u02-comparison.md)・[再現](evaluation/independent-settlement-urban-u02/run.mjs)・[結果](evaluation/independent-settlement-urban-u02/result.json)。SET-R04飽和式、S5e年次消費・人口式、S5b上側tanh、S2解析解再利用。初年一致、5×4×100年、人口/財/労働収支・再現・旧回帰合格。相乗平均で飽和5集落生存（長期未確認、食料不足あり）。達成不能な個別労働要求の有限打切りは比較専用、正式コード未変更。

## P2-SET-MARKET-04 — 卸売・小売分離（採用保留）
- [記録](roadmap-history/2026-12-31-p2-set-market-04.md)・[比較](docs/market-split-comparison.html)・[モデル](docs/market-single-tile.html)・[試験](scripts/test-independent-market-split.mjs)・[結果](evaluation/independent-market-04/result.json)。MARKET-03雇用、02b板寄せ・価格を再利用、明示経路オプション。独立価格・商人在庫・実現粗利を検証。均衡未達、旧対照保持。

## P2-SET-MARKET-03 — 利益最大化・生産雇用調整（採用保留）
- [記録](roadmap-history/2026-12-31-p2-set-market-03.md)・[比較](docs/market-production-comparison.html)・[モデル](docs/market-single-tile.html)・[試験](scripts/test-independent-market-production.mjs)・[結果](evaluation/independent-market-03/result.json)。MARKET-02b価格/台帳を再利用、SET-S2の資源×労働×幸福度と需要上限制約を参照、社会目的の配分核は変更なし。6年目雇用0、再開不能。旧対照保持。

## P2-SET-MARKET-02b — 需給比価格調整の独立比較（採用保留）
- [記録](roadmap-history/2026-12-31-p2-set-market-02b.md)・[比較](docs/market-price-comparison.html)・[モデル](docs/market-single-tile.html)・[試験](scripts/test-independent-market-price.mjs)・[結果](evaluation/independent-market-02b/result.json)。MARKET-01板寄せ再利用、明示オプションのみ追加。100年で価格極小化・賃金不足、定常化未達。旧対照保持。

## P2-SET-MARKET-02a — 取引済み台帳の通貨循環監査
- [記録](roadmap-history/2026-12-31-p2-set-market-02a.md)・[可視化](docs/market-ledger.html)・[集計](evaluation/independent-market-02a/ledger.json)・[再現](scripts/analyze-independent-market-ledger.mjs)。MARKET-01既存出力から現金移動と三財保存を監査。数理モデル非変更。

## P2-SET-MARKET-01 — 四主体・三財の独立市場（暫定fixture）
- [設計・実測](roadmap-history/2026-12-31-p2-set-market-01.md)・[HTML/モデル](docs/market-single-tile.html)・[検証](scripts/test-independent-market.mjs)・[結果](evaluation/independent-market/result.json)。旧TECH-02c静的二財市場を照合、用途相違のため新設。現金・在庫保存、各フェーズ板寄せ、商人翌年販売を局所検証。係数未採用、集落未接続。

## P2-SET-V2 S5e — 三財需要対称化
- [合意・結果](roadmap-history/2026-12-30-p2-set-v2-s5e-symmetric-demand.md)・[モデル](engine/src/models/independent-settlement-v2.mjs)・[実験](evaluation/independent-settlement-v2-s5e/run.mjs)・[PCA](evaluation/independent-settlement-v2-s5e/pca.json)。S5d・既存PCA再利用、工業需要を人口基準へ置換、旧対照保持。移住継続成立・労働偏重解消、専門化未創発。移住簡略化は次工程。

## P2-SET-V2 S5d PCA — 集落特性の探索的分析
- [分析・合意](roadmap-history/2026-12-30-p2-set-v2-s5d-pca.md)・[コード](evaluation/independent-settlement-v2-pca/analyze.py)・[結果](evaluation/independent-settlement-v2-pca/result.json)・[散布図](evaluation/independent-settlement-v2-pca/scores.svg)・[経年図](evaluation/independent-settlement-v2-pca/trajectory.svg)。S5c保存データとS5d差分を再利用、数理モデル変更なし。年次移住簡略化は次工程。

## P2-SET-V2-S5D — 移住後の工業需要比例補正
- [合意と結果](roadmap-history/2026-12-30-p2-set-v2-s5d-proportional-k.md)・[モデル](engine/src/models/independent-settlement-v2.mjs)・[実験](evaluation/independent-settlement-v2-s5d/run.mjs)・[差分](evaluation/independent-settlement-v2-s5d/summary.json)。S5c直接再利用、旧対照保持。K/P不変確認、翌年全量消費で補正消失、継続移住未成立。

## P2-SET-V2-S5C — 0〜4%自然増加・予測・隔離備蓄
- [合意と結果](roadmap-history/2026-12-30-p2-set-v2-s5c-reserve.md)・[モデル](engine/src/models/independent-settlement-v2.mjs)・[再現](evaluation/independent-settlement-v2-s5c/run.mjs)・[概要](evaluation/independent-settlement-v2-s5c/summary.json)。S1/S2/S4/S5bを再利用した独立追加。旧対照保持、9条件で初回移住成立、継続は工業備蓄不足。

## P2-SET-V2-S5B — 幸福度の上側飽和
- [合意と結果](roadmap-history/2026-12-30-p2-set-v2-s5b-bounded-happiness.md)・[モデル](engine/src/models/independent-settlement-v2.mjs)・[再現](evaluation/independent-settlement-v2-s5/run.mjs)・[概要](evaluation/independent-settlement-v2-s5b/summary.json)。S3のtanhを再利用、H<=1を保持、上側のみ飽和。旧式対照保持、10条件100年完走、移住の工業品不足は保留。

## P2-SET-V2-S4 — 年末移住・候補台帳
- [設計と結果](roadmap-history/2026-12-30-p2-set-v2-s4-migration.md)・[モデル](engine/src/models/independent-settlement-v2.mjs)・[試験](scripts/test-independent-settlement-v2-migration.mjs)・[実測](evaluation/independent-settlement-v2-s4/result.json)。S3直接再利用、旧SIMPLE-01台帳契約を維持。難民移住は別契約。人口と携行財の流出を記帳、地理・移住先未接続。

## P2-SET-V2-S3 — 年次台帳・人口更新
- [設計と結果](roadmap-history/2026-12-30-p2-set-v2-s3-year.md)・[モデル](engine/src/models/independent-settlement-v2.mjs)・[試験](scripts/test-independent-settlement-v2-year.mjs)・[実測](evaluation/independent-settlement-v2-s3/result.json)。S1/S2を再利用し、消費後幸福度の自然増減と翌年在庫接続を実装。移住は未接続。

## P2-SET-V2-S2 — 不足配分・食料バッファ・幸福度解析最適化
- [設計と結果](roadmap-history/2026-12-30-p2-set-v2-s2-allocation.md)・[モデル](engine/src/models/independent-settlement-v2.mjs)・[試験](scripts/test-independent-settlement-v2-allocation.mjs)。S1を直接利用、予測需要は明示入力。年度更新・移住は保留。

## P2-SET-V2-S1 — 新単位・資源ポテンシャル・消費
- [合意と計画](roadmap-history/2026-12-30-p2-set-v2-roadmap.md)・[モデル](engine/src/models/independent-settlement-v2.mjs)・[試験](scripts/test-independent-settlement-v2.mjs)・[実測](evaluation/independent-settlement-v2-s1/result.json)。旧P2-SET/SIMPLE-01の台帳契約を参照、新承認式による独立フェーズ1〜4のみ。旧核と対照保持。

## P2-SET-SINGLE-TILE-PHASE4 — 三財消費
- [設計・結果](roadmap-history/2026-12-30-p2-set-single-tile-phase4.md)・[HTML](docs/settlement-single-tile.html)・[実測](evaluation/p2-set-single-tile-phase4/result.json)。SIMPLE-01の在庫制約minを参照し期首在庫のみを消費する独立フェーズを追加。既存生産・需要式、人口動態・交易核不変。

## P2-SET-SINGLE-TILE — フェーズ1〜3独立試験
- [設計・結果](roadmap-history/2026-12-30-p2-set-single-tile-phase123.md)・[HTML](docs/settlement-single-tile.html)・[試験](scripts/test-settlement-single-tile.mjs)。SET-R04飽和式・P2-SET-PHASE3需要を再利用、固定初期条件と仮係数による動作確認のみ。既存核非変更。

## P2-SET-PHASE3 — 三財年需要・過不足（設計合意、独立代数試験のみ）
- [設計と既存係数の点検](roadmap-history/2026-12-30-p2-set-phase3-demand.md)・[再現試験](evaluation/p2-set-phase3-demand/verify.mjs)・[結果](evaluation/p2-set-phase3-demand/result.json)。既存SET-R05/R06/R08・SIMPLE-01を照合。需要係数は未確定、既存生産・消費・幸福度・人口動態の数理核を置換しない。

## 2026-12-30 P2-WAR-02c 追加 S2/3 迎撃モード（現行）
S1専用CI成功。架空2タイルで解析解による勝敗予測を用いるユーザー承認済み迎撃モード追加、通常防衛との比較、留守部隊の保存を明示。共通q・a=.5、既存RK4/係数/試験不変。代表6条件旧RK4比較合格・最大差4.233058348290797e-11・台帳残差5.684341886080802e-14、S1回帰合格。防衛隊保全確認。ただし到着済み仮定の局所交戦時間は通常より長い例あり、早期終結は未証明、地理・移動・帰還未接続。詳細 [S2](roadmap-history/2026-12-30-p2-war-two-tile-analytic-s2.md)・[実測](evaluation/p2-war-two-tile-game/result.json)。基準861dc25、前CI 17/17成功。S2/3局所済、次S3ランダム100条件（生成範囲未確定）、新CI待ち。02b/d/e、SET–WAR編成比式、既存保留維持。基本1/84・WAR1/12・規模0/35、世界エンジン・公開不変。

## 2026-12-30 P2-WAR-02c 追加 S1/3 2タイル解析解接続（現行）
ユーザー訂正・採用：a=集落内攻撃隊/純防衛隊人数比、b=攻撃側/防衛側純防衛隊人数比。共通q、独立a=.5、SET–WAR接続時のa=.5〜1の計算式は保留。旧対称9条件は履歴。固定編成既存核の解析解と2/3撤退を新独立アダプタに接続、旧RK4・係数・旧試験不変。旧warGroups比較6条件24数値確認、最大差8.220979452744359e-11、台帳残差7.105427357601002e-15、局所V1合格。詳細 [S1](roadmap-history/2026-12-30-p2-war-two-tile-analytic-s1.md)。基準 738ca63 前CI4/4成功、新専用CI待ち。追加S1/3実装・局所済、次S2迎撃モード（ユーザー採用・未実装）、S3ランダム100条件（範囲未確定）。02b/d/eと既存保留維持、基本1/84、WAR1/12、規模0/35。 

## 2026-12-30 WAR-07h U2/6 停戦・共通部隊名簿同期 V1（最新工程）
基準main [15b41ee](https://github.com/gohamanojapan-afk/civitas-world/commit/15b41ee73a126ae79dfe82d1e9efe9ad72c9c9e8) 文書CI全4成功（[索引52658218733](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52658218733)）。承認済U2のみ、既存 beginWarPause の4日規則、U1のイベント来歴、T2/T3共通時刻・S1/S2人口予約台帳を再利用。共通名簿の生きた状態を停戦ビューに投影し、年境界の追加隊は既存R1と同じ出身地中心に置く。評価可能時に明示終了してから時刻を進める。別戦部隊の位置・所属を変更しない。既存数理式・係数・旧試験・対照・本体は変更なし。U2-L01 地理正本更新はU4、評価結果・位置の引渡しは信頼済み呼出側の責任、貢納接続U3・復元U5・統合V2 U6は保留。
V1予算1/1.5/2秒、5条件合格、0.339秒/再実行0.218秒でJSON一致、人口/予約/所属残差0、旧 event-clock/shared-return/shared-return-v2/pause-sync/pause は出力バイト一致、基準コード・試験41件および旧結果5件blob一致。詳細 [U2記録](evaluation/independent-war-shared-pause/README.md)・[結果](evaluation/independent-war-shared-pause/result.json)。局所V1合格、専用CI未確認。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、U2/6局所実装・検証済。次は専用CI成功後U3（年度処理・継戦貢納省略・確定追加隊の単一台帳接続V1）。Pages変更なし。以下は履歴。


## 2026-12-30 WAR-07h U1/6 イベント来歴・共通時刻 V1（最新工程）
ユーザー追加計画採用・U1実装明示承認。基準main [97c5039](https://github.com/gohamanojapan-afk/civitas-world/commit/97c503936dbc9a6ab11fa465839f4670ba6c8bf7) の文書CI全4成功（索引[52652998441](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52652998441)、化学52652998391/52652998449/52652998499）。T3専用52650709522成功も確認。検索「イベント来歴・共通時刻・予約」：T2/T3 WarSharedReturnを正本の時刻/戦状態/帰還管理として直接再利用、S1/S2/07gを変更しない。独立WarEventClockは信頼済み外部確定イベントをIDで取得し、戦ID・現在日・eventId・sourceId・終戦確定結果を照合して既存処理を呼ぶ。成功後のみ来歴を記録、重複・別戦混同・時刻不一致・不正経路を拒否。時計や人口/予約の複製なし。既存年度境界先行を維持。同時刻の未確定優先順位は新設せず呼出側の明示順序、競合する確定イベントの優先順位は保留。外部の真実性は信頼済み読取り専用resolverの責任、認証・外部直接書込み・復元・停戦状態同期は未接続。
V1予算1/1.5/2秒、代表4条件全合格、最終0.261秒、再実行0.165秒バイト一致、人口/予約/所属残差各0、旧T2/T3 JSONバイト一致。基準25入力blob一致。[U1詳細](evaluation/independent-war-event-clock/README.md)・[結果](evaluation/independent-war-event-clock/result.json)。局所V1条件付き合格、新CI未確認、全統合V2未採用。既存数理モデル/係数/旧試験/対照/本体不変、Pages公開変更なし。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、U1/6局所V1済（CI待ち）。次はU1専用CI成功後U2停戦状態と共通名簿の接続契約/V1、U3〜U6および既存保留課題維持。以下は履歴。

## 2026-12-30 WAR-07h T3結果確定・残課題レビュー（最新工程）
基準main [62eb5a2](https://github.com/gohamanojapan-afk/civitas-world/commit/62eb5a2fbad6a35092dc2b4f8abec1bc7fa610a7) のpush CI全12成功（T3専用[52650709522](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52650709522)、索引[52650709529](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52650709529)、T2 52650709707、S3 52650709531、R3 52650709550、R2 52650709649、S2 52650709667、S1 52650709551、旧統合52650709611、化学52650709526/52650709586/52650709632）。T1〜T3の限定共通名簿・帰還接続は検証済、S3-L01解決。全統合V2は保留。今回ソース照合と計画のみ、実装・新規実験・数理式/係数/旧対照の変更なし。
残課題を依存順に6小工程（仮称U、分母暫定、0/6実装）へ分割提案：U1 イベント来歴と共通時刻の接続契約および局所V1、U2 停戦状態と共通名簿の接続V1、U3 07f年度処理と継戦貢納省略・確定済み追加隊の単一台帳接続V1、U4 地理スナップショット更新契約、U5 年度途中の状態保存・復元契約、U6 全体統合V2と旧回帰・採否。U4/U5は契約合意後のみ必要最小限の独立実装/V1、未確定の経済・地理・復元仕様は推測せず停止。U1〜U3は先行して相互依存を解き、U4/U5は保存則・再現性を損なわない契約を整理する。詳細は[WAR-07設計記録](roadmap-history/2026-12-29-war07-continuation-design.md)。全統合ゲートは残課題の解決またはユーザーが明示承認した適用範囲限定を要する。V3/本体/資源経済は別承認。親WAR分母未確定、子07 7/10、孫07h 8/8暫定、T3/3専用CI済、追加U 0/6暫定。次はユーザーの追加計画承認後U1契約を確定して着手。文書CIはpush後確認。Pages変更なし。以下は履歴。

## 2026-12-30 WAR-07h T3/3 共通名簿・帰還 V2（最新工程）
基準main [f2b4402](https://github.com/gohamanojapan-afk/civitas-world/commit/f2b44026301605d8f4db7ff10eca59a49b944f6c) のpush CI全14成功（T2専用[52608361682](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52608361682)、数理52608361620、Codex52608361969、索引52608361723）。T1/T2の既存S1/S2/07g正本とR2帰還計画を再利用。今回は新規試験・CI・記録のみ、既存数理モデル/係数/旧試験/対照/本体不変。予算1/1.5/2秒、旧核10/15/20秒。V2 4条件（同年度S3-L01再現の回復、年境界と2戦同日帰還、同郷追加隊の最後の帰還と新戦登録、不正境界/終戦イベント拒否）合格。0.312秒、再実行0.220秒・バイト一致、人口/予約集合/所属対応残差各0。旧19試験群合格（JSON15一致、旧核62/98/123確認、最大人口残差1.137e-13、主権8/8）。旧S3の制限再現も保持。詳細 [T3](evaluation/independent-war-shared-return-v2/README.md)・[結果](evaluation/independent-war-shared-return-v2/result.json)。
採否: S3-L01は新接続に限り解決、局所統合V2条件付き採用を推奨。全統合V2未採用。保留T3-L01: 複数戦イベント真正性/順序、停戦位置、T3-L02: 07f継戦貢納省略と追加隊自動接続、T3-L03: 年度途中復元・地理スナップショット更新。V3/本体/資源経済は未承認。独立試験のみ、Pages変更なし。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、T3/3局所V2検証済・新CI未確認、全WAR完成0/10。次はT3専用CIを確認し、残課題の優先順位と全統合ゲートへの追加工程をユーザーとレビュー。以下は履歴。

## 2026-12-30 WAR-07h T2/3 共通名簿・帰還接続 V1（最新工程）
ユーザー明示採用のT1契約を実装。基準main [a1d4b95](https://github.com/gohamanojapan-afk/civitas-world/commit/a1d4b9517dc24ed7bca23618cad446639318268f) の文書push CI全4成功（索引[52607482105](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52607482105)、化学52607482244/52607482050/52607482142）。S1、S2、R2の既存機構を再利用。WarSharedReturn独立接続：S1 bindingsと07g人口正本の結合から戦別名簿/予約導出、別戦新規登録後も旧戦帰還継続。S1/S2の同一liveインスタンス照合、既存R2経路計画の純粋関数planReturn抽出・共有、既存S1.returnHome、S2.rollover、07e.evaluateRealignmentを使用。終戦イベント/戦状態/帰還予定のみ別保持し、到着バッチの事前検査、年境界先行、同郷最終帰還で解放、終戦後追加拒否、年度履歴保存。旧R2 API/旧試験・既存数理式・係数・凍結対照は保持。S2の同値別台帳受理を参照同一性確認へ変更（接続契約のみ）。
V1事前予算1/1.5/2秒、代表5条件合格、0.256秒、再実行0.170秒・バイト一致、人口/予約集合/所属対応残差各0、既存5試験（S1/S2/R2/07g/S3）JSONバイト一致。新戦継続・旧戦最終帰還を確認。数理モデル本体の変更なし。詳細 [T2](evaluation/independent-war-shared-return/README.md)・[結果](evaluation/independent-war-shared-return/result.json)。限定：新規の年初接続を前提、復元や任意の外部直接書込みは対象外、追加は境界時の外部確定入力、地理の自動更新・継戦貢納省略・停戦位置・複合イベント真正性/順序・本体/資源経済等の既存保留を維持。V1だけで全統合V2採用をしない。新CI待ち。独立研究コードのみ、公開ゲーム変更・Pages公開なし。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、T2/3実装・局所検証済（CI未確認）。次はT2 CI確認後T3/3統合V2、S3旧再現の新接続検証・既存16回帰・採否/残課題整理。以下は履歴。


## 2026-12-30 WAR-07h T1/3 共通部隊名簿・帰還接続設計（最新工程）
ユーザー明示指示によりT1設計・記録のみ。基準main [fc71eca](https://github.com/gohamanojapan-afk/civitas-world/commit/fc71ecaa8dce31b119cbf27c6989104ea4a8d8cb) のpush CI全10成功（S3専用[52606368256](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52606368256)、R3 52606368141、R2 52606368220、S2 52606368194、S1 52606368201、旧統合52606368299、索引52606368163、化学52606368104/52606368127/52606368372）。S3-L01の原因は旧R2が初期の部隊名簿と予約を複製保持し、S2の新規登録を参照できないこと。既存07g人口台帳＋S1 bindingsを唯一の部隊・戦ID正本とし、戦別名簿・未帰還状態・有効予約は都度導出する案を推奨。終戦状態・確定帰還イベントのみ別管理し、帰還の前後で人口と予約の同一live台帳を参照する。旧R2の帰還計画・旅程関数・鞍替え・S2年度履歴を再利用、既存数理モデル・係数・旧試験・対照は不変。詳しい契約、代替案、検証条件、保留は [WAR-07 詳細設計](roadmap-history/2026-12-29-war07-continuation-design.md) のT1章。T1は設計文書のみ、実装・V1/V2新規検証なし、今回文書CI未確認。全統合ゲート保留、V3/本体/公開未実施。親WAR分母未確定、子07 7/10、孫07h 8/8暫定、追加T1/3設計済（T総3枚暫定）、S3/3局所V2とCI済、全WAR完成0/10。次はT1文書CI確認とユーザーのT2実装承認後に限り接続実装・V1。T3は統合V2と採否。以下は履歴。


## 2026-12-30 WAR-07h S3/3 共通予約台帳の独立V2再検証（最新工程）
基準main 796062ec1d196117f710042b12177ea333e5184b、S2専用[52538587776](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52538587776)を含むpush CI12件成功（S1回帰52538587728、R3回帰52538587826、数値52538587679、Codex52538588157）。既存S1/S2/R2/07b/07gを直接再利用。新規試験・記録・CIのみ、既存数理モデル・係数・旧試験・対照・公開ゲーム不変。事前予算1/1.5/2秒/試験、旧核10/15/20秒。V2代表4条件（同年度部分解除→新戦登録、帰還中の年越し、同郷追加隊最後の帰還、失敗原子性/年度履歴）実測0.342秒、再実行0.184秒・バイト一致、人口残差0・予約集合残差0。既存16試験群合格（12 JSON一致、旧核62/98/123確認、最大人口残差1.137e-13、主権8/8）。51入力ファイルのblob一致。詳細 [S3](evaluation/independent-war-reservation-v2/README.md)・[結果](evaluation/independent-war-reservation-v2/result.json)。
採否：共通予約の局所V2条件付き合格。旧07bの同年度古い予約による拒否をS2経由で回避、旧07fの年越し予約復活なし、帰還中予約維持、他戦予約維持。重大な残課題S3-L01：R2から同年度個別解除→S2で新戦の部隊登録成功後、旧R2.advanceToが新部隊を名簿外と判定し未帰還旧隊の処理を拒否（状態不変）。R2名簿・旧ロックとS1/S2の単一正本への接続は未完。07f追加隊/継戦貢納省略・地理/年度途中復元・同一live人口同一性検証・複数戦イベント真正性/順序などは保留。追加隊は試験側で明示登録、終戦/経路等は外部確定入力。全統合V2ゲート保留、V3/本体未承認。次はS3専用CI確認後、共通名簿へのR2帰還イベント接続契約をユーザーとレビューし、追加工程の採否を決める。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、S3/3局所検証済・新CI待ち、全WAR完成0/10。以下は履歴。


## 2026-12-29 WAR-07h S2/3 共通予約・年度接続（最新工程）
基準main f4757c9943869252718bcb723c289df28e2c2c4f S1専用52537946951成功、他CI確認時10/11成功・数値実行中。独立WarReservationYearを追加。既存07b候補/順序/容量検証を毎回新しい検証用台帳で再利用し、実予約はS1のみ、年度内開始履歴は独立保持。新戦の全配分・部隊ID・SM・予約を事前検査後にS1で出征、年越しは人口年度のみ進め、履歴リセット、予約はlive未帰還から導出。帰還はS1経由。既存モデル・試験・係数不変。暫定：年度内地理スナップショット固定、各集落1初期部隊、既存戦IDはS1 bindingsから復元、年度途中の履歴復元未対応。旧R2経路/終戦イベント・07f追加隊/継戦スキップの自動接続は未実施、S3で接続契約検証し残課題分類（全統合ゲート保留）。V1代表4条件、予算1/1.5/2秒、人口残差0期待。ローカル実行なし、expected.jsonは期待値、専用CI待ち。親総数未確定、子07 7/10、孫07h 8/8暫定、S2/3実装、次S3はCI確認後。


## 2026-12-29 WAR-07h S1/3 共通動員予約台帳（最新工程）
基準main 9a3e9f661e053f82344dd6ac418d30189ea4616b の設計記録CI全4成功（52536338955/52536338929/52536338882/52536338765）。既存07g WarPopulationLedgerとR2の帰還・同郷ロック契約を再利用。独立WarReservationLedgerは部隊ID→戦IDの対応を保持し、live人口台帳の未帰還部隊から集落予約を導出する（重複した可変ロックを作らない）。同戦別隊許可、他戦拒否、同郷最後の帰還で解除、他戦維持、重複帰還拒否。既存人口の出征・帰還処理を呼び出す。復元時は全活動隊の対応必須。帰還イベントは外部で確定しreturning状態のみ受理。S1は独立層、旧07b/07f/R2接続・年境界・新戦の年度制限はS2、V2はS3。既存数理モデル・係数・試験不変。
V1予算1秒/1.5診断/2停止、代表4条件、人口残差0を期待し、既存07g回帰もCIで確認する。今回ローカル実行未実施、期待値ファイルは実測ではない。専用CI成功まで検証未完了。詳細 evaluation/independent-war-reservation/README.md。外部イベント真正性・複数戦統合等の既存保留維持。親WAR分母未確定、子07位置7/10、孫07h位置8/8暫定、S1/3実装、統合保留。次はS1 CI確認後S2。


## 2026-12-29 WAR-07h 共通動員予約台帳 採用・実装計画（最新工程）
ユーザー明示採用。基準main 6f8de35bcfac3c99e2e711460fba7e794a8196f0、R3 CI全7成功（専用52535753382）。R3で再現した同年度個別解除不能・年越し時の古い予約復活を解消する。共通予約台帳を唯一の有効予約正本とし、出征時登録、同郷の当該戦全部隊帰還後解除、年越しは有効予約のみ維持、新規開戦は正本参照。上位宗主国の年度内開戦制限は別の履歴として維持し、解除で消さない。同一戦追加隊は別ID、固定SM、人口台帳を再利用。旧07b/07f/R2の予約は独立接続で参照・同期し、競合時は正本を優先する設計。原子的登録・失敗時無変更・他戦予約維持を検証。既存数理モデル、係数、既存試験は変更しない。
実装計画（暫定3カード）：S1/3 共通予約台帳・個別帰還解除、V1代表3〜5条件（同郷複数隊、二重予約、他戦保持、重複帰還）。S2/3 年境界・新戦登録接続、V1（帰還済み予約非復活、帰還中維持、年度開戦制限維持、同時刻順序は既存年境界先行）。S3/3 R3再現ケースのV2再検証・既存回帰、人口/予約残差0、古い予約による拒否解消を確認。各V1予算1秒/1.5診断/2停止を暫定とし、実行前に確認。V2予算は実行前に設定。未解決契約は停止・記録し、外部イベント真正性、複数戦・同時受諾順、混合SM戦闘、経済資源、本体統合等の既存保留を維持。V3なし。
現行再開位置 S1/3。設計採用・計画のみ、実装/検証未実施。親WAR分母未確定、子07位置7/10、孫07h位置8/8暫定、R1〜R3完了、S0/3実装済、全統合ゲート保留、全WAR完成0/10。以下は履歴。


## 2026-12-29 WAR-07h追加工程 R3/3 独立統合V2再検証（最新工程）
基準main [b226768](https://github.com/gohamanojapan-afk/civitas-world/commit/b226768ce4c5f101e14cce41dbab7e587ca8b50c) のR2専用[52532457794](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52532457794)、R1 52532457796、旧統合52532457703、索引52532457922、Codex52532457756、数値52532457650、化学52532457742/52532457649/52532457768 全9成功。既存WAR資産を再利用し、数理モデル・対照・既存試験は一切変更しない。R3は検証・記録・CIのみ。事前予算1/1.5/2秒（旧核10/15/20秒）、V2代表4条件と既存14試験群合格（再現された不具合を含む期待値確認）、新V2 0.290秒、10結果バイト一致、旧核62/98/123確認、主権8/8。人口・予約残差0（旧核最大人口残差1.137e-13）。
[詳細](evaluation/independent-war-integration-r3/README.md) [結果](evaluation/independent-war-integration-r3/result.json) [試験](scripts/test-independent-war-integration-r3.mjs)。L01はR1契約内で解消：365日年越し→別隊8人・固定SM→367日評価35→子従属領域拡張→総宗主国受諾→367/369/371日帰還→同郷96・予約解放→新年度新戦予約可。帰還前鞍替え拒否、全帰還後のみ直接親変更、子孫関係維持。L02/L03はR2契約内で改善。ただし同年度、56日個別解放後も旧07bは58日全帰還まで拒否；帰還中年越しでは旧07fが帰還済みcの予約を引き継ぎ、全帰還後も古いx予約が残る再現。外部確定イベント・経路・受諾後の領域/名簿再束縛は試験側契約であり自動化未実施。
採否：R3実施完了、独立接続条件付き合格、全統合V2ゲート保留（CI成功とは区別）。新CI未確認。次はユーザーと動員予約の単一正本・年境界と新戦登録の同期契約をレビューし、承認後に独立接続修正の範囲を確定。残る外部イベント真正性、複数戦・同時受諾順、混合SM戦闘/生産/貢納/経済/資源等は保持。V3/本体/公開未実施。親WAR総数未確定・子07位置7/10・孫07h位置8/8暫定・追加R3/3実施済（CI確認待ち）、全WAR完成0/10。以下は過去の記録。

## 2026-12-29 WAR-07h追加工程 R2/3 終戦・実帰還・動員予約解除（最新工程）
基準main [d570e8d](https://github.com/gohamanojapan-afk/civitas-world/commit/d570e8d3703a544ff32d1fae57d3d4cd901a6bf5) のR1専用[52531139084](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52531139084)、旧統合52531138831、索引52531139132、Codex52531138847、数値52531138931、化学52531139061/52531138898/52531138867 全8成功。ユーザー承認済のR2。検索「帰還・予約・移動時間・鞍替え」：07g returnHome/markReturning、warJourney routeDistanceKm/travelDays、07b priority、07e鞍替え、R1名簿・位置を直接再利用。新規独立接続層で終戦通知を受領、確定済み全隊の現在中心・通過経路・通常速度を入力、検証後に帰還状態へ。逆順経路の計算済み到着時刻で生存者のみ民間へ一度加算。同郷の全隊帰還後だけ有効ロック解除、他戦は維持。全帰還後は戦後処理可・旧priority全戦予約解除、鞍替えは完全名簿で既存関数を呼ぶ。新年度priority.recordStartに有効ロックの排他ガードを接続。
[V1詳細](evaluation/independent-war-return-sync/README.md) [結果](evaluation/independent-war-return-sync/result.json) [実装](codex/src/independent-war-return-sync.mjs)。事前予算1秒/1.5診断/2停止（旧journey 10/15/20秒）、代表4条件合格、0.291秒、人口残差0、再実行一致、旧07g/07b/07f/07e/R1結果5件バイト一致、journey123確認・残差1.137e-13。実験例終戦367、帰還367/369/371、同郷民間96、旧ロック順次解除、新年度予約拒否→成功、帰還前鞍替え拒否→帰還後成功。不正/重複イベント拒否。
L02/L03は独立接続層で対処、ただし旧07bは全戦一括解放しか持たず同年度内の個別再予約を保守的に遮断し得る（有効ロック解放と区別）。経路/終戦通知の真正性は外部契約、連続位置/複数戦・次年度境界/新戦名簿再束縛・同時受諾順・戦後政治確定/資源経済等は保留、R3で接続範囲と残課題を明示。V2再検証・V3・本体未実施、旧数理モデル/係数/試験/公開不変。新CI未確認。
現行再開位置：R2 CI確認後 R3/3統合V2再検証（R1/R2/旧全回帰、統合契約の残課題を再現・採否）。親WAR分母未確定・子07位置7/10・孫07h位置8/8暫定・追加2/3位置（R2実装/V1済、CI待ち、V2ゲート保留）。全WAR完成0/10。以下旧再開記述は履歴。

## 2026-12-29 WAR-07h追加工程 R1/3 共通部隊台帳・年越し同期（最新工程）
ユーザー明示採用：共通部隊台帳、終戦後の実帰還と予約解除。追加工程をR1 年越し同期、R2 終戦・実帰還・同郷全隊帰還後ロック解除、R3 統合V2再検証・既存回帰に分割（暫定3）。基準main [4c7bd03](https://github.com/gohamanojapan-afk/civitas-world/commit/4c7bd031f86c736b22f78dee541f815e5f8d03a0) のV2専用[52528822190](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52528822190)、索引52528822212、化学52528822160/52528822356/52528822222 全5成功。検索「部隊台帳・停戦・年越し・継戦」、既存07gのlive人口台帳、07cの不変位置/時刻、07f年境界、07d評価を直接再利用、独立接続層のみ追加。365倍数の境界時刻を先に処理し、停戦4日を保持、元の隊位置と最新人口を合成、追加隊は固定SM・別ID・出身地中心で停戦終了まで待機（暫定接続規約、追加隊の停戦中移動は未確定）。同時刻停戦終了も年越し先行、過去時刻・未同期名簿・二重境界拒否。完全名簿を維持、他戦の隊位置は除外。外部確定済み追加人数/SMのみ使用、通常移動の変更なし。
[V1詳細](evaluation/independent-war-pause-sync/README.md) [結果](evaluation/independent-war-pause-sync/result.json) [実装](codex/src/independent-war-pause-sync.mjs)。事前予算各1秒/1.5診断/2停止、代表4条件合格、人口残差0、0.451秒、再実行一致、旧07g/07c/07d/07f結果4件バイト一致。年越し後追加隊を含む評価35・民間52、旧本隊不変（合成例）。L01は独立接続層で対処、V2再検証未実施。L02/L03未解決、複数停戦の全体同期・移動/帰還イベントの供給・次年優先台帳・被占領地の動員権限等は保留。V3、資源、本体接続未実施。旧数理モデル/係数/既存試験/公開ゲーム不変。新CI未確認。
現行再開位置：R1 CI確認後 R2終戦・実帰還・動員予約解除の独立接続。全隊帰還後の鞍替え・戦後完了、同郷に複数隊がいれば最後の帰還までロック、人口は各実帰還時一度だけ戻す。親WAR分母未確定・子07位置7/10・孫07h位置8/8暫定・追加1/3位置（R1実装済/V1局所済、CI待ち、V2ゲート保留）。全WAR完成0/10。以下過去の再開記述は履歴。

## 2026-12-29 WAR-07h 独立統合V2検証（最新工程）
ユーザー明示承認。基準main [5684435](https://github.com/gohamanojapan-afk/civitas-world/commit/56844352489d86c48d1f52d6d3f4807177bc5ef6) の07f専用[52526190281](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52526190281)、索引52526190115、Codex52526190079、数値52526190072、化学52526190165/52526190001/52526190071 全7成功。既存07a〜g・凍結係数・旧試験を再利用し、モデル変更なし。V2代表4条件：占領→4日停戦→継戦判定、従属連鎖→終戦通知、年越し/追加別隊、全帰還→鞍替え。人口・予約残差0、0.363秒、再実行バイト一致。旧07a〜g結果7件完全一致、旧interval/groups/journey 62/98/123項目、sovereignty 8/8成功。旧戦闘核最大人口残差1.137e-13、予算内。固定WAR-03b係数やholdout再推定なし。試験側の明示入力・受諾後スナップショット再束縛のみであり、自動統合ではない。
統合ゲート未通過：L01 年越し後旧停戦スナップショットには新隊なし、07d拒否（再現）；L02 全帰還後も07f旧ロック残留（再現）；L03 終戦通知のみで自動帰還なし、受諾イベント真正性/同時親子順・完全帰還範囲・状態同期の契約未確定。既存の異SM戦闘核接続・SMゼロ優先順・経路距離・生産/貢納・資源等保留は維持。[V2詳細](evaluation/independent-war-integration/README.md) [結果](evaluation/independent-war-integration/result.json) [試験](scripts/test-independent-war-integration.mjs)。新専用CI未確認。既存コード/旧試験/係数/公開ゲーム不変。
現行再開位置：07h CI確認後、L01〜03の接続契約レビュー（独立修正は別承認）→V2再検証。V3/本体接続未承認。親WAR分母未確定、子07位置7/10、孫8/8位置（暫定、独立実装7/8・専用CI済7/8・V2実行済/ゲート保留）、全WAR完成0/10。過去の再開記述は履歴。

## 2026-12-29 WAR-07f 独立年越し・追加動員 / V1（最新工程）
ユーザー明示承認。基準main [81b4370](https://github.com/gohamanojapan-afk/civitas-world/commit/81b43707a71a5971efc69d1cec7230d840c20d34) の07e専用[52522917927](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52522917927)、索引52522918115、Codex52522918028、数値52522917989、化学52522917906/52522917896/52522918258 全7成功。検索「年越し・追加動員・人口台帳・予約」、既存07g nextYear/productionPopulation/mobilize と07b予約スナップショットを直接再利用、07c絶対ゲーム日を維持。365日境界のみ1年進め、継続戦の新年貢納省略通知、既存隊・位置/停戦データ維持、旧予約は排他ロックで引継ぎ（旧人数を再減算しない）、追加は外部確定人数/SMで民間→別IDの新隊、同郷でも吸収しない。帰還中戦争への追加は禁止。入力は全未帰還隊の戦争対応および旧予約と一致必須。新規戦争スケジューラへのロック適用・解除/帰還同期、次回境界入力更新、自然人口/経済処理、停戦と新規隊配置・戦闘核接続は07h等へ保留。実装 [モデル](codex/src/independent-war-year.mjs) [検証](evaluation/independent-war-year/README.md) [結果](evaluation/independent-war-year/result.json)。V1事前予算1秒/1.5秒診断/2秒停止、4条件81確認、人口残差0、0.219秒、再実行一致、07g/07b旧結果バイト一致。V2/V3未実施、資源未接続、既存コード/試験/係数/公開ゲーム不変。新CI未確認。
現行再開位置：07f専用CI確認後、WAR-07h独立モデル群統合V2の契約レビューと別途実装承認。親WAR分母未確定、子07位置7/10、孫実行順7/8（暫定、実装7/8、専用CI済6/8）、全WAR完成0/10。07hで旧回帰、年境界・台帳・状態/イベント順等の接続検証を集約。V3と本体統合は別承認。以下の旧再開位置は履歴。

## 2026-12-29 WAR-07e 独立鞍替え・従属連鎖・終戦 / V1（最新工程）
ユーザー明示承認で07eのみ実装。基準main [eb01736](https://github.com/gohamanojapan-afk/civitas-world/commit/eb017362bee8391718183ae1da722f73a761e20c) の索引52521885254・化学52521885247/52521885281/52521885322全4成功、07d専用[52513563080](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52513563080)含む7件全成功。既存07a階層、07d凍結距離係数、07g台帳を再利用し、既存コード・旧試験・係数変更なし。敗戦・交渉・損失反映・対象全隊帰還済の時だけ外部供給期待値を既存係数で比較し、勝者側厳密優位なら直接親のみ変更。07d受諾結果は別フェーズで対象勢力と受領先を明示し、下位含む全領地を探索集合に追加、敵総宗主国の受諾で終戦フラグ。直轄所有・下位親・人口不変。鞍替え時の探索集合は自動拡張しない（受諾のみ明示）。[実装](codex/src/independent-war-affiliation.mjs)・[検証](evaluation/independent-war-affiliation/README.md)・[結果](evaluation/independent-war-affiliation/result.json)。V1事前予算1秒/診断1.5秒/停止2秒、代表4条件130確認、人口残差0、0.140秒、再実行一致、07d結果一致、sovereignty8/8。V2/V3未実施、資源未接続。暫定：首都距離・期待値の供給、全帰還範囲と損失確定、受諾順/親子競合、真正性と再適用、年境界、終戦実帰還は統合時に要確認。全旧回帰は07hのV2へ。新規専用CI未確認、旧CI設定変更なし、本体/公開ゲーム不変。
現行再開位置：07e専用CI確認後、WAR-07f 年越し・追加動員の契約レビューと別途実装承認。親WAR分母未確定、子07位置7/10、孫実行順6/8（暫定、実装6/8、専用CI済5/8）、全WAR完成0/10。以下は以前の履歴で、過去の再開位置はこの節に従う。全体検証方針V1/V2/V3/VDは引き続き現行。

## WAR-07d 独立継戦評価（2026-12-29 JST、最新）
ユーザー明示承認で07dのみ独立実装。基準main [f285fb0](https://github.com/gohamanojapan-afk/civitas-world/commit/f285fb00771e4664197ad08e1dfd3e8ba43247da) の07c専用CI [52512252224](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52512252224)、索引52512252317、Codex52512252230、数値52512252219、化学52512252353/52512252459/52512252189 全7成功。既存WAR-03b凍結JSON（p=1.138,d1=1,d0=10、閾値1は開戦用で変更なし）を直接読み込み、07a所有台帳を再利用、07c完了位置・07g固定SM×残存人数を読み取り。累積占領域隣接の指定対象集落を仮想評価、最大正差の同点全候補を要求候補にし、外部回答が受諾なら全受諾、全拒否なら本隊距離・同距離外部乱数で候補を返す。不利なら停戦選択肢。人口・位置・所有・階層・予約を更新しない。暫定契約：対象・陣営・民間防衛値・抽象距離は外部指定、全活動隊に同係数、撤退帰還隊除外、正差許容1e-9、候補ごと独立仮定で二重計上拒否。150条件1978項目、人口残差0、位置・領土・人口不変、0.391秒、再実行と07a/b/c/g回帰バイト一致。資源未接続。複数受諾順、距離・陣営・民間防衛値供給の本体契約、実帰還/年境界、全対象隊保証、戦争/外交発生と旧保留は統合時に検討。新CI未確認。親WAR分母未確定、子07位置7/10、孫実行順5/8（暫定、実装5/8、専用CI済4/8）、全WAR完成0/10。次はCI確認後07e鞍替え・従属連鎖・終戦の契約レビュー、実装は別承認。既存モデル・係数・旧データ・本体・公開ゲーム不変。
[モデル](codex/src/independent-war-continuation.mjs)・[試験](scripts/test-independent-war-continuation.mjs)・[条件/結果](evaluation/independent-war-continuation/README.md)・[JSON](evaluation/independent-war-continuation/result.json)。

## WAR-07c 独立占領・4日停戦（2026-12-29 JST、最新）
ユーザー明示承認で07cのみ独立実装。基準main [46d6a8e](https://github.com/gohamanojapan-afk/civitas-world/commit/46d6a8ec6405766cc485b921584a976a2739976e) の専用CI [52511158989](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52511158989)、索引52511158871、Codex52511158783、数値52511158767、化学52511158802/52511158826/52511158842全7成功。既存warJourneyは終戦時全隊帰還するため変更せず、07aを直接再利用、07gを読み取り対照。外部確定済み局地戦で攻撃勝利時に防衛集落1タイルの直轄ownerのみ移転、防衛勝利・引分では不変。4ゲーム日停戦、移動中は指定済み隣接次中心に到達後停止、予定が4日超なら4日境界で中心化する暫定離散表現（通常速度の変更なし）。静止隊は不動、部隊・人口台帳・階層・予約は変更なし。72条件8659項目合格、人口残差0、0.416秒、再実行および07a/07b/07g回帰バイト一致。資源量は未接続で保存検証対象外。中心化前の連続位置、全対象隊供給、実帰還同期、再適用防止、年境界を跨ぐ停戦と年次イベント順、継戦評価/鞍替えと旧保留は統合時に検討。新CI未確認。親WAR分母未確定、子07位置7/10、孫実行順4/8（暫定、実装4/8、専用CI済3/8）、全WAR完成0/10。次はCI確認後07d継戦評価の契約レビュー・別途実装承認。既存モデル・固定係数・旧データ・本体/公開ゲーム不変。
[モデル](codex/src/independent-war-pause.mjs)・[試験](scripts/test-independent-war-pause.mjs)・[条件/結果](evaluation/independent-war-pause/README.md)・[JSON](evaluation/independent-war-pause/result.json)。

## WAR-07b 独立貢納順序・開戦制限（2026-12-29 JST、最新）
ユーザー明示承認により07bのみ独立実装。基準main [1309489](https://github.com/gohamanojapan-afk/civitas-world/commit/1309489ec6ba281a7338a3e3b1ebfbde2255b7de) の専用CI [52509162012](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52509162012) と索引52509161856、Codex52509161904、数値52509161859、化学52509161882/52509161883/52509161955、全7成功。07gの残りブラウザー52508041642含む全7成功。07a階層台帳・07g人口台帳を直接照合し、年内高位優先、祖先開戦後の同年下位開戦禁止（解放後も維持）、隣接owner/祖先による要求候補、直接親のみ貢納先、安定集落IDによる攻防予約の重複拒否を実装。要求・開戦・実動員の意思決定は外部、人口・所有権は不変。暫定：年初スナップショット、同深度ID順、内部紛争は保留、集落ごと同時一戦の排他予約。年越し予約持越し・実動員/帰還同期・同時変更・同郷分割・貢納量/受諾・旧保留事項は未解決。局所Node24 2938項目、64隣接辺部分集合、予約・人口残差0、0.292秒、再実行および07a/07g回帰バイト一致。新CI未確認。親WAR兄弟分母未確定、子07位置7/10、孫実行順3/8（暫定、実装3/8、CI済2/8）、全WAR完成0/10。次はCI確認後07c占領・4日停戦の契約レビュー、実装は別承認。既存モデル・本体・固定係数・旧データ・公開ゲーム不変。
[モデル](codex/src/independent-war-priority.mjs)・[試験](scripts/test-independent-war-priority.mjs)・[条件/結果](evaluation/independent-war-priority/README.md)・[JSON](evaluation/independent-war-priority/result.json)。

## WAR-07a 独立階層・直轄台帳（2026-12-29 JST、最新）
ユーザー明示実装承認。基準main [1a8a477](https://github.com/gohamanojapan-afk/civitas-world/commit/1a8a477bed5cdb8680edc1926b4e264f8f948efd) の07g専用CI [52508041603](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52508041603)、索引CI 52508041692、化学3件52508041645/52508041705/52508041722成功。数値エンジン52508041628・ブラウザー52508041642実行中を確認、独立工程のみ条件付き継続（本体接続なし）。
直轄owner（タイル1対1）と直接宗主国（勢力0/1）を分離、既存Codex validateNestedMembershipを直接再利用し、自己従属・循環拒否を暫定安全契約とする。既存aggregateUniqueMembershipRecordsで人口集計対照、既存07g台帳は無変更。鞍替えは直接親のみ変更、下位関係と直轄維持、単一タイル直轄移転と区別。貢納先は直接親のみ、配下領域は一意集合。外交・占領の承認は呼出側（本カードは発生判定なし）。[モデル](codex/src/independent-war-territory.mjs)・[試験](scripts/test-independent-war-territory.mjs)・[条件/結果](evaluation/independent-war-territory/README.md)・[結果JSON](evaluation/independent-war-territory/result.json)。局所Node24 1451項目合格、全256親割当で125森林受理/131循環拒否、タイル・人口残差0、0.478秒、再実行バイト一致、既存sovereignty回帰8/8。新CI未確認。親WAR分母未確定、子07位置7/10、孫実装2/8（暫定、07g専用CI済1/8）、全WAR完成0/10。次はCI確認後07b貢納順序・開戦制限の契約レビュー、実装未承認。首都喪失・領地なし勢力・解放・同時変更・大規模性能・実際の外交接続・旧保留を維持。既存核、データ、係数、本体、他系列不変。


## WAR-07g 独立人口台帳実装（2026-12-29 JST、最新）
ユーザー明示承認。基準main [034c594](https://github.com/gohamanojapan-afk/civitas-world/commit/034c5940eacc12703429783bf4aea7f187fad361) のpush CI 52507203484/52507203560/52507203586/52507203454 全成功。固定SM・出身ID・初期人数を保持、出征/帰還の一回移転、絶対残存値による戦死差分、年越し追加隊を独立管理。現在SM=0の撤退・降伏は判定通知のみ、SM=0の新規編成なし。自然増減は外部確定差分の明示記帳のみ（制度未採用）。既存warGroups/warJourney、SM13整数移転を照合し、連続量・年越し台帳不足のため独立拡張。既存核、WAR-03b採用係数、凍結データ、他系列、本体は不変。
[モデル](engine/src/models/independent-war-population.mjs)・[試験](scripts/test-independent-war-population.mjs)・[条件/結果](evaluation/independent-war-population/README.md)・[結果JSON](evaluation/independent-war-population/result.json)。局所Node24 213項目合格、最大残差0、0.259秒、再実行バイト一致。独立CI・索引CIは新コミット後確認。親WAR兄弟分母未確定、子WAR-07位置7/10、孫実行順1/8（暫定・実装1/8、CI未確認）、全WAR完成0/10。次はCI確認後07a階層従属・直轄の契約レビュー（新規実装未承認）。位置/イベント順/自然人口規則/復元/異SM戦闘接続は保留、その他前記保留も維持。Pages変更なし。従来の実装未承認は本カードのみ解除。


## 2026-12-29 WAR-03b 距離係数の正式採用（最新）
ユーザー明示採用「良いですね もうこれで行きましょう」および正式記録化の指示。基準 [e7eac0d](https://github.com/gohamanojapan-afk/civitas-world/commit/e7eac0d79b53c404876b3e5912880a2231a9058d) の[WAR専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52491831594)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52491831671)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52491829658)、化学3件（52491831584/52491831539/52491831588）全6件成功を確認。
**採用（独立仮想ゲームの設計仕様、実装・統合承認ではない）**：検定前凍結済み候補 p=1.138、d1=1、d0=10、潜在比開戦判定境界1を変更せず正式採用する。[固定候補](evaluation/independent-war-random/fixed-candidate.json)、[判定結果](evaluation/independent-war-random/fixed-evaluation.json)、[実験・再現](evaluation/independent-war-random/README.md)。距離は防衛タイルからのタイル数。w(d)=1 (d≤1)、0 (d≥10)、((10−d)/9)^1.138 (1<d<10)。攻撃本隊と防衛本隊は重複加算せず、援軍に距離係数を適用し、潜在値を比較する。検定の共通qは相殺、既存同点処理（差の数値許容1e−9）は維持。開戦判断はあくまで候補判定、実際の勝敗は既存戦闘モデルで決まる。検定の係数表（d=0..11）：1.000000000, 1.000000000, 0.874557623, 0.751265757, 0.630388305, 0.512271140, 0.397389415, 0.286441548, 0.180569402, 0.082048760, 0.000000000, 0.000000000（表示丸めのみ、原式を正とする）。
採用理由：教師216判定151勝69.907%、捕捉97.419%。独立検定194判定135勝69.588%、目標差−0.412ポイント、Wilson95%区間62.786〜75.629%、捕捉135/141=95.745%（区間91.028〜98.035%）。既存warJourneyの295000項目・人口残差0・再現CI成功。70%は下限ではなく目標付近の設計基準、同等性の証明ではない。直線22部隊、k=.025、SM=q=.5、4ゲーム日/タイル、独立整数一様50..300の仮定範囲での採用。異なる配置・分布・係数・経路・複数局地戦・集落/外交接続への一般性は未検証。新条件で再検定するまで既採用値は再調整しない。使用済検定1000は再現のみ、旧360/180（旧180未実行）・旧990・LINE-01・教師/検定データ・凍結候補・既存核をバイト単位で保持。
**進捗と次ゲート**：親WAR兄弟分母未確定、子03b位置3/10（全WAR完成0/10の実装指標を維持）。旧較正1–3/6はCI確認済、旧4–6は実行せずRANDOM-01の教師探索・独立検定・本採用判断に置換して閉じる（旧工程完了数を偽らない）。代替経路の設計上の3工程は完了（教師探索/独立検定/正式採用、採用文書CIは本コミット後に確認）。次はWAR-07降伏・身代金・戦後処理の設計契約レビュー（残存1/2と撤退・帰還・所属・台帳の競合等、既存§24以降と保留課題を再確認）。WAR-07実装・本体接続・他工程は未承認。今回文書/状態/索引のみ、実験新規実行・モデル・係数変更・公開ゲーム変更なし。過去の「未採用」「次」「CI待ち」は履歴。主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。


### 最新CI修正記録（2026-12-29 JST）
初回コミット [1012077](https://github.com/gohamanojapan-afk/civitas-world/commit/101207733e3fd95a21b92ce46470aa7f5f03fd95) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52491266906) は失敗。教師集計・検定2000走、295000項目、勝敗141/859/0、人口残差0は成功。失敗箇所はNode22と24のべき乗の1 ULP差（最大1.111e−16）でJSON全文同一検査が不合格。評価スクリプトの距離係数表示値だけ絶対誤差1e−14を許容、固定候補・集計・信頼区間・各検定IDと判定を厳密照合する。候補・検定結果・既存モデルは一切変更せず、Node24ローカル再照合・元結果バイト一致。初回索引・化学3件・Pages成功。修正CI待ち。


## 2026-12-29 WAR-03b-RANDOM-01 — 固定候補の独立検定（最新）
ユーザー明示承認。基準 [56cf30e](https://github.com/gohamanojapan-afk/civitas-world/commit/56cf30e6e3a5aaa4d2ff1df32f6f259eac1b1c4a) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52488902448)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52488902566)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52488900340)、化学3件全成功。RANDOM-01教師生成はCI確認済。仮想ゲームの教師1000条件のみで選んだp=1.138、d1=1、d0=10、潜在比境界1を検定前固定。既存warJourney・既存条件をそのまま再利用し独立検定1000条件×2刻み=2000走（再現確認でさらに2000走）。[条件・結果・再現](evaluation/independent-war-random/README.md)、[固定候補](evaluation/independent-war-random/fixed-candidate.json)、[判定結果](evaluation/independent-war-random/fixed-evaluation.json)。教師216判定151勝（69.907%、捕捉151/155=97.419%）、独立検定194判定135勝（69.588%、Wilson95% CI 62.786–75.629%、捕捉135/141=95.745%、Wilson95% CI 91.028–98.035%）。全条件A141/D859/未決0、TP135/FP59/FN6/TN800、目標差−0.412pt、区間に70%を含む（同等性の証明ではない）。295000項目合格、全帰還、人口残差0、最大刻み差1.265e-12日／4.491e-12ゲーム人口単位、2回バイト一致（1025.003/1005.643ms）。旧990・較正360・旧検定180未実行・LINE-01・教師データ・既存核・ゲーム本体・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。新CI/Pages待ち。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫旧3/6 CI確認済、旧4–6保留。本補助独立検定1/1ローカル済。次は独立検定の結果レビューと候補採用判断・較正ロードマップ再計画。許容幅/最低件数/正式採用は未確定、固定候補の再適合は禁止。検定は使用済み（再現CIのみ可、今後の新候補選択には新独立条件が必要）。ゲーム内仮定分布に限る。係数正式採用・本体統合・WAR-07以降未承認。


## 2026-12-29 WAR-03b-RANDOM-01 — 独立教師・検定セット（最新）
ユーザー明示承認。基準 [91fb2ad](https://github.com/gohamanojapan-afk/civitas-world/commit/91fb2ad277ed9e0f1dc9739eef3dd9527609f8b2) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52482669181)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52482669206)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52482666868)、化学3件全成功。LINE-01 CI確認済。単一倍率では距離係数の識別が難しいため独立仮想ゲーム22部隊・k=.025・SM=q=.5・4ゲーム日/タイル、各初期値整数一様50..300（暫定仮定）、固定seed2種で教師1000・検定1000条件。[条件・再現](evaluation/independent-war-random/README.md)、[教師結果](evaluation/independent-war-random/train-result.json)。既存warJourney直接再利用。入力2000条件重複0、生成一致。教師1000×2刻み2000走、295000項目合格、攻撃155勝・防衛845勝・未決0、全帰還、人口残差0、最大刻み差1.336e-12日／4.832e-12ゲーム人口単位、2回バイト一致（1405.100/2532.722ms）。新検定1000は入力のみ、戦闘実行0・勝敗閲覧0。旧990・較正360・旧検定180（未使用）・LINE-01・既存核・ゲーム本体・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。新CI/Pages待ち。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫3/6 CI確認済。本補助研究1/1ローカル済、較正4/6未着手。次は教師のみを用いる候補比較契約の確定（70%前後、潜在比境界1固定、距離係数候補、許容幅、捕捉率、最低件数）。新旧検定は未実行を維持し、候補凍結まで使用しない。15.5%は仮想入力全体の集計、判定後勝率ではない。係数採用・本体統合・WAR-07以降未承認。


## 2026-12-29 WAR-03b-LINE-01 — 直線22部隊の補助実験（最新）
ユーザー明示承認。基準 [30c2c56](https://github.com/gohamanojapan-afk/civitas-world/commit/30c2c56b2f49faf00b946b2334fff9f4bc01881d) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471254051)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471253889)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471251124)、化学3件・health check 全7成功。WAR-03b-3はCI確認済3/6。ユーザー指定の独立仮想ゲーム条件（22部隊、k=.1、SM=q=.5、4ゲーム日/タイル、a=1〜3を.05刻み）を既存warJourneyで計算。[条件・再現](evaluation/independent-war-line/README.md)・[全結果](evaluation/independent-war-line/result.json)・[グラフ](docs/independent-war-line.html)。41条件×2刻み=82走、12013項目合格、人口残差0、最大刻み差4.806e-11日／2.630e-10ゲーム人口単位、全41終結・全帰還、攻撃26勝・防衛15勝・未決0、再実行バイト一致、旧核283項目合格。条件内集計で確率推定ではない。SM=q対応と初期値q適用前は実験仮定。ゲーム本体・旧990・較正360・未使用検証180（実行・結果閲覧0）、ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。新CI/Pages待ち。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫3/6 CI確認済。今回独立補助1/1ローカル済（較正4/6は未着手）。ユーザー訂正：70%以上ではなく70%前後、潜在比境界1は固定。許容幅・比較候補・母集団は次の判断で確定し、今回研究のレビュー後に較正4/6の再計画へ。固定距離表・本体統合・WAR-07以降未採用/未承認。過去記録のnext/70%下限記載は履歴。


## 2026-12-29 WAR-03b-3 — 距離減衰候補比較（最新）
[較正記録](evaluation/independent-war-calibration/README.md)／[比較実験](evaluation/independent-war-calibration/compare-candidates.mjs)／[保存結果](evaluation/independent-war-calibration/candidate-comparison.json)。基準 [a0a9e91](https://github.com/gohamanojapan-afk/civitas-world/commit/a0a9e9151f6a7a3fe11f0f31fab623151427b9db) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52451036720)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52451036678)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52451035111)、化学3件・health check全7成功。較正360条件×6候補（2160判定）・1443項目合格、25.189ms（再実行31.792ms、バイト一致）。6候補は異なる表だが全360判定が一致し、仮想ゲーム内の勝率・捕捉率とも同値、距離減衰候補の識別不能。戦闘再実行0、未使用検証180条件の実行・結果閲覧0。仮想ゲームの固定条件内の結果のみで、実世界への適用なし。条件分布・q/k/速度は仮定。固定値・閾値・本体統合・WAR-07以降は未採用/未承認。既存核・旧990条件・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。 親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫3/6ローカル済・CI確認2/6。新CI成功後、次4/6で70%暫定下限・捕捉率・最低件数の評価を確認する。現行閾値で下限を満たすため、閾値の追加探索は不要とする契約を維持し、候補識別不能を採用保留として扱う。保留180条件は5まで未実行。

## 2026-12-29 WAR-03b-2 — 較正データ生成（最新）
[較正記録](evaluation/independent-war-calibration/README.md)／[実験](evaluation/independent-war-calibration/run-calibration.mjs)／[保存結果](evaluation/independent-war-calibration/calibration-result.json)。既存WAR-JOURNEY-01を直接再利用（GROUPS/INTERVAL間接、DISTANCE参照）。基準 [e7af71f](https://github.com/gohamanojapan-afk/civitas-world/commit/e7af71f2a4055150a59f57267c5761593a4cc052) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52448243361)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52448243331)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52448241931)、化学3件・health check、全7成功。較正360条件（120対照、8家族）×2刻み720走、12602項目合格。全360終結、未決34、未完0、人口残差0、最大刻み差4.114e-9日/9.537e-9ゲーム人口単位、302.973ms（再実行380.166ms、バイト一致）、既存283項目再実行合格。保留180条件は実行0・結果未閲覧。固定入力・等重み・仮定q/k/速度と閉鎖人口の仮想ゲーム条件のみ（実世界に適用しない）。固定距離表・閾値・本体統合は未採用、WAR-07以降未承認。既存核・旧990条件・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。 親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫2/6ローカル済・CI確認1/6。新CI成功後の次3/6は保存済み較正結果のみを使用した候補比較。保留180条件は5まで実行・閲覧しない。

## WAR-CALIBRATION-01 — 条件生成（新規実験補助）
[条件・検証記録](evaluation/independent-war-calibration/README.md)／[generator](evaluation/independent-war-calibration/conditions.mjs)。既存 WAR-DISTANCE-01 の結果スキーマとWAR-JOURNEY-01の入力契約を参照。数理核は変更なし。540条件（較正360・未使用検証180、12家族=8+4、無援軍対照180）、一致重複0、旧990条件への一致0、2711項目合格、2回生成バイト一致（17.832/12.285ms）。戦闘実行0。 新CI待ち。

### WAR-DISTANCE-01 CI確認
実装版 [fac5a0e](https://github.com/gohamanojapan-afk/civitas-world/commit/fac5a0e58bfac4db664073928c6bb56b1d4e5e86) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444291330)・[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444291484)・[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444289235)・化学3件、全6成功。専用job 162234707747の距離実験/成果物upload成功（war-distance artifact 18112376773）、Pages build/deploy/report成功。独立カード6/6ローカル・CI済。WAR全10工程完成0/10、固定距離表は未採用。新規開発停止、ユーザー判断待ち。今回の追記は結果保存のみ。

## WAR-DISTANCE-01 — 独立距離寄与の条件付き評価
[実験](evaluation/independent-war-distance/run.mjs)／[結果・再現条件](evaluation/independent-war-distance/README.md)／[保存値](evaluation/independent-war-distance/result.json)。WAR-JOURNEY-01直接再利用（GROUPS/INTERVAL間接）、457辺平均参照。2070走（990条件×2刻み＋45対照×2刻み）、25814項目合格、人口残差1.137e-13人、刻み差8.445e-9日/2.795e-8人/3.152e-11割合、514.567ms。旧283＋2430項目再実行合格。 検索語：war distance contribution 戦闘 距離 寄与。仮定k・q・速度、等重み条件、平均辺距離の抽象変換。候補は対照戦闘時間の残余割合、実参加時間割合と勝敗変化・損失差を区別。兵力換算の妥当性・観測較正・固定値採用は保留。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降と本体統合未承認。 新CI待ち。

### WAR-SENSITIVITY-01 — 独立仮定k・時間刻み感度
- [実験](evaluation/independent-war-sensitivity/run.mjs)／[記録](evaluation/independent-war-sensitivity/README.md)。既存WAR-JOURNEY/ GROUPS/INTERVAL直接再利用、225走/2430項目ローカル合格。検索語：war coefficient sensitivity 戦闘 係数 感度 刻み。絶対時間未較正、新CI未確認。

### WAR-JOURNEY-01 — 独立イベント移動/帰還
- [モデル](engine/src/models/independent-war-journey.mjs)／[試験](scripts/test-independent-war-journey.mjs)／[記録](evaluation/independent-war-journey/README.md)。WAR-GROUPS-01、numeric、457実辺距離を直接再利用。SM13整数台帳・年次移住は契約参照。閉鎖人口と到着順123項目ローカル合格。検索語：war journey arrival return 移動 到着 帰還 人口保存。経路選択・実時間較正・新CI未確認。

### WAR-GROUPS-01 — 独立個別部隊・撤退閾値
- [モデル](engine/src/models/independent-war-groups.mjs)／[試験](scripts/test-independent-war-groups.mjs)／[記録](evaluation/independent-war-groups/README.md)。WAR-INTERVAL-01・numericを直接再利用。SM13整数人口移転は契約のみ。閉鎖人口、個別撤退と主力終了、98項目ローカル合格。検索語：war groups, withdrawal, 戦闘 撤退 人口保存。移動・帰還・実時間較正・新CI未確認。

### WAR-INTERVAL-01 — 独立固定q連続区間（暫定・ローカル検証済）
- [モデル](engine/src/models/independent-war-interval.mjs)／[試験](scripts/test-independent-war-interval.mjs)／[記録](evaluation/independent-war-interval/README.md)。既存numeric.mjs直接再利用、SM13整数移転とは別。検索語：Lanchester, ランチェスター, battle, war, 戦闘, 人口保存。RK4固定区間、62項目ローカル合格。イベント・撤退未実装、専用CI未確認、実時間校正なし。

### WAR-DESIGN-RECOVERY — 独立人的余剰・貢納・戦闘・移住（設計、未実装）
- [WAR再設計・交易/移住接続の決定記録](roadmap-history/2026-12-29-independent-war-design.md) の再利用表。発掘： [SM13](engine/src/models/sm13.mjs) 人口動員/復員・疲労、[SM12設定](engine/src/models/configured-diplomacy.mjs)、[戦争移行](codex/src/war-transition.mjs)、[防衛](engine/src/models/dawn-defense.mjs)、[旧二財市場](evaluation/independent-tech-02c-market.mjs)、[人間移住M2/R2](roadmap-history/2026-12-27-independent-migration-selection.md)、[prototype移住](controller/prototype-migration.mjs)、[ナイル移住結果](evaluation/independent-nile-migration-3-5.json)、[隣接距離](evaluation/dawn-parameter-lab-v1/real-lateral-links.json)。検索語：war, military, battle, tribute, diplomacy, migration, surplus, 戦争, 防衛, 貢納, 人的余剰, 移住。
- 再利用候補の特定のみ。整数/連続量、年/日、戦力/人口、旧二財/新三財、支配圏の条件を照合してから決定。既存核・対照を変更せず、catalogの実装索引は増やさない。


### SETTLEMENT-REDESIGN-RECOVERY — 三財・幸福度・防衛接続（設計資料、未実装）
- [集落再設計・旧チャット復元監査](roadmap-history/2026-12-29-settlement-redesign-handoff.md)：旧91タイル、SIMPLE-01、TECH/TRADE、旧DC009d/eへの根拠リンク、選好結果 JSON と分布/PCA図4件。検索語：集落、人口、三財、工業上限、候補10、飽和、幸福度、混雑B、肉食動物、防衛。
- 再設計契約は回収済み設計意向と未確定式の区別が必要。旧モデルの置換承認・新規検証なし。実装前に候補原典、単位、保存・CIを照合し、既存核を勝手に再生成しない。


既存コードを移動・複製せず、原典・実験・検証結果を索引化する。GitHub main が正式記録。[catalog.json](model-library/catalog.json) は機械可読索引、基準版は [4dd2aa8](https://github.com/gohamanojapan-afk/civitas-world/commit/4dd2aa8ff39f6267f11487d5c72d2680eb5b7605)。旧 civitas の仕様原典は [references/source.json](references/source.json) から参照（変更禁止）。

## 新規モデル作成前の必須検索

1. 欲しい現象・保存量・入力出力・空間/時間単位と境界を先に定義。
2. 本索引を現象名・同義語・英語名・関数・DC/W3/SM番号で検索。ローカルなら `node scripts/search-model-library.mjs 地下水 水頭`、`node scripts/search-model-library.mjs 植生 再生`。GitHubのみなら catalog.json の groups と inventory、ソース検索、DEVELOPMENT-KNOWLEDGE/ROADMAPを使う。候補が無い場合もソース本文（git grep）、関連テスト・旧実験・Git履歴を追加検索する。
3. 候補の実装とテストを読み、旧CIの対象commit、単位、状態量、外部flux、刻み、空間解像度、適用範囲、収束/保存/未解決を照合。名称一致のみで採用しない。CI成功と観測校正は別。既存コードを直接importするか、薄い境界・単位・時刻adapterを作る。数理核のコピーを避ける。
4. 作業記録に「検索語／候補パス・版・CI／採用・棄却理由と互換性／再利用・adapter・拡張・新規の分類／最小回帰試験」を残す。該当既存モデルがあれば優先。重複実装や既存詳細モデルの簡略置換を既定にしない。新規が本当に必要なら不足現象と比較対照を明示してから実装する。ユーザー承認が必要な設計変更は従来どおり承認を得る。
5. 追加・改修後は索引・カード・証拠を同じコミットで更新。ファイル一覧はGitの追跡パスを正規索引として自動取得する。`--check` は実在する参照先を検査し、保存済み一覧との差分は通知のみ。`--refresh` はGitHub上の閲覧用スナップショット更新として任意。履歴・凍結対照は残す。検索手続の記録はCIの機械的存在検査だけでは代替できない。

## 優先再利用カード（初回発掘）

### HYD-LOCAL — 局所水循環・土壌水・根・毛管

- 対象: 局所水深mm、年単位、広域体積m³への変換は面積を使用。土壌/地表/地下水と根の取水。
- 候補: [dawn-lab-water-compartments.mjs](engine/src/models/dawn-lab-water-compartments.mjs)、[dawn-lab-soil-water.mjs](engine/src/models/dawn-lab-soil-water.mjs)、[dawn-lab-root-water.mjs](engine/src/models/dawn-lab-root-water.mjs)、[dawn-lab-root-groundwater.mjs](engine/src/models/dawn-lab-root-groundwater.mjs)、[dawn-lab-capillary.mjs](engine/src/models/dawn-lab-capillary.mjs)、[dawn-lab-humus-water.mjs](engine/src/models/dawn-lab-humus-water.mjs)、[dawn-lab-coupled-water.mjs](engine/src/models/dawn-lab-coupled-water.mjs)
- 実験: [water-compartment-intervention.mjs](evaluation/dawn-parameter-lab-v1/water-compartment-intervention.mjs)、[soil-water-runoff.mjs](evaluation/dawn-parameter-lab-v1/soil-water-runoff.mjs)、[capillary-drought.mjs](evaluation/dawn-parameter-lab-v1/capillary-drought.mjs)、[coupled-water-cycle.mjs](evaluation/dawn-parameter-lab-v1/coupled-water-cycle.mjs)、[ideal-region-25.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-25.mjs)
- 旧CI: [51556456782](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51556456782)（dd684cd、成功）
- 限界: CIは組合せ実験の旧版。各候補の個別CIと境界・単位は使用前に照合。

### HYD-HEAD — 地形・地下水頭差・河川流下・湖沼越流

- 対象: 等/異水頭、傾斜差、有限越流、河道滞留、実地理地下水。理想試験9条件水収支最大1.062e-7 m³。
- 候補: [dawn-lab-bounded-lateral.mjs](engine/src/models/dawn-lab-bounded-lateral.mjs)、[dawn-lab-distributed-aquifer.mjs](engine/src/models/dawn-lab-distributed-aquifer.mjs)、[dawn-lab-groundwater.mjs](engine/src/models/dawn-lab-groundwater.mjs)、[dawn-lab-terrain-spill.mjs](engine/src/models/dawn-lab-terrain-spill.mjs)、[dawn-lab-water-routing.mjs](engine/src/models/dawn-lab-water-routing.mjs)、[dawn-lab-water-compartments.mjs](engine/src/models/dawn-lab-water-compartments.mjs)、[dawn-lab-hydro-network.mjs](engine/src/models/dawn-lab-hydro-network.mjs)、[dawn-lab-basin-network.mjs](engine/src/models/dawn-lab-basin-network.mjs)、[dawn-lab-regional-geometry.mjs](engine/src/models/dawn-lab-regional-geometry.mjs)
- 実験: [ideal-hydrology.mjs](evaluation/dawn-parameter-lab-v1/ideal-hydrology.mjs)、[real-regional-ground.mjs](evaluation/dawn-parameter-lab-v1/real-regional-ground.mjs)、[basin-network.mjs](evaluation/dawn-parameter-lab-v1/basin-network.mjs)、[floodplain-cycle.mjs](evaluation/dawn-parameter-lab-v1/floodplain-cycle.mjs)、[hydro-head-seepage.mjs](evaluation/dawn-parameter-lab-v1/hydro-head-seepage.mjs)
- 旧CI: [51555563084](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51555563084)（04a6459、成功）、[51533362727](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51533362727)（709b0d5、成功）
- 限界: 水頭は標高だけで決まらない。固定下流河道、海面逆流等は未結合。観測校正未完。

### HYD-NET — 有限海洋・大気・降水・閉鎖/開放流域

- 対象: 3/25タイル、3年、96/384/1536刻み。25タイル水残差最大1.223e-5 m³、384/1536全体貯留差最大1.206%。
- 候補: [dawn-lab-rain-network.mjs](engine/src/models/dawn-lab-rain-network.mjs)、[dawn-lab-ocean-network.mjs](engine/src/models/dawn-lab-ocean-network.mjs)、[dawn-lab-distributed-network.mjs](engine/src/models/dawn-lab-distributed-network.mjs)、[dawn-lab-soil-water.mjs](engine/src/models/dawn-lab-soil-water.mjs)、[dawn-lab-root-groundwater.mjs](engine/src/models/dawn-lab-root-groundwater.mjs)、[dawn-lab-water-compartments.mjs](engine/src/models/dawn-lab-water-compartments.mjs)
- 実験: [ideal-ocean-network.mjs](evaluation/dawn-parameter-lab-v1/ideal-ocean-network.mjs)、[ideal-region-25.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-25.mjs)、[rain-network.mjs](evaluation/dawn-parameter-lab-v1/rain-network.mjs)、[rain-network-scale.mjs](evaluation/dawn-parameter-lab-v1/rain-network-scale.mjs)
- 旧CI: [51555867154](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51555867154)（500b8e9、成功）、[51556456782](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51556456782)（dd684cd、成功）
- 限界: 固定降水重み等、湖面拡張/地形閾値・観測校正課題。

### PLANT-CNP — 光合成・根・種子・世代・枯死・有機物還元

- 対象: rootCarbonStep: kg元素CNP/m²、有限大気炭素。generationStep: CNP連続cohort。regenerationStep: kgDM/ha・kgN/ha（別契約）。localStep: kg元素/m²、根・種子・落葉の閉鎖CNP。
- 候補: [dawn-lab-root-carbon.mjs](engine/src/models/dawn-lab-root-carbon.mjs)、[dawn-lab-plant-generation.mjs](engine/src/models/dawn-lab-plant-generation.mjs)、[dawn-lab-regeneration.mjs](engine/src/models/dawn-lab-regeneration.mjs)、[dawn-lab-integrated-plants.mjs](engine/src/models/dawn-lab-integrated-plants.mjs)、[dawn-lab-plant-decomposer.mjs](engine/src/models/dawn-lab-plant-decomposer.mjs)、[dawn-lab-plant-strategy-competition.mjs](engine/src/models/dawn-lab-plant-strategy-competition.mjs)、[dawn-lab-primary-food.mjs](engine/src/models/dawn-lab-primary-food.mjs)、[dawn-lab-local-food.mjs](engine/src/models/dawn-lab-local-food.mjs)
- 実験: [ideal-region-primary.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-primary.mjs)、[plant-regeneration.mjs](evaluation/dawn-parameter-lab-v1/plant-regeneration.mjs)、[plant-decomposer-cycle.mjs](evaluation/dawn-parameter-lab-v1/plant-decomposer-cycle.mjs)、[plant-decomposer-millennium.mjs](evaluation/dawn-parameter-lab-v1/plant-decomposer-millennium.mjs)、[local-food-test.mjs](evaluation/dawn-parameter-lab-v1/local-food-test.mjs)
- 旧CI: [51567310074](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567310074)（3efcf43、成功）、[51571690596](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51571690596)（bd8e34d、成功）、[51669828078](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51669828078)（2a73cb4、成功）、[51671153349](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671153349)（d9ff259、成功）
- 限界: 別モデルの物理量を混用しない。local-foodは指定水分・光・無限酸素。収束・統合・校正は試験別。

### MIC-CNP — 土壌微生物・有機物分解・鉱物CNP・酸素

- 対象: 既存統合・局所鉱物試験。微生物CNP・酸素・成長/維持/休眠等を候補化。
- 候補: [dawn-lab-microbial-cycle.mjs](engine/src/models/dawn-lab-microbial-cycle.mjs)、[dawn-lab-microbial-simultaneous.mjs](engine/src/models/dawn-lab-microbial-simultaneous.mjs)、[dawn-lab-microbial-autonomous-survival.mjs](engine/src/models/dawn-lab-microbial-autonomous-survival.mjs)、[dawn-lab-microbial-growth-budget.mjs](engine/src/models/dawn-lab-microbial-growth-budget.mjs)、[dawn-lab-microbial-necromass.mjs](engine/src/models/dawn-lab-microbial-necromass.mjs)、[dawn-lab-organic-pools.mjs](engine/src/models/dawn-lab-organic-pools.mjs)、[dawn-lab-nutrient-cycle.mjs](engine/src/models/dawn-lab-nutrient-cycle.mjs)、[dawn-lab-nitrogen-fixation.mjs](engine/src/models/dawn-lab-nitrogen-fixation.mjs)、[dawn-lab-phosphorus.mjs](engine/src/models/dawn-lab-phosphorus.mjs)、[dawn-lab-oxygen-coupled.mjs](engine/src/models/dawn-lab-oxygen-coupled.mjs)、[dawn-lab-local-food.mjs](engine/src/models/dawn-lab-local-food.mjs)
- 実験: [ideal-region-ecosystem.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-ecosystem.mjs)、[local-mineral.mjs](evaluation/dawn-parameter-lab-v1/local-mineral.mjs)、[local-food-test.mjs](evaluation/dawn-parameter-lab-v1/local-food-test.mjs)
- 旧CI: [51558684059](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51558684059)（a2b4c00、成功）、[51673243560](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51673243560)（f235336、成功）
- 限界: 51558684059は一部収束未達、51673243560は干ばつ後回復未達。CI成功を機構全体の妥当性としない。

### AQUA-TRANSPORT — 水域生態・溶存資源と微生物の移流

- 対象: 局所輸送台帳、付着/水域生物代謝、一次生産と消費者。
- 候補: [dawn-lab-aquatic-metabolism.mjs](engine/src/models/dawn-lab-aquatic-metabolism.mjs)、[dawn-lab-aqueous-network.mjs](engine/src/models/dawn-lab-aqueous-network.mjs)、[dawn-lab-aqueous-gas.mjs](engine/src/models/dawn-lab-aqueous-gas.mjs)、[dawn-lab-microbial-habitat-transport.mjs](engine/src/models/dawn-lab-microbial-habitat-transport.mjs)、[dawn-lab-primary-food.mjs](engine/src/models/dawn-lab-primary-food.mjs)
- 実験: [ideal-region-transport.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-transport.mjs)、[ideal-region-aquatic.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-aquatic.mjs)、[ideal-region-primary.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-primary.mjs)
- 旧CI: [51560400968](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51560400968)（d19ba91、成功）、[51562387702](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387702)（677dd0a、成功）、[51571690596](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51571690596)（bd8e34d、成功）
- 限界: 粗刻みで一部収束未達、非等面積・実地理への転移は要検証。

### FOOD-LOCAL — 局所食物網・捕食・腐肉・備蓄・干ばつ

- 対象: 100年局所共存例あり。CNP最大2.415e-15 kg/m²（51672274929）。5年干ばつ対照など。
- 候補: [dawn-lab-local-food.mjs](engine/src/models/dawn-lab-local-food.mjs)、[dawn-lab-primary-food.mjs](engine/src/models/dawn-lab-primary-food.mjs)、[dawn-lab-herbivore.mjs](engine/src/models/dawn-lab-herbivore.mjs)、[dawn-lab-predator.mjs](engine/src/models/dawn-lab-predator.mjs)、[dawn-lab-scavenger.mjs](engine/src/models/dawn-lab-scavenger.mjs)、[dawn-lab-local-migration.mjs](engine/src/models/dawn-lab-local-migration.mjs)、[dawn-lab-resource-allocation.mjs](engine/src/models/dawn-lab-resource-allocation.mjs)
- 実験: [local-food-test.mjs](evaluation/dawn-parameter-lab-v1/local-food-test.mjs)、[local-coexistence.mjs](evaluation/dawn-parameter-lab-v1/local-coexistence.mjs)、[local-mineral.mjs](evaluation/dawn-parameter-lab-v1/local-mineral.mjs)、[local-resilience.mjs](evaluation/dawn-parameter-lab-v1/local-resilience.mjs)、[local-spatial-drought.mjs](evaluation/dawn-parameter-lab-v1/local-spatial-drought.mjs)
- 旧CI: [51669828078](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51669828078)（2a73cb4、成功）、[51671153349](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671153349)（d9ff259、成功）、[51672274929](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672274929)（7b829d1、成功）、[51673243560](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51673243560)（f235336、成功）
- 限界: 指定水分・光・酸素境界、強い干ばつで回復しない場合あり。空間・統合・観測校正未確定。

### ROAD-CONTROL — ROAD/SINGLE 簡略診断用・凍結対照

- 対象: 100年単一親対照。固定水スカラー、CNP保存。C/Fと19親133サブは凍結保持。
- 候補: [road-renew.mjs](evaluation/dawn-parameter-lab-v1/road-renew.mjs)、[road-choice.mjs](evaluation/dawn-parameter-lab-v1/road-choice.mjs)、[road-guild.mjs](evaluation/dawn-parameter-lab-v1/road-guild.mjs)
- 実験: [road-renew-test.mjs](evaluation/dawn-parameter-lab-v1/road-renew-test.mjs)
- 旧CI: [51712620216](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51712620216)（ceecdd8、成功）、[51712620257](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51712620257)（ceecdd8、成功）
- 限界: 光合成、水文、枯死・循環なし。生物物理の本体として置換利用しない。

旧CIは今回GitHubでrun結論と対象SHAを再取得。現在版の全機構の再試験ではない。主要24 engine モジュールはソースの公開関数を調査し catalog の inspectedExports にblobとともに保存。各カードの候補全部の使用可否・テスト対応は利用時に確認。

## 全体索引（ファイル数、モデル数ではない）

- model: 223
- experiment: 161
- test: 448
- workflow: 281
- evidence: 222
- otherSource: 327

engine/src/models の全実装候補、実験runner、テスト・workflow・実験結果/文書、controller/world/codexなどの関連コードを発見できる。数式・仕様・過去結果の意味的全件監査ではない。未整理候補を未検証とも検証済とも一律に扱わない。経済・人口・労働などもファイル索引と日本語→英語の検索別名から発掘でき、使用の都度詳細カード化する。

## 今回の開発再開位置

即時モードの実行カードは [ROADMAP-INSTANT.md](ROADMAP-INSTANT.md)。現行 A01（検索・契約調査のみ）。

SINGLE-01の簡略固定水対照は比較研究の史料として保存（枯死・光合成・水循環なし）。SINGLE-01bで新たな類似の枯死式を追加する案は保留し、既存 HYD-LOCAL/HYD-HEAD/HYD-NET/PLANT-CNP/MIC-CNP/FOOD-LOCAL を検索・照合して再利用する SINGLE-REUSE-01 に進む。まず単一タイルで既存水・植物・土壌の内部循環（連続量、有限外部台帳、自然死・再生）を接続するための契約を特定。次に2–5タイルで水頭差・河道を既存関数で検証。必要な精度と計算予算は事前設定。19親133サブ・C/F固定対照、固定holdout・457目標、既存係数と物理核は保持。ROAD-03は保留。


A02回帰CI51716519723成功、原データ保存・索引修正。次A03は索引CI確認後。


A03回帰CI51717048956成功、原データ保存。次A04植生再生・世代交代。詳細 DEVELOPMENT-STATE.md。


A04回帰CI51717411296成功、原データ保存。次A05微生物・有機物分解。詳細 DEVELOPMENT-STATE.md。


A05単体CI51717732108成功・原データ保存。C対照の干ばつ後残存有機物14.16%刻み差未達を保持。次A06接続設計、正式採用前収束検証。


## EC-RECYCLE / EC-RETURN（2026-12-25 接続監査）
[EC詳細ロードマップ](ROADMAP-EC.md) §5を再利用カードとする。旧EC-02b [51739643125](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51739643125) / EC-03 [51740061854](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51740061854) 成功を確認。独立回収/処理/返却・配分・土壌/大気/水/風/海洋の候補ソース、blob、適用条件・最小回帰・未接続を記録。新EC統合は未実装。個別の旧CIは使用時照合。現行はEC-04a。旧HEADのモデル欠落1・workflow/evidenceの並び不一致を実ツリーの再分類・sortで修正、索引CI再確認待ち。


## 2026-12-25 EC-06c 生物利用への接続
EC-06c1：EC→生物接続。EC-06b洪水CI [51748440814](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748440814) 成功、8条件、最大残差1.4211e-14、44.08ms。索引CI [51748441005](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748441005) 失敗は新洪水workflowの未登録（実験失敗ではない）なので索引修正。基準HEAD 6c5d275e25dc8e8015a676a808bd7ddd209dba92。
- ソース監査：ecSpeciesのcollectibleは現時点でlabileCのみ。deadC/N/P直接回収やN/P生成は未実装。processECはlabileC酸化→CO2のみ。returnECはCO2/NH4/NO3/PO4を受け入れる。EC-05aはCO2だけ返却、shared growthBudgetStepにはNH4/NO3/PO4の植物吸収と微生物資源競争が既存。リンの吸着・脱着・風化（phosphorusStep）、炭素/酸素費用付き溶解、既存窒素変換もあり、新数理核は不要。既存洪水/風食は土壌質量＋deadCNPを移送、鉱物/吸着Pは未移送。自然粒子とEC生成物の直接同一視は禁止。
- 第一カードは [fixture](evaluation/dawn-parameter-lab-v1/ec-bio-uptake.mjs) でreturnEC→同一shared resources→growthBudgetStepを直接接続（既存kernel・係数不変）。1m²、1年192等刻み、決定論、閉CNP・酸素消費台帳、合成EC生成物のみ、post-maintenance条件（維持反応自身は対象外）、植物吸収費用/O2制約あり、直接吸収のnull対照。EC off/on×7条件＝14（空、NH4、NO3、両方、Pなし、Nなし、O2なし）、1e-10基準、3秒目標、4.5秒診断、6秒停止。ローカルNode実行成功: CNP最大2.22e-16、O2台帳最大2.74e-15 kg/m²、184.47ms。NH4+Pで微生物C成長0.000541272、植物NH4吸収0.009762674、P吸収0.001886354。NO3のみのN供給では植物NO3吸収0.009816801、微生物成長ゼロ（このdecomposer核はNH4を要求）。無酸素/EC offで吸収・成長ゼロ。N/P個別貯蔵は全植物の成長を示さない。専用CI/索引再CI待ち、公開ゲーム変更なし。
- 次 EC-06c2：溶存P↔吸着P/鉱物Pの既存phosphorusStepとshared phosphate台帳接続を局所対照で確認（同じ初期総P、吸着/脱着/風化on/off、二重計上なし）。c3：有限大気CO2→光合成、c4：既存自然分解によるN/P可用化と水輸送後の生物利用、必要時のみN/P生成の反応・費用契約（未定義はEC内部保留、無償生成禁止）。c5：風/洪水の鉱物・吸着Pの実輸送不足を必要性とともに検証、土壌stock二重計上禁止。各ゲート合格後EC-07、C/F/19親133子/457・固定holdout保持。

## 索引運用 v2（2026-12-25）
65f333b の索引CI [51750073005](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51750073005) 成功。英数字ID・パスを優先し、日本語別名は互換性のため保持。新規ファイルの一覧登録漏れのみでは停止しない。研究カードの参照整合性・過去CI証拠は保持。次はEC-06cのリン循環接続。物理核変更なし。


### EC-RETURN / wind-particle-P — 自然風食の鉱物態・吸着態リン（EC-06c5b）
- [既存風食](engine/src/models/dawn-lab-wind-erosion.mjs) の任意 particleP 拡張、[局所検証](evaluation/dawn-parameter-lab-v1/ec-wind-particle-p.mjs)、[CI](.github/workflows/ec-wind-particle-p.yml)、[詳細](ROADMAP-EC.md)。自然粒子均質混合・等面積のみ、旧呼出し互換。溶存・有機PとEC返却は別。旧風食CI 51747348863/51747527534成功、新CI [51751905725](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905725) 成功（68.303ms、最大残差1.0658141036401503e-14）、旧対照再CIと索引成功。次は洪水と受取側生物利用。


### CARBON-OXIDATION — aerobic carbohydrate / metabolic water / local energy
[共通核](engine/src/models/dawn-lab-carbon-oxidation.mjs)、[fixture](evaluation/dawn-parameter-lab-v1/carbon-oxidation-local.mjs)、[CI](.github/workflows/carbon-oxidation-local.yml)。既存ECのoxidation定数・配分・発熱出力を再利用。岩石mol反応・水移送・根炭素との違いと証拠は[EC-07chem-14a](ROADMAP-EC.md)。CH2O明示基質専用、C/H/O/エネルギー局所63条件pass、CI pending。CNP代理からの水自動生成禁止。次は逆光合成と所有権監査。

EC-07chem-14e: 14d CI51761330662/index51761330666 success. Reuse carbohydrate oxidation and waterTransferStep (extensive water, donor-limited simultaneous transfer) for 36 local cases fuel/O2/body water/loss. Metabolic water enters body once; prescribed urine-water and evaporative-water flux to soil/air, no solute chemistry or latent heat coupling. Verify C, O2, free plus bound water equivalent, energy and nonnegative stocks. 3s target/6s stop. CI pending; next integrate drinking and water-limited animal metabolism. No production kernel/public game change.


EC-07chem-14f: 14e CI51761554803/index51761554787 success. Existing waterTransferStep and carbohydrate oxidation reused; roadmap ROAD-02b records drinking not implemented. 36 synthetic cases finite drinking source, body water, fuel and O2; target .2 kg, loss .2 per step, hydration-limited optional activity capacity min(1,body/target), basal oxidation not disabled by dehydration. Verify water-equivalent conservation and metabolic-water benefit in zero-drinking arm. Coefficients provisional, no actual movement or mortality coupling; next shared drinking allocation and movement ownership. 3s target/6s stop, CI pending, public game unchanged.


EC-07chem-14g: 14f CI51761711049/index51761711148 success. Reuse allocateResources (08e oxygen allocation precedent) and waterTransferStep for one parent, seven children, three guilds, 24 synthetic cases. Finite accessible water, equal fractional demand fulfillment, reverse-order exact allocation, donor conservation and body target bounds. No direct soil-water extraction or calibrated drinking rates; no movement integration yet. 3s target/6s stop, CI pending. Next body-water ownership during movement and death. Public game unchanged.


EC-07chem-14h: 14g CI51761896019/index51761896061 success. Reuse road-layer.move zero-fee and waterTransferStep, two parents/two children, 36 synthetic cases movement fraction/death/release. Body water follows actual moved body fraction, death transfers water to carrion before prescribed release to soil. No direct disappearance, no production mortality or movement-cost integration; no predation or evaporation here. 3s target/6s stop, CI pending. Next microbial/EC water return and ownership integration. Public game unchanged.


EC-07chem-14i: 14h CI51762016864/index51762016868 success. Audited processEC and maintenancePathwayStep: generic labileC and legacy O2 ratios do not authorize chemical water. Reuse explicit carbohydrate oxidation, shared allocateResources and waterTransferStep in 27 synthetic aerobic microbe/EC cases. Separate soil and EC water ownership, prescribed half EC return, finite O2 and EC off, C/O2/water-equivalent/energy closure. No nitrogen reaction water, no production EC capacity integration or generic C conversion. 3s target/6s stop, CI pending; next audit integration ownership and resume road spatial gates. Public game unchanged.


EC-07chem-14j: 14i CI51762227383/index51762227359 success. Reuse photo/burn, road-layer.feed/move (zero fee), waterTransferStep in two-parent 27-case chained explicit carbohydrate fixture. Gross fixation→feeding→movement→animal respiration→remaining moved fuel transferred to carrion→microbial oxidation→EC residual oxidation→water return. Only fuel ledger tracked; synthetic body C is fixed carrier and not chemically converted. C/O2/free+bound water equivalent/chemical energy closure, EC off/on, no double count. Not full CNP or production integration; drinking, growth, mortality and travel cost remain separate gates. 3s target/6s stop, CI pending. Next restore 13b growth/feeding and zero-C residual N/P audit before 19/133 spatial integration. Public game unchanged.


EC-07chem-15a: 14j CI51762387613/index51762387581 success. Resume 13b growth audit. road-choice.metabolism legacy growth transfers reserve by C fraction; after C-only respiration reserve ratios diverge, so new body composition can drift. Reuse allocateResources coupled bundle for synthetic growth C:N:P=1:.1:.01 (existing road initial ratio, not calibrated). 54 cases zero/limited/excess C,N,P and demand; excess N/P retained even when C zero; CNP closure and nonnegative. No production growth hook yet, old control unchanged. 3s target/6s stop, CI pending. Next opt-in growth hook and feeding/metabolism regression. Public game unchanged.


EC-07chem-15b: 15a CI51762564267/index51762564173 success. Opt-in stoichiometricGrowth flag in road-choice.metabolism, default false preserves legacy. Reuse allocateResources with existing body ratio 1:.1:.01, after chemical respiration and starvation. 54 local cases C/N/P/O2, CNP/O2 closure, body ratio, zero growth if missing element. No feeding integration yet; next feed and spatial regression. 3s target/6s stop, CI pending. Public game unchanged.


EC-07chem-15c: 15b CI51762736618/index51762736492 and legacy road/metabolic CI51762736584/51762736646/51762736494 success. Reuse initialGuilds/react, chemical return and opt-in stoichiometricGrowth; seven active children sharing one parent, 24×192 steps, plant C/N/P and O2 gradients, grazing/predation/scavenging/death, CNP/O2 closure and body ratios. No movement or renewal, other initialized parent stocks inert. 3s target/6s stop, CI pending; next 19/133 spatial regression. Public game unchanged.


EC-07chem-16: 15c CI51762878612/index51762878610 success. User requests chemistry audit before spatial expansion. See CHEMISTRY-AUDIT.md for inspected kernels, gaps and ordered 16a–g gates. Pause 19/133 chemical integration until active reaction and physical water ownership gates pass; preserve prior controls. Audit is scoped, historical call-site inventory pending. Next 16a species/units/charge/proton contract, then nitrification. No numerical changes.


EC-07chem-16a: audit index CI51763212689 success. Reaction contract recorded in CHEMISTRY-CONTRACT.md; mol extent with explicit kg boundary, species/charge, signed acid-equivalent boundary (not pH), no generic C conversion. Bounded call-site search recorded, exhaustive historical inventory remains open. Next 16b local nitrification adapter and atom/charge tests. No numerical changes; spatial gate remains paused.

EC-07chem-16b: base `6ef1f2376d08fa7140235ccb7c64b3b75446011f`, 16a index [51763379602](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51763379602) success. Search nitrification/nitrogen/maintenance, EC-RECYCLE/MIC-CNP; existing maintenancePathways (historical [51487375369](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51487375369), ece25d84427f961568b87e4ddefd5074f832292c), maintenanceCommunityStep (blob 56e000f5), nitrogenSpeciesStep (d3b9a348), nitrifierStep (18dbf16f). The last two retain legacy N-only transfer and rounded O2/growth kinetics respectively. Reuse pathway species mapping and allocateResources in opt-in [nitrificationChemistryStep](engine/src/models/dawn-lab-nitrification-chemistry.mjs); no new kinetics, no changes to legacy kernels. Requested kg N converted to mol, simultaneous finite pre-step NH4/NO2/O2 allocation; exact chemistry coefficients, molecular water added once to local water, signed acid-equivalent boundary ledger (not pH). No within-step nitrite reuse. No energy/ATP yield or physical water routing claim. [Fixture](evaluation/dawn-parameter-lab-v1/nitrification-chemistry-local.mjs): deterministic single compartment pulse, NH4/NO2 0/1/3 mol, O2 0/.25/2/8 mol, demands 0/1/4 mol N, fixed nitrate/water/acid boundary, 324 factorial + 4 staged/shared/limited cases; analytical extent, N/H/O/charge closure (mol, tolerance 1e-10), nonnegative, input unchanged, zero flux, order invariance, legacy rounded-kernel regression and malformed inputs. 3s target/4.5s diagnostic/6s stop; local 328 cases success, max residual 3.552713678800501e-15 mol, 26.08ms, heap 9938720 B. CI pending; no public game change. Next 16c explicit CH2O denitrification and prescribed proton/buffer boundary after CI; 16d–g, 19/133, fixed C/F controls and historical inventory remain pending.


EC-07chem-16c-1 reuse audit: base 72204dc, index CI51765439843 success. Catalog search denitrif/nitrogen/maintenance found dawn-lab-denitrifiers.mjs (blob f45ec92f): moisture and O2 inhibition, finite nitrate/labileC, growth/death, CNP closure, rounded 15/14 C/N; maintenancePathways (738b5413) denitrifier labileC/nitrate to co2/n2; nitrogenSpeciesStep (d3b9a348) N-only nitrate to atmosphere; allocateResources (ff5a70b8) coupled finite inputs. Reuse existing kinetics and allocation; add opt-in explicit CH2O chemistry only, do not apply both legacy and new debits. Water and acid equivalents absent in legacy. Historical denitrifier CI not independently verified in this stage. Next 16c-2 exact mol/kg and prescribed proton boundary contract; no numerical changes, spatial gate paused.


EC-07chem-16c-2 contract: 5 CH2O + 4 NO3- + 4 H+ -> 5 CO2 + 2 N2 + 7 H2O. Per mol nitrate-N: consume 1.25 mol CH2O and 1 mol proton equivalents; produce 1.25 mol CO2, 0.5 mol N2, 1.75 mol H2O. Boundary stocks kg elemental fuelC/nitrate/n2/co2C and kg molecular water, signed acidEqMol (not pH). Demand kg nitrate-N per step from caller; extent mol N limited by finite explicit fuelC and nitrate using allocateResources. Require explicit prescribed proton boundary opt-in; signed ledger may become negative, representing external buffer exchange, not free proton stock. No implicit generic labileC conversion, no oxygen consumption or ATP yield; legacy kinetics/rounded coefficients unchanged, no duplicate debits. Atom/charge test includes signed boundary H; no closed aqueous speciation claim. Next 16c-3 opt-in kernel. No numerical code changes.


EC-07chem-16c-3: implemented opt-in engine/src/models/dawn-lab-denitrification-chemistry.mjs using allocateResources and exact 16c-2 coefficients. Explicit prescribed proton boundary required; signed acid ledger, finite CH2O and nitrate, no legacy changes or production integration. No new kinetics. Tests not yet executed; next 16c-4 local atom/charge/nonnegative and legacy regression, 3s/4.5s/6s budget. Spatial gate remains paused.


EC-07chem-16c-6 verified: commit 2017febed3f901bb9f1fa887a417f84d059687e7, dedicated CI51766610986 and index51766610964 success; 135 deterministic cases (108 local +27 sequential), C/N/H/O/charge tolerance 1e-10 mol and runtime <3s assertions passed. Exact log metrics not yet extracted. 16c local gate complete, prescribed external proton boundary and no production coupling remain limitations. Next 16d-1 audit existing urea hydrolysis/synthesis/excretion and N fixation/assimilation models; split into Instant micro-stages before implementation. Spatial gate remains paused.

EC-07chem-16d-14d (4/10 provisional): implemented isolated opt-in [carbonSkeletonSynthesisStep](engine/src/models/dawn-lab-carbon-skeleton-synthesis.mjs) per 14c, base fdcc3dedd7d568730cd9d67519d3c319c4a850f7; 14c index CI [51864139133](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51864139133) success. Reuses allocateResources (ff5a70b8) and carbohydrate.waterPerC (9b6b14db), compatible stocks with assimilation (4ed6853a); prebounds demand to finite fuel, water, work and both equivalent capacity headrooms, then coupled allocation. Explicit positive work cost/capacity required, signed acid diagnostic increment only, no second proton stock, no energy credit. No-synthesis null (zero demand) preserved; 5-C alternative analysis only. Local Node smoke: 3 checks passed (electron capacity-limited extent and C/work/acid balance, zero demand, invalid negative capacity); input unchanged. Not a dedicated conservation/edge-case regression yet. CI and Pages pending; no public game code or production/spatial integration changed. Next 14e dedicated deterministic analytical extent, zero stocks, saturation, invalid/nonfinite, C/H/O/charge/work conservation, immutability, no-synthesis reference and staged assimilation debit checks; 1e-10 mol tolerance, 3s target/4.5s diagnosis/6s stop; then 14f biomass contract. Upper hierarchy denominators remain unaudited.

EC-07chem-16d-14e (5/10 provisional): dedicated [fixture](evaluation/dawn-parameter-lab-v1/carbon-skeleton-synthesis-local.mjs) and [CI](.github/workflows/carbon-skeleton-synthesis-local.yml), tested locally against 73140f921ab02f7d5d521193f1bdf0d642aa50e3; preceding 14d CI at recheck: 13/14 successful, numerical engine 51864565138 in progress, integrity [51864565203](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51864565203) and coupled assimilation [51864565257](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51864565257) success; no Pages run observed for 14d push. Reuse 14d skeleton (95dc2eed), assimilation (4ed6853a) and allocator (ff5a70b8); prior local assimilation fixture d395f4dc pattern, no new reaction model. Deterministic one-compartment reference: independent analytic extent min and demand-zero null, 1458 factorial fuel/water/work/electron/proton/demand/signed acid cases; 81 staged synthesis cases plus 81 assimilation cases (NH4/NH3/work/demand), 2 saturation/depletion checks, 49 invalid stock/options cases; 1671 checks. Compare actual C/H/O/N/charge totals with explicit equivalents, acid diagnostic separately, finite capacity, exact once-only work debit, nonnegative, immutable state, zero flux. No organic C duplication. Acceptance 1e-10 mol and 1e-10 kJ; target 3s, diagnostic stop at 4.5s with progress, external 6s timeout. Local Node actual {"cases":1671,"maxResidualMol":1.4210854715202004e-14,"maxWorkResidualKJ":1.4432899320127035e-15,"elapsedMs":38.814762,"heapBytes":9893824}; all passed. Dedicated CI pending; no production code, public game or spatial change, no ATP/pH/thermodynamic or observation calibration. Next 14f biomass transfer contract after dedicated CI evidence. Upper hierarchy denominators remain unaudited; EC-07 7/10 and 16d 4/7 are positions, not completed stages.

EC-07chem-16d-14e CI verified (5/10 provisional): tested e1d78741c6622e0b9a687e398d365c80460f477d; dedicated [CI 51865021529/job 160348612151](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51865021529/job/160348612151) success, 2026-12-25T23:35:03.3637853Z {"cases":1671,"maxResidualMol":1.4210854715202004e-14,"maxWorkResidualKJ":1.4432899320127035e-15,"elapsedMs":29.897326,"heapBytes":5417280}; model library integrity [51865021511](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51865021511) success. Local and CI residuals agree; target 3s satisfied. No Pages deployment in matching push runs (test/docs only; no public game change, public deployment unverified). No changes to production code or numerical coefficients. Next 14f explicit organic N product -> biomass transfer contract and ownership (finite C/N/P/work, no duplicate legacy nitrate credit; molecular H/O boundary unresolved until contract). 14g–j and 16e–g, production and 19/133 C/F spatial test remain.


EC-07chem-16d-14g (7/10 provisional): isolated opt-in [biomassPrecursorTransferStep](engine/src/models/dawn-lab-biomass-precursor-transfer.mjs) implemented per 14f, base ced52489f111763f9f6219e5ea4c577585336d3a; 14f integrity CI [51865274278](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51865274278) success. Reuse allocateResources (ff5a70b8), prior 14f audit and assimilation (4ed6853a). Explicit finite organicN, phosphateP and workKJ, positive caller-specified P/work costs, prebounded extent, transfer to biomassOrganicN/biomassAssociatedP, associated C diagnostic only, no extra water/proton/electron/fuel/skeleton debit. Unchanged legacy and production code; no peptide synthesis or full biomass composition claim. Local execution not performed; CI pending. Next 14h deterministic conservation and constraint tests per 14f (3s target/4.5s diagnosis/6s stop); 14i ownership and 14j evaluation remain. Pages not verified.


EC-07chem-16e-03b: isolated explicit tripalmitin oxidation kernel engine/src/models/dawn-lab-lipid-oxidation.mjs, base 7d2b197b00aeff5df26561d8887afeeb83ea77de, prior integrity CI 51867247299 success. Reuse allocateResources and carbon-oxidation stock conventions; lipidC kg elemental C, oxygen/water kg molecular, co2C kg C. No energy credit pending explicit yield contract. Isolated JS smoke 9 cases C closure/nonnegative oxygen passed; full H/O and dedicated CI next 03c. No production integration or Pages verification.


EC-07chem-16e-03c: isolated JS regression 192 conditions, maximum C/H/O mass residual 7.105427357601002e-15 kg, tolerance 1e-10 kg; finite oxygen and substrate, water yield, nonnegative. Target 3s; dedicated CI actual module import pending. Base 75a8c23614075fb28389bf6eabb80c8eedcecf49; prior CI 51890555576:null,51890555602:success,51890555641:success,51890555548:success,51890555549:success,51890555532:success,51890555607:success,51890555621:success,51890555529:success,51890555565:success,51890555525:success,51890555642:success,51890555580:success,51890555653:success,51890555616:cancelled. No energy credit, production or Pages change. Next verify dedicated CI before 03d.


EC-07chem-16e-03d2: isolated glutamate oxidation engine/src/models/dawn-lab-glutamate-oxidation.mjs, base 8da14f7dd1d4eef000568c6ce478054209891d2b; previous CI 51890940939:null,51890940962:success. Reuse allocator and existing organicN/nh3N elemental kg N ownership, lipid oxidation pattern. Neutral glutamate only, no biomass precursor consumption, acid ledger unchanged, no energy credit. Isolated JS smoke 9 conditions N closure/nonnegative oxygen passed; dedicated CHON test next 03d3. Production unchanged, Pages unverified.


EC-07chem-16e-03d3: isolated JS CHON regression 192 cases, max residual 3.552713678800501e-15 kg, tolerance 1e-10; finite substrate/oxygen, water yield, unchanged acid and biomass precursor. Base e38ef9c1d62b0f24b2c0aa481df7c6e77180f919; actual module CI pending. Next verify CI then 03e shared oxygen. No energy or production integration; Pages unverified.


EC-07chem-16e-03e2: shared oxidation adapter engine/src/models/dawn-lab-shared-oxidation.mjs, base f65972a715f28f123894c8828f7ed009d280d950; prior CI 51891287025:success,51891287015:success,51891287036:success. Reuse allocator and three existing kernels, explicit finite pre-step oxygen, return unused allocation, aggregate products once. Carbohydrate energy only; lipid/glutamate yield pending. Isolated JS smoke 12 cases C closure and oxygen bounds pass; dedicated CHON and order regression next 03e3. No production or Pages verification.


EC-07chem-16e-03e3: isolated JS 216 CHON cases max 1.4210854715202004e-14 kg, tolerance 1e-10; equal/unequal weights, ample oxygen extent, allocation oxygen debit, nonnegative, carbohydrate energy closure. Order permutation and independent fairness reference not yet tested; next 03e4 after dedicated CI. Base f61837c97d4329618fefe45fbf48453537c9c94f. No production integration or Pages verification.


EC-07chem-16e-03e4: allocator permutation regression 180 cases max 0 kg oxygen; equal demands/equal weights analytical min(1,O2/3) reference passed. Base 8382abebb2d76d4b2e5cb3a53507ac19c7f5f636, shared oxidation dedicated CI 51891496556 success (216 CHON cases registered). Scope allocator order only, not physiological optimality. Dedicated expanded CI pending; next 16e-04 biomass composition adapter after success. No production/Pages changes.


EC-07chem-16e-04c-2 (2/6): isolated input validation implemented at engine/src/models/dawn-lab-biomass-composition.mjs, base e351c6d1a094fc654fcbd4f8b58d0cc4156368cc. Prior 04c-1 matching push CI [library 51892834641](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892834641), [glutamate 51892834619](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892834619), [lipid 51892834645](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892834645), [shared 51892834633](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892834633) all success. Model-library/catalog query biomass precursor, oxidation, organic pools, CNP; use existing Number.isFinite(x)&&x>=0 stock validation pattern from precursor transfer and allocateResources; no physical allocator/reaction invoked. New thin read-only diagnostic boundary, not new chemical mechanism. API validateBiomassCompositionInput({compartmentId,unit:'kg',bulk:{C,N,P},subpools?:{carbohydrateC?,tripalmitinC?,biomassOrganicN?,biomassAssociatedP?}}). Single nonblank explicit compartment ID, kg elemental C/N/P, finite nonnegative JS numbers; rejects unknown fields, non-data fields, missing required bulk, wrong units/shape/types, inherited records, NaN and infinities; omitted subpool remains absent (unclassified), explicit zero remains zero; -0 normalized to 0. New detached records, no mutation; caller asserts disjoint provenance and same compartment, validator cannot independently certify physical ownership. Number.MAX_VALUE valid at the boundary; conversion/sum overflow rejection is mandatory in 04c-3/4, no arithmetic performed here. No conversion, partition, flux, stock credit, or production integration. Local deterministic fixture scripts/test-biomass-composition-input.mjs: 162 checks passed, elapsed 6.490894 ms, heap 7819032 B (Node 24); null/zero/partial masks, invalid numeric and shape/unit/ownership metadata, immutability including frozen input; target 3s, diagnosis 4.5s, timeout 6s. Dedicated workflow biomass-composition-input.yml registered, CI pending; model catalog provisional index updated now so the new source/test/workflow remain discoverable; final adapter registration/complete API/CI remains 04c-6. No public game modification, deployment unverified. Next 04c-3 elemental conversion and zero/unit references; 04c-4 excess/residual, 04c-5 ownership/output, 04c-6 final registration, then 04d regression.


## 04R-1 bounded reuse audit checkpoint (2026-12-26)
Base 192586c57a636f549b49618a569b2305400afbfa; matching four CI success 51900724892, 51900724935, 51900724876, 51900724851. Inspected detached dawn-lab-herbivore (actual eaten by plant pool; N waste), predator (kills, edible fraction, carcass N), scavenger (carcass energy-proportional N uptake; not mass), organic-pools (CNP only), nutrient-cycle (N/P live/organic/mineral), ec-return (finite product stock, capacity, threshold/ceiling; allowlist CO2/NH4/NO3/PO4 only), resource-allocation (generic finite donor progressive fractional allocation), ec-bio-uptake fixture (synthetic N/P product). Reuse realized physical transfer fractions where ownership is explicit; never treat N or reference food energy as X mass. Reuse allocateResources for deficit-only supplementation; returnEC structure candidate, not directly X-compatible; do not oxidize X. Prior body-water move/death fixture 14h is a transfer precedent, not X proof. Audit remains bounded: inspect integrated road-layer feed/move/death and EC species registry before R1 closure. No code changes; next R1 continuation, R2 reference composition research thereafter. No Pages change.


## ROAD-RETURN-2 実装（2/5位置、CI待ち）
既存geometry/initialGuilds/guildTotals/renew/react/autonomous/metabolismをそのまま呼ぶ独立runner evaluation/dawn-parameter-lab-v1/road-return.mjs を追加。固定水強制関数、単一親隔離、年次親別植生/土壌CNP・guild生体/備蓄C・腐肉CNP・累積移動費/on/off、各刻みCNP1e-10・非負-1e-12、2秒目標/3秒診断/4秒停止。専用CIで1年単一親と全域smoke、次3/5で単一親持続性検証。ROAD-LIM-06 移動量は生体Cの累積移送量（個体数や純移動距離ではない）、個体追跡導入時再検討。固定水は外部強制で水保存を主張しない。前回89ac27b CI51909919019/51909918961/51909918954/51909918963全成功。今回は実装のみ、実行未確認、既存モデル/Pages変更なし。


## ROAD-RETURN-3 実装・CI待ち（3/5位置、2/5完了）
前回46736a4の6 push CI全成功、専用51910082096。単一親0、移動なし、20年dt=.125、固定水10/0/年2〜7ゼロ後回復の3条件を追加。毎刻みCNP・非負はrunner、年次隔離・移動ゼロ・21記録をassert、最小生体量と初終状態をログ、全時系列をartifact保存。持続性は観察し強制しない。ROAD-LIM-07 単一親隔離では移住による救済なし、空間比較で再評価。20年は長期平衡証明ではない。CI合格・結果確認後4/5へ。既存モデル・Pages変更なし。今回実測未確認。


## ROAD-RETURN-4 実装（4/5位置、3/5完了）
前回6 CI全成功、専用51910235536。単一親20年のCNP最大1.120e-13、全群存続、実行31–71ms。植生C終値 wet/recovery 8.87448、dry 3.79831、動物終値は3条件同一（草食.84260/肉食.15528/腐肉食.04730）。ROAD-LIM-08 乾燥でも既存在庫が摂食需要を満たすため動物応答なし、直接飲水制約なし。空間比較後に必要なら強度・期間感度を別研究、今回は係数変更なし。19/133 none/C/F 10年dt=.125水10同一初期状態をassert、全時系列・移動・生体量をartifact保存する独立runnerを追加。CI未確認、既存モデル・Pages変更なし。次5/5干ばつ配置比較。


## ROAD-RETURN-5 実装（5/5位置、4/5完了）
前回6 CI全成功、51910408488。10年none/C/F移動費177.04495共通、移動C32.4681/34.9274/34.8744、植生178.63488、草食15.49745、CNP最大2.558e-12。ROAD-LIM-09 道路は移動量7.4–7.6%増、同費用・生体差なし。最終比較は中心9と六隅0/2/7/11/16/18の近傍（境界で切断、同面積ではない暫定配置、既存7配置の厳密一致未確認）、年5–10水ゼロ、20年dt=.125、none/C/F各21条件、同初期状態、回復年・移動・生体・植生・保存則、HTML地理図とJSONをCI artifactへ。ROAD-LIM-10 境界配置の乾燥面積差は配置間比較を交絡、同配置内比較のみ。既存モデル変更なし。CI未確認、Pages未公開、結果確認・保存・公開が残る。


## ROAD-RETURN 完了（5/5検証済み）
46656f9の6 CI全成功、51910649016に全時系列JSON/HTML artifact。21条件CNP最大2.558e-12、各195–296ms程度。中央7タイルの移動C none/C/F 69.5864/74.8573/74.7437、費用379.4469/379.4467/379.4466、最終植生168.8093、草食16.0093。全配置で生体差ほぼなし、回復年null（干ばつ前全域植生への復帰指標、無干ばつ同期間対照との差を測る必要あり）。ROAD-LIM-11 回復指標の自然経年変化交絡、次研究で対照差と局所回復を評価。ROAD-LIM-01〜10維持、境界4タイル対中央7タイル、固定水代理、道路の生存効果未証明。今回の限定実験を終了し詳細化は保留。全21条件の実測要約を evaluation/dawn-parameter-lab-v1/results/road-return-51910649016.json に保存。HTMLはCI artifactで閲覧可能、Pages公開未実施。既存物理モデル不変。


### TECH-INDEPENDENT — 集落技術力・二財交易・地形と人口依存

- [研究資産・停止チェックポイント](evaluation/independent-tech-checkpoint.md)：TECH-01〜03b、二財交易対照、実行コード、CI、未決事項、再開位置を索引化。検索語：technology, knowledge, 技術力, 学術都市, 高低差, 人口依存, 交易, 貸与。
- 独立試験のみ。正式モデル採用なし。動的回帰・自己増幅・貸与は未検証。ユーザー指示により停止中。
