# CIVITAS — 現在の開発状態（最初に読む）

更新: 2026-12-25 JST。**このファイルは最新の再開位置・検証状態の唯一の短いチェックポイント**。正式な順序・設計は [ROADMAP.md](ROADMAP.md)、運用命令は [WORK-INSTRUCTIONS.md](WORK-INSTRUCTIONS.md)、監査は [ROADMAP-HANDOFF.md](ROADMAP-HANDOFF.md)、実験・不採用案の蓄積は [DEVELOPMENT-KNOWLEDGE.md](DEVELOPMENT-KNOWLEDGE.md)。GitHub main が唯一の正式開発記録。本ファイルの古いスナップショットやチャット記憶より、実際のmain HEADとCI結果を優先する。

## 現在位置・再開条件

- 主軸 **N4 / U4（動物食物網・移動と干ばつ耐性）／ECO-MOVE-02（同時フラックス・必要十分な複雑さ）**。N1–N3の局所機構と鉱物数値検証は並行未完。N5（新自然系の457統合）、H1–3、C1–3、Gは完了扱いにしない。
- この更新直前HEAD: [bc8cd2e](https://github.com/gohamanojapan-afk/civitas-world/commit/bc8cd2e7e8c0825de31f00b31ddf0320c1eeaae0)（非対称実験を記録した文書コミット）。実験コードの確認済み版: [64b4081](https://github.com/gohamanojapan-afk/civitas-world/commit/64b4081cc45b0f8ce464cff76492b0872ffac39c)。両者の差分はROADMAPとナレッジのみ。
- 局所CI: [非対称 51686168136](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686168136) **全12成功**、[資源認識 51685309329](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51685309329) 成功、[空間対照 51686160333](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686160333) 成功。これらは当該実験の実行・保存則合格であり、現実の生物学的妥当性・全球統合の合格ではない。
- 直近基礎回帰の記録（1526719）: [数値 51685294809](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51685294809)、[ブラウザ 51685294760](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51685294760)、[水理 51685294812](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51685294812)、[境界移動 51685294808](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51685294808) は成功。後続コードでの全回帰は別途必要。
- 直前HEADの[Pages 51686199598](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686199598) 成功。今回の文書のみの更新はモデル・ゲーム改修ではない。今回コミットのPages状況はmainのActionsで確認する（自身のSHA/runはコミット作成後に確定する）。
- **継続可能**: 現CIにブロッカーなし。次は非対称固定物理形状の収束対照。以下の設計は次工程の実験案であり、未実装・未検証。ユーザー承認済み方針・地理範囲を変更しない。

## 次の1工程（この順に着手）

**更新：固定形状モード実装済み、専用CI結果待ち。以下の実装計画は履歴として保持。次はCI結果の収束評価。**

1. HEAD/CIを再確認。既存 `evaluation/dawn-parameter-lab-v1/local-spatial-drought.mjs`、`engine/src/models/dawn-lab-boundary-movement.mjs`、`.github/workflows/local-drought-asymmetric.yml` を再利用。過去のセル1個ずれ条件を凍結し、固定物理offsetを別モードで追加（例えば69/4 km、4×4と8×8ではそれぞれ1/2セル。実際の面積・マスクを検証）。
2. 同じ69 km四方、閉境界、同一warming、D・移動費・初期在庫・5年干ばつ＋10年回復、384/768刻み、16/64セルで無方向とbias4 lag0/1を比較。必要に応じmatched-budgetを独立対照とし、同じ入力/面積・年次時系列/最小量・CNP・非負性・コスト・実測時間を検証。幾何が一致しなければ収束判断不可。追加の時間・空間収束が必要なら別工程。年次最小は年内最小ではない。
3. 実験前に計算予算と基準（暫定主要量5%を含め現象に応じ定義、CNPは既存許容）を記録。既存12秒上限、1.5倍進捗診断/2倍原則停止。最小回帰→専用CI、旧対照を維持。失敗も記録し無理に採用しない。非対称の100年（5年干ばつ反復）・25/457統合は固定形状/局所ゲート・予算確認後。
4. 結果・設計採否理由・残課題・次工程を本ファイルとロードマップ、ナレッジ、該当実験記録に反映して同一コミットに入れる。CI実行前後の状態を区別し、過去のpending行は履歴として残す。

## 解決済み／検証済み（限定）

- 2/3タイル保存的移動時の負の最小subnormal修正・全12腕再検証 [CI 51674668049](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51674668049)。ゼロAからの移動による再定着は一条件で確認、一般保証ではない。鉱物吸収の分割誤差は残る。
- 詳細移動M0–M5、同時net/gross/resource比較、費用・危険・備蓄・摂食・情報を条件分離。高拡散だけでも捕食者崩壊する実験あり。net flux費用の格子依存を物理距離で改善（[CI 51682136859](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51682136859)）、総個体移動量/費用の現実校正は未完。
- 世紀試験: 同一条件の4/16セル、繰り返し干ばつ; 厳密カーネル最適化は数値同一だが速度改善は全条件でない。左右対称時のstripは16〜256相当で有効、一般地形には適用不可。[CI 51684996978](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51684996978)。認識の時間遅れはproxyで、探索・知識更新の完全モデルではない。[CI 51685309329](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51685309329)。
- 非対称実験の詳細と全12時系列: [実験原データ](evaluation/dawn-parameter-lab-v1/results/local-drought-asymmetric-51686168136.json)、ロードマップ末尾・ECO-MOVE-02記録。64セル768刻み条件では資源方向付けで年5/年15捕食者の残存量が増えた。lag1は年15ではlag0に劣る。全12成功、max CNP3.886e-16、最大5.646秒。
- 既存実457、旧300年Dawn、旧20年経済、全球100年、18モデル部分接続は既存対照であって新自然史統合の完了ではない。各詳細ロードマップを保持。

## 未解決・保留（削除禁止）

| 区分 | 次に繋ぐ内容 |
|---|---|
| ECO-MOVE-02 / N4 | 固定物理形状の空間収束・全時系列、matched vs unmatched（同一状態の出発量調整は累積流量一致とは異なる）、非対称長期、M3予測/刻み依存、真のゼロ・絶滅/再定着・供給元衰退・緩衝・逆向きフラックスの検証、有限面積/個体、移動行動・費用・認識の独立較正、魚・腐肉食/分解・植物との統合。 |
| N1–N3 | 鉱物供給/吸収分割誤差・剛性、乾燥後の相/振幅・持続回復、CNP/化学種・単位変換、根圏/菌根/深部・岩石保水・毛細管・土壌肥沃度・砂漠化、地表/地下水・洪水/湖・外部境界、水相/熱/塩/大気・海洋。植物現実校正、豪州過大、衛星実データ未取得（Earthdata認証/HDF）。固定6/24/holdoutを維持。 |
| N5 | 人工複数patch→独立類似D/V/H→固定457（第一文明対象）の粗い新自然系統合、複数初期値、10/100/300/1000年、5年干ばつ後自然回復（回復しない結果も可）、水・CNP・熱の境界台帳、checkpoint・地図。固定現代気候と自然発展実験を別に保持。 |
| H1–H3 | ナイル創始100人口単位を新自然史に導入。DC009a–hの食/狩猟/魚/探索/遠征・加工・道具・設備・労働・出生/死・防衛を再接続、続いて集落/移住、農耕/牧畜/余剰・所有・交換・公共制度。 |
| C1–C3/G | 457の季節労働/出稼ぎ・臨時隊・住宅・腐敗/保存・物流と卸売/相対/長期契約、連続設備、家系/企業/金融/世代事業/政治、初版公開・保存/長期回帰、全球統合、原典18モデル/1,767要件の意味的検証。旧経済/全世界のチェックポイントは別系統の状態。 |
| 将来構想 | 地下水/工業水/農産物含有水輸送、閉鎖流域塩・岩塩鉱床、約1億年地質/鉱物・石油等と火星等の別世界地形、保留の動物・宿主微生物等。現工程の前提にしない。 |

詳細の出典・条件・過去の不成功は既存台帳に残す。旧 `WORK-CHECKPOINT.json`（DawnのDC009h-7d-4c-2など）・engine/ENGINE-CHECKPOINT.json・codex/CHECKPOINT.md は大容量の歴史/分野別台帳として保存し、その先頭status/nextを現行自然系の再開命令として使用しない。未確認事項を埋める時は根拠を明示し、全文取得できない過去チャットの「すべての内容が完全復元」とは主張しない。


## 固定物理形状試験 — 実装・CI待ち
69 km四方、閉境界、固定offset 17.25 km（4/8格子で1/2セル）、乾燥面積50%をassert。旧1セル条件は維持。既存100年warming、5年干ばつ＋10年回復、384/768刻み、bias 0/4、lag 0/1、D=95.22、mode2。既存予算式・12秒上限・1.5倍診断/2倍停止を継承。主要量5%は暫定評価目安、CNP 1e-11、非負性。年次時系列で評価し年内最小とは区別。専用CI 12条件の結果・収束判定は未取得。次はCIログを集約し空間・時間差を評価、長期試験はその後。前HEAD d0d4e09 のPages 51687480465成功確認済み。


## 固定形状CI 51687819901 — 検証結果
全12条件成功、保存誤差最大3.886e-16、実行最大3.955秒。既存空間CI 51687819740、Pages 51687817530成功。全域各種bodyの年次相対差（細格子/細刻みを分母）を比較。空間収束5%基準未達、長期・広域統合は保留。年内最小値は未測定。次工程は境界移動・資源方向付け・狩猟遭遇の格子依存性を診断し、物理距離/面積で正規化されているか検証。係数変更なし。詳細は results/local-drought-fixed-geometry-51687819901.json。
