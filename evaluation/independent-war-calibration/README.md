# WAR-03b-1 — 仮想ゲームの条件設計
ユーザーは独立較正の着手を明示承認。固定係数採用、本体統合、他WAR工程は未承認。
事前条件: 決定論的な仮想ゲーム単位（seed=null）。家族IDごとに主力値とqを固定し、無援軍・片側・両側の3腕を同一の5仮定k・3ゲーム速度倍率で比較。較正8家族、未使用検証4家族。各行等重み、家族ごとの件数同一。過去990行は参照・回帰専用で、独立検証に混入しない。ゲーム内抽象距離0〜10、基準速度倍率1。実地理・現実作戦への適用なし。初回の有限条件、実世界の分布ではない。
事前合格条件: 条件数540、較正360・検証180、対照180、重複0、家族重複0、旧条件の一致0。正値、有限値、型、距離、陣営、同じ家族/パラメータの対照整合。生成結果は逐次実行して同一。実行予算1秒、1.5秒診断、2秒停止。今回は入力定義のみ（戦闘結果なし）。
後続のゲーム内評価契約: 70%以上を暫定下限、同点は候補外、分母ゼロなら未定義（D*=0,A*>0の境界は別診断）、未決は勝利でない、未完/無効は個別記録し採用保留。候補数30以上かつ3家族以上を暫定最低条件、捕捉率/件数/未決率も併記。較正結果を凍結してから検証出力を読む。防衛主力は防衛力のみ、他部隊を重複計上しない。無援軍のケースも評価母集団に各1回含める。候補表・閾値を変えて同じ検証集合に繰返し適合させない。閾値や固定表の採用は別判断。
入力装備度と幸福度は既存qを直接用いる抽象設定、人口・三財への変換は未接続。移動/戦闘核の変更なし。既存戦闘の人口上限・台帳・非負・刻み検証（残差1e-9、日差1e-4、損失差1e-3、勝敗一致）を次2で適用。次2は10秒目標、15秒診断、20秒停止の暫定予算。旧モデル対照を保存し、結果は条件に依存することを明示。

