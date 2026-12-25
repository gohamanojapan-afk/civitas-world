# EC — 環境調整装置：回収・処理・返却の独立設計と実行ロードマップ
更新 2026-12-25 JST。ユーザー指示を受けた設計・接続監査（実装ではない）。監査基準 main [7d4c883](https://github.com/gohamanojapan-afk/civitas-world/commit/7d4c883660a87f870636949fdeff4963753d8d17)。[STATE](DEVELOPMENT-STATE.md) が現在地、[INSTANT](ROADMAP-INSTANT.md) が一回一カードの入口。旧EC-01〜03の結果・A11b・N/H/C・ROAD固定対照を保存する。

## 1. 目的と非目的（ユーザー方針）
各親タイルの生態系で生じ、長期に使えない形で偏在・蓄積する老廃物を、暫定EC（Environment Conditioner）が回収、保存則の範囲で処理し、環境の利用可能な形・場所へ適度に返す。回収と返却を独立機能とし、処理も別段階にする。低蓄積でほぼ介入せず閾値付近から急速に回収、返却先が十分なら放出を抑え、不足時は在庫・輸送・生態的上限の範囲で促進する。対象はN/Pに限定せず、**現在・将来の保存台帳に登録された老廃物の全種類**を扱える共通インターフェースとする。ただし既存モデルが追跡しない元素/化学種や反応を創作して補わない。岩石・生体・正常な肥沃度・海洋/大気そのものを老廃物扱いしない。処理不能な物質は無害化済みとみなさず残す。浄化で物質そのものが消えることはない。

ECは自然の微生物・栄養循環・水文等を置き換えず、自然過程の後の残余に作用する仮設装置。文明全体の完成形を先に構築し、その後100/50/10/0%と徐々に撤去し、EC依存を診断して自然循環を改善する。自然の平衡・人口・生態系の存続・再生・観測値を強制しない。元の非EC実験を永続対照とする。

## 2. 現在の実装と積み残し（事実）
- [environmentConditionerStep](engine/src/models/dawn-lab-environment-conditioner.mjs) blob 9a62e074：labileCが固定閾値 .02 kgC/m² を越えた分の一次反応、既定4/年×strength、酸素上限、直接co2へ移動。O2:C=31.9988/12.011、39,000 kJ/kgC、利用効率.3（仮定）。内部在庫なし、回収/処理/返却が分離されていない。energyDemand既定0、used=min(available,demand)は予算テストであり実際の追加仕事ではない。余りは散逸。CH2O/H/O等は現台帳にないので生成水なし、元素H/Oの閉合・熱力学完全性は主張しない。
- [EC-02b CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51739643125) 成功（0823e471、9条件）。[EC-03 CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51740061854) 成功（24366901、通常10年、EC off/on、192刻み/年、[原データ](evaluation/dawn-parameter-lab-v1/results/ec-integrated-51740061854.json)、[fixture](.github/workflows/ec-integrated.yml)）。CNP残差最大9.992e-15 kg元素/m²、水1.944e-11 mm、累積実行854.46 ms。年10地上C off/on .0519578/.0575165、易分解C .00189375/.00249896、CO2-C .949452/.949579。ECは累積 .00600849 kgC/m² を酸化し234.331 kJ/m²放出（年1ですべて発生、年10まで同じ累積値）、追加仕事なし。従って恒久の蓄積解消・100年安定・新ECの妥当性は未証明。
- [A11b-4 CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51738092004) 成功（d071d105、[原データ](evaluation/dawn-parameter-lab-v1/results/a11b-persistence-51738092004.json)）。100年通常/干ばつlabileC .943320/.933458、CO2-C .00001863/.00001993、無機N/Pゼロ、O2約3.663。通常全C1.066中88.49%がlabileC。原因は未分離。保存された末年に w,s,activity,流束がある。統合fixtureは固定192刻み、年末位相を保てるが再開同値試験未実施。最初のEC-off連続/再始動照合を行うまで初期世界に採用しない。
- 旧ECの酸化補正のみをlegacy対照として凍結。今回、既存核・係数・fixture・保存データは変更しない。

## 3. 共通台帳と契約
物質種レジストリは単位、元素組成（既知の範囲）、所有コンパートメント、面積/体積換算、移動可能性、廃物判定、使用先、適用可能な反応IDを持つ。動的在庫は有限の waste（未処理）、product（処理済）、必要なら中間体。元タイル・輸送途中・受入タイル・境界/輸出入・EC在庫を総和で保存し、同一の物理在庫に複数所有者を作らない。未知種は明示的未対応・不回収または有限隔離（正しい組成台帳がある場合のみ）、返却先・反応を欠く場合の流量ゼロ。満杯時は回収を抑止（処理/自然分解・返却は継続可能）、未処理を消さない。

| 台帳領域 | 現状・単位 | EC接続判定 |
|---|---|---|
| 現行局所 C | co2はkg**C**/m²、labileC、deadC、植物構造/根/貯蔵/種子、活性/休眠微生物 | 初期は蓄積が実証されたlabileC、次にCNPを組にした枯死/排泄由来在庫。生体・種子・同化基質を機械的回収しない。 |
| 現行局所 N/P | kg元素N/P/m²、ammonium/nitrate/phosphate、deadN/P、植物/種子・微生物 | 不利用で偏在するもののみ。NH4・NO3・PO4は返却候補であり常時廃物とは限らない。nitriteは既存詳細・現局所未接続。 |
| 水 | 局所mm、広域m³、土壌/地表/地下水・湖/河道/海洋/大気 | 水は溶媒/反応物/生成物/移送媒体。汚水・滞留の回収は水の行先を記帳し、乾燥地の正常水を奪わない。化学水は組成導入後。 |
| O2・有限大気 | 局所kg分子O2/m²、別モデルはkg分子N2/O2/CO2/Ar | O2は消費資源、過剰も独立判定なしには回収しない。CO2換算44.0095/12.011、N2と元素N、全質量と面積の変換を一度だけ。現在O2生成消費台帳は元素O全体の保存ではない。 |
| 岩石・土壌・岩石結合P、風/水搬送堆積物 | 有限鉱物質量・独立CNPトレーサー。別の閉鎖化学実験はmol/m²でC/H/O/S/Fe/N/P、参照化学エネルギー・熱kJ/m² | 岩石を無制限のエネルギー源にしない。岩石詳細のH2、H2O、硫酸/硫化物、Fe(III)/Fe(II)等は単位/酸化状態/化学量論を互換化してから。現局所には未接続、鉱物質量と元素質量を単純加算しない。 |
| エネルギー | 旧ECは仮定kJ/m²、岩石は参照化学エネルギー、動物energyDemographyは基準食料換算/ha | 物質のような循環・貯蔵はしない。自由エネルギーと熱と外部放射を区別。基準食料換算をkJと見なさない。 |
| 将来の塩類、工業排水、商品/廃棄物等 | 統合保存台帳・化学種は導入段階ごとに照会 | 仕様追加時に登録/経路/最小試験。貨幣・人口等の保存/連続量を化学廃棄物に分類しない。 |

面積 A_i m²、局所濃度/面密度 x_i から総質量 M_i=A_i x_i。移送は総量で一度デビット/クレジット、受入密度=M/A_j。mm×m²/1000=m³。kg元素→mol原子は1000/M_r（g/mol）、分子化学種は化学量論から換算。土壌濃度、水中濃度、気相分圧等の閾値はそれぞれの物理量で定義、単一の世界共通質量閾値にしない。

## 4. 機能分離（提案式、未実装・係数未校正）
### 4.1 回収 C
各登録廃物の可採取量 W、残す下限 L、量または濃度 x、半活性閾値 θ、幅 b>0。sigmoid S(z)=1/(1+exp(-z))、f(x)=S((x-θ)/b)。暫定要求 C_req=(W-L)_+ [1-exp(-s k_c f(x) dt)]。dt年、k_c/年、strength s∈[0,1]。ゼロ供給/下限でゼロ、閾値より十分下は小さい、上で飽和。必要ならゼロ正規化sigmoid/ヒステリシスを比較（閾値チューニングで強制安定させない）。実回収は既存自然反応後の在庫・空き容量・輸送/作業可能量・共通資源配分で制限する。CNP一体の有機物は同じ反応割合で移送。回収/輸送の仕事が必要な場合もエネルギー要求とする。無償の局所passive移送をLevel 0近似とする場合は明示する。

### 4.2 処理 P
反応表: species IDs、反応物/生成物の化学量論ベクトル ν_j、単位extent、最大速度、必要エネルギー e_j、放出自由エネルギー g_j、効率、環境条件・必要な電子受容体、生成物行先。既知元素の組成行列 B に対して Bν_j=0。未モデル化元素は注記し閉鎖と主張しない。自然反応との基質/電子受容体の二重消費を禁ずる。
- 暫定段階順序: 前刻みproductを返す→既存自然過程→残余を回収→発エネルギー反応→実現したエネルギーの範囲で吸エネルギー反応→次刻みproduct。実装順はpulseで検証、回収直後の無制限な再回収・反応生成物の即時循環を禁ずる。各段階の開始在庫で上限を共通計算。EC内部O2等は搬入と消費を明示し、自然と同じ在庫から控除。発エネルギー反応で放出した分だけ利用可能仕事を計算、自己起動に必要な仕事は別途初期資源/受動経路がない限り実行不可。必要仕事に未到達なら処理待ち。
- 各候補の物質/反応速度制限後の要求量 q_j、D_j=e_j q_j（kJ）。エネルギーだけが制約なら E_j=D_j min(1,E_avail/ΣD)（ΣD=0は0）。0費用の反応は物質/速度制約のみ。複数基質・電子受容体・容量も競合する場合は既存 allocateResources の結合bundle (energyを1資源に追加、weight=1の同一達成率) を使い、実行可能な残余需要へ再分配。実際の反応extentにのみデビットし、順序独立。費用を払っても物質は増やせない。
- E_avail=Σ η_j g_j ξ_j、支出は実extent×e_j以下、η∈[0,1]。未使用仕事可能量と不可逆損失は散逸し、熱/外部への移送を明示。吸エネルギー反応の支出が生成物に化学エネルギーとして蓄えられる場合はその増分と熱を分離し、後日の回収で二重カウントしない。Level 0は旧ECの有効仕事予算（全熱力学ではない）を明示、持越しE=0。将来は反応化学エネルギーと熱/放射まで閉合。温度の強制resetや熱を無償の自由エネルギーに逆変換しない。

### 4.3 返却 R（回収・処理と独立）
生成物P、受入先資源密度 y、返却半活性閾値 θ_r、b_r>0。暫定 R_req=P [1-exp(-k_r S((θ_r-y)/b_r) dt)]、さらに受入の空き/生態利用可能容量、実行可能媒体、総在庫、必要エネルギー、輸送速度、返却強度で上限。受入資源が十分ならほぼ停止し、同じ資源の廃物判定と返却閾値は原則デッドバンドを設ける。複数経路に同じ在庫を二重配分しない。処理できても返せない場合はproduct在庫を維持。過剰窒素/リンを機械的に放出して富栄養化させない。
- 土壌：無機N/P等を土壌水/交換サイトへ、根・微生物が既存経路で吸収。非利用形への沈殿・吸着も自然処理。
- 大気：適合ガス形のみ局所air/soil gasへ、ガス交換で大気へ。気体のタイル間輸送は既存有限大気の境界を優先、共有大気の即時混合は粗視化対照であり風の再現ではない。
- 水：土壌水、地表、河川/湖、地下水、水域生態へ適合溶質を返す。水移動traceで移流、毛管上昇・洪水・堆積で陸へ戻る。降雨は水循環として返却媒体、雨が溶質を運ぶには気体溶解/エアロゾル洗浄を別台帳で実装する。蒸発で塩やPを一緒に持ち出さない。
- 風：粒子/粉塵化した適切な物質のみ。既存風食・堆積を再利用候補とするが、現関数はsoil/deadCNPを一緒に削るためEC productを直接入れない。粒子搬送adapter・沈着先の容量・開放境界に応じた飛散を別途確認。気体風輸送と粉塵沈着を区別。
- 海洋：有限海洋・河口・堆積・水域生物、ガス交換・水蒸気循環を活用。海洋は廃棄物の無限sinkではない。陸へは降雨（水/別途溶解種）、海塩/粉塵、河口交換、生物輸送など物理的に接続された時だけ戻る。海洋から不足タイルへのPなどの直接転送は禁止。
- 完了後撤去: 設定 s=0 の空ECは厳密に元の非ECモデルと一致。既に回収済み在庫は強度低下で削除せず、自然経路へ有限のdrain-down（返却不可物は環境台帳の隔離在庫へ物質同一で移譲）または保存したまま停止を区別。100/50/10/0%は収集/処理/通常返却能力の共通尺度とし、撤去時のdrain-downは別段階・別記帳とする。ゼロで新規補正なし、未知在庫も不可逆に消去しない。

## 5. 既存資産接続監査（基準HEADのソースを実読、blob先頭8桁。採用は後続回帰条件付き）
検索語: EC/conditioner/recycle/waste; 老廃物/有機物/分解/酸化還元/窒素/リン/エネルギー/資源配分; rain/ocean/aqueous/atmosphere/gas/wind/dust/sediment; W3-48/49/50, EC-02/03, HYD-NET, MIC-CNP, AQUA-TRANSPORT。[モデル索引](MODEL-LIBRARY.md)とGit treeで探索。
| 接続段階 | 確認した候補（パスは engine/src/models/ 以下） | 判定・最小回帰 |
|---|---|---|
| 回収・C/N/P分解 | dawn-lab-environment-conditioner.mjs 9a62e074, dawn-lab-microbial-necromass.mjs b3fea531, dawn-lab-organic-pools.mjs be1516d2 | 旧ECは凍結対照。necromassStepは活性微生物に依存する加水分解でlabileC/無機N/Pを返し直接呼吸なし。organicPoolStepは4プール同時CNP移送。既存自然分解を保ちEC内で同じ転換を適用できる薄いadapter候補。微生物量捏造は禁止。高/低・空・満杯pulse。 |
| 共同予算 | dawn-lab-resource-allocation.mjs ff5a70b8, dawn-lab-microbial-growth-budget.mjs a5adeb72 | allocateResourcesは結合bundle・同時公平配分・順序独立、energyキー追加可能。growthBudgetStepは微生物/植物の炭素・N/P/O2競争でありEC確保済み在庫を二重消費しない。直接再利用候補。2反応比、基質/O2/Eゼロと共通資源競合で試験。 |
| N/P返却・変換 | dawn-lab-nitrogen-species.mjs d3b9a348, dawn-lab-nitrogen-fixation.mjs e0f05d0e, dawn-lab-phosphorus.mjs 65e953d2, dawn-lab-phosphorus-solubilization.mjs 4e9edee1, dawn-lab-nutrient-cycle.mjs 08f82e5f, dawn-lab-soil-weathering.mjs 143c6056 | nitrogenSpeciesStepはNのみの移送表（有機N, NH4, NO2, NO3, N2, 生体）、酸素/化学エネルギーは別制約が必要。Pの吸着/脱着/有限岩石も既存、solubilizationは炭素・酸素費用付き微生物過程。窒素固定はN2を消費する。本体のコスト/実在庫をECのkJと重複させない。現段階は既存形態へ返却のみ→後段のO2・費用整合試験。無機N/Pゼロを無から補充しない。 |
| 化学種とH/O/S/Fe | dawn-lab-rock-redox.mjs b24c2d4e, dawn-lab-rock-anaerobic.mjs f537a6b0, dawn-lab-rock-recycling.mjs 6bd9041e | mol化学量論・熱付き参照例。H2酸化、Fe還元、硫酸還元、発酵、再固定。現kgC/O2水文系へ直接import不可。組成/面積/モル/水/熱のadapter・反応表に先に契約。実験 rock-redox-test/rock-anaerobic-test/rock-recycling-test.mjs。化学エネルギー参照値は物性校正なし。 |
| 土/気相 | dawn-lab-atmosphere.mjs e6494ca2, dawn-lab-atmosphere-community.mjs 5b54b50f, dawn-lab-soil-gas.mjs df9fe00e, dawn-lab-aqueous-gas.mjs 982939a7 | exchangeAtmosphereは有限N2 O2 CO2 Arのkg分子、共有供給制約・局所同時移動。air/soil gas別所有、土壌ガス拡散・水相ガス交換あり。既存有限大気adapter候補、空気分圧/濃度勾配・閉鎖O2をpulseで確認。位置別風のガス移流はこの関数にない。 |
| 水系・海洋・雨 | dawn-lab-ocean-network.mjs 42d0678b, dawn-lab-rain-network.mjs f6beb73a, dawn-lab-aqueous-network.mjs 88ec96b5, dawn-lab-microbial-habitat-transport.mjs a2352596 | HYD-NET（有限海洋/大気水、降水配分は外部重み）、advectNetworkは実水trace/共通面積でlabileC NH4 NO2 NO3 PO4と微生物を移送。capillaryRiseによる陸へ戻り、海洋蒸発非溶質。既存台帳へ返却、非等面積の質量adapterが必須。乾燥ドナー・二面積・開閉流域・海洋パルス。濡れ沈着は未実装で後段。 |
| 風・洪水・堆積 | dawn-lab-wind-erosion.mjs a8bc9f37, dawn-lab-basin-sediment.mjs 423c3406 | 等面積、方向付き辺で土壌質量とdeadCNPを保存移動。後者は流水・洪水・沈降。既存侵食を重複実行せずECの粒子product専用の保守的adapter候補。粒子を移送可能にする化学/作業契約が必要。逆風・ゼロ風・閉開境界・受入容量対照。 |
| 生物/人間/経済 | FOOD-LOCAL/PLANT-CNP/MIC-CNP cards、ROAD-CONTROL、既存人間・生産・物流仕様 | 生体 CNP/糞/腐肉/腐敗は既存自然・経済の在庫からの実際の廃棄 flux のみECへ。19親/133子で親ECを共有、子の排泄物を親へ面積/質量換算・一度集約。輸送中/加工物/人の体内量も保存、食料の無償生成なし。 |

再確認した成功CI: HYD-NET [51555867154](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51555867154) 500b8e9, [51556456782](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51556456782) dd684cd; AQUA-TRANSPORT [51560400968](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51560400968) d19ba91, [51562387702](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387702) 677dd0a; 食物網 [51571690596](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51571690596) bd8e34d。旧局所/地域の試験でEC統合成功ではない。岩石・風・堆積・窒素リン詳細・資源配分の個別workflow存在/ソースは確認、今回個別成功runの確認は未完（workflow runs endpointを取得できず）、使用カードで実験・CIを照合する。独自の化学反応ネットワークを先に全面作り直さない。

## 6. 実行カード（即時モード1ターン1カード）
順序は現在のユーザー方針に合わせた暫定計画。Level 0の最小完成を優先し、詳細元素/熱/輸送は互換性が必要な時以降に並行。各行は必要なら分割。既存対照を消さない。
| ID | 目的・実施 | 完了条件・対照・予算（暫定） |
|---|---|---|
| EC-04a | 旧100年状態の再開契約確認と軽量再始動 | A11b-4末のw/s/activity・年位相・集計台帳、seed/cohortの再現可能性、連続101年 vs 100+1年EC-off、通常/干ばつ末状態からlegacy EC on/offの短期比較は次カード可。初期在庫完全一致、保存・非負。予想5秒、7.5/10秒。現段階の次カード、初期状態正式採用は保留。 |
| EC-04b | 物質レジストリ、3在庫/状態の所有者と有限容量、回収sigmoid | CNPとO2の現局所台帳を核に、未知種reject、ゼロ/低/閾値/高・満杯・strength0・非負・dt収束、線形閾値legacy対照。予想1秒、1.5/2秒。 |
| EC-04c | 旧酸化を反応表化し、発/吸エネルギー別の既存allocateResources接続 | 1反応、2反応の解析比、O2/基質/Eゼロ、順序反転、熱/仕事台帳。実仕事のないenergyDemand擬似予算は回帰のみ。N/P転換の費用未定なら合成fixtureで配分検証、物理反応の実証と区別。予想1秒。 |
| EC-04d | 独立返却機能、局所土壌/CO2・水相のadapter | 高/低/空/受入満杯、同じ生成物に複数要求、未対応返却先、待機在庫、閾値往復・停止/再始動。CNP返却・有限O2/元素O非閉鎖明示。予想1秒。 |
| EC-05a | A11b/EC-03新しい1タイル統合 | EC off/legacy/new、通常1年/10年、既存5年干ばつ10年回復、同じ自然過程・初期資源。既知CNP、水、O2、利用可能仕事、年次純回収/返却・在庫、EC依存、微生物競合。予想5秒、必要時分割。 |
| EC-05b | A11b-4末年の再始動から新EC短期→持続性確認 | 同checkpointでoff/legacy/new。まず1年、次カード10年、必要に応じ100年別枠。labileC/CO2/無機N/P・補正負荷・EC内滞留を評価。改善がなければ原因記録、無理にパラメータ合わせしない。暫定初期状態は非EC対照とEC依存ラベル付き。 |
| EC-06a | 2–5タイル、土壌–地下水–河川/湖、有限大気、面積adapterを分割確認 | HYD/AQUA/finite atmosphere旧fixture再利用。非等面積、逆向き・無流・開閉、局所/全域台帳。まず水系、気相は別カード。予想3秒/条件群。 |
| EC-06b | 自然返却の空間経路を順次接続 | 3–5タイル河口–海洋–大気–降雨、風の粉塵/堆積・洪水は別カード。海洋蒸発時非揮発物保持、海洋/air/輸送在庫、乾/湿沈着は契約のあるもののみ。未対応の濡れ沈着/気体風移流は後続EC-D。予想5秒/カード。 |
| EC-07 / A12 | 既存動物B01–08・空間C01–05との接続 → 19親/133子、C/F/道路なし固定 | 親EC一つ、子の排泄/腐肉移送の所有権、自然摂食/分解非変更、7干ばつ配置・通常、まず短期/1年後独立10年。保存CNP・水・O2・EC在庫・実行予算。ROAD-03は既存ゲート後。1カード1機構、予算は小規模実測から設定。 |
| EC-08 / C06–07・N5 | 25混在流域 → 固定6・24（holdout維持）→457ナイル・サハラ | 既存W3 25・実地理/境界を再利用。上流ごとの実水/ガス/元素、閉鎖全球と局所外部強制を区別。短期実測→10/100年を個別CI。大量の海洋/EC在庫への不可逆隔離を診断。 |
| EC-09 / H1–3・C1–3 | 人間・食料A/B/C・農畜産/工業・廃棄/物流・文明 | 廃棄流束を状態所有者から登録、汚水/塩はモデル化済みのみ。ECが経済資源を無償供給/消失させない。既存実体経済対照、文明完成、保存・決定性・Pages。 |
| EC-10 | 撤去と自然機構の改良 | 同一自然史/文明状態から100/50/10/0%、別drain-down test、ECの物質・外部輸送・熱台帳維持。自然機構への置換は不足fluxを特定し既存研究照会→最小回帰。ECなしで同じ結果を強制しない。 |
| EC-D（並行/必要に応じ前倒し） | 追加元素・化学量論・エネルギー精密化・媒体拡張 | Rock mol→kg、H/O/S/Fe、化学生成水と水文、硫黄/鉄反応・完全熱/放射、気体風輸送・気体溶解/粒子雨洗・海塩/海洋生物輸送、閉鎖流域塩濃縮。各1反応→1/2–5タイル、使用した台帳の保存を先に合格。歴史的地質/全球構想を維持。必要な媒質が未完成なら対象を未接続として狭いLevel 0で進める。 |

## 7. ゲート・検証・観察
- 新規モデルの最小参照：ECなし、旧閾値一次酸化、3段階の最小経路。sigmoid vs 旧線形閾値、同じ最大処理・容量/初期量で比較。詳細化が必要な現象だけ保持。閾値・幅・能力・効率をパラメータ化し、根拠なし数値は暫定（既存.02,4/年,.3は旧対照であって新ECの採用値ではない）。閾値前後・回収返却の位相・振動・過補正を記録。可能なら外部エネルギー/無酸素/不足/満杯でも保存。
- 規模拡大前、各元素1e-10 kg/m²（局所既存のCNP基準）、水1e-7mm、O2の生成消費台帳1e-10kg/m²をまず維持。総質量系はスケール相対1e-10と絶対残差を報告（物理量別許容値は試験前宣言）、非負、有限、配分・化学量論、再開/分割の一致、エネルギー利用/損失/化学貯蔵の重複なし。未モデル化H/O/S/Fe/熱等は明示し、モデル化された量の違反は延期しない。
- 時間解像度は旧192を最小統合の第一候補、比較の5%は暫定診断。精度・観測校正は後続、構造的違反は停止。予算は各カード開始時に前実測から設定、1.5倍で診断・2倍で停止、checkpoint・反応数/経過/メモリ/残差を保存。新規短期push原則30秒以内、長期は分割。旧実験を一律再実行しない。
- 診断は物質ごとに自然生成/自然利用/回収/処理/返却/境界/滞留/最終濃度、エネルギーの放出、利用可能、仕事、散逸、不足、ECの占有率・稼働率・拒否理由。局所/全域の収支、流束図で確認。結果を自然生態とECの合成と区別。EC依存度を種別・場所・時系列で記録し、自然循環で代替する順序を決める。
- 記録: 各カードでSTATE/ROADMAP/INSTANT/HANDOFF/KNOWLEDGE/該当索引を同一commit更新。CIの成功は実行範囲のみ。文書のみの今回、物理モデル実装/Pages掲載変更なし。旧HEADの索引 [51740177881](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51740177881) 失敗（inventory検査）、Pages [51740175511](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51740175511) 成功。実Git treeから分類ソートを再生成し、新しい本書も索引に加える。新CIで確認後にEC-04aへ。

## 8. EC-06b進捗と粒子経路の判断
海洋非揮発性保持 CI51746958824、風食等面積 CI51747348863、非等面積 CI51747527534 成功。現EC productはCO2/NH4/NO3/PO4のみで粒子の生成反応・担体・仕事費用が未定義。直接粉塵化は行わずEC-Dへ繰越し、自然風食の検証済み経路は保持。EC-06b残りは既存洪水・堆積経路の局所保存試験、その後EC-07へ。これは完成優先方針に基づく暫定順序であり粒子返却の完成を意味しない。

## 9. 返却経路の限定（2026-12-25 ユーザー指示）
EC生成物は物理的に定義済みの返却経路だけを採用する。CO2は大気への返却だけで十分とする。NH4/NO3/PO4は既存土壌・水系の適合経路を利用。未定義の反応・媒体への変換は強制せず、返却不能在庫は有限内部在庫に保持する。自然風食・洪水・堆積は既存自然循環として保持するが、EC直接接続を完成条件としない。EC-Dは必要性が生じた場合の将来候補とし、未定義経路の実装をEC-07の前提としない。既存自然洪水・堆積の局所検証は独立した自然経路の確認として扱う。


## 2026-12-25 EC-06c 生物利用への接続
EC-06c1：EC→生物接続。EC-06b洪水CI [51748440814](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748440814) 成功、8条件、最大残差1.4211e-14、44.08ms。索引CI [51748441005](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748441005) 失敗は新洪水workflowの未登録（実験失敗ではない）なので索引修正。基準HEAD 6c5d275e25dc8e8015a676a808bd7ddd209dba92。
- ソース監査：ecSpeciesのcollectibleは現時点でlabileCのみ。deadC/N/P直接回収やN/P生成は未実装。processECはlabileC酸化→CO2のみ。returnECはCO2/NH4/NO3/PO4を受け入れる。EC-05aはCO2だけ返却、shared growthBudgetStepにはNH4/NO3/PO4の植物吸収と微生物資源競争が既存。リンの吸着・脱着・風化（phosphorusStep）、炭素/酸素費用付き溶解、既存窒素変換もあり、新数理核は不要。既存洪水/風食は土壌質量＋deadCNPを移送、鉱物/吸着Pは未移送。自然粒子とEC生成物の直接同一視は禁止。
- 第一カードは [fixture](evaluation/dawn-parameter-lab-v1/ec-bio-uptake.mjs) でreturnEC→同一shared resources→growthBudgetStepを直接接続（既存kernel・係数不変）。1m²、1年192等刻み、決定論、閉CNP・酸素消費台帳、合成EC生成物のみ、post-maintenance条件（維持反応自身は対象外）、植物吸収費用/O2制約あり、直接吸収のnull対照。EC off/on×7条件＝14（空、NH4、NO3、両方、Pなし、Nなし、O2なし）、1e-10基準、3秒目標、4.5秒診断、6秒停止。ローカルNode実行成功: CNP最大2.22e-16、O2台帳最大2.74e-15 kg/m²、184.47ms。NH4+Pで微生物C成長0.000541272、植物NH4吸収0.009762674、P吸収0.001886354。NO3のみのN供給では植物NO3吸収0.009816801、微生物成長ゼロ（このdecomposer核はNH4を要求）。無酸素/EC offで吸収・成長ゼロ。N/P個別貯蔵は全植物の成長を示さない。専用CI/索引再CI待ち、公開ゲーム変更なし。
- 次 EC-06c2：溶存P↔吸着P/鉱物Pの既存phosphorusStepとshared phosphate台帳接続を局所対照で確認（同じ初期総P、吸着/脱着/風化on/off、二重計上なし）。c3：有限大気CO2→光合成、c4：既存自然分解によるN/P可用化と水輸送後の生物利用、必要時のみN/P生成の反応・費用契約（未定義はEC内部保留、無償生成禁止）。c5：風/洪水の鉱物・吸着Pの実輸送不足を必要性とともに検証、土壌stock二重計上禁止。各ゲート合格後EC-07、C/F/19親133子/457・固定holdout保持。

- EC-06c1 専用CI 51749737661・索引CI 51749737694 成功。索引は65f333bでGit追跡一覧を正規化、CI51750073005成功。
- EC-06c2: 979cc08で既存returnEC→phosphorusStep→growthBudgetStepの局所fixtureを追加。EC on/off×反応5条件、192刻み、P保存1e-10・非負性、予算3秒/4.5秒診断/6秒上限。CI 51750226183、索引51750226237実行中。物理核・公開ゲーム不変。N/P生成・粒子輸送は未接続。成功確認後c3有限大気→光合成へ。

- EC-06c2 CI51750226183・索引51750226237成功。10条件、最大P残差1.214306433183765e-17、132.216ms。全反応onで植物P吸収EC off/on 0.00029509830076601944/0.0021231871894803332 kg/m²。合成局所試験。
- EC-06c3 acfd2fa、CI51750486342・索引51750486533成功。returnEC→rootCarbonStep、8条件192刻み、最大CNP残差1.1102230246251565e-16、10.823ms。通常光EC on植物C 0.06864422170894861 kg/m²、暗所/N欠乏/P欠乏では成長0、N/P欠乏ではreserve 0.07846554677239079。gross fixationは呼吸再固定を含む。合成局所有限大気、光合成潜在量外部指定、広域大気/O2統合未検証、物理核・公開ゲーム不変。次c4自然分解N/P可用化と水輸送後の生物利用。

- EC-06c4a 0aa72e0、CI51750645716・索引51750645559成功。necromassStep→growthBudgetStep、12条件192刻み、最大CNP残差1.1102230246251565e-16、62.446ms。水分1・酸素1でP放出0.00087327632357217、植物吸収0.0008708459752952052 kg/m²。水分0で放出なし、酸素0で吸収/成長なし（加水分解は継続）。合成局所試験、既存核不変。次c4b水輸送後の生物利用、既存水輸送モデルを監査。EC内部N/P生成は未定義のまま。

- EC-06c4b 1d93329、CI51750900328・索引51750900605成功。necromassStep→advectNetwork→rootCarbonStep、12条件、最大CNP残差1.734723475976807e-18、3.020ms。q=.25/1で受取P .00020941984720453796/.0008376793888181519、光あり植物C .07 kg/m²（光合成潜在量制約）。外部指定水流・共通参照面積、実水文結合未検証。既存核不変。次c5粒子中鉱物/吸着P輸送の必要性監査、未定義EC変換は要求しない。

- EC-06c5a 監査: dawn-lab-wind-erosion / basin-sediment はmassとdeadC/N/Pのみ移送。phosphorusStepはmineral/sorbed/dissolved/organicを別台帳管理。自然粒子輸送の不足を確認。c5bでは既存侵食率・分配・沈降と同じ移送をmineralP/sorbedPの独立在庫に適用する後方互換の局所試験を先行。溶存Pは既存水輸送、organic PはdeadPとの重複禁止。粒子移送後の風化/脱着/吸収、閉鎖/開放境界、非等面積の質量換算を段階検証。EC生成物の粒子化は不要・未定義のまま。粒子組成・選択的侵食は未校正、初期は均質混合仮定。既存核変更なし。


## EC-06c5b — 自然風食による鉱物態・吸着態P輸送（2026-12-25 JST）。
- 基準main a108e4f48f701f1bfdf8952a67e8c0731266d99f、索引CI [51751284180](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751284180)・c4b [51750900328](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51750900328) 成功確認。検索 wind/dust/erosion/sediment/mineral/sorbed/phosphorus、EC-RETURN / MIC-CNP。既存 [windErosionStep](engine/src/models/dawn-lab-wind-erosion.mjs) (旧blob a8bc9f375ebc185d9426b37757b71c778e7e8059、等面積 [51747348863](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51747348863)、非等面積 [51747527534](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51747527534) 成功) を拡張。phosphorusStepは反応を所有し輸送は未実装、basinSedimentStepは洪水側の次工程。新規風食数式なし。
- オプション particleP={tiles:{id:{mineral,sorbed}},exported:{mineral,sorbed}}、単位kg元素P/m²（等面積1m²、輸出も同一参照面積）。既存土壌massと同じ侵食割合・風向分配、一括移送で当刻み再侵食なし。入力非破壊、有限非負・担体なしの非ゼロ在庫/未定義組成を拒否。旧返却形状・CNP・侵食率・水分/植生保護は変更なし。deadPは別台帳、溶存P・organicの重複計上禁止。EC生成物の粒子化なし、CO2は大気のみ。
- [局所fixture](evaluation/dawn-parameter-lab-v1/ec-wind-particle-p.mjs)：3等面積セル、1年192刻み、決定論、on/off×乾湿×開閉8条件（1536刻み）、入力不変・既存出力完全一致、分析解3:1分配・同刻み再移送なし・無風/停止/植生保護・不正入力拒否。mass/C/N/deadP/mineralP/sorbedP別保存1e-10、非負。予想3秒、4.5秒診断、6秒停止（外部timeout併用）。ローカルNode24実測 116.75ms、heap 8452576 bytes、最大残差 1.0658141036401503e-14。乾燥閉境界b受取P mineral 0.015112698401179347 / sorbed 0.003778174600294837、湿潤 0.0009445869846584961 / 0.00023614674616462402 kg/m²。既存EC-06b等/非等面積8条件ずつ再実行成功（32.32/41.44ms）。CI pending、公開ゲーム変更なし。
- 次: CI成功後EC-06c5c洪水の同様な保存移送（別カード）、c5d受取粒子→風化/脱着→生物利用、c5e非等面積・絶対質量換算。均質粒子仮定、粒径選別・観測校正・長期/統合未検証。EC-07と固定C/F・19/133・457は保持。

EC-06c5b CI検証: コード 58426bb74f89fe9a2e49615985882148dd9dbf35、専用CI [51751905725](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905725) 成功（job159986515657, Node22、8条件1536刻み、最大残差 1.0658141036401503e-14 kg/m²、68.303123ms、heap 5705400bytes、legacyParity exact）。[原データ](evaluation/dawn-parameter-lab-v1/results/ec-wind-particle-p-51751905725.json)。旧風食等/非等面積再CI [51751905765](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905765)/[51751905916](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905916)、索引 [51751905835](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905835) 成功。数理全体 [51751905924](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905924)・統合ブラウザ [51751905890](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905890)・その他既存依存CIは実行中、Pages [51751903067](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751903067) 実行中（公開完了未確認）。次EC-06c5cは依存CIの失敗なしを確認後に着手。自然粒子輸送とEC生成物は別。洪水・非等面積の新粒子P・生物利用は未検証。

- EC-06c5c: basinSedimentStep optional particleP={soil,river,exported} mineral/sorbed independent ledger, same erosion/advection/deposition fractions, equal-area uniform mixture. Code 125073ec75faf41ea0c03ffbd84fc0464294feca; fixture 56ae99474143413562a9014c634161b20aa01ea1; CI51752906820 success 8×192 steps, max residual 1.4210854715202004e-14, 115.322636ms, legacy exact/nonnegative. Closed flood receiver mineral .009697701831419332 sorbed .002424425457854833 kg/m². Legacy flood CI51752863361 and basin sediment CI51752863386 success. Full regression/index pending. Next c5d particle delivery→weathering/desorption→biological uptake; c5e unequal area. No EC particle conversion. Public game unchanged.

- EC-06c5d CI51753102535 success, fixture 94330a13021ec5eb87fd81d1919c9a3937bece6b; wind/flood pulse→phosphorusStep→rootCarbonStep, 16×192, max residual 2.220446049250313e-16, 19.709807ms. Plant P wind .00021158105613765203, flood .00017974764137786628 kg/m²; zero without transport/reaction/light. Synthetic equal-area pulse, prescribed assimilation, no coupled hydrology or full ecosystem validation. Index CI51753102421 success. Next c5e unequal-area particle P transport. No kernel/public game changes.

- EC-06c5e: CI51753305310 success, index51753305453 success; fixture 259e5dcac470124c10d88cc174e3518e5cb21301, 8×192, max absolute residual 8.526512829121202e-14, 82.509687ms. Areas 1/2/3 m² in fixture (not km²), absolute mass conversion for soil mineral/sorbed P, zero deadCNP and plant cover; full unequal-area ecology unverified. Next EC-07a parent/child ownership audit, C/F/no-road fixed. Regression CI51752863405 and 51752863441 pending. No public game change.

## EC-07a ownership design audit (provisional)
ROAD-02a–d records: parent vegetation/soil CNP/fixed water; child guild biomass/reserve/carcass; movement metabolism already returns reserve to parent soil, carcass decomposition also returns to parent. Do not duplicate these transfers or classify all carcasses as EC waste. Existing road-renew soil-to-plant C is a closed proxy, not atmospheric photosynthesis. First inspect actual road-guild/road-renew source and define a single ownership adapter; replace proxy only in a separate experimental arm, preserve exact legacy arm. Parent EC waste/product separate, collect only registered labileC after natural processes; child flux aggregated once by parent ID in absolute mass, convert to parent density once. No direct N/P generation. EC-07b minimal one parent/seven children pulse, then two parents crossing, then 19/133 none/C/F. Compare EC-off exact parity, CNP and finite atmosphere/water ledger as applicable, nonnegative, 3s target/4.5 diagnostic/6 stop for pulse. Existing ROAD-02d CI51708574172 and convergence51710740741 historical evidence, not EC integration. Full regression CI51752863405 and rock51752863441 pending. No code or public game change.

## EC-07chem 動物由来化学形態接続（ユーザー指示）
EC-07b CI51753950138/index51753950111成功。次は2親移動より化学形態接続を優先。既存road-choice/road-layerの一括CNP返却は代理であり全量labileC化禁止。呼吸・排泄・糞便・死亡を区別し、未定義分は有限在庫保持。既存necromass/organic-pools/nutrient-cycle/oxygen-coupled/microbial-growth-budget/phosphorus/root-carbonを監査し再利用。まず死骸・糞便の有機CNP→既存分解→labileC/NH4/PO4を局所検証、次に呼吸の酸素消費とCO2、尿素等の必要性・反応契約を検討。動物種別係数未校正、尿素生成・加水分解の既存実装は未確認。EC off自然循環対照、旧代理対照、CNP/O2台帳、非負、3s/4.5s/6s予算。既存道路C/F保持。今回は設計のみ。

- EC-07chem-01 CI51754312523/index51754312514 success, code c2add73c99377a0088e580b37aaece48a1955af4. 16×192, max CNP absolute residual 5.551115123125783e-16, 20.838611ms. Wet active: release C .08376793888181523, N .008376793888181515, P .0008376793888181515 kg/m²; EC on collects .05 C, no change N/P release. Dry or no decomposer zero release. Synthetic equal composition carrion/feces pulses, fixed active biomass, no actual uptake or animal production. Next connect growthBudgetStep with EC off/on and oxygen limits, then respiration. No public game change.

## EC operational policy refinement (user decision)
ECは自然循環の未表現部分を補完するスカベンジャー的機能。CNP・エネルギー保存、酸素/反応費用、有限在庫、非負性を厳守。自然循環との完全非競合や固定優先順を普遍的完成条件にしない。既存シグモイド回収を基本に、floorは比較候補、閾値等は統合実験で調整。不整合が観測された場合に最小再現で修正。EC-07chem-02は保護在庫付き対照として扱い、過度な事前調整を避け、呼吸・排泄の化学形態接続へ進む。エネルギー全体台帳は未検証。

- EC-07chem-03 respiration CI51755340329/index51755340000 success (6fcc70c). 7 child shared finite O2, 12 synthetic conditions, reuse maintenancePathwayStep decomposer oxidation as carbon-equivalent proxy, N/P unchanged. No full animal integration or ATP/heat closure. EC-07chem-04: nutrientCycleStep has generic organic/mineral N/P only. Use explicit urea C/N stock with stoichiometric C:N mass ratio 12:28, hydrolysis to inorganic C and ammoniacal N (pH-dependent speciation deferred), water requirement 18/28 per kg N; do not assume all animals excrete urea. Separate direct phosphate and organic P, no forced mineralization. Audit existing urea code before adding new kernel; species fractions and rates uncalibrated. No public game change.

- EC-07chem-04 urea hydrolysis CI51755494061/index51755494075 success, cc9d1998. EC-07chem-05 nitrogen cycle CI51755579098 success, bfa2f9c; index51755579174 pending at check. 12×192, max residual 9.645062526431047e-16, 23.931978ms. Initial .028 kg N, activity1: residual urea .0005128378888845574; oxygen0 NH4 .027487162111115442; oxygen .01 NH4 .025264939888893227 NO2 .0001388888888888892 NO3 .0020833333333333333; oxygen1 NO3 .027487162111115442. Inorganic C retained separately. Prototype duplicates hydrolysis in fixture, not reusable production kernel; next extract shared hydrolysis kernel then connect plant uptake, explicit phosphate and organic P, no forced speciation. No public game change.

- EC-07chem-06a/b shared ureaHydrolysisStep regression CI51755746202/51755875374 success; index51755746239/51755875409 success. EC-07chem-07 excretion plant reuse CI51755993686/index51755993600 success, 9d17567, 16×192, max CNP/water residual 9.992007221626409e-15, 43.863905ms. N=.028 P=.002 light1 plant C=.14 kg/m2 with oxygen0/1 (NH4 direct uptake possible); other cases zero. Direct phosphate, prescribed assimilation, no plant oxygen production, inorganic C separate, no full animal/energy coupling. Next EC-07chem-08 one-parent seven-child explicit respiration/excretion/carrion ownership adapter; no duplicate legacy return; retain legacy control. Then two-parent crossing and 19/133. No public game change.

- EC-07chem-08a source audit road-choice.mjs metabolism: paid reserve C proportionally removes reserve N/P and deposits all three into parent soil; starvation transfers body/reserve to child carrion; growth transfers reserve to body. New experimental arm must replace only paid-return transfer, not duplicate it; oxygen-limited paid C changes starvation/growth consistently. Urea N must be bounded by available C at 12:28; reserve C for urea before oxidation, remaining N/P keep explicit unclassified stock unless defined species fraction. Do not classify all N as urea or P as phosphate. First test isolated 7-child shared parent ledger with synthetic species fractions and zero-O2 control, then adapt road metabolism; movement and carrion legacy unchanged until separately audited. Budget 3/4.5/6s. No kernel change this card.

- EC-07chem-08b CI51756225975 success; 08c legacy road CI51756315319/51756315281/index51756315304 success; 08d CI51756491432/index51756491435 success (64247fe), 6×192, max residual 3.097522238704187e-14, 101.189111ms. O2 0/.01/1 kg gives respiratory C 0/.00375/.21530986416839545 kg; high O2 urea N .022495060435504057, phosphate P .005623765108876014. Chemical arm soil zero by design; legacy unchanged. Adapter remains fixture-only, sequential oxygen allocation introduces order bias; urea formation energy and full energy ledger unverified. Next extract adapter and simultaneous parent oxygen allocation using existing allocateResources; test permutation invariance before spatial expansion. No public game change.

- EC-07chem-08e simultaneous oxygen CI51756638658 success; 08f/g shared parent adapter CI51756895855 success; two-parent 14-child crossing CI51756990940 success (zero movement fee). EC-07chem-09 19/133 geometry, 399 guild stocks, 4×192 CI51757063858/index51757063845 success, max residual 7.560174708487466e-12, elapsed 428.490595ms, oxygen-rich respiratory C 1.5681735106931536 kg. Next add existing react/feed and autonomous movement with zero fee as separate arm, then audit movement fee and natural renewal chemical ownership before drought/EC integration. No energy closure or public game change.

- EC-07chem-10 CI51757278554/index51757278545 success, 12×192, max residual 1.043076736095827e-11, elapsed 4221.246103ms (target 3000 exceeded, diagnostic 4500 not reached). Existing react/choose/moveGuild with zero movement fee plus chemical metabolism. Aggregate respiratory C identical across none/C/F (1.5464335138105663 kg in oxygen-rich chemical arm); this does not establish identical spatial behavior. Next inspect road membership, movement on/off-road and spatial distribution, profile runtime before adding reactions; split test matrix if necessary. Movement fee, renewal and EC integration pending. No public game change.

- EC-07chem-11 CI51757452309 success: homogeneous none/C/F movement 3.01936548/3.24807331/3.24314353 kg cumulative body flux, uniform parent distribution, 799.207ms; movement phase ~41%. EC-07chem-12 CI51757719928 success: conserved 80% vegetation transfer to soil in first seven parents, remaining herbivore C 4.92555779/4.91979823/4.92209598 kg, max residual 3.524291969370097e-12, 840.574621ms. Small differences, not a road ranking; no fee, renewal or actual drought. Next audit movement cost chemistry and oxygen limitation, preserve simultaneous movement and conservation; avoid treating reserve CNP as pure CO2 or unclassified soil. No public game change.

- EC-07chem-13a movement audit: road-layer.move snapshots donor body/reserve, normalizes outgoing fractions, charges reserve fraction min(1,fee*edgeCost), deposits all lost CNP at destination soil. This is an abstract cost, not measured ATP or respiratory demand. For chemical mode first test a conservative travel-reserve ledger: move only affordable fractions based on source oxygen quota and reserve C, use existing allocation and respiratory stoichiometry, assign CO2 and excretion to explicitly chosen source or destination (initial source convention), preserve simultaneous snapshots and legacy default. Do not convert all reserve N/P to mineral species or claim energy closure. Separate fee-free movement from cost-enabled comparisons; calibrate after integration.

- EC-07chem-13b revision (user approved): decouple respiratory energy expenditure from N/P excretion in both basal and travel metabolism. Oxidize available reserve C only with stoichiometric O2; retain N/P unless an independently defined excretion process acts. Reserve C is a provisional oxidizable substrate proxy, not ATP or measured energy. Urea synthesis must debit its own C/N and eventually energy; direct phosphate excretion independently bounded by P stock. No automatic proportional N/P debit or unclassified waste for respiration. First local travel test, then basal adapter and growth/feeding compatibility (including zero C with residual N/P), then spatial regression. Preserve legacy controls and conservation; full energy closure remains pending.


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
