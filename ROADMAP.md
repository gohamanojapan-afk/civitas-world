# CIVITAS — 統合開発ロードマップ（2026-12-24 再構成）

## 2026-12-30 P2-WAR-02c 追加 観測人口による開戦判定（現行）
ユーザー正式採用：観測人口のみで開戦・貢納要求を判断、実際の動員・幸福度・装備・qは別入力。貢納不履行を戦争契機、従属・独立を実戦結果で決定するTRI接続方針（後続・未実装）。迎撃モード保留、旧コード・実験保存。新2タイル入口はa=.5の既存等品質境界を人口比へ暫定適用、同値非開戦、隠れ入力は開戦後のみ、通常防衛で等qは解析解・異qは既存RK4。代表5条件合格、同一観測人口で勝敗差、非開戦時隠れ入力未読、保存則残差7.105427357601002e-15。詳細 [記録](roadmap-history/2026-12-30-p2-war-observed-opening.md)・[実測](evaluation/p2-war-observed-opening/result.json)。基準7ec5219 前CI15/15成功、新CI待ち。旧数理モデル・係数・旧試験・公開不変、SET–WAR実入力式/地理/TRI未接続。基本1/84・WAR1/12・規模0/35、02b/d/e・既存保留維持。次は貢納不履行接続の議論。

## 2026-12-30 P2-WAR-02c 追加 S3/3 ランダム100条件（現行）
a=.5、共通q=.5、k=.1、両純防衛隊抽象人数を独立一様整数50〜500（暫定）、seed=20261230、100組全交戦。攻撃勝利10/防衛勝利90/同時撤退0、迎撃46/通常54。100件終端・通常対照勝敗一致・2回バイト一致・最大台帳残差5.684341886080802e-14。平均局所時間4.22対通常2.89日。迎撃群純防衛隊保全は確認したが、同群全46件で局所時間延長・防衛全体損失増。早期終結・全人口保全は未達、移動等未接続。詳細 [S3](roadmap-history/2026-12-30-p2-war-two-tile-analytic-s3.md)・[100条件](evaluation/p2-war-two-tile-random/result.json)。基準c0492de S2専用成功、前CI 16/17成功、新CI待ち。S3/3実測済み・採否議論待ち、2タイル全体合格ではない。02b/d/e、SET–WAR式・旧保留維持、基本1/84・WAR1/12・規模0/35、数理モデル/係数/旧試験/公開不変。

## 2026-12-30 P2-WAR-02c 追加 S2/3 迎撃モード（現行）
S1専用CI成功。架空2タイルで解析解による勝敗予測を用いるユーザー承認済み迎撃モード追加、通常防衛との比較、留守部隊の保存を明示。共通q・a=.5、既存RK4/係数/試験不変。代表6条件旧RK4比較合格・最大差4.233058348290797e-11・台帳残差5.684341886080802e-14、S1回帰合格。防衛隊保全確認。ただし到着済み仮定の局所交戦時間は通常より長い例あり、早期終結は未証明、地理・移動・帰還未接続。詳細 [S2](roadmap-history/2026-12-30-p2-war-two-tile-analytic-s2.md)・[実測](evaluation/p2-war-two-tile-game/result.json)。基準861dc25、前CI 17/17成功。S2/3局所済、次S3ランダム100条件（生成範囲未確定）、新CI待ち。02b/d/e、SET–WAR編成比式、既存保留維持。基本1/84・WAR1/12・規模0/35、世界エンジン・公開不変。

## 2026-12-30 P2-WAR-02c 追加 S1/3 2タイル解析解接続（現行）
ユーザー訂正・採用：a=集落内攻撃隊/純防衛隊人数比、b=攻撃側/防衛側純防衛隊人数比。共通q、独立a=.5、SET–WAR接続時のa=.5〜1の計算式は保留。旧対称9条件は履歴。固定編成既存核の解析解と2/3撤退を新独立アダプタに接続、旧RK4・係数・旧試験不変。旧warGroups比較6条件24数値確認、最大差8.220979452744359e-11、台帳残差7.105427357601002e-15、局所V1合格。詳細 [S1](roadmap-history/2026-12-30-p2-war-two-tile-analytic-s1.md)。基準 738ca63 前CI4/4成功、新専用CI待ち。追加S1/3実装・局所済、次S2迎撃モード（ユーザー採用・未実装）、S3ランダム100条件（範囲未確定）。02b/d/eと既存保留維持、基本1/84、WAR1/12、規模0/35。 

## 2026-12-30 P2-WAR-02c 防衛側に自陣攻撃隊を含めた9条件追試（現行）
ユーザー指摘を受け、前回の純防衛本隊100に相手と同じ攻撃隊（100a、戦力100b）を既存supportとして追加、攻撃側は攻撃隊のみ。対称2勢力の暫定fixture、守備初期総戦力100+100b、旧係数・表示尺度維持、全9条件防衛勝利、159ms、最大台帳残差1.4210854715202004e-14、入力不変・非負・非増加。既存openingのDfは全人口由来で現地Aを内包するためDfへの二重加算は不可。今回は戦闘核の明示部隊入力のみ変更。詳細 [追試](roadmap-history/2026-12-30-p2-war-02c-local-defense.md)・[日次JSON](evaluation/p2-war-nine-conditions-local-defense/result.json)。基準 d325473 前CI4/4成功。旧9条件は保存、数理モデル・係数・試験・公開不変。02a完了、02c追試済・採否待ち、02b全体入力契約保留、02d/e未実施、基本1/84・WAR1/12・規模0/35、前回詳細分母5維持、既存保留維持。次はユーザー議論、新CIはpush後確認。

## 2026-12-30 P2-WAR-02c 9条件の既存戦闘核比較（先行・現行）
ユーザー明示指示で a=0.1/0.5/1、b=0.5/1/2 の9条件を既存warGroups/warIntervalで独立実測。抽象防衛隊100、qD=.05、qA=.05b/a、総戦力は防衛初期100に規格化（暫定尺度、日数は尺度依存）、k=.1、刻み.1日、到着済み、既存2/3撤退。全9条件終端・非負・非増加・入力不変・台帳残差0、532ms。詳細 [実測記録](roadmap-history/2026-12-30-p2-war-02c-nine-conditions.md)・[日次JSON](evaluation/p2-war-nine-conditions/result.json)。基準main cba5d45、前CI4/4成功。既存数理モデル・係数・試験変更なし。02a完了、02c先行比較済・採否待ち、02b全体入力契約保留、02d/e未実施、基本1/84・WAR1/12・規模0/35。第2/3段階、WAR分類5/7・着手1/7、02/12位置・詳細5枚中1枚閉鎖。次は比較グラフのユーザー議論。既存保留維持、新CIはpush後確認。

