# CIVITAS — 引継ぎ監査記録（2026-12-24〜25 JST）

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
ユーザー判断：単体の網羅試験数に比べ新知見が少ないため、軽量V1→機能群V2→研究V3、問題時VDへ移行。既存証拠と保留課題は削除しない。[開発指示](WORK-INSTRUCTIONS.md)。
CI起動条件監査（基準mainの7件）：lipid-oxidation.yml、shared-oxidation.yml、glutamate-oxidation.yml は全pushおよび手動起動で、無関係な文書・独立機能の更新でも3件起動する。numerical-engine.yml は engine/controller/codex/src/world 等、codex.yml は codex/**、model-library.yml はソース・索引・文書等、independent-war-continuation.yml は限定された関連パスのpushで起動し、各々手動起動も保持。独立WAR追加時のエンジン/Codex全回帰と化学3件について依存監査・重複計測後に絞り込みを検討。索引整合性/共通依存の回帰を維持する。削減効果は未実測、workflowの変更は未実施（今回の7件のみの監査で全workflow網羅ではない）。
基準main [6583b38](https://github.com/gohamanojapan-afk/civitas-world/commit/6583b38d80366a30524e071c8fb362e885426a37) の07d専用CI [52513563080](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52513563080)、索引52513562777、Codex52513562882、数値52513562841、化学52513562754/52513562799/52513562784 全7成功。07dの150条件1978項目、07cの72条件8659項目は単体/機能検証であり科学的妥当性の証明ではない。既存結果を保持。今回新規実験・モデル実装・公開なし。文書コミットのCIは起動後確認する。
現行再開位置：WAR-07e 鞍替え・従属連鎖・終戦（孫6/8位置、実装・専用CI済5/8、暫定、子WAR-07位置7/10、親分母未確定、全WAR完成0/10）。07e/07fは独立V1を基本とし、07hで関連機能の接続・必要な既存回帰・年境界と台帳などのV2をまとめる。V3は研究仮説・規模・予算を定め別途承認後。旧保留課題と正式採用済係数は維持。06以前・EC/ROAD/SM/Codex等の履歴・主軸・ゲート不変。今回の承認は検証運用のみで07e実装や本体接続を新規承認したものではない。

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

## 2026-12-29 WAR-03b-1 条件固定
ユーザー明示承認により独立較正のみ開始。[条件・検証記録](evaluation/independent-war-calibration/README.md)。540条件（較正360・未使用検証180、12家族=8+4、無援軍対照180）、一致重複0、旧990条件への一致0、2711項目合格、2回生成バイト一致（17.832/12.285ms）。戦闘実行0。条件分布・q・速度倍率は仮定、最低候補30件・3家族は暫定。固定表の採用・本体統合・WAR-07以降未承認。既存ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照・旧990条件不変。 70%下限・捕捉率・最低件数の暫定規則は詳細記録。機会分布/入力換算の観測較正は保留。旧G01〜10維持。

## 2026-12-29 WAR-03b較正の引継ぎ
[WAR較正計画 §38](roadmap-history/2026-12-29-independent-war-design.md#38-war-03b-距離係数較正計画2026-12-29-jst)。仮想ゲームの開戦候補における攻撃側勝率70%を目標に、整数距離表と判定閾値の候補を比較する。既存warJourney・保存結果を再利用し、実戦モデルの変更なし。新較正0/6、旧独立実験6/6済。今回の承認は計画記録・ロードマップ・コミット・CI確認のみ。既存モデル・実験コード・結果・固定係数・公開ゲームは変更しない。新実験着手・固定表の採用・外交接続・WAR-07〜10は未承認。主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。 70%の評価母集団・許容幅・最低件数・未決の扱い・距離参照位置・異質q・k/速度の較正・固定値採用は保留。旧990条件は未使用検証集合ではない。旧G01〜10維持。

## 2026-12-29 WAR独立小工程6/6 CI・Pages確認済
実装版 [fac5a0e](https://github.com/gohamanojapan-afk/civitas-world/commit/fac5a0e58bfac4db664073928c6bb56b1d4e5e86) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444291330)・[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444291484)・[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444289235)・化学3件、全6成功。専用job 162234707747の距離実験/成果物upload成功（war-distance artifact 18112376773）、Pages build/deploy/report成功。独立カード6/6ローカル・CI済。WAR全10工程完成0/10、固定距離表は未採用。新規開発停止、ユーザー判断待ち。今回の追記は結果保存のみ。

## 2026-12-29 WAR距離寄与の引継ぎ
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[結果・再現条件](evaluation/independent-war-distance/README.md)。2070走（990条件×2刻み＋45対照×2刻み）、25814項目合格、人口残差1.137e-13人、刻み差8.445e-9日/2.795e-8人/3.152e-11割合、514.567ms。旧283＋2430項目再実行合格。仮定k・q・速度、等重み条件、平均辺距離の抽象変換。候補は対照戦闘時間の残余割合、実参加時間割合と勝敗変化・損失差を区別。兵力換算の妥当性・観測較正・固定値採用は保留。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降と本体統合未承認。 旧G01〜10を維持。距離0〜1の同値は主力距離1の仮定に由来し、距離の基準・分布・速度・異質q・戦力換算・10超の外挿は未決。

## 2026-12-29 WAR係数感度の引継ぎ
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[感度試験](evaluation/independent-war-sensitivity/README.md)。対称解析基準と75条件×3刻みを照合。絶対k・速度を内部検証で較正したとは見なさない。条件付き距離寄与比較を次に行い、固定値採用は保留。旧G01〜10を維持。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降と本体統合未承認。

## 2026-12-29 WAR移動・帰還の引継ぎ
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[実験](evaluation/independent-war-journey/README.md)。§31の仮想逆転例を限定確認。往復同速・同経路、同時終結優先（計算時刻基準）・宣戦日に全動員は暫定。複数局地戦、出身喪失、捕虜、交易・経済周期接続、観測校正は未実装。旧G01〜10を保持。既存本体・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降/本体統合未承認。

## 2026-12-29 独立WAR個別撤退の引継ぎ
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[今回の実験](evaluation/independent-war-groups/README.md)。暫定同時未決、残存2/3閾値の生存者を軍事人口として保持。帰還/民間復員の所有権は次4/6、遅延援軍・同時到着境界は未検証。旧G01〜10の未解決は保存、既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07〜10と本体統合未承認。

## 2026-12-29 WAR-06dから実装段階へ
[WAR詳細記録 §33](roadmap-history/2026-12-29-independent-war-design.md#33-war-0406-独立実装開始ユーザー明示承認2026-12-29-jst)／[実験条件・結果](evaluation/independent-war-interval/README.md)。旧記録はすべて保存。今回04〜06のみ承認、固定qの区間試験ローカル合格。実際の撤退、開始/到着/帰還、異質部隊、同時イベント、kの独立較正はこれから。WAR-G01〜10の残課題、外部財/人口排他、旧M2/R2実行元、旧チャット原文欠落は保持。既存主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照は不変。WAR-07〜10および本体統合は未承認。旧停止点は歴史記録。

## 2026-12-29 WAR設計追加監査
[WAR再設計・交易/移住接続の決定記録](roadmap-history/2026-12-29-independent-war-design.md)。今回の会話の採用/暫定/保留、旧91/三財、貢納・三段階需給比交易・候補E逆変換・移住・戦闘・支援・降伏・将来の複数局地戦を記録。旧移住選択M2/R2とナイル457の出力、SM03/12/13・DC009e・既存市場/距離を基準82d6bafで発掘。旧移住実行元・刻み/overflow、S/M/需要/係数/速度・財と人口の台帳は未解決。旧チャット未回収部分は先行引継ぎのまま保持。独立WAR実装0/10、次01の設計限定。主軸、旧TECH/SIMPLE、凍結対照、実装・実験・公開に変更なし。


## 2026-12-29 旧「開発状況の確認」差分監査
[集落再設計・旧チャット復元監査](roadmap-history/2026-12-29-settlement-redesign-handoff.md)。監査基準HEAD dac291b5fe15f96e996cc0afc0144323f273cb90、TECH/TRADE停止点、SIMPLE-01差分、旧91変数台帳、正式なstate/roadmap/knowledge/model library/checkpointを照合。Libraryから旧スレッド原本図4件+比較全回答JSON1件をGit blob SHA一致で保存。検索回収したユーザー発言と助手提案を分離。三財設計の未コミット部分を記録したが旧チャット本文全体、発言全順序、未保存コード・CSV、基礎S/全幸福度式、集落→Pの決定は未取得/未確定。将来の戦争に繋がる抽象防衛の意向は保存、具体式は承認されていない。実装/新規実験/Pages変更なし。本体の通常進捗と独立系列を分け、復元不能箇所を捏造せず原文入手時の再監査対象とする。


## 2026-12-26: 04R進行順の再整理（暫定、最新）
ユーザー指示により詳細組成の検討を保存し、完成形優先へ。[生物モデル検討・完成形優先の記録](roadmap-history/2026-12-26-organism-model-checkpoint.md)。R1/R2は限定監査・原典参照のみ完了。次R3（3/6位置、2/6完了、暫定）は最小1タイル循環の既存資産・所有権・台帳の契約整理。R4 縦断プロトタイプ、R5 1タイル短期閉ループ/対照、R6 詳細化選別と空間統合復帰ゲート。旧多変数逆推定とFIBER-01/ASH-01/NUCLEIC-01/Ca鉱物・地質は保留し、既存対照・保存契約は不変。動物/植物/微生物の維持・構造・貯蔵、灰分/Ca、核酸、繊維/消化率の議論と留保を保存。前回HEAD b6aef9c46212682f817caa87adf882ab1a6d94e4 のpush CI 51907873546/51907873496/51907873527/51907873553 全成功を確認。今回文書のみ、新モデル・物理実験・Pages変更なし、今回CI未確認。旧next記載は履歴。


現行の再開位置は [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md)。以下の12/24当時の次工程は履歴として保存し、12/25の追補を適用する。

## 監査範囲と根拠
今回の対象はプロジェクトの継続性であり、モデルの追加実装や1,767件の意味的全件監査ではない。過去チャットの検索で取得できた発言（全文でない部分あり）、この継続チャット、GitHub main の再構成前HEAD [3bdaac4](https://github.com/gohamanojapan-afk/civitas-world/commit/3bdaac4c1b03af6567fc08837764ae35c6830428)、再帰tree 1,677エントリ、既存設計文書・ロードマップ・実験記録、選定CIの結果を照合した。過去チャット全メッセージを漏れなく閲覧できたという意味ではない。未確認は未確認として残す。

### 過去チャットから復元した要求（日本時間の日付にまたがるものは期間）
| 時期・内容 | 復元したユーザー指示/合意 |
|---|---|
| 12/1–3 CIVITAS基本設計、18モデル、Codex | 物理数理世界→法則→事件→状態変更→歴史、原典旧repoは変更せず新repoを使用。全18モデルの基本接続と実動プロトタイプを先行し全1,767適合検証は最終目標として残す。世界体制や文明形成は成立条件から創発、直接付与しない。 |
| 12/4 GEO開発 | GEO-01–09全実装・検証・登録。実地理・地形、気候/土壌/資源/流域、交通、計算地域、統合。現代参照値と歴史状態の区別。 |
| 12/21–22 Civitas開発状況確認、開発継続 | 早期に季節労働/出稼ぎ・輸送隊、四半期/月次在庫、食料A/B/Cの腐敗と加工・保存。卸売だけに固定せずspot/bilateral/forward。身の丈に合う連続設備投資。住宅改修、住宅街の品質・低価格、大家の利益と評価。家系Tier1/2各12、履歴と生存者/資産の保存、Tier3保留。 |
| 12/22–23 Dawn/干ばつの実例と検証 | 文明化以前の生態系の自律的な動的平衡を基準とする。特定人口・生物の存続を強制せず、砂漠の正常な低生産と劣化を区別。植物から草食/肉食、腐肉食/分解/土壌へ閉じた循環。5年干ばつ、回復年数と土壌変化、移動/有限面積での絶滅。詳細は ROADMAP-DAWN の承認節と実験記録。 |
| 12/23 自然史の拡張 | 固定現代観測気候の実験と、現代地理から自然世界を自由に時間発展させる実験を両立。詳細457・外部陸・海洋の区画の水相・熱収支、洪水、地下水履歴、蒸発・降水・移流・地質循環。水・塩資源/長期地質は将来構想。 |
| 12/24 W3-GV/微生物/植生 | 先行W3-GV選定24を固定、局所微生物と既存水・植生モデルの整合。シベリア/豪州holdout、豪州過大の診断。ナイル・サハラ主開発→全球検証→457統合。観測取得と機構開発を並行し、粗い長期近似から段階的に解像度を上げる。 |
| 報告ルール 12/24 | 問題→対策→期待→実行結果、解決済みと残課題、実装とCI検証の区別、コミットとCI直接リンク、継続判断（可能/条件付きなら継続ボタン、CI待ち推奨ならCIリンク）。ロードマップ更新。 |

併せて過去の要件索引 `CIVITAS_requirements_index.csv` の冒頭を確認（DS-01-001〜009、永久ID・名称履歴・状態管理・内部時間・計算間隔・暦・関係データ、name_match/semantic_pending）。索引全件は今回未監査であり、正式な18モデル/1,767件の根拠は旧repoの承認レジストリ（references/source.json、develop c33b627c09d8c448132af504b7f183193d99a16f）。過去のユーザー指示と過去の助手提案は区別する。整理ラベル・優先ゲート・本記録は今回の編集上の決定であり、過去になかった仕様を承認済みに変更するものではない。

## 引継ぎ欠落・分散の対照台帳
| 領域 | 旧資料・既存資産 | 直近の master に不足していた点と復帰先 |
|---|---|---|
| 全体設計/GEO | ARCHITECTURE, references/source.json, world/DESIGN-DECISIONS.md, world/GEOGRAPHY.md, engine/SM01〜18-COVERAGE.md, codex/CHECKPOINT.md | 元の8フェーズだけではプロトタイプの実行状態と全仕様残が不明。恒久地理・観測/歴史分離・適応地域/交通・全18/Codex/1767を master 1–4/G で保持。 |
| 地域境界 | NILE-SAHARA-SCOPE.md, world/scenarios/nile-sahara-{scope,release}-v2.json, evaluation/nile-sahara-control-v1 | 457と全球24の意味は別。203中外部6は除外（元197はナイル80/サハラ117、216は19連結の診断）。457包含260、1連結。旧経済20年対照・旧300年自然史を隔離。N0。 |
| W3水・閉鎖流域・洪水 | ROADMAP-DAWN 承認 Nested global water and energy 節、water-compartment-intervention, basin-network, floodplain-cycle, real-regional-ground, rain-network, compare-history-y6, wet-history map | 局所微生物の乾燥試験で代替されかけた。局所土壌/表面/地下水/湖/蒸散/降水、外部陸・海洋、上流ナイル境界、流域経路、洪水/サハラ湖/湿潤記憶、地下水水頭・毛管上昇、浸透/攪乱/回復/地形侵食, 熱・大気連成をN2/N5に復帰。 |
| 自然史の選択肢 | ROADMAP-DAWN Coupled ecology, soil and climate extension | 固定現代気候（基準/校正）と動的結合気候（人間なし）。降水の外部供給と再循環の二重計上禁止。緯度/季節日射、熱容量、海洋熱慣性、潜熱/放射/循環、既存保存台帳。N2/N5。 |
| 植物 | W3-43, plant-competition-real.mjs, real-regional-root/cnp/seasonal, global-water-budget-screen, root/vegetation/seed bank workflows | 既存5植物群、根吸水・種子/休眠/貯水・腐植・CNP、日射・光競争、根のコスト、成長/枯死、複数平衡。観測との比較や豪州問題は未解決。粗視化N1→N2→N3、Level 0–4で解像度向上。 |
| W3-48/49/50 CNP・気体 | decomposer-cycle, plant-decomposer, coupled-*, nitrogen-species, nitrifiers, phosphorus, oxygen*, atmosphere*, fixation*, rhizosphere-exchange-test 等 | 根圏/菌根・根の炭素供給、資源交換に必ず費用、複数株/化学種、酸素・N2/CO2/Ar・有限大気、リン鉱物/化学種、地下域・土壌/水化学、ガス/水/エネルギー収支。N3。 |
| W3-M01–09 | microbial-habitat/refugia/transport/eps, rhizosphere, global-biocrust, rock-redox/anaerobic/recycling | M01維持・休眠/分解、M02深部生息域、M03微生物・溶質移動、M04 EPS/土壌保水・浸透、M05根圏/菌根、M06biocrust、M07岩石・低エネルギー/Fe/S/H2、M08動物宿主（保留）、M09 457実装。統合部品の範囲は異なる。 |
| 動物・腐肉食・ detritus | ROADMAP-DAWN DC001–008、DC009h-7d-4*、evaluation/dawn-parameter-lab-v1/README.md、scavenger-*, herbivore-*, predator-* | 植生/微生物に集中して動物再導入が追跡されていなかった。草食/肉食/魚、死骸/落葉/糞、分解、低密度遭遇、有限個体絶滅・乾燥・移動・捕食者/被食者の変動、木質/根/種子を含む植物からのエネルギー・N/P収支をN4へ。 |
| 人類・前文明 | ROADMAP-DAWN DC009a–h, h-2〜h-7j, i/j, DC010–011 | 人間の食料・水・労働、狩猟/採集/魚、腐敗、負傷・死亡・出生、探索と私的知識、遠征・帰途コスト、現地解体→肉/皮/骨/角、乾燥→重量/腐敗低減、道具摩耗・設備の連続量、兼業/分業・比較。人間生態系への再接続 H1。農業・牧畜・余剰・財産・交換・税/治安 H2/3。 |
| 労働・経済・物流 | ROADMAP-NILE-SAHARA NS004–019, NILE-SAHARA-SECTOR-*.md, ROADMAP-269-404 A〜B | 生産と販売、在庫・時間・労働を同じ台帳で、価格/資金・出稼ぎ・運搬費・臨時隊・倉庫・投資・保守。需要に合わせた連続設備、遠隔地商人・地域間輸送費、食料A（鮮魚肉）/B（穀物）/C（保存食）例、作物/食料原料・塩/加工・腐敗。スポット/相対/長期契約（10年は会話上の例、固定要件にしない）。住宅性能・賃貸・区画・雇用。C1。 |
| 家系・資産・企業・金融・政治 | NS020–028, ROADMAP-269-404 C〜I, codex/CHECKPOINT.md | 家系Tier1 12家、Tier2 12家、Watchlist・Tier3なし、昇降格と引継ぎ・永久ID/財産保全（運用値は暫定）。個人商人・信用・企業・市場形成、税・政府要請・基金・公共財政、社会的使命、長期契約と世代継承プロジェクト、文化遺産/観光・党派・国家興亡。C2。 |
| 最終457/全球実装と公開 | ROADMAP-NILE-SAHARA NS029–036、ROADMAP-269-404、既存prototype/browser/Pages、WORK-INSTRUCTIONS | 地図＋時刻操作、因果・履歴表示、状態保存・再始動、長期run・性能、モバイルUI。C3/G。既存動作する全球プロトタイプと457経済対照を退行させない。 |
| 長期将来構想 | ROADMAP-DAWN Future research ideas, W3-13 portability | 工業/農業/地下水/含有水輸送の物理台帳、溶塩・岩塩、約1億年地質モデルで資源生成（鉱物・石油・石炭）、火星等の地形適用。別研究系列、現在の主開発の前提にしない。 |
| 開発方法 | 12/24会話、ROADMAP履歴 | Level 0年平均・解析的近似→年連成→季節→日→適応積分。初めから細部完成を待たず数百年蓄積を検討。観測系列を並行。保存/収束/実測・公開をそれぞれ明示。 |

## 今回GitHubでジョブ結果を再確認した代表CI
実行日時は各リンクのrun。これは以前の実装に対する成功であり、新しい粗視化モデル・全連成が検証されたという意味ではない。

| CI | 結果と対象 | 残る限界 |
|---|---|---|
| [51549594631](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51549594631) | success、観測監査（人工画素、MOD17デコード、6主開発のCMR） | 実観測0。HDF本体なし、credentialConfigured=false。 |
| [51548253815](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51548253815) | success、全球24 Audit、先行失敗51547276201をf548c30で在庫制約・診断修正 | 過大植生未解決。履歴記録384刻み/年 turnover 豪州 .0143117164 / アマゾン .0119506748 =119.76%、最大水/CNP保存誤差7.64e-14。モデル量であって観測値ではない。 |
| [51548714689](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51548714689) | success、実457由来のナイル6既存CNP連成基準 | 岩石代謝・複数微生物の新モデルとの接続未実施。 |
| [51545340799](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51545340799) | success、岩石微生物水分活性・乾燥/再給水局所試験 | awは境界条件で土壌水分活性の変換未校正。新モデル未統合。 |
| [51533362727](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51533362727) | success、既存実地理地下水 | 地下水/毛管上昇等の校正・統合は未完。 |
| [51336182303](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51336182303) | success、既存457湿潤履歴6年継続 | 過去のモデルでの継続性、新しい生態系の自然史ではない。 |
| [51441929038](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51441929038) | success、既存457五植物群 | 生物量観測校正・複数微生物/動物/気候との連成未完。 |

過去の記録から確認したが今回ジョブを再取得していない証跡（詳細は凍結元のROADMAP/ROADMAP-DAWN）：閉鎖H2循環 [51544947405](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51544947405)、水制限・刻み収束 [51545106488](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51545106488)、全球水 [51541917548](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51541917548)、biocrust適応積分 [51544239447](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51544239447)。全球旧100年・年50/100再開の成功記録 [48220547021](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/48220547021) はcodex/CHECKPOINTにある（銀行・企業ゼロの創発問題が残る）。Dawn旧300年×457、ナイル創始100（DC008）、DC009h-5の各CI/Pages、NS003の旧20年対照は各詳細文書で追跡。現在のCIの成功から古いモデル以外の完成を推定しない。

### 最新観測CIのログで確認した実データ取得の状態
対象6すべてがCMR metadata-onlyで、計5固有granule。
- hex:26948,26701 → h20v05 (G2600833912-LPCLOUD)
- hex:26433 → h20v06 (G2600833850-LPCLOUD)
- hex:95736 → h18v06 (G2600833925-LPCLOUD)
- hex:25515 → h19v06 (G2600833811-LPCLOUD)
- hex:26432 → h21v06 (G2600833826-LPCLOUD) とh20v06
NASA LP DAACの保護HDF URLが返ったが認証未設定のためダウンロード/画素比較は未実施。ログの人工半端画素/符号付きNPP/nodata/水域除外テストは成功。NPP raw -30000..32700 ×0.0001 kg C/m²/year、製品QC 0..100。砂漠fillをゼロと見なさない。LAIの年比較は日数加重、AGBは地上木質炭素（乾燥Mg/ha×0.1×暫定炭素率0.47）として全植物Cと区別。QC・抽出面積/有効割合（暫定80%）・被覆・年・陸域scopeを明示。観測値のないところでモデルの想定を実観測に換えない。

## 再開時の具体的な接続先と障害
- 主開発6: `evaluation/dawn-parameter-lab-v1/plant-competition-real.mjs` のnile-sampleモード、実457のnormal-history-y4-checkpoint.json、既存 `rainNetworkStep` と `coupledNutrientStep` から再利用。W3-GV代表との重複2のみは設計上別の役割。IDs変更禁止。
- 全球24: `global-validation-sample.mjs`, `global-water-budget-screen.mjs`, `global-biocrust-{screen,refinement,benchmark}.mjs`。holdoutの係数は事前固定。豪州の炭素過大を「CI通過」で解消扱いしない。観測値なしの現段階では相対的なモデル問題。
- 既存457 CNPは kg element/m²、年刻み等、新rocks系は mol/m² と日。化学種、分子量、面積、時刻、CO2境界・水/熱/電子供与体・受容体の変換と同時制約を定義してから一つの台帳に統合。直接足さない。既存5植物群や根の深さ・養分競争、種子・休眠を破棄しない。
- W3-48の地域グラフ履歴: 457ノード、1,255辺、飽和パルスで伝導可能だが河川ルーティングは未実施。流域・岩石組成の欠測がある。旧初期地下水を実測または自然史の成果と誤認しない。W3-42g/hの初期在庫差（毛管移動約86.75万/78.18億 m³）はモデル上の仮定に依存。
- 環境境界は固定気候/動的気候の二方式。5年間のゼロ水供給の既存極端対照を保持、降水ゼロ・半減とナイル上流境界・既存水ストックを混同しない。水系の有限ドナー、N/P在庫、種間資源競合、潜熱、太陽外部/化学エネルギーを計上。詳細過程はLevel 0の仮定として明示し、保存を犠牲にせず後で精密化する。
- 旧Dawnの初期100人は暫定集約単位。自然系を更新してからの基準人口・狩猟・食料・運搬・労働への物理換算を再検証。既存食材区分と設備能力は数値契約を吟味。広いモデルでの平衡は強制しない。
- 旧経済NS004/005は隔離fixture中心、実季節・市場・全資源の同時予約や年度統合に残りあり。地域全体で実際の賃金、移動、帰還、供給、資産・企業の利益を確かめる。ROADMAP-269-404は詳細提案を残し、未実装と既存コードの再監査後に再開。
- 原典1,767件の世界法則・数理モデル・データ層・履歴/Observerを全部実現できたとは判定しない。旧仕様は変更しない。

## 永続的な引継ぎルール
ROADMAP.mdを最初に読む。そこから分野別詳細ROADMAPと今回の監査を読み、HEAD・CI・関連checkpointを照合する。過去の「CI待ち」表記は歴史記録として残っていても、後続の結果が最新ならそれを採用する。各作業後、完了させた項目の範囲、残る不具合・保留・次ゲート、証跡リンクをmasterまたは詳細文書に追記。大きな方針転換や見落としを補う際はここに根拠と変更履歴を記す。実行モデルの変更時は従来のCI/Pages確認を維持。文書更新のみで全機能完了・CI/Pages公開としない。

【12/24時点の次工程・履歴】次回の実装開始は **N1 Level 0植生の粗い長期蓄積モデル**。6タイルから、全球24・holdout比較、既存457へ段階的に広げる。観測の取得は並行し、未実装の水・気候・土壌・微生物・動物・人類・経済を別の領域として残す。新しいチャットでも優先順位を復元できるようにする。


## 2026-12-25 継続性の差分監査
対象main [bc8cd2e](https://github.com/gohamanojapan-afk/civitas-world/commit/bc8cd2e7e8c0825de31f00b31ddf0320c1eeaae0)、再帰tree 1,742エントリ（truncated=false）、最新30コミット・直近25 Runs、既存WORK-INSTRUCTIONS/ROADMAP/ROADMAP-DAWN/ROADMAP-NILE-SAHARA/ROADMAP-269-404/ROADMAP-HANDOFF/DEVELOPMENT-KNOWLEDGE、原典参照/設計/分野別checkpointを照合。既存の全履歴は保持。過去チャットは検索で取得できた部分のみ照合し、全文や1,767件の意味監査を実施したとはしない。旧repoへの変更なし。

| 発見した欠落・不整合 | 対応・根拠 |
|---|---|
| README/旧引継ぎのN1再開指示、巨大WORK-CHECKPOINTのDC009h-7d-4c-2、engine/codexの旧統合進捗が混在。 | 最新はN4/U4 ECO-MOVE-02。小型 [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md) を新設して現行の再開位置を集約、旧分野別台帳は削除せず履歴扱い。READMEと指示書に入口を明記。 |
| 最新非対称実験は文書上pendingのまま。 | [CI 51686168136](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686168136) 12/12成功を全job/logで確認。実装64b4081→旧HEADはROADMAP/ナレッジのみ。条件・全12年次生体量・費用・残差・時間を [原データ](evaluation/dawn-parameter-lab-v1/results/local-drought-asymmetric-51686168136.json) として保存。Pages直前HEAD [51686199598](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686199598) 成功。 |
| 干ばつ耐性の一般化、移動方式選択・予算の記録が長い履歴に埋没。 | 動物移動のシンプル/詳細双方向比較、CNP/備蓄/費用/真のゼロ再定着、鉱物分割/干ばつ、自然回復・無強制、計算1.5x/2x停止の過去指示は既存WORK-INSTRUCTIONS/ROADMAP/ROADMAP-DAWNに確認。水総量保存と干ばつ後非resetの区別を運用指示に明記。 |
| 400字以内と継続ボタン、毎段階の記録先・引継ぎ漏れ防止が未明文化。 | WORK-INSTRUCTIONSの冒頭に今回のユーザー指示を反映。AGENTS.mdとREADMEから状態・原典・開発命令へ。CI/Pagesの既存ゲートは維持。 |
| 既存の自然史→人類→経済/政治→全球、将来の水/地質/他惑星等が再開時に消え得る。 | 12/24対照台帳と全詳細ROADMAPを温存し、現行stateの未解決/保留カテゴリから辿れるようにした。旧全体ロードマップ・457/24/holdoutと旧対照を変更しない。 |

最新再開は非対称固定物理形状の収束診断。設計判断: 現行運用の短い状態ファイルと履歴台帳を分け、自己コミットのSHA/runは作成後に確定させる。固定offsetの次実験は今回立案した手順で未実装・未検証、既存のユーザー承認や現実校正を意味しない。記憶にない過去チャット内容を補完したふりをせず、後日追加証拠が出れば履歴・状態に追記する。今回モデル・係数・実地理・対照・公開ゲーム変更なし。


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


2026-12-25 ユーザー承認：A08j通常活性微生物月次最大5.23896%（56月）、干ばつ2.17856%、ステップ削減72.6929%/84.375%、CNP・水保存合格、CI 51732456508、原データ22ba44c・登録8dde33b。暫定5%未達を将来課題として保持しA08k延期。A08jを後続局所実験の暫定候補、12288固定を参照とし、正式採用・観測校正とは区別。A09無干ばつ10年の持続性・流束・非負・保存へ進む。保存則や構造的不具合は延期しない。植物酸素境界未接続も保持。


## 2026-12-25 EC優先ロードマップ（ユーザー承認）
EC-01 独立補正核、EC-02 化学エネルギー台帳と軽量回帰、EC-03 10年局所EC有無比較・暫定初期状態保存、A12 19親/133子空間統合・道路C/F、457タイルと経済文明統合、完成後EC段階撤去100/50/10/0%。酸化可能な還元物質をエネルギー源とし、当面labileC酸化のみ、39,000 kJ/kg C・効率0.3暫定。酸素制約、CNP・水台帳維持、エネルギー使用は回収可能量以下、余剰散逸。全熱力学収支ではなく簡易自由エネルギー台帳。追加反応・実際の補正仕事への接続・校正は後続。EC-02核実装済、CI未検証。既存A11b非EC対照保持。公開ゲーム未変更。


## 2026-12-25 EC設計改訂（現行優先）
[EC詳細ロードマップ](ROADMAP-EC.md) を新しい正式設計・接続監査・実行カードの原典とする。ECは有限在庫を持つ独立の回収・処理・返却装置。全保存対象の老廃物を登録可能にし、回収は蓄積量のsigmoid、処理は化学量論・実エネルギー需要比と既存共通資源配分、返却は受入不足/容量/媒体の制約。土壌・大気・水・地下水・有限海洋/降雨・風/堆積の既存機構に接続し、物質を無から生成/消滅させない。H/O/S/Fe・生成水・全熱収支は未接続として段階化。EC-01〜03の旧実装は凍結対照、EC-04a〜05で局所再始動・機能完成→EC-06 2–5タイル実媒体→EC-07/A12 19親133子C/F→EC-08 25/6/24/457→EC-09 自然・文明・経済統合→EC-10 100/50/10/0%段階撤去。追加元素/媒体EC-Dを必要時に分割並行。親ロードマップのN/H/C/G、固定holdout、旧実験・精度課題は保持。新物理実装・校正は未実施。

監査基準7d4c883、EC-03実行[51740061854](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51740061854)成功。現実装の直接酸化・追加仕事なし・水生成未モデル化は区別。EC-04a用100年データは存在、再開同値未検証。既存候補のblob/関数/単位/接続判定と個別CI未確認は詳細書§5。旧HEADの[索引失敗51740177881](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51740177881)はcatalog在庫にECファイル欠落・workflow/evidenceの順序不一致を実treeで確認、再生成。新CI待ち。旧Pages51740175511成功、今回ゲーム実装なし。


## 2026-12-25 EC-06c 生物利用への接続
EC-06c1：EC→生物接続。EC-06b洪水CI [51748440814](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748440814) 成功、8条件、最大残差1.4211e-14、44.08ms。索引CI [51748441005](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748441005) 失敗は新洪水workflowの未登録（実験失敗ではない）なので索引修正。基準HEAD 6c5d275e25dc8e8015a676a808bd7ddd209dba92。
- ソース監査：ecSpeciesのcollectibleは現時点でlabileCのみ。deadC/N/P直接回収やN/P生成は未実装。processECはlabileC酸化→CO2のみ。returnECはCO2/NH4/NO3/PO4を受け入れる。EC-05aはCO2だけ返却、shared growthBudgetStepにはNH4/NO3/PO4の植物吸収と微生物資源競争が既存。リンの吸着・脱着・風化（phosphorusStep）、炭素/酸素費用付き溶解、既存窒素変換もあり、新数理核は不要。既存洪水/風食は土壌質量＋deadCNPを移送、鉱物/吸着Pは未移送。自然粒子とEC生成物の直接同一視は禁止。
- 第一カードは [fixture](evaluation/dawn-parameter-lab-v1/ec-bio-uptake.mjs) でreturnEC→同一shared resources→growthBudgetStepを直接接続（既存kernel・係数不変）。1m²、1年192等刻み、決定論、閉CNP・酸素消費台帳、合成EC生成物のみ、post-maintenance条件（維持反応自身は対象外）、植物吸収費用/O2制約あり、直接吸収のnull対照。EC off/on×7条件＝14（空、NH4、NO3、両方、Pなし、Nなし、O2なし）、1e-10基準、3秒目標、4.5秒診断、6秒停止。ローカルNode実行成功: CNP最大2.22e-16、O2台帳最大2.74e-15 kg/m²、184.47ms。NH4+Pで微生物C成長0.000541272、植物NH4吸収0.009762674、P吸収0.001886354。NO3のみのN供給では植物NO3吸収0.009816801、微生物成長ゼロ（このdecomposer核はNH4を要求）。無酸素/EC offで吸収・成長ゼロ。N/P個別貯蔵は全植物の成長を示さない。専用CI/索引再CI待ち、公開ゲーム変更なし。
- 次 EC-06c2：溶存P↔吸着P/鉱物Pの既存phosphorusStepとshared phosphate台帳接続を局所対照で確認（同じ初期総P、吸着/脱着/風化on/off、二重計上なし）。c3：有限大気CO2→光合成、c4：既存自然分解によるN/P可用化と水輸送後の生物利用、必要時のみN/P生成の反応・費用契約（未定義はEC内部保留、無償生成禁止）。c5：風/洪水の鉱物・吸着Pの実輸送不足を必要性とともに検証、土壌stock二重計上禁止。各ゲート合格後EC-07、C/F/19親133子/457・固定holdout保持。


## EC-06c5b — 自然風食による鉱物態・吸着態P輸送（2026-12-25 JST）。
- 基準main a108e4f48f701f1bfdf8952a67e8c0731266d99f、索引CI [51751284180](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751284180)・c4b [51750900328](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51750900328) 成功確認。検索 wind/dust/erosion/sediment/mineral/sorbed/phosphorus、EC-RETURN / MIC-CNP。既存 [windErosionStep](engine/src/models/dawn-lab-wind-erosion.mjs) (旧blob a8bc9f375ebc185d9426b37757b71c778e7e8059、等面積 [51747348863](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51747348863)、非等面積 [51747527534](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51747527534) 成功) を拡張。phosphorusStepは反応を所有し輸送は未実装、basinSedimentStepは洪水側の次工程。新規風食数式なし。
- オプション particleP={tiles:{id:{mineral,sorbed}},exported:{mineral,sorbed}}、単位kg元素P/m²（等面積1m²、輸出も同一参照面積）。既存土壌massと同じ侵食割合・風向分配、一括移送で当刻み再侵食なし。入力非破壊、有限非負・担体なしの非ゼロ在庫/未定義組成を拒否。旧返却形状・CNP・侵食率・水分/植生保護は変更なし。deadPは別台帳、溶存P・organicの重複計上禁止。EC生成物の粒子化なし、CO2は大気のみ。
- [局所fixture](evaluation/dawn-parameter-lab-v1/ec-wind-particle-p.mjs)：3等面積セル、1年192刻み、決定論、on/off×乾湿×開閉8条件（1536刻み）、入力不変・既存出力完全一致、分析解3:1分配・同刻み再移送なし・無風/停止/植生保護・不正入力拒否。mass/C/N/deadP/mineralP/sorbedP別保存1e-10、非負。予想3秒、4.5秒診断、6秒停止（外部timeout併用）。ローカルNode24実測 116.75ms、heap 8452576 bytes、最大残差 1.0658141036401503e-14。乾燥閉境界b受取P mineral 0.015112698401179347 / sorbed 0.003778174600294837、湿潤 0.0009445869846584961 / 0.00023614674616462402 kg/m²。既存EC-06b等/非等面積8条件ずつ再実行成功（32.32/41.44ms）。CI pending、公開ゲーム変更なし。
- 次: CI成功後EC-06c5c洪水の同様な保存移送（別カード）、c5d受取粒子→風化/脱着→生物利用、c5e非等面積・絶対質量換算。均質粒子仮定、粒径選別・観測校正・長期/統合未検証。EC-07と固定C/F・19/133・457は保持。

EC-06c5b CI検証: コード 58426bb74f89fe9a2e49615985882148dd9dbf35、専用CI [51751905725](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905725) 成功（job159986515657, Node22、8条件1536刻み、最大残差 1.0658141036401503e-14 kg/m²、68.303123ms、heap 5705400bytes、legacyParity exact）。[原データ](evaluation/dawn-parameter-lab-v1/results/ec-wind-particle-p-51751905725.json)。旧風食等/非等面積再CI [51751905765](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905765)/[51751905916](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905916)、索引 [51751905835](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905835) 成功。数理全体 [51751905924](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905924)・統合ブラウザ [51751905890](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905890)・その他既存依存CIは実行中、Pages [51751903067](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751903067) 実行中（公開完了未確認）。次EC-06c5cは依存CIの失敗なしを確認後に着手。自然粒子輸送とEC生成物は別。洪水・非等面積の新粒子P・生物利用は未検証。


### 2026-12-25 ユーザー承認：代謝水・局所化学エネルギー（EC-07chem-14）
地表は開放エネルギー系。太陽光・地熱は外部強制として扱い、全タイルの放射・潜熱・温度を新規に一括追跡しない。既存気候水文・光合成の強制/対照は保持。酸化などの局所化学反応では有限の基質・酸素を消費し、化学エネルギー放出＝有用仕事への移送＋散逸（未使用の仕事可能量も散逸に含む）。ATPは当面仕事予算の代理、Pは材料であり燃料ではない。仕事の実消費は別の需要台帳に一度だけ渡す。効率・発熱値は暫定、熱の気候への再入力・蒸発潜熱の全収支は将来に保留。化石燃料は将来、埋没した有機元素と化学エネルギーの有限在庫として形成・採掘・燃焼を結ぶ（熱だけから生成しない）。ECは支持装置であり無償エネルギーや元素を生成しない。
代謝水は `CH2O + O2 -> CO2 + H2O` の明示的基質契約で、燃料Cに結合するH/Oを暗黙在庫として同時に減算する。汎用labileCや全生体Cを自動的にCH2Oと同一視しない。水分子台帳は化学生成/消費を明記、元素H/O閉鎖とは別。動物は体水へ、植物・微生物・ECは明示した局所媒体へ帰属させ、水移送には既存waterTransferStep等を再利用。逆光合成時の有限水・CO2消費、O2生成と基質C増加を同じ契約でつなぐまでは全世界H/O/水閉鎖を主張しない。CNP・所有権・既存対照は維持。

#### EC-07chem-14a — 共通酸化契約の限定実装と局所検証
基準 main [d189f819](https://github.com/gohamanojapan-afk/civitas-world/commit/d189f819250d0d4c94c67616bd88534a4269beb4)：呼吸とN/P排泄を独立化した版。道路代謝 [51758239532](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51758239532)、道路生態51758239527、空間51758239557、索引51758239496は成功。検索語: carbon oxidation / respiration / metabolic water / chemical energy / photosynthesis / redox / water-compartment。候補（基準main blob）: dawn-lab-ec-processing 24d96858（O2:Cと39,000 kJ/kgC、allocateResources; 旧ECエネルギーCI51739643125・統合51740061854）、microbial-maintenance-pathways（kg元素C/分子O2、32/12の丸め、窒素系別反応）、road-chemical-return（絶対kg、O2配分、基礎呼吸Cのみ）、root-carbon（kg/m²、固定/維持C、分子水なし; A11b O2 CI51738092004）、water-compartments（移送のみ）、rock-redox b24c2d4e（mol H2/O2/H2O・CH2O・熱、kg系へ直接利用不可）、energy d4a968c9（食料等価kg、物理kJでない）。既存ECの係数・配分を再利用、岩石の化学量論契約を参照、既存移送・光合成は次工程でadapter。窒素酸化/還元は別反応として保留。EC processの旧公開oxidationとエネルギー出力を維持し共通モジュールへ抽出。新しいCH2O専用局所反応はopt-in。一般C→水への無条件返却なし。
[共通核](engine/src/models/dawn-lab-carbon-oxidation.mjs) / [局所fixture](evaluation/dawn-parameter-lab-v1/carbon-oxidation-local.mjs) / [CI](.github/workflows/carbon-oxidation-local.yml)。C=12.011、O2=31.9988、H2=2.016の丸め。1 kg燃料CあたりO2 2.664 kg、CO2はC台帳1 kg（分子約3.664 kg）、代謝水1.4999084 kg。39,000 kJ/kgCは液体生成水基準の暫定発熱代理、効率.3既存値（観測校正なし）。有用仕事を物理反応に接続した証拠ではない。単一反応、決定論、燃料0/1、O2 0/.1/4、需要0/.2/2、効率0/.3/1、旧EC酸化9条件、異常入力拒否。解析min対照、C/H/O・エネルギー残差1e-10以下、非負、旧ECで水を生成しない。予算3s、4.5s診断、6s停止。ローカル63条件成功、最大絶対残差2.842170943040401e-14（各台帳固有単位）、4.255629ms、heap9000880 bytes。新CI待ち。既存ECの仕事利用なしを維持。局所研究ファイルのみ、ゲーム実装・公開変更なし。
次 EC-07chem-14b：共通核CI/旧EC回帰/索引確認。植物の逆光合成（水消費と結合H/O生成）を単一反応で検証し、摂食/移動/死/分解で基質組成を保持できる所有権契約を設計。次に動物体水と微生物/EC水返却を別々に限定接続し、既存水収支との差分は化学source/sinkで照合。旧32/12系と新分子量系の変更を混在させず、旧対照を維持。EC-07chem-13b後の成長/摂食・ゼロC残N/P・空間回帰も保留せず再開。19親133子、none/C/F、457順は不変。全世界H/O・熱・燃料組成・ATP校正未実装。


EC-07chem-14b: 14a CI51760569981/EC51760569978/index51760570019 success. Added opt-in reverse CH2O reaction with finite water/CO2 and externally supplied usable light kJ, O2 generation, chemical energy storage. 81 synthetic round-trip cases, 3s target/6s stop, no root-carbon integration yet; generic plant C not assumed CH2O. CI pending; next connect gross fixation and maintenance with explicit substrate ownership. Public game unchanged.


EC-07chem-14c: 14b photosynthesis CI51760991065, oxidation CI51760990928, index51760991194 success. Added fixture connecting existing rootCarbonStep gross fixation and maintenance to explicit CH2O water/O2/light ledger, 24 cases water/O2/light/nutrients, 3s target/6s stop. Synthetic substrate only; nutrient assimilation H/O chemistry excluded, no production kernel or public game change. CI pending. Next verify results and design substrate ownership across feeding and growth.


EC-07chem-14d: 14c CI51761138779/index51761138795 success. Reuse road-layer.feed (existing proportional shared vegetation transfer) and explicit carbohydrate photo/burn kernels; 27 cases water/light/feed demand, two consumers, no generic body C conversion. Verify transferred fuel C, bound H/O, chemical energy, metabolic water and work/dissipation. Synthetic carbohydrate-only food, no nutrient assimilation or body water integration yet. 3s target/6s stop. CI pending; next body-water ownership and excretion. Public game unchanged.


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

16b CI verified at [`cb169bdcf0c6eab2347eb16fc36eca9489b2b85e`](https://github.com/gohamanojapan-afk/civitas-world/commit/cb169bdcf0c6eab2347eb16fc36eca9489b2b85e): [nitrification chemistry CI 51764221926](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51764221926), job 160026240297 success; 328 cases, max residual 3.552713678800501e-15 mol, 17.019377 ms, heap 5572216 B; H2O 0.0180154 kg/mol, acid 2 mol/mol NH4. [Index CI 51764221826](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51764221826) success. [Pages 51764220589](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51764220589) completed / success at check; public game unchanged. Next 16c is conditionally ready (check remaining existing regression runs first), spatial integration still blocked.


EC-07chem-16c micro-stages (user requested Instant): 16b all 13 CI success, including 51764221871. Split 16c into 1 reuse audit, 2 stoichiometry/unit/boundary contract, 3 opt-in reaction kernel, 4 finite substrate and atom/charge/nonnegative local tests, 5 limited nitrification coupling, 6 CI verification and evidence. One micro-stage per turn; no spatial expansion, legacy controls unchanged, 3s target/4.5s diagnostic/6s stop. Next 16c-1. No numerical changes in this planning commit.


EC-07chem-16c-1 reuse audit: base 72204dc, index CI51765439843 success. Catalog search denitrif/nitrogen/maintenance found dawn-lab-denitrifiers.mjs (blob f45ec92f): moisture and O2 inhibition, finite nitrate/labileC, growth/death, CNP closure, rounded 15/14 C/N; maintenancePathways (738b5413) denitrifier labileC/nitrate to co2/n2; nitrogenSpeciesStep (d3b9a348) N-only nitrate to atmosphere; allocateResources (ff5a70b8) coupled finite inputs. Reuse existing kinetics and allocation; add opt-in explicit CH2O chemistry only, do not apply both legacy and new debits. Water and acid equivalents absent in legacy. Historical denitrifier CI not independently verified in this stage. Next 16c-2 exact mol/kg and prescribed proton boundary contract; no numerical changes, spatial gate paused.


EC-07chem-16c-2 contract: 5 CH2O + 4 NO3- + 4 H+ -> 5 CO2 + 2 N2 + 7 H2O. Per mol nitrate-N: consume 1.25 mol CH2O and 1 mol proton equivalents; produce 1.25 mol CO2, 0.5 mol N2, 1.75 mol H2O. Boundary stocks kg elemental fuelC/nitrate/n2/co2C and kg molecular water, signed acidEqMol (not pH). Demand kg nitrate-N per step from caller; extent mol N limited by finite explicit fuelC and nitrate using allocateResources. Require explicit prescribed proton boundary opt-in; signed ledger may become negative, representing external buffer exchange, not free proton stock. No implicit generic labileC conversion, no oxygen consumption or ATP yield; legacy kinetics/rounded coefficients unchanged, no duplicate debits. Atom/charge test includes signed boundary H; no closed aqueous speciation claim. Next 16c-3 opt-in kernel. No numerical code changes.


EC-07chem-16c-3: implemented opt-in engine/src/models/dawn-lab-denitrification-chemistry.mjs using allocateResources and exact 16c-2 coefficients. Explicit prescribed proton boundary required; signed acid ledger, finite CH2O and nitrate, no legacy changes or production integration. No new kinetics. Tests not yet executed; next 16c-4 local atom/charge/nonnegative and legacy regression, 3s/4.5s/6s budget. Spatial gate remains paused.


EC-07chem-16c-4: added 108 deterministic factorial cases (CH2O 0/.25/1/5 mol, nitrate 0/.5/2 mol, demand 0/.25/4 mol, signed acid -2/0/3 mol), C/N/H/O/charge closure 1e-10 mol, analytical extent, nonnegative, zero flux, invalid inputs and legacy rounded control. Dedicated CI 3s target/6s timeout. Results pending; next 16c-5 only after success. No production changes.


EC-07chem-16c-5: 16c-4 dedicated CI51766121886/index51766121835 and previous numerical regression51765761854 success. Added 27 sequential nitrification/denitrification cases (NH4 0/1/3 mol, O2 0/1/6 mol, explicit CH2O 0/1/5 mol) to 108 local cases. Combined C/N/H/O/charge, water and acid ledger closure, no same-stage nitrite reuse. Prescribed proton boundary remains external, no kinetics or production integration. CI pending; next 16c-6 evidence verification. Budget 3s/6s.


EC-07chem-16c-6 verified: commit 2017febed3f901bb9f1fa887a417f84d059687e7, dedicated CI51766610986 and index51766610964 success; 135 deterministic cases (108 local +27 sequential), C/N/H/O/charge tolerance 1e-10 mol and runtime <3s assertions passed. Exact log metrics not yet extracted. 16c local gate complete, prescribed external proton boundary and no production coupling remain limitations. Next 16d-1 audit existing urea hydrolysis/synthesis/excretion and N fixation/assimilation models; split into Instant micro-stages before implementation. Spatial gate remains paused.


EC-07chem-16d-1 audit and micro-stage plan: base b88485b, index CI51766860619 success. 16c measured 135 cases, residual 1.7763568394002505e-15 mol, 5.141709ms, heap 5602536 B (CI51766610986). Reuse ureaHydrolysisStep (4bc830b5: rounded water and C coefficients, unresolved speciation), nitrogenFixationStep (e0f05d0e: finite N2/C/O2, provisional aerobic costs), growthBudgetStep (a5adeb72: private fixation and uptake allocation), rootCarbonStep (59cfeeed: nitrate uptake without reduction), road chemical return (prior audit: urea C/N debit, no synthesis energy/H/O or urine water). Split 16d-2 exact hydrolysis contract, 16d-3 opt-in hydrolysis kernel, 16d-4 local tests, 16d-5 synthesis boundary and energy contract, 16d-6 synthesis kernel, 16d-7 local synthesis/hydrolysis and physical urine transfer tests, 16d-8 fixation contract, 16d-9 kernel/tests split as needed, 16d-10 nitrate assimilation contract, 16d-11 kernel/tests split as needed, 16d-12 verification and integration readiness. No implicit generic C conversion or ATP calibration; explicit reducing equivalents and boundary species; no duplicate physical water/chemical water. One micro-stage per turn, 3s/4.5s/6s budget, legacy unchanged. Historical individual CI not reverified. Next 16d-2. No numerical changes.


EC-07chem-16d-2 contract: neutral urea hydrolysis CO(NH2)2 + H2O -> 2 NH3 + CO2. Per mol urea-N atoms consume .5 mol urea and .5 mol H2O, produce 1 mol NH3 and .5 mol CO2. kg elemental ureaN (implicit bound C/H/O by formula), ammoniacalN explicitly neutral NH3 in this adapter, inorganicC explicitly CO2, molecular water kg. Exact C/N=12.011/(2*14.007), water/N=18.0154/(2*14.007). Reuse legacy rate expression -expm1(-rate*activity*dt), finite water and urea; preserve legacy rounded control. reactedWater is cumulative diagnostic only, not a physical stock. No automatic NH3->NH4 conversion: separate prescribed proton boundary NH3+H+->NH4+ required before nitrification, CO2/bicarbonate speciation deferred. No energy yield claim. Next 16d-3 opt-in kernel; no numerical changes.


EC-07chem-16d-3: added opt-in ureaHydrolysisChemistryStep to existing dawn-lab-urea.mjs; legacy function unchanged. Same rate and finite water constraint, exact molecular ratios, neutral NH3/CO2, reactedWater diagnostic only. No speciation or energy coupling. Next 16d-4 local tests; current numerical results pending. Spatial gate paused.


EC-07chem-16d-4: added 144 deterministic local hydrolysis cases, urea 0/.25/1/3 mol, water 0/.1/1/4 mol, dt 0/.1/1, activity 0/.5/1. C/N/H/O closure, exact extent, nonnegative, unchanged input, diagnostic water excluded from stocks, zero flux, invalid inputs and legacy rounded regression. Dedicated CI 3s target/6s timeout. Results pending; next 16d-5 after verification. No production coupling.


EC-07chem-16d-5 synthesis contract: lumped neutral net material reaction 2 NH3 + CO2 -> CO(NH2)2 + H2O, NOT mechanistic urea cycle or reverse enzyme. Actual cycle uses ammonia and aspartate N, bicarbonate C, 3 ATP/4 high-energy phosphate equivalents per urea; auxiliary metabolism and ATP hydrolysis not atomically represented. Explicit neutral NH3 and CO2 stocks kg elemental N/C, ureaN implicit formula, water kg. Demand kg N; extent mol urea limited by finite NH3, CO2 and caller-supplied available chemical work kJ with explicit positive cost kJ/mol urea (uncalibrated, no default). Debit work once, record used work as exported/dissipated proxy, no claim of ATP or full thermodynamic closure. No generic reserve C/N conversion; physical urine water transfer separately via waterTransferStep, no double count. Legacy unchanged. Next 16d-6 opt-in synthesis kernel. 16d-4 dedicated CI success, see run evidence; spatial gate paused.


EC-07chem-16d-6: opt-in ureaSynthesisChemistryStep in dawn-lab-urea-synthesis.mjs, reuse allocateResources for finite neutral NH3/CO2 and explicit caller work kJ. Positive costKJPerMol required, no default calibration; workUsed exported proxy, generated water separate from urine transfer. Legacy unchanged. Tests pending; next 16d-7 local synthesis/hydrolysis and water transfer, split if needed. 16d-4 CI51768050736: 144 cases, residual 3.552713678800501e-15 mol, 3.600478ms, heap 5179576 B. Spatial gate paused.


EC-07chem-16d-7: added 243 synthetic sequential synthesis/physical water transfer/hydrolysis cases, finite NH3/CO2/work/demand and urine transfer fraction. All synthesized urea routed to receiving compartment for hydrolysis; remaining body water separately tracked (fixture retainedBodyWater field is retained body water, not extra urine). C/N/H/O and work debit closure, no hydrolysis work refund. Prescribed transfer and work cost not physiological calibration. Dedicated CI pending; next verify then 16d-8. No production integration.


EC-07chem-16d-8 fixation contract: nitrogenase idealized half-reaction N2 + 8 H+ + 8 e- -> 2 NH3 + H2. Explicit finite reducing-equivalent supply mol electrons and prescribed proton supply mol, signed acidEqMol ledger, N2/NH3 kg elemental N, H2 kg molecular gas. Per mol N atoms: 4 mol e-, 4 mol H+, .5 mol H2. Caller-provided finite work kJ and positive cost per mol N2, no default ATP conversion; biological reference 16 ATP per N2 minimum, not calibrated. Electron donor oxidation and proton source external boundary, not a closed full metabolism; charge closure includes electron boundary. Existing nitrogenFixationStep retains O2 inhibition and carbon cost kinetics, no direct generic C conversion or duplicate debit. Next 16d-9a opt-in kernel, 9b local tests, 9c CI evidence. Urea synthesis CI 51768843424 success. Spatial gate paused.


EC-07chem-16d-9a: added opt-in nitrogenFixationChemistryStep, finite N2/electron/proton/work coupled via allocateResources; neutral NH3 and H2 output, signed acid ledger. Proton supply is boundary capacity, not additional physical H stock; electron supply is boundary reducing capacity. No donor oxidation, ATP calibration, oxygen kinetics or production coupling; legacy unchanged. Next 9b local tests, 9c CI evidence. Numerical results pending. Spatial gate paused.


EC-07chem-16d-9b: base `b7524cafacef92c28d379e1043eb1ca7ed503e4c`; prior numerical engine [51769525302](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51769525302), model library [51769525089](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51769525089) and Pages [51769522653](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51769522653) success. Reused the 9a opt-in fixation kernel and shared allocateResources, no model changes. [Local fixture](evaluation/dawn-parameter-lab-v1/nitrogen-fixation-chemistry-local.mjs): 243 deterministic factorial pulses (N2 0/.5/2 mol, e- 0/4/24 mol, H+ 0/6/24 mol, work 0/3/30 kJ, demand 0/1/3 mol N2 equivalent; synthetic cost 10 kJ/mol), plus two staged pulses at 5 kJ/mol verifying work exhaustion. Analytical min extent, N/H/charge including external boundaries, finite supply/debit/production/work, signed acid ledger (not pH), nonnegative physical stocks, zero flux, input immutable, invalid input rejection, legacy fixation-only regression. Acceptance 1e-10 absolute residual; target 3s, diagnostic 4.5s, stop 6s. Local isolated checkout of exact source files, Node 24.24.0: 245 cases passed, max residual 1.7763568394002505e-15 (maximum across test assertions), 19.905 ms, heap 8044392 B. Dedicated Node22 CI pending; no production/public game change. Donor oxidation, ATP calibration/speciation, production coupling and spatial gate remain unresolved. Next 16d-9c: obtain CI run/job and metrics, record evidence before advancing.


EC-07chem-16d-9c — CI evidence verified 2026-12-25 JST. Tested commit `1af15c20d6b827ac8dd18dc199fa12a2d36e482f`; [CI 51781658981](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51781658981/job/160082296575), Node 22.24.0, 245 cases passed, maxResidual 1.7763568394002505e-15, elapsedMs 12.831052, heapBytes 5172800. Index 51781658953, Pages 51781657296 and health 51791392444 all success. Local acceptance and time budget met; no production coupling, donor oxidation, ATP calibration/speciation or spatial gate verified. Documentation only; no model/game changes. Next 16d-10: nitrate assimilation contract, reuse rootCarbonStep and growthBudgetStep after source audit; no implementation yet.


EC-07chem-16d-10 — nitrate reduction contract (design only), base `2d053decdf46e95c81739e64224484db08fd7321`. Source audit: engine/src/models/dawn-lab-root-carbon.mjs directly debits nitrate kg N and credits plant N through growth; dawn-lab-microbial-growth-budget.mjs allocates nitrate/ammonium/phosphate and directly credits plant.nitrogen. Both remain unchanged as legacy controls. Reuse allocateResources and the finite electron/proton/work pattern in dawn-lab-nitrogen-fixation-chemistry.mjs (9b CI 51781658981). Opt-in local half reaction NO3^- + 10 H+ + 8 e- -> NH4+ + 3 H2O. State nitrate and ammoniacalN in kg elemental N, water kg molecular H2O, finite electronSupplyMol/protonSupplyMol, workKJ, signed acidEqMol (not pH); explicit NH4+ boundary convention, no NH3 equilibrium. Extent mol N = min(demand kg N / molar N mass, nitrate / molar N mass, electron/8, proton/10, work/cost); positive finite synthetic cost supplied explicitly, not ATP calibration. Debit nitrate, electrons, protons, work once; credit ammoniacal N and water once; acid ledger records proton consumption, not an extra physical H stock. Verify N/H/O/charge including boundary supplies, work, nonnegative stocks, immutable inputs, zero flux and repeated depletion; no implicit electron donor oxidation or generic carbon conversion. Product is mineral/reduced N, not organic biomass; future coupling must replace legacy nitrate credit rather than duplicate it, with explicit ownership and separate uptake/organic incorporation. Deterministic local factorial and staged pulses, analytical min reference, legacy regression, 1e-10 absolute tolerance, 3s target/4.5s diagnostic/6s stop. No production coupling, calibration, implementation or new scientific CI yet. Next 16d-11a opt-in kernel only.


EC-07chem-16d-11a: base `34bbd4a0dfb86e023caa5f7864761fcbfb149bbd`; added [nitrateReductionChemistryStep](engine/src/models/dawn-lab-nitrate-reduction-chemistry.mjs) as opt-in local half reaction, directly reusing allocateResources and fixation finite-budget pattern, nitrification molecular water constant. No legacy changes. Input validation, finite coupled demand, signed proton ledger, water and reduced N production, immutable state and zero-extent branch. Implementation only, local numerical tests and dedicated CI not yet run. Next 16d-11b deterministic factorial and staged depletion fixture, legacy regression, dedicated CI; 3s/4.5s/6s budget and 1e-10 tolerance. No production or public game changes; Pages status for new revision pending verification.


EC-07chem-16d-11b: base `5de211d291d329feba14bbcee13d4f13a7d85aaa`; added [fixture](evaluation/dawn-parameter-lab-v1/nitrate-reduction-chemistry-local.mjs) and dedicated Node22 CI. 243 factorial pulses (nitrate 0/.5/2 mol N, electrons 0/4/24 mol, protons 0/6/30 mol, work 0/3/30 kJ, demand 0/1/3 mol N; synthetic 10 kJ/mol) plus two staged pulses at 5 kJ/mol. Analytical min reference, N/H/O/charge including boundary supply, work, water, immutability, nonnegative stocks, zero flux, invalid inputs. Absolute tolerance 1e-10, target 3s, diagnostic 4.5s, stop 6s. Dedicated CI pending; no local execution claimed. Legacy regression remains separate pending (prior numerical engine CI51797391040 in progress); prior Pages CI51797388670 and index51797391056 success. No model/game change in this commit. Next 16d-11c retrieve CI metrics and verify legacy regression before advancing.


EC-07chem-16d-11c — dedicated CI evidence, tested commit `7a984fe91dff5f76af2e0ecf9e4767b7b7619d4d`: [51797562020/job 160132999929](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51797562020/job/160132999929), 245 cases passed, maxResidual 1.7763568394002505e-15, elapsedMs 17.535858000000005, heapBytes 5069152. Index 51797561951 and Pages 51797559337 success. Prior implementation commit 5de211d291d329feba14bbcee13d4f13a7d85aaa integrated browser CI51797391098 success; numerical engine CI51797391040 still in progress. Local acceptance met; legacy regression gate not yet confirmed. No production coupling, donor oxidation, ATP calibration, organic N incorporation or spatial validation claimed. Documentation only. Next 16d-11d confirm numerical engine CI and explicit legacy nitrate uptake regression coverage; then 16d-12 integration readiness audit.


EC-07chem-16d-12b: base `81eaa6ac427662c9927b19f24917db9452a0b3e5`. Numerical engine CI [51797391040](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51797391040) completed success; specific legacy nitrate uptake assertions not independently confirmed from logs. Integrated browser 51797391098, Pages 51797704300, health 51797895061 success; latest index 51797706624 cancelled, cause unverified (prior index 51797561951 success). Fixation and nitrate reduction local chemistry gates passed; production/spatial integration NOT approved. Remaining gates: explicit electron donor oxidation and shared reducing-equivalent ownership; proton/buffer boundary and water ledger ownership; calibrated energy/ATP or explicitly provisional finite work; separate reduced mineral N to organic N incorporation; replace rather than duplicate legacy nitrate credit; explicit legacy uptake regression; one-compartment coupled conservation before 2–5, 25, 457 tiles and 19/133 fixed C/F spatial controls. Reuse existing models before adding kinetics. Next 16d-12c audit existing donor oxidation and organic incorporation models, identify reusable contracts; no numerical changes in this record.


EC-07chem-16d-12d: base `8d5e8c30af56a87b13ce7f87609fa2a946be3afe`; index CI51803489523 and Pages51803488033 success. Source audit 12c: dawn-lab-carbon-oxidation.mjs provides explicit CH2O fuel, molecular water/O2 and provisional oxidationEnergy; microbial-maintenance-pathways supplies legacy demand, rock-redox supplies H2 example, energyDemography uses incompatible food-equivalent units. Reuse carbohydrate constants and allocateResources. Opt-in donor half reaction CH2O + H2O -> CO2 + 4H+ + 4e-. Finite fuelC and molecular water, caller demand in kg C, CO2 ledger kg C, paired mol electron/proton equivalents; signed acid ledger increases by proton production, not additional physical H. Explicit CH2O only, never generic C. Do not call full aerobic oxidation for same fuel; no energy credit for isolated donor half reaction. Shared acceptor allocation must reserve finite electrons/protons/work once across oxygen reduction, nitrate reduction and fixation; no automatic ATP yield, no same-stage product reuse unless explicitly staged, no duplicate water or charge ledger. Future oxygen half reaction O2+4H+ +4e- ->2H2O enables equivalence to existing full oxidation. First implement donor alone, then local factorial and staged closure, then shared acceptor coupling; organic N incorporation remains separate unresolved audit. No production changes. Next 16d-12e donor kernel only.


EC-07chem-16d-12e: base `ca9df2f4dd352c1e3c2467552eb902490ed44643`; added [carbohydrateElectronDonorStep](engine/src/models/dawn-lab-carbohydrate-electron-donor.mjs) using existing carbohydrate.waterPerC and allocateResources. Finite explicit CH2O fuel and water, CO2-C and paired electron/proton equivalents, signed acid ledger, no energy credit, immutable input and validation. Legacy aerobic oxidation unchanged. Local tests not yet executed; prior index CI51803668476 and Pages51803666324 in progress at start. Next 16d-12f donor factorial and staged depletion tests, N/A for N, C/H/O/charge closure, no energy credit, 1e-10 tolerance and 3s/4.5s/6s budget. No production coupling.


EC-07chem-16d-12f: base `284b9d938d024561c3072ddf2ff50da1d1b84f4b`; added [donor fixture](evaluation/dawn-parameter-lab-v1/carbohydrate-electron-donor-local.mjs) and dedicated Node22 CI. 243 factorial cases (fuel 0/.5/2 mol C, water 0/.25/3 mol, demand 0/1/4 mol C, initial electron 0/2/10 mol, proton 0/3/12 mol) plus two staged water depletion pulses. C/H/O/charge, analytic extent, paired equivalents, acid ledger, no energy credit, nonnegative, immutable, zero flux and invalid inputs. Tolerance 1e-10, 3s/4.5s/6s budget. No local execution claimed; dedicated CI pending. Prior engine CI51803778463, index51803778383 and Pages51803776661 in progress at start. Next 12g retrieve CI evidence; no production coupling.


EC-07chem-16d-12h: donor CI evidence at `766c4e583d86b3afcab2d022492e4648e6a6f8ff`: [51803899901/job160153170578](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51803899901/job/160153170578), 245 cases, maxResidual 1.3322676295501878e-15, elapsedMs 10.699438000000004, heapBytes 4871272. Index51803899930, Pages51803897830, health51804017494 success. All 13 implementation commit 284b9d9 workflows success including engine51803778463 and browser51803778388. Oxygen acceptor contract: O2 + 4H+ + 4e- -> 2H2O. Molecular oxygen/water kg, electronSupplyMol/protonSupplyMol are electron and hydrogen-ion equivalents (not free aqueous electrons/protons); retain existing field names. Extent mol O2=min(requested mol O2, oxygen/.0319988, electronSupplyMol/4, protonSupplyMol/4). Debit O2 and paired equivalents once, credit molecular water 2*.0180154 kg per mol O2, subtract 4 mol acidEqMol per mol O2 (signed diagnostic, not independent H stock or pH). No energy credit in isolated acceptor; paired donor+acceptor must reproduce existing aerobic oxidation mass balances, and any provisional energy credit belongs only to the coupled reaction once. No production coupling. Next 16d-12i oxygen acceptor kernel; then local factorial and paired donor equivalence tests. Organic N incorporation and explicit legacy nitrate regression remain open.


EC-07chem-16d-12i: base `9583d7854eb153e9e68887ccc9b9009fcddf08d3`; implemented [oxygenReductionChemistryStep](engine/src/models/dawn-lab-oxygen-reduction-chemistry.mjs) with shared allocator, finite O2/electron/hydrogen-ion equivalents, molecular water credit and signed acid ledger debit, immutable inputs, no isolated energy credit. Demand explicitly mol O2. Legacy oxidation unchanged. Local verification not yet executed. Next 12j factorial, depletion and paired donor equivalence to existing full oxidation, 1e-10 tolerance, 3s/4.5s/6s budget. No production coupling.


EC-07chem-16d-12j: base `7dd90385365810c431e283d00555f16253b2b9df`; added [oxygen reduction fixture](evaluation/dawn-parameter-lab-v1/oxygen-reduction-chemistry-local.mjs) and dedicated CI. 243 factorial O2/electron/H-ion/demand/initial water cases, 2 staged depletion, 27 paired donor/acceptor equivalence cases (272 total), common extent reserved before staged reactions, sufficient initial water for donor; compare legacy full oxidation C/O2/CO2/water, zero remaining equivalents and acid delta. H/O/charge closure, nonnegative, immutable, invalid inputs, no isolated energy credit, tolerance 1e-10, 3s target/4.5s diagnostic/6s stop. No local execution claimed; next 12k retrieve CI evidence. Shared allocation and energy coupling still unresolved; no production coupling.


EC-07chem-16d-12l: oxygen CI [51804874046/job160156286396](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51804874046/job/160156286396), tested 01c0c4287171cdf1e5a6ee59cbc4dabf9507319b, 272 cases, maxResidual 1.7763568394002505e-15, elapsedMs 6.595425, heapBytes 5552784; index51804874065 and Pages51804872687 success. Engine51804763328 and browser51804763217 success; earlier Pages51804762194 cancelled. Health51834417681 failed, later health51853765505 success; cause unverified. Shared acceptor contract: reuse allocateResources progressive fractional filling, equal weights by default (explicit optional positive weights, no biological priority calibration). Snapshot O2 kg, nitrate/N2 kg elemental N, electron and hydrogen-ion equivalents mol, work kJ. Requests in mol O2, mol nitrate-N, mol N2; coupled bundles respectively O2 .0319988 kg/4e/4H; nitrate .014007 kg N/8e/10H/explicit positive work cost; N2 .028014 kg N/8e/8H/explicit positive work cost. Reserve once simultaneously, then invoke existing half-reaction kernels on reserved sub-budgets only; merge product deltas and unused reservations once, not both allocator debit and kernel debit. No same-stage product reuse, no implicit donor oxidation or energy credit, external finite work only; donor stage separate. Validate actual extents and aggregate C/N/H/O/charge/work closure, order invariance, starvation, zero flux and nonnegative stocks. Acid ledger diagnostic only. Organic N incorporation and explicit legacy nitrate regression remain open. Next 12m shared reservation kernel, then local coupled tests. No production coupling.


EC-07chem-16d-12m: base 834c36d78b46c5f3e38950bee4e5197aeaa6850f; added [sharedElectronAllocation](engine/src/models/dawn-lab-shared-electron-allocation.mjs) reservation-only kernel reusing allocateResources, equal default weights, finite O2/nitrate/N2/electron/H-ion/work stocks, explicit positive work costs. No physical stock mutation, product generation or energy credit. Next 12n local reservation tests, then separate reserved half-reaction execution and merge. No local execution or production coupling claimed. Hierarchical progress reporting required by WORK-INSTRUCTIONS; detailed denominator remains open.


EC-07chem-16d-12n: base 0f6db89fc3b766ca21a6077d4c1a4a8a833dd39d; added reservation fixture and dedicated CI, 729 factorial + 3 analytical/zero cases, 732 total. Finite stocks, coupled ratios, residual, bottleneck, immutable inputs, equal/weighted allocation, zero and invalid inputs. 1e-10 tolerance, 3s target/6s stop. No local execution claimed. Next 12o CI evidence, then reserved execution and merge. No production coupling.


EC-07chem-16d-12p: dedicated reservation CI [51860297542](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51860297542), job160333468168, tested 0485110dd9f8f7a612b16b175ba60185d8c293af, 732/732, maxResidual 7.105427357601002e-15, elapsedMs 20.19593, heapBytes 5504976; index51860297566 and Pages51860295457 success. Execution contract: snapshot shared physical stocks and products, reserve using sharedElectronAllocation, execute each existing kernel with its reserved reactant/electron/H-ion/work stocks and zero local product/acid ledgers; use allocated extent as demand (convert nitrate and fixation to kg N). Merge only actual consumption and product increments into original state once; unused reservation stays in original stock. Oxygen kernel gets no work credit; nitrate and fixation use explicit provisional costs. Do not subtract reservation separately. Validate all actual consumption <= reservation within 1e-10, reject invalid or nonfinite state, preserve immutable input and signed acid ledger, no same-stage product reuse. Fixation product boundary retains existing NH3-equivalent convention; nitrate NH4+ boundary distinct for charge accounting. Next 12q execution wrapper implementation, then 12r coupled local tests; no production integration. Hierarchy denominators not yet audited.


EC-07chem-16d-12q: added engine/src/models/dawn-lab-shared-acceptor-chemistry.mjs using existing reservation and three half-reaction kernels; private zero product ledgers, actual consumption merged once, no work credit, no product reuse. NH4/NH3 boundary distinction retained via returned extents; combined ammoniacalN is elemental N only. Absolute 1e-10 guard for roundoff; coupled closure and scale sensitivity not yet tested. Next 12r dedicated coupled fixture/CI. No production integration. Hierarchy denominators unaudited.


EC-07chem-16d-12r: approved planned 24-step scope a–x; r coupled acceptor fixture, s CI evidence, t donor connection, u donor/acceptor integration test, v depletion/competition/performance, w final CI evidence, x evaluation/handoff. Organic incorporation, production and spatial coupling excluded. Earlier a–k exact mapping and higher hierarchy denominators still unaudited. Added 732-case fixture for actual debit, products, elemental N/H/O and charge boundary closure, work, nonnegative immutable state, reservation cap, zero/full/weighted cases; target 3s, stop 6s. CI not yet verified. Next 12s.


EC-07chem-16d-12s (19/24): coupled acceptor CI [51861281885](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51861281885), job160336618649, tested 832d1175c8011e96ea10f8d1cea37b45eb82f6e2, 732/732, maxResidual 2.6645352591003757e-15, elapsedMs 51.613432, heapBytes 5643160. Library integrity51861281856 success; Pages51861280161 in progress at check. Next 12t donor connection; no production coupling. Upper hierarchy counts unaudited.


EC-07chem-16d-12t (20/24): added engine/src/models/dawn-lab-coupled-donor-acceptor.mjs sequential donor→shared acceptor wrapper reusing verified kernels. Explicit donorDemand kg C, no implicit energy generation, unused electron/H-ion equivalents retained as boundary ledgers, acceptor water not available retroactively to donor. This is an explicit experimental boundary sequence, not thermodynamic spontaneous oxidation or production coupling; donor may run without acceptor and accumulate equivalents, which must be assessed in 12u/v. Next 12u integrated conservation and paired oxidation tests. No new CI verified. Upper hierarchy denominators unaudited.


EC-07chem-16d-12u (21/24): added 732-case donor/acceptor fixture and CI; aggregate C/N/H/O/charge/work closure, paired aerobic stoichiometry, initial-water constraint, zero and no-acceptor boundary accumulation. 3s target/6s stop. CI not yet verified. Next 12v CI evidence plus depletion/competition/performance stress; no production integration. Upper hierarchy denominators unaudited.


EC-07chem-16d-12v (22/24): integrated CI [51861638713](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51861638713), job160337760475, tested a5fd4ede9adfd76ba9e9ed4e56811c07db3bc6ab, 732/732, maxResidual 3.552713678800501e-15, elapsedMs 59.373536, heapBytes 5569208; integrity51861638680 and Pages51861635888 success. Added stress fixture 4 scales × 4 weights × 5 depletion modes × 100 sequential steps = 8000 steps; aggregate closure, nonnegativity, boundary accumulation, 3s target/6s stop. Relative tolerance 1e-8 with unit floor, absolute maximum reported. No new CI verified. Next 12w final CI evidence, then 12x evaluation. No production coupling; upper hierarchy denominators unaudited.


EC-07chem-16d-12w (23/24): stress CI [51861841939](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51861841939), job160338405596, tested 4e3c9af746f4002aede138658cae27f63213303d, 8000 steps passed, maxResidual 5.4569682106375694e-12, elapsedMs 505.297982, heapBytes 7475824, average 63.16224775 us/step. Integrity51861842003 success; Pages51861840562 in progress at check. Scope: local boundary model only; no spontaneous donor thermodynamics, ATP calibration, organic N or production/spatial coupling. Next 12x evaluation and handoff; upper hierarchy denominators unaudited.


EC-07chem-16d-12x (24/24): close planned local donor/acceptor scope. Adopt verified kernels as reusable experimental library, not production chemistry. Reservation CI51860297542 732 cases; acceptor CI51861281885 732; donor/acceptor CI51861638713 732; stress CI51861841939 8000 sequential steps, maxResidual 5.4569682106375694e-12, 505.297982ms, heap7475824. Pages51861840562 completed/success. No automatic donor thermodynamic gating, ATP calibration, pH equilibrium, organic N incorporation or spatial coupling; boundary equivalents may accumulate. Next proposed 16d-13a audit organic N incorporation and legacy nitrate uptake, define finite donor/work/buffer ownership and avoid duplicate credits before production integration. Do not implement until scope/denominators audited. Upper hierarchy counts remain unaudited; a–k historical mapping not independently reaudited. No new code in 12x.


EC-07chem-16d-13a (1/10 planned): approved scope a audit, b C/N/work contract, c organic N kernel, d local tests, e CI, f reduction/fixation connection, g coupled tests, h legacy comparison/double-credit regression, i final CI/performance, j evaluation. Source audit root-carbon and microbial-growth-budget: legacy direct nitrate-to-plant-N credit and shared nutrient allocation require explicit replacement boundary, not additive credit. Existing biomass C/N demand is not itself molecular assimilation chemistry. Next b define explicit organic product boundary, finite carbon skeleton and work, NH4/NH3 distinction and water/proton accounting; no assumed ATP calibration or production changes. Upper hierarchy denominators still unaudited.


EC-07chem-16d-13b (2/10): provisional molecular assimilation contract using glutamate dehydrogenase net reductive amination as a representative boundary, not universal GS/GOGAT kinetics: C5H6O5 (neutral 2-oxoglutaric acid equivalent) + NH4+ + H+ + 2e- -> C5H9NO4 (neutral glutamic acid equivalent) + H2O. Alternative NH3 boundary: C5H6O5 + NH3 + 2H+ + 2e- -> C5H9NO4 + H2O. Both C/H/N/O/charge balanced. Explicit finite carbon skeleton stock kg elemental C (5*.012011 kg/mol), separate NH4-N and NH3-N kg elemental N (.014007 kg/mol), organic product ledger kg elemental N with associated C=5*.012011/.014007 times N, water kg molecular (.0180154 kg/mol), electron and H-ion equivalents mol, external finite work kJ with explicit positive provisional cost (not measured ATP stoichiometry). No implicit conversion of labile C to skeleton, no pH/speciation prediction, no direct biomass credit, no same-stage reuse. Reuse allocateResources for simultaneous NH4/NH3 competition. Signed acid ledger diagnostic only. Existing combined ammoniacalN must be split by provenance at later connection, not inferred from pH; legacy plant credit replacement deferred. Next 13c isolated kernel. No code/CI yet; upper hierarchy denominators unaudited.


EC-07chem-16d-13c (3/10): added engine/src/models/dawn-lab-organic-nitrogen-assimilation.mjs isolated assimilation kernel, simultaneous finite NH4/NH3 allocation with explicit carbon skeleton, electron/H-ion/work budgets. Organic N ledger implies fixed associated carbon ratio, not separate duplicate stock. Demand in mol N, equal default fractional weights. No biomass credit, no implicit skeleton synthesis or energy credit. Next 13d local elemental/charge/work tests, including zero, competition and invalid inputs. No new CI verified; upper hierarchy denominators unaudited.


EC-07chem-16d-13d (4/10): added local fixture evaluation/dawn-parameter-lab-v1/organic-nitrogen-assimilation-local.mjs and dedicated CI; 1458 factorial cases + 6 explicit competition/zero/invalid cases = 1464. C/N/H/O/charge/work closure, input immutability, nonnegative, weighted electron competition, depletion. 3s target/6s stop. CI not yet verified; next 13e record or repair. No production changes.


EC-07chem-16d-13e (5/10): dedicated CI 51862610764 job 160340858776 success; library integrity 51862610807 success; Pages 51862608973 in progress at initial check. Log excerpt: 26-12-25T23:13:38.2916629Z {\"cases\":1464,\"maxResidual\":3.552713678800501e-15,\"elapsedMs\":32.655162000000004,\"heapBytes\":5112544}\n2026-12-25T23:13:. Next 13f connect reduction/fixation by explicit provenance and finite budgets, no legacy biomass credit. Upper hierarchy denominators unaudited.


EC-07chem-16d-13f (6/10): added engine/src/models/dawn-lab-coupled-nitrogen-assimilation.mjs sequential donor/acceptor then assimilation wrapper. Explicit NH4/NH3 stocks; nitrate product NH4 and fixation product NH3 split by extents, transient combined ammoniacalN removed from final state, no double credit. Remaining electron/H-ion/work budgets shared across stages; acceptor priority is provisional sequential policy, not biological calibration. No production changes. Next 13g aggregate conservation/competition tests. CI not verified.


EC-07chem-16d-13g (7/10): added evaluation/dawn-parameter-lab-v1/coupled-nitrogen-assimilation-local.mjs and dedicated workflow; 648 factorial + 3 explicit cases = 651 planned checks, aggregate C/N/H/O/charge/work closure, provenance, nonnegative, immutability, depletion and no duplicate ammoniacalN stock. 3s target/6s stop. CI pending; next check result before 13h legacy regression. No production changes.


EC-07chem-16d-13g CI verified (7/10): CI 51863001280 job 160342120282 success, 651 cases, maxResidual 8.881784197001252e-15, elapsedMs 81.62249, heapBytes 6285648. Integrity 51863001349 success; Pages 51862999223 in progress at check. Next 13h legacy comparison and duplicate-credit regression; production unchanged. Upper hierarchy denominators unaudited.


EC-07chem-16d-13h (8/10): added evaluation/dawn-parameter-lab-v1/nitrogen-assimilation-legacy-comparison.mjs and CI running it plus existing EC bio uptake fixture. 54 paired root-carbon vs explicit assimilation conditions, N conservation, finite work/electron/skeleton limitation, negative control detects duplicate legacy biomass credit. Legacy root and microbial models unchanged; this is a local comparison, not a production replacement or full microbial chemistry equivalence. Next 13i CI and performance evidence. CI pending.


EC-07chem-16d-13i (9/10): final comparison CI 51863235979 job 160342873265 success, including existing EC bio uptake fixture. Metrics 3:19:15.4168261Z {\"cases\":54,\"maxResidual\":0,\"elapsedMs\":12.942409000000001,\"heapBytes\":5103360}\n2026-12-25T23:19:. Library integrity 51863235930 success; Pages 51863234090 in progress at check. Prior single kernel 1464 and coupled 651 cases passed. Next 13j evaluation/handoff; production integration, ATP/pH calibration and long-term spatial tests remain outside scope. Upper hierarchy denominators unaudited.


EC-07chem-16d-13j (10/10): close local organic nitrogen assimilation scope; adopt isolated and coupled kernels as reusable experimental assets. CI 51862610764: 1464 cases, residual 3.552713678800501e-15, 32.655162ms; CI 51863001280: 651 cases, residual 8.881784197001252e-15, 81.62249ms; CI 51863235979: 54 comparison cases residual 0, 12.942409ms plus legacy EC uptake 14 arms 158.818913ms. Pages 51863234090 completed/cancelled. No production replacement, skeleton synthesis, ATP/pH calibration, donor thermodynamic gating, or spatial integration. Next proposed 16d-14a audit remaining chemistry/ownership gaps and reconcile formal hierarchy before selecting implementation; specifically carbon skeleton supply and product-to-biomass transfer without double credit, finite donor/work/buffer ownership. No new code in 13j. Upper hierarchy denominators still unaudited; do not claim full 16d completion.


EC-07chem-16d-14a: preliminary remaining-interface audit from recorded contracts, not full source audit. Open gates: (1) explicit carbon skeleton supply and C/H/O ownership; (2) organic N product to biomass transfer with C/N/P stoichiometry and replacement of legacy direct nitrate credit; (3) donor gating/bounded equivalent storage, finite work and buffer ownership; (4) local combined regression and sustained balance; (5) spatial tests only after local gates, then 19/133 fixed C/F drought comparison. ATP and pH calibration remain separate unless required for local stability. Next 14b source audit of carbon skeleton and biomass interfaces, then define bounded implementation cards. No code changes; upper hierarchy counts remain unaudited; do not treat this preliminary list as exhaustive chemistry audit.


EC-07chem-16d-14b: inspected carbon-oxidation (explicit CH2O only, photosynthesis supplies fuelC not skeletonC), microbial-growth-budget (guild biomass C with implicit .1 N/.01 P; plant reserve and N/P separate, direct mineral uptake; private fixation proxy), organic-pools (bulk CNP transfers, no molecular identity), and CHEMISTRY-AUDIT ordered gates. Root-carbon direct mineral credit previously audited. No existing inspected kernel supplies explicit C5H6O5 or transfers glutamate into biomass with molecular closure. Do not reinterpret generic labileC or add organicN without associated C debit. Proposed bounded 14 sequence: a preliminary audit, b source audit, c skeleton reaction contract, d kernel, e local tests/CI, f biomass transfer contract, g kernel, h local tests/CI, i combined ownership test, j evaluation; provisional 10 cards, split if needed. 16e substrate/mineral, 16f physical water, 16g spatial gates remain. Next 14c evaluate representative skeleton synthesis stoichiometry and finite energy; no code changes. Audit is scoped, historical inventory remains open.


EC-07chem-16d-14c (3/10 provisional): skeleton supply contract, base 50e0bc9d075f24e9885b722cdf657eeb2eb4f696; index CI [51863753557](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51863753557) success. Adopt a provisional lumped oxidative material boundary, not a mechanistic TCA or calibrated metabolic pathway: 6 CH2O + H2O -> C5H6O5 + CO2 + 8 H+ + 8 e-. C/H/O and charge balanced (6/14/7 atoms, net charge 0). 5 CH2O -> C5H6O5 + 4 H+ + 4 e- is an analytical carbon-retaining alternative only, not a second production pathway; no-synthesis is the frozen null. The 6-C version explicitly represents carbon loss, not a measured yield. Per mol skeleton: debit fuelC 6*.012011 kg elemental C, water .0180154 kg molecular, credit skeletonC 5*.012011 kg elemental C, co2C .012011 kg elemental C and each 8 mol electron/proton equivalents; acidEqMol += 8 as diagnostic boundary ledger, never a second H stock. Require finite explicit electron and proton capacity ceilings >= current stock (both are proxy capacities, not free aqueous particles); debit neither generated equivalent twice nor reserve headroom as a separate physical stock. Demand mol skeleton; extent=min(demand, fuelC/(6*.012011), water/.0180154, workKJ/costKJPerMolSkeleton, (electronCapacityMol-electronSupplyMol)/8, (protonCapacityMol-protonSupplyMol)/8). Explicit positive finite work cost required; debit work once and report use, no isolated energy credit or ATP calibration, no assertion of net thermodynamic feasibility. Stage output only; subsequent assimilation uses skeletonC and the same shared equivalents once. No generic labileC reinterpretation, no concurrent full oxidation for consumed fuel, no duplicate water or organicN carbon. Reuse allocateResources for coupled finite inputs and virtual headroom, carbohydrate constants/units from carbon-oxidation (blob 9b6b14db), donor bookkeeping (ba47eca8; CI 51803899901 as recorded), assimilation interface (4ed6853a; CI 51862610764 as recorded); prior source audit found no equivalent skeleton kernel. Catalog and bounded source searches (oxoglutarate/skeletonC/glutamate) gave no additional candidates; search endpoint empty even for allocateResources, hence not exhaustive. Next 14d isolated opt-in kernel; 14e deterministic single-compartment analytical extent, zero stocks, saturation, invalid/nonfinite, conservation C/H/O/charge/work, immutability, no-synthesis reference and staged assimilation debit check; tolerance 1e-10 mol, 3s target/4.5s diagnosis/6s stop. 14f biomass contract remains separate; production, kinetic/thermodynamic calibration and spatial gates unchanged. No numerical code/test changes in 14c.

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


## Deferred classification register — FIBER-01 (2026-12-26)
User decision: maintain an explicit register of unresolved classifications; do not interrupt the current gate to solve each. FIBER-01 OPEN: NDF includes cellulose, hemicellulose and lignin (operational assay, not a pure chemical species). Separate potentially microbially metabolizable polysaccharides from recalcitrant material; distinguish chemical energy from organism-accessible energy. Do not assign all NDF to X or assume all NDF is digestible; keep unresolved fraction explicitly tagged, mass accounted once, no invented metabolic yield. Revisit after completion of current 04R biomass composition sequence, before dependent integration that requires fiber energetics. No new implementation or change to current R2 research priority. Record future unresolved items with ID, issue, provisional treatment, dependency, revisit trigger and status.


## Deferred classification register — ASH-01 (2026-12-26)
User-approved OPEN item: ash is an operational combustion residue, not exact in-vivo mineral mass or chemical speciation. Investigate Ca, P, K, Na, Mg, Fe and other mineral ownership, bone/carcass/soil/plant pathways. Do not add measured ash wholesale to X or double count already tracked P or other elements; keep unresolved mass explicitly tagged within the mass balance, without invented composition. Revisit after current 04R sequence and before dependent mineral integration. Current R2 priority unchanged; no model changes.


## 04R-2 microbial reference checkpoint (2026-12-26)
Verified Neurohr & Amon 2020 Table 1, https://pmc.ncbi.nlm.nih.gov/articles/PMC8777196/ DOI 10.1016/j.tcb.2019.12.006. Exponential aerobic culture E. coli water 70% wet (70–74), yeast 68% (60–80); dry mass protein 55/51, lipid 9/7, carbohydrate 8/27, RNA 21/11, DNA 3/0.3, ions and metabolites 4/4 percent respectively. Yeast dry sum 100.3%; retain rounding uncertainty, no forced normalization. Ranges are marginal, not independent feasible combinations. Proxy only, not soil community calibration. NUCLEIC-01 OPEN: nucleic acid C/N/P ownership and degradation, defer until 04R ends, no double count or invented energy. R2 remains open pending source-backed plant and animal reference consolidation. No code changes.


## 04R-2 plant reference checkpoint (2026-12-26)
Feedipedia fresh aerial parts, https://feedipedia.org/node/11899 (Cenchrus ciliaris) and https://feedipedia.org/node/11770 (Echinochloa pyramidalis). Dry matter wet basis 30.1/27.7% (ranges 18.4–46.3/22.9–31.7); crude protein 7.1/6.5, ether extract 2.1/1.5, ash 9.1/8.5, NDF 75.1/73.6, ADF 46.6/44.9, lignin 6.8/6.5 percent DM. Gross energy 18.3/18.1 and estimated ruminant ME 8.0/8.1 MJ/kg DM. P 1.7/1.5 g/kg DM. Operational assays overlap, different sample counts, NDF/ADF/lignin nested, some values predicted; not a closed molecular composition or universal digestibility. FIBER-01 and ASH-01 remain open. No forced residual normalization or assignment of energy to X. R2 remains open for animal source consolidation. No model changes.


## 04R-2 carnivore reference checkpoint (2026-12-26)
Hendriks et al. 1997 DOI 10.1111/j.1439-0396.1997.tb00733.x; thesis Table 1 https://mro.massey.ac.nz/bitstream/10179/2797/1/02_whole.pdf#page=168. 20 adult domestic cats (14 male, 6 female), hair-free empty body, wet mass percent water 62.3 (53.7–66.8), lipid 11.2 (6.22–23.6), crude protein male 21.7 (19.1–23.3), female 20.0 (18–22.2), ash 4.5 (3.4–5.5), undetermined 0.9 (0.2–1.5), calculated by difference. Marginal ranges not joint feasible bounds; crude protein includes nonprotein N; no forced normalization or direct assignment of difference to X. Proxy for lion only, not calibrated lion data. Ash P 18.6 g/100g ash, Ca 32.6; avoid double counting. R2 remains open pending verified herbivore source; earlier deer/cattle figures not accepted without source confirmation. No model changes.


## 04R-2 reference gate closed (2026-12-26)
Cattle empty-body dataset Table 12, Animals 2022 12:3554 https://pmc.ncbi.nlm.nih.gov/articles/PMC9774178/ : N=101 records per component, wet mass mean (min–max) water 58.05 (45.50–73.40), fat 19.20 (2–33.50), protein 18.51 (14.08–24.06), ash 4.27 (1.45–6.55) percent. Mean sum 100.03, retain rounding; marginal ranges not joint feasible bounds. Grazing steer alternative Table 11 https://doi.org/10.1111/j.1740-0929.2005.00260.x : water 69.1, protein 20.3, fat 5.8, ash 4.7%, energy 7.27 MJ/kg; separate scenario, not mixed independent components. Cattle proxy for wild herbivores; earlier deer values unverified and excluded. Plant, carnivore and microbial checkpoints already recorded. R2 closed as reference research only, no calibrated species or molecular closure. R3 next constrained nonnegative initialization with known pools fixed, element/mass/energy ownership, infeasibility diagnostics; FIBER-01, ASH-01, NUCLEIC-01 deferred. No model or Pages changes.


## User design checkpoint: dynamic organism composition and X candidates (2026-12-26)
Record candidate X constituents, not automatic assignments: nucleic acids, cellulose/hemicellulose, lignin, calcium compounds, essential inorganic elements Na/K/Mg/Fe etc., vitamins/cofactors and other metabolites. Exclude already owned mass and known recoverable fuels; FIBER-01, ASH-01, NUCLEIC-01 remain deferred. User proposes animal, plant and microbial generic models with dynamic composition driven by energy and finite nutrient availability, rather than fixed species composition. Animal protein growth/repair and lipid storage; plant structural growth and starch storage; microbial growth and organism-specific storage. Reference composition data serve initialization and validation, not forced reset. Element/compound/function layers, one physical stock owner, derived elemental totals; no synthesis from energy alone. Calcium carbonate links to future ocean/geology, net atmospheric CO2 effect not assumed. Proposed next R3 functional material dictionary and existing pathway audit before complex inverse fitting; formal roadmap revision and implementation pending. No model changes.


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
