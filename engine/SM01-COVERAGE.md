# SM-01 approved checklist coverage

Pinned source: gohamanojapan-afk/civitas@3c90c6ae67ea91a4aba3077b63ddeb5ab1c78bc3, transcript/0556-assistant.txt; approval 0557-user.txt. All 32 exact pairs checked. Partial means related kernel only, not completion.

| # | Approved item | Requirement | Related function | Status |
|---|---|---|---|---|
| 1 | 創発的歴史 | 歴史を予定せず社会現象の相互作用から歴史を生成 | — | Pending |
| 2 | 数値分類 | 保存量・比率・評価値・蓄積量・価格・収支・確率・流量を区別 | validateClassifiedValue (field binding and units pending) | Partial |
| 3 | ストックとフロー | 蓄積量と流入・流出による収支管理 | stockAfterFlows; exactStockResidual; floatingStockResidual | Partial |
| 4 | 成長関数 | 線形・指数・ロジスティック・飽和・閾値・複合型を使い分け | linearGrowthAfter; exponentialGrowthAfter; logisticGrowthAfter; diminishingReturn; thresholdReached (composite pending) | Partial |
| 5 | 動的収容能力 | 技術・資源・物流・環境による収容能力の変化 | logisticRate (capacity supplied externally) | Partial |
| 6 | 収穫逓減 | 限界効用・収穫逓減と技術革新による最大効果の変化 | diminishingReturn | Partial |
| 7 | 加重平均 | 相互補完可能な要因の加重平均評価 | weightedMean | Partial |
| 8 | 幾何平均 | 相互依存する要因の幾何平均評価 | weightedGeometricMean | Partial |
| 9 | ボトルネック | 必須資源・必須条件による最小値制約 | bottleneck | Partial |
| 10 | 評価階層 | 個別能力を保持した多層的な複合評価 | hierarchicalEvaluation (model profiles pending) | Partial |
| 11 | 確率的事件 | 条件充足度に応じた確率的事件発生 | eventTendency; hazardProbability | Partial |
| 12 | シグモイド関数 | 事件発生傾向の非線形評価 | eventTendency | Partial |
| 13 | 時間補正 | ハザード率による時間刻み別発生確率の補正 | hazardProbability | Partial |
| 14 | 競合事件 | 排他的事件の競合ハザードと同時発生可能な事件の分離 | competingHazardProbabilities | Partial |
| 15 | 前提条件 | 確率判定と事件成立の必須条件を分離 | eligibleHazard (law predicates external) | Partial |
| 16 | 時間遅延 | 原因と結果の時間差を分野別に管理 | delayedSignal; delayedRelaxation (external history) | Partial |
| 17 | 社会的慣性 | 制度・思想・宗教・文化の段階的変化 | relaxToward | Partial |
| 18 | 記憶減衰 | 歴史的記憶の減衰と教育・作品・政治による再活性化 | decayMemory; memoryActivation (candidate) | Partial |
| 19 | ヒステリシス | 成立条件と崩壊条件の非対称性 | hysteresis | Partial |
| 20 | 経路依存性 | 過去の歴史・制度・資産・文化による将来条件の変化 | — | Pending |
| 21 | 正のフィードバック | 発展と衰退を自己増幅する循環構造 | feedbackLoopGain (local diagnostic; coupling pending) | Partial |
| 22 | 負のフィードバック | 過剰成長を抑制する自然な制約 | logisticRate; scaleBalance (coupling pending) | Partial |
| 23 | 非対称性 | 建設・破壊・減衰・復興速度を独立管理 | asymmetricRelaxation; independentChangeRates | Partial |
| 24 | 複数安定状態 | 異なる社会的均衡と均衡間の移行を許容 | bistableRate (candidate) | Partial |
| 25 | 規模効果 | 規模の経済と規模の不経済による自然な規模制約 | scaleBalance (candidate) | Partial |
| 26 | 尺度統一 | 単位の異なる変数の無次元化と適切な比較 | relativeScale; convertQuantity (canonical registry pending) | Partial |
| 27 | 係数分離 | 数理式と調整係数・単位・変更履歴を独立管理 | validateParameter; validateParameterRegistry (registry population and enforcement pending) | Partial |
| 28 | 係数状態 | 固定・暫定・調整済み・検証済み・実験用を区別 | validateParameter; validateParameterRegistry (registry population and enforcement pending) | Partial |
| 29 | 感度分析 | 係数変更による直接効果と他分野への波及を検証 | parameterSensitivity; outputRange (cross-model pending) | Partial |
| 30 | 極端条件 | 文明崩壊・世界統一などの極端条件での検証 | evaluateBoundaryCases; stepConvergence (world scenarios pending) | Partial |
| 31 | 結果の非強制性 | 特定の思想・宗教・国家形態を恣意的に優遇しない | — | Pending |
| 32 | 共通記述形式 | 十二種類の記述項目による数理モデルの統一管理 | validateModelDescription (18 descriptions pending) | Partial |
