# SM-02 preliminary coverage audit

Source: gohamanojapan-afk/civitas@3c90c6ae67ea91a4aba3077b63ddeb5ab1c78bc3, docs/approved_sources/transcript/0558-assistant.txt; approval 0559-user.txt.

38 approved items; 33 partial numerical evidence; 5 pending evidence; zero certified complete. Other layers not inspected.

| # | Approved item | Requirement | Related function | Status |
|---|---|---|---|---|
| 1 | 球面構造 | 北極中心の正距方位図法と球面地球モデルを採用 | — | Pending |
| 2 | 球面距離 | ハーバーサイン公式による実距離計算 | greatCircleDistance | Partial |
| 3 | 実面積 | 球面上のタイル実面積による人口・土地・資源計算 | sphericalTileArea | Partial |
| 4 | 地形構成 | 複数地形と地表被覆・標高・傾斜の独立管理 | terrainLayerProfile (independent categorical area layers) | Partial |
| 5 | 技術的克服 | 技術発展による地形制約と追加費用の軽減 | terrainCostMultiplier | Partial |
| 6 | 面積保存 | 八種類の土地利用と陸地面積の保存則 | landAreaResidual | Partial |
| 7 | 土地転換 | 需要・利益・建設能力・資金・制度による土地利用転換 | landConversionProposal | Partial |
| 8 | 集約利用 | 土地面積・収容能力・稼働率・生産効率の分離 | intensiveLandOutput | Partial |
| 9 | 土地価格 | 収益性・立地・交通・期待による土地価格形成 | capitalizedLandValue | Partial |
| 10 | 地域状態 | 未開発・荒廃・辺境化・自治の独立管理 | regionalConditionProfile (independent states) | Partial |
| 11 | 設備劣化 | 建設・維持・自然劣化・破壊・復興の独立計算 | infrastructureConditionAfter | Partial |
| 12 | 資源分類 | 有限鉱物・有限エネルギー・再生可能資源・自然エネルギー流の分類 | validateResourceClass | Partial |
| 13 | 有限資源 | 採掘による有限資源の保存則と枯渇 | resourceReserveAfter | Partial |
| 14 | 資源発見 | 探査技術・投資・地質・アクセスによる確率的資源発見 | resourceDiscoveryProbability | Partial |
| 15 | 自然回復 | 再生可能資源の自然回復と過剰利用による枯渇 | renewableStockStep | Partial |
| 16 | 採掘費用 | 品質・深度・残存量・技術・設備・労働・物流による採掘費用 | extractionCost | Partial |
| 17 | 戦略資源 | 六種類の評価軸による動的な資源重要性 | resourceStrategicImportance | Partial |
| 18 | 資源権益 | 資源所在地・所有・採掘・収益・輸出権の分離 | resourceRightsProfile (single holder per right; shared rights pending) | Partial |
| 19 | 水収支 | 降水・流入・流出・蒸発・純消費による水資源収支 | netWaterConsumption | Partial |
| 20 | 国際河川 | 上流・下流地域の水資源依存と外交的相互作用 | riverSupplyChain | Partial |
| 21 | 河川価値 | 農業・都市・交通・発電・漁業・文化・防衛の複合的価値 | geographicalValueProfile | Partial |
| 22 | 交通グラフ | 独立した交通拠点と複数交通手段のネットワーク | leastCostRoute (directed multimodal graph) | Partial |
| 23 | 交通費用 | 輸送費・時間・危険性・国境費用の一般化交通費用 | generalizedTransportCost | Partial |
| 24 | 経路選択 | 主体と目的によって異なる経路選択と複数経路への分散 | leastCostRoute; routeChoiceShares (candidate logit) | Partial |
| 25 | 混雑 | 交通需要と容量による非線形の混雑費用 | roadTravelTime | Partial |
| 26 | 容量競合 | 貨物・旅客・軍事・救援輸送の容量競合 | transportCapacityBalance | Partial |
| 27 | 交通投資 | 交通需要・将来収益・政策価値による交通網の自然発展 | transportInvestmentNPV | Partial |
| 28 | 交通拠点 | 通過交通・市場・人口・中心性による交通拠点の成長 | hubDemand | Partial |
| 29 | 経路代替 | 交通網の崩壊・迂回・容量不足・再建を許容 | leastCostRoute (disruption and bottleneck capacity) | Partial |
| 30 | 地理価値 | 八種類の戦略的地理価値と主体別評価 | geographicalValueProfile | Partial |
| 31 | 統治負担 | 実効距離・人口・交通・制度による行政負担 | administrativeDistanceBurden | Partial |
| 32 | 地理変化 | 海面・河川・砂漠化・森林・干拓などの地理的変化 | geographicAreaTransition (area and ID only) | Partial |
| 33 | 地理的記憶 | 旧首都・旧街道・廃墟・枯渇資源産地の永久保存 | — | Pending |
| 34 | 共進化 | 地理と文明活動の双方向の相互作用 | — | Pending |
| 35 | 暫定係数 | 数理係数の独立管理と検証による調整 | — | Pending |
| 36 | 時間刻み | 地理・土地・資源・交通ごとの更新間隔 | periodicUpdateDue (scheduler pending) | Partial |
| 37 | モデル接続 | 人口・産業・金融・政治・環境などとの共通変数接続 | — | Pending |
| 38 | 検証条件 | 保存則・資源枯渇・交通途絶・文明復興などの検証 | sm02-boundaries.test.mjs (local scenarios; integration pending) | Partial |

Function presence is not semantic completion. Actual geography, network routing, shared allocation, coefficient provenance, timestep convergence and world integration remain pending.