## 結果
基準 [4791fa7](https://github.com/gohamanojapan-afk/civitas-world/commit/4791fa70019b426dee79fd99c6b8d65706d78506) の[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52447499433)・化学3件・[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52447496207)成功。旧独立戦闘専用CI [52444551637](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444551637)成功（較正の検証ではない）。
540条件（較正360・未使用検証180、12家族=8+4、無援軍対照180）、一致重複0、旧990条件への一致0、2711項目合格、2回生成バイト一致（17.832/12.285ms）。戦闘実行0。 Node24、予算内。実行: `node evaluation/independent-war-calibration/conditions.mjs`、保存入力とバイト比較。旧結果の実ファイルhashが基準treeと一致。新規generatorは実験補助であり新数理モデルではない。検証集合の勝敗は未実行・未閲覧。条件分布・q・速度倍率は仮定、最低候補30件・3家族は暫定。固定表の採用・本体統合・WAR-07以降未承認。既存ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照・旧990条件不変。 新CI/Pages待ち。


## WAR-03b-2 — 較正ゲームデータ生成
基準 [e7af71f](https://github.com/gohamanojapan-afk/civitas-world/commit/e7af71f2a4055150a59f57267c5761593a4cc052) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52448243361)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52448243331)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52448241931)、化学3件・health check、全7成功。
再利用根拠：WAR-JOURNEY-01（blob 96f32a27d3d425aa5a18998f28e6070ade884049）、GROUPS/INTERVAL/numeric、WAR-DISTANCE-01既存結果のゲーム単位変換を参照。全ローカル原典blobを基準treeと照合。条件入力は変更せず、較正行を実行前に抽出。既存ゲーム換算の1タイル=74.32264391518567単位、基準速度20×速度倍率（仮定）、主力A=1タイル・D=0タイル、各援軍は入力距離。各出身の閉鎖人口=当該部隊初期値とし、人口換算を新設しない。期間300ゲーム日、刻み0.1/0.05日、seedなし。10秒目標・15秒診断・20秒停止。残差<1e-9、終結時刻差<1e-4、個別損失差<1e-3、勝敗・到着・状態一致、非負・帰還閉鎖を検証。保存レコードは条件IDと既存勝敗、時刻、損失、各部隊の状態/到着/帰還。時刻・損失表示は小数6桁に丸め、CI再計算比較許容2e-6（丸め・実行環境差のみ）。未決は勝利でない、未完と区別。閾値探索は行わない。
較正360条件（120対照、8家族）×2刻み720走、12602項目合格。全360終結、未決34、未完0、人口残差0、最大刻み差4.114e-9日/9.537e-9ゲーム人口単位、302.973ms（再実行380.166ms、バイト一致）、既存283項目再実行合格。保留180条件は実行0・結果未閲覧。
再現: `timeout 20s node evaluation/independent-war-calibration/run-calibration.mjs --check`。Node24、CIはNode22。保存結果と2回生成バイト一致。固定入力・等重み・仮定q/k/速度と閉鎖人口の仮想ゲーム条件のみ（実世界に適用しない）。固定距離表・閾値・本体統合は未採用、WAR-07以降未承認。既存核・旧990条件・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫2/6ローカル済・CI確認1/6。新CI成功後の次3/6は保存済み較正結果のみを使用した候補比較。保留180条件は5まで実行・閲覧しない。


## WAR-03b-3 — 仮想ゲーム内の距離減衰候補比較
基準 [a0a9e91](https://github.com/gohamanojapan-afk/civitas-world/commit/a0a9e9151f6a7a3fe11f0f31fab623151427b9db) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52451036720)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52451036678)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52451035111)、化学3件・health check全7成功。
再利用：WAR-CALIBRATION-01保存結果（blob 9a0cc85ae496570a4eabc7cf2da34b2b1e0a6bc3）、条件表（eb048861649337bb51311ed58086031df7e59720）、WAR-DISTANCE-01旧結果（35c23bf42463d8047d9b5504d4cf66dca4a2ef8f）をmain treeと照合。別の戦闘核なし、全行等重み、seedなし。較正行のみ抽出、ID結合。固定比較6種（無減衰対照、旧candidate/presenceの5仮定k等重み平均の各表、線形10、逆数尺度3、指数半減尺度3、整数距離0〜10）。旧時間割合は戦力倍率と同一とは仮定せず比較候補に限る。尺度は少数の暫定比較用、選択/最適化なし。ゲーム内主力値×qと別個の支援値×q×表、主力は距離減衰なし・重複なし。§38のR_c=1固定（同点候補外・零分母未定義）、別の貢納や宣戦フェーズの判定は未接続。無援軍120対照を1回ずつ、未決を非勝利、未完/無効は採用保留。候補数30以上/3家族以上は暫定。保存データ比較は1秒目標、1.5秒診断、2秒停止、値域/単調性・結合・非重複・対照・件数の照合、2回バイト一致。
較正360条件×6候補（2160判定）・1443項目合格、25.189ms（再実行31.792ms、バイト一致）。6候補は異なる表だが全360判定が一致し、仮想ゲーム内の勝率・捕捉率とも同値、距離減衰候補の識別不能。戦闘再実行0、未使用検証180条件の実行・結果閲覧0。
全候補のゲーム内集計：候補135件・4家族、勝利108件、非勝利27件、未決候補0件、非候補に勝利62件、総勝利170件、捕捉率63.5294%、候補内勝率80%、同点15件。現行R_c=1ですべて暫定下限と最低件数を満たすが、無減衰対照と判定が完全一致するため減衰の形/尺度の優劣を主張できない。未決は全360のうち34件。家族/腕別集計・各行判定・候補表は保存。条件分布の分解能不足を保留、同一検証集合への再適合は行わない。
再現: `timeout 2s node evaluation/independent-war-calibration/compare-candidates.mjs --check`。Node24、CI Node22。仮想ゲームの固定条件内の結果のみで、実世界への適用なし。条件分布・q/k/速度は仮定。固定値・閾値・本体統合・WAR-07以降は未採用/未承認。既存核・旧990条件・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫3/6ローカル済・CI確認2/6。新CI成功後、次4/6で70%暫定下限・捕捉率・最低件数の評価を確認する。現行閾値で下限を満たすため、閾値の追加探索は不要とする契約を維持し、候補識別不能を採用保留として扱う。保留180条件は5まで未実行。


## WAR-03b-LINE-01 — 別研究・現行契約
ユーザー明示承認。基準 [30c2c56](https://github.com/gohamanojapan-afk/civitas-world/commit/30c2c56b2f49faf00b946b2334fff9f4bc01881d) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471254051)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471253889)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471251124)、化学3件・health check 全7成功。WAR-03b-3はCI確認済3/6。ユーザー指定の独立仮想ゲーム条件（22部隊、k=.1、SM=q=.5、4ゲーム日/タイル、a=1〜3を.05刻み）を既存warJourneyで計算。[条件・再現](../independent-war-line/README.md)・[全結果](../independent-war-line/result.json)・[グラフ](../../docs/independent-war-line.html)。41条件×2刻み=82走、12013項目合格、人口残差0、最大刻み差4.806e-11日／2.630e-10ゲーム人口単位、全41終結・全帰還、攻撃26勝・防衛15勝・未決0、再実行バイト一致、旧核283項目合格。条件内集計で確率推定ではない。SM=q対応と初期値q適用前は実験仮定。ゲーム本体・旧990・較正360・未使用検証180（実行・結果閲覧0）、ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。新CI/Pages待ち。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫3/6 CI確認済。今回独立補助1/1ローカル済（較正4/6は未着手）。ユーザー訂正：70%以上ではなく70%前後、潜在比境界1は固定。許容幅・比較候補・母集団は次の判断で確定し、今回研究のレビュー後に較正4/6の再計画へ。固定距離表・本体統合・WAR-07以降未採用/未承認。過去記録のnext/70%下限記載は履歴。
