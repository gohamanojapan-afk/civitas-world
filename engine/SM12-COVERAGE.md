# SM-12 preliminary coverage audit

Source: gohamanojapan-afk/civitas@3c90c6ae67ea91a4aba3077b63ddeb5ab1c78bc3, docs/approved_sources/transcript/0578-assistant.txt; all 105 approved in 0579-user.txt.

39 partial numerical evidence; 66 pending evidence. Zero certified complete. Pending includes other layers not inspected. Partial means related function exists, not semantic or end-to-end validation.

| # | Approved item | Requirement | Related function | Status |
|---|---|---|---|---|
| 1 | 外交多次元性 | 正式仕様10の十二種類の外交評価軸を独立管理 | diplomaticProfile | Partial |
| 2 | 外交方向性 | 国家間の非対称な外交関係 | diplomaticProfile | Partial |
| 3 | 外交主体 | 国家・文明・共同体・王朝・宗教・政党・企業・非国家主体の外交 | — | Pending |
| 4 | 外交権限 | 主体ごとの法的外交権限と実際の外交活動を分離 | — | Pending |
| 5 | 外交関係層 | 政府・人物・政党・階級・住民・企業・宗教・学術機関の関係を分離 | — | Pending |
| 6 | 外交独立性 | 外交関係を領土・思想・宗教・経済関係から独立管理 | — | Pending |
| 7 | 歴史的怨恨 | 侵略・占領・迫害・条約違反などによる歴史的怨恨 | diplomaticMemoryAccumulation | Partial |
| 8 | 歴史的恩義 | 解放・防衛・援助・亡命者保護による歴史的恩義 | diplomaticMemoryAccumulation | Partial |
| 9 | 恩怨独立性 | 歴史的恩義と怨恨の同時存在を許容 | diplomaticProfile | Partial |
| 10 | 記憶継承 | 国家・民族・王朝・宗教・政党・地域への外交記憶継承 | — | Pending |
| 11 | 記憶減衰 | 世代交代と事件重大性による記憶減衰 | diplomaticMemoryAfter | Partial |
| 12 | 記憶保存 | 教育・文化財・祭典・共同体による記憶保存 | — | Pending |
| 13 | 記憶再活性化 | 歴史的事件の再評価による恩怨の再活性化 | reactivateDiplomaticMemory | Partial |
| 14 | 歴史解釈 | 歴史的事実と政治的解釈を分離 | — | Pending |
| 15 | 外交的和解 | 謝罪・補償・交流・共通利益による和解 | reconciledMemoryInfluence | Partial |
| 16 | 和解独立性 | 歴史的事実を消去せず現在の外交関係を改善 | reconciledMemoryInfluence | Partial |
| 17 | 思想親和性 | 思想評価軸の距離による思想親和性 | diplomaticIdeologyDistance | Partial |
| 18 | 宗教親和性 | 教義距離・宗派・聖地・宗教権威による宗教親和性 | — | Pending |
| 19 | 文化親近性 | 言語・民族・婚姻・文化交流による文化親近性 | — | Pending |
| 20 | 正統性競争 | 同一思想・宗教・王朝・文明内の正統性競争 | — | Pending |
| 21 | 思想横断協力 | 異なる思想・宗教間の外交協力を許容 | cooperationIndex | Partial |
| 22 | 同一思想対立 | 同一思想・宗教間の覇権争いを許容 | — | Pending |
| 23 | 体制変革外交 | 革命・復古・宗教改革による外交方針変化 | — | Pending |
| 24 | 外交継続性 | 体制変革後も条約・債務・供給網・歴史を保存 | — | Pending |
| 25 | 脅威認識 | 軍事能力・地理・拡張志向・歴史による脅威認識 | threatRecognition | Partial |
| 26 | 不完全情報 | 実際の脅威と推定された脅威を分離 | threatInformation | Partial |
| 27 | 共通脅威 | 第三国への共通脅威による外交協力 | commonThreat | Partial |
| 28 | 複数脅威 | 複数の共通脅威を独立評価 | — | Pending |
| 29 | 勢力均衡 | 強大国に対する対抗同盟の自然形成 | — | Pending |
| 30 | 強国追随 | 強大国への協調・保護・依存を許容 | — | Pending |
| 31 | 安全保障ジレンマ | 防衛力増強による相互脅威認識の上昇 | — | Pending |
| 32 | 軍備緩和 | 軍備制限・情報公開・交渉による緊張緩和 | — | Pending |
| 33 | 中立政策 | 永世中立・武装中立・非同盟を許容 | — | Pending |
| 34 | 中立保障 | 中立宣言と他国による中立尊重を分離 | — | Pending |
| 35 | 外交戦略 | 対抗・追随・中立・自主防衛・仲裁・協調の動的選択 | — | Pending |
| 36 | 条約分類 | 正式仕様10の十四種類の基本条約 | — | Pending |
| 37 | 条約独立性 | 条約の永久ID・締結主体・条件・期間の管理 | — | Pending |
| 38 | 多国間条約 | 二国間・多国間条約を許容 | — | Pending |
| 39 | 条約交渉 | 利益・費用・リスクによる条約交渉 | treatyUtility | Partial |
| 40 | 条約条件 | 発効・履行・脱退・違反条件を管理 | — | Pending |
| 41 | 履行能力 | 条約遵守意思と実際の履行能力を分離 | treatyComplianceProfile | Partial |
| 42 | 条約違反 | 違反による信頼・怨恨・国際評判への影響 | — | Pending |
| 43 | 不履行分類 | 不可抗力と意図的条約違反を分離 | — | Pending |
| 44 | 条約承継 | 政権交代・国家統合・分裂後の条約承継 | — | Pending |
| 45 | 条約競合 | 矛盾する条約義務と再交渉・仲裁を許容 | — | Pending |
| 46 | 条約履歴 | 終了・破棄された条約の永久保存 | — | Pending |
| 47 | 分野別依存 | 食糧・資源・産業・技術・金融・市場・物流依存 | importDependence | Partial |
| 48 | 依存非対称性 | 輸出国と輸入国の依存度を分離 | importDependence | Partial |
| 49 | 供給元集中度 | 輸入先・供給元の集中度評価 | importConcentration | Partial |
| 50 | 経済脆弱性 | 在庫・代替供給・輸送・外貨による脆弱性評価 | — | Pending |
| 51 | 経済制裁 | 関税・貿易制限・金融制裁・技術制限 | sanctionSupplyBalance | Partial |
| 52 | 制裁双方向性 | 制裁対象国・実施国双方への影響 | sanctionSupplyBalance | Partial |
| 53 | 第三国波及 | 制裁による第三国への経済波及 | sanctionSupplyBalance | Partial |
| 54 | 制裁適応 | 代替供給・国内生産・代替金融網による適応 | sanctionSupplyBalance | Partial |
| 55 | 経済援助 | 食糧・財政・技術・インフラ援助 | — | Pending |
| 56 | 借款外交 | 債権債務関係による外交的影響 | — | Pending |
| 57 | 援助台帳 | 援助・借款を実際の金融財政台帳に接続 | — | Pending |
| 58 | 依存と服従 | 経済依存と政治的服従を分離 | foreignSupportProfile | Partial |
| 59 | 依存脱却 | 経済的依存からの脱却・反発を許容 | — | Pending |
| 60 | 外交交渉 | 双方の利益と譲歩費用による交渉 | acceptableNegotiationOptions | Partial |
| 61 | 交渉力 | 軍事・経済・権威・代替手段・時間による交渉力 | negotiationPower | Partial |
| 62 | 外交人物 | 外交官・統治者の能力と人格を接続 | — | Pending |
| 63 | 国際仲裁 | 第三国・文明・宗教組織・国際機関による仲裁 | — | Pending |
| 64 | 仲裁能力 | 中立性・権威・信頼・実行能力による仲裁評価 | mediationCapacity | Partial |
| 65 | 国際機関 | 国際問題への共同対応による国際機関成立 | — | Pending |
| 66 | 国際規範 | 外交・通商・人権・難民保護などの国際規範形成 | — | Pending |
| 67 | 規範実効性 | 国際規範の存在・拘束力・遵守を分離 | internationalNormProfile | Partial |
| 68 | 国際秩序 | 一極・二極・多極秩序の自然形成 | — | Pending |
| 69 | 分野別秩序 | 軍事・経済・金融・学術・宗教・権威別の秩序 | worldInfluenceConcentration | Partial |
| 70 | 影響集中度 | 世界の分野別影響力集中度評価 | worldInfluenceConcentration | Partial |
| 71 | 覇権交代 | 国際秩序と中心国の自然な交代 | — | Pending |
| 72 | 冷戦成立 | 直接戦争を伴わない長期的国際対立 | — | Pending |
| 73 | 代理対立 | 第三国政府・政党・王朝・抵抗勢力への支援 | — | Pending |
| 74 | 支援目的 | 支援主体と受援主体の目的を分離 | — | Pending |
| 75 | 受援自律性 | 受援主体による支援国要求の拒否を許容 | foreignSupportProfile | Partial |
| 76 | 支援依存 | 外国支援による能力向上と自律性低下を分離 | foreignSupportProfile | Partial |
| 77 | 外交危機 | 国境・条約・聖地・外国人被害・債務などによる外交危機 | — | Pending |
| 78 | 危機段階 | 抗議・交渉・制裁・断交・軍事緊張の段階管理 | — | Pending |
| 79 | 危機可逆性 | 危機段階の省略・後退・停滞を許容 | — | Pending |
| 80 | 危機連鎖 | 同盟・依存・権威・歴史による第三国への危機波及 | crisisExposure | Partial |
| 81 | 参戦独立性 | 同盟義務と実際の参戦を分離 | — | Pending |
| 82 | 緊張緩和 | 会談・軍備制限・通商再開・文化交流による緊張緩和 | — | Pending |
| 83 | 冷戦終結 | 体制変革・経済疲弊・和解による冷戦終結 | — | Pending |
| 84 | 新対立形成 | 冷戦終結後の新たな対立構造を許容 | — | Pending |
| 85 | 国内外交支持 | 地域・階級・民族・宗教・政党別の外交支持 | domesticDiplomaticSupport | Partial |
| 86 | 国内外交制約 | 財政・経済・政治危機による対外活動制約 | externalCapacity | Partial |
| 87 | 外交資源 | 国内外への行政・財政・軍事資源配分 | — | Pending |
| 88 | 外交政治利用 | 外交問題の国内政治利用と長期費用 | — | Pending |
| 89 | 外交慣性 | 政権交代後の外交制度・条約・経済関係の継続 | diplomaticPolicyAfter | Partial |
| 90 | 民間外交 | 観光・学術・商業・婚姻・巡礼・文化交流 | civilianDiplomaticProfile | Partial |
| 91 | 官民関係分離 | 政府間関係と民間関係の独立変化 | civilianDiplomaticProfile | Partial |
| 92 | 非国家外交事件 | 辺境・企業・宗教組織などに関する外交事件 | — | Pending |
| 93 | 責任主体 | 法的領有国・実効支配主体・事件責任主体を分離 | — | Pending |
| 94 | 外交動態 | 構造的外交関係への緩やかな収束と事件による急変 | diplomaticRelationAfter | Partial |
| 95 | 履歴依存性 | 過去の同盟・戦争・援助・条約による外交判断 | — | Pending |
| 96 | 外交可逆性 | 同盟・対立・中立・和解の可逆的変化 | — | Pending |
| 97 | 外交非強制性 | 固定的な陣営・同盟・歴史進行を禁止 | — | Pending |
| 98 | 外交可視化 | 関係行列・勢力図・条約・依存関係・外交史の表示 | — | Pending |
| 99 | 外交LEGACY | 国際秩序・冷戦・和解・覇権交代・長期平和の歴史評価 | — | Pending |
| 100 | 時間刻み | 外交・条約・依存・記憶・危機の個別更新間隔 | — | Pending |
| 101 | 更新責任 | 外交・国家・人口・経済・金融・軍事・権威の更新責任分離 | — | Pending |
| 102 | 係数管理 | 外交調整・記憶減衰・脅威・親和性関連係数の独立管理 | — | Pending |
| 103 | モデル接続 | 人口・産業・金融・政治・宗教・王朝・戦争・文化との接続 | — | Pending |
| 104 | 歴史保存 | 外交関係・条約・同盟・制裁・危機・和解の永久保存 | — | Pending |
| 105 | 検証条件 | 外交方向性・条約整合・勢力均衡・冷戦・和解・長期創発性の検証 | — | Pending |

## Limitations
Directional storage, independent historical records, treaty succession, financial postings and crisis propagation are not certified. Import dependence is a scalar kernel, not sector integration. Sanctions cover physical volumes only. Domestic support requires disjoint groups. Candidate weights, half-lives and event rates require calibration. No fixed diplomatic bloc or actor limits are introduced by these kernels. Cross-layer behavior and long-run tests remain pending.
