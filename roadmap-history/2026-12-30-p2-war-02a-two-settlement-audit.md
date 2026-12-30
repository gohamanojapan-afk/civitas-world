# P2-WAR-02a：2集落・2勢力の最小構成点検（2026-12-30 JST）
## 目的と採否
ユーザー承認によりWARの7タイル検証前に2タイル（各1集落・1勢力）で独立動作可能な機能と依存を確認し、戦力が拮抗する仮想ゲーム初期条件の探索を準備する。今回の最小合格条件：既存コードの機能/依存の区別と旧本隊のみの代表ケースの2集落再実行結果を保存。数理モデル・係数・旧試験・旧データ・公開画面を変更しない。既存の戦力・地理のみの外部初期入力方針を維持し、人口や人的余剰を新規fixtureの外部入力へ戻さない。

基準main [e9d9c0e](https://github.com/gohamanojapan-afk/civitas-world/commit/e9d9c0eb98ae783c9dace511ca7a61e81c72ea5c) 文書push CI4/4成功（[索引](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52715647493)、52715647420/52715647434/52715647313）。[既存WAR-01監査](2026-12-30-p2-war-01-audit.md)、[モデルライブラリ](../MODEL-LIBRARY.md)の既存成果を再利用。以下はすべて架空のゲーム内モデル。

## 既存機能と2集落への適用
| 機能 | 既存資産・確認範囲 | 独立性/残課題 |
|---|---|---|
| 開戦候補 | [opening.mjs](../evaluation/war-visual-first/opening.mjs)、[凍結係数](../evaluation/independent-war-random/fixed-candidate.json) | 静的HTMLデータから境界候補を算出。2集落でも論理上候補比較可能だがHTML/データ形状から切り離した入口は未接続。既存閾値/同点判定・係数を維持。今回未実行。 |
| 明示距離・旅程・戦闘 | [warJourney](../engine/src/models/independent-war-journey.mjs)→[warGroups](../engine/src/models/independent-war-groups.mjs)→[warInterval](../engine/src/models/independent-war-interval.mjs)→numeric.mjs | 既存の最大規模とは無関係な独立核。明示起源・グループ・品質・距離/時刻とパラメータを受ける。防衛本隊の初期位置検査、戦闘停止条件、帰還を内包。既存条件で2起源/2本隊再実行済（下記）。ただし人口入力を必要とするため戦力のみの新契約は未確定。道路探索や自動開戦なし。 |
| 終戦・帰還 | 同warJourney、[既存共通帰還台帳](../codex/src/independent-war-shared-return.mjs) | 局所旅程の戦闘終了と帰還完了は再実行確認。共通台帳との実接続・イベント来歴は別機構。二重更新を避ける必要あり。 |
| 領土・停戦 | [WarTerritoryLedger](../codex/src/independent-war-territory.mjs)、[beginWarPause](../codex/src/independent-war-pause.mjs)、[evaluateContinuation](../codex/src/independent-war-continuation.mjs) | 領土台帳は外部確定変更を受け、停戦処理は確定戦闘イベント・人口スナップショット・位置と隣接を要求。継戦評価は明示候補/距離を要求。warJourneyだけでは領土・外交を更新しない。2集落への実接続は未検証、旧ルール維持。 |
| 戦争全体の台帳・時刻 | [WarPopulationLedger](../engine/src/models/independent-war-population.mjs)、[WarSharedReturn](../codex/src/independent-war-shared-return.mjs)、[WarEventClock](../codex/src/independent-war-event-clock.mjs) | 人口・予約・年次・確定イベント・位置に依存。旧局所V1/V2の成果は維持。戦力だけから人口情報を再構築しない。実人口連携・年度跨ぎ・実貢納・U3〜U6は別段階。 |

## 代表回帰・2起源確認（実測）
既存 [test-independent-war-journey.mjs](../scripts/test-independent-war-journey.mjs) のnone（両本隊のみ）を参照し、未動員の第3起源を除くだけで2起源・2本隊のcaseを得る。既存コード4ファイルを取得しV8の純JS実行用にimport/export包装のみ除去、関数本体、既存fixture数値、係数、許容値は変更しない。旧試験全体を実行したわけではなく、今回対象はこの代表caseのみ。既存人口の値は回帰専用であり、新規戦力のみfixtureに人口を追加する決定ではない。
- 予算：1秒想定、1.5秒診断、2秒停止。実測 11ms（包装・代表2回実行を含む）。
- 旧3起源（未動員1含む）対2起源について、グループ・イベント・対象2起源の台帳・勝敗・終戦時刻同一、入力不変。2本隊帰還済み。最大人口収支残差 1.1368683772161603e-13（許容1e-9未満）、戦闘核step数 48。
- 既存ケースの勝敗と終戦時刻を維持しただけで、戦力拮抗条件の探索、新規戦力単位の検証、領土・外交・年度統合、7タイル検証は未実施。
- 既存の演算結果の独立再現証拠は局所に限定し、Node専用CIの新規実行とは区別する。保存コード・試験は変更なし。

## 拮抗条件探索に向けた段階（未実施）
7タイル前の補助カードをP2-WAR-02配下に追加する（既存84基本カード/35規模別検証は維持。詳細分母5、必要時はさらに分割）。02a今回の監査・既存代表回帰。02b戦力・地理のみの外部契約と既存核の接続案を議論し、抽象戦力単位/固定品質の意味、帰還時の戦力収支、既存人口保存と異なる適用範囲を確定する。旧kernelの入力意味を勝手に変更しない。02c承認済み契約で、非開戦対照と拮抗した架空ゲーム初期条件の探索を最小条件で実行し、戦闘の継続・終了、両側戦力変化を可視化。探索前に「白熱」の評価指標（戦力の近さ、継続時間、両側の戦力推移等）・判定基準・予算・固定対照を確定する。02d最小2集落の独立実行の採否・残課題、初回7タイル拡張前の議論。02e合意後7タイルfixture/契約/基準を確定する元02の残作業。各工程一目的、数理変更は別承認。戦力だけから実人口や装備度を逆算しない。ユーザー承認済み第三段階構想に新しいルールを混ぜない。
## 結論/再開位置
02a完了（監査・既存代表回帰のみ、戦力のみの新規fixture未実装）。第2/3段階、WAR分類5/7・着手1/7、02/12位置、詳細02a 1/5完了、基本1/84・WAR1/12完了、規模別0/35。次02bで契約の議論（未承認の数理変更禁止）。今回変更は文書のみ、旧コード/係数/対照/公開変更なし。新文書CIはpush後確認。
