# SM-03 preliminary coverage audit

Source: old civitas tree 3c90c6ae67ea91a4aba3077b63ddeb5ab1c78bc3, docs/approved_sources/transcript/0560-assistant.txt. Baseline tested commit 7a8f9b3ab03bf32fa860c6e7e5f2b02da4438b9b. Kernel evidence is partial coverage, not full approval completion. Cross-layer responsibilities require integration verification.

Canonical checklist wording from pinned user approval; section evidence retained as candidate, not certified semantic equivalence.

| # | Approved item | Requirement | Status | Evidence / remaining |
|---|---|---|---|---|
| 1 | 人口保存 | 出生・死亡・移住・移動中人口を含む人口収支 | partial kernel | populationAfterFlows |
| 2 | 人口集団 | 年齢・性別・民族・宗教・階級・法的身分による人口集団管理 | cross-layer pending | state schema |
| 3 | 年齢構造 | 六種類の年齢階層と内部年齢分布による世代交代 | partial kernel | ageOneYear, ageBandTotals |
| 4 | 出生率 | 年齢・婚姻・栄養・所得・教育・文化による出生率変化 | partial kernel | expectedBirths; modifiers pending |
| 5 | 死亡率 | 年齢・栄養・医療・衛生・戦争・災害による死亡率変化 | partial kernel | mortalityHazards; response functions pending |
| 6 | 死亡競合 | 複数死亡原因の競合ハザードと死亡者の二重計上防止 | partial kernel | integerMortality; variance calibration pending |
| 7 | 人口転換 | 社会経済発展による人口転換と逆行 | partial kernel | demographicRatesAfter (externally supplied targets and time constants) |
| 8 | 世代構成 | 年齢構成による労働力・扶養負担・社会変化 | partial kernel | dependencyRatio |
| 9 | 収容能力 | 食糧・住宅・水資源・医療・雇用・物流による動的人口収容能力 | partial kernel | capacityProfile (six externally calculated capacities) |
| 10 | 収容能力の階層 | 物理的生存能力と経済的・社会的収容能力の分離 | partial kernel | populationCapacities |
| 11 | 輸入依存 | 食糧・資源輸入による人口収容能力の拡張 | partial kernel | foodSupportedPopulation |
| 12 | 人口圧力 | 人口と収容能力の比率による生活条件の変化 | partial kernel | populationPressure |
| 13 | 過剰人口 | 収容能力超過時の出生・死亡・移住・価格による段階的調整 | partial kernel | capacityShortfalls (response coupling pending) |
| 14 | 人口回復 | 戦争・疫病・災害後の人口回復と人口構造の長期的影響 | partial kernel | retainedCapacity (domain retention; age structure and recovery dynamics pending) |
| 15 | 移住分類 | 正式仕様15の十種類の移住分類と複数動機 | cross-layer pending | migration classification schema |
| 16 | 移住動機 | 経済・安全・自由・家族・宗教・環境などによる移住傾向 | partial kernel | migrationPush |
| 17 | 移住先選択 | 目的地の魅力・交通費用・社会的接続による確率的選択 | partial kernel | migrationDestinationUtility, destinationProbabilities |
| 18 | 移住制約 | 資金・交通容量・入国制度・受入能力による移住制約 | partial kernel | constrainedMigration |
| 19 | 移住収支 | 出発地・移動中・目的地の人口保存 | partial kernel | migrationTransitBalance |
| 20 | 難民発生 | 戦争・迫害・災害・経済崩壊による非自発的移動 | partial kernel | refugeeHazard, evacuationBalance |
| 21 | 難民連鎖 | 受入地域の負担と二次移住を許容し紛争を必然化しない | partial kernel | refugeeReceptionProfile (shortfalls only; secondary migration and benefits pending) |
| 22 | 離散共同体 | 故郷との送金・文化・宗教・政治・人的交流の維持 | partial kernel | diasporaConnection |
| 23 | 帰還移住 | 安全回復・故郷への帰属・資産・政策による帰還 | partial kernel | returnMigrationUtility (candidate weights; actual flows pending) |
| 24 | 移民資産 | 移住者の資産・技能・知識・文化・思想の移転 | partial kernel | splitAdditiveStocks; asset types pending |
| 25 | 旅行との分離 | 一時滞在・移住・居住地変更を分離 | cross-layer pending | state and residence events |
| 26 | 民族の独立性 | 民族を国家・宗教・言語から独立管理 | cross-layer pending | state schema |
| 27 | 民族構成 | 人口集団別の民族構成と複数起源の管理 | partial kernel | ethnicShares |
| 28 | 帰属意識 | 正式仕様12-Bの十一種類の独立した帰属意識 | cross-layer pending | identity schema |
| 29 | 世代継承 | 家庭・教育・共同体・社会環境による世代間継承 | partial kernel | inheritedIdentity |
| 30 | 言語変化 | 母語・共通語・多言語能力・言語交代の独立管理 | partial kernel | languageProficiency; mother tongue tracking pending |
| 31 | 婚姻交流 | 婚姻・家族形成による人口集団間の交流 | partial kernel | marriageContactPotential (candidate; genealogy pending) |
| 32 | 文化的融合 | 接触・世代交代・相互受容による文化的融合 | partial kernel | culturalDistance |
| 33 | 民族形成 | 持続的な共同体意識・文化的特徴・自己認識による新民族形成 | partial kernel | ethnicFormationScore; persistence delegated |
| 34 | 民族分岐 | 地域分離・言語変化・歴史経験による民族分岐 | partial kernel | ethnicDivergenceScore (candidate; no forced split) |
| 35 | 民族復興 | 休眠した民族・言語・帰属意識の再活性化 | partial kernel | ethnicRevivalScore (candidate; historical storage pending) |
| 36 | 民族系譜 | 新民族の複数起源と旧民族の永久ID保存 | cross-layer pending | genealogy storage |
| 37 | 社会統合 | 経済・言語・法的・政治的・文化的・帰属意識の六分野を分離 | partial kernel | socialIntegration |
| 38 | 法的身分 | 法的身分・実際の権利・民族・階級を独立管理 | cross-layer pending | legal status schema |
| 39 | 民族間関係 | 信頼・親和性・差別・怨恨・協力の独立管理 | partial kernel | ethnicRelationProfile; trustAfterContact (directional storage pending) |
| 40 | 社会的接触 | 教育・職場・婚姻・市場・居住による接触機会 | partial kernel | socialContactProfile; trustAfterContact (candidate rates) |
| 41 | 統合と多様性 | 民族融合を必須としない多文化共存を許容 | cross-layer pending | cross-layer invariant |
| 42 | 社会的分離 | 居住分離・制度的排除・迫害による社会統合の後退 | partial kernel | socialIntegration |
| 43 | 政治的動員 | 民族意識・不満・組織・機会による自治独立運動 | partial kernel | politicalMovementUtility |
| 44 | 歴史的故郷 | 歴史的帰属・法的領有・現在の住民意思を分離 | cross-layer pending | state and world laws |
| 45 | 人口と国家 | 人口構成変化による国家形成・統合・分裂への間接的影響 | pending | No verified dedicated kernel in this audit |
| 46 | 人口整数処理 | 整数人口と確率的端数処理による人口保存 | partial kernel | stochasticPopulationRound, allocatePopulation |
| 47 | 集団分割合併 | 人口・資産・属性・少数集団・系譜を保存した集団処理 | partial kernel | splitAdditiveStocks, mergeAdditiveStocks, mergeIntensiveAttribute; compatibility and genealogy pending |
| 48 | 時間刻み | 人口動態・移住・世代交代・民族形成の個別更新間隔 | cross-layer pending | scheduler |
| 49 | 係数管理 | 出生率・死亡率・移住率・統合速度などの暫定係数管理 | cross-layer pending | parameter registry |
| 50 | モデル接続 | 食糧・産業・金融・政治・宗教・医療・文化との接続 | cross-layer pending | integration |
| 51 | 歴史保存 | 人口変動・移民・民族形成・離散・復興の永久保存 | cross-layer pending | chronicle |
| 52 | 検証条件 | 人口保存・人口転換・難民・民族融合・少数民族維持の検証 | cross-layer pending | system verification |
