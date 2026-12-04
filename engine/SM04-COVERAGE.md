# SM-04 preliminary coverage audit

Approved source: old civitas tree 3c90c6ae67ea91a4aba3077b63ddeb5ab1c78bc3, transcript/0562-assistant.txt and 0563-user.txt. Evidence is partial; newly added tests pending CI. Cross-layer classification does not waive verification.

Canonical checklist wording from pinned user approval; section evidence retained as candidate, not certified semantic equivalence.

| # | Approved item | Requirement | Status | Evidence / remaining |
|---|---|---|---|---|
| 1 | 食糧分類 | 食糧を栄養・保存性・生産条件の異なる品目として管理 | cross-layer pending | Further specification mapping and verification required |
| 2 | 農業生産 | 農地・労働力・設備・技術・環境による農業生産 | partial kernel | cropOutput |
| 3 | 作物適性 | 気温・降水・土壌・標高・水資源による作物別適性 | partial kernel | temperatureSuitability; cropSuitability (candidate aggregation; crop calibration pending) |
| 4 | 農業技術 | 品種改良・農具・機械化・肥料・灌漑による生産性向上 | cross-layer pending | Further specification mapping and verification required |
| 5 | 農業投入財 | 種子・肥料・水・エネルギー・設備による生産制約 | partial kernel | agriculturalInputFactor |
| 6 | 収穫逓減 | 土地・労働・資本投入における収穫逓減 | partial kernel | diminishingInputEfficiency |
| 7 | 農業暦 | 地域・作物別の播種・生育・収穫周期 | cross-layer pending | Further specification mapping and verification required |
| 8 | 土壌肥沃度 | 農業利用による地力低下と自然回復・土壌改良 | partial kernel | soilFertility |
| 9 | 農業転換 | 価格・需要・気候・技術による作物転換 | partial kernel | cropSwitchUtility |
| 10 | 食糧多様性 | 農耕・牧畜・漁業・採集による複数食糧供給源 | partial kernel | foodSourceProfile (net outputs supplied; production constraints pending) |
| 11 | 農業革命 | 複数技術の相互作用による持続的農業生産性向上 | cross-layer pending | Further specification mapping and verification required |
| 12 | 栄養需要 | 年齢・活動量・健康状態による栄養需要 | partial kernel | nutrientDemand |
| 13 | 栄養分類 | エネルギー・蛋白質・脂質・微量栄養素の独立管理 | cross-layer pending | Further specification mapping and verification required |
| 14 | 食糧消費 | 人口集団別の食糧消費と食文化 | partial kernel | foodPreferenceShares (candidate utilities; affordability and supply constraints pending) |
| 15 | 栄養充足 | 栄養素別充足率と栄養不足の評価 | partial kernel | nutrientAdequacy |
| 16 | 栄養蓄積 | 短期的食糧不足と慢性的栄養障害の分離 | partial kernel | nutritionState |
| 17 | 栄養と人口 | 栄養状態による出生・死亡・健康・成長への影響 | cross-layer pending | Further specification mapping and verification required |
| 18 | 栄養と労働 | 栄養状態による労働能力・学習能力への影響 | partial kernel | effectiveLabor |
| 19 | 食糧格差 | 階級・地域・所得・法的身分による食糧アクセス格差 | partial kernel | affordableFood |
| 20 | 食生活変化 | 所得・文化・価格・交易による食生活変化 | partial kernel | dietSharesAfter (candidate relaxation; sector coupling pending) |
| 21 | 食糧保存則 | 生産・消費・備蓄・輸送・廃棄による食糧収支 | partial kernel | foodAfterFlows |
| 22 | 食糧備蓄 | 家庭・企業・共同体・政府による独立備蓄 | cross-layer pending | Further specification mapping and verification required |
| 23 | 備蓄目標 | 二年分の戦略備蓄を暫定政策目標とし実際の備蓄量と分離 | partial kernel | reserveTarget |
| 24 | 保存技術 | 食糧品目・保存設備・技術による劣化率変化 | partial kernel | storedFoodRemaining |
| 25 | 輸送中食糧 | 輸送中在庫・到着時間・輸送損失の管理 | partial kernel | foodTransitBalance |
| 26 | 物流制約 | 食糧輸送と旅客・軍事・その他貨物の容量競合 | partial kernel | routeFoodCapacity |
| 27 | 食糧交易 | 地域間の需給・価格差・輸送費による食糧交易 | partial kernel | foodTradeMargin |
| 28 | 輸入依存 | 食糧自給率と輸入依存・供給元集中度の分離 | partial kernel | foodDependency, supplyConcentration |
| 29 | 供給強靱性 | 備蓄・代替供給・代替食糧・輸送経路による供給強靱性 | partial kernel | foodResilience (nonoverlapping edible equivalents; route allocation pending) |
| 30 | 交易途絶 | 戦争・災害・制裁による供給途絶と代替調達 | partial kernel | reserveDepletionTime |
| 31 | 食糧価格 | 需給・在庫・生産費・期待・物流による食糧価格形成 | partial kernel | foodPriceAfter |
| 32 | 需要弾力性 | 必需品としての食糧需要と品目別代替需要 | partial kernel | grainDemand |
| 33 | 農業収益 | 農業売上・投入費・地代・賃金・税・債務による農業収益 | partial kernel | farmProfit |
| 34 | 農業投資 | 農業収益・資金・信用・期待による農業投資 | partial kernel | feasibleFarmInvestment |
| 35 | 土地所有 | 土地所有・耕作・収益・地代・徴税権の分離 | cross-layer pending | Further specification mapping and verification required |
| 36 | 農村階級 | 地主・農民・労働者などの所得・資産・政治力変化 | partial kernel | distributeFarmSurplus (exact minor units; class wealth and political influence pending) |
| 37 | 農業労働移動 | 農業生産性向上による他産業への労働移動 | partial kernel | requiredFarmLabor |
| 38 | 食糧政策 | 補助金・備蓄放出・配給・関税・輸出制限を許容 | cross-layer pending | Further specification mapping and verification required |
| 39 | 飢饉分類 | 生産不足・物流途絶・購買力喪失・制度的排除による飢饉 | cross-layer pending | Further specification mapping and verification required |
| 40 | 飢饉判定 | 栄養不足の深刻度・対象人口・持続期間による飢饉判定 | partial kernel | famineSeverity |
| 41 | 飢饉連鎖 | 栄養不足・労働力低下・生産減少の自己増幅 | partial kernel | illustrative feedback integration test |
| 42 | 救援活動 | 国内外の食糧援助・輸送・配給・資金支援 | partial kernel | effectiveFoodAid |
| 43 | 食糧と政治 | 食糧価格・栄養格差・政策対応による政治的影響 | partial kernel | foodGrievance (candidate index; no political outcome selection) |
| 44 | 食糧と移住 | 食糧不足による移住圧力と移動可能性の分離 | cross-layer pending | Further specification mapping and verification required |
| 45 | 農業崩壊 | 戦争・災害・労働力喪失・設備破壊による農業崩壊 | partial kernel | farmInfrastructureProfile (independent axes; damage dynamics pending) |
| 46 | 農業復興 | 種子・技能・設備・資金・土地回復による農業復興 | partial kernel | farmRecoveryCapacity |
| 47 | 都市化 | 農業余剰と非農業人口の持続的増加 | partial kernel | foodSurplus |
| 48 | 文明発展 | 食糧余剰による産業・学術・宗教・文化の発展 | cross-layer pending | Further specification mapping and verification required |
| 49 | 文明衰退 | 食糧基盤崩壊による都市縮小・辺境化・文明衰退 | cross-layer pending | Further specification mapping and verification required |
| 50 | 時間刻み | 農業暦・食糧消費・物流・栄養・危機の個別更新間隔 | cross-layer pending | Further specification mapping and verification required |
| 51 | 更新責任 | 農業・物流・金融・人口・医療の更新責任分離 | cross-layer pending | Further specification mapping and verification required |
| 52 | 係数管理 | 農業・栄養・保存・価格関連の暫定係数管理 | cross-layer pending | Further specification mapping and verification required |
| 53 | モデル接続 | 地理・人口・産業・金融・政治・外交・環境との接続 | cross-layer pending | Further specification mapping and verification required |
| 54 | 歴史保存 | 農業革命・飢饉・食糧危機・農業復興の永久保存 | cross-layer pending | Further specification mapping and verification required |
| 55 | 検証条件 | 食糧保存・栄養格差・交易途絶・飢饉・文明復興の検証 | cross-layer pending | Further specification mapping and verification required |
