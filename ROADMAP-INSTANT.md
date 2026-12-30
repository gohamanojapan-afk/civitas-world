# CIVITAS — 即時モード対応・小工程ロードマップ v1（2026-12-25 JST）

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


## 2026-12-30 軽量開発方針の追加（現行）

一回一目的・最小実装・過度な精緻化の禁止・早期終了／停止基準を `WORK-INSTRUCTIONS.md` と `AGENTS.md` に反映。既存モデル・実験・工程構成は変更しない。前回の方針コミット `e178f6c9e4c169b233ee6c213104da9b70852ea9` は対象CI 4/4成功。次工程は従来どおり U2/6（U1完了、詳細は直後の既存記録）。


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
1ターン1カードを維持。既存資産照合→契約→最小実装→V1（代表正常/境界/異常、通常3〜5条件、重要保存則必須）→記録/コミット/関連CI。V2を関連機能群完了時、V3を研究目的に合わせて、VDを問題発生時に実施。省略した広域回帰は次の統合ゲートに明記。旧カードの科学的比較・採用基準は保持。詳細は[開発指示](WORK-INSTRUCTIONS.md)。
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

## 2026-12-29 WAR-03b-1（1/6ローカル済）
ユーザー明示承認により独立較正のみ開始。[条件・検証記録](evaluation/independent-war-calibration/README.md)。540条件（較正360・未使用検証180、12家族=8+4、無援軍対照180）、一致重複0、旧990条件への一致0、2711項目合格、2回生成バイト一致（17.832/12.285ms）。戦闘実行0。条件分布・q・速度倍率は仮定、最低候補30件・3家族は暫定。固定表の採用・本体統合・WAR-07以降未承認。既存ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照・旧990条件不変。 次2/6は新CI合格後、較正360条件のみ。検証180条件は5まで未実行。

