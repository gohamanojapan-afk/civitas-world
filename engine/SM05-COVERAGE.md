# SM-05 preliminary coverage

Source: approved transcript 0564-assistant.txt / 0565-user.txt, old tree 3c90c6ae67ea91a4aba3077b63ddeb5ab1c78bc3. Partial evidence is not completion.

Canonical checklist wording from pinned user approval; section evidence retained as candidate, not certified semantic equivalence.

| # | Approved item | Requirement | Status | Evidence / remaining |
|---|---|---|---|---|
| 1 | 都市形成 | 人口・食糧余剰・交易・行政・宗教・産業による都市の自然形成 | partial | urbanFormationHazard (external eligibility; no event selection) |
| 2 | 都市階層 | 集落・村・町・街・小都市・中都市・大都市・都市圏の可逆的発展 | partial | urbanPopulationTier; urbanTierAfter (external persistence tracking) |
| 3 | 都市機能 | 人口規模と行政・商業・工業・学術・宗教などの都市機能を分離 | partial | urbanFunctionProfile (ten independent axes) |
| 4 | 都市収容能力 | 住宅・食糧・水・雇用・公共サービス・交通による動的収容能力 | partial | physicalUrbanCapacity |
| 5 | 都市成長 | 出生・死亡・移住・雇用・住宅開発による都市成長 | partial | urbanMigrationSignals (normalized inputs; SM03 owns population) |
| 6 | 都市集積 | 企業・労働者・市場・知識の集積による生産性向上 | partial | urbanAgglomeration |
| 7 | 都市過密 | 地価・住宅費・混雑・環境負荷による集積の不経済 | partial | urbanCongestion |
| 8 | 都市圏形成 | 通勤・交易・物流・生活圏による行政境界を越えた都市圏形成 | partial | urbanLinkage |
| 9 | 都市間競争 | 雇用・賃金・教育・文化・交通・生活費による都市間競争 | partial | urbanAttractiveness |
| 10 | 首都機能 | 首都・最大都市・経済中心・宗教中心・学術中心の分離 | partial | urbanCenterProfile (independent IDs; designation external) |
| 11 | 都市縮小 | 人口流出・産業衰退・財政悪化による都市階層の降格 | partial | urbanTierAfter (demographic and fiscal coupling pending) |
| 12 | 都市再生 | 既存設備・文化遺産・新産業・交通再建による都市復興 | partial | urbanRecoveryScore (candidate weights) |
| 13 | 産業分類 | 十二種類の基本産業と新産業の自然成立 | partial | INDUSTRY_CLASSES; industryClassification (new IDs permitted) |
| 14 | 生産階層 | 一次資源・基礎素材・加工製品・高度製品の四層生産構造 | partial | industryClassification (four material layers; network coupling pending) |
| 15 | 生産関数 | 労働・資本・土地・技術・中間投入財による生産 | partial | potentialIndustrialOutput |
| 16 | 生産制約 | 必須投入財・設備・技能・資金による生産制約 | partial | constrainedIndustrialOutput, industrialInputRequirements |
| 17 | 生産設備 | 設備容量・稼働率・劣化・技術適合性の分離 | partial | effectiveFacilityCapacity |
| 18 | 技術導入 | 理論知識・実用技術・生産能力・社会普及の四層構造との接続 | partial | industrialTechnologyCapacity (SM15 layers; candidate production multiplier) |
| 19 | 生産方式 | 複数生産方式・代替原材料・代替技術を許容 | partial | productionAlternatives (independent recipe feasibility; joint allocation pending) |
| 20 | 生産性 | 労働生産性・資本生産性・資源効率・全要素生産性を分離 | partial | industrialProductivity |
| 21 | 規模の経済 | 固定費・専門化・設備共有による規模の経済 | partial | averageProductionCost (fixed cost dilution; specialization pending) |
| 22 | 規模の不経済 | 管理負担・混雑・供給制約による規模の不経済 | partial | industrialScalePenalty (candidate normalized pressures) |
| 23 | 産業集積 | 関連産業・技能・物流・知識の地域集積 | partial | industrialClusterProfile (candidate aggregation; productivity coupling pending) |
| 24 | 産業革命 | 持続的な複合技術革新と産業構造変化による産業革命 | partial | industrialChangeSustained (candidate conjunction; external duration tracking) |
| 25 | サービス産業 | 時間・設備・人員・利用者によるサービス供給能力 | partial | serviceOutput |
| 26 | 企業形成 | 需要・期待収益・技能・資金による企業の自然成立 | partial | firmFormationHazard (candidate utility; external eligibility) |
| 27 | 企業形態 | 商家・家族企業・共同体・株式会社・国営企業などを許容 | partial | enterpriseFormHazards (six approved example forms; external institutional eligibility) |
| 28 | 企業収益 | 売上・投入費・賃金・物流費・税・減価償却による収益計算 | partial | operatingProfit |
| 29 | 企業投資 | 期待収益・資金調達・需要予測・設備状態による投資 | partial | productiveCapitalAfter |
| 30 | 企業成長 | 内部留保・再投資・信用・市場拡大による企業成長 | partial | productiveCapitalAfter |
| 31 | 企業再編 | 企業合併・買収・分割・国有化・民営化を許容 | partial | enterpriseReorganization (additive stock conservation; legal changes pending) |
| 32 | 企業破綻 | 資金不足・債務超過・生産停止・清算を分離 | partial | firmFinancialDiagnostics |
| 33 | 資産承継 | 企業破綻後の設備・技能・資産・知識の承継 | partial | assetSuccession (exact additive stock partition; knowledge and skill transfer pending) |
| 34 | 労働市場 | 産業別・地域別の労働需要と供給の調整 | partial | laborBalance |
| 35 | 賃金形成 | 生産性・労働需給・技能・交渉力・制度による賃金形成 | partial | wageAfter (candidate) |
| 36 | 技能形成 | 教育・実務経験・技能継承・技能喪失による労働能力変化 | partial | skillAfter (candidate) |
| 37 | 産業間移動 | 賃金・雇用・技能適合性・移動費用による産業間労働移動 | partial | laborMobilityUtility (candidate; actual flows pending) |
| 38 | 失業 | 摩擦的・構造的・循環的失業と労働力不足を許容 | partial | laborMarketBalance |
| 39 | 階級変化 | 産業構造・所得・資産所有による社会階級構成の変化 | partial | classEconomicProfile (axes only; transitions pending) |
| 40 | 物質収支 | 原材料・製品・副産物・廃棄物・輸送中在庫の収支管理 | partial | industrialInventoryAfter |
| 41 | 供給網 | 多段階の産業間投入産出ネットワーク | partial | inputOutputEquilibrium |
| 42 | 在庫管理 | 原材料・仕掛品・製品・戦略備蓄の独立管理 | partial | industrialInventoryAfter |
| 43 | 需要分類 | 家庭・企業・政府・軍事・投資・外国需要を分離 | partial | totalIndustrialDemand |
| 44 | 市場形成 | 地域市場・広域市場・国際市場の自然形成 | partial | marketFormationScore (candidate; formation decision pending) |
| 45 | 価格形成 | 需給・在庫・生産費・競争・期待による価格形成 | partial | industrialPriceAfter |
| 46 | 需要代替 | 相対価格・所得・品質・技術による製品代替 | partial | substituteDemand (candidate utility; capacity allocation pending) |
| 47 | 比較優位 | 機会費用・資源・技能・技術による地域間分業 | partial | opportunityCost |
| 48 | 国際分業 | 地域間の産業特化と相互依存の自然形成 | partial | regionalSpecialization (location quotient diagnostic; trade coupling pending) |
| 49 | 産業依存 | 品目・供給元・企業・輸送経路別の依存度 | partial | industrialDependencies (input validation only) |
| 50 | 供給途絶 | 必須中間投入財の不足による産業間連鎖 | partial | sequential shortage test |
| 51 | 供給網再編 | 代替供給・在庫放出・生産方式変更・国内生産による適応 | partial | supplyRecovery (nonoverlapping supply quantities; network allocation pending) |
| 52 | 経済制裁 | 制裁対象国・制裁実施国・第三国への経済的波及 | partial | landedImportPrice (tariff only) |
| 53 | 経済統合 | 関税・市場統合・制度・物流費の変化による経済統合効果 | partial | landedImportPrice |
| 54 | 実質生産 | 名目生産額・実質生産額・物理的生産量を分離 | partial | realValueAdded |
| 55 | 付加価値 | 中間投入の二重計上を防止した付加価値集計 | partial | aggregateValueAdded, perCapitaOutput |
| 56 | 生活水準 | 所得・物価・住宅・公共サービス・栄養・余暇による生活水準 | partial | livingStandardProfile (normalized axes; group aggregation pending) |
| 57 | 経済成長 | 労働・資本・技術・産業構造による経済成長 | partial | realOutputGrowth (diagnostic only; endogenous drivers pending) |
| 58 | 景気循環 | 需要・在庫・投資・雇用・信用の相互作用による内生的景気循環 | partial | economicFeedbackSignals (diagnostics only; endogenous feedback pending) |
| 59 | 国家分裂 | 国内供給網の国際化と関税・通貨・制度変更による経済変化 | partial | landedImportPrice (partial) |
| 60 | 経済的自立 | 政治的独立と経済的自立性を分離 | partial | economicAutonomyProfile (independent axes) |
| 61 | 産業衰退 | 需要減少・技術陳腐化・資本流出・供給途絶による産業衰退 | partial | industryDeclineProfile (independent pressures; stock dynamics pending) |
| 62 | 辺境経済 | 地方共同体・非国家主体・抵抗勢力の独立経済を許容 | partial | localEconomicBalance (flow diagnostic independent of state status) |
| 63 | 産業復興 | 残存設備・技能・資金・需要・供給網による産業復興 | partial | recoveryCapacityProfile (inputs in common output units; allocation pending) |
| 64 | 文明中心移動 | 都市・産業・金融・学術中心地の移動と後発地域の逆転 | partial | economicCenterShares (real output shares; other centers pending) |
| 65 | 時間刻み | 生産・市場・投資・雇用・都市形成の個別更新間隔 | partial | economicUpdateCadence (fixed calendar boundaries; adaptive updates pending) |
| 66 | 更新責任 | 実体経済・人口・土地・金融・物流の更新責任分離 | pending | Further mapping and verification required |
| 67 | 係数管理 | 生産・価格・集積・投資・労働関連の暫定係数管理 | partial | SM05_PARAMETERS; sm05ParameterValues (ten source candidates; engineering bounds provisional; other coefficients pending) |
| 68 | モデル接続 | 食糧・人口・金融・政治・外交・技術・環境との接続 | pending | Further mapping and verification required |
| 69 | 歴史保存 | 都市・企業・産業・経済危機・産業革命の永久保存 | pending | Further mapping and verification required |
| 70 | 検証条件 | 物質収支・労働収支・産業発展・供給途絶・経済復興の検証 | pending | Further mapping and verification required |