## 2026-12-30 P2-WAR-02a 2集落・2勢力最小構成点検（現行）
ユーザー指示：WARの7タイル前に2集落・2勢力で点検・拮抗初期データ探索を準備。外部初期入力は戦力・地理のみの承認済方針維持。基準main [e9d9c0e](https://github.com/gohamanojapan-afk/civitas-world/commit/e9d9c0eb98ae783c9dace511ca7a61e81c72ea5c) 文書CI4/4成功（[索引](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52715647493)）。[02a監査・実測](roadmap-history/2026-12-30-p2-war-02a-two-settlement-audit.md)：旧journey本隊のみfixtureから未動員第3起源を除き取得済み既存4ファイルの純JS実行（import/export包装のみ除去）、2起源2本隊で旧戦闘・帰還イベント、対象台帳・勝敗一致、帰還済、入力不変、人口残差1.1368683772161603e-13、11ms（予算1000/1500/2000ms）。旧人口回帰であり、新戦力のみ入力成功ではない。自動開戦/領土・共通台帳接続未検証。数理モデル・係数・試験・公開変更なし。第2/3段階、WAR分類5/7・着手1/7、02/12位置・詳細02a 1/5完了、基本1/84・WAR1/12、規模別0/35。02配下をa監査、b契約議論、c探索、d採否/7タイル前議論、e元02 fixtureへ分割（詳細分母5、基本84維持）。次02b。既存保留・U3〜U6維持。新文書CIはpush後確認。

## 2026-12-30 P2-WAR-01 議論合意・戦力と地理のみの7タイル入力（現行）
ユーザー承認：提案A（一戦の開始〜終結・帰還と非開戦対照）を採用。ただし独立初期入力は人口・人的余剰を除外し、戦力（攻撃力・防衛力）と地理データのみ。幸福度・装備度・三財生産・SETの算出は外部入力に要求しない。地理は仮想座標・隣接・所属・距離等、細目は02で確定。既存warJourney/warGroups/warIntervalは人数・品質係数を受けるため、戦力のみから実人口/人的余剰を逆算しない。既存核の同質な抽象戦力単位への限定接続等を02で比較検討（未採用・別承認、既存人口保存の証明とは区別）、旧人口台帳・数理モデル・係数・対照・U3〜U6は保持。基準 [3a9a811](https://github.com/gohamanojapan-afk/civitas-world/commit/3a9a81125e21c2654d6c12757ea63a338fe8e2bb) 文書CI4/4成功（[索引](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52715188199)、52715188190/52715188161/52715188123）。[議論合意](roadmap-history/2026-12-30-p2-war-01-audit.md)、[詳細計画](roadmap-history/2026-12-30-seven-part-integration-roadmap.md)。2/3段階、WAR分類5/7・着手順1/7、01閉鎖1/12・全1/84、実測0/35。次P2-WAR-02 2/12位置（入出力契約、独立fixture、合格基準）。今回は決定の記録のみ、実装・fixture・新規実験・数理変更・公開変更なし。新CIはpush後確認。

## 2026-12-30 P2-WAR-01 戦争パーツ先行・議論準備（現行）
ユーザー承認：7パーツ実施順固定を解除、WARを先行（分類5/7、着手順1/7）。各パーツ7→19→37→61→91、84基本カード・拡張前議論・独立検証は不変。基準main [62caf2b](https://github.com/gohamanojapan-afk/civitas-world/commit/62caf2bb11f732f4209a0c02b0f2e450134ac6d6) 文書CI全4成功（[索引](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52714598472)）。[WAR-01監査・議論資料](roadmap-history/2026-12-30-p2-war-01-audit.md)：旧戦闘核・WAR-03b凍結係数・人口/領土/共通予約/帰還/時刻資産を照合、旧U2基準CI17/17成功を確認。第一段階の進軍入力拒否と防衛本隊初期条件、道路/SET依存、台帳二重更新リスク（未実測）、TRI/PHA接続保留を整理。提案：7タイルの独立仮想入力で非開戦対照と一戦の終結・帰還を先に確認、経済・貢納・年越しは後続。新規実装・試験・数理変更・公開変更なし。2/3段階・WAR分類5/7（着手順1/7）・P2-WAR-01 1/12位置、議論準備済・合意待ち（0/12、0/84閉鎖、0/35実測）。次はユーザーの初回検証範囲合意後に02、既存U3〜U6とG01〜G15候補維持。新文書CIはpush後確認。

## 2026-12-30 第二段階・7パーツ段階検証（現行・ユーザー承認）
基準main [e99c149](https://github.com/gohamanojapan-afk/civitas-world/commit/e99c1492056daf81a40f633c60bd9ad3b3d99472) のpush CI全4成功（[索引](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52712501831)、52712501847/52712501903/52712501964）。第一段階32/32点検済（機能完成ではない）。新方針 [7パーツ詳細ロードマップ](roadmap-history/2026-12-30-seven-part-integration-roadmap.md)：GEO地理・資源・道路、HYD水循環、ECO生態系、SET集落、WAR戦争、TRI貢納外交、PHAフェーズ管理を独立fixtureで7→19→37→61→91タイル検証し、各規模前に問題抽出・ユーザー議論を独立カード化。単独→実出力接続→全体統合。基本84小工程（旧案56＋拡張前議論28、規模別35）、接続・統合の分母未確定。既存G01〜G09、追加監査候補G10〜G15、U3〜U6・旧成果・第三段階を保持し、新規数理変更は別承認。現在2/3段階、GEO1/7、P2-GEO-01 1/12位置（0/84完了、0/35実測）。次はGEOの既存資産・問題抽出と議論のみ、ユーザー合意まで実装しない。今回計画文書のみ、数理モデル・係数・試験・本体・Pages変更なし。新文書CIはpush後確認。

## 2026-12-30 WAR 1-5g 第一段階最終点検（現行）
基準main [f052de5](https://github.com/gohamanojapan-afk/civitas-world/commit/f052de5c8f7b8945291fadc4d93d884bd529b75c)、push CI全4成功（[索引](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52711821151)、化学52711821155/52711821140/52711821259）。全32カードの結果と保留課題を照合・集約。○3（うち1は今回の記録整理）、△21、×1、―7、未点検0。親1/3、子5/5、孫7/7、第一段階32/32点検終了。これは機能完成ではない。91タイル31勢力の静的初期条件・開戦候補・外部確定入力による階層操作までを確認。実戦連続実行、実貢納・道路経路・動的保存則は未検証。詳細 [第一段階最終結果](roadmap-history/2026-12-30-war-visual-first-roadmap.md#第一段階最終結果war-1-5g)。今回文書のみ、既存数理モデル・実装・試験・公開変更なし、新CIはpush後確認。次：第二段階の現行契約・保留リスト確認後、既存WAR-07h U3/6を再開（U4〜U6・第三段階構想保持）。

## 2026-12-30 WAR 1-1c5 初期幸福度（現行）
詳細5/8、全2/32。暫定幸福度の全91タイル固定点収束・人口不変を実測。既存モデル不変。次c6実生産能力。詳細は [現行状態](DEVELOPMENT-STATE.md) および [三段階計画](roadmap-history/2026-12-30-war-visual-first-roadmap.md)。


## 2026-12-30 WAR 第一段階32子工程・動作点検優先（現行）
ユーザー承認により第一段階を5区分32子工程（1-1超簡易戦争9、1-2貢納外交5、1-3多階層従属5、1-4三財移転6、1-5初期条件高度化7）に更新。全一覧・判定基準は [三段階計画](roadmap-history/2026-12-30-war-visual-first-roadmap.md)。既存モデルの動作点検のみ優先。可視化・実験条件・最小実験接続以外の新規実装や修正を禁止し、未接続・不具合は記録して第二・第三段階へ延期する。○/△/×/―（未実装・未接続）を判定し、未点検は区別。失敗時は試験を停止し修正せず独立した次の点検へ。保存則・予算・記録・CI・公開確認は維持。
基準main [428be74](https://github.com/gohamanojapan-afk/civitas-world/commit/428be745151b73ab725ce0fb47a00a08f014f365) 文書CI全4成功（[索引](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52679788865)）。現在：親第1/3段階、子1-1/5、孫1-1a/9、全32カード中0/32点検済。次は1-1a 既存91タイルの取得・地理情報確認のみ。U3〜U6は第二段階、第三段階構想は維持。今回文書のみ、モデル・試験・実装・公開変更なし。以下は履歴。


## 2026-12-30 WAR 可視化先行・三段階ロードマップ（現行）
ユーザー指示により開発順序を改訂。詳細は [三段階計画](roadmap-history/2026-12-30-war-visual-first-roadmap.md)（歴史記録内からは同ディレクトリ参照）。第一段階：既存91タイル・陸続き1〜6タイル支配圏・貢納なし・期待戦力比較だけで開戦する超簡易モデルをまず可視化し、初期条件を段階的に最終版に近づけ、現行機能を評価。第二段階：従来の承認済みロードマップを再開・完成。第三段階：新しい経路・局地戦・撤退/捕虜・排他的戦争・開戦権再取得・区間別交易等を実装。
基準main [7d44de4](https://github.com/gohamanojapan-afk/civitas-world/commit/7d44de4f5b4f7cef91e9d29414da83c768f33723) のCI全17成功（[U2](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52658887784)、[数理エンジン](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52658887813)）。U2検証済み、U3〜U6および従来の保留事項は第二段階へ移す（削除・変更なし）。現在は第1段階/全3段階、1-1/3、1-1a/4（子・孫分母暫定）未着手。次は既存91タイル資産の特定と連結分割の最小実装・検証。今回計画更新のみ、既存数理モデル・試験・本体変更なし、可視化実装・Pages公開なし。以下は履歴。


## 2026-12-30 WAR-07h U2/6 停戦・共通部隊名簿同期 V1（最新工程）
基準main [15b41ee](https://github.com/gohamanojapan-afk/civitas-world/commit/15b41ee73a126ae79dfe82d1e9efe9ad72c9c9e8) 文書CI全4成功（[索引52658218733](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52658218733)）。承認済U2のみ、既存 beginWarPause の4日規則、U1のイベント来歴、T2/T3共通時刻・S1/S2人口予約台帳を再利用。共通名簿の生きた状態を停戦ビューに投影し、年境界の追加隊は既存R1と同じ出身地中心に置く。評価可能時に明示終了してから時刻を進める。別戦部隊の位置・所属を変更しない。既存数理式・係数・旧試験・対照・本体は変更なし。U2-L01 地理正本更新はU4、評価結果・位置の引渡しは信頼済み呼出側の責任、貢納接続U3・復元U5・統合V2 U6は保留。
V1予算1/1.5/2秒、5条件合格、0.339秒/再実行0.218秒でJSON一致、人口/予約/所属残差0、旧 event-clock/shared-return/shared-return-v2/pause-sync/pause は出力バイト一致、基準コード・試験41件および旧結果5件blob一致。詳細 [U2記録](evaluation/independent-war-shared-pause/README.md)・[結果](evaluation/independent-war-shared-pause/result.json)。局所V1合格、専用CI未確認。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、U2/6局所実装・検証済。次は専用CI成功後U3（年度処理・継戦貢納省略・確定追加隊の単一台帳接続V1）。Pages変更なし。以下は履歴。


## 2026-12-30 開発運用更新・U1 CI確定（最新）
ユーザー明示承認で局所開発優先・段階別資料参照・思考量節約を [WORK-INSTRUCTIONS.md](WORK-INSTRUCTIONS.md) と [AGENTS.md](AGENTS.md) に反映。基準main [8dac04b](https://github.com/gohamanojapan-afk/civitas-world/commit/8dac04b5bd8246eaace7b5c366e24819626ed79c) のpush CI全16成功（U1専用[52655847824](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52655847824)、数理[52655847812](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52655847812)、索引[52655847901](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52655847901)）。U1局所V1/CI済。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、追加U1/6完了。次はU2 停戦状態と共通名簿の同期（U1来歴/時刻、既存停戦・共通名簿の直接接続契約、V1）。既存 [U1コード](codex/src/independent-war-event-clock.mjs)、[U1結果](evaluation/independent-war-event-clock/result.json)、[停戦同期](codex/src/independent-war-pause-sync.mjs)、[共通名簿](codex/src/independent-war-shared-return.mjs)、[U計画](roadmap-history/2026-12-29-war07-continuation-design.md) を必要範囲で参照。U3〜U6/全体統合V2の保留維持。今回文書のみ、数理モデル・係数・試験・対照・本体変更なし、新規実験/Pagesなし。文書CIはpush後確認。以下は履歴。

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

## 2026-12-29 全体検証方針 v2（現行）
[正式規則](WORK-INSTRUCTIONS.md#2026-12-29-全civitas検証方針-v2ユーザー正式承認現行)：全系列で機能ごとV1（代表3〜5条件目安、重要保存則/非負性）、関連機能群の節目V2（接続と回帰）、研究目的が定まったV3（対照・分布・感度・創発）、異常時VD（最小再現・原因同定・回帰保存）。既存の空間/時間拡大、holdout、採用/公開契約は維持し、網羅反復を節目へ集約。科学的知見を優先し、件数は目標としない。
現行再開位置：WAR-07e 鞍替え・従属連鎖・終戦（孫6/8位置、実装・専用CI済5/8、暫定、子WAR-07位置7/10、親分母未確定、全WAR完成0/10）。07e/07fは独立V1を基本とし、07hで関連機能の接続・必要な既存回帰・年境界と台帳などのV2をまとめる。V3は研究仮説・規模・予算を定め別途承認後。旧保留課題と正式採用済係数は維持。06以前・EC/ROAD/SM/Codex等の履歴・主軸・ゲート不変。今回の承認は検証運用のみで07e実装や本体接続を新規承認したものではない。
基準main [6583b38](https://github.com/gohamanojapan-afk/civitas-world/commit/6583b38d80366a30524e071c8fb362e885426a37) の07d専用CI [52513563080](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52513563080)、索引52513562777、Codex52513562882、数値52513562841、化学52513562754/52513562799/52513562784 全7成功。07dの150条件1978項目、07cの72条件8659項目は単体/機能検証であり科学的妥当性の証明ではない。既存結果を保持。今回新規実験・モデル実装・公開なし。文書コミットのCIは起動後確認する。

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


## WAR-07g 年次人口台帳境界レビュー（2026-12-29）
民間人口を生産・追加動員の基準とし、出征中部隊は年境界を越えて保持、帰還生存者のみ加算。自然増減を民間に適用する案は未承認。数値例で保存式確認（手計算、実験なし）。次は07g独立台帳の実装承認・検証。実装0/8、既存核不変。

## WAR-07g SMゼロ境界の採用（2026-12-29）
ユーザー承認。出征時SM=0なら編成なし。出征後に出身集落の現在SM=0なら攻撃隊・援軍は撤退開始、防衛集落SM=0なら降伏。部隊の出征時固定SMは変更せず帰還人数換算に使用。詳細はWAR-07設計記録。実装0/8、次は年次人口台帳境界の設計確認。既存核・係数不変。

## WAR-07g 設計レビュー・依存順（2026-12-29）
実行順は07g→07a→07b→07c→07d→07e→07f→07h（番号維持、暫定8工程）。人口台帳を先行。warGroupsは固定q・初期人数2/3撤退閾値を再利用、warJourneyは終戦時全隊帰還のため継戦用状態管理が別途必要。詳細は[WAR-07設計](roadmap-history/2026-12-29-war07-continuation-design.md)。実装0/8、次は未決契約確認と明示実装承認。既存核・係数変更なし。

## 2026-12-29 WAR-07 継戦・階層従属設計改訂（最新）
[正式設計・採否・保留・暫定8小工程](roadmap-history/2026-12-29-war07-continuation-design.md)。旧降伏・身代金工程を置換。WAR-03b採用値・既存核・他系列不変。親WAR分母未確定、子WAR-07位置7/10（従来番号）、孫設計8工程暫定・実装0/8、全WAR完成0/10維持。次は契約レビューと依存順確定のみ。実装・実験・本体接続未承認。文書CI未確認。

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

## 2026-12-29 WAR-03b-1 条件生成
ユーザー明示承認により独立較正のみ開始。[条件・検証記録](evaluation/independent-war-calibration/README.md)。540条件（較正360・未使用検証180、12家族=8+4、無援軍対照180）、一致重複0、旧990条件への一致0、2711項目合格、2回生成バイト一致（17.832/12.285ms）。戦闘実行0。条件分布・q・速度倍率は仮定、最低候補30件・3家族は暫定。固定表の採用・本体統合・WAR-07以降未承認。既存ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照・旧990条件不変。 次2/6：較正データ生成。

## 2026-12-29 WAR-03b 距離係数較正の6小工程
[WAR較正計画 §38](roadmap-history/2026-12-29-independent-war-design.md#38-war-03b-距離係数較正計画2026-12-29-jst)。仮想ゲームの開戦候補における攻撃側勝率70%を目標に、整数距離表と判定閾値の候補を比較する。既存warJourney・保存結果を再利用し、実戦モデルの変更なし。新較正0/6、旧独立実験6/6済。今回の承認は計画記録・ロードマップ・コミット・CI確認のみ。既存モデル・実験コード・結果・固定係数・公開ゲームは変更しない。新実験着手・固定表の採用・外交接続・WAR-07〜10は未承認。主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。

- WAR-03b-1：条件生成・対照群設定（未着手）
- WAR-03b-2：既存戦闘モデルで勝敗データ生成（未着手）
- WAR-03b-3：距離減衰候補比較（未着手）
- WAR-03b-4：70%カットオフ探索（未着手）
- WAR-03b-5：未使用条件で検証・感度評価（未着手）
- WAR-03b-6：固定距離表候補作成・判断ゲート（未着手）

## 2026-12-29 WAR独立小工程6/6 CI・Pages確認済
実装版 [fac5a0e](https://github.com/gohamanojapan-afk/civitas-world/commit/fac5a0e58bfac4db664073928c6bb56b1d4e5e86) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444291330)・[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444291484)・[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444289235)・化学3件、全6成功。専用job 162234707747の距離実験/成果物upload成功（war-distance artifact 18112376773）、Pages build/deploy/report成功。独立カード6/6ローカル・CI済。WAR全10工程完成0/10、固定距離表は未採用。新規開発停止、ユーザー判断待ち。今回の追記は結果保存のみ。

## 2026-12-29 独立WAR小工程6/6
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[結果・再現条件](evaluation/independent-war-distance/README.md)。2070走（990条件×2刻み＋45対照×2刻み）、25814項目合格、人口残差1.137e-13人、刻み差8.445e-9日/2.795e-8人/3.152e-11割合、514.567ms。旧283＋2430項目再実行合格。仮定k・q・速度、等重み条件、平均辺距離の抽象変換。候補は対照戦闘時間の残余割合、実参加時間割合と勝敗変化・損失差を区別。兵力換算の妥当性・観測較正・固定値採用は保留。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降と本体統合未承認。 独立カード6/6ローカル済、CI5/6。新CI/Pages確認後は採用判断のため停止。固定表を外交に接続しない。

## 2026-12-29 独立WAR小工程5/6
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[感度試験](evaluation/independent-war-sensitivity/README.md)。1〜5ローカル済、CI確認済4/6。次6条件付き距離寄与比較（03b）。225走の感度/刻み検証で数理内部整合を確認、現実のk/速度は未確定、距離表採用保留。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降と本体統合未承認。

## 2026-12-29 独立WAR小工程4/6
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[実験](evaluation/independent-war-journey/README.md)。1〜4ローカル済、CI確認済3/6、次5仮定k感度・収束、6条件付き距離寄与（03b）。全10工程完成0/10。到着時刻に応じた局地戦と出身別帰還台帳を閉鎖試験で確認。既存本体・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降/本体統合未承認。

## 2026-12-29 独立WAR暫定小工程3/6
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[今回の実験](evaluation/independent-war-groups/README.md)。1記録同期・2区間・3個別撤退/閉鎖台帳ローカル済、CI確認済2/6。次4移動/到着/帰還、5係数感度、6距離寄与（03b）。全10工程完成0/10、04/05/06の統合未完。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07〜10と本体統合未承認。

## 2026-12-29 独立WAR — 04〜06実装許可・順序更新
[WAR詳細記録 §33](roadmap-history/2026-12-29-independent-war-design.md#33-war-0406-独立実装開始ユーザー明示承認2026-12-29-jst)／[実験条件・結果](evaluation/independent-war-interval/README.md)。04〜06設計完了、実装は独立小工程（暫定6）1 記録同期→2 固定q単一区間検証→3 個別撤退・台帳→4 移動/援軍・帰還→5 k感度→6 条件付き距離寄与評価。1/2ローカル済、次3、専用CI未確認。全10 WAR工程完成0/10。係数は未較正、03b距離別固定値は結果取得後。既存主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照は不変。WAR-07〜10および本体統合は未承認。旧停止点は歴史記録。

## 2026-12-29 独立WAR再設計（主軸変更なし）
[WAR再設計・交易/移住接続の決定記録](roadmap-history/2026-12-29-independent-war-design.md) を正式追加。WAR-01余剰/防衛攻撃→02外交貢納→03宣戦抑止→04移動日数→05ランチェスター第二法則→06撤退/勝敗→07降伏/身代金→08財・交易・移住統合→09複数局地戦（将来）→10 457タイル検証。10工程は暫定、実装0/10、次01の設計契約確認のみ。受入条件と保留WAR-G01〜10は詳細記録。三財・既存M2/R2移住を比較、旧TECH/TRADE・SIMPLE・91・自然/経済本体は凍結/既存進捗維持。旧SET-DESIGNの未解決は保存、実装は別途ユーザー承認。


## 2026-12-29 独立集落再設計の復元（主軸変更なし）
[集落再設計・旧チャット復元監査](roadmap-history/2026-12-29-settlement-redesign-handoff.md)。旧TECH/TRADE停止、SIMPLE-01既存凍結、旧91タイル研究を保存。独立設計の次は集落→肉食動物のオプションと将来の防衛/戦争への抽象接続の議論。三財・人口・収容力・幸福度候補は回収記録の証拠区分に従う。未確定の穴を埋める新式や実験を勝手に追加しない。暫定整理順 SET-DESIGN-A（未完質問）→B（欠落・接続/単位・合成の確認）→C（将来の再利用/検証計画の承認）；分母未確定、実装未承認。主ロードマップ・地域/物理対照・旧TECH-04a・過去の全保留は変更なし。新しい独立設計を本体に採用したわけではない。


## 2026-12-26: 04R進行順の再整理（暫定、最新）
ユーザー指示により詳細組成の検討を保存し、完成形優先へ。[生物モデル検討・完成形優先の記録](roadmap-history/2026-12-26-organism-model-checkpoint.md)。R1/R2は限定監査・原典参照のみ完了。次R3（3/6位置、2/6完了、暫定）は最小1タイル循環の既存資産・所有権・台帳の契約整理。R4 縦断プロトタイプ、R5 1タイル短期閉ループ/対照、R6 詳細化選別と空間統合復帰ゲート。旧多変数逆推定とFIBER-01/ASH-01/NUCLEIC-01/Ca鉱物・地質は保留し、既存対照・保存契約は不変。動物/植物/微生物の維持・構造・貯蔵、灰分/Ca、核酸、繊維/消化率の議論と留保を保存。前回HEAD b6aef9c46212682f817caa87adf882ab1a6d94e4 のpush CI 51907873546/51907873496/51907873527/51907873553 全成功を確認。今回文書のみ、新モデル・物理実験・Pages変更なし、今回CI未確認。旧next記載は履歴。


## 0. 目的・読み方
**最新の再開位置と検証状態は [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md)**。下記の詳細順序・依存関係と全履歴は保持する。歴史的な「次」「CI待ち」は後続証跡または現在のチェックポイントで上書き解釈する。

数理化した物理世界に明文化された世界法則（CIVITAS CODEX）を重ね、事件・状態変化・文明史を創発させる。特定の人口、繁栄、政治体制、生物の生存、現代気候への収束を強制しない。最初のプレイ可能な対象は**ナイル・サハラ457タイルの文明観察世界**。全球実装・承認済み仕様全体の完成はその先も維持する。

本ファイルは進行順・依存関係・現状の唯一の入口。既存の詳細計画や履歴を置換・破棄しない。監査証跡と現在の未解決事項は [ROADMAP-HANDOFF.md](ROADMAP-HANDOFF.md)、再構成前の記録は [履歴](roadmap-history/2026-12-24-before-reconciliation.md)。
過去の同様の症状・解決策・失敗・定量結果は [開発ナレッジベース](DEVELOPMENT-KNOWLEDGE.md) を再開時に必ず参照する。症状別IDから旧実験・CIに辿れる。ロードマップと別に継続更新する。

状態表記: **検証済**＝対象のCI・実験成功（適用範囲限定）、**部分実装**＝既存部品・局所実験あり、統合や校正は未完、**未着手/未確認**＝証拠なし、**保留**＝依存工程後・将来構想。CI成功は実測校正、統合、公開、全仕様完成と同義ではない。

既存数理モデルの必須検索・再利用は [MODEL-LIBRARY.md](MODEL-LIBRARY.md)。最新の局所再開は DEVELOPMENT-STATE を参照。

即時モードでの小工程実行は [ROADMAP-INSTANT.md](ROADMAP-INSTANT.md)（親ロードマップを変更しない補助計画）。

**現行EC優先分岐：** [EC詳細ロードマップ](ROADMAP-EC.md)（独立回収・処理・返却、EC-04a以降）。現在位置はSTATE、過去のEC工程は履歴。EC-06c5b風食粒子Pの局所実装・検証後、洪水・受取側生物利用・面積換算を段階確認。

## 1. 変更しない設計契約
- 原典は旧 [civitas](https://github.com/gohamanojapan-afk/civitas) の承認済み仕様（[references/source.json](references/source.json)、18数理モデル・1,767項目）。旧repoは読み取りのみ。現行 civitas-world/main で開発。恒久ID、履歴、データ由来、書込責任を保ち、World State→Mathematical Engine→Codex→Event Engine→State Controller（原子的確定）→Chronicle→Observerを分離する。[ARCHITECTURE.md](ARCHITECTURE.md)
- 水・物質・元素（C/N/P、導入した化学種・ガス・酸化還元等）・エネルギー、人口・労働時間・物資・資産所有・金融債権債務を各系の境界と単位で追跡。開放系の入力・出力・熱放散を明記。別のモデルの台帳を二重計上しない。エネルギーは物質のようには循環しない。
- 連続量・非負・単位・同時競合を原則にする。人口/頭数・設備・労働・食料は集約量で扱い、必要な個体とID・暦・イベントは離散。食料単位＝人口単位1を1年間養う基準量（物理換算・栄養は校正対象）。表示丸めは計算と切り離す。有限個体での絶滅検証は別途残す。
- 物理量と認識・情報、現代の観測地理と歴史状態、実装と意図した挙動、観測・推定・仮定・欠測を分離する。地域ごとの恣意的係数や人口床、自然発生しない補充、無償資源や資金を禁止。結果が失敗/絶滅/非平衡でも記録する。
- 既存コード、対照実験、チェックポイントを再利用し、同一seed、条件、保存台帳を比較する。収束・精度検証と生態学的/経済的妥当性は別。短い小規模実験→解像度と範囲を拡張→長期実験。全件監査をプロトタイプの前提にしない。

## 2. 固定地理・実験階層（変更はユーザー承認）
| 対象 | 用途 |
|---|---|
| ナイル・サハラ6代表（hex:26948,26433,26701,95736,25515,26432） | 主開発。実457チェックポイント内の6タイル。 |
| W3-GV 全球24（8地域×3） | 同じ機構・共有形質パラメータの汎用性検証。ナイル以外の開発地域は診断に利用、シベリアと豪州の6はholdout固定・調整禁止。 |
| 理想化接続地域（人工標準実験、5C） | 1タイル核と実地理の間。平坦・傾斜・分岐合流・盆地・河口海岸・水循環の原因分離。 |
| 複数の接続代表patch＋独立類似patch（新規、範囲未確定） | 自然モデルの反復開発・独立転移検証（5B）。旧24/holdoutを変更しない。 |
| ナイル・サハラ457（連結・197+260） | 既存の大規模統合・節目検証及び文明の第一公開対象。毎回の自然実験専用の固定規模とはしない。 |
| 全球100,002幾何セル・29,136恒久陸タイル・初期3,405計算地域 | 固定地球と後の全球統合。実行対象タイル数はシナリオ適格性と区別。 |

W3-GV 固定ID（hex:）
- nile-sahara 25888/25887/25793; nile-valley 26433/26432/26344
- amazon 60803/60902/60804; serengeti 97355/97281/97354
- ganges 8408/8468/8409; rhine 79956/79957/79920
- **holdout** siberia 31256/31165/1055; australia 17168/17247/17169

選定元 [global-validation-sample.mjs](evaluation/dawn-parameter-lab-v1/global-validation-sample.mjs)。主開発6との重複は26433/26432のみ、30所属/28固有。197非連結、203（外部6含む）、216最短連結は歴史対照であり正式世界ではない。457は外部経済から閉じ、水・大気・河川等の自然境界は明示する。[NILE-SAHARA-SCOPE.md](NILE-SAHARA-SCOPE.md)、[world/GEOGRAPHY.md](world/GEOGRAPHY.md)。

## 3. 承認済み全体8フェーズ（元の順序を保持）
1. 開発基盤 — 基盤・CI/プロトタイプあり。個別の検証を継続。
2. 世界の創造（地形・資源・人口・都市・国家） — GEO-01〜09、実地理・Dawn自然史・境界条件・初期化。部分実装。
3. 18数理モデルの接続 — 既存 engine と SM01〜18の coverage を再利用。全接続・原典適合未完。
4. 世界法典の実装 — codex と原典対応、成立条件・ハザード・効果。全適合未完。
5. 事件判定・状態更新・歴史記録 — events/controller/chronicle。既存実行経路あり、全世界効果未完。
6. 操作可能なプロトタイプ・長期実行（最優先到達点） — 既存全球プロトタイプとナイル・サハラ小規模版を活用。新自然史→文明統合版が当面の到達点。
7. 1,767項目の階層別採点 — 原典照合と独立検証。名称一致を意味的適合と扱わない。
8. 係数調整・反復最適化 — 観測校正・感度・不確実性・holdout・長期安定性。初期から保存則を検証し、全件適合をPhase 6の前提にしない。

## 4. 当面の主軸：自然史→人類→文明（既存IDsは保持）
| 順序・詳細ID | 領域 | 現状・次の門 |
|---|---|---|
| N0 GEO-01〜09, NS001–003 | 固定地球・境界・旧対照 | 地理/457スコープ検証済（暫定データ）; 20年経済対照と300年旧生態対照を凍結。実地理較正・不足地理属性は並行。 |
| N1 W3-43〜50, W3-GV, DC009h-7 | 植生・土壌・微生物（粗視化Level 0） | 局所・全球・旧457の部品/CIあり。豪州過大、単位・組織寿命・CNP/エネルギー・水制約。当初の優先ゲート（現在の再開位置はSTATE）: 6タイルで年平均・解析的炭素プールの桁と機構を評価→24診断。 |
| N2 W3 hydro / DC009h-7d-5a–c | 水・地形・土壌・気候連成 | 457地下水・季節・湿潤履歴の旧実験あり。河川流域/流出入口・洪水・侵食堆積・塩・三地理区画の水/熱/大気移送・上流ナイル境界は未完の統合ゲート。 |
| N3 W3-48/49/50, W3-M01–09 | 代謝・資源循環・微生物生息域 | 既存CNP、窒素種/リン/根圏/酸素、微生物休眠、岩石代謝・biocrustの局所試験を再利用。共通台帳への接続、深部・移流・EPS・菌根・有限大気・動物宿主・457統合は未完/部分実装。 |
| N4 DC009h-7d-4a〜d | 草食・肉食・魚・腐肉食・分解 | 既存457五動物群、魚、捕食・死骸・腐肉食の独立試験あり。植物生産・土壌・元素循環を合わせた再導入、有限面積絶滅、遺体/糞/落葉分解、移動・避難場所、回復年数の検証が必要。 |
| N5 DC009h-7d-5d/e, W3-50/M09 | 457全自然系の統合と攪乱 | 未完。固定観測気候と連成気候を併存。複数初期値、10/100/300/1000年の段階実験、5年干ばつと再給水・半減降雨・洪水・湿潤履歴・侵食/回復/ヒステリシス、checkpoint/maps。新モデルで合格を確認。 |
| H1 DC001–009h-7e/j | 人類の出現と生存 | 旧300年spin-upとナイル創始100人口単位、狩猟/採集/魚、保存、負傷/出生/死亡、探索、遠征、加工、道具、分業/設備の個別検証あり。更新自然史との接続、連続量移行と人間生態系の持続・絶滅、単地域→複数地域→100年統合は未完。 |
| H2 DC010a–h | 農耕・家畜化・牧畜・所有・余剰・交換 | 未着手/未確認として依存関係を保持。自然資源、水、土壌、労働・食料の同一台帳で試験。 |
| H3 DC011a–j | 不足・不平等・治安・公共制度 | 防衛の局所実装あり。貧困/不満、財産移転、保護需要、税/公共サービス、制度・集団形成の統合は未完。 |
| C1 NS004–019 | 労働・季節出稼ぎ・地理開発・住宅・産業・商取引 | 既存経済実装と対照を再開。四半期/月次の在庫・移動・賃金・物流・食料A/B/C・設備投資を実フラックスに接続。 |
| C2 NS020–028, 269–404 | 家系/企業/金融/政治社会・長期プロジェクト | 既存全球プロトタイプ/商人・金融・法則のコードを再利用。未完成の成立条件、資産・履歴・相互作用・承認仕様を検証。 |
| C3 NS029–036 | 457統合プレイ可能版 | 20/100/500/1000年、保存則/決定性/再開/性能、地図・時間操作・履歴・ダッシュボード・モバイル・Pages。文明の興亡を観察できる初期リリース。 |
| G | 全球統合・原典全仕様 | 既存全球実行を維持。適応計算地域・交通・資源・全18モデルとCodexの世界効果、長期回帰、全1,767項目評価へ。 |

N1–N3は小さな共通台帳・粗い機構を先に構築し並行可能。N4は植物/土壌の粗い基準整合後に動物を再統合し、全体の高解像度化は待たない。各段階で1タイル↔457往復検証（5A）を行う。既存人間/経済部品の独立開発と回帰はN5を待たず可能だが、自然史との合流を完了扱いしない。N5後に新自然状態からナイル創始集団を再導入し、H/Cを接続する。表のN/H/Cは整理用ラベル（新しい仕様IDではない）。

## 5. 粗視化優先（開発期間短縮）
| レベル | 近似・対象 |
|---|---|
| 0 | 年平均環境、炭素固定・水・N/P制約、葉・木質・根・貯蔵の配分と滞留時間、一次プール解析解・平衡診断（数百年の蓄積を粗く）。 |
| 1 | 年刻みフィードバック（植物・土壌・水・微生物・動物等）、長期動的遷移・複数初期値、有限資源。 |
| 2 | 月別/季節性、水・栄養・成長/枯死・季節労働。 |
| 3 | 日刻み極端現象・洪水/干ばつ/再湿潤、必要なときのみさらに細分化。 |
| 4 | 適応型詳細積分と誤差制御、細刻み参照解との定量比較。 |

粗い物理機構の欠陥を先に修正し、現象や結論が変化する場合に必要な解像度へ上げる。既存詳細W3を参照・回帰解に残す。解析解を使う場合も外部入力と移送・損失を積算して保存、非線形結合は逐次評価、平衡へ強制ジャンプしない。各レベルで収束性、保存誤差、実行時間・計算量、初期値依存を測る。暫定係数は独立管理し後段で校正、地域別合わせはしない。

## 5A. 汎用1タイル ↔ ナイル・サハラ457タイルの反復開発（ユーザー方針 2026-12-24）

**開発方向:** 地球のどのタイルにも通用する自然環境モデル（元素・化学種、水、大気、岩石/土壌、微生物、植生、動物）を共通核として構成し、同じ核をナイル・サハラの連結457タイルに適用する。そこで創発する問題を発見・原因分離し、また共通核または接続則へ還元する。局所の全機能・高解像度化が終わるまで457統合を待たない。地理固有の補正で結果を強制しない。全球24の固定cohortとholdout6を独立検証に維持する。

### 一つのモデル・二つの実験モード
- 1タイル: 同じ核に面積・地形/土壌・日射/気温・降水・初期状態と境界フラックスを与える。土壌層や植生/生物群はまず少数の集約プール。単一タイルは閉鎖地球ではないため、境界の入出力を明示する。閉鎖対照も別に実行する。原子を個別追跡するのではなく、対象元素の原子量に基づく質量/物質量、必要な化学種及びエネルギーを台帳で保持する（推奨する計算上の近似）。未導入の化学種は完全保存を主張しない。
- 457タイル: 共通核を全永久IDに適用。隣接リンクと実地理で河川・地下水・大気/水蒸気・溶質/堆積物・動物/種子等の移動を処理する。各フラックスを一度だけ計算し、送出と受入を同量で記帳。境界・内部移送・局所反応を分離する。ナイル上流、外部陸域/大気、海洋、放射の入出力を明示する。地域パラメータは観測環境/初期値/地理と汎用生物形質に限定。生物の種類や形質は環境で異なり得るが、物理/代謝/成長/死亡の式は共通。
- 2〜数タイルの人工接続対照を使い、非等面積、往復・分岐、同時競合、流入境界、断線、移動と保存を単独検証してから実457へ。規模は小実験→実457の短期反復→長期checkpointの順。未結合過程は固定外部強制または無効と明記し、全自然系の完成を主張しない。

### 暫定実装順（既存W3/DCを再利用、各段階で1タイルと実457の粗い接続実験を行う）
| 順序 | Level 0で先に成立させるもの | 457で発掘すべき問題 |
|---|---|---|
| U0 | 共通状態・面積と単位、C/N/P/H/O等の対象元素・化学種、水・熱/エネルギー、外部境界、移送台帳。既存実験との差分と変換。初期は実装対象の台帳だけ閉じる。 | 全体/タイル別保存、二重計上、境界欠落・初期値や面積換算。 |
| U1 | 年平均の日射/温度/水分、降水・蒸発・浸透・河川/湖・土壌水/地下水と粗い地形・栄養プール。観測固定気候を対照。 | ナイルと砂漠の水分差、乾燥/湿潤履歴、外部流域・地形/水収支、異常集積。 |
| U2 | 基本微生物と分解/無機化、水分活性・呼吸/休眠/死滅、有限資源と化学エネルギー。光/化学独立栄養・従属栄養等を必要最小限の群に集約。 | 土壌肥沃度、分解遅延、乾燥時の休眠/栄養の滞留、再給水時の挙動。 |
| U3 | 植物の同化/維持呼吸、根吸水、CNP制約、葉/木質/根/貯蔵の配分・滞留時間、落葉/枯死還元。解析的プール更新と年刻み連成。 | 植生帯、ナイル沿いの生産、砂漠/湿潤地の生物量、土壌/植生/水のフィードバック。豪州/アマゾン等は独立全球24で比較する。 |
| U4 | 草食・肉食・腐肉食・魚等の最低限の機能群、摂食/呼吸/出生/死亡/移動、糞・死骸の分解還元。 | 捕食者と被食者の移動や局所絶滅、資源競合・避難域、干ばつと回復、エネルギー/元素収支。 |
| U5 | 全自然循環の粗い結合と動的気候。固定気候対照も維持。現象に必要な過程を選び月/日/適応積分へ精密化。 | 457の多初期値、5年干ばつ・再給水・部分降水不足・洪水、長期動態、観測への妥当性、計算時間。 |

U0〜U5は工程整理用の暫定ラベル。既存N1〜N5/W3/DCの試験・詳細IDを廃止しない。既存水/微生物/植物の実装があるため、まずU0の台帳接続契約とU1〜U3を含む簡素なLevel 0縦断プロトタイプ（既存植生近似を優先）を作り、共通核のまま早期に457を試す。U4動物を粗く加えた後も各層を反復改良し、特定層だけを最初からLevel 4へ完成させない。必要に応じて環境・生物の内部刻みとエッジ交換の刻みを分ける。Levelの上昇は現象と誤差が要求した領域のみ、地球生成を個別原子シミュレーションにしない。

### 1開発サイクルの検証とフィードバック
1. 既存457/全球24/主開発6の基準（台帳・時系列・観測有無）を保存。単一タイル核で変更を対照検証し、刻み幅・保存誤差・負値・実行時間を評価。
2. 同じ核・パラメータで小接続対照、実457の短期間（年刻みを基本）を実行。地図と時系列で水位/水量、土壌元素、微生物C、植物C/NPP/LAI、動物量・摂食/移動等を出力し、追加しない過程は未計算と明記。全世界台帳とタイル別台帳の両方を突き合わせる。
3. 問題を分類：局所反応式/形質、隣接関係と移送、外部境界/実地理入力、単位/初期条件、数値誤差・時間解像度、欠測・モデルと実測のscope。局所なら最小1タイル再現、移送なら最小2〜数タイル、境界なら境界対照に還元。根本修正し同じ457対照を再実行。
4. W3-GVの開発18で同じ式の汎用性を確認し、係数固定後にholdout6を独立検証。holdoutの結果を見て係数を選択しない。独立観測は並行で取得、未取得は欠測。再校正/新仮説の評価は開発cohortを用いる。
5. 短期の実験を基本に、構造変更時や節目で10/100/300/1000年の長期蓄積、干ばつ5年と回復、移動・洪水、固定/連成気候、数値収束を比較。平衡/生存/回復を合格の強制条件にしない。実装、CI、計測、観測比較、更新した範囲と未完を記録し、次の循環へ。

## 5B. 複数の接続地域＋独立類似地域による反復検証（2026-12-24 方針再検討・暫定計画）

**ユーザーの提案:** 457というタイル数の自然モデル開発上の合理性を再検討する。代表地域を少し大きく接続された領域として切り取り、各地域での計算量を概ね揃えて相互作用を検証する。問題の生じたエリアをモデル形成に重点利用し、別のよく似た地域を独立対照にして共通モデルが同様に機能するかを評価する。

**役割の分離:** NS002の457は元のナイル80+サハラ117（非連結）を凸包内の260タイルで連結する文明シナリオの地理設計であり、自然科学上の最適標本数として決まったものではない。既存457のIDs・成果・対照・第一文明リリース目標は維持する。自然環境の毎回の主実験は、固定457だけに限定せず複数の接続patchへ段階的に移す方向。457は規模拡大・地域間複合現象・文明統合の節目試験へ。地理範囲そのものの変更や削除は今は行わない。5Aの汎用単一タイル核・保存則・問題還元ループはそのまま維持し、接続実験の対象を複数地域へ一般化する。下記の具体的なpatch数、予算、境界、候補の採否は実地理監査の後に確定する。

### 三つの独立した検証種別
| 種別 | 役割 |
|---|---|
| 機構対照 | 同一1タイルまたは同一接続patchで、初期値/境界/乱数/積分条件を一致させ、変更有無の差を測る。 |
| 開発patch D と独立類似地域 V | 地理的に離れ、タイルが重複しない地域対。気候・地形・土壌・植生帯・流域構造等の環境特性を基準に事前選定し、同じ核・共通形質パラメータで比較する。Dで原因発掘/改良、Vは係数と評価手順を固定後に検証。妥当な地域差を許容し、観測値/モデル結果を一致させる目的でVを選んだり係数を合わせたりしない。 |
| 外部holdout H | 既存W3-GV24のうちシベリア/豪州の6タイルは引続き保留。これらを含む拡張patchも開発データとしない。独立Vの結果を繰り返し見て修正した場合はそのVに対する独立性を失ったと記録し、未使用の外部H（必要なら新規追加）で評価する。既存holdoutの移動はしない。 |

同じ地域で条件を変える実験と別地域への転移評価は別の目的。類似地域でも気象・流域・観測値が一致するとは限らず、違いをモデルが説明できるかを評価する。

### 地理選定と計算予算（実装前の設計目標）
- W3-GV既存8地域・24固定IDと主開発ナイル6はそのまま単一タイルの高速診断/回帰として維持。開発側の代表例は乾燥地、ナイル河谷、熱帯雨林、サバンナ、モンスーン低地、温帯流域。寒冷/乾燥holdoutに対応する開発patchが必要な場合も別地域から独立選定する。類似地域の例（未確定）はアマゾン/コンゴ盆地、別の乾燥流域、別の温帯流域等。実地理属性・データの有無を確認し、確定済みタイルとは混同しない。
- 代表タイル周囲の永久ID/実隣接グラフから決定論的に連結patchを生成する。主要上流/下流、標高差、海岸/河川/境界条件、土壌/気候勾配、陸域面積を考慮する。必要に応じ計算bufferと採点coreを分ける。境界を切ることで消える流入/流出は明示して台帳に含める。河川流域の完結と予算が両立しない場合は外部境界とその不確実性を記録する。
- 同数タイルではなく、同等の実験時間・解像度・機構・モデル年数で比較可能な**概算計算コストと実測CPU時間/メモリ・内部ステップ数**を予算化する。タイル数・辺数・局所の内部ステップ・複雑な過程に依存するので、少数の粗いpatchでベンチマークして規模を選ぶ。地域面積・形状・流域を破壊して時間を強制一致させない。積分精度・時間刻みを意図的に落として等時間にすることもしない。採点は土地面積・有効観測面積・時間・状態量の単位を整合させる。
- 事前にペアと役割、core/buffer IDs、分離距離/共有流域の有無、選定環境特徴・欠測、境界フラックス、seed/初期化・予算・版・比較指標をmanifestで記録。隣接する類似域、同じ流域/学習データ、重複tileを独立と見なさない。環境が似るという条件は入力・地理特性から決め、開発後のモデル出力を見て選び直さない。
- 各反復は単一タイル→数タイル対照→複数D（粗い接続patch）→係数固定→V/Hの順。環境ごとの保存誤差、実測がある場合のNPP/植生C・LAI、河川/地下水、空間勾配・極端現象への応答、数値収束/計算時間を比較する。数値ヘルスと物理妥当性を分ける。問題点は1タイル/接続/境界に縮約してDに還元する。V/Hの採点を調整目標にしない。
- 457再統合と長期試験はモデル間の相互作用がまとまった節目で行い、短いpatch実験で代替しない。N0〜N5、H/C、既存自然史/経済対照、衛星取得並行はいずれも廃止しない。

### 次の成果物（未実施）
1. 地理属性・候補core+buffer連結性/重複・境界・観測欠測・演算予算の監査。既存24は独立にそのまま保持し、代表開発patch／独立類似patchのmanifest（暫定）を提案。選定の合理性を比較。
2. 汎用Level 0 1タイル核＋最小接続対照と、少数の代表開発patchで実測性能・保存/局所異常を検証。実験規模を調整して同程度の計算予算に揃える。問題エリアを優先して改良。
3. 係数確定後に類似対照patchで評価し、既存W3-GV24/holdout6回帰。各地域の実測・仮定・欠測を区別、既存457及び初版文明世界への再統合ゲートを維持。

## 5C. 理想化地域の標準実験と海洋接続（ユーザー提案 2026-12-24、実装計画）

### 実地理の前段階となる理想地域
単一タイルと実地理の接続patchの間に、個別の地理条件に依存しない**人工的な標準接続地域 (idealized testbed)** を設ける。地理差によるモデル欠陥の隠蔽を防ぎ、各要因の寄与を単独/組合せ対照で検証する。同一の汎用核・エッジ則・台帳を単一タイル、理想地域、実地理D/V/H、457へ適用する。人工試験の合格を実地理の再現・観測校正と混同しない。

既存資産を再利用: ROADMAP-DAWNのW1、W3-1〜31、W3-48。特に [water-routing.mjs](evaluation/dawn-parameter-lab-v1/water-routing.mjs) の4ノード合流、[rain-network.mjs](evaluation/dawn-parameter-lab-v1/rain-network.mjs) の5ノード傾斜、[rain-network-scale.mjs](evaluation/dawn-parameter-lab-v1/rain-network-scale.mjs) の25/100/457ノード規模試験、[water-compartment-intervention.mjs](evaluation/dawn-parameter-lab-v1/water-compartment-intervention.mjs) の3地理区画。新しい重複実装ではなく、既存核のインターフェースと結果を確認しながら標準テスト群へ整理する。

| 標準ケース | 初期条件・測定 |
|---|---|
| I0 平坦・均質・閉鎖 | 同じ面積・高さ・同じ水頭・等しい環境で方向依存しないか。水頭差がなければ流出なし。地表高が平坦でも水面高/地下水頭差がある場合の流れは許す。局所強制と収支を識別。 |
| I1 緩/急傾斜・直列 | 既知の標高/距離、水頭・表面/河道水・地下水の移動、流下時間、流量の保存、勾配の符号・大きさへの応答、時間刻み依存・非負性。地表流水と地下水の駆動水頭を分ける。 |
| I2 分岐・合流・非等面積 | 同時競合・多上流/下流・経路変更・遮断、受け側フラックスと水深/体積換算、順序不変。 |
| I3 凹地・開放/閉鎖流域 | 湖面、貯留、水位/越流点、浸透/蒸発、干ばつ・再給水・洪水と塩の滞留。閉鎖は流出口なし、容量超過による無からの吸収禁止。 |
| I4 河口・海岸 | 開放系境界としての海への単方向流出（初期近似、逆流や潮汐なし）、海岸の水位/水頭との関係、海の有限台帳受け取り、内陸sinkとの違い、塩水/淡水の区別。 |
| I5 陸域・大気・海洋水循環 | 有限海洋・大気区画、陸域蒸発/蒸散と海洋蒸発、輸送/凝結/降水、河川流入、水・熱台帳。閉じた水循環対照と外部強制気候を切替・別計上。 |

各ケースは2〜5程度の最小接続から始め、標準メッシュ例えば25ノード（暫定）で分岐/複雑性と計算量を検証。開発patchの実測負荷比較 (5B) に既存規模試験を基準として再利用する。暫定規模・傾斜・境界値は試験入力で実際の地理ではない。生物や土壌の近似も必要に応じ一要因ずつ追加。全体と各ノードの収支、対流/拡散・勾配・輸送・外部境界を区別、単位/面積変換・非負、時間刻み・解析参照/細刻み照合、入力やノード順序の不変性を検証。理想地域を世界の単純化モデルとして強制せず、D/V/Hで判明した問題を最小Iケースへ再現・還元する。

### 海洋に関する既存資産と未統合課題
- W1の3区画C1（詳しい陸域）、C2（外部陸域）、C3（海洋）は既に設計/局所試験あり。water-compartment-intervention.mjs は各区画の大気水/凝縮水6プール間で同時ドナー制約つき保存移送を行う（初期総量100000任意単位、海洋w3=99000は人工値）。W1の履歴に8試験と最大保存誤差4.87e-9の記録あり。これは現実の海洋の水量/熱/塩分の校正でも、実河口との結合でもない。
- W3-1〜31に河道、外部outlet、開/閉鎖流域、洪水、地下水・接続規模の既存試験。実457地理のW3-33監査記録には1,255内部辺・113外部境界タイル・9 ocean-fractionタイル、河川交差13、流域情報なし。水域/海のある地理タイルを流出口にすることとは別。現実の河道/河口流向・潮位/海水侵入・沿岸地下水・海洋熱/生態の統合が検証済みとは言えない。最近のW3-48a/bのgraph auditにも河川ルーティング未実施と記録。新しい接続patchはすべての境界辺を海に変換しない。
- 既存world/GEOGRAPHY.mdの固定地球に陸・海を含む100,002幾何セルと陸29,136永久タイル、地形・土地/水割合、河湖・流域の参照能力がある。地理上の水域隣接は海流/実際の水理接続の証拠ではない。

### 海洋モデルの段階的導入（近似は今回の提案）
| 段階 | 扱い |
|---|---|
| O0 — 明示した海岸境界 | 河口のみ、基準海面高/固定水頭、海への外部流出を出力台帳として累積（流量は勾配・河道滞留・利用可能水量で制約）。沿岸地下水や逆潮・潮汐は未導入として明示。内陸の外部境界は上流/下流（陸）、閉鎖流域・湖・海岸を型で区別。 |
| O1 — 有限の海洋貯留 | 世界/実験系の有限海洋水ストックへ河川outletを同量加算し、海からの蒸発は水を大気に移送。大気からの降水・陸域流出を同じ台帳で記帳。固定水位近似と有限質量の動的水位は区別。海を無限に消えるsink・水生成源にしない。地域実験の海洋代理を複数足して全球海量を重複させない。 |
| O2 — 海の熱・塩・沿岸 | 海洋表層熱容量/海温・日射/放射・蒸発潜熱・熱交換、有限溶存塩分（蒸発時は水を移送し塩は残す）・淡水希釈/河口混合、河口流・塩水楔/沿岸地下水は必要に応じ精密化。水/塩/熱を別々に保存し地形/海面との整合を検証。溶解/析出/堆積・地形/地下水との結合は段階的。 |
| O3 — 海域・大気循環・海洋生態 | 海を複数の粗い海盆/海域に分割し必要に応じ海流・熱塩輸送/海洋-大気結合、光/養分・植物プランクトン・魚類等の生態循環、生物移動・水産資源。海面変化、長期地質は将来の発展。海洋全域を陸と同じ密度で初めから計算しない。 |

まずO0で河川接続を明示的に試験し、早期にO1の3区画を既存W1と結合する。外部観測降水を使うモードでは既に含まれる海洋由来水を内部再循環として二重に生成しない。閉じた理想水循環では陸→河口→海→蒸発→大気→降水のフラックスを独立台帳で実際に閉じる。エネルギーに関しては日射/外部熱・放射と潜熱、必要に応じ位置エネルギーの散逸を計上、入出力のない物質循環と混同しない。O0/O1の水循環だけの成功から熱・塩・海洋生態系の保存/校正を推定しない。

**再開順:** 汎用1タイルの共通台帳→標準人工地域I0〜I4＋O0（既存W3抽出・回帰）→I5/O1→実地理代表patchと独立類似patch/固定24/holdout→大きな457統合。粗い動植物・土壌・水/熱の機構開発は並行し、O2/O3まで完成を待たない。既存457文明目標と既存W3/DC・固定対照を維持。 


### 2026-12-24 標準実験の初回実装
[ideal-hydrology.mjs](evaluation/dawn-parameter-lab-v1/ideal-hydrology.mjs) を追加。既存 boundedLateral / terrainSpillStep / routeWaterStep / waterTransferStep を再利用。等水頭と異水頭、傾斜差、非等面積合流、有限の越流閾値、外部流出・有限海洋・海洋蒸発→大気→降水→河川還流の3対照。5年、96/384/1536 steps/year、全体水収支相対1e-10、主要河道量の384/1536差2%以内を試験。人工海洋初期1e7 m3、降水は直接流出とする簡易境界。閉鎖盆地は今回の水量範囲で越流しない高い有限sillによる近似で、無条件閉鎖ではない。地下水・盆地は単独試験で時間収束は未評価。河道の流向は既存固定下流・標高順、動的水面勾配・海面逆流・土壌蒸散・塩・熱は未結合。次は真の閉鎖境界、局所と接続の統合、勾配/距離依存と各過程の収束、25ノード試験。
実装 [511b187](https://github.com/gohamanojapan-afk/civitas-world/commit/511b1875e17b9592b3c61208bcc0cc25d96f908c)、[CI 51555563084](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51555563084) は完了・成功。9条件、最大絶対水収支誤差1.062e-7 m3。384/1536主要量差最大約0.0342%。1536閉循環の最終海洋8889111.594、大気444187.595、河道666700.811 m3、合計1e7 m3。累積海洋蒸発4528531.692、降水4084344.097、河口流出3417643.286 m3。等水頭移送0、異水頭432332.358 m3、緩/急傾斜18126.925/72507.699 m3。観測校正は未実施。

## 6. 並行観測・校正（待ちによる開発停止を避ける）
ESA CCI Biomass v7（地上木質C）、MOD17A3HGF v6.1 NPP、MOD15A2H v6.1 LAI、MOD44B v6.1 被覆率。2020年を暫定共通年→複数年、現代の農地/自然植生・観測時期・土地割合・単位/モデルscopeの整合。
最新 [観測CI 51549594631](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51549594631) は成功。人工部分画素、符号付きNPP・欠測・水域除外・MOD17 scale/QC合格。CMRで主開発6の2020年granuleメタデータを取得（5固有granule、認証未設定）。HDF本体/Pixelsは未取得、実観測比較 0件。CMR検索結果を実測値と呼ばない。
次: Earthdata認証/取得→製品デコード・投影/モザイク・境界面積加重抽出→6→24。観測取得を待たずLevel 0の機構を進める。粗い既知の生態系炭素範囲（履歴参照）は桁の参考のみ、実測や強制目標ではない。holdout評価前に係数固定、欠測をゼロにしない。比較は観測で裏付けられた範囲・不確実性を明記する。

## 7. 詳細ロードマップ・再利用窓口
- [ROADMAP-DAWN.md](ROADMAP-DAWN.md): DC001–011およびW3水・植物・土壌・気候・微生物・全球検証。過去の全実験・保留理由を維持。
- [ROADMAP-NILE-SAHARA.md](ROADMAP-NILE-SAHARA.md): NS001–036 457タイル文明・労働・住宅・家系・政治・公開。 [NILE-SAHARA-FIRST-RELEASE.md](NILE-SAHARA-FIRST-RELEASE.md) は初版の目的。自然史が新しい前提。
- [ROADMAP-269-404.md](ROADMAP-269-404.md): 実体経済、商人、個人、企業、金融、使命、世代間事業、文化遺産/観光、政治経済、長期統合。詳細IDsを失わない。既存提案の扱いを承認済みと混同しない。
- [world/DESIGN-DECISIONS.md](world/DESIGN-DECISIONS.md), [world/GEOGRAPHY.md](world/GEOGRAPHY.md): GEO-01–09、固定地球・適応分割・交通・地形/資源/観測。
- [codex/CHECKPOINT.md](codex/CHECKPOINT.md), engine/SM01〜18-COVERAGE.md: 仕様対応・過去の統合試験、未検証。履歴上の成功と現HEADの成功を区別。
- [ROADMAP-HANDOFF.md](ROADMAP-HANDOFF.md): 再構成の照合・未解決課題・実CIの範囲・再開時の手順。

## 8. 将来構想（忘却防止・現在の必須前提ではない）
- 人間の地下水/工業用水/農業用水/排水/生産物含有水の保存と地域間移動。塩の収支、閉鎖流域の濃縮→析出/再溶解→埋没・岩塩鉱床。水利用と文明活動が自然モデルへ戻る。
- 別系列の約1億年の地質・自然史：侵食・堆積・地殻変動・火山・鉱物移動濃集・有機物埋没/熱成熟・石油/石炭生成/集積。粗視化/多時間スケールで計算し文明開始時の資源分布へ。現実の地質再現の主張ではない。惑星条件/地形差し替え（火星等）はさらに将来。
- DC008e/f ワニ・カバ・毒蛇・ハイエナ等、動物生息域/生体捕獲・飼育・輸送・所有/展示・動物由来資源（承認済み保留・既存提案を区別）。動物宿主微生物は動物統合時。
- 全球人口・都市・国家、詳細な家系/企業/金融/文化・政治、1万年長期、全仕様適合。初版優先のため段階的に戻す。

## 9. 再開時の直近作業（2026-12-24時点の履歴）
現在の作業は [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md) を参照。以下は当時の統合計画とその後の実験履歴で、未完の広域ゲートを廃止しない。

5B/5Cに従い、まず単一タイル核と人工標準接続地域（平坦→傾斜→合流→盆地→河口海洋・大気、水収支の比較）を既存W3資産で整え、同時に複数の小〜中規模接続領域の選定・計算予算・独立類似対照を監査して提案する。確定前に固定24/457を置換しない。以下の旧457早期適用は複数patchの検証後の節目に置き、457への実装目標は維持する。
1. 既存W3水・植物・CNP・微生物の単位と状態/境界接続をU0に揃え、Level 0の汎用1タイル核を実装する。年平均水・養分・代謝・植生Cを粗く連成し解析的炭素更新で多年蓄積を比較。主開発6を用いる。
2. 同じ核を最小接続対照、次いで既存457実地理に早期適用する。固定気候/境界の粗い短期間試験で局所・網・世界の保存と地域差を診断し、問題を1タイルまたは接続則に戻す。新規統合と既存の実験を区別する。
3. 全球24固定で汎用性を検証（シベリア・豪州holdoutの結果で係数を調整しない）。豪州/アマゾンの植生差を独立対照で診断し観測/数値収束を区別。観測取得は並行。U4の粗い動物循環を早期に加え、反復で必要な解像度だけ上げる。

各実装回でHEAD、正式ロードマップ、関連詳細ロードマップ、チェックポイントを確認。今回解決した問題/残る問題、対策、期待と実行結果、コミット・直接CIリンク・公開状態・継続判断を報告する。CI未完/失敗・観測未取得を明示し、次回の入口を更新する。文書のみの更新は実行モデルのCI/公開検証とは区別する。

### 理想地域：陸海大気の統合水循環
- W3 rainNetworkStep を oceanNetworkStep で包み、有限海洋・大気・土壌・地下水・湖・河道を共通 m3 台帳で管理。終端 closedBasin は越流を湖に戻し外部流出ゼロ（地下水辺も流域内に限定）。浸透診断追加。3タイル、3年、96/384/1536 steps/year、開放/閉鎖6条件、全水収支相対1e-10、各累積フラックス384/1536差5%未満を検証。降水配分固定、植生被覆固定、海面・塩・熱・大気輸送未実装。実装 25db999、試験 9367e4b、CI [51555867154](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51555867154) 完了・成功。6条件、最大水収支誤差8.541e-7 m3（1536の2条件で確認）、384/1536累積フラックス最大差2.576%（閉鎖地表流出）。1536開放/閉鎖の河口流出14089934/0 m3、終端湖762380/13607504 m3。次は25タイル人工地域と混在流域、各貯留量収束、湖面・地下水境界の検証。

### 理想25タイル混在流域
5×5人工地形、開放15・閉鎖10タイル、共通有限海洋と大気、流域内地下水辺35本、固定河道合流、3年×96/384/1536。全水収支相対1e-10、全体貯留と累積フラックス384/1536差5%未満を合格条件とし、個別タイル誤差・水分分布・実行時間を診断。降水重みは標高の仮定、地下水分水界は固定、河道水面勾配は未実装。実装 1b5df68、CI設定 dd684cd。結果確認後に局所誤差と湖面形状を優先する。

- CI [51556456782](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51556456782) 成功。3年実行時間96/384/1536=0.176/0.409/1.207秒（単一CI測定）。最大保存誤差1.223e-5 m3、384/1536全体貯留最大1.206%、累積流束最大2.861%、個別タイル最大1.851%（地下水、診断のみ）。1536終端湖開放3.084e6、閉鎖4.021e7 m3、全25土壌99.592mm/100、地表50mm上限。過湿で地域差が消失、閉鎖湖固定面積1km2では水深約40m、地形を越える貯留が非現実的。次は降水/海洋蒸発感度、湖面拡張・地形閾値、真の閉鎖と越流可能盆地を区別、固定地下水分水界の緩和を段階的に検証。実地理校正未実施。

### 理想25タイル気候・湖形状感度
32d625d: 海洋蒸発率0.1/0.02、降水率2/0.5、PET倍率1/2/4、降水重み勾配、既存basinGeometryのrise付き湖面拡張（固定1km2の盆地内）、永久閉鎖と標高閾値越流（23→22）を7条件×384/1536で比較。保存則・非負を必須、収束誤差は診断（5%合格を強制しない）。降水勾配は外部仮定、陸域面積の動的冠水・大気輸送は未実装。CI c1e7aa1 の結果確認後に乾湿差と湖水位を評価する。

### 理想25タイル：気候・元素・微生物・植生の粗視化縦断統合（2026-12-24）
- 方向性の明確化：5Cの地形・流水単独対照は原因分離の手段であり最終目的ではない。標準25タイルを共通自然地球核（気候・水・元素/化学種・微生物・植生・動物）を早期に結ぶ実験場とする。地形・気候・初期元素分布などを独立に操作し、結果や生存を強制しない。実地理D/V/H・固定24（holdout6）・457の既存計画は維持。
- 前回 [CI 51556845480](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51556845480) 成功。1536ステップ/年、3年の基本条件は土壌99.592mm一様、閉鎖終端深40.213m、降水勾配＋低海洋蒸発＋PET2＋湖面拡張では土壌3.876–99.495mm、閉鎖終端深9.620m。同じ条件で地形越流を許可すると閉鎖側終端深3.218m、湖容積8.370→1.968百万m3（流域外に接続された有限sillの盆地）。最大水誤差1.265e-5m3。間欠地表流出の384/1536相対差最大21.91%、未収束。勾配・各率・形状の複合変更であり個別効果とはしない。
- [ideal-region-ecosystem.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-ecosystem.mjs) 7f23758、既存strategyCompetitionの後方互換オプション e8afb4c、CI設定 a2b4c00。既存 oceanNetworkStep/rainNetworkStep/根地下水吸水、necromassStep/autonomousSurvivalStep/strategyCompetitionStepを再利用。25タイル、5年、12/48/192生態刻み/年（各水4分割）、5条件＝混在4気候・均一気候・均一初期鉱物（全体CNP同量）・被覆固定・事前指定の転置気候配置。人工入力温度2–28℃、降水相対重み、PET、光係数、Q10。土壌水分率を微生物休眠ストレスと増殖上限・植物同化に接続（実測水分活性ではない）。CNP kg/m2局所、m3水は全世界、O2固定境界補充を記帳。CNPの地域間移流・凍結/大気輸送・海洋塩熱・動物・物理エネルギー/J台帳は未接続。NPP/LAI観測ではなく植物C・総同化・被覆proxy等を出力。根吸水は既存水台帳で計算するが同化制約は表層水分proxy。植生炭素→被覆の係数は仮定。
- ローカル初回15計算完走（最終コミットには追加の入力/同一初期量チェック・5%診断フラグのみ追加、CIで確認）。192の混在乾燥/湿潤/寒冷/温帯の平均植物C=0.0032/75.05/17.47/31.72 gC/m2（初期16）、休眠微生物C=5.64/5.56/2.83/6.43 gC/m2。平均土壌水分率7.71/92.51/70.02/74.18%。転置独立人工対照の植物C=0.0031/75.05/17.46/31.63。均一気候では植物C35.75–36.04。鉱物均一で気候順位維持。被覆固定対照との植物差は小さいが累積地下水根吸水0.378/0.939百万m3。最大水絶対誤差4.411e-6m3、タイルC/N/P最大残差3.287e-14/7.328e-15/2.256e-17 kg/m2。48→192の混在局所最大絶対差/参照タイル最大値：含水率4.14%、植物C10.69%、活性微生物17.46%、休眠10.66%。均一気候の微量無機Nは170.06%（絶対0.001964gN/m2）、数値収束未合格。計算時間（混在）1.03/2.28/7.18秒ローカル単回。5%診断閾値を満たさなくても保存・有限性合格と区別する。生態系平衡・観測妥当性は未確認。
- [統合CI 51558684059](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51558684059) 起動。次はCI結果確認、微生物・無機Nの時間刻み感度を同時資源競合/反応積分・水分サンプリングに分離し、粗い適応刻みで改善。元素移流（実水流による溶質/微生物）、気温/凍結/水分活性の既存詳細W3接続、エネルギー台帳、動物の粗い統合を並行し、一層の高解像度完成を待たない。独立実地理V/Hは未実施、5Bの選定監査と固定24回帰を継続。

- 追記：統合CI [51558684059](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51558684059) 完了・成功。最終コード15条件・既存4試験すべて成功、CIログでローカルの植物C、CNP/水誤差、数値収束診断を再現。混在のCI計算時間0.559/1.258/4.458秒。5%診断は植物C・活性/休眠微生物・無機N・総同化・被覆など未達、CI成功を精度承認としない。既存strategyCompetition回帰 [51558650545](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51558650545) 成功。e8afb4cの38回帰workflowは確認時点26成功・12未完・失敗0。固定24/holdout6は今回未変更・未再実行。次は粗視化の反応過程別収束診断と元素の保存移流。

### 理想25タイル：保存的水系元素・微生物輸送と局所反応細分化（2026-12-24）
- 前回統合CI 51558684059 成功。e8afb4c 回帰は今回開始時35/38成功、3実行中、失敗0。固定全球24・holdout6・実地理D/V・457目標を維持、今回未再実行。
- 実装 [d19ba91](https://github.com/gohamanojapan-afk/civitas-world/commit/d19ba91c0a6efb67a99482b056959068ae6501ef)：既存 boundedLateral / distributedNetworkStep / rainNetworkStep / oceanNetworkStep にオプトインの実水移送トレース（方向・ドナー直前水量、相互競合後実現量）。土壌排水→地下水、地下水隣接、湖/地下水交換・飽和越流、河道滞留到着、湖流出→河道/有限海洋。既存habitatTransportを一方向に再利用するaqueous-network adapter。各等面積土壌・地下水・湖・河道、共通基準面積の有限海洋に5溶存種と6群の活性/休眠微生物を分離。微生物C:N:P=1:.1:.01、移動可能率.1は暫定。反応は表層土壌のみ、地下水・湖・河道・海洋は受動貯留で水生生物代謝/沈着・再活性化・濾過・吸着未実装。海洋蒸発は溶質を移送しない。表面流出・直接降水は溶質なし、毛管上昇・可変面積・精密土壌トレースは未接続（未対応モードは明示的に拒否）。土壌還流・侵食懸濁・海洋生態・熱/全エネルギーは後段。等面積参考単位のため非等面積統合前に質量/面積変換が必要。
- [ideal-region-transport.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-transport.mjs)：従来の12/48/192生物、4倍水刻みの対照を保存し、同期水/反応192/768、有限O2補充率48/年（旧瞬時補充から変更、物理仮定）、土壌水分露出、温暖/資源僅少時に上限1/768年の局所細分化を別対照で試験。人工気候混在・均一・転置独立配置、輸送なし/溶質のみ/溶質+微生物、6条件×2刻み+4局所細分化pilot、5年。既知量pulse（25%水、25%溶質、2.5%微生物、逆方向・微生物off・海洋受入）、trace on/off水状態一致、実水流束との一致、全域・局所境界CNP収支・非負、5%誤差診断。旧実験も維持。
- ローカル12同期計算の結果（最終版に追加された診断/pilotはCIで確認）：混在・輸送なし192→768の植物/活性/休眠/無機N最大正規化差9.18/13.95/7.58/3.58%、局所細分化pilot192水刻み vs 768同期参照では5.89/4.72/5.82/3.58%。反応評価64293回 vs 参照96000回（33.0%減）。変更前10.69/17.46/10.66/7.13%だが酸素境界変更を含み純粋な積分比較ではない。均一気候の無機N相対200.43→44.63%、絶対0.001063→0.000237 gN/m2、微量ストックの相対未収束。混在両輸送の同期差1.61/14.02/5.96/.04%。ローカル最大水誤差7.272e-6m3、局所C/N/P残差6.062e-14/2.598e-14/9.802e-17 kg/m2（輸送境界台帳込み）。
- 混在768、5年の海洋への純累積C/N/P=416864/33998/51685 kg、そのうち微生物C608 kg。地下水横移送の延べC/N/P=1045037/90598/122156 kg、微生物C91288 kg（往復含む、純移動ではない）。陸域水系内の受動微生物C292019 kg残留。湿潤土壌植物Cは輸送なし78.04、溶質のみ36.97、両輸送36.77 gC/m2。活性微生物8.43/7.27/1.38。独立転置の両輸送では湿潤植物36.77 gC/m2、海洋C/N/P399799/34723/52255 kg、海洋微生物C742 kg。養分流亡と受動系への生物隔離を診断、輸送率・濾過/付着・水域代謝・根圏への戻りを独立感度検証する。観測値・校正・長期平衡ではない。
- CI [新輸送 51560400968](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51560400968)、[既存理想水循環 51560400982](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51560400982) 起動。完了ログ確認、両輸送pilot含む誤差と計算時間記録へ。精度未達は合格としない。次は反応の分離診断・地表/深部の生物活動と栄養の戻り、微生物付着/濾過、非等面積CNP輸送を粗視化で試験。動物層を遅らせない、独立実地理V/Hの回帰を継続。

- 追加ローカルpilot（最終版、両輸送、192水刻み＋局所反応細分化 vs 768同期参照）：混在の植物/活性/休眠/無機N差0.1647/3.7865/2.9981/.2160%、独立転置0.1618/3.7596/2.9915/.2129%。4主要指標5%未満、総同化は5.53/5.54%で未達。反応評価81546/81501 vs 96000回、15.1%削減。既存理想水循環CI 51560400982、根吸水CI 51560400999、Coupled network CI 51560401435 成功。新輸送CI確認中。人工条件・等面積・受動水域のみの結果で実地理妥当性を意味しない。

### 理想25タイル：水域微生物代謝・毛管還流（2026-12-24）
- 前回 [輸送CI 51560400968](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51560400968) 完了成功、既知量pulse・12同期計算・4局所細分化pilotを再現。混在/独立両輸送pilotの4主要誤差（植物/活性/休眠/無機N）0.1647/3.7865/2.9981/.2160% と0.1618/3.7596/2.9915/.2129%。前回6回帰中5成功、ブラウザ統合1実行中、失敗0。固定24/holdout6/実D/V/457は維持・未再実行。
- 実装 [677dd0a](https://github.com/gohamanojapan-afk/civitas-world/commit/677dd0a2e72aa3f7c338f531572da600e77e9616)。既存capillaryTransferの標準単刻みの実移送をトレース、地下水→土壌は他の横移送・排水の前にhabitatTransportで移送。毛管微生物移動率0または.1の濾過対照（付着/脱離の動的機構ではない）、溶質遮断は人工対照。精密capillary/soilモードはtrace未対応。水域別reactiveHabitatにco2/n2/O2・死骸CNPを追加。既存necromassStep/autonomousSurvivalStep/growthBudgetStep、W3深部低維持代謝(.005/.00025)を利用し、地下水/湖/河道/有限海洋で有限基質とO2制約の増殖・休眠・死滅・再無機化。酸素濃度と緩和率は仮の境界供給（kg O2/m3×水量/共通面積）、O2出入/消費を別記帳。CO2・N2と死骸は局所貯留で今回は水に乗せず、光合成/水生植物・沈着・付着/脱離・気体交換連成・実熱塩・ジュール台帳なし。無から生物を供給しない。水域水量0で増殖0（残留微生物は休眠/死亡可）。等面積基準のまま、非等面積は未統合。
- [ideal-region-aquatic.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-aquatic.mjs)：3年×96/384水刻み、既存局所細分化soil step、6条件（混在の水域反応off/on×毛管物質戻りoff/on、微生物完全濾過、転置独立active-return）。水理は全条件毛管on、同じ初期CNP；既知量pulse・乾燥/無接種・代謝CNP/非負・O2境界・局所/全体台帳検証。12ローカル計算成功。最大水2.027e-6m3、局所C/N/P6.151e-14/1.821e-14/6.072e-17 kg/m2。384混在毛管水670070m3。水域反応off/onの戻りC/N/P=16235/1763/2527 vs15910/1688/2526 kg、微生物C157/165kg。active-filteredの微生物C0、戻りC/N/P15744/1672/2524kg。active-returnの水域累積増殖26331kgC（地下水23273、湖2222、河道806、海29.4）、死亡12134kgC、終端陸域水域生物C201309kg、海洋118.15kg。混在湿潤植物Cはblocked34.816、passive-return34.862、active-return34.860、filtered34.859 gC/m2（3年、前回5年と直接比較しない）。独立転置active-return34.825、還流C/N/P19340/1933/2916、微生物C221kg。回復の強制なし、化学還流の植生影響は小さく、気候差・濾過の妥当性や定常化は未確認。
- 96→384混在active-return植物/活性/休眠/無機N/陸域水域生物C最大正規化差3.96/11.06/10.47/.69/7.40%、独立3.96/13.70/10.37/.24/11.20%。5%未達項目を明示、粗視化優先。次は有機物回収と水域反応の刻み依存の分離、付着/濾過・根圏への戻りを比較。水域の一次生産/水生植物と海洋光栄養、動物の粗い統合を早期に並行し、水モデル一層の完成を待たない。
- CI [水域生態 51562387702](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387702)、[既存水循環 51562387673](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387673)、[前回輸送回帰 51562387773](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387773) 起動・確認待ち。係数は人工値で観測校正ではない。

- CI [51562387702](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387702) 完了・成功、既知pulseと12計算・保存・還流量・生物量をログで再現。混在active-return CI時間96/384=4.763/8.779秒。96→384は植物/無機N合格、活性/休眠/水域生物・水分/総同化は未達。追加ローカル参照（既存run関数、混在active-return 3年の384→768）：植物0.707%、活性1.534%、休眠1.484%、無機N.115%、水域生物2.646%、総同化1.741%、全出力13指標5%未満。768計算時間23.439秒（ローカル単回）、水誤差3.576e-6m3、CNP4.597e-14/1.244e-14/8.674e-17 kg/m2。追加細刻みはローカルのみ、独立転置の高精度は未評価。計算は粗視化の96で機構を診断、必要時384以上を利用。新コミット回帰確認時5/7成功、未完Ideal ecosystem transport 51562387773、Numerical engine tests 51562387883、失敗0。次は粗い水域一次生産（光・CNP制約、試験用の外部光/O2を別台帳、水域動物への橋渡し）と動物のエネルギー/元素循環、非等面積・実D/Vへの転移を段階的に進め、固定holdoutを保持する。


### 理想25タイル：水域一次生産・陸水食物連鎖（2026-12-24）
- 前回677dd0aの7 CI全成功（[水域生態](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387702)、[輸送](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387773)、[水循環](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387673)、[数値](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387883)等）。固定全球24/holdout6（シベリア・豪州含む）・実地理D/V・将来457統合を変更せず、今回は実地理未再実行。
- 既存rootCarbonStep（有限CO2、CNP成長・維持・貯蔵・分泌）とenergyDemography（有限餌エネルギー、維持・飢餓死亡・出生）を再利用。湖・河道・海の光、平均深度減衰、有限入射光×2%上限、有限CO2/N/P、C:N:P=1:.1:.01、熱倍率・自然死、余剰貯蔵の有機物化。初期生物・CO2・養分は既存土壌から移し、無から補充しない。死骸・排泄・分泌を既存水域微生物代謝へ。陸上草食と水域動物プランクトンを共通エネルギー/元素台帳で接続。酸素は従来の境界補給と光合成・消費を別記帳。
- 粗視化の仮定：人工光・気候、河道の暫定投影面積2万m2以下、海洋投影面積2000万m2、深度平均光（鉛直成層なし）、生物量は固定化学量論、消費者のエネルギー備蓄なし。陸上・水域消費者はまだ機能群各1、捕食者・魚・水陸間動物移動/食餌、植物プランクトン移流・沈降・再懸濁、CO2循環連成は未実装。光/有機CのJ換算は39 MJ/kg Cの暫定化学エネルギー台帳であり、微生物・水・熱を含む全エネルギー保存とは区別。
- 新規ideal-region-primary実験：既知量の光/暗黒/CO2/N/P/無接種/乾燥/エネルギー律速・摂食・微生物分解pulse、混在暗黒/一次生産のみ/食物連鎖、独立転置食物連鎖の3年×96/384刻み。同一初期CNP・水保存・局所輸送台帳/全体CNP・O2・光化学エネルギー、5%収束判定。対照で非摂食群は消費者在庫を固定する人工的反応遮断。定量結果とCIは追記。観測校正ではない。

- 初回実装 [0f6b2cb](https://github.com/gohamanojapan-afk/civitas-world/commit/0f6b2cb1813ed6c71c70944095a358f52a81be6f) の [CI 51567189480](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567189480) は明条件でW3貯蔵炭素の丸め負値（ローカル再現 -2.6324e-23 kgC/m2）により失敗。 [3efcf43](https://github.com/gohamanojapan-afk/civitas-world/commit/3efcf439df5e6b244e1d4cfa61f072600a7ef492) で1e-15以下の丸めのみ、同量をCO2/可溶Cから移して修正。修正後 [新CI 51567310074](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567310074) 完了成功、ログにpulseと4条件×2刻み全8計算を確認。旧水循環 [51567310171](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567310171)・ブラウザ [51567310202](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567310202) 成功、数値 [51567310079](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567310079) 確認時実行中。
- CI最大水残差2.623e-6 m3、局所C/N/P 4.308e-14/1.621e-14/6.332e-17 kg/m2、全体C/N/P 3.130e-7/2.459e-7/4.075e-10 kg（初期53.1e6/50.305e6/170500 kg）。光化学有機C・消費者エネルギー1ステップ最大残差1.893e-11 J/m2、有限O2境界台帳合格。光・暗・C/N/P欠乏等の既知量pulse合格。
- CI 384刻み×3年の混在：一次生産のみ湖/河道/海の総固定C=131008/23172/61.94 kg、生産者構造増殖C=42727/4534/0 kg。食物連鎖あり総固定119382/20403/48.41 kg、増殖45857/4598/0 kg、摂食31815/2765/101.4 kg、消費者出生C9205/103/0 kg；陸草食摂食401204 kg、出生111967 kg、死亡89709 kg。暗条件固定/増殖0。独立転置食物連鎖の湖/河道増殖34603/3091 kg、摂食21473/2008 kg。海洋では全水柱平均光が維持代謝を下回り構造増殖・消費者出生なし（海洋光層・混合深度・河道水面の仮定を次に検討し、結果を強制しない）。人工実験の結果で観測ではない。
- 96→384、混在食物連鎖の植物/活性/休眠/無機N/植物プランクトン/陸草食/水域草食最大正規化差0.49/12.03/16.85/.54/23.81/1.26/38.49%、独立転置 .48/12.14/16.60/.21/25.05/1.26/9.34%。水域新群・微生物が5%ゲート未達、CI成功は保存則・実験実行成功で精度承認ではない。混在CI時間96/384=8.306/18.144秒。次は光層・河川面積・水生生物の保存的移流と反応時間細分化、魚/捕食者/水陸間餌移送を並行。D/V/H及び全球24、457統合の基本方針保持。

- 追加ローカル混在食物連鎖384→768刻み：植物/活性/休眠/無機N/植物プランクトン/陸草食/水域草食の最大正規化差0.0724/1.9612/3.1897/.0943/9.2816/.2089/5.4617%。水域生産者と消費者はなお5%未達、他の列挙指標・水分/土壌/湖/総同化は5%未満。768時間44.785秒（ローカル単回、CI時間と直接比較しない）、水4.649e-6m3、CNP2.132e-14/1.421e-14/6.158e-17kg/m2、光化学/動物1ステップ残差1.288e-11J/m2。旧回帰 [水域微生物 51567189731](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567189731)、[保存輸送 51567189470](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567189470) 完了成功。独立転置768未実行。次は水域反応の局所細分化、光層と河道水面の物理仮定の比較を優先しつつ食物連鎖拡張。粗視化・保存則・非強制・固定holdoutを維持。数値engine CIは確認時未完、次回冒頭確認。

### 水域光層・移流・高次消費者（2026-12-24）
- 前回3efcf43の4 CI全成功（数値51567310079含む）。光層の暫定混合深度5m、河道固定投影面積2万m2、水量から深度を算出、表層水移送に伴う植物プランクトン構造C・貯蔵C・N/Pの移流（共通面積、完全混合近似）、水理と水域反応刻み分離をオプトインで実装。0179272, 678c02b, ba1e091, b8eccfe。旧対照を維持。混在/独立転置の96水刻み×4反応と384×2を比較するCI [51571608001](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51571608001) 実行中。
- c755fff, b7bd1f7, bd8e34d: W3 energyDemographyを魚類/陸上肉食機能群へ再利用、草食群を餌にし、初期生物を既存死骸から移す。独立転置も同係数。最終CI未確認、定量結果未取得。陸水間捕食・魚移動、光層と深層の物質交換、実河道形状、移流単独pulse、同一初期条件の捕食者off対照、精度評価は次のゲート。固定全球24/holdout6は変更なし・未再実行。観測校正なし。

### 陸水間捕食（2026-12-24）
- 光層・移流CI 51571608001、高次消費者CI 51571690596成功。後者の混在/独立転置で海洋固定14277/12407 kgC、植物プランクトン誤差0.353/0.312%、水域草食0.469/2.120%、土壌活性14.46/15.01%、休眠15.95/11.92%。水域改善は複数変更の合成効果。魚類捕食量湖978/427、河道541/169、海775/831 kgC（3年）。
- 73a29fa,11413cd,84e8cdd: 同一タイルの魚類から陸上捕食者への有限摂食、CNP/酸素台帳、同初期在庫のoff/on対照を両人工配置で追加。CI結果未取得。腐肉食、魚移動、捕食者収束性、長期実験は次段階。holdout変更なし。

- 陸水間捕食CI 51572374209失敗: energyDemographyのmaintenanceFraction=0が入力契約違反。6a0023fで正の0.7に修正（補助摂食に維持配分を課す暫定近似、死亡の二重計上なし）。2d31f20で短いCNP保存・乾燥時捕食ゼロのpulseを長時間実験の前に追加。再CI未確認。腐肉食・魚移動は修正検証後。holdout不変。

- 修正CI 51573417841成功。陸水間捕食3年累積342.298/316.029 kgC（混在/独立転置）、最大全球CNP絶対誤差3.73e-7/1.27e-7/1.75e-10 kg、水1.67e-6 m3。98540df,0f0c3df,e3f27cbで陸上腐食機能群を共有死有機物プールに接続、W3 energyDemography再利用、初期在庫再配分、同総量off/on両配置。死骸と植物リター未分離、微生物との逐次競合、係数暫定。CI未確認。動物移動・長期実験は次段階、holdout不変。

- 腐食CI 51574942355成功。混在/独立転置の3年摂食752143.409/757303.592 kgC、最大全球CNP絶対誤差4.18e-7/1.20e-7/2.33e-10 kg、水1.08e-6 m3。e17d754,489e029,578bce9で餌/競合生体/土壌水分または河道水量による適地評価、同時移動・供給側上限、陸上既存辺/湿潤河道接続、CNP地域台帳、孤立pulse、10年移動off/on両配置と年次生体量を追加。CI未確認。陸上辺は水理辺の暫定流用、魚移動は河道のみ、湖海接続・移動エネルギー・実地理校正・刻み比較未実装。holdout不変。

- 10年移動CI 51575777641成功。混在移動off/on年10植生23484/5056 kgC、草食22445/.182、肉食2734/6560、内陸魚.018/.018、腐食18499/18308。独立転置on草食.000226 kgC、内陸魚1.16e-15 kgC。累積移動草食18494/18418、肉食3534/3294、魚.695/.671 kgC。最大全球CNP誤差1.20e-6/3.95e-7/2.60e-9 kg、水2.87e-6 m3。保存合格だが持続性未達、原因未確定。86f1092,07f2641で10年摂食off/陸off/水offと移動on細刻み比較を追加。offは動物反応停止対照で自然生態系ではない。係数調整・強制生存なし。100/300年は診断後、holdout不変。

- 数式監査: energyDemographyのintake=2は維持需要計算に使うだけで実摂食上限ではない。草食最大8、肉食/腐食最大4と不整合の可能性。e80d810,d0d09c7,35711caで既存intake=2を上限にする任意対照を両人工配置10年移動onで追加。既存条件・holdout維持。上限は暫定仮説、陸水補助摂食の共通予算化・消化効率・資源再生診断は未実装。旧診断CI 51579246223実行中、新CI結果未取得。


### 2026-12-25：過去の議論・解決策の復元と10年診断確定
- [DEVELOPMENT-KNOWLEDGE.md](DEVELOPMENT-KNOWLEDGE.md) を恒久索引として追加。DC008b/c/gおよびDC009h-7d-3〜4の旧草食・捕食・再生・腐肉・移動・絶滅診断に遡り、既存水/微生物/CNP/数値/観測/経済の対策も症状IDで検索できるようにする。旧CI記録・独立ローカル再現・未照合会話報告を分離する。今回過去チャット全文は未取得。
- CI [51579246223](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51579246223)、[51579449863](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51579449863) とも完了成功を今回ログ確認。年10混在の移動あり基準/摂食上限対照は植生5056/962762、草食.18171/3669.74、肉食6560/440.86、内陸魚.01804/.01804、腐食18308/69016 kgC。独立転置上限対照植生920998、草食3538、肉食425.75、内陸魚1.16e-15、腐食76261。細刻み移動あり植生5080、草食.16959、肉食6590、魚.01804、腐食18251。保存CI合格、陸上過食緩和を確認するが持続性・魚・腐肉食バランスと収束は未解決。
- 次の実装はナレッジECO-001〜008から再利用する旧機構の監査、可食区分と根/種子再生・餌の密度依存アクセス・捕食者相互干渉・全餌共通摂食/代謝予算・腐肉/落葉区分の最小実験。機構別の同初期対照から理想25混在/独立転置へ進む。係数の直移植・生存強制は禁止。固定全球24/holdout6・実D/V/H・457節目統合は維持、未再実行。今回文書のみ、実行コードに新規変更なし。


### 2026-12-25 ECO-002/003 再利用第一段階
- ec06bd9, c11436a: 旧捕食応答の相互干渉を現行炭素密度へ移植（分母 b+K+I*a、I=1は暫定無次元係数、旧30の直移植ではない）。陸上採食の低密度アクセスを追加の stock/(stock+K) で制限。既存W3 energyDemographyと摂食上限を維持。既定値は旧挙動。
- [4de3567](https://github.com/gohamanojapan-afk/civitas-world/commit/4de3567beac4f8fe8654894ef8d7375f35d07a07): 混在・独立転置それぞれ10年、同初期総CNPのcontrol/access/interference/combined/fine（96×4、細384×2）を追加。保存検証は既存run、年次履歴を出力。CI未確認、定量結果未取得。固定holdout未変更・未実行。
- 根/種子再生、動物備蓄（移動・捕食・死亡時の保存を含む）、全餌共通予算、腐肉分離は未実装。riparianの予算引数のみ追加し未接続。次回CI確認後にこれらを独立pulseで実装する。生存強制なし。


### ECO-002/004/005 再利用第二段階
- 2d67a34,40e3386: 旧regenerationの根・種子からの移送と新規地上部成長の25%根/5%種子配分をopt-in実装。CNP植物総量を保持、種子Cを台帳に追加。種子死亡・休眠・根維持費の独立検証は未完。
- 4def980: 既存energyDemographyを用いた独立consumerBudget、全餌比例配分上限、60日備蓄、死体CNP台帳を追加。ネットワーク未接続、移動/捕食時の備蓄移送、腐肉分解と腐肉食は次工程。酸素制限下の未使用備蓄と死亡時配分は要監査。
- d02a7c5: 根種子pulse、2餌/半期飢餓96/384/768のCNP保存pulse、10年両配置の同初期量再生on/offと細刻み比較。CI未確認、結果未取得。前回CI 51666460903は確認時実行中。holdout不変、未実行。


## 計算予算・段階検証（2026-12-25）
新機構は単一反応→1タイル→2–5タイル→25→457→全球/長期。各段階で実測時間・反応回数・メモリを評価し、詳細参照を保持したまま等価な要素集約・解析解・粗視化を比較する。保存則、過渡応答、絶滅/回復、振動、独立対照・固定holdoutを維持。主要連続量5%は暫定目安、現象別基準を事前設定。予想時間1.5倍で診断、2倍で原則停止し最後の正常状態・進捗・残差・計算回数を可能な範囲で保存、最小再現から原因を調べる。単純なtimeout延長は禁止。
CI 51666460903/51666678471は15分の実行枠付近でcancelled、ログにoperation canceled。旧条件の再実行だけで約10–11分を消費、新規再生試験に到達せず。混在10年基準/アクセス/競合/併用/細刻みの年10植生 kgC 962762/970466/944387/955068/894116、草食3669.74/3692.37/4208.80/4254.39/4171.37、肉食440.86/438.89/444.72/430.02/430.64。併用の植生粗細差6.82%（細基準）、魚は改善なし。部分ログでありCI全体成功ではない。
10fc7e3,fac3ecb: 局所pulseを先頭に移しpush時は30秒の予算、旧全条件は--longと手動workflow_dispatchで保持。長期枠30分は暫定、次回は個別条件分割・進捗/チェックポイント・プロファイルを追加し、長期実験を再実行する前に局所CIを確認。モデル係数・holdout変更なし。今回CI構成のみ、公開ゲーム変更なし。


### 1タイル局所食物網・縮約試験
- e1e3793: dawn-lab-local-food.mjs に既存regeneratePlant/protectGrowth/consumerBudgetを再利用。植生、草食、肉食（生体・備蓄を比例捕食、腐肉との共通予算）、腐肉食、腐肉と落葉の別在庫、腐肉の微生物無機化との有限競合。CNP閉鎖、kg/m²、湿潤度外部指定、酸素無制限、微生物生体・水・全エネルギー台帳なし。詳細は同率落葉2区分、縮約は1区分。異なる分解率への一般化不可。
- 69579ca,2a73cb4: 通常/半年干ばつ、2年、96/384/768刻み、同初期量の再生・備蓄off対照、四半期履歴、CNP絶対誤差1e-12、非負、縮約誤差1e-9を検査。予測1秒、1.5秒警告、2秒停止時状態/残差/進捗/メモリをログ、外部5秒上限。予測は暫定で実測による更新が必要。CI [51669828078](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51669828078) 確認時queued。大規模・holdout未実行、公開ゲーム未接続。次は結果確認、独立機構off対照と停止経路の強制試験、異率落葉縮約・酸素/水/微生物統合を局所で検討。


### 局所縮約結果と収束診断
CI 51669828078 success、全試験130.896ms、最大CNP絶対誤差6.67e-16 kg/m²、同率落葉縮約最大相対差3.16e-15、落葉評価1536→768。通常詳細/縮約17.62/15.54ms、干ばつ20.36/5.51ms（単回・JIT順序交絡、速度確定不可）。384/768最大点別相対差通常100.07%、干ばつ16.89%、微量腐肉が支配。草食年2通常0.000967085、干ばつ0.0000416367 kgC/m²、回復未達。d4daf01で変数別履歴最大量を分母とする収束指標（5%ゲート）を追加、旧点別指標も保持、再生off/備蓄off独立対照、仮想時計による停止経路試験、予測250ms/停止500ms。新CI未確認。微量資源の枯渇時刻・累積フラックス検証は残る。異率落葉縮約・水酸素・微生物生体・地域移動未実装。大規模/holdout未実行、公開ゲーム変更なし。


### 局所干ばつ原因・異率落葉縮約
CI 51669998097 success、203.77ms/予測250ms、停止経路合格、384/768履歴最大量基準最大差通常0.3093%/干ばつ0.3394%。干ばつ年2草食 kgC/m² 基準4.16367e-5、再生off同値、備蓄off3.06252e-5。01126aa/d408868: 捕食off、採食能力半分/倍、基準の独立対照と摂食・生体純増・捕食フラックス診断。異率落葉0.2/0.6年^-1と単一0.4の比較、通常/干ばつ、384/768、履歴最大量基準5%採用判定、CNP保存。予測500ms/停止1000ms（条件追加の暫定予算）、実測未取得。大規模/holdout未実行、公開ゲーム未変更。縮約採用は結果確認後。
CI 51670140676 success: 187.17ms/500ms、CNP最大4.996e-16。干ばつ年2草食基準41.64、捕食off674.09 mgC/m²（16.19倍）、干ばつ終了時451.93→674.09 off、基準273.49→41.64。採食能力半/倍は完全同値（共通上限が拘束）。基準累積捕食645.72 mgC/m²（備蓄含む）、草食内部純増減-326.53 mgC/m²（全2年）。異率縮約最大履歴差通常3.234%/干ばつ2.685%、詳細粗細差0.310%/0.341%、単回詳細/縮約5.665/5.430ms、3.534/3.162ms。局所2年のみ条件付き合格、長期・累積フラックス・反復速度未検証。次は捕食低密度避難/餌切替の独立対照、干ばつ後のみ捕食off、異率縮約長期単一資源pulse。

### 干ばつ後の捕食対照・長期縮約
907a793/3bd7446: 1年まで同一履歴をassert、以後のみ捕食off、密度逃避scale .0003 kgC/m²、隠れ場所50%、腐肉への餌切替scale2を独立比較。384/768刻み、CNP・非負・履歴収束5%ゲート。異率落葉0.2/0.6、初期比60/40、単率0.4、閉鎖pulseと一定投入0.1/年の解析解を300年まで評価。8回交互順序の速度測定、予測750ms/停止1500ms。係数は探索用、実測校正なし。CI未確認、大規模/holdout/公開ゲーム変更なし。長期単率縮約は短期合格を根拠に採用しない。

CI 51670354940 success: matched history through drought end 273.494 mgC/m² grazer; year2 baseline41.637/off407.941/escape178.679/refuge115.227/switch198.994. Switch peaks302.125 at1.5y then falls, predator438.794 at2y; carrion depleted, scavenger163.768 vs baseline222.485. All new arms convergence <=0.339%, CNP <=3.34e-16. Analytic pulse max initial-normalized error10.561%, residual at100y 1.23669e-9 vs4.24835e-18, at300y 5.25391e-27 vs7.66765e-53. Constant input equilibrium .366667 vs .25 (-31.818%), max initial-normalized error15.007%. Reject single .4 rate for general long-term use; retain two pools. Alternating 8 repeats median detail2.483597ms/reduced2.203542ms (-11.28%), total335.367ms/750ms. Analytic ledger explicit detailed CNP check, reduced release nonnegative; reduced explicit CNP assertion and cumulative flux comparison to strengthen later. No large runs. Next: persistent mechanisms across drought, combined factorial, alternative food tradeoff, exact two-pool update and multi-rate aggregation by timescale. [CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51670354940)


### 恒常的逃避・腐肉対照と厳密高速化
0740f23/86f5f13: 干ばつ前から逃避・隠れ場所・餌切替を個別/併用、基準と併用の捕食者腐肉off対照、捕食者腐肉摂取量を記録。異率2区分を保持し固定dt・湿潤度0/1の指数分解率を事前計算、CNP直接移送。384/768収束5%ゲート、8回交互速度比較、等価性1e-10、予測750ms/停止1500ms維持。キャッシュは固定刻み・離散湿潤度専用、一般環境未対応。CI結果未確認、大規模/holdout/公開ゲーム未変更。

CI 51670601361 success: year2 grazer/predator/scavenger mgC/m² base 41.637/359.444/222.485, escape188.991/310.680/222.485, refuge123.073/342.854/222.485, switch307.154/444.969/172.448, combined448.593/408.866/148.825, combinedNoCarrion592.279/14.658/222.485, baseNoCarrion39.324/127.679/222.485. Combined predator carrion940.894 mgC/m² cumulative, predation241.961; noCarrion predation122.542. Caveat switch preference still responds to inaccessible carrion in combinedNoCarrion; next isolate availability-aware preference, sequential priority vs simultaneous bids. Combined drought end410.198→448.593. Max convergence .342%, CNP3.61e-16. Cached two-pool exactMax0 sampled history, median4.01093→3.57174ms (-10.95%), noisy timings, total517.220ms/750ms. Cache restricted fixed dt wet0/1, validate key and fallback before general use. No large runs. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51670601361


### 腐肉同時配分
1c4fd80/11caf21: 草食反応後の腐肉スナップショットを捕食者・腐肉食・微生物で比例配分、捕食者共通摂食上限を事前適用、新規死亡は次の競合まで保留。未利用配分の再配分なし。利用不能餌を選好から除外。キャッシュdt・湿潤度・分解率・区分数照合、不一致は直接計算。順序反転・枯渇・余剰・餌off・フォールバック試験、従来7対照再実行、750ms予測/1500ms停止。CI未確認。大規模・holdout未実行。

CI 51670861662 success (historical skipped): allocation permutation/cache fallback/unavailable food pass. Year2 grazer/predator/scavenger mgC/m² base 41.64/359.44/222.48, escape188.99/310.68/222.48, refuge123.07/342.85/222.48, switch310.88/424.79/182.16, combined486.05/386.66/165.35, combinedNoCarrion313.75/72.53/222.48, baseNoCarrion39.32/127.68/222.48. Combined carrion flux predator947.05/scavenger552.98/microbe665.38 mgC/m². Max CNP 4.72e-16 across seven arms, convergence .342%. Cache sampled history exact, median direct5.335/cache5.455ms (+2.25%, no speed gain demonstrated); total643.876ms/750ms. Next validate full-state consumer execution permutation, scarcity stress, optimize cache validation outside hot loop, long local stability. Combined changes include preference correction so effects not isolated. No large runs. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51670861662


### 局所順序・長期ゲート
7f28715/d9ff259: 捕食者/腐肉食反応順序反転、腐肉初期0/1e-12/1e-7/.001の全状態比較、CNP、優先配分×旧選好×腐肉可否の8対照（優先配分は同一スナップショット内の優先で旧逐次モデル完全再現ではない）。固定dt/ratesを準備時に確定、湿潤度/区分数は毎回確認。8回交互速度測定。10年→30年、384/768、2年pilotから予測、残予算と5%収束ゲート、全体予測1100ms/停止2000ms（追加試験分の暫定増額）。CI未確認。草食→捕食の段階順序は固定、全反応の任意順序独立性は未検証。大規模・holdout未実行。

CI 51671153349 local success, historical skipped. Reversed predator/scavenger full-state one-step scarcity tests pass. Factorial corrected preference with carrion on: simultaneous vs priority grazer486.05/484.73, predator386.66/422.20, scavenger165.35/137.30 mgC/m²; carrion off old vs corrected grazer592.29/313.75. Prepared median4.893→4.690ms (-4.14%, noisy). 10y forecast159.88ms actual85.45; 30y forecast479.63 actual206.37; total1370.71ms vs1100 prediction/2000 stop. 384/768 max history normalized convergence .339%, CNP1.943e-15. Combined 10/20/30y grazer427.08/412.98/412.80 predator160.41/162.01/162.16 scavenger16.44/14.71/14.59 mgC/m². Apparent steady state under prescribed wet after initial drought, not proof of global stability; carcass stock roughly halves at finer dt, needs flux/stock-specific convergence (history normalization masks tiny stock). Next recurrent drought, initial-state perturbations, carcass residence-time diagnostic, finite oxygen/water coupling. No large runs. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671153349


### 腐肉滞留・長期耐性
8bceff0/3e35996: 単一反応の定量供給・線形除去解析解とステップ末供給/定量除去比較。局所モデルは腐肉遭遇半飽和0.0001 kgC/m²を探索用に追加（既定0維持）、生成・消費・在庫積分の台帳、384/768/1536比較。30年の単発干ばつ/5年ごと半年干ばつ/初期動物量0.25倍・4倍を独立比較、初期CNPは鉱物プールから移送。予測1800ms/停止3000ms、残予算で段階実行。解析解は単一反応参照であり非線形食物網への直接適用ではない。CI未確認。大規模・holdout未実行。

CI 51671462563 local success, historical skipped. Single reaction exact stock50 mgC/m², flux3950 mgC/m², residence .05y independent n96–1536; legacy stock proportional dt. Integrated 2y old stock .565854/.283291/.141723 mgC/m² at384/768/1536, new54.9831/55.2657/55.4071; new cumulative consumption2087.255/2087.015/2086.895 mgC/m², residence .536153/.536741/.537035y. 30y modified/recurrent/low/high grazer682.622/551.123/689.313/682.164, predator257.732/76.581/278.251/258.399 mgC/m²; scavenger effectively collapses all arms (3.795e-20/2.520e-17/1.250e-17/1.529e-19 kgC/m²). Not full coexistence; investigate scavenger encounter/maintenance and competition with predator/microbe via independent controls, invasion at fixed resource equilibrium, no forced survival. Recurrent periodic not stationary; compare phase-matched cycles. Max history convergence .3424%, endpoint carrion .4234%, cumulative flux .05831%, CNP2.942e-15. Forecast290.37ms each actual207.33/204.85/186.44/181.93; total1995.60ms vs1800/3000. Residence is stock integral/throughput, not cohort lifetime. No large runs. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671462563


### 腐肉食侵入・独立対照
cd2f322/c71b002/bfe0aee: 既定値を維持し、腐肉食の半飽和密度0.00001、維持割合0.3、捕食者腐肉off、微生物腐肉分解off、発見+維持複合を独立比較。30年384/768、摂食/維持充足/出生死亡率。腐肉食ゼロの30年住民状態から1e-8 kgC/m²を鉱物より移送し1年侵入（同一住民状態で機構変更、各機構固有平衡ではない）。反復干ばつ5年周期の同位相年末比較。予測3500ms/停止7000ms、追加試験分暫定増額。CI未確認。大規模・holdoutなし。

CI 51671733844 success, historical skipped. 30y scavenger mgC/m² base3.795e-14, encounter32.787, maintenance1.996, predatorCarrionOff .019394, microbeOff3.509e-12, combined275.223; combined grazer735.654 predator190.435 carcass6.292. Rare invasion annual log growth -1.26833/.05748/-.14782/-.78859/-1.13509/.85652, fine signs identical. Base invasion maintenance coverage46.58%, encounter/maintenance/combined100%; maintenance alone still negative growth. Integrated base coverage83.31%, birth/death .194/.533 per body-year; combined99.72%, .225/.205. Phase matched recurrent baseline cycles years21–25 vs26–30: grazer max relative change ~2.41%, predator ~4.50%, scavenger continues collapse. Phase output keys year20/25/30 are cycle-end labels, not individual years. Max control history convergence .3403%, CNP2.97e-15; combined final carcass relative difference ~2.95%, requires individual convergence. Forecast403.95ms/arm actual226–246ms, total4640.86ms vs3500/7000. Invasion/phase loops only global guard, no separate forecast; next split fast regression and local extended diagnostics, per-stage budget. Combined provisional, not calibrated or equilibrium proven; test each resident equilibrium, reciprocal invasion, parameter range and recurrent combined. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671733844


### 共存領域探索
75b7620/94f58bf: 1タイル、半飽和密度1e-5/3e-5/1e-4 kgC/m² × 維持割合.3/.5/.7、侵入指数符号変化区間の中点追加。各条件30年住民（対象群ゼロ）から1年微量侵入、全群30年の末期5年変化を別評価。複合条件で草食・捕食・腐肉食の個別欠落住民と反復干ばつ、384/768比較。30年は準平衡候補であり厳密平衡ではない。独立workflow、全体12秒上限、pilot由来個別予測、1.5倍警告/2倍停止、CNP/非負性。既存回帰試験は変更なし。CI未確認、大規模なし。

CI 51672094006 success: grid lambda rows h10/30/100 mgC/m², m.3/.5/.7: [.856049,.456736,.057007],[.433549,.033796,-.437497],[-.148557,-.897140,-1.269380]. h30 m.6=-.166237. Reciprocal representative grazer/predator/scavenger .399844/.399844/.856049, fine signs agree; missing-grazer resident also loses other animals, so not proof of mutual invasibility of all boundary attractors. Representative final relative convergence grazer .0866%, predator .0769%, scavenger .0970%, carcass 2.9766%; max CNP3.331e-15. Recurrent 30y all survive but predator phase drift up to ~52%, not periodic equilibrium. Total2028.52ms/12000. 7b829d1 adds h30 m.525/.55/.575 at384/768 and 100y recurrent same-phase comparison at30/50/75/100y; CI pending. No multi-tile or holdout. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672094006

CI 51672274929 success: h30 mgC/m² m.525/.55/.575 lambda384=-.016203/-.066208/-.116219, 768=-.016107/-.066109/-.116115. Boundary bracket .50–.525, linear interpolation ~.5169 (not verified root). 100y recurrent representative h10 m.3 all guilds survive; final384 grazer796.136 predator60.713 scavenger249.146 carcass6.732 mgC/m²; fine796.543/60.752/249.318/6.937. Max same-phase relative change (denominator latest, annual samples) at100y .2653/.6591/.2194/.3380%, fine similar. At30y predator 107.06% using latest denominator (52% using previous denominator). 100y forecast1136.74/2273.48ms actual161.20/305.60ms; total3277.97/12000ms. CNP max extended2.415e-15. Next check all stocks and within-year phases, perturbations and 5-year drought, finite water/O2 coupling; no claim global stability. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672274929

### 外乱耐性・連成最小反応
2e6ffbf/43347a4/42b05f8: 100年周期住民から50年対照、5年連続乾燥、全動物0.1倍/2倍、落葉半量鉱物化を独立比較。CNP閉鎖、月次全状態、5年同位相最大相対差、以後5%以内の回復判定（周期開始年表示）、384/768末端比較。12秒全体予算、個別予測1.5倍警告/2倍停止。CH2O+O2→CO2+H2Oの有限酸素・水依存反応を別試験、固定触媒で微生物増殖なし、C/H/O原子保存。既存生態系には未連成。CI未確認。大規模なし。

CI 51672491874 failed at high perturbation nonnegative assertion: mineral donor insufficient, not runtime. Partial384 resident monthly all-stock drift .7409%, 50y dry grazer6.478 mgC/m² predator/scavenger effectively zero; low mineral transfer grazer16.302 predator.2036 scavenger11470.689 mgC/m²; neither recovered. 592ab60 caps requested doubling by available CNP, reports realized factor; adds independent 90% mortality transfer to carcass vs mineral transfer. Same budget, no forced survival. Rerun pending; partial results not full verification. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672491874

CI 51672679183 success (execution, not convergence gate). Monthly all-stock cycle drift .7409/.7038% at384/768. 50y dry and both 90% loss arms fail recovery; dry predator/scavenger effectively extinct, low/mortality scavenger ~11.3–11.5 gC/m². Resource transfer recovery cycle starts year10 both. High realized factors1.045192/1.022585, recovery35/30, not matched perturbation; mineral availability strongly dt-dependent. All-stock endpoint relative errors ~100–103%; low/mortality predator endpoint differs ~2x. Next diagnose mineral step-order and near-zero stocks with named per-stock flux/absolute errors, matched high perturbation, 1536 refinement, drought duration threshold; do not expand tiles. CH2O reaction oxygen exhausted .4 mol, organic .6, CO2 .4, water .6, CHO residual ~1e-15; no microbial biomass yet. Total3218.97ms/12000, max CNP2.47e-15. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672679183

### 鉱物資源収束・干ばつ境界
 ee028cf/f50cfe0/aba87d6: 植物吸収に任意の半飽和密度（C換算制限元素、暫定.0001 kgC/m²）を追加、既定0維持。単一供給吸収の従来/線形解析解/飽和比較、384/768/1536、在庫・累積供給吸収・滞留指標。100年住民の旧新比較、共通実現可能増加率（最大2%）、半年/1/2/3/5年乾燥後50年末端比較。CNP・炭素鉱物フラックス保存、個別予測1.5倍警告/2倍停止、全体12秒。末端比較は持続回復の証明ではない。CI未確認、大規模なし。

CI 51672946642 success execution, not convergence: single legacy stock2.604/1.302/.651 mgC/m²; exact50, saturation55.556 all resolutions. Integrated h=.0001 mineral N4.998/2.499/1.412 mgN/m² vs legacy4.998/2.499/1.250; unresolved stiffness. C cumulative uptake2.087509/2.087744/2.087800 kg/m², max CNP4.19e-15. Matched increase1.262655%, endpoint animal deviations <=.163%. Dry .5 and1 schedules accidentally identical (union with baseline second-half drought); cannot infer half-year boundary. 2/3y predator effectively extinct, 5y predator/scavenger extinct, provisional. Total7084.46ms/12000. d50a68b corrects first-year schedule and tests h=.001 (provisional sensitivity, not calibration), CI pending. Need named stock/flux convergence and monthly recovery before expansion. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672946642

CI 51673030630 stopped by forecast admission guard before final three 1536 drought arms; h=.001 resident N14.118116/14.118056/14.118025 mg/m² (relative .000644%), cumulative C uptake2.085370/2.085221/2.085147 kg/m², max CNP5.50e-15. Matched +2% endpoint animal deviation <=.255%; corrected half-year endpoint deviation <=.923%, 1y ~59%, 2/3y predator effectively extinct at384/768, 5y predator/scavenger effectively extinct. f235336 reforecasts stress stages from measured warmed 100y runs with 20% margin plus existing 1.5 multiplier; unchanged 12s budget, adds monthly sustained recovery for animal bodies and mineral CNP (not all stocks). CI pending. h=.001 provisional biological sensitivity, not calibration. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51673030630

CI 51673243560 success all arms, total9502.504/12000ms, stress forecasts246/492/984ms vs actual ~123–479ms. All resolutions matched +2% sustained monthly six-stock tolerance from cycle0; all drought arms recovery=null through50y, including half-year despite endpoint <1% (phase displacement or slow convergence, not diagnosed). 1536 final 2y grazer15989.479 predator5.289e-11 scavenger3848.969 mgC/m²; 3y1188.600/~0/269.898; 5y6.504/~0/~0. Max CNP stress5.496e-15. Next separate phase-shift vs amplitude, full-stock monthly diagnostics, matched drought onset at normal dry season vs extra dry, refine 1–2y predator survival and 3–5y scavenger boundary. Compare conservative stiff uptake at fixed h=.0001 to h=.001 without tuning. No multi-tile. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51673243560

### 生息圏接続・メタ群集（優先順位変更）
局所絶滅を許容し、広域の避難・再定着・供給元衰退を評価。単一タイル鉱物数値解法は並行継続。efd1a57: 同一半飽和密度の後退Euler吸収、既定旧解法維持。供給と吸収の分割誤差は残る。1e11539/3590a4b: 等面積タイルのスナップショット移動、生体と備蓄移送、移動費用を出発地備蓄から鉱物Cへ、供給元制約、隣接のみ、強制補充なし。0c85d6d: 2タイル保存ゲート後、3タイル30年、5年干ばつ、移動なし/接続/分断/高移動率/全域干ばつ、384/768、年次生体量・方向別累積移動・費用・CNP・予算12秒。適性は水分×食料/競争の暫定指標、移動率と費用未校正、高移動率は供給元衰退の感度条件であって衰退を保証しない。微量残存からの回復と真のゼロからの再定着は別途識別。CI未確認。25/457/holdout/公開ゲーム変更なし。

CI 51674115445 success execution: implicit isolated stock11.111111 mgC/m² all384/768/1536, uptake1988.888889 mgC/m²; integrated mineral N explicit4.993/2.497/1.410 vs implicit6.402/3.906/2.658 mgN/m², unresolved split/stiffness. Two-tile positive grazer/predator transfer, CNP5.55e-17, scavenger zero reserve no transfer. Three-tile all connected arms zero actual flux/cost, identical to isolated when weather matched; reserve-only funding blocks migration. Do not claim recolonization. 768 isolated A year30 grazer .395518 mgC/m² predator/scavenger effectively zero; C797.104/60.993/249.588. Max CNP8.327e-15, total4981.276/12000ms. Next allocate migration budget from current food energy before reproduction, distinguish local energy expenditure and transfer, assert positive flux in appropriate synthetic controls, compare zero-cost diagnostic only, true-zero colonization and unequal area later. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51674115445

Food-funded migration: 40e99fa/37fb304/1ff05b1/d25f705 implement optional earmarking of current food surplus after maintenance before births, fraction 0.5 times positive neighboring suitability difference, held in reserve then charged by conservative migration. Unused earmark remains reserve until next reaction; provisional, no forced movement. Synthetic reproduction tradeoff and positive two-tile transfer gates; 3-tile matched arms plus initially zero A animal stock (CNP transferred to mineral). CI pending; no claim of recolonization. Mineral split error remains open, prior implicit comparison retained. No large-scale or game changes.

CI 51674469964 failed connected 384 step550 tile2 scavenger reserve=-Number.MIN_VALUE; isolated passed. 657027d bounds per-edge debit by remaining donor body/reserve, rejects unrepresentable positive cost, clamps only negative subnormal up to 4 MIN_VALUE (explicit numerical tolerance); 7950dbd adds subnormal regression. CI pending. Mineral split improvement remains outstanding; no recolonization claim yet. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51674469964

CI 51674668049 success, all 12 arms, 8012.52/12000ms, max CNP8.327e-15. 768 A year30 mgC/m² isolated .3955/~0/~0, connected761.964/2.697/177.356, blocked28.205/~0/.07494, high rate774.886/80.165/275.991, zero742.671/2.465/172.730. Zero A exactly zero at year5, recovery B→A cumulative66.686/3.065/135.992 mgC/m², no artificial seeding. Connected C endpoint766.007/46.332/232.738 vs isolated797.104/60.993/249.588; high rate C733.758/54.284/239.254, no donor collapse. AllDry symmetric no flux and near extinction. Connected A endpoint resolution differences .243/1.317/.252%; blocked scavenger ~16% difference (tiny stock). Need distinguish blocked climate vs edge effects, zero isolated matched control, longer phase convergence, moving drought, reserve-only escape when no food, unequal areas. Mineral split error still open. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51674668049

e7bca87: next matched factorial climateOnly/edgeOnly/blocked/connected and zero/zeroIsolated, 384/768, same 12s budget, prior sink/allDry evidence retained in CI51674668049. Explicit zero-stock assertions. CI pending; no claim of factorial effects until measured.

Emergency evacuation prototype c26c7d7 / 1ccefc5 / fa146e1: compare constant hazards over common horizon; positive survival advantage drives fractional departure, reserve then bounded body catabolism, CNP debit/credit, finite transit duration, exponential mortality to origin carcass (provisional edge location), unknown destination prior. Equal-area 2/3 tile isolated transport tests 384/768/1536, 12s global budget, 500ms per arm provisional forecast. No local food reaction coupling yet; food-funded reserve interface relies on existing consumerBudget; travel energy prepaid, no water or explicit edge geography, no learning yet. CI pending. Next integrate endogenous hazard estimates and food-funded allocation, test matched resident mortality and unknown information update, transit cost and spatial carcass allocation, convergence. Existing metacommunity and mineral work retained.

CI 51675343400 success all15 isolated transport arms, 57.770ms/12000ms, max CNP2.776e-16. Escape 1536 departed741.858, arrived519.174, dead118.165, catabolism74.186, transit30.334 mgC/m²; unknown departed479.136 arrived327.291; stay/danger zero. Escape arrival difference 384/1536 .037%; no actual resident mortality or destination demography in this test. Hazard estimates external, food earmarking not coupled, unknown prior fixed, prepaid cost not included in survival score, origin carcass approximation. Next integrate these explicitly with local food and matched controls; validate reserve-funded and mixed funding, edge location and decision horizon sensitivity. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51675343400

Coupled emergency prototype 151310c/70474e8/f1f1441: prospective guild food and reserve deficit hazard, unknown prior updated on successful arrival, surplus earmark before births, finite transit with ongoing reserve/body metabolism and deficit mortality, first/second half edge deposits to origin/destination. Matched 2/3 tile 15y drought controls 384/768 after 100y warmup, CNP includes transit, 12s budget. Limitations: prospective intake approximate, no independent physiological condition variable, fixed prior/no forgetting, travel decision does not fully price ongoing metabolism, midpoint geography approximate, no water, no game changes. CI pending.

CI 51675625688 success all12 coupled arms, 3158.021ms/12000ms, max CNP2.293e-14. 768 A year15 grazer mgC/m² isolated .048485, legacy69.491/64.153 (2/3 tiles), emergency119.026/383.121; emergency A predator effectively zero, scavenger8.003/76.106. 3 tile emergency all-direction/all-guild departure954.950, dry468.998, arrival589.305, transit death280.952, transit metabolism36.945 mgC/m²; no remaining transit. 384/768 A grazer endpoint difference .829% (3 tiles), scavenger .984%, 2 tile grazer1.086%; not universal convergence. Knowledge updated on arrival but stale values persist; 1→2 grazer estimate2.2 while later climate changes. Need per-edge/guild flux and births/deaths, exact food maintenance diagnostics, risk score consistent with actual transit deficit/catabolism, information aging, independent spatial carcass and funding tests, longer recovery. No claim of improved total survival or predator recovery. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51675625688

Adaptive evacuation bc2c9f1/97fa37a/3179902/fa6192d: timestamped observations relax toward prior with decay, small uncertainty-driven exploration, shared transit metabolism for prospective surviving body and actual cohort, directional body/reserve costs, deaths, arrival and carcass ledgers, guild demographic/energy diagnostics. Matched 15y 2/3 tile fixed/aged/oracle/cheap comparisons at 384/768; oracle is diagnostic only, cheap removes departure cost only, not ongoing metabolism. Aged combines decay and exploration, not separate effects yet. Resident hazard remains approximate; pre-reaction prediction may differ from post-reaction funding; aggregate demographic diagnostics not per tile; no independent prey manipulation yet. 12s budget, CI pending. No forced survival or game changes.


## 必要十分な複雑さ / Minimum Sufficient Complexity (2026-12-25)
User-approved development rule: For every substantive detailed mechanism, define the simplest plausible reference model (null/baseline, aggregate law, analytical solution or coarse-grained approximation) before selecting complexity. If a meaningful simple control cannot be constructed, document why. Develop in both directions: simple → detailed to explain missing phenomena, and detailed → simple to test whether aggregate behavior can be retained with fewer variables, parameters and operations. Preserve detailed references, frozen controls and holdouts; do not simplify existing models wholesale. Select the least complex model that meets predeclared, phenomenon-specific acceptance criteria, not the one with the most mechanisms or merely the fastest runtime. Compare matched initial conditions, forcing, boundaries, units, time horizons and parameter budgets; separate structural differences from numerical error. Evaluate transient and long-term behavior, spatial distributions, extreme events, extinction/recovery, conservation and nonnegativity, time/space convergence, runtime, memory and operation counts. Conservation applies to all modeled quantities including transit and external flux ledgers; explicitly disclose unmodeled quantities. Compare against observations independently where available; agreement with a detailed model alone is not validation. Report tradeoffs, failed simplifications and uncertainty; if evidence is inconclusive retain alternatives and do not declare equivalence. Retain existing staged verification and 1.5x warning/2x stop rules. No forced survival, equilibrium or movement.
First application: animal dispersal. Repair failed adaptive CI 51676348509 before interpreting its results. Compare M0 no movement, M1 density-gradient diffusion, M2 resource-dependent, M3 survival-risk, M4 expected net growth/fitness, M5 diffusion + fitness. Match travel duration, cost, metabolism, mortality and movement capacity when comparing decision rules; also run a separate cost-free conservative diffusion mathematical control. Distinguish gross bidirectional random movement from net diffusion when travel costs apply. Test equal habitat/unequal density, equal density/unequal habitat, 3-tile five-year drought and buffer crowding, recovery, then long-term and larger scales only after local gates. Record directional/guild flux, local births/deaths, transit losses, CNP, convergence and compute. Check whether B→C flow actually occurs rather than inferring it from stocks. Do not select a winner in advance; no fixed population cap. This entry authorizes comparison policy, not wholesale replacement or a claim of implementation/CI success.

CI 51676348509 failed forecast budget after 768 arm 3411.798ms vs1800 forecast, CNP3.719e-15; no conservation failure in completed arm. 72aed5e bounds prospective transit integration to four steps (actual remains fine; approximation error not yet measured); 475217a/37178fb split resolution jobs, retain 12s per job. 65ca036/8884985/a61b937 add exact cost-free pair diffusion and M0–M5 shared-transit 3-tile 15y comparison. M1 net gradient best-neighbor approximation, not full simultaneous Fick flux; M4/M5 use provisional food-growth proxy and perfect current habitat knowledge, M3 uses aged observations, so information assumptions confound comparisons. Separate equal-density/resource and unequal-density controls, matched knowledge, gross diffusion, forecast accuracy, local demographic ledgers and long-term tests remain. CI pending; no winner selected or game changes.

CI 51677412243 success adaptive split 3337.878/9736.409ms at384/768, max CNP3.286e-14; aged 3-tile A predator 9.619e-9/2.276e-9 kgC/m², oracle ~4.1e-23, cheap 1.565e-8/2.399e-9. CI 51677450281 success all12 dispersal arms, 3605.666/7304.719ms, max CNP6.445e-14. 768 M0–M5 A year15 grazer mgC/m² .048485/445.982/60.739/79.805/.0000163/802.111; B→C dry grazer departures 0/0/1114.346/6.211/0/0, C→B 0/431.126/306.145/190.170/314.292/408.166. M1/M5 predator near extinction all tiles, M2 strongest B→C. M3 A grazer 384 417.483 vs768 79.805, large nonconvergence despite conservation; do not select model. Next exact simultaneous edge diffusion with gross random-walk control and matched movement intensity, equal habitat/density tests, isolate food proxy vs actual intake, information assumptions, per-tile birth/death and migration energy allocation, coarse forecast error and M3 resolution sensitivity. No forced recovery or game change. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51677412243 https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51677450281

3ad7a9d/ca94ce4/dadccd9/10a8b32: simultaneous multi-edge departures with snapshot proportional donor debit and bounded total hazard, net/gross/resource edge controls, cost-free snapshot Euler control, D=.05/.2/1, gross departure-cost zero diagnostic, two-tile density/resource decision assertions, 3-tile 15y at384/768, per-tile demographic diagnostics, coarse/fine prediction error grid and M3 repeat. Same nominal edge coefficient is not matched realized flow; resource normalization provisional. Pair tests are decision-level, not full ecological trajectories. Predator starvation decomposition and causal cost/metabolism factorial remain; M3 convergence not assumed. 12s per group, CI pending. No game change.

CI 51678293270 success all20 arms, max CNP3.742e-14, max group9667.008ms/12000; prediction absolute error .000174932/.000184911 at384/768 (18 cases each). 768 net D .05/.2/1 predator sum mgC/m² 57.505/39.493/.0360; gross 41.906/2.995/~1.026e-9. Net dry B→C grazer departures117.004/148.332/95.330, gross254.707/619.263/1078.822; resource .2/1 262.132/810.902. Gross .2 departure cost zero raises predator sum2.995→10.397, transit death67.925→57.420, births316.382→378.068, local deaths410.530→485.710 mgC/m². M3 A grazer remains 417.483 vs79.805 mgC/m², nonconvergent despite small isolated prediction error. a6c4981/c1d06e7 add gross .2 normal/noAllocation/noAllocation+zero departure cost/instantaneous cost-free control at both resolutions; instantaneous also removes transit delay and hazard, not independent mortality control. CI pending; realized flow matching and starvation-specific decomposition remain. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51678293270


### ECO-MOVE-02 — simultaneous flux and controlled diagnostics (2026-12-25)
CI [51678293270](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51678293270) succeeded all four grid jobs (384/768 × net/gross group). At 768, D=.05/.2/1 yr^-1, year15 summed resident predator structural density (mgC/m², sum over three equal-area tile densities, not a geographic mass) net 57.505/39.493/.0360, gross 41.906/2.995/1.026e-9; resource D=.2/1 72.101/78.577. Gross D=.2 zero departure cost 10.397 versus 2.995. Grazer B→C cumulative dry departures net 117.004/148.332/95.330, gross 254.707/619.263/1078.822, resource 262.132/810.902. Max CNP residual 3.742e-14 kg/m², max job 9667ms within 12s. These are simulated, not observed. Same nominal D is not equal actual departure; no model selected.
Additional diagnostic controls: exact analytic 3-node equal-area diffusion at D=.05/.2/1, edge-order and Euler refinement; independently redistribute density or plant stocks between two tiles and run M0/net/gross/resource one year; 3-tile five-year drought and 10-year recovery. Matched gross/resource pair uses post-reaction planning with no anticipatory reserve earmarking, and matches total structural carbon departure per guild, not per-capita rate. Resource preserves directional weights and cap D=1; report unattainable target, then throttle both to common feasible departure (no invented direction). This is an experimental global normalization, not a proposed natural rule. Mineral CNP, reserve/transit/body ledgers, per-tile demographic balances, competing-hazard mortality splits, prey intake and reserve/maintenance allocation, departure cost/transit metabolism/risk removal controls, and no-movement arms. M3 coarse/fine forecast and synchronous arrival observation alternatives, live-snapshot error sampling and 384/768/1536 coarse reference; 5% provisional convergence gate for meaningful nonzero stocks, absolute errors near zero. Preserve 12s per job and separate cost groups; local n1536 first attempt stopped on budget before year15, mutable conservation accumulator avoids per-cohort allocation with same summation order, retry locally succeeded. Check peak sampled heap, cohort updates and reaction counts; thresholds are diagnostics, not forced coexistence. All parameter values provisional; no physical water/oxygen/heat closure (prescribed moisture; carbon-equivalent energy only), no geography/holdout or public game behavior changed. CI results for added diagnostics pending.


ECO-MOVE-02 verified in [CI 51679129815](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129815), commit f798f06: success 19 jobs, 43 ecological arms plus analytic cases, max CNP 3.203e-14 kg/m², max structural/transit ledger residual 1.819e-16 kgC/m², peak sampled heap 42.124 MB, peak 1386 cohorts, maximum job 6280.165ms / 12000; 1536 M3 31,827,411 cohort updates. At D=1, cost-free 3-node Euler center error at 64 substeps .004648 (relative .268% of analytic 1.733049); all D=.05/.2/1 and reverse edge order tests success. Pair, 768 1y, density contrast total grazer departures M0/net/gross/resource 0/158.437/346.911/3.233 mgC/m²; resource contrast 0/0/340.756/4.678. Max pair endpoint 384→768 relative change .196%; net correctly did not move equal-density animals in resource-only contrast. Gross migration is mean-field expected bidirectional flow, not individual stochastic trajectories.
At 768 3-tile gross vs resource, fixed gross target attainable resource fractions .65858 grazer/.52050 predator/.97301 scavenger, not equal. Common feasible match actual 15y departures grazer 2858.90081/2858.90083, predator 194.33203/194.33203 mgC/m²; B→C dry grazer 436.8445/917.0174, C→B 290.5771/187.5777; year15 resident predator 15.84482/3.62838, grazer A/B/C 350.814/442.584/581.092 vs 483.435/468.971/480.549. Resource moves disproportionately to C during drought but does not guarantee predator survival, even with matched aggregate flow; local resource proxy, finite eligible donors, spatial distribution and nutrition matter. 384→768 common relative maxima 3.72% gross/6.76% resource (low-stock predators), fixed target 5.15% resource; retain sensitivity. 
Gross D=.2 at768, year15 predator summed resident density mgC/m² normal 2.99455, cost=0 10.39686, transit metabolism=0 18.85247, other transit hazard=0 4.85626, all three off (keep .1y transit and reserve allocation) 44.77705, M0 84.39687. Normal start182.255 + births316.382 - natural207.710 - local starvation202.820 - body departure cost6.450 - body transit metabolism10.680 - travel death25.318 - transit starvation death42.607 - remaining transit = end2.995. Actual prey intake1259.347 and carrion384.596, combined1643.943, versus M0 prey4244.921 and carrion934.501 (different total population exposure; report alongside need/maintenance). Removing transit metabolism also removes deficit-induced transit starvation; other risk removal does not. All-off still below M0, implicating delay/spatial redistribution and anticipatory reserve allocation as additional mechanisms; cannot separate those here. Competing-hazard decomposition is model-defined, not empirical mortality. Predator body budgets per tile and global reserves/transit conserved; carbon-equivalent energy residual checked, no physical thermal or oxygen/water ledger in this prototype.
M3 coarse year15 A grazer 384/768/1536 417.483/79.805/83.569 mgC/m² (fine-relative last change 4.50%); A scavenger 85.797/8.958/9.644 (last 7.11%, not fully converged). Fine prediction at384/768 gives A grazer417.669/79.840; live snapshot max absolute forecast survival probability error .00016624/.00017572/.00018050, 0/1620 sampled choice switches at each resolution; synchronous arrival hazard observation gives identical endpoints at384/768. Coarse forecast unlikely dominant cause of the large 384→768 discrepancy in this experiment; unresolved threshold/timestep interaction with local ecology and warmup. Full 1536 fine-prediction trajectory not run; next independent fixed initial resident vs separately warmed states, phase/threshold diagnostics, matched actual food intake and no-allocation/instant-delay contrast, test finer only if admitted under budget. No winner; holdout and real-region/global integration unchanged.
Regression checks on f798f06: [local dispersal 51679129767](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129767), [adaptive 51679129808](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129808), [metacommunity 51679129772](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129772), [primary food 51679129857](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129857) success; [Pages 51679127696](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679127696) success. [Diffusion 51679129789](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129789) 768 stopped at 12s, earlier [51678827350](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51678827350) failed forecast admission after 3 arms. [Mineral 51679129812](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129812) forecast admission (pilot inflated estimate, completed resident residuals <=4.719e-15). Split diagnostic into two arms per job, mineral stress by resolution and early/late, keep same residents and matched perturbation factor (other resolutions warm h=.001; h=0 checked in their own jobs), refresh projected runtime from actual warm runs; retain 12s/1.5x/2x rules, no model parameters changed. Local mineral 1536 late first full-resolution grouping stopped on forecast; split retry 9195ms success. Repair CI pending. Preserve old runs as evidence, no claim of full regression success yet.


ECO-MOVE-02 budget repair verified (81a9950): [51679591751](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679591751) success all four diffusion jobs, eight arms, max CNP 3.109e-15 kg/m², max 7128.155ms; [51679591795](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679591795) success all six mineral jobs, all 18 stress arms, same matched perturbation .02 in each, max CNP 5.496e-15, max 7617.263ms. Both retain 12000ms budget. 768 predator resident density sum mgC/m² normal 2.99455; no anticipatory allocation 5.01062; no allocation + zero departure fee 7.01015; instant cost-free gross 71.81036 (also removes delay and transit hazard, not isolated delay). These findings strengthen the need to isolate delay vs spatial mixing and allocation; no model selection. [Integrated browser 51679129833](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129833) and [Ideal hydrology 51679129790](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129790) success. [Numerical engine 51679129879](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129879) in progress at this check; distinct from the successful local gates. [Repair revision Pages 51679590099](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679590099) completed/success; prior implementation Pages success. Next: fixed warm-state M3 resolution/threshold control, explicit actual intake vs approximate food score; matched gross/resource per-capita sensitivity, independent delay effect; only after local acceptance scale to ideal 25, then development/control real-region patches and fixed holdouts. No holdout changes, no observed values invented. 

Final follow-up: [Numerical engine tests 51679129879](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129879) completed successfully after the preceding check. All implementation-triggered checks listed above passed or have a successful split repair; implementation and repair Pages deployments succeeded. Documentation-only publication is separate.

Predator response: CI 51678827350 at384 completed all four arms; final predator sum mgC/m² 2.987/4.995/6.990/71.666 normal/noAllocation/noAllocation zero departure cost/instant. 768 first three completed, fourth not completed; no claim of full CI success. 3255cea/d46c6d6 expose opt-in predator rate, refuge, interference, intake, maintenance, birth and mass-action encounter controls, defaults retained. f037f53/8701715 add 10 arms × 2 resolutions, annual stocks and cumulative regional budgets, 12s per job. Simple control replaces encounter kernel only, retains bounded CNP feeding, carrion and demographic budget; not pure Lotka–Volterra. Intake arm holds absolute maintenance constant but changes reserve capacity; instant arm changes multiple transit mechanisms. CI pending; no model selection or game change.

Boundary movement: CI 51680014080 all20 success; 768 B predator year5/year15 mgC/m² base43.827/.573, birth identical, rate73.906/.001916, instant97.733/24.008. 3a8745e/afd62d5/dca23d0 add opt-in instantaneous boundary net diffusion, uniform conditional distance mean min(width,reach)/2, reserve-only cost, routine-distance subtraction, co-directional prey encounter proxy, prey-density following; 5 stages ×384/768, 12s budget. Provisional 69km width, 10km reach, 5km routine, D952.2 km²/y; reach fraction diagnostic only, not explicit spatial population or departure constraint. Routine equals mean so L2 cost zero at defaults; need distance-bin integration of positive excess, matched flux and actual transit cohorts before causal conclusions. Boundary hunt debits destination prey bounded by proposed flux, not tracked individual transit prey; additional feeding bypasses ordinary intake cap and reserve cap, must integrate common feeding budget before adoption. Spatial convergence plan: same 69km square, 1/4/16 equal-area cells, fixed physical D and external forcing, area-weighted CNP, uniform and smooth initial fields, compare domain mean and coarse-projected spatial moments, 4/16 gradients against finer reference; 1 cell cannot resolve internal gradient. Separate physical travel from numerical face crossings; no per-crossing artificial mortality; compare cost per physical distance and time resolution. CI pending, no game change.

CI 51680969655 all10 success, max CNP3.053e-15, max runtime779.719ms. 768 B predator year15 mgC/m² L0/L1/L2 24.00835, L3 23.87187, L4 22.72650. L1/L2 actual cost zero; reserve-only debit confounds comparison. ec964d7 integrates uniform conditional excess distance E[(X-r)+]=(max(0,s-r)^2)/(2s), s=min(width,reach), and funds shortfall from moving tissue with CNP mineral return. Default L1 mean5km, L2 excess1.25km. Tissue catabolism is provisional, not measured physiological rate. CI pending. Next common intake budget and spatial convergence, retain L0. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51680969655

CI 51681298864 all10 success; 768 L1/L2 cumulative cost 8.034/2.006 mgC/m², B predator year15 L0–L4 24.008/23.860/23.971/23.836/22.694 mgC/m². 4cb3a67/c69d022/c63519d integrate boundary encounter offer into ordinary predator prey offer and shared intake/demography, actual arriving biomass bounds offer, no extra reserve credit; all five arms use movement-first ordering. Encounter is a proxy, not tracked transit prey; actual encounter-specific consumption not separately attributed, ordinary refuge cap still applies. CI pending. Next spatial convergence 1/4/16 and matched ordering control; no game change.

CI 51681545770 all10 success; 768 integrated L0–L4 B predator year15 24.0084/23.8604/23.9715/23.8344/22.6899 mgC/m²; encounter offers L3/L4 3.2067/3.4321 mgC/m² (not actual intake). Spatial experiment 8bdebdf/ffed40b: fixed 69km square, 1/4/16/64 equal cells, closed boundaries, fixed physical D952.2 km²/y, cell-averaged cosine initial grazer perturbation balanced against mineral, area-weighted CNP, 1y diffusion analytic Neumann reference, ecological wet control, mode0/2, 384/768. 64 is numerical reference not truth. No assertion of cost convergence yet; per-crossing distance fee may be grid dependent. Ecological control does not include drought or pursuit, no model selection. CI pending, 12s budget, no game change.

CI51681842178 all8 jobs/32 cases success, 768 pure diffusion relative amplitude error 4/16/64 cells .450998/.101985/.0230215; old mode2 cost .127076/.325416/.418319 mgC/m², not grid independent. 119dbd7/c2b602a/936254b opt-in cost proportional to cell width times net transferred biomass, approximates integral of absolute net flux distance, routine fraction .25 provisional (not physiological calibration), old cost retained. Not actual individual path length or gross random movement; cannot infer total locomotion from net flux. 12 jobs/48 cases compare old/new, analytic and ecological controls; no drought yet. CI pending. Next compare convergence of cost and stocks, then drought and pursuit, no game change.

CI51682136859 all12 jobs/48 cases success. 768 pure physical cost 4/16/64 .876822/1.122686/1.184076 mgC/m²; eco .858446/1.086015/1.141450; convergence improved, absolute coefficient uncalibrated. 18c870c/8de6645 fixed 69km square left half drought 5y then recovery10y, 1/4/16/64 cells, 384/768, mode0/2/4, physicalCost true, integrated offers, area-weighted CNP, annual half-domain stocks, 12s cap and 1.5x warning/2x forecast stop. One-cell averages forcing, not spatially equivalent under nonlinear reactions. Pursuit and encounter proxies may remain grid dependent; no adoption before comparison. CI pending; no game change.

CI51682509761 all24 success. 768 mode2 cost 4/16/64 cells 3.162/3.067/3.022 mgC/m²; safe half year5 grazer96.689/57.752/48.909, predator .11066/.06710/.06006; mode0 also near extinction, so cost not necessary for collapse. One-cell averaged moisture hides drought heterogeneity. c5ec222/3390de8 add zero-cost D sweep 0/9.522/95.22/952.2 km²/y at16/64 cells and384/768, 16 jobs; isolate connectivity before resource-directed transport. D=0 isolated control, not survival guarantee. Need compare local feeding diagnostics and directed flux next; no causal claim yet. CI pending, no game change.

CI51682801078 all16 success; 64 cells 768 D0/9.522/95.22/952.2 safe predator year15 60.9506/53.6242/5.97675/5.52e-10 mgC/m², dry-half grazer year15 .04848/293.008/832.709/139.241. Strong diffusion causes collapse under this forcing even without cost; weak diffusion supports recolonization. 16b1bff/3ad5edf/404824a add opt-in resource-biased net flux q=Ddt/L² max(0,a exp(beta deltaFood/2)-b exp(-beta deltaFood/2)), local food proxies, beta0/2/4, D95.22/952.2, 16/64 cells,384/768, no cost, 24 jobs. Omniscient adjacent resource proxy, no memory, no empirical calibration; bias can change total realized flow, not matched flow; compare later. No forced survival, no game change, CI pending.

CI51683147385 all24 success. 64 cells 768 D952.2 beta0/2/4 safe predator year5 .06084/14.9243/90.9439 and year15 5.52e-10/1.5756/8.7832 mgC/m². D95.22 beta2 16/64 safe predator year15 24.546/24.184. ca04e97/196e3a7/d879de0 add source-local same-state diffusion departure budget diagnostic, redistribute resource-biased positive bids to capped unbiased outgoing amount; if no positive resource bids, no departure. Not globally matched realized cumulative flow; cannot initiate movement from uniform density under zero budget. 16 cases beta2/4 D95.22/952.2 16/64 cells 384/768. Compare direction effect conditional on departure, next independent calibration or gross budget. CI pending, no game change.

CI51683479850 all16 success. 64 cells 768 D95.22 beta4 matched vs unbiased year15 safe predator 27.4382 vs5.97675, dry predator11.554 vs1.95974 mgC/m², cumulative total departures923.487 vs1172.550; same-state source budget is not globally matched realized flow. 16/64 matched beta4 safe predator27.207/27.438; beta2 12.885/18.496 not converged. b0954f0/3b068b3 add 100y four-cell screening D95.22 mode2 physical cost, beta0/2/4, matched/unmatched, single vs repeated 5y drought every25y,384/768,20 jobs,12s cap. Not final model selection or empirical calibration; next refine successful and failed cases spatially and test resource information. No forced survival or game change. CI pending.

CI51683754797 all20 success; 768 four-cell single drought all five arms recover to safe predator ~61 mgC/m² year100; repeated drought annual safe predator minima unbiased/beta2/beta4/matched2/matched4 3.771/13.456/12.173/4.246/8.464, year100 264.487/132.372/155.788/254.928/154.253. Annual minima not within-year minima; finite horizon not proof of equilibrium. 7e32755 repeats identical 20 cases on 16 cells, fixed 12s cap; budget failure is diagnostic, not reason to increase timeout. Compare annual trajectories and minima before selecting model; resource information still perfect adjacent proxy. No game change.

CI51684331090 all20 success; 768 16-cell single drought all recover safe predator ~61 mgC/m². Repeated annual minima unbiased/beta2/beta4/matched2/matched4 1.294/7.973/9.057/1.644/8.075; matched4 four-cell8.464, not proof of trajectory convergence. 768 max runtime10660.52ms, max CNP2.97e-15. fa2bd70 caches resource scores once per tile per step and combines unbiased budget accumulation with initial edge pass, same equations and order per source; bd5f297 reruns 20 cases. Compare numerical outputs to frozen CI and runtime (runner variability); 64-cell century deferred until budget permits, no timeout increase or game change. CI pending.

CI51684615242 all20 success; all ten 768 final stocks, annual safe predator minima and max CNP exactly match prior CI51684331090. Runtime mixed, max10369ms vs10661ms; no general speedup claim. b55b646/293c020 add opt-in one-row symmetry strip: identical initial rows and x-only forcing imply zero vertical net flux in mode2, equal area weights and horizontal spacing unchanged. Compare k4 strip against full16, then k8/k16 equivalent64/256 under symmetry only; 18 cases 384/768, beta0/4 and matched4 repeated century. Not applicable to heterogeneous geography or spontaneous symmetry breaking; floating point differences possible. Fixed12s cap, no game change. CI pending.

CI51684996978 all18 success. Strip k4 vs full16 768 final stocks and annual minima agree to roundoff; matched4 runtime1.745 vs6.544s, max k16 runtime9.403s. 16/64/256 equivalent annual safe predator minima unbiased1.294/1.660/1.396, beta4 9.057/9.111/9.655, matched4 8.075/9.093/10.093 mgC/m². Not full trajectory convergence or general geography. 1526719/63cbf37/0d768a3 add optional perceived resource exponential lag alpha=-expm1(-dt/tau), tau0/.1/1y, initialized current scores, 64/256 equivalent,384/768, matched/unmatched beta4, repeated century,24 cases. This is temporal perception proxy, not explicit individual exploration or information acquisition; adjacent true scores still sampled each step. Fixed12s budget, no game change, CI pending.

CI51685309329 all24 success. 256 equivalent 768 annual safe predator minima lag0/.1/1 unmatched9.655/10.198/13.137, matched10.093/10.433/13.954 mgC/m². Lag1 unmatched 64/256 year100 safe predator139.589/140.236, minima12.869/13.137. Max runtime10374ms, max CNP1.277e-15 (768). Lag may damp transient response, not empirical optimum. 5e6c7cf/64b4081 add full-grid asymmetric drought footprint, upper half boundary +1 cell lower half -1, affected area half; 16/64 cells,384/768, bias0 or4 lag0/1, 15y,12 cases. Physical footprint offset currently one cell, hence different physical geometry by resolution; compare robustness, not strict convergence until fixed physical offset. No strip, no forced survival, no game change. CI pending.


### 2026-12-25 非対称実験確定と継続管理
非対称干ばつ [CI 51686168136](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686168136)（[実装 64b4081](https://github.com/gohamanojapan-afk/civitas-world/commit/64b4081cc45b0f8ce464cff76492b0872ffac39c)）は完了・全12ジョブ成功。全ジョブログから年次結果・条件・実行時間を回収し [実験原データ](evaluation/dawn-parameter-lab-v1/results/local-drought-asymmetric-51686168136.json) に保存。69 km四方、16/64セル、384/768刻み/年、100年warming、5年干ばつ＋10年回復、D=95.22 km²/年、mode2・physicalCost、bias0/4・lag0/1年、全条件 unmatched、閉境界。768刻み・64セルの避難域年5捕食者は無方向12.3555、bias4 lag0 82.9809、lag1 90.2709 mgC/m²、年15は3.7614/17.5873/16.3875、年次最小2.1815/11.6033/12.1610。lag1は年5と年次最小が高いが年15はlag0より低く、常時有利・最適とは言えない。全12最大CNP残差3.886e-16（native kg element/m²）、最長5.646秒（全warmup込み、12秒内部上限内）。offsetが各格子の1セル（17.25/8.625 km）で物理形状が異なるため、空間収束を主張しない。非対称・100年・matched・有限個体/真のゼロからの再定着・地理校正は未検証。最小次工程は固定物理の非対称形状を用いた同条件16/64セル比較（必要なら細分化）、5年干ばつ＋10年回復を維持し、検証後に非対称長期へ。モデル既定値・ゲーム統合は変更しない。

現行の次工程・分野横断の残課題は [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md)。今後の手順を [WORK-INSTRUCTIONS.md](WORK-INSTRUCTIONS.md) に正式反映。既存工程・仕様・対照は維持し、今回モデル変更なし。


## 固定物理形状試験 — 実装・CI待ち
69 km四方、閉境界、固定offset 17.25 km（4/8格子で1/2セル）、乾燥面積50%をassert。旧1セル条件は維持。既存100年warming、5年干ばつ＋10年回復、384/768刻み、bias 0/4、lag 0/1、D=95.22、mode2。既存予算式・12秒上限・1.5倍診断/2倍停止を継承。主要量5%は暫定評価目安、CNP 1e-11、非負性。年次時系列で評価し年内最小とは区別。専用CI 12条件の結果・収束判定は未取得。次はCIログを集約し空間・時間差を評価、長期試験はその後。前HEAD d0d4e09 のPages 51687480465成功確認済み。


## 固定形状CI 51687819901 — 検証結果
全12条件成功、保存誤差最大3.886e-16、実行最大3.955秒。既存空間CI 51687819740、Pages 51687817530成功。全域各種bodyの年次相対差（細格子/細刻みを分母）を比較。空間収束5%基準未達、長期・広域統合は保留。年内最小値は未測定。次工程は境界移動・資源方向付け・狩猟遭遇の格子依存性を診断し、物理距離/面積で正規化されているか検証。係数変更なし。詳細は results/local-drought-fixed-geometry-51687819901.json。


## 固定形状・輸送診断（実装、CI待ち）
既存768刻みの距離正規化総輸送量の細格子基準差は0.42/2.61/2.96%（bias0/4/lag1）、捕食者輸送量は別評価。mode2で境界狩猟無効。年次距離正規化輸送量・捕食者輸送量・費用・局所反応による各body純変化を独立計測する診断フラグ追加。6条件、既存12秒上限と予算式を維持、保存則1e-11、非負性、旧条件維持。追加計測の実行時間と年次反応差をCIで確認する。原因確定・係数変更なし。


## 輸送診断 CI 51688452562 成功
6条件の年次診断原データを results/local-drought-flux-diagnostics-51688452562.json に保存。局所body純変化は出生・死亡・摂食等の合算であり個別原因ではない。次は捕食者の局所反応と輸送の差を分離するため、反応項別計測を検討。空間収束未達のため長期統合保留。係数変更なし。


## 反応項診断 — 実装・CI待ち
無方向条件の4/8格子・768刻み2条件に既存localStep diagnosticを接続。年次出生、自然/飢餓死亡、維持代謝、摂食、捕食/腐肉を面積平均で記録。warmingは計測対象外。既存12秒上限・予算式・保存則・非負性を維持し、追加負荷で超過なら停止し診断を絞る。係数変更なし。次はCI実測と旧無計測時系列の一致、反応項差を評価。長期統合保留。


## 反応項診断 CI 51689122274 — 成功
2条件成功、最大7.272秒、CNP最大2.498e-16。Pages 51689121267、既存空間CI 51689122368成功。回復10年の出生・摂食量減少は個体量減少との交絡あり。needで正規化した診断比を保存（個体時間当たりの厳密率ではない）。次は捕食者body×dtの曝露量を既存診断に追加し、空間別の餌資源・反応率を比較する。長期統合保留、係数変更なし。原データ results/local-drought-reaction-51689122274.json。


## 捕食者曝露量診断 — 実装・CI待ち
既存反応診断に捕食者body×dt、捕食者body×dtで重み付けした生体餌・腐肉在庫（腐肉は共通割当控除後の残量）を追加。2条件・既存予算を維持。次は曝露量当たり出生/死亡/摂食率と餌在庫比較、時系列一致を確認。空間分布そのものは未計測。係数変更なし。


## 反応診断CI起動条件修正
モデル群 dawn-lab-*.mjs と実験スクリプトの変更でも専用CIを起動する。2条件・予算・係数維持。曝露量診断の実測待ち。


## 曝露量診断 CI 51689848104 成功
回復10年のbody×dt正規化結果: [{"k":8,"ms":9234.737414000001,"max":2.498001805406602e-16,"identical":true,"exposure":0.000016213542457581877,"predatorbirths":0.26369816709800525,"predatornaturalDeaths":0.19993492205067778,"predatorstarvationDeaths":0.29976695438116413,"predatorIntake":1.4537035739733304,"predation":1.0021838102858696,"predatorCarrion":0.4515197636874608,"predatorPreyExposure":0.0003602017114935537,"predatorCarrionExposure":0.000042988494822773063},{"k":4,"ms":2918.169606,"max":2.220446049250313e-16,"identical":true,"exposure":0.0000281317781487118,"predatorbirths":0.3033612876618734,"predatornaturalDeaths":0.19994463478299715,"predatorstarvationDeaths":0.22518777905018675,"predatorIntake":1.545616409327516,"predation":1.1217810417858356,"predatorCarrion":0.4238353675416801,"predatorPreyExposure":0.0004129172882107551,"predatorCarrionExposure":0.000043344667119588484}]。捕食者が接する生体餌の加重平均と反応率を比較。腐肉は割当控除後残量。空間分布の因果は未確定。次は乾燥側/湿潤側別の曝露・餌・反応率と境界輸送を分離計測。係数変更なし、長期統合保留。


## 乾燥側・湿潤側の反応診断 — 実装・CI待ち
固定形状の二領域に既存診断集計先を分け、各領域面積平均と全域平均を年次出力。追加の生態反応呼出しなし。回復期も元の乾燥側/湿潤側区分を保持。境界輸送の方向別計測は未実装。2条件・12秒上限・係数維持。次はCIと時系列一致、領域別曝露率の比較。長期統合保留。


## 領域別反応診断 CI 51690812716 成功
回復期の面積平均曝露と曝露正規化反応率: [{"k":8,"ms":6252.951482,"max":2.498001805406602e-16,"identical":true,"regions":[{"region":"dry","ex":0.000002598757805599635,"predatorbirths":0.13311182204374705,"predatorstarvationDeaths":0.7533488228029953,"predation":0.7558774694471813,"predatorPreyExposure":0.0002492900182118276},{"region":"wet","ex":0.000029828327109564092,"predatorbirths":0.27507534833475245,"predatorstarvationDeaths":0.2602491692667009,"predation":1.0236429596197247,"predatorPreyExposure":0.00036986476190833023}]},{"k":4,"ms":3080.066636,"max":2.220446049250313e-16,"identical":true,"regions":[{"region":"dry","ex":0.0000053955419301086,"predatorbirths":0.20547513770814876,"predatorstarvationDeaths":0.5675298633441617,"predation":0.9649972155952236,"predatorPreyExposure":0.0003273664363348236},{"region":"wet","ex":0.00005086801436731496,"predatorbirths":0.31374401702572263,"predatorstarvationDeaths":0.18887574499061144,"predation":1.1384110148385653,"predatorPreyExposure":0.0004219916193831876}]}]。原因確定せず、次は方向別境界輸送と領域別生物量収支を計測。係数変更なし。長期統合保留。


## 領域間捕食者輸送収支 — 実装・CI待ち
既存移動ループで乾燥/湿潤側の境界出発量、到着量、全移動体組織損失、境界横断損失を年次面積平均で記録。追加移動なし。領域収支は到着−出発−域内損失＋局所反応（域内損失=全損失−横断損失）。次はCIで収支閉鎖と時系列一致を確認。既存2条件・12秒上限・係数維持。長期統合保留。


## 領域間捕食者輸送 CI 51691171483 成功
回復期収支・年2〜15閉鎖誤差: [{"k":8,"ms":6512.325029,"max":2.498001805406602e-16,"identical":true,"regions":[{"region":"dry","residual":2.303929616531697e-19,"depart":0,"arrive":0.0000020969292130411855,"internalLoss":5.237896096182777e-9,"reaction":-0.0000021312746555811047},{"region":"wet","residual":1.8973538018496328e-19,"depart":0.000002101460487216753,"arrive":0,"internalLoss":4.0759394789249545e-8,"reaction":-0.000005521637667280881}]},{"k":4,"ms":2992.465979,"max":2.220446049250313e-16,"identical":true,"regions":[{"region":"dry","residual":2.0328790734103208e-20,"depart":0,"arrive":0.000003813807054228352,"internalLoss":6.484430282110576e-9,"reaction":-0.000003032050529225051},{"region":"wet","residual":2.439454888092385e-19,"depart":0.000003830325332223562,"arrive":0,"internalLoss":5.230580812557575e-8,"reaction":-0.000003819226083515148}]}]。年1は初期値未出力のため閉鎖検証対象外。次は固定初期分布・反応なしの輸送収束対照と、移動なしの局所反応対照を比較。係数変更なし、長期統合保留。


## 輸送・局所反応分離対照 — 実装・CI待ち
固定形状4/8格子、768刻み、無方向、4条件。輸送単独は温暖化済み初期状態の乾燥側捕食者body/reserveを75%減らしCNPを鉱物へ保存、反応停止。反応単独は元の初期状態でD=0。異なる初期条件なので両対照間の絶対量比較ではなく各対照の格子差を評価。既存統合条件・係数維持。12秒上限、次はCIと年次収束比較。長期統合保留。


## 分離対照 CI 51692121873 成功
捕食者領域別年次格子差（細格子分母）: [{"control":"transport","maxRelative":0.06844319680720028,"year15":[{"year":15,"halves":[[0.0007965426223471709,0.00003697265217175625,0.0002493178042261282],[0.0007965426223471709,0.00003873567884222726,0.0002493178042261282]]},{"year":15,"halves":[[0.000796542622347171,0.000037097064242586274,0.0002493178042261282],[0.000796542622347171,0.00003860994166600564,0.0002493178042261282]]}],"ms":[918.332471,1928.9942899999999],"max":[8.326672684688674e-17,1.942890293094024e-16]},{"control":"reaction","maxRelative":7.782348153578999e-16,"year15":[{"year":15,"halves":[[4.848482389768323e-8,1.6861547858188882e-17,2.6386087022716984e-9],[0.0007968191735920088,0.00006095055645181674,0.0002495269251037027]]},{"year":15,"halves":[[4.848482389768319e-8,1.686154785818887e-17,2.638608702271699e-9],[0.0007968191735920093,0.00006095055645181669,0.0002495269251037027]]}],"ms":[1026.8254900000002,4323.5123539999995],"max":[8.049116928532385e-16,7.494005416219807e-16]}]。各対照の初期条件は異なるため統合との差の定量的因果分解ではない。次は同一初期条件からの短期輸送・反応分割比較を検討。係数変更なし、長期統合保留。


## 共通初期条件の短期分離実験 — 実装・CI待ち
固定形状4/8格子×統合/輸送単独/反応単独、768刻み、3年、6条件。全条件で乾燥側捕食者body/reserveを75%減らし鉱物へCNP移管、初期領域量も出力。既存対照は維持。短期干ばつ中の差の増幅を比較し、回復期への一般化はしない。12秒上限・係数維持。次はCI・年次差評価。長期統合保留。


## 共通初期条件短期 CI 51692714053 成功
年次捕食者領域別格子差（細格子分母、符号付き）: [{"control":"none","initial":[[[0.0007965426223471709,0.000015187934909753633,0.0002493178042261282],[0.0007965426223471709,0.00006075173963901453,0.0002493178042261282]],[[0.000796542622347171,0.000015187934909753623,0.0002493178042261282],[0.000796542622347171,0.00006075173963901449,0.0002493178042261282]]],"differences":[[-0.08607948260582009,0.0361693931223047],[-0.08677743058853406,0.07439149329258089],[0.0012503797357529289,0.14405099244807767]],"ms":[847.0441430000001,1805.521313],"max":[2.498001805406602e-16,2.498001805406602e-16]},{"control":"transport","initial":[[[0.0007965426223471709,0.000015187934909753633,0.0002493178042261282],[0.0007965426223471709,0.00006075173963901453,0.0002493178042261282]],[[0.000796542622347171,0.000015187934909753623,0.0002493178042261282],[0.000796542622347171,0.00006075173963901449,0.0002493178042261282]]],"differences":[[-0.06844319680720028,0.032468432989407194],[-0.03906734344030049,0.02257215406716675],[-0.025224488950193618,0.016430005004772492]],"ms":[341.776844,886.3710500000001],"max":[8.326672684688674e-17,1.942890293094024e-16]},{"control":"reaction","initial":[[[0.0007965426223471709,0.000015187934909753633,0.0002493178042261282],[0.0007965426223471709,0.00006075173963901453,0.0002493178042261282]],[[0.000796542622347171,0.000015187934909753623,0.0002493178042261282],[0.000796542622347171,0.00006075173963901449,0.0002493178042261282]]],"differences":[[3.835606828444184e-16,-5.9818798625591915e-16],[-1.811879616265907e-16,-3.7509170953288275e-16],[-3.4757071736121764e-16,0]],"ms":[834.047679,977.674136],"max":[4.718447854656915e-16,3.608224830031759e-16]}]。次は同一初期条件で15年に延長し回復期の増幅を確認するか、境界近傍の反応分布を診断する。係数変更なし、長期統合保留。


## 境界近傍反応診断 — 実装・CI待ち
固定形状の乾燥/湿潤側を反対領域セル矩形までの中心距離17.25km以内/外に分類、4集計先に既存反応診断を振り分ける。セル中心による近似であり帯面積は格子間で厳密一致しないためセル数を出力、曝露正規化比較を行う。3年・2条件、元の均一初期状態、追加反応なし。次はCIと境界帯/内部の反応率、格子間の帯面積差を確認。係数変更なし。


## 境界帯診断 CI 51693195340 成功・固定面積対照追加
旧診断の実測保存。正規化率: [{"k":4,"ms":698.652567,"max":1.6653345369377348e-16,"bands":[[{"cells":6,"birth":0.47221125339332687,"starvation":0.14263848944186974,"intake":1.7722760408615723},{"cells":2,"birth":0.43451524971780414,"starvation":0.25043593422264143,"intake":1.6590321259307077},{"cells":6,"birth":0.599876727964505,"starvation":0,"intake":1.999876727964505},{"cells":2,"birth":0.6000000000000008,"starvation":0,"intake":2}],[{"cells":6,"birth":0,"starvation":1.7103142261621826,"intake":0.20128175509383517},{"cells":2,"birth":0,"starvation":1.7997407105188237,"intake":0.13853701203231708},{"cells":6,"birth":0.07168416567220767,"starvation":0.6495545999068516,"intake":1.0166912241310897},{"cells":2,"birth":0.11123586599739888,"starvation":0.4340686287387804,"intake":1.2072305573742985}],[{"cells":6,"birth":0,"starvation":1.825787114492001,"intake":0.1202599876638141},{"cells":2,"birth":0,"starvation":1.8509907888411183,"intake":0.10257343065510975},{"cells":6,"birth":0,"starvation":0.554057531234376,"intake":1.0119480613464529},{"cells":2,"birth":0.0019271646803962802,"starvation":0.2191081528716437,"intake":1.2485020582856887}]]},{"k":8,"ms":1365.1532080000002,"max":2.498001805406602e-16,"bands":[[{"cells":23,"birth":0.5023013862519109,"starvation":0.10651737987014988,"intake":1.8276707417958584},{"cells":9,"birth":0.43407092004365694,"starvation":0.2516087374165566,"intake":1.6577658513598432},{"cells":23,"birth":0.5805685316679279,"starvation":0.0027353923706256405,"intake":1.9786527132601546},{"cells":9,"birth":0.6000000000000036,"starvation":0,"intake":2}],[{"cells":23,"birth":0.008873216617549183,"starvation":1.5848755952374607,"intake":0.2981049569808785},{"cells":9,"birth":0,"starvation":1.7997691563511173,"intake":0.13851704042642693},{"cells":23,"birth":0.055426646190100945,"starvation":0.7600802726342569,"intake":0.9229731954375564},{"cells":9,"birth":0.11195723549973104,"starvation":0.43980399577915424,"intake":1.2039332556807856}],[{"cells":23,"birth":0,"starvation":1.7775889056879544,"intake":0.15407797032015386},{"cells":9,"birth":0,"starvation":1.8497598467075151,"intake":0.1034372801871103},{"cells":23,"birth":0,"starvation":0.704669756686877,"intake":0.9064026014629631},{"cells":9,"birth":0.0009864506527256884,"starvation":0.24233032506667468,"intake":1.231298132343164}]]}]。新対照は4×4の境界帯マスクを8×8へそのまま細分化し、各側近傍75%・内部25%を厳密一致させる。真の等距離帯ではなく固定物理マスク。面積assertと出力追加。旧条件維持、3年2条件、係数変更なし。新CI未確認。次は反応率・時系列一致確認。


## 固定面積境界帯 CI 51693505161 成功
時系列旧条件一致=true。面積・曝露正規化反応率: [{"k":8,"ms":1455.745961,"max":2.498001805406602e-16,"bands":[[{"cells":24,"areaKm2":1785.375,"birth":0.4995178252974806,"starvation":0.11245598690428531,"intake":1.8207256272967551},{"cells":8,"areaKm2":595.125,"birth":0.43410453761814916,"starvation":0.2514776078251439,"intake":1.657891380737382},{"cells":24,"areaKm2":1785.375,"birth":0.5813806114030066,"starvation":0.002621074879342078,"intake":1.9795448588594544},{"cells":8,"areaKm2":595.125,"birth":0.6000000000000031,"starvation":0,"intake":2}],[{"cells":24,"areaKm2":1785.375,"birth":0.008601434634091274,"starvation":1.591493342263404,"intake":0.2931918339442805},{"cells":8,"areaKm2":595.125,"birth":0,"starvation":1.7996243623771648,"intake":0.13861863924291182},{"cells":24,"areaKm2":1785.375,"birth":0.05832502254675262,"starvation":0.7436889840697029,"intake":0.9373575810314139},{"cells":8,"areaKm2":595.125,"birth":0.11193241257433695,"starvation":0.4398720798447497,"intake":1.2038606620393753}],[{"cells":24,"areaKm2":1785.375,"birth":0,"starvation":1.7792454254392884,"intake":0.152915631673645},{"cells":8,"areaKm2":595.125,"birth":0,"starvation":1.849898804312817,"intake":0.10333976031370731},{"cells":24,"areaKm2":1785.375,"birth":0,"starvation":0.6712464714201207,"intake":0.9298187362081779},{"cells":8,"areaKm2":595.125,"birth":0.0011100824787524844,"starvation":0.24207431070589325,"intake":1.231600763025179}]]},{"k":4,"ms":697.75735,"max":1.6653345369377348e-16,"bands":[[{"cells":6,"areaKm2":1785.375,"birth":0.47221125339332687,"starvation":0.14263848944186974,"intake":1.7722760408615723},{"cells":2,"areaKm2":595.125,"birth":0.43451524971780414,"starvation":0.25043593422264143,"intake":1.6590321259307077},{"cells":6,"areaKm2":1785.375,"birth":0.599876727964505,"starvation":0,"intake":1.999876727964505},{"cells":2,"areaKm2":595.125,"birth":0.6000000000000008,"starvation":0,"intake":2}],[{"cells":6,"areaKm2":1785.375,"birth":0,"starvation":1.7103142261621826,"intake":0.20128175509383517},{"cells":2,"areaKm2":595.125,"birth":0,"starvation":1.7997407105188237,"intake":0.13853701203231708},{"cells":6,"areaKm2":1785.375,"birth":0.07168416567220767,"starvation":0.6495545999068516,"intake":1.0166912241310897},{"cells":2,"areaKm2":595.125,"birth":0.11123586599739888,"starvation":0.4340686287387804,"intake":1.2072305573742985}],[{"cells":6,"areaKm2":1785.375,"birth":0,"starvation":1.825787114492001,"intake":0.1202599876638141},{"cells":2,"areaKm2":595.125,"birth":0,"starvation":1.8509907888411183,"intake":0.10257343065510975},{"cells":6,"areaKm2":1785.375,"birth":0,"starvation":0.554057531234376,"intake":1.0119480613464529},{"cells":2,"areaKm2":595.125,"birth":0.0019271646803962802,"starvation":0.2191081528716437,"intake":1.2485020582856887}]]}]。次は同じ物理マスクで捕食者・餌の空間共分散と非線形反応の粗視化誤差を診断。係数変更なし、長期統合保留。


## 固定帯の空間共分散診断 — 実装・CI待ち
4帯の捕食者・草食動物bodyについて初期・年末の平均、積平均、共分散、分散を出力。4/8格子、3年、既存固定帯条件。追加反応なし、年4回の走査のみ。年末スナップショットは時間積分反応率の直接分解ではない。次はCI、旧時系列一致、共分散と摂食率差を確認し、必要なら反応直前の時間積分診断へ。係数変更なし、長期統合保留。


## 空間共分散 CI 51693831088 成功
旧時系列一致=true。年末診断 [{"k":4,"ms":829.615733,"max":1.6653345369377348e-16,"samples":[{"year":0,"bands":[{"cov":-6.617444900424222e-24,"relative":-1.3674850773636349e-16},{"cov":0,"relative":0},{"cov":-6.617444900424222e-24,"relative":-1.3674850773636349e-16},{"cov":0,"relative":0}]},{"year":1,"bands":[{"cov":8.937006348978022e-11,"relative":0.011055621287791795},{"cov":2.3660292870308607e-12,"relative":0.0004568885066689835},{"cov":5.955246199019042e-12,"relative":0.00026443890816897224},{"cov":2.065485821450962e-14,"relative":8.022487231706734e-7}]},{"year":2,"bands":[{"cov":3.1326825457429023e-11,"relative":0.07091399986048136},{"cov":1.1007578011721725e-12,"relative":0.010551321240151753},{"cov":2.2905605030284614e-10,"relative":0.025024792848739152},{"cov":3.3813508206796956e-11,"relative":0.002066970534379921}]},{"year":3,"bands":[{"cov":1.802729990491433e-11,"relative":0.1946139696271185},{"cov":4.610796320089668e-13,"relative":0.0750802355900192},{"cov":3.02760064316564e-10,"relative":0.06850835530404989},{"cov":8.923708079009295e-11,"relative":0.007555327049812219}]}]},{"k":8,"ms":2294.3744920000004,"max":2.498001805406602e-16,"samples":[{"year":0,"bands":[{"cov":-1.9852334701272664e-23,"relative":-4.1024552320909053e-16},{"cov":-1.3234889800848443e-23,"relative":-2.7349701547272697e-16},{"cov":-1.9852334701272664e-23,"relative":-4.1024552320909053e-16},{"cov":-1.3234889800848443e-23,"relative":-2.7349701547272697e-16}]},{"year":1,"bands":[{"cov":2.540338533216796e-10,"relative":0.02768388119017207},{"cov":3.4494818574942255e-12,"relative":0.0006677977008023135},{"cov":6.967272648138976e-11,"relative":0.003307115958618115},{"cov":1.520738922414651e-13,"relative":0.000005918124945754008}]},{"year":2,"bands":[{"cov":8.188117781543494e-11,"relative":0.15064078690235097},{"cov":1.7322637561742117e-12,"relative":0.016617826810049544},{"cov":4.268409416019074e-10,"relative":0.0564346448180647},{"cov":6.263723083661375e-11,"relative":0.003952634583663555}]},{"year":3,"bands":[{"cov":3.867075215702609e-11,"relative":0.3758247204685858},{"cov":5.743859521044045e-13,"relative":0.1058976746161048},{"cov":4.283687285753648e-10,"relative":0.1340974947042267},{"cov":1.5124814559084413e-10,"relative":0.014120471934532341}]}]}]。年末共分散は年間摂食の因果分解ではない。次は細格子を2×2ずつ集約し、同一状態で実際の非線形摂食関数と粗視化評価を比較する。FFTは将来の一様拡散高速化候補、現計画変更なし。長期統合保留。


## 同一状態の粗視化反応プローブ（実装、CI待ち）
8格子の各2×2ブロックで移動直後・年初の同一状態を複製し、全保存プールの面積平均状態と4細胞の実際のlocalStepを比較。湿度・境界帯一致assert、mode2のみ、捕食・総摂食・出生・飢餓死亡を出力。実状態変更なし。3年、年1回のみ、追加240反応、既存予算維持。年間積分ではない。次は符号・大きさと旧時系列一致を確認し補正候補を検討。係数変更なし。


## 粗視化反応プローブ CI 51695132015 成功
旧時系列一致=true。結果は results/local-drought-coarse-probe-51695132015.json。年初スナップショットの同一状態比較であり年間誤差ではない。次は年内を均等サンプリングして時間積分誤差を推定、符号と支配項を確認。係数変更なし、長期統合保留。


## 粗視化反応の年内積分診断（実装、CI待ち）
年12/24回の中点サンプリングを比較（768 steps、stride64/32、8格子、3年）。同一状態の細/粗反応差をサンプル間隔で重み付けして年間推定、12/24の差で積分精度確認。既存年初対照維持。追加反応2880/5760回、既存予算・保存則維持、係数変更なし。ログは全ブロック出力。次はCI・旧時系列一致・年間推定差を確認し、補正候補を選ぶ。年間実測ではなく求積推定。


## N4 地形・方向性移動25タイル試験（実装、CI待ち）
ユーザー指定5×5、7干ばつタイル、5年干ばつ＋10年回復。10km格子、標高60–800m、河川列、同一100年warm、384刻み、閉鎖CNP、外部湿度強制。none/flat/terrain/memory対照。既存local food反応と境界移動の同時フラックス・費用台帳を再利用した独立実験。上り・河川沿いを暫定費用/選択重みに反映、方向別利用記憶5年時定数。年次25タイル植生・3 guild生体量と方向別流量出力。河川水量・実際の飲水、IC接続距離、移動中の滞在・採食は未実装（瞬時境界移動の第一段階）。予算2.66秒程度/arm、1.5倍警告2倍停止、全体12秒上限。CNP<1e-11、非負。旧粗視化積分CI 51697130399成功、Pages 51697128148成功、積分定量評価未実施・保留、5%収束未達は保持。次は4条件CI・年次分布可視化、次いでIC/経路滞在を比較。現実校正・長期統合合格ではない。


## 25タイル地形試験：六角ヘックスへ変更（実装、CI待ち）
ユーザー指定により5×5軸座標の正六角形25枚、中心間10km、隣接6方向（無向56辺）、同面積86.60km²/枚。標高・干ばつ7枚・河川列・4条件・期間・反応係数は維持。旧正方格子版はコミット58bb3a65d27d5e57636b6e4d9f0b49d50fc98476とCI 51700348382に保存、混同しない。次は六角格子CIと年次分布可視化。未実装のIC・経路滞在・水量は引き続き保留。


## 地形試験19ヘックスへの訂正（実装、CI待ち）
ユーザー訂正により半径2の六角形（3/4/5/4/3枚）、中心間10km、19枚、無向42辺・双方向84。西側7枚干ばつ、東側河川5枚、標高60–800mを再配置。期間・4対照・反応係数維持。25枚版e8d6745とCI 51700462381は旧対照として保持。次は19枚版CIと分布可視化。IC・実飲水・経路滞在未実装。


## 干ばつ形状訂正（実装、CI待ち）
ユーザー指定：中心ヘックスと隣接6枚の半径1、計7枚。19枚世界の中央(q=0,r=0)を暫定中心とし、外周12枚を非干ばつ対照にする。標高・河川・4条件・期間維持。旧西側形状はdd18fbdとCI 51700588210に保持。河川は移動費用の代理であり実飲水なし。次はCI・年次分布。


## ROAD-01 独立初期道路網（実装・CI待ち）
ユーザー指定19ヘックス地形を固定（terrain-drought.mjs bb59b349、CI 51700715099・Pages 51700712009成功）。既存生態系変更なし。均質42辺対照、地形適応は距離10km×(1+20×絶対傾斜+非河川0.4)の最小全域木に迂回率2.5超の隣接辺を追加。暫定係数、決定論、全19点連結、辺数削減、三叉点、再現性、元地形一致をCI検証。予算1秒、1.5秒警告、2秒停止。静的比較ページ evaluation/dawn-parameter-lab-v1/road-network.html。中心間のみ、内部地形・実水文・方向別登坂・道路外移動・生存記憶は未実装。最短費用は同一地形費用で比較、道路網削減により迂回増加を許容。次ROAD-02: 7干ばつ配置、道路外探索、利用による発達衰退、成功記憶、連絡路生成を段階検証。旧ECO-MOVE収束未達・積分診断保留維持。

## ROAD-01 初期道路網の非強制連結対照・干ばつ7配置
先行[651cff6](https://github.com/gohamanojapan-afk/civitas-world/commit/651cff6a16ecbfdc63552e8e702f98b781fa1fc3) の[CI 51703729433](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51703729433) 成功確認：全42辺420kmから最低限連結＋迂回率制限で27辺270km、全点対最短費用平均36.844→45.520。追加対照は同一費用（標高差/500m、非河川0.4、中心間10km）で連結を強制しない閾値方式、1.6で20辺・2成分、1.8で36辺・1成分、2.0で42辺、1.8＋最大3枝で25辺・1成分（次数制約は感度対照）。初期地形を変えず独立7配置の干ばつマスク各7枚（中心ID4,5,8,9,10,13,14）を追加。局所assert・再生成一致・JS構文確認済、追加CI/Pages未確認。実験・再現・採否・限界: [ROAD-01追加対照](evaluation/dawn-parameter-lab-v1/road-network-initial.md)、閲覧ページ road-network.html。次はROAD-02：中央配置と無干ばつから固定網/可塑網の5年干ばつ＋10年回復、同時フラックス・CNP・非負性検証、道路外を有限費用で許容。順に全7配置、方向別生存経験、細分地形での並行路連絡。旧主軸の収束未達・食物網・水文・長期統合保留を保持。


## ROAD-01b 細分化道路探索（実装・CI待ち）
ROAD-01の追加対照CI 51703994351、51703994279、Pages 51703992428成功確認。旧結果とコード保持。19親×7の面積比7回転六角格子（親境界近似）、中心間10/√7 km、親標高・河川属性継承。距離費用＋標高差費用を分離し細分化で標高差費用を消さない。河川親内一律優遇は代理。現行27辺、全171中心点対最短路和集合、非河川14中心から最小費用河川中心への需要和集合を比較。共通需要平均・全点対平均（非連結null）・総延長・分岐位置。需要は実際の動物認識でなく仮想対照、全点対和集合と現行網は選定目的も異なるため純粋解像度効果とは断定しない。予算1秒、1.5秒警告、2秒停止。road-refine.html。生態系変更なし。次はCI数値確認、ROAD-02への採否判断。

## ROAD-01b 公開修正
ユーザー報告で深いパスが404。Pages成功のみでは個別URLを保証しない。ルートに自己完結型 road-refine.html を追加（既存計算コードをインライン化、外部モジュール不要）。公開後HTTP・描画確認が必要。元モデル変更なし。

## ROAD-01b 404原因確定
Pages 51705042842 buildログで source: ./docs と確認。ルート配置は公開対象外だった。自己完結HTMLを docs/road-refine.html に配置し、既存公開設定は維持。再デプロイ・HTTP確認待ち。

## ROAD-01c 河川幹線と支線再調整（実装・CI待ち）
ROAD-01b CI51704662053成功、docs配置Pages51705465817成功・ユーザー閲覧確認。C旧需要網を保持、D河川5中心を順に最短路で結ぶ幹線追加、E幹線上任意ノードまで最短支線を再生成、F既存辺探索費用0.65倍で順次支線生成。旧支線は再生成で未使用辺除外。固定14起終点の割引なし費用・最寄河川中心費用・総延長・分岐ID・2需要以上共有延長率・旧辺除外数。0.65と探索順は暫定、全体最適保証なし、動物移動なし。予算2秒、3秒警告4秒停止。生態系変更なし。公開は docs/road-trunk.html に自己完結配置。次はCI定量確認・採否・ROAD-02。

## ROAD-02a 二層局所検証（実装・CI待ち）
ROAD-01c CI51706113053、Pages51706111333成功。原ログJSON保存 results/road-trunk-51706113053.json。ユーザー採用候補C/F固定、D/E履歴保持。19親植生・土壌CNP・水スカラー、133動物生体・体内備蓄CNP。親植生同時需要比例配分、移動は旧状態から出発割合合計を1に制限し生体・備蓄を移送、備蓄移動費を到着親土壌へ保存的返却。道路外有限費用、C/F共通道路費0.65倍は暫定（生成係数とは独立の仮定）。距離・標高費は既存細分辺。水は固定台帳、飲水・水循環、複数guild・捕食・出生死亡・自律選択・滞在時間未実装。局所強制フラックス検証のみ、既存生態系変更なし。CNP絶対誤差1e-10、非負許容1e-12、予算2秒/3秒警告/4秒停止。次はCI確認、複数guildと局所捕食・自律移動を段階追加、中央干ばつ比較前に検証。

## ROAD-02b 局所guild相互作用（実装・CI待ち）
ROAD-02a CI51707071785・Pages51707069507成功、原ログ results/road-layer-51707071785.json 保存。独立road-guild.mjsで草食・肉食・腐食の生体/備蓄と局所死骸CNP、親植生共有、同一サブタイル捕食、捕食残渣・自然死→死骸→腐食備蓄、各guild保存移動を追加。暫定係数、固定順反応、出生・代謝・水・自律移動未実装。捕食者不在隣接区の捕食なし対照、CNP1e-10、非負、予算2秒/3秒警告/4秒停止。既存モデル・C/F変更なし。次はCI確認、自律移動と代謝・出生を段階検証。

## ROAD-02c 自律移動・代謝・出生局所試験（実装・CI待ち）
ROAD-02b CI51707511016・Pages51707509207成功、原ログ results/road-guild-51707511016.json 保存。隣接餌量飽和score差による双方向移動、費用逆数・道路0.65、等score拡散対照、全guild計画を旧状態から生成。備蓄代謝→親土壌、不足時死亡→局所死骸、備蓄→生体増加（出生/成長の代理）。暫定係数、遠方情報・飲水・植生再生・実際の出生個体数・滞在時間未実装。20刻みdt0.1、none/C/F、餌勾配方向・拡散対称・道路外・飢餓・CNP1e-10・非負、2秒予算/3秒警告/4秒停止。既存モデル変更なし。次はCI、植生再生と水制約、無干ばつ安定性を確認してからROAD-03。

## ROAD-02d 植生再生・無干ばつ10年試験（実装・CI待ち）
ROAD-02c CI51707806724・Pages51707803181成功、原ログ results/road-choice-51707806724.json 保存。親土壌CNPから植生への制限付き移送、固定水量の飽和制約、死骸分解→親土壌を追加。炭素は閉鎖台帳代理で大気光合成・水消費・飲水は未実装。暫定係数、強制生存なし。none/C/F固定、10年dt0.25、年次植生・guild生体、全刻みCNP1e-10・非負、各arm予算2秒/3秒警告/4秒停止。水ゼロ成長停止対照。持続性は結果で判断し、CI成功のみで平衡とはしない。次はCI定量確認、時間刻み比較と必要な持続性診断、ROAD-03前に水制約を評価。継続ボタンは「続けましょう」のみ。

## ROAD-02d CI 51708574172 成功 — 実測保存
原データ evaluation/dawn-parameter-lab-v1/results/road-renew-51708574172.json。none/C/Fの10年dt0.25、全群存続、CNP最大3.837e-12、実行40.6–108.4ms。Cの植生133→178.350、草食13.3→15.479、肉食1.33→1.978、腐食0.665→0.618。植生は年2以降減少、平衡未確認。道路差は極小で一般化不可。次は同一初期条件・係数・C/F固定の時間刻み比較と水制約評価。既存モデル変更なし。Pagesは本記録時点未確認。


## ROAD-02d-2 時間刻み収束（実装・CI待ち）
同一初期条件・係数・none/C/Fで10年、dt=0.25/0.125/0.0625の9条件。既存水ゼロ対照と粗刻み結果を保持。年次植生・3 guild生体の細刻み基準最大相対差を各組で出力、暫定5%を評価基準とし未達も記録（CI成功と収束合格を区別）。ゼロ分母は絶対差を別記。CNP1e-10・非負・各arm2秒/3秒警告/4秒停止維持。既存モデル変更なし。次はCI定量評価、水制約診断。前記録Pages51709948028成功。


## ROAD-02d-2 CI51710740741 成功・暫定時間収束合格
全9条件、none/C/Fの年次植生・3 guild生体最大相対差は粗/中2.540%、粗/細4.007%、中/細1.431%以下、5%基準合格。細分6条件CNP最大3.695e-12、最大256ms。原データ evaluation/dawn-parameter-lab-v1/results/road-renew-convergence-51710740741.json。ネットワーク回帰51710740887、Pages51710738033成功。局所10年のみ、空間収束・長期平衡・水文妥当性を保証しない。次は固定水スカラーの段階感度と無干ばつ持続性診断。C/F・既存モデル・係数維持。ROAD-03は水制約評価後。


## ROAD-02d-3 固定水量感度（実装・CI待ち）
既存初期水スカラーに0/0.25/0.5/1/2倍、none/C/F、10年dt0.125、15条件。既定1倍の年次時系列が既存中刻みと厳密一致することをassert。全刻みCNP1e-10・非負、各arm2秒予算/3秒警告/4秒停止。水以外の初期条件・係数・反応・道路固定。実験runner引数のみ追加、既存モデル変更なし。年次植生・3 guildの最小/最終値を評価し単調性や生存を強制しない。固定水感度であり水循環・飲水・長期平衡の検証ではない。次はCI定量確認、必要な持続性診断後ROAD-03。


## ROAD-02d-3 CI51711112477 成功・水感度の課題
15条件成功、CNP最大3.553e-12、最大181ms。原データ evaluation/dawn-parameter-lab-v1/results/road-water-51711112477.json。noneの年10植生は水0で104.051、25–200%で178.635、3 guild生体は全水量で15.497/1.981/0.603とほぼ同じ。C/Fも同様。水ゼロでも既存植生が残り飲水需要なし。初期植生余裕・摂食上限・土壌制限の寄与は未確定。次は親別植生/土壌・成長制限項・摂食需要と実配分を診断し、水量感度の消失原因を分離する。係数変更なし、ROAD-03保留。回帰51711112443、Pages51711111347成功。


## ROAD-02d-4 資源制限診断（実装・CI待ち）
none、水0/25/100%、10年dt0.125、3条件。既存反応をそのまま呼ぶ独立診断runnerで、成長前の水/土壌制限回数、成長量、親別摂食需要と供給可能量（既存feed式から算出、実測移送量とは区別）、年内反応前の最小植生/土壌を集計。旧年次時系列厳密一致、CNP1e-10・非負、各arm2秒/3秒警告/4秒停止。モデル・係数変更なし。次はCIで制限項・需要充足を評価、ROAD-03保留。


## SINGLE-01 単一タイル優先（ユーザー指定、実装・CI待ち）
ROAD-02d-4 CI51711773165、回帰51711773197、Pages51711771426成功。診断原データ evaluation/dawn-parameter-lab-v1/results/road-resource-51711773165.json 保存。19親133サブ・C/Fは凍結保持しROAD-03を保留。単一親・動物なし・移動なしで既存renewのみ、初期植生C7/土壌C3、固定水0/2.5/10、dt0.125、100年、年次全CNPプール。10年も同時系列で評価。CNP1e-10、非負、ゼロ水成長なし、各arm2秒/3秒警告/4秒停止。閉鎖CNP・固定水代理で光合成/水循環/植物自然死なし、平衡の現実性は未保証。次はCI結果確認後、単一親・単一動物区画で草食、肉食、腐肉食/分解を順に追加し干ばつ・回復、必要に応じ300年。生存・平衡強制なし、既存モデル変更なし。


## SINGLE-01 基準試験成功・循環未成立
CI51712620216、回帰51712620257、Pages51712618451成功。原データ evaluation/dawn-parameter-lab-v1/results/single-01-51712620216.json。水0では100年植生7/土壌3不変、水2.5/10では2年以内に植生10/土壌ほぼ0、その後静止。CNP最大1.777e-15、最大3.25ms。動的平衡ではない。植物枯死・更新なしが構造的課題。SINGLE-02草食追加前にSINGLE-01bとして植物枯死・有機物還元の単一タイル独立対照を提案、既存モデル・係数凍結。実装未着手。水循環・光合成は別課題。


## MODEL-LIBRARY v1 — 既存モデル優先再利用（2026-12-25 ユーザー指示）
新規数理モデル作成・既存機構の変更前に [MODEL-LIBRARY.md](MODEL-LIBRARY.md) を必ず参照・検索し、ソース・過去実験・CIを照合する。現象名/同義語・関数・DC/W3/SM番号で検索し、同等の既存モデルを優先再利用（直接importまたは薄いadapter）。候補パス・版・CI・互換性・採否理由・再利用/拡張/新規の分類を工程記録に残す。索引に未掲載の場合も本文・履歴検索を追加。新規・簡略化は既存機構で不足する理由・対照を明記し、既存の原典・結果・凍結対照を保持。索引とカードは同じコミットで更新し、検索/整合性CIを確認する。
水文（地下水頭差・標高・越流・河川・有限海洋）・植生/土壌CNP・微生物・食物網など8優先カードと、全engineモデル候補222ファイルを含む資産索引を作成。旧CIはrun結論とSHAを再確認（例 [51555563084](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51555563084)、[51556456782](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51556456782)、[51671153349](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671153349)）。全件の意味的監査・新統合CIは未実施。現在の次工程は SINGLE-REUSE-01、単一タイルの既存水・植生・土壌CNP機構を調査して単位・保存台帳・境界・刻みの互換性を確認、既存の最小回帰を選び接続を検証。次に2–5タイルの地下水頭/河道。SINGLE-01bの類似式新設案は保留。C/F・19親133・457・固定holdoutを変更しない。既存全コードと結果は原位置に保持。


## 即時モード対応・工程細分化（2026-12-25 ユーザー指示）
[ROADMAP-INSTANT.md](ROADMAP-INSTANT.md) を現行親ロードマップの実行補助に登録。1ターン原則1カード、既存モデル検索→契約確認→最小回帰→限定統合→CI/Pages→結果保存。初回 A01（SINGLE-REUSE-01a）未着手。旧モデルライブラリCI [51714387755](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51714387755) とPages [51714385960](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51714385960) は成功、対象 f5c53cc。手順は細分化のみで、既存式・係数・対照・仕様・親順序を変更しない。単位や保存則・構造的問題は停止し、必要時のみ高い思考量を推奨。即時モードでの成功を保証しない。


### A01 局所契約調査完了
[調査記録](DEVELOPMENT-STATE.md#a01-局所モデル契約調査2026-12-25)。次A02、既存水モデル単体回帰。統合採否未決、既存数式変更なし。


A02: 旧130年水循環fixtureと保存結果確認済み。新規回帰未実行、次は短縮fixture再試験。詳細は DEVELOPMENT-STATE.md。


A02: 10年水回帰CI実装、結果待ち。詳細 DEVELOPMENT-STATE.md。既存数式変更なし。


A02回帰CI51716519723成功、原データ保存・索引修正。次A03は索引CI確認後。


A02完了。A03既存root-carbon回帰拡張、CI待ち。詳細 DEVELOPMENT-STATE.md。


A03回帰CI51717048956成功、原データ保存。次A04植生再生・世代交代。詳細 DEVELOPMENT-STATE.md。


A04既存世代交代・乾物再生の単体回帰実装、CI待ち。詳細 DEVELOPMENT-STATE.md。


A04回帰CI51717411296成功、原データ保存。次A05微生物・有機物分解。詳細 DEVELOPMENT-STATE.md。


A05分解・微生物C対照・有限酸素単体CI実装、結果待ち。詳細 DEVELOPMENT-STATE.md。


A05単体CI51717732108成功・原データ保存。C対照の干ばつ後残存有機物14.16%刻み差未達を保持。次A06接続設計、正式採用前収束検証。


A06接続契約調査：固定組成rootCarbonと明示CNP cohort非互換を確認。A06a既存統合fixture契約照合へ細分化。A07保留。詳細 DEVELOPMENT-STATE.md。


A06a旧統合fixture契約照合完了。外部C入力・酸素補充・水槽非互換を記録。A06b既存有限大気/水/明示植物統合候補調査。A07保留。


A06b既存25タイル有限CO2・閉鎖水接続を確認。A07a単一タイル水・明示植物接続へ条件付き進行。酸素外部境界、A05収束未達を保持。


A07a限定統合実装、CI待ち。外部酸素・降水境界、A05収束課題保持。詳細 DEVELOPMENT-STATE.md。


A07a CI51719376362成功・原データ保存。干ばつ後植生未回復、栄養還元未接続。次A07b。詳細 DEVELOPMENT-STATE.md。


A07b既存根アクセス・地下水吸収局所試験実装、CI待ち。詳細 DEVELOPMENT-STATE.md。


A07b CI51720080865成功、原データ evaluation/dawn-parameter-lab-v1/results/a07b-root-51720080865.json。12条件、最大水残差0mm。地下水深度別吸収・岩盤アクセス契約合格。根深と根Cの換算未校正、光合成接続未実施。次A07c既存根地下水吸収をA07a水台帳へ接続し、吸水と光固定の対応を対照比較。A05収束・有限酸素保留。


A07c限定統合実装。A07aを凍結対照に、rootGroundwaterUptakeを直接再利用。1km²地表5m基底0 sy.2、根深0/1/3m、通常/5年干ばつ、192/768刻み10年。吸水mmを地下水から控除、蒸散需要上限。光固定の湿潤率に地下水吸水/潜在蒸散を加える暫定adapter（上限1）、生理校正なし。根深固定、有限酸素・栄養還元未接続。A07a同様10秒予想15秒警告20秒停止。12条件CI待ち。既存核変更なし。


A07c CI51720421791・索引51720421913・Pages51720420804成功。原データ evaluation/dawn-parameter-lab-v1/results/a07c-ground-plant-51720421791.json。12条件578.434ms、CNP最大1.22125e-14、水1.61436e-11mm。768刻み根3m通常10年吸水70.9077mm、干ばつ年7まで0、年10 .0134097mm。地表5m、sy.2、根3mの到達閾値400mm、干ばつ前地下水も未到達。全根深で植物C同一（N/P成長制約もあり、吸水の生理効果未証明）。次A07d既存A07c対照を保持し初期地下水位浅い条件を追加、到達可能/不能、有限吸水、干ばつ中の固定・維持を比較。根深固定、光合成adapter未校正。A08保留。


A07d独立浅水位対照実装。A07c既存workflowを再利用し初期地下水100→800mm（地表5m、sy.2、初期水面深1m）だけ変更、呼吸累計追加。通常/5年干ばつ、根0/1/3m、192/768刻み、12条件、同じ保存則・計算予算。深根の干ばつ期間吸水・固定・維持比較、結果を強制しない。地下水貯留が帯容量1000mmを超える場合は既存aquiferのhead上限のみであり越流未接続の局所対照、結果評価時に確認。根深固定・光固定adapter暫定、栄養未接続。CI待ち。


A07d CI51721260586成功、原データ evaluation/dawn-parameter-lab-v1/results/a07d-shallow-ground-51721260586.json。12条件、CNP最大1.2212453270876722e-14、水最大2.3078428057488054e-11mm、年末地下水最大945.4762210976872mm。呼吸ログnullなら未計測として扱う。根深固定・光固定adapter暫定・越流未接続。次A08a既存分解・栄養循環契約の限定統合、A05収束未達と有限酸素を保持。年7/10詳細は原データ参照。


A08a局所栄養還元契約実装。既存necromassStep→growthBudgetStep→plantSurvivalStep。1年192/768刻み、wet/dry/noMicrobes/noUptake、8条件。微生物固定量・成長0・維持未接続の分解/植物吸収だけの対照。吸収要求N .001 P .0001 kg/m²/年、炭素費用各1は暫定。CNP閉鎖、wet正吸収成長、対照吸収0。有限酸素・微生物自律維持・A07水接続は次段、A05収束未達保持。予想10秒、20秒停止、外部25秒。既存核変更なし。CI待ち。


A08a CI51721662787成功、原データ evaluation/dawn-parameter-lab-v1/results/a08a-nutrient-51721662787.json。8条件、CNP最大3.7969627442180354e-14。湿潤のみ吸収・成長正、乾燥/微生物なし/吸収なしは吸収0。固定微生物量・維持なしの限定契約。次A08b既存autonomousSurvivalStepとgrowthBudgetStepの維持・成長接続、有限酸素台帳とA05収束未達保持。


A08b実装：既存necromass→autonomousSurvival→growthBudget→plantSurvivalを各1回。1年192/768刻み、湿潤/乾燥/微生物なし/酸素なし、8条件。活性・休眠微生物CNPと死骸を閉鎖台帳、有限微生物酸素消費台帳（植物呼吸酸素未接続、元素O閉鎖ではない）。乾燥は環境stress1・成長率0・加水分解0、維持反応は既存核通り。無酸素でも既存加水分解は起こり得る。吸収要求・費用暫定。既存核非変更、CI待ち、次は結果保存・収束評価。


A08b CI51722447504成功、原データ evaluation/dawn-parameter-lab-v1/results/a08b-microbial-51722447504.json。8条件、CNP最大3.7969627442180354e-14。湿潤で増殖・酸素消費・植物吸収、無酸素/微生物なし増殖0。次A08c A07水・光合成とA08b接続、植物酸素境界明示、収束評価。微生物酸素のみ有限、元素O閉鎖未達。


A08c局所統合実装：A07d水・地下水・光固定とA08b分解・微生物維持/成長・植物吸収を既存核で接続。10年通常/5年干ばつ、根0/3m、192/768刻み8条件。微生物湿潤は土壌水のみ、植物吸収は暫定m、微生物酸素初期1有限・植物酸素外部境界未接続。CNP・水・微生物酸素台帳。A08b活性微生物量粗/細差47.7%（細基準）、総量差0.02%、収束未達を保持し年次活性/休眠・吸収・固定・水を比較、必要なら刻み診断を先行。既存核非変更。CI待ち。


A08c CI51724577186成功、原データ evaluation/dawn-parameter-lab-v1/results/a08c-integrated-51724577186.json。8条件、CNP最大2.6645352591003757e-14、水最大2.148681232938543e-11mm。年10粗/細相対差 [{"arm":"normal","depth":0,"plant":0.00041045622877326337,"active":0.19919779710674368},{"arm":"normal","depth":3,"plant":0.00282902980548514,"active":0.0013726929789523218},{"arm":"drought","depth":0,"plant":0.0007130564150775739,"active":0.6981527678799531},{"arm":"drought","depth":3,"plant":0.0006058459518818912,"active":0.09838637595141334}]。CI成功は収束合格を意味しない。次A08d活性/休眠の刻み診断、固定予報horizon・反応順序・資源枯渇を比較しA09前に評価。植物酸素未接続、暫定吸収・光固定を保持。


A08d最小再現診断実装。A08b湿潤1年を固定、192/768/3072/12288刻み×予報期間1/12（既存）・1/48年（感度のみ）8条件。月次活性/休眠・可溶C・予報stress・維持不足・酸素を記録、細刻みを基準に5%暫定判定。予報期間変更を収束改善と混同しない。既存核非変更、10秒予算・20秒停止・25秒外部、A09保留。CI待ち。


A08d CI51725471337成功、原データ evaluation/dawn-parameter-lab-v1/results/a08d-convergence-51725471337.json。8条件、CNP最大9.747758156208874e-13。年末 [{"n":192,"h":0.08333333333333333,"active":0.010579087724147692,"dormant":0.009548085114613138},{"n":192,"h":0.020833333333333332,"active":0.01834905945539479,"dormant":0.0017770922661148626},{"n":768,"h":0.08333333333333333,"active":0.0071604033970516495,"dormant":0.012962780994720792},{"n":768,"h":0.020833333333333332,"active":0.010643910755425619,"dormant":0.009527290273471668},{"n":3072,"h":0.08333333333333333,"active":0.0063484896880855474,"dormant":0.013759069177978873},{"n":3072,"h":0.020833333333333332,"active":0.007187553649518913,"dormant":0.012939129216750243},{"n":12288,"h":0.08333333333333333,"active":0.0061694148287598834,"dormant":0.01393350687265352},{"n":12288,"h":0.020833333333333332,"active":0.00639093816073689,"dormant":0.013719211331059586}]。予報期間は感度のみ。次A08e既存維持・成長の反応順序と可溶C枯渇時の予報stress・維持不足の刻み依存を最小対照で診断、A09保留。


A08e実装：A08d湿潤1年・予報1/12年固定、192/768/3072/12288刻み×分解先行/後行/半刻み前後分割の12条件。維持・成長の順は固定、分解総時間dt、既存核非変更。月次活性/休眠・可溶C・stress・維持不足、CNP・酸素台帳。各方式の細刻み基準および方式間差を比較、5%暫定、粗刻み改善だけで採用しない。10秒予算20秒停止25秒外部。A09保留、CI待ち。


A08e CI51725796457成功、原データ evaluation/dawn-parameter-lab-v1/results/a08e-order-51725796457.json。年末 [{"n":192,"order":"before","active":0.010579087724147692,"dormant":0.009548085114613138,"err":6.661338147750939e-15,"elapsed":18.689061000000002},{"n":192,"order":"after","active":0.010751318869109329,"dormant":0.00924441220661919,"err":9.325873406851315e-15,"elapsed":30.297694},{"n":192,"order":"split","active":0.010530674010889345,"dormant":0.009575727169093481,"err":6.217248937900877e-15,"elapsed":47.556976000000006},{"n":768,"order":"before","active":0.0071604033970516495,"dormant":0.012962780994720792,"err":3.730349362740526e-14,"elapsed":99.82695},{"n":768,"order":"after","active":0.0072283762891879435,"dormant":0.01286344370048001,"err":3.2862601528904634e-14,"elapsed":141.656133},{"n":768,"order":"split","active":0.007155750028081087,"dormant":0.012962200082062789,"err":3.907985046680551e-14,"elapsed":183.28616},{"n":3072,"order":"before","active":0.0063484896880855474,"dormant":0.013759069177978873,"err":2.9753977059954195e-14,"elapsed":316.304265},{"n":3072,"order":"after","active":0.006365783452372237,"dormant":0.013734308092068034,"err":2.4424906541753444e-14,"elapsed":426.047669},{"n":3072,"order":"split","active":0.006350285690124022,"dormant":0.013756076170294819,"err":3.3084646133829665e-14,"elapsed":522.628225},{"n":12288,"order":"before","active":0.0061694148287598834,"dormant":0.01393350687265352,"err":9.654499422140361e-13,"elapsed":810.465621},{"n":12288,"order":"after","active":0.006173310936800096,"dormant":0.013927936092406498,"err":9.958700530887654e-13,"elapsed":1104.01138},{"n":12288,"order":"split","active":0.006169877774854692,"dormant":0.013932740543369692,"err":9.636735853746359e-13,"elapsed":1392.335548}]。反応順序比較は診断であり正式採用なし。次A08f資源枯渇時の局所サブステップ比較、固定予報期間、既存核非変更、A09保留。


A08f実装：A08d湿潤1年・予報1/12年・分解先行固定。192/768固定と適応、12288固定参照の5条件。可溶C<総微生物C×維持率0.2×予報1/12のとき外刻み内を12288/年へ細分化、全反応を同じdtで実行。暫定閾値、初期資源0も細分化、外刻み境界のみ判定。実ステップ数・時間・月次状態・CNP・酸素台帳、細刻み基準5%とステップ削減を比較。既存核非変更、10秒予算20秒停止25秒外部。A09保留、CI待ち。


A08f CI51726151771成功、原データ evaluation/dawn-parameter-lab-v1/results/a08f-adaptive-51726151771.json。年末 [{"n":192,"adaptive":false,"steps":192,"active":0.010579087724147692,"dormant":0.009548085114613138,"err":6.661338147750939e-15,"elapsed":17.540041000000002},{"n":192,"adaptive":true,"steps":4098,"active":0.006237353460950062,"dormant":0.013861246858981277,"err":9.481304630298837e-14,"elapsed":227.31232599999998},{"n":768,"adaptive":false,"steps":768,"active":0.0071604033970516495,"dormant":0.012962780994720792,"err":3.730349362740526e-14,"elapsed":267.755136},{"n":768,"adaptive":true,"steps":4503,"active":0.006177564775676091,"dormant":0.013924278154097707,"err":6.794564910705958e-14,"elapsed":440.57444499999997},{"n":12288,"adaptive":false,"steps":12288,"active":0.0061694148287598834,"dormant":0.01393350687265352,"err":9.654499422140361e-13,"elapsed":712.78271}]。細刻み比 [{"n":192,"adaptive":false,"active":0.7147635582602248,"dormant":0.3147392683063439,"steps":192},{"n":192,"adaptive":true,"active":0.01101216794070492,"dormant":0.005186060790917213,"steps":4098},{"n":768,"adaptive":false,"active":0.16062926481650863,"dormant":0.06966845366387375,"steps":768},{"n":768,"adaptive":true,"active":0.001321024301723872,"dormant":0.0006623399722812673,"steps":4503},{"n":12288,"adaptive":false,"active":0,"dormant":0,"steps":12288}]。次A08g統合10年で適応刻みを固定細刻み対照と比較、月次状態・乾燥/回復・計算予算を確認。局所結果のみで正式採用しない。A09保留。


A08g実装：A08c根3mの通常/5年干ばつ10年を固定、768適応（A08f閾値、細分12288）対12288固定、4条件。全水・生物反応同じサブdt、外刻み降雨固定（季節境界整合）。年次状態・実ステップ数・時間、CNP閾値1e-10（長期丸め蓄積を考慮、旧1e-12も実測報告）、水1e-7mm、酸素台帳1e-12。5%暫定精度と削減を比較。根0は次段階、植物酸素未接続。10秒予算15秒警告20秒停止25秒外部。既存核非変更、CI待ち。


## 2026-12-25 EC優先ロードマップ（ユーザー承認）
EC-01 独立補正核、EC-02 化学エネルギー台帳と軽量回帰、EC-03 10年局所EC有無比較・暫定初期状態保存、A12 19親/133子空間統合・道路C/F、457タイルと経済文明統合、完成後EC段階撤去100/50/10/0%。酸化可能な還元物質をエネルギー源とし、当面labileC酸化のみ、39,000 kJ/kg C・効率0.3暫定。酸素制約、CNP・水台帳維持、エネルギー使用は回収可能量以下、余剰散逸。全熱力学収支ではなく簡易自由エネルギー台帳。追加反応・実際の補正仕事への接続・校正は後続。EC-02核実装済、CI未検証。既存A11b非EC対照保持。公開ゲーム未変更。


## 2026-12-25 EC設計改訂（現行優先）
[EC詳細ロードマップ](ROADMAP-EC.md) を新しい正式設計・接続監査・実行カードの原典とする。ECは有限在庫を持つ独立の回収・処理・返却装置。全保存対象の老廃物を登録可能にし、回収は蓄積量のsigmoid、処理は化学量論・実エネルギー需要比と既存共通資源配分、返却は受入不足/容量/媒体の制約。土壌・大気・水・地下水・有限海洋/降雨・風/堆積の既存機構に接続し、物質を無から生成/消滅させない。H/O/S/Fe・生成水・全熱収支は未接続として段階化。EC-01〜03の旧実装は凍結対照、EC-04a〜05で局所再始動・機能完成→EC-06 2–5タイル実媒体→EC-07/A12 19親133子C/F→EC-08 25/6/24/457→EC-09 自然・文明・経済統合→EC-10 100/50/10/0%段階撤去。追加元素/媒体EC-Dを必要時に分割並行。親ロードマップのN/H/C/G、固定holdout、旧実験・精度課題は保持。新物理実装・校正は未実施。


## 2026-12-25 EC-06c 生物利用への接続
EC-06c1：EC→生物接続。EC-06b洪水CI [51748440814](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748440814) 成功、8条件、最大残差1.4211e-14、44.08ms。索引CI [51748441005](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748441005) 失敗は新洪水workflowの未登録（実験失敗ではない）なので索引修正。基準HEAD 6c5d275e25dc8e8015a676a808bd7ddd209dba92。
- ソース監査：ecSpeciesのcollectibleは現時点でlabileCのみ。deadC/N/P直接回収やN/P生成は未実装。processECはlabileC酸化→CO2のみ。returnECはCO2/NH4/NO3/PO4を受け入れる。EC-05aはCO2だけ返却、shared growthBudgetStepにはNH4/NO3/PO4の植物吸収と微生物資源競争が既存。リンの吸着・脱着・風化（phosphorusStep）、炭素/酸素費用付き溶解、既存窒素変換もあり、新数理核は不要。既存洪水/風食は土壌質量＋deadCNPを移送、鉱物/吸着Pは未移送。自然粒子とEC生成物の直接同一視は禁止。
- 第一カードは [fixture](evaluation/dawn-parameter-lab-v1/ec-bio-uptake.mjs) でreturnEC→同一shared resources→growthBudgetStepを直接接続（既存kernel・係数不変）。1m²、1年192等刻み、決定論、閉CNP・酸素消費台帳、合成EC生成物のみ、post-maintenance条件（維持反応自身は対象外）、植物吸収費用/O2制約あり、直接吸収のnull対照。EC off/on×7条件＝14（空、NH4、NO3、両方、Pなし、Nなし、O2なし）、1e-10基準、3秒目標、4.5秒診断、6秒停止。ローカルNode実行成功: CNP最大2.22e-16、O2台帳最大2.74e-15 kg/m²、184.47ms。NH4+Pで微生物C成長0.000541272、植物NH4吸収0.009762674、P吸収0.001886354。NO3のみのN供給では植物NO3吸収0.009816801、微生物成長ゼロ（このdecomposer核はNH4を要求）。無酸素/EC offで吸収・成長ゼロ。N/P個別貯蔵は全植物の成長を示さない。専用CI/索引再CI待ち、公開ゲーム変更なし。
- 次 EC-06c2：溶存P↔吸着P/鉱物Pの既存phosphorusStepとshared phosphate台帳接続を局所対照で確認（同じ初期総P、吸着/脱着/風化on/off、二重計上なし）。c3：有限大気CO2→光合成、c4：既存自然分解によるN/P可用化と水輸送後の生物利用、必要時のみN/P生成の反応・費用契約（未定義はEC内部保留、無償生成禁止）。c5：風/洪水の鉱物・吸着Pの実輸送不足を必要性とともに検証、土壌stock二重計上禁止。各ゲート合格後EC-07、C/F/19親133子/457・固定holdout保持。


## EC-07chem-14（2026-12-25）
ユーザー承認の開放エネルギー・代謝水・局所反応保存則は [WORK-INSTRUCTIONS.md](WORK-INSTRUCTIONS.md) と [ROADMAP-EC.md](ROADMAP-EC.md) を参照。14a共通酸化契約を局所検証、14b逆光合成と基質所有権→体水/EC・微生物水接続→元のEC空間/道路ゲートへ戻る。19親133子・457・凍結対照・既存気候は不変。


EC-07chem-16: 15c CI51762878612/index51762878610 success. User requests chemistry audit before spatial expansion. See CHEMISTRY-AUDIT.md for inspected kernels, gaps and ordered 16a–g gates. Pause 19/133 chemical integration until active reaction and physical water ownership gates pass; preserve prior controls. Audit is scoped, historical call-site inventory pending. Next 16a species/units/charge/proton contract, then nitrification. No numerical changes.

EC-07chem-16b: base `6ef1f2376d08fa7140235ccb7c64b3b75446011f`, 16a index [51763379602](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51763379602) success. Search nitrification/nitrogen/maintenance, EC-RECYCLE/MIC-CNP; existing maintenancePathways (historical [51487375369](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51487375369), ece25d84427f961568b87e4ddefd5074f832292c), maintenanceCommunityStep (blob 56e000f5), nitrogenSpeciesStep (d3b9a348), nitrifierStep (18dbf16f). The last two retain legacy N-only transfer and rounded O2/growth kinetics respectively. Reuse pathway species mapping and allocateResources in opt-in [nitrificationChemistryStep](engine/src/models/dawn-lab-nitrification-chemistry.mjs); no new kinetics, no changes to legacy kernels. Requested kg N converted to mol, simultaneous finite pre-step NH4/NO2/O2 allocation; exact chemistry coefficients, molecular water added once to local water, signed acid-equivalent boundary ledger (not pH). No within-step nitrite reuse. No energy/ATP yield or physical water routing claim. [Fixture](evaluation/dawn-parameter-lab-v1/nitrification-chemistry-local.mjs): deterministic single compartment pulse, NH4/NO2 0/1/3 mol, O2 0/.25/2/8 mol, demands 0/1/4 mol N, fixed nitrate/water/acid boundary, 324 factorial + 4 staged/shared/limited cases; analytical extent, N/H/O/charge closure (mol, tolerance 1e-10), nonnegative, input unchanged, zero flux, order invariance, legacy rounded-kernel regression and malformed inputs. 3s target/4.5s diagnostic/6s stop; local 328 cases success, max residual 3.552713678800501e-15 mol, 26.08ms, heap 9938720 B. CI pending; no public game change. Next 16c explicit CH2O denitrification and prescribed proton/buffer boundary after CI; 16d–g, 19/133, fixed C/F controls and historical inventory remain pending.

EC-07chem-16d-14d (4/10 provisional): implemented isolated opt-in [carbonSkeletonSynthesisStep](engine/src/models/dawn-lab-carbon-skeleton-synthesis.mjs) per 14c, base fdcc3dedd7d568730cd9d67519d3c319c4a850f7; 14c index CI [51864139133](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51864139133) success. Reuses allocateResources (ff5a70b8) and carbohydrate.waterPerC (9b6b14db), compatible stocks with assimilation (4ed6853a); prebounds demand to finite fuel, water, work and both equivalent capacity headrooms, then coupled allocation. Explicit positive work cost/capacity required, signed acid diagnostic increment only, no second proton stock, no energy credit. No-synthesis null (zero demand) preserved; 5-C alternative analysis only. Local Node smoke: 3 checks passed (electron capacity-limited extent and C/work/acid balance, zero demand, invalid negative capacity); input unchanged. Not a dedicated conservation/edge-case regression yet. CI and Pages pending; no public game code or production/spatial integration changed. Next 14e dedicated deterministic analytical extent, zero stocks, saturation, invalid/nonfinite, C/H/O/charge/work conservation, immutability, no-synthesis reference and staged assimilation debit checks; 1e-10 mol tolerance, 3s target/4.5s diagnosis/6s stop; then 14f biomass contract. Upper hierarchy denominators remain unaudited.

EC-07chem-16d-14e (5/10 provisional): dedicated [fixture](evaluation/dawn-parameter-lab-v1/carbon-skeleton-synthesis-local.mjs) and [CI](.github/workflows/carbon-skeleton-synthesis-local.yml), tested locally against 73140f921ab02f7d5d521193f1bdf0d642aa50e3; preceding 14d CI at recheck: 13/14 successful, numerical engine 51864565138 in progress, integrity [51864565203](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51864565203) and coupled assimilation [51864565257](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51864565257) success; no Pages run observed for 14d push. Reuse 14d skeleton (95dc2eed), assimilation (4ed6853a) and allocator (ff5a70b8); prior local assimilation fixture d395f4dc pattern, no new reaction model. Deterministic one-compartment reference: independent analytic extent min and demand-zero null, 1458 factorial fuel/water/work/electron/proton/demand/signed acid cases; 81 staged synthesis cases plus 81 assimilation cases (NH4/NH3/work/demand), 2 saturation/depletion checks, 49 invalid stock/options cases; 1671 checks. Compare actual C/H/O/N/charge totals with explicit equivalents, acid diagnostic separately, finite capacity, exact once-only work debit, nonnegative, immutable state, zero flux. No organic C duplication. Acceptance 1e-10 mol and 1e-10 kJ; target 3s, diagnostic stop at 4.5s with progress, external 6s timeout. Local Node actual {"cases":1671,"maxResidualMol":1.4210854715202004e-14,"maxWorkResidualKJ":1.4432899320127035e-15,"elapsedMs":38.814762,"heapBytes":9893824}; all passed. Dedicated CI pending; no production code, public game or spatial change, no ATP/pH/thermodynamic or observation calibration. Next 14f biomass transfer contract after dedicated CI evidence. Upper hierarchy denominators remain unaudited; EC-07 7/10 and 16d 4/7 are positions, not completed stages.

EC-07chem-16d-14e CI verified (5/10 provisional): tested e1d78741c6622e0b9a687e398d365c80460f477d; dedicated [CI 51865021529/job 160348612151](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51865021529/job/160348612151) success, 2026-12-25T23:35:03.3637853Z {"cases":1671,"maxResidualMol":1.4210854715202004e-14,"maxWorkResidualKJ":1.4432899320127035e-15,"elapsedMs":29.897326,"heapBytes":5417280}; model library integrity [51865021511](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51865021511) success. Local and CI residuals agree; target 3s satisfied. No Pages deployment in matching push runs (test/docs only; no public game change, public deployment unverified). No changes to production code or numerical coefficients. Next 14f explicit organic N product -> biomass transfer contract and ownership (finite C/N/P/work, no duplicate legacy nitrate credit; molecular H/O boundary unresolved until contract). 14g–j and 16e–g, production and 19/133 C/F spatial test remain.


EC-07chem-16d-14f (6/10 provisional): biomass transfer contract, base 7fff428ed8ed4cda6876ca90c0600bbfdca66e21; 14e dedicated CI [51865021529](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51865021529) and latest record integrity [51865111610](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51865111610) success. Reuse assimilation (4ed6853a), growth budget (a5adeb72) and allocateResources (ff5a70b8). Catalog and prior 14b source audit show bulk CNP growth, not a molecular biomass transfer; historical inventory not exhaustive. Adopt the minimum closed reference: transfer intact neutral glutamic-acid equivalents C5H9NO4 from organicN to a separately owned biomass precursor compartment, not protein polymerization or complete living biomass. Per mol transfer debit organicN .014007 kg N (its associated C is 5*.012011 kg C, derived, not a second stock); credit biomassOrganicN by the same N and derive its associated C/H/O from the identical formula. No reaction water, protons, electrons or acid ledger change; no claim of peptide synthesis. Couple finite phosphateP (kg elemental P) to biomassAssociatedP by a caller-specified positive finite kg P/mol transfer; this is intact phosphate sequestration with unchanged chemical identity and protonation on both sides, not covalent incorporation; H/O/charge cancel across the transfer. Require positive finite work cost kJ/mol; debit work once, report dissipated work as boundary ledger, not ATP or heat calibration. Extent=min(demandMol, organicN/.014007, phosphateP/pPerMol, workKJ/costKJPerMol); use allocateResources with finite pre-step stocks. Demand zero frozen null. No extra fuelC or skeletonC debit, no direct mineral N credit, no duplicate legacy guild/plant growth; explicit molecular precursor ledger cannot be mapped to legacy C:N:P=1:.1:.01 without a later balanced composition adapter (glutamate N/C approximately .2332). Legacy kernels remain unchanged. Alternative peptide repeat C5H7NO3 + H2O is deferred because terminal groups, polymer length and actual protein composition are unspecified; do not claim molecular closure of full biomass. 14g isolated opt-in transfer kernel; 14h deterministic extent, depletion, invalid inputs, C/H/N/O/P/charge and work ledger, immutability and null tests, tolerance 1e-10 mol/kJ, target 3s/4.5s diagnosis/6s stop; 14i staged ownership and 14j evaluation remain. No numerical implementation, test or deployment in this design card; production and spatial gates remain paused.


EC-07chem-16d-14g (7/10 provisional): isolated opt-in [biomassPrecursorTransferStep](engine/src/models/dawn-lab-biomass-precursor-transfer.mjs) implemented per 14f, base ced52489f111763f9f6219e5ea4c577585336d3a; 14f integrity CI [51865274278](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51865274278) success. Reuse allocateResources (ff5a70b8), prior 14f audit and assimilation (4ed6853a). Explicit finite organicN, phosphateP and workKJ, positive caller-specified P/work costs, prebounded extent, transfer to biomassOrganicN/biomassAssociatedP, associated C diagnostic only, no extra water/proton/electron/fuel/skeleton debit. Unchanged legacy and production code; no peptide synthesis or full biomass composition claim. Local execution not performed; CI pending. Next 14h deterministic conservation and constraint tests per 14f (3s target/4.5s diagnosis/6s stop); 14i ownership and 14j evaluation remain. Pages not verified.


EC-07chem-16d-14h: preliminary deterministic grid 256 cases passed in isolated JS, maximum mixed-unit residual 1.3375464796565658e-14; tolerance 1e-10. Source 502bee1a491c294335f9029a515be44f64f11e5c. Tests cover extent, C/H/N/O/P, work, unchanged water/equivalents and immutability. Invalid inputs, dedicated CI and charge contract review remain; 14h not complete. Next resume 14h.


EC-07chem-16d-14h: extended local JS grid 256 cases and 31 invalid-input cases passed; max mixed-unit residual 1.3375464796565658e-14. Intact phosphate charge states -1/-2/-3 conserved by identical species transfer; no claim of pH calibration. Null and exact transfer checked. Base fb4b823a1eed3894d966380ff652392423bed424; prior integrity CI 51866084988 success. Dedicated CI pending; next verify CI then 14i staged ownership. No production changes; Pages unverified.


EC-07chem-16d-14i (9/10 provisional): staged ownership regression registered at scripts/test-chemistry-staged-ownership.mjs. Base 89d467c42ee09dafd3c0c89b81c7a5156567063e; 14h dedicated CI 51866249072 and integrity 51866249095 success. Reuse existing skeleton, assimilation and precursor kernels by direct imports; no new model. Deterministic 243 cases: fuel/N/work/P limitation and NH4/NH3/mixed, stagewise C/H/O/N/P and charge ledger, work debit once, water/fuel/skeleton unchanged on transfer, nonnegative. Identical phosphate species charge cancels; acid diagnostic not extra proton stock. Prior isolated JS 243 passed max 4.44e-16; actual module CI pending. Tolerance 1e-10, target 3s, diagnosis 4.5s, stop 6s. Next confirm CI then 14j evaluation. Production unchanged, Pages unverified.


EC-07chem-16d-14j (10/10 provisional): local staged ownership gate accepted, base a16e8a9c424fca0efb96c34a9f130d4ba1635c62, dedicated CI 51866635376 success. 243 deterministic conditions registered; previous isolated JS max residual 4.44e-16, actual CI log residual not retrieved. 14h CI 51866249072 success. Accept only intact glutamate/phosphate precursor transfer and shared finite work/equivalent ledger, not protein synthesis, thermodynamic or ecological calibration. Remaining: finite donor gating and equivalent storage, work/buffer ownership, mineral/substrate ownership (16e), physical water coupling (16f), sustained local balance before spatial 16g and fixed C/F 19/133 drought. Next audit 16e dependencies and split microcards before implementation. No production changes or Pages verification.


EC-07chem-16e-01 (1/6 provisional): scoped substrate/mineral audit, base 58c0096819b61ba0a5cb7d91bdbcc9127d9ad3c8; 14j integrity CI 51866789854 success. Search carbohydrate/lipid/protein/organic pools/phosphorus/mineral/rock redox, catalog MIC-CNP and PLANT-CNP. Prior source inspection: carbon-oxidation explicit CH2O only; organic-pools transfers bulk C/N/P without molecular identity; phosphorusStep finite mineral/dissolved/sorbed/organic kg P/m², moisture-dependent annual rates and pre-step stocks, no mineral species or H/O/charge; nutrientCycleStep bulk live/organic/mineral N/P kg/m² with direct uptake and within-step release, not molecular assimilation. Historical local mineral CI 51673243560 success but drought recovery unmet. Reuse phosphorus elemental transfer as legacy control, do not infer molecular weathering or reinterpret generic C. Six provisional cards: 01 audit; 02 representative substrate composition; 03 reaction contracts and kernels/tests (split before implementation); 04 biomass composition adapter; 05 mineral P/rock redox quantitative bounds and deferral; 06 integrated evaluation. Donor/equivalent/work/buffer ownership remains explicit prerequisite; physical water 16f and spatial 16g paused. Next 02 composition design only. No model changes, no numerical test, Pages unverified.


EC-07chem-16e-02 (2/6 provisional): representative composition contract, base 99889c27920544ad5ad3affaebc20b9bbd1286e9, integrity CI 51867047560 success. Reuse explicit CH2O fuel and glutamate from 16d; organic-pools bulk CNP and phosphorus elemental transfer remain separate. Representative neutral glucose C6H12O6 (same CH2O per C, no duplicate stock), tripalmitin C51H98O6 (distinct explicit lipid stock), glutamic acid C5H9NO4 (existing organicN/biomassOrganicN ownership, not generic protein). Atomic masses C 12.011 H 1.008 O 15.9994 N 14.007 g/mol. For species with formula C_a H_b O_c N_d and stock kg elemental C, mol species=stock/(a*.012011); derive associated H/O/N from formula, do not independently credit them. For glutamate existing N-based stock is authoritative; no additional C stock. Protein requires specified amino acid mixture and peptide bond count, subtract one H2O per bond; defer until composition and terminal groups defined. Lipid representative is not all lipids; no arbitrary partition of generic labileC. Future oxidation contracts must explicitly specify nitrogen products and charge, oxygen and water, finite energy and substrate ownership; no reaction or energy yield claimed here. Next 03a reaction stoichiometry design, split 03 before coding. No production or numerical changes; Pages unverified.


EC-07chem-16e-03a (3/6 provisional, subcard a): oxidation stoichiometry contract, base c1609fbb621f1ba2e9f37f712e5aabba8bdba9ae; integrity CI 51867130141 success. Reuse carbon-oxidation CH2O and allocateResources, no duplicate glucose pool. Neutral glucose C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O; tripalmitin C51H98O6 + 72.5 O2 -> 51 CO2 + 49 H2O. Per kg elemental lipid C, O2=72.5*0.0319988/(51*.012011), water=49*.0180154/(51*.012011); CO2 credit kg C equals consumed lipidC. Finite oxygen and lipid stocks, no generic C conversion. Glutamic acid C5H9NO4 + 4.5 O2 -> 5 CO2 + 3 H2O + NH3 (neutral ammonia boundary); alternative NH4+ requires explicit H+ debit. Existing organicN is authoritative N stock, associated C derived; no duplicate carbon debit. No universal protein reaction, urea or pH calibration. Work yield requires explicit finite calibrated or sensitivity parameter, not carbohydrate default; no automatic ATP or work credit. Next 03b lipid kernel, 03c local regression, 03d glutamate oxidation design/implementation split as needed, 03e shared oxygen and ownership regression. No production code or numerical tests here; Pages unverified.


EC-07chem-16e-03b: isolated explicit tripalmitin oxidation kernel engine/src/models/dawn-lab-lipid-oxidation.mjs, base 7d2b197b00aeff5df26561d8887afeeb83ea77de, prior integrity CI 51867247299 success. Reuse allocateResources and carbon-oxidation stock conventions; lipidC kg elemental C, oxygen/water kg molecular, co2C kg C. No energy credit pending explicit yield contract. Isolated JS smoke 9 cases C closure/nonnegative oxygen passed; full H/O and dedicated CI next 03c. No production integration or Pages verification.


EC-07chem-16e-03c: isolated JS regression 192 conditions, maximum C/H/O mass residual 7.105427357601002e-15 kg, tolerance 1e-10 kg; finite oxygen and substrate, water yield, nonnegative. Target 3s; dedicated CI actual module import pending. Base 75a8c23614075fb28389bf6eabb80c8eedcecf49; prior CI 51890555576:null,51890555602:success,51890555641:success,51890555548:success,51890555549:success,51890555532:success,51890555607:success,51890555621:success,51890555529:success,51890555565:success,51890555525:success,51890555642:success,51890555580:success,51890555653:success,51890555616:cancelled. No energy credit, production or Pages change. Next verify dedicated CI before 03d.


EC-07chem-16e-03d1: glutamate oxidation design, base 724e39a1583f6d4be36db650a43173042735ea1c; lipid dedicated CI 51890828806 success. Search glutamate/organic nitrogen/oxidation/ammonia, EC-RECYCLE catalog; reuse organic nitrogen assimilation stock contract and allocator, lipid finite oxygen pattern. Neutral C5H9NO4 + 4.5 O2 -> 5 CO2 + 3 H2O + NH3. organicN kg elemental N authoritative; extent mol=min(demandMol,organicN/.014007,oxygen/(4.5*.0319988)); debit organicN, credit nh3N same kg N, co2C=5*.012011*extent, water=3*.0180154*extent. No separate carbon debit, no biomassOrganicN consumption, no NH4+ credit or acid ledger change, no energy credit pending explicit yield contract. NH3 is chemical stock not automatic volatilization; downstream speciation separate. Next 03d2 isolated kernel, 03d3 regression, then 03e shared oxygen. No production changes or Pages verification.


EC-07chem-16e-03d2: isolated glutamate oxidation engine/src/models/dawn-lab-glutamate-oxidation.mjs, base 8da14f7dd1d4eef000568c6ce478054209891d2b; previous CI 51890940939:null,51890940962:success. Reuse allocator and existing organicN/nh3N elemental kg N ownership, lipid oxidation pattern. Neutral glutamate only, no biomass precursor consumption, acid ledger unchanged, no energy credit. Isolated JS smoke 9 conditions N closure/nonnegative oxygen passed; dedicated CHON test next 03d3. Production unchanged, Pages unverified.


EC-07chem-16e-03d3: isolated JS CHON regression 192 cases, max residual 3.552713678800501e-15 kg, tolerance 1e-10; finite substrate/oxygen, water yield, unchanged acid and biomass precursor. Base e38ef9c1d62b0f24b2c0aa481df7c6e77180f919; actual module CI pending. Next verify CI then 03e shared oxygen. No energy or production integration; Pages unverified.


EC-07chem-16e-03e1: shared oxygen design, base 5f8f3dd1f02e2b5625b354fcf633040ef7d02088; glutamate dedicated CI 51891153725 success. Search EC-RECYCLE oxygen allocation oxidation, reuse allocateResources and three existing reaction kernels via thin adapter. Preallocate shared oxygen and each distinct substrate from same pre-step snapshot, using explicit stoichiometric demand and equal default weights; caller weights are sensitivity inputs not physiological calibration. Pass only allocated oxygen and matching extent to each isolated kernel; aggregate consumed oxygen once, return unused oxygen, add CO2/water once, NH3 only from glutamate. Preserve organicN authoritative N and separate lipidC/fuelC. Carbohydrate energy behavior must be preserved or explicitly isolated as diagnostic, never credit lipid/glutamate with carbohydrate yield. Compare ample oxygen to independent kernels and scarce oxygen to allocator reference; order permutation, zero demand, C/H/O/N, nonnegative, no duplicate energy. Next 03e2 adapter implementation after contract review, 03e3 regression. No production changes or Pages verification.


EC-07chem-16e-03e2: shared oxidation adapter engine/src/models/dawn-lab-shared-oxidation.mjs, base f65972a715f28f123894c8828f7ed009d280d950; prior CI 51891287025:success,51891287015:success,51891287036:success. Reuse allocator and three existing kernels, explicit finite pre-step oxygen, return unused allocation, aggregate products once. Carbohydrate energy only; lipid/glutamate yield pending. Isolated JS smoke 12 cases C closure and oxygen bounds pass; dedicated CHON and order regression next 03e3. No production or Pages verification.


EC-07chem-16e-03e3: isolated JS 216 CHON cases max 1.4210854715202004e-14 kg, tolerance 1e-10; equal/unequal weights, ample oxygen extent, allocation oxygen debit, nonnegative, carbohydrate energy closure. Order permutation and independent fairness reference not yet tested; next 03e4 after dedicated CI. Base f61837c97d4329618fefe45fbf48453537c9c94f. No production integration or Pages verification.


EC-07chem-16e-03e4: allocator permutation regression 180 cases max 0 kg oxygen; equal demands/equal weights analytical min(1,O2/3) reference passed. Base 8382abebb2d76d4b2e5cb3a53507ac19c7f5f636, shared oxidation dedicated CI 51891496556 success (216 CHON cases registered). Scope allocator order only, not physiological optimality. Dedicated expanded CI pending; next 16e-04 biomass composition adapter after success. No production/Pages changes.


EC-07chem-16e-04a: scoped biomass composition audit, base b550cef8b8783b6235d5b77432672f77d970a581; expanded shared oxidation CI 51891711312 success. Search biomass CNP, organic pools, growth budget, precursor, EC-RECYCLE/MIC-CNP/PLANT-CNP. Existing microbial growth budget uses bulk biomass C with N/P ratios; nutrient-cycle bulk elemental live/organic/mineral N/P; organic pools bulk CNP, no molecular identity. Precursor transfer owns biomassOrganicN as intact glutamate and biomassAssociatedP separately; neither is generic living protein. Reuse existing bulk models as frozen controls and explicit precursor ownership; no inferred molecular composition from CNP alone. Proposed adapter validates explicit molecular subpools against bulk elemental totals, residual CNP stays unclassified, H/O only for explicit species; no retroactive water/energy generation, no duplicate stocks. 04b design contract, 04c implementation, 04d local regression provisional. Protein polymerization and phosphate speciation deferred until explicit contract. No production changes or Pages verification.


EC-07chem-16e-04b: read-only biomass composition contract, base f092b81f3a3c6d0af976136acb91b4f5ab0d66d8. Reuse 16e-02 species formulas and 16d-14g precursor transfer (biomassOrganicN kg elemental N, biomassAssociatedP kg elemental P); prior 04a push four workflows success. Input bulk C/N/P kg elemental in one explicit common compartment and explicit disjoint subpools: carbohydrateC (CH2O per C), tripalmitinC (C51H98O6), biomassOrganicN (C5H9NO4), biomassAssociatedP (elemental P only). Missing composition means unclassified, not inferred. Convert using existing atomic masses; derive explicit C/H/O/N/P contributions, subtract CNP from bulk to obtain residual, reject nonfinite/negative inputs, overflow or excess beyond 1e-10 kg; tiny negative residual within tolerance reported as roundoff, not silently credited. H/O only for known species, no full biomass H/O claim. Output diagnostic partition only, never additive stocks or mutation; no reaction, water, work or charge flux. Bulk and subpool ownership must be explicitly reconciled by caller; no automatic merging of independent legacy compartments. Protein polymerization and phosphate molecular speciation deferred. Next 04c isolated adapter, 04d regression against zero/partial/exact/excess composition, immutable input and frozen bulk control; target 3s, diagnosis 4.5s, stop 6s. Documentation only; no production or Pages change.


EC-07chem-16e-04c: six micro-cards formally registered (04c is 3/4 within 04, provisional; 04 is 4/6 within 16e, provisional; 16e is 5/7 within 16a–g; EC-07 is 7/10 within EC). One card per turn.
- 04c-1 (1/6) source reconciliation — DONE (repository source/contract audit, no adapter implementation).
- 04c-2 (2/6) input validation — NEXT: isolated adapter shell, explicit common compartment and four disjoint named subpools; require finite nonnegative kg values, reject invalid/overflow, distinguish absent composition from inferred molecular identity.
- 04c-3 (3/6) elemental conversion — implement only the ratios reconciled below; check zero and one-unit references, no charge/water/work flux.
- 04c-4 (4/6) partition and residual — sum explicit CNP, subtract from bulk, reject excess >1e-10 kg, report signed tiny negative residual as roundoff; reject nonfinite intermediates.
- 04c-5 (5/6) diagnostic output and ownership — no additive stock, input immutability, no double counting; caller reconciles compartment/provenance. Minimal smoke check.
- 04c-6 (6/6) model library/catalog registration, document API and fixture/CI, verify matching runs. Then 04d dedicated zero/partial/exact/excess, immutable input and frozen bulk control regression (not replaced by 04c smoke).
04c-1 evidence, fixed base 6937048b0dc14bae31d9a7498de79f00a0de2e78: search MODEL-LIBRARY.md and model-library/catalog.json for biomass precursor, carbohydrate/lipid/glutamate oxidation, CNP/ownership; inspected CHEMISTRY-CONTRACT.md (16a, 16e-02, 16e-03a, 04b) and engine/src/models/dawn-lab-{carbon-oxidation,lipid-oxidation,glutamate-oxidation,biomass-precursor-transfer}.mjs. Prior matching push [library 51892196626](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892196626), [glutamate 51892196517](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892196517), [lipid 51892196587](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892196587), [shared oxidation 51892196505](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892196505) all success.
Atomic masses H=1.008, C=12.011, N=14.007, O=15.9994, P=30.973762 g/mol (multiply by 1e-3 for kg/mol). For x=carbohydrateC kg C, CH2O-equivalent gives H=x*2.016/12.011, O=x*15.9994/12.011, C=x. Carbon kernel's bound-H/O exports match. For y=tripalmitinC kg C, C51H98O6 gives H=y*98*1.008/(51*12.011), O=y*6*15.9994/(51*12.011), C=y; lipid kernel's 72.5 O2 and 49 H2O per molecule match atom counts. For z=biomassOrganicN kg N (intact neutral glutamic acid C5H9NO4, NOT peptide), C=z*5*12.011/14.007, H=z*9*1.008/14.007, O=z*4*15.9994/14.007, N=z. Glutamate kernel N=.014007, C=5*.012011, 4.5 O2 and 3 H2O plus NH3 per mol match atom counts; precursor transfer uses same N/C and separately transfers elemental P. For p=biomassAssociatedP kg P, P=p only; no H/O or phosphate molecular/charge assumption. Ratios are dimensionless kg element/kg stock; same common compartment and extensive kg, no implicit area conversion. Per 1 kg stock hand-calculated/JS arithmetic references: carbohydrate H=0.1678461410373824 O=1.3320622762467738; tripalmitin H=0.16126393942807332 O=0.15671320897020868; glutamate C=4.2874991075890625 H=0.6476761619190404 O=4.568972656528879. P identity. Reuse existing formula/units; do not invoke oxidation/transfer kernels for this diagnostic (would introduce state changes); keep all legacy models frozen. No inconsistency found within these explicit source contracts; this is repository source reconciliation, not an external scientific calibration or numerical adapter regression. No generic CNP composition inference, protein polymerization, phosphate speciation, production/spatial integration or Pages change. New documentation-push CI pending; verify matching runs before/at next gate. Local fixtures target 3s, diagnose at 4.5s, stop at 6s; 04c-1 is static source review only. Next 04c-2 (2/6).


EC-07chem-16e-04c-2 (2/6): isolated input validation implemented at engine/src/models/dawn-lab-biomass-composition.mjs, base e351c6d1a094fc654fcbd4f8b58d0cc4156368cc. Prior 04c-1 matching push CI [library 51892834641](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892834641), [glutamate 51892834619](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892834619), [lipid 51892834645](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892834645), [shared 51892834633](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51892834633) all success. Model-library/catalog query biomass precursor, oxidation, organic pools, CNP; use existing Number.isFinite(x)&&x>=0 stock validation pattern from precursor transfer and allocateResources; no physical allocator/reaction invoked. New thin read-only diagnostic boundary, not new chemical mechanism. API validateBiomassCompositionInput({compartmentId,unit:'kg',bulk:{C,N,P},subpools?:{carbohydrateC?,tripalmitinC?,biomassOrganicN?,biomassAssociatedP?}}). Single nonblank explicit compartment ID, kg elemental C/N/P, finite nonnegative JS numbers; rejects unknown fields, non-data fields, missing required bulk, wrong units/shape/types, inherited records, NaN and infinities; omitted subpool remains absent (unclassified), explicit zero remains zero; -0 normalized to 0. New detached records, no mutation; caller asserts disjoint provenance and same compartment, validator cannot independently certify physical ownership. Number.MAX_VALUE valid at the boundary; conversion/sum overflow rejection is mandatory in 04c-3/4, no arithmetic performed here. No conversion, partition, flux, stock credit, or production integration. Local deterministic fixture scripts/test-biomass-composition-input.mjs: 162 checks passed, elapsed 6.490894 ms, heap 7819032 B (Node 24); null/zero/partial masks, invalid numeric and shape/unit/ownership metadata, immutability including frozen input; target 3s, diagnosis 4.5s, timeout 6s. Dedicated workflow biomass-composition-input.yml registered, CI pending; model catalog provisional index updated now so the new source/test/workflow remain discoverable; final adapter registration/complete API/CI remains 04c-6. No public game modification, deployment unverified. Next 04c-3 elemental conversion and zero/unit references; 04c-4 excess/residual, 04c-5 ownership/output, 04c-6 final registration, then 04d regression.


## EC-07chem-16e-04R — energy-first composition and X (user approved 2026-12-26)
Contract revision 92268ce0efc2b0157acda46f8ef58682be04ebde; matching push CI all four success: library 51900370382, shared 51900370458, lipid 51900370379, glutamate 51900370457. Previous 04c-2 validator preserved; old 04c-3 onward suspended, not completed. Revised provisional six cards: R1 audit existing food-chain/EC ownership, transfer and return paths and library reuse; R2 source organism-specific wet/dry composition references; R3 constrained initialization, mass/element/energy ownership and infeasibility; R4 X conservative food-chain-first circulation, finite deficit-only supplementation and diagnostics; R5 isolated implementation in smaller cards; R6 conservation/regression and integration decision. X carries mass but no modeled recoverable metabolic energy; no known fuel hidden in X, no double counting, no constant fraction reset, no unbounded source. Observe dietary supply fraction, supplement amount, spatial accumulation and conservation before refining. Existing frozen controls unchanged. Current next R1; six cards provisional, implementation and tests not yet performed. Documentation only; no Pages change.


## 04R-1 bounded reuse audit checkpoint (2026-12-26)
Base 192586c57a636f549b49618a569b2305400afbfa; matching four CI success 51900724892, 51900724935, 51900724876, 51900724851. Inspected detached dawn-lab-herbivore (actual eaten by plant pool; N waste), predator (kills, edible fraction, carcass N), scavenger (carcass energy-proportional N uptake; not mass), organic-pools (CNP only), nutrient-cycle (N/P live/organic/mineral), ec-return (finite product stock, capacity, threshold/ceiling; allowlist CO2/NH4/NO3/PO4 only), resource-allocation (generic finite donor progressive fractional allocation), ec-bio-uptake fixture (synthetic N/P product). Reuse realized physical transfer fractions where ownership is explicit; never treat N or reference food energy as X mass. Reuse allocateResources for deficit-only supplementation; returnEC structure candidate, not directly X-compatible; do not oxidize X. Prior body-water move/death fixture 14h is a transfer precedent, not X proof. Audit remains bounded: inspect integrated road-layer feed/move/death and EC species registry before R1 closure. No code changes; next R1 continuation, R2 reference composition research thereafter. No Pages change.


## 04R-1 scoped audit closed; next 04R-2 (2026-12-26)
Base 9150122aaf5c4a6f61e62402f25fddc64c267f76; four push CI success 51900983734/51900983721/51900983703/51900983775. Direct source audit: evaluation/dawn-parameter-lab-v1/road-layer.mjs feed shares parent pre-step plant by bounded demand fraction; move uses pre-step donor snapshots and normalized outgoing fractions, legacy reserve fee transfers CNP to destination soil. road-guild.mjs react transfers prey body/reserve 70% to predator reserve, 30% carrion, natural death to carrion, scavenging to reserve. road-choice.mjs metabolism has starvation transfer to carrion and optional stoichiometric growth via allocateResources. X must follow realized physical transfers, not carbon-only oxidation, energy fee or fixed composition resets; reserve fee X handling requires separate physical loss contract. Existing ec-collection registry has only labileC collectible; X not registered, separate residual mass ledger required, no chemical processing. Accept reuse candidates for scoped R1 audit, not integrated X verification; R2 next: organism-specific wet/dry composition reference research, provenance and uncertainty. R1 complete as design audit only, R2 2/6 provisional. No code or Pages changes.


## 04R-2 reference gate closed (2026-12-26)
Cattle empty-body dataset Table 12, Animals 2022 12:3554 https://pmc.ncbi.nlm.nih.gov/articles/PMC9774178/ : N=101 records per component, wet mass mean (min–max) water 58.05 (45.50–73.40), fat 19.20 (2–33.50), protein 18.51 (14.08–24.06), ash 4.27 (1.45–6.55) percent. Mean sum 100.03, retain rounding; marginal ranges not joint feasible bounds. Grazing steer alternative Table 11 https://doi.org/10.1111/j.1740-0929.2005.00260.x : water 69.1, protein 20.3, fat 5.8, ash 4.7%, energy 7.27 MJ/kg; separate scenario, not mixed independent components. Cattle proxy for wild herbivores; earlier deer values unverified and excluded. Plant, carnivore and microbial checkpoints already recorded. R2 closed as reference research only, no calibrated species or molecular closure. R3 next constrained nonnegative initialization with known pools fixed, element/mass/energy ownership, infeasibility diagnostics; FIBER-01, ASH-01, NUCLEIC-01 deferred. No model or Pages changes.


## 2026-12-26 最新優先工程：ROAD-RETURN（ユーザー承認、暫定5回）
19親/133子の道路効果比較を最優先とし、04Rの詳細化は保存して一時停止。ROAD-RETURN-1 (1/5位置、0/5完了) 既存ROAD-02と固定C/F、資源・動物・循環資産の実ソース点検、最小接続仕様確定。2 既存集約CNP・植生・水・動物・循環の限定接続。3 単一タイル保存則・非負・持続性確認。4 19/133道路なし/C/Fの同条件比較。5 既存7配置の5年干ばつ・回復、移動量/費用/生体量/回復速度の結果保存・地理可視化・CI/Pages確認。各回で課題ID、限界、暫定対応、結果への影響、再検討条件を記録し、保存則違反・数値破綻・比較を無効にする問題のみ即時対応、他は保留して次へ。5回は目標であり未合格ゲートを飛ばさない。詳細分子化学、X、Ca、核酸、繊維、観測校正、高速化は保留。既存凍結対照を維持、道路外移動可、強制生存なし、計算予算1.5倍診断/2倍停止。集約モデルの実験であり全元素/化学閉鎖を主張しない。前回ba05595のCI 51909173365/51909173414/51909173456/51909173368 全成功。今回は方針登録のみ、実装・実験未着手、Pages変更なし。旧nextは履歴。


## ROAD-RETURN-1 完了（設計監査、1/5）
実ソース evaluation/dawn-parameter-lab-v1/road-{layer,guild,choice,renew,trunk,refine}.mjs を確認。geometry() は固定none/C/F、19/133、道路費0.65。既存runは renew→react→autonomous→metabolism の全接続済み。新規反応不要。次2/5は既存関数をimportする独立実験runnerのみ追加、移動返値cost/on/off、年次guild/plant/soil/carrion、親別分布、CNP残差を収集。既存dt=.25、10年対照、CNP絶対1e-10、非負-1e-12、各arm2秒/3秒診断/4秒停止。単一親試験は19/133形状を保持し他親・子の生物/土壌をゼロ化、移動なし、固定水。比較時は同一初期状態・水強制・係数で道路のみ変更。ROAD-LIM-01 固定水代理（飲水/水循環なし、乾燥は植生成長のみ、物理水導入時再検討）；02 集約土壌CNP再生・代謝返却（化学/光合成未接続、元素詳細統合時再検討）；03 道路割引と移動費は暫定（実測校正時再検討）；04 自律移動は局所食物スコア、長距離目的地なし（道路効果が弱い場合再検討）；05 長期平衡未確認（長期研究時再検討）。全て今回の比較の限界として保存、強制生存なし。旧ROAD-02d 10年実験CI51708574172、収束51710740741、資源51711773165を再利用根拠とする。前回139fcc7 push CI51909759606/51909759729/51909759636/51909759649全成功。今回は設計のみ、実験未実施、Pages変更なし。次ROAD-RETURN-2、2/5位置、1/5完了。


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


## ROAD-REPORT-1（1/3完了、暫定）
実験要約21件から同配置内効率・生体差・保存残差を算出し、分析契約と11保留課題を保存。CI51910649016 artifact 3件の存在確認、内容未展開。前回保存コミット4 CI全成功。次2/3はartifact取得または凍結コード再現照合で年次グラフ・分布図生成、3/3考察・Pages。物理モデル変更なし。


## ROAD-REPORT-2（2/3位置、1/3検証済み）
前回4 CI全成功。凍結runner再実行と元21要約全数値照合（ms除外、絶対1e-10）をゲートに、全域/乾燥域/非乾燥域年次資源・生体・備蓄・腐肉、移動費/on/off増分、効率、年次CNP残差、5時点共通尺度地図をHTML生成。元artifact展開ではなく再現データと明記。CI未確認、Pages未公開。次3/3考察・公開。物理変更なし。


## ROAD-REPORT-3（3/3実装、2/3検証済み）
前回6 CI全成功、51911451244 ROAD_REPORT_MATCHED 21 4508496。全要約照合済み図集をartifact保存。11保留課題の影響・再検討・優先順位と配置別効率図を日本語HTML docs/road-report.html に追加。詳細図集はCI artifactリンク（Pages本体に未配置）。物理変更なし。今回Pages/CI確認待ち。


## ROAD-DIAG-1（追加検証1/2、局所実測済・CI待ち）
前回HEAD b26e0f8374e631dacb0c10b52336c46268f4e9aa の8 check成功（Pages 51911722205含む）。質問①②の原因分離。独立診断 evaluation/dawn-parameter-lab-v1/road-drought-diagnostic.mjs は既存road-return/renew/react/metabolismを直接再利用し、19/133の親0のみ、移住なし、20年dt=.125、通常水10/恒常ゼロ/年2–7ゼロ→10 × 土壌返却可/不可の6条件。後者は新規代謝・腐肉分解由来CNPのみ隔離台帳へ移送、初期土壌・摂食・捕食・腐肉食は維持、詳細ECオフではない。各刻み摂食需要・実摂食・維持代謝支払い・植物再生・土壌返却を計測、非負・CNP（隔離含む）1e-10、既存runner対照の全21年親在庫照合1e-10、予算各2秒/3秒診断/4秒停止。決定論seed不要。局所結果: 6条件草食摂食3.2016943096/3.2016943096、全刻み充足率ほぼ100%、草食/肉食維持充足100%、腐肉食の最小維持比32.614%（初期等の一時的不足、干ばつ差なし）。全条件終値草食/肉食/腐肉食 .842596/.155284/.047302。通常・回復の植生C終値 8.874477→6.798306（返却なし）、恒常ゼロ 3.798306→3.798306。返却C 2.091541、N .209154、P .020915。CNP最大1.12e-13、各61–319ms（対照再実行含む）。既存植物在庫が需要を満たし、今回の弱い動物応答に再循環は必須でなかったが植物回復には寄与。ROAD-LIM-08をこの限定条件で解決。生体備蓄はC代理で真のエネルギーでなく、EC詳細化学・飲水・水保存は未接続、空間効果・長期一般化は未検証。年次全データ evaluation/dawn-parameter-lab-v1/results/road-drought-diagnostic-local.json。次ROAD-DIAG-2（2/2）：既存水資産・体水・貯水の契約を監査、最小水制約対照を独立検証。今回既存物理核不変、診断のみ、CI/Pages待ち。

## 2026-12-26 ROAD-OLD-COMP-2（比較検討 2/4）
前ROAD-DIAG-1 CI 51920381926、Pages 51920379850 成功確認。旧詳細局所モデル f235336460f55201f69400eb6f48183752611117 を固定、再帰気候下100年暖機、dt=1/1536。現行ROAD単一親・移動無しは既存初期値、dt=.125、水0/10。55年（5年干ばつ+50年回復）、再帰気候（5年毎の半年乾燥）/完全湿潤各々で追加干ばつ有無の4条件・両モデル。旧の50年時点草食6.5044747e-6 kgC/m²を旧CIと再現。55年の干ばつ/対照比（草食、肉食、腐肉食）：旧再帰1.6425%、ほぼ0%、ほぼ0%；旧完全湿潤3.6859%、ほぼ0%、2.6103%；現行両気候全て100%（全年度全動物差1e-10以内）。旧CNP最大4.56e-15（暖機含む）、現行2.31e-13、全8走非負、各2秒目標内。旧植生の乾燥時落葉及び湿度依存の摂食、維持負担・備蓄制約が異なるが単一要因の因果は未分離。水保存・飲水・詳細EC未接続。モデル間の単位、暖機状態、刻みの違いがあるため、各モデル内対照比のみ比較。現行の弱応答は空間移動なしでも成立し、旧の回復困難は再帰乾燥だけでは説明できない。年次状態（丸め12有効桁） results/road-old-local-comparison.json、全精度・旧フラックスCI artifact。既存核改変なし。
次：ROAD-OLD-COMP-3（3/4）旧・現行の摂食湿度係数、乾燥落葉、維持代謝・備蓄を独立感度試験で切り分ける。4/4で採否・既存水資産監査・ROAD-DIAG-2への接続を整理。比較段階は補助工程、親ロードマップ分母変更なし。