## 2026-12-29 WAR-03b較正カード（最新）
[WAR較正計画 §38](roadmap-history/2026-12-29-independent-war-design.md#38-war-03b-距離係数較正計画2026-12-29-jst)。仮想ゲームの開戦候補における攻撃側勝率70%を目標に、整数距離表と判定閾値の候補を比較する。既存warJourney・保存結果を再利用し、実戦モデルの変更なし。新較正0/6、旧独立実験6/6済。今回の承認は計画記録・ロードマップ・コミット・CI確認のみ。既存モデル・実験コード・結果・固定係数・公開ゲームは変更しない。新実験着手・固定表の採用・外交接続・WAR-07〜10は未承認。主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。

- WAR-03b-1 条件生成・対照群設定：仮想集落の条件表、ID・seed・条件重み、較正/未使用検証分割、判定定義と予算を固定する。既存990条件の重複・片側援軍・共通qの制約を確認。
- WAR-03b-2 既存戦闘モデルで勝敗データ生成：承認後にwarJourneyを直接再利用し、1条件1結果として保存。既存結果は適合する条件だけ再利用。人口台帳・非負・既存刻み回帰、未決/未完の区別、実行時間を確認。
- WAR-03b-3 距離減衰候補比較：保存結果に対して既存の距離表候補、線形、逆数、指数を比較。まずR_c=1を固定、少数候補から始め、条件別の判定・誤判定・捕捉率を比較。戦闘再計算は不要。
- WAR-03b-4 70%カットオフ探索：仮想ゲーム内で勝率70%を下限とする候補を集計比較。R_c=1で達成できないときのみ閾値調整を別候補とする。勝利可能な条件の捕捉率、判定件数・未決割合を併記し、条件を過度に絞る候補を避ける。
- WAR-03b-5 未使用条件で検証・感度評価：係数・閾値・集計規則を凍結後、未使用条件と層別感度を検証。70%未達・少数例・偏り・数値不一致なら採用保留、同じ検証集合で再調整しない。
- WAR-03b-6 固定距離表候補作成・判断ゲート：整数距離参照表、条件/範囲・丸め、適用外と不確実性、再現証拠・CI・公開要否を記録。ユーザーの採用判断まで本体に接続しない。
次1/6はユーザー実験着手承認後。

## 2026-12-29 WAR独立小工程6/6 CI・Pages確認済
実装版 [fac5a0e](https://github.com/gohamanojapan-afk/civitas-world/commit/fac5a0e58bfac4db664073928c6bb56b1d4e5e86) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444291330)・[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444291484)・[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52444289235)・化学3件、全6成功。専用job 162234707747の距離実験/成果物upload成功（war-distance artifact 18112376773）、Pages build/deploy/report成功。独立カード6/6ローカル・CI済。WAR全10工程完成0/10、固定距離表は未採用。新規開発停止、ユーザー判断待ち。今回の追記は結果保存のみ。

## 2026-12-29 WAR小工程6/6（最新）
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[結果・再現条件](evaluation/independent-war-distance/README.md)。2070走（990条件×2刻み＋45対照×2刻み）、25814項目合格、人口残差1.137e-13人、刻み差8.445e-9日/2.795e-8人/3.152e-11割合、514.567ms。旧283＋2430項目再実行合格。仮定k・q・速度、等重み条件、平均辺距離の抽象変換。候補は対照戦闘時間の残余割合、実参加時間割合と勝敗変化・損失差を区別。兵力換算の妥当性・観測較正・固定値採用は保留。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降と本体統合未承認。 次は新CI/Pages保存のみ。新規開発はユーザー判断待ち。

## 2026-12-29 WAR小工程5/6（最新）
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[感度試験](evaluation/independent-war-sensitivity/README.md)。225走、2430 assertions、旧283再実行合格。次6/6距離寄与比較、専用CI確認後。絶対k/速度の較正なしに距離係数を確定しない。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降と本体統合未承認。

## 2026-12-29 WAR小工程4/6（最新）
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[実験](evaluation/independent-war-journey/README.md)。移動/到着/帰還123項目ローカル合格、旧160合格。次5/6仮定k感度・刻み比較、独立CI確認後。距離係数の確定・実時間較正は保留。既存本体・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07以降/本体統合未承認。

## 2026-12-29 WAR小工程3/6（最新）
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[今回の実験](evaluation/independent-war-groups/README.md)。個別部隊・残存2/3撤退・主力終結、98項目ローカル合格。既存区間直接再利用、同時主力撤退は暫定未決。次4/6移動/到着/帰還、前回数値全体と新CIを確認。既存本体/ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。WAR-07〜10と本体統合未承認。

## 2026-12-29 WAR-04〜06独立実装カード（最新・暫定6）
[WAR詳細記録 §33](roadmap-history/2026-12-29-independent-war-design.md#33-war-0406-独立実装開始ユーザー明示承認2026-12-29-jst)／[実験条件・結果](evaluation/independent-war-interval/README.md)。1記録同期・2単一区間/解析比較ローカル済（新CI待ち）、次3個別部隊の閾値/人口台帳、4移動・到着・帰還、5 k感度、6距離寄与評価。全WAR工程完成0/10、05部分実装。次は独立CI確認後に実行。既存主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照は不変。WAR-07〜10および本体統合は未承認。旧停止点は歴史記録。

## 2026-12-29 独立WAR（暫定・実装停止）
[WAR再設計・交易/移住接続の決定記録](roadmap-history/2026-12-29-independent-war-design.md) の10カードを登録。WAR-01 余剰/兵力契約、02 貢納、03 宣戦抑止、04 日数、05 局地戦、06 撤退、07 降伏、08 交易/移住、09 複数局地戦（将来）、10 457検証。現位置1/10、実装0/10、孫カード分母未確定。初回は設計契約確認だけ、実装承認なし。後続は各ゲートを満たして小単位に分割し、予算・台帳・旧対照を保持。主軸カード順不変。


## 2026-12-29 独立集落設計の停止点
[集落再設計・旧チャット復元監査](roadmap-history/2026-12-29-settlement-redesign-handoff.md)。旧チャット引き継ぎの記録のみ。独立設計次回は SET-DESIGN-A（最後の集落→肉食動物・将来の防衛の質問）、設計議論のみ。実装カード・分母は未確定。主軸の既存カード順序を変更しない。TECH/TRADE停止維持。


## 2026-12-26: 04R進行順の再整理（暫定、最新）
ユーザー指示により詳細組成の検討を保存し、完成形優先へ。[生物モデル検討・完成形優先の記録](roadmap-history/2026-12-26-organism-model-checkpoint.md)。R1/R2は限定監査・原典参照のみ完了。次R3（3/6位置、2/6完了、暫定）は最小1タイル循環の既存資産・所有権・台帳の契約整理。R4 縦断プロトタイプ、R5 1タイル短期閉ループ/対照、R6 詳細化選別と空間統合復帰ゲート。旧多変数逆推定とFIBER-01/ASH-01/NUCLEIC-01/Ca鉱物・地質は保留し、既存対照・保存契約は不変。動物/植物/微生物の維持・構造・貯蔵、灰分/Ca、核酸、繊維/消化率の議論と留保を保存。前回HEAD b6aef9c46212682f817caa87adf882ab1a6d94e4 のpush CI 51907873546/51907873496/51907873527/51907873553 全成功を確認。今回文書のみ、新モデル・物理実験・Pages変更なし、今回CI未確認。旧next記載は履歴。


本書は [ROADMAP.md](ROADMAP.md) の**実行単位を小さくする補助計画**。承認済み仕様、順序・依存関係、科学的合格基準を変更しない。実際の再開位置・検証状態は [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md)。即時モードでも進めやすくするが、実行成功・計算時間・推論能力を保証しない。

## 毎回の手順（1ターン＝原則1カード）

1. main HEAD、STATE の冒頭と該当節、前回CI/Pages、WORK-INSTRUCTIONS、AGENTS、必要な旧ロードマップ・ナレッジ・モデルライブラリを確認。長い履歴は該当ID・症状・ファイル名から絞り込む。必要な証拠は省かない。
2. 下表の現行カードだけ着手。検索語・候補コード/旧CI・採否理由を記録。モデルの再実装は避け、既存関数の直接importを第一候補とする。単位・境界を合わせる薄いadapterのみ許容。新規式や既存式の変更が必要なら別カードへ。
3. 1ターンで試す機構・仮説・変更対象は原則1つ。短い決定的fixture、合否条件を先に定め、既存対照・回帰を再利用。push時の新規局所実験は原則30秒以内を目標（実測根拠でより小さな予算を設定）、従来の1.5倍診断・2倍停止を適用。長期/多数条件は個別CI・手動workflow・checkpointで分離し、単純timeout延長で回避しない。
4. 変更→限定試験→コミット→CI/Pages確認→結果保存。CI待ち中は依存するカードへ移行しない。独立の調査カードのみ並行可。失敗時は次カードでなく原因1件の最小再現・修正へ。予想外の物理挙動も結果として保存し、係数調整で強制合格させない。
5. 同じコミットでSTATE（現行ID・実装/CI・合否・次ID）、関連ロードマップ・引継ぎ・知識台帳・索引（必要時）を更新。チャットは原則400字以内。ユーザーが「続けましょう」と言えば次の実行可能カードを行う。研究計画の繰り返し説明は不要。

### 即時で進められない場合

保存則の破れ、単位/面積/時刻/境界の未解決、相反するモデル、数値不安定、地域拡大・長期の予算超過、既存物理式/承認済み設計変更が必要な場合は、無理に実装しない。最小再現と候補、未解決を記録し、必要箇所だけ高い思考量またはユーザー判断を求める。局所テスト成功≠統合・平衡・観測校正・公開完了。単一ターンで複数カードを飛ばさない。

## 現行EC優先分岐（2026-12-25）
現在 **EC-06c5b（局所CI成功、依存CI/Pages確認待ち）**、成功確認後 **EC-06c5c（洪水粒子P）**。実行カード・終了条件・各予算は [EC詳細ロードマップ](ROADMAP-EC.md) §6を参照し、原則1ターン1カード。下記A〜Dの旧工程・未完依存関係を保持するが現行命令はSTATE。

## A. 局所再開の既存カード（SINGLE-REUSE-01 の細分化）

以下は実施予定。最初は A01、全て旧研究資産を使う。候補関数の採否は実際の契約と回帰で決定。単一タイルは計算領域を縮小するだけで、物理核を簡略化する意味ではない。

| ID | 1回の作業 | 終了条件／成果物 |
|---|---|---|
| A01 | HYD-LOCAL / PLANT-CNP / MIC-CNP から局所候補を調査 | 既存source・公開関数・状態量・単位・年刻み・境界・CI・候補の重複/非互換を表に記録。採用未決は未決。数式変更なし。 |
| A02 | 既存局所水モデル単体回帰 | soilWaterStep 等の実際の既存fixtureを再利用、降水・蒸発・蒸散・浸透/地下水・外部流出の水台帳、乾燥/湿潤/非負・旧結果との差を記録。 |
| A03 | 既存植物炭素モデル単体回帰 | rootCarbonStep 等の光・有限大気炭素・CNP制約の既存pulseを再現。旧単位・境界のまま保存、非負・暗条件/不足資源。 |
| A04 | 既存植物更新モデル単体回帰 | generationStep／regenerationStep／localStep 等から適合候補の根・種子・落葉・枯死の既存fixtureを再現。乾物kg/haと元素kg/m²を混合しない。 |
| A05 | 既存分解・鉱物・微生物モデル単体回帰 | 有機物還元、休眠/維持等の適合候補と既存CNP/O2台帳を確認。水分外部指定と有限水を区別。 |
| A06 | A02–05の接続契約設計（コードなし） | 各プールの唯一の所有者、面積換算、外部CNP/水/O2台帳、時刻、反応順序、二重計上防止、適合adapterと最小対照を確定。不明なら停止。 |
| A07 | 水と植物の最小接続 | A06で確定した既存核のみを用いる。水取込/蒸散の重複なし、局所水・CNP残差・非負、独立既存fixture回帰。 |
| A08 | 落葉・分解・土壌還元の接続 | 既存核の再利用で水・CNP台帳閉合、自然死/再生・分解のpulseを観測。無理なら別途設計カード。 |
| A09 | 無干ばつの局所持続性・刻み比較 | まず10年、同一条件・2刻み。基準に基づく保存/非負、主要量5%暫定目安、微量・枯渇時刻・累積流束は別判定。動的平衡は継続する流束と状態で判定、強制しない。 |
| A10 | 5年干ばつ・再給水 | A09同初期値、無干ばつ対照と比較、回復/絶滅・遅延・保存・刻みを記録。回復を強制しない。 |
| A11 | 100年→必要時300年の局所持続性 | A09/10の予算・数値合格後に別CI。植物・土壌・微生物・水の年内位相、流束、長期変動/絶滅・回復を判別。固定holdoutを変更しない。 |

A02–05で旧CIを確認しただけなら「旧検証確認」と記録し、新実行が必要な回帰を別カードに分けられる。A07以降はA06の契約合格前に始めない。SINGLE-01/ROAD簡略固定水対照、19親133サブ・C/Fは凍結。SINGLE-01bの独自枯死式案は保留。

## B. 既存動物食物網（N4 / SINGLE-02以降、Aの適合ゲート後）

| ID | 作業 | 終了条件 |
|---|---|---|
| B01 | 草食群の既存モデル検索・単体回帰 | 摂食と出生/死亡・備蓄/維持のCNP、食料不足、ゼロ供給対照。 |
| B02 | 草食を単一タイルへ接続 | 生体量/植物/糞・遺体の移送・保存、強制生存なし。 |
| B03 | 肉食群の検索・単体回帰 | 捕食・死亡・競合・同時配分の対照保存。 |
| B04 | 肉食接続 | 捕食される量と獲得栄養の一致、捕食者・被食者の時系列。 |
| B05 | 腐肉食群の検索・単体回帰 | 腐肉配分、分解競合、資源枯渇・同時処理。 |
| B06 | 腐肉食・分解接続 | 食物網CNP、水・利用可能な資源台帳、重複消費なし。 |
| B07 | 水域がある局所の魚/水域生態検索と回帰 | 既存水域一次生産と捕食・移流の境界、陸域と重複させない。適合時だけ別接続カード。 |
| B08 | 無干ばつ・5年干ばつ・回復 | まず10年、別カードで刻み・100/300年、群ごとの存続/絶滅・資源流束を記録。 |

## C. 空間拡大（N2/N4/N5、各行は別カード。先行局所検証と互換性が必要）

| ID | 作業 | 終了条件 |
|---|---|---|
| C01 | 2タイル既存地下水頭差モデル | 等水頭/異水頭・非負・水保存。高低差と水頭差を区別。 |
| C02 | 2–5タイル既存河道・越流・盆地 | terrainSpillStep等、開閉境界、上流/下流・集水台帳。 |
| C03 | 2–5タイル水・生態・移流接続 | 局所の水・元素移送、非等面積変換、二重計上なし。 |
| C04 | 3–7タイル動物移動・干ばつ・避難 | 既存M0–M5対照、移動コスト・死亡・輸送中CNP、境界/資源/混雑。 |
| C05 | 19親133サブへ接続 | 既存C/F道路固定対照・親植生共有、サブ動物、保存・精度・計算予算。ROAD-03は前段ゲート評価後に再開判断。 |
| C06 | 25タイル・既存理想流域の統合回帰 | 旧25条件、有限海洋/大気、開閉流域、時間/空間収束と計算量。 |
| C07 | 457タイル現実地理への段階転移 | 既存実地理・地理ID固定、6/24診断・独立holdout、複数初期・10年→100/300/必要時1000年。現行気候と連成気候別、洪水・湿潤履歴・侵食等は既存主ロードマップ別カードに分割。 |

C01/C02の独立回帰はA06の契約調査後に並行可能だが、空間結合・道路効果の解釈は局所ゲート後。A/B/Cの順序は実装を強制するのでなく依存関係の確認順。物理的に成立しない実験は診断と再設計へ。

## D. その先（親ロードマップの未完工程を削除しない）

各段階直前に同じ粒度（1契約・1既存機構・1最小回帰・1統合）へ細分化。詳細は親ROADMAPとDC/NS等の原典を参照。現段階で先の係数や新しいモデルは決めない。

- H1：ナイル始祖100人口単位、狩猟/採集/魚・食料保存、身体リスク・出生死亡、遠征・道具・分業・設備。既存モデルを順次接続。自然環境での100年人間生態系。
- H2/H3：農耕・家畜・牧畜・所有/余剰/交換、不足/不平等/治安/公共制度。既存モデルと仕様を検索して一機構ずつ。
- C1/C2：労働/出稼ぎ、食料A/B/C、輸送・商人・設備・価格/税・住宅、家系/企業/金融/社会。凍結457経済対照、独立holdoutを維持。
- C3/G：457プレイ可能版、保存・決定性・再開・観察UI・Pages・性能、全球・地質等の承認済み将来工程。大規模実験は短いケース/チェックポイントへ分割。

## 工程状態の記録テンプレート

- ID / HEAD / 前提ゲート・旧CI / 検索語・採用候補・不採用理由
- 試験目的 / 対照 / 単位・刻み・境界・保存台帳 / 予測時間・1.5/2倍限界 / 合格条件
- 実装差分 / 実測時間・保存残差・非負・収束 / 実装済・CI検証済・観測未校正等
- コミット / run・Pages / 解決・未解決 / 次IDまたは停止理由

初期状態：A01 未着手。モデルライブラリ導入は [CI 51714387755](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51714387755)・[Pages 51714385960](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51714385960) 成功（対象 f5c53cc01a2da01c700a21e362578d35a5b06b31）。本ロードマップは実装結果ではない。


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


## 2026-12-25 EC-06c 生物利用への接続
EC-06c1：EC→生物接続。EC-06b洪水CI [51748440814](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748440814) 成功、8条件、最大残差1.4211e-14、44.08ms。索引CI [51748441005](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748441005) 失敗は新洪水workflowの未登録（実験失敗ではない）なので索引修正。基準HEAD 6c5d275e25dc8e8015a676a808bd7ddd209dba92。
- ソース監査：ecSpeciesのcollectibleは現時点でlabileCのみ。deadC/N/P直接回収やN/P生成は未実装。processECはlabileC酸化→CO2のみ。returnECはCO2/NH4/NO3/PO4を受け入れる。EC-05aはCO2だけ返却、shared growthBudgetStepにはNH4/NO3/PO4の植物吸収と微生物資源競争が既存。リンの吸着・脱着・風化（phosphorusStep）、炭素/酸素費用付き溶解、既存窒素変換もあり、新数理核は不要。既存洪水/風食は土壌質量＋deadCNPを移送、鉱物/吸着Pは未移送。自然粒子とEC生成物の直接同一視は禁止。
- 第一カードは [fixture](evaluation/dawn-parameter-lab-v1/ec-bio-uptake.mjs) でreturnEC→同一shared resources→growthBudgetStepを直接接続（既存kernel・係数不変）。1m²、1年192等刻み、決定論、閉CNP・酸素消費台帳、合成EC生成物のみ、post-maintenance条件（維持反応自身は対象外）、植物吸収費用/O2制約あり、直接吸収のnull対照。EC off/on×7条件＝14（空、NH4、NO3、両方、Pなし、Nなし、O2なし）、1e-10基準、3秒目標、4.5秒診断、6秒停止。ローカルNode実行成功: CNP最大2.22e-16、O2台帳最大2.74e-15 kg/m²、184.47ms。NH4+Pで微生物C成長0.000541272、植物NH4吸収0.009762674、P吸収0.001886354。NO3のみのN供給では植物NO3吸収0.009816801、微生物成長ゼロ（このdecomposer核はNH4を要求）。無酸素/EC offで吸収・成長ゼロ。N/P個別貯蔵は全植物の成長を示さない。専用CI/索引再CI待ち、公開ゲーム変更なし。
- 次 EC-06c2：溶存P↔吸着P/鉱物Pの既存phosphorusStepとshared phosphate台帳接続を局所対照で確認（同じ初期総P、吸着/脱着/風化on/off、二重計上なし）。c3：有限大気CO2→光合成、c4：既存自然分解によるN/P可用化と水輸送後の生物利用、必要時のみN/P生成の反応・費用契約（未定義はEC内部保留、無償生成禁止）。c5：風/洪水の鉱物・吸着Pの実輸送不足を必要性とともに検証、土壌stock二重計上禁止。各ゲート合格後EC-07、C/F/19親133子/457・固定holdout保持。


### EC-07chem-14 micro-gates
14a 共通酸化局所核＋旧EC互換（local pass、CI pending）。14b 逆光合成の有限水/CO2と基質H/O契約・所有権、14c 動物体水、14d 微生物/EC水返却、14e 旧CNP/水/道路対照の接続検証。各stage前にモデル再利用・予算・CI確認。[詳細](ROADMAP-EC.md)。全熱収支は後続。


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
