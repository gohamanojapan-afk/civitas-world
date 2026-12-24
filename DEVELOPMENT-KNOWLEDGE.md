# CIVITAS — 過去の議論・解決策ナレッジベース
更新: 2026-12-25 JST。正式順序は [ROADMAP.md](ROADMAP.md)、既存資産の全体索引は [ROADMAP-HANDOFF.md](ROADMAP-HANDOFF.md)。
本台帳は過去と同じ失敗をゼロから調べ直さないための、症状別の検索入口。過去の係数をそのまま採用することを意味しない。

## 証拠の区分・使い方
- **CI確認**: 指定CIの成功を確認した記録（今回再取得と、以前の記録からの引用は明記）。CI成功=保存/実行等の指定合格であり、現実の生態的妥当性や収束すべてを意味しない。
- **再現記録**: 旧実験のソース、出力、ローカル/独立JS実行報告。CI未確認ならそのまま残す。
- **議論/仮説**: チャット検索または設計文書の提案。検証済みとしない。
- **未解決**: 症状が残る、別境界・単位・条件では未確認、または証拠未取得。
- 再開時は症状・キーワード・旧DC/W3番号でここを検索→原文、実験コード、保存台帳、同初期状態の対照を読む→現行インタフェースと単位を確認→最小の回帰試験→必要なら統合試験。既存対照/holdoutを変更しない。
- 各開発回で新しい症状、原因候補、解決/不成功、条件・定量結果・証拠、残課題、再利用先を追記する。同じ問題への新しい証拠は既存IDに追記し、古い結論を消さない。原文参照は固定コミットやCIを優先。承認済み仕様の変更は別途ユーザー承認が必要。

## A. 今回の10年食物網の崩壊（最優先）
**ECO-001｜過食・植生枯渇・草食減少・捕食者の残存・魚類減少**
- 現行25タイル人工世界、10年、移動あり。旧基準 [CI 51575777641](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51575777641)（以前の検証記録）。診断 [CI 51579246223](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51579246223)、摂食上限対照 [CI 51579449863](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51579449863) は今回run・jobログを再取得し両方 success（job 159416879065 / 159417569973）。
- 年10の生体炭素 kgC（内陸魚のみ、海洋魚を含まない）。丸め表示。全てモデル値、観測値ではない。

| 条件 | 陸上植生 | 草食 | 肉食 | 内陸魚 | 腐食 |
|---|---:|---:|---:|---:|---:|
| 基準・移動あり（混在） | 5056 | 0.18171 | 6560 | 0.01804 | 18308 |
| 陸上摂食反応停止 | 1046345 | 2500* | 250* | 0.86745 | 17593 |
| 水域摂食反応停止 | 23484 | 22445 | 2734 | 500* | 18499 |
| 全摂食反応停止 | 1046285 | 2500* | 250* | 500* | 17593 |
| 細刻み移動あり (384×水域2) | 5080 | 0.16959 | 6590 | 0.01804 | 18251 |
| intake上限あり・混在 (96×水域4) | 962762 | 3669.74 | 440.86 | 0.01804 | 69016 |
| intake上限あり・独立転置 | 920998 | 3538.00 | 425.75 | 1.16e-15 | 76261 |

*反応を停止した動物在庫は固定。自然の飢餓・生存実験ではない。摂食停止腕は移動等の設定も異なり、単独因子の厳密な比較は実験コードで確認する。*
- 細刻みでも崩壊するため、単なる粗い時間刻みの問題では説明しにくい。ただし草食の小残量差約6.7%、他の刻み・長期/統計量・独立配置の収束未確認。
- W3 energyDemographyの基準intake=2は従来維持需要計算のみ。草食8・肉食/腐食4の取得上限と不整合。[`e80d810`](https://github.com/gohamanojapan-afk/civitas-world/commit/e80d81084edff745945a1668736090c9901f9a7e) の実験オプションは2を実摂食上限とした。陸草食累積摂食は細刻み無上限683510 kgCに対し上限混在115277 kgC（刻みも違うため参考）。混在/独立転置の上限付き最大全世界CNP絶対誤差7.23e-7/1.34e-7/9.61e-10 kg、水2.63e-6 m³以下（2条件）。診断4条件ではCNP最大1.23e-6/3.21e-7/4.28e-9 kg、水1.04e-5 m³以下。
- **判定：陸上過食の有力な緩和策をCI確認、根本的な平衡・物理エネルギー収支は未解決。** 魚類は改善なし、腐食は増加。上限は暫定で標準採用未決。補助魚食も同じ摂食/維持予算へ統合すること、植物の可食/根/種子の区分、餌へのアクセスと消化/同化効率、捕食者相互干渉、腐肉と落葉分離をBの旧実験から再利用候補とする。単独の機構を比較し、結果を固定しない。
- 現行コード入口 [ideal-region-primary.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-primary.mjs), [ideal-region-transport.mjs](evaluation/dawn-parameter-lab-v1/ideal-region-transport.mjs)。既存上限on/off、移動on/off、独立転置を保存。100/300年は短期の予算・収束の診断後。シベリア/豪州holdoutは固定・今回未実行。

## B. 過去に類似現象を解いた、または有力な改善が得られた実験
詳細原文: [DC009h Parameter Lab の定量記録](evaluation/dawn-parameter-lab-v1/README.md)、[ROADMAP-DAWN.md](ROADMAP-DAWN.md)。以下は当時のモデル内数値であり、kgCの現行25タイルとそのまま比較不可。

### ECO-002｜餌はあるのに草食が絶滅する／低密度侵入
- DC009h-7d-3c/d/e/f/g、旧草食の無差別比例摂食で1000年後ほぼゼロ。緑の食物を品質優先で選び、資源密度に依存するアクセス stock/(stock+K) を導入。成熟植生、K10、48/192刻みで年1000の密度2.320673/2.314835頭/ha相当、3初期密度から同じ水準。N最大ステップ残差1.42e-14。K200ではほぼ絶滅。
- 旧エネルギー実験: 維持需要と出生、備蓄を分け、0/30/60/120日備蓄を比較。60と120の差はほぼなし、5年干ばつ後の個体数は約.25頭/ha相当。丸めによる負の備蓄は修正し再実行、エネルギー残差2.85e-14。低密度増殖率の境界（稀少導入）を192/768刻みで比較し閾値差0.2%未満（対象条件）。
- **再現記録**: [herbivore-invasion](evaluation/dawn-parameter-lab-v1/herbivore-invasion.mjs)、[herbivore-resilience](evaluation/dawn-parameter-lab-v1/herbivore-resilience.mjs)、[herbivore-energy](evaluation/dawn-parameter-lab-v1/herbivore-energy.mjs)、[herbivore-survival-boundary](evaluation/dawn-parameter-lab-v1/herbivore-survival-boundary.mjs)。関連旧energy CI両成功との記録あり、各新規実験のCI未再取得。植物質・採食可能部分、最大摂食、備蓄の分離を今回再利用。係数は未校正、全世界熱台帳ではない。

### ECO-003｜草食・肉食の大振幅周期と絶滅
- DC009h-7d-4a/b/b-2/b-3/b-4。2000年の旧試験: 768刻み、捕食能力6/12/24のピーク間隔66.8/51.9/58.3年。捕食者同士の競合（interference）と餌密度応答を比較。192刻み、基準の捕食者最小/最大 .0000249/.14032 に対し競合30で .04332/.04662。2種類初期密度でも終盤統計一致。狩猟エネルギー上限だけの当時の対照は振動悪化。競合20以上で2/4/6か月雨季の試験の最大/最小比1.082未満。
- **再現記録** [predator-cycles](evaluation/dawn-parameter-lab-v1/predator-cycles.mjs), [predator-stability](evaluation/dawn-parameter-lab-v1/predator-stability.mjs), [predator-climate-sweep](evaluation/dawn-parameter-lab-v1/predator-climate-sweep.mjs); 実験コミット [`023e404`](https://github.com/gohamanojapan-afk/civitas-world/commit/023e40438325b25c23dab0e8d516bb7acdba60ba)。先行捕食CI [CI 51075807231](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51075807231)/[CI 51075807291](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51075807291) は旧記録上成功。係数30を現行kgC世界に直輸入しない。
- 別の枝では同じ乾燥気候と競合30で草食 .289/1.736 の二つの長期平均が出た（[predator-hysteresis](evaluation/dawn-parameter-lab-v1/predator-hysteresis.mjs)）。有限期間・履歴依存であり正式な吸引域証明ではない。年末値のみで安定判定せず、周期、最小値、複数初期条件、独立した再開/擾乱を検証。

### ECO-004｜植生を食い尽くすと再生できない／根・種子・栄養の回収
- DC009h-7d-4b-6〜12。単純ロジスティック型は生産不足と絶滅を生じ、根・種子・地上部・リター・無機Nの明示的なプールで再生を試験。768刻みの4か月雨季5年干ばつ後、根70.64/種子13.81、地上部4.27e-12 kg DM/ha（旧プロトタイプ）。N閉鎖。
- 収穫で外へNを持ち出すと回復が長期化、即時還元との差を記録。7d-4b-9の輸出需要100/300/600/1200のN累積損失19.51/12.73/4.18/3.18 kg N/ha、95%生産回復100年以内なし/なし/29/29年。還元対照2/26/29/29年。需要と実現収穫は違う。根・種子再生単独では捕食振動未解決（4/6か月条件の競合なしで大振幅）。強い干ばつにも未解決。
- **再現記録** [plant-regeneration](evaluation/dawn-parameter-lab-v1/plant-regeneration.mjs), [plant-harvest-recycling](evaluation/dawn-parameter-lab-v1/plant-harvest-recycling.mjs), [regeneration-predator](evaluation/dawn-parameter-lab-v1/regeneration-predator.mjs), [regeneration-final-comparison](evaluation/dawn-parameter-lab-v1/regeneration-final-comparison.mjs)。統合前の植生生産/可食部/地下備蓄を分離し、CNP・エネルギー予算で接続する。旧W3-43植物モデルにも根・種子・貯蔵の資産がある（HANDOFF、旧457 CI [CI 51441929038](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51441929038)）。

### ECO-005｜死体の山・腐食者の過大増加/乾燥後崩壊
- DC009h-7d-4c-1/2。構造体・備蓄エネルギーを死体に移し、腐肉・自然死・捕食残渣・分解・腐肉食を別台帳。入手の半飽和Kと維持費の組合せで侵入増殖の符号が変わる。腐肉分解2/年・K2・維持.4で年末密度.13834（768）/.13939（192）。5年干ばつで腐肉ピーク20.93 vs対照7.16、腐食者増加後に年30で4.06e-13。エネルギー残差1.14e-13（局所参照単位）。
- **再現記録** [scavenger-invasion-drought](evaluation/dawn-parameter-lab-v1/scavenger-invasion-drought.mjs)。植生リター全量を大型腐肉食の餌にする仮定を再検討。複数の餌種・競合、微生物分解との同時予算を別対照。自然災害後の一時的増加を平衡と誤認しない。

### ECO-006｜移動と有限面積、見かけの絶滅回避
- DC009h-7d-4c-3d/e/f。食性依存移動で干ばつ避難地密度.52459 vs .40013（食性.5）、30年後被災地.54036 vs .32469（1536刻み、旧独立JS実験）。過渡密度の刻み感度あり。1km²の孤立被災域では年末の期待1頭閾値により全食性絶滅、100km²では雑食が残った。除去体N/エネルギーを腐肉へ戻す。移入のみ再定着は診断の一案であり、年末切断は任意、微小移入を消す可能性あり。
- **再現記録** [scavenger-diet-movement](evaluation/dawn-parameter-lab-v1/scavenger-diet-movement.mjs), [scavenger-finite-area-risk](evaluation/dawn-parameter-lab-v1/scavenger-finite-area-risk.mjs), [scavenger-extinction-bound](evaluation/dawn-parameter-lab-v1/scavenger-extinction-bound.mjs)。旧CI/Pages未確認。集約モデルの連続量と有限個体の確率的絶滅を混同しない。移動コスト、混雑、可食資源競合、初期在庫を共通化し比較する。

### ECO-007｜ライオン型の絶滅、餌不足とは限らない
- DC006/DC008b/c/g。457タイル300年、旧離散群。観察のみのexact replayからDの食料充足94.1%、水99.2%、縄張り係数21.8%、出生303、自然死832、資源ストレス死112と特定。死亡率3→1.5%/四半期の感度対照で年300の31/30頭（seed42/137）、縄張り30→15km²でも33/9。餌必要量の変更では両seed絶滅時期不変。旧DC008gの承認済み死亡率変更は [CI 51031157149](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51031157149) 成功の記録。
- **再現記録と旧CI記録** [診断](evaluation/dawn-lion-diagnostics-v1/README.md)、[感度](evaluation/dawn-lion-sensitivity-v1/README.md)。今回の別モデルに死亡率を合わせるのではなく「食料満足度・自然/飢餓死・繁殖制約・占有面積を分解して診断」を再利用。

### ECO-008｜魚の枯渇、過剰な漁獲
- DC008d: C=B*(-expm1(-q*H/K)) の指数型逓減で漁獲を有限在庫内に制限し、成長なしの分割労働で総漁獲一致（極端な努力量で丸めにより全量となる場合あり）。核は [旧魚実験](evaluation/dawn-fish-v1/README.md)。旧CI 51038016284/Pages 51038012801成功とROADMAP-DAWN記録。漁業の努力量に対する既存モデルであり、生物間捕食の餌遭遇式とは別。現在の魚類には生産・消費・O2・水域容量・複数捕食者の予算を診断し、低餌密度時の遭遇制約候補を検証。
- 光層の導入で海洋一次生産の過小・水域刻み依存は改善（旧 [CI 51571608001](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51571608001) / [CI 51571690596](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51571690596)）。混在/独立の植物プランクトン誤差.353/.312%、水域草食.469/2.120%。魚の長期絶滅はなお未解決。

## C. 他領域の再利用索引
| ID / 症状 | 確立済み対策・再利用先 | 証拠・制限 |
|---|---|---|
| HYD-001 地理が孤立/流れない | 457グラフ・飽和パルス全1255辺伝導 | W3-48a/b、旧 [CI 51464961821](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51464961821)。全連結でも河道方向は別。 |
| HYD-002 過湿で地域差が消える/閉鎖湖深過大 | 有限海洋を水台帳へ、降水勾配・蒸発感度・湖面拡張・標高越流の対照 | 旧 [CI 51556845480](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51556845480): 40.213→9.620→3.218 m、土壌3.876–99.495 mm。複合条件、間欠流21.91%刻み差、未校正。 |
| HYD-003 水移送で元素が失われる/微生物が隔離 | 実水流束とドナー水量をトレースして溶質・活性/休眠群を同時保存移送、毛管・有限水域反応 | 旧 [CI 51560400968](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51560400968), [CI 51562387702](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51562387702)。等面積・境界O2仮定、非等面積/付着未完。 |
| MIC-001 分解停止で養分が循環しない | 分解と増殖分離、非生物分解、4有機プール | W3-48c-1〜4、旧 [CI 51466061818](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51466061818), [CI 51466252430](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51466252430), [CI 51466415118](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51466415118)。地域連成と率校正未完。 |
| MIC-002 競争・乾燥で微生物消失 | 有限基質/水分活性、休眠・深部避難域、再給水、輸送・付着/EPS、根圏/菌根・炭素費用 | W3-M01–07、旧 [CI 51545340799](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51545340799) の岩石aw制約、水素閉鎖循環 [CI 51544947405](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51544947405)。土壌aw変換/実地域連成未完。過去チャットに100年干ばつ後の回復報告（5年後通常の1.73倍、100年で38.16gC/m²）があるが今回原ログ照合未実施。 |
| MIC-003 N/P・エネルギー二重計上 | N化学種ごとに元素量、硝化/脱窒/固定、可溶P・有限鉱物、根分泌費用、有限気体・電子供与体 | W3-49a–h、[ROADMAP-DAWN](ROADMAP-DAWN.md)。チャットの11経路/同時資源配分1万条件順序不変等は過去報告、今回CI未照合。 |
| NUM-001 刻み依存・負値 | 同時有限在庫・分野別刻み・局所適応、絶対/相対尺度、微小丸めを保存的に戻す | 旧 [CI 51560400968](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51560400968): 両輸送局所反応81546 vs96000評価、4主要指標5%未満、同化5.53%未達。旧 [CI 51567310074](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51567310074): 貯蔵C丸め負の保存修正。 |
| OBS-001 豪州内陸の植生過大、欠測 | W3-GV固定24/holdout6、同一式、維持費/水資源律速、部分画素面積QC | 旧 [CI 51548253815](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51548253815) 成功だが旧Auditの豪州/アマゾン指標119.76%。過大未解決、holdout調整禁止。MOD17 CI [CI 51549594631](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51549594631) 人工ラスタ・metadataのみ、実観測抽出0。 |
| HUM-001 資源を得るだけでは食料循環しない | DC009a–h: 食料水・労働制約、狩猟採集漁業、腐敗、負傷死亡、探索と認識の分離、遠征と輸送/戻りコスト | [ROADMAP-DAWN](ROADMAP-DAWN.md)、旧各専用CI/Pages記録。自然系との年次連成は未完。 |
| ECOFIN-001 設備の単位が粗い、分業が先に決まる | DC009h-2〜6 資源解体・乾燥・道具・設備連続量、共通労働/原料予算、加工と運搬の採算比較 | [ROADMAP-DAWN](ROADMAP-DAWN.md)、[資本実験](evaluation/dawn-capital-v1/README.md)、[統合チェーン](evaluation/dawn-chain-v1/README.md)。個別CI記録、全時系列統合未完。 |
| ECOFIN-002 企業・銀行が発生しない | Integrated229/230: 観察専用first-exitによる条件脱落診断、同一seed再現 | [創発診断](evaluation/EMERGENCE-DIAGNOSTICS.md)、旧 [CI 50483264891](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/50483264891)。企業候補797736中606988交易収入不足、銀行309全件現物資本不足、75年以降取引0。原因の解決自体は未確認、成立を強制しない。 |

## D. 過去チャットの復元状態
今回過去会話の検索で関連する12/23–24の発言を取得。タイトル別入口は「Civitas開発状況確認」「Civitas開発継続」「干ばつの実例と検証」「干ばつ開発の継続」が関連候補。実際の全会話本文・恒久会話URLは検索で取得できていないためリンクを捏造せず、具体的事例は対応するGitHub資料・実験・CIに紐付けた。元の会話上の成功報告とリポジトリのCI・局所計算記録を区別する。元チャットの復元範囲を全件と主張しない。
要件索引のSM-01-021〜028（フィードバック、複数安定状態、規模、尺度/係数）、SM-02-035〜038（刻みと保存・資源枯渇等）、DS-02-019〜024（経路/地理独立管理）、SM-05-056〜063（経済・循環）は検索された既存設計項目。semantic_pendingで実装確認ではない。正式な承認ソースと1,767件の範囲はHANDOFF・references/source.jsonを参照。

## E. 再開ゲート
1. ECO-001をECO-002〜008と照合し、捕食/採食・植物の可食部分/再生備蓄・腐肉/落葉・水域魚の低密度摂食、全餌共通の摂食/維持/備蓄/消化エネルギー制約について、既存実験カーネルの単位と境界を監査。まず1タイル/水域で対照、次に理想25（混在/独立転置・移動有無・同一初期量）へ。摂食上限は暫定opt-inを維持。
2. 保存/非負、粗細刻み、複数初期値、長期統計、稀少侵入・乾燥回復の各ゲートを分ける。動物の生存・増殖を強制しない。量的閾値は単位・面積付きで記録。
3. 現実地理D/V/H、全球24固定（シベリア/豪州holdout6）、457の統合節目、観測取得をmasterの順序で保持。今回は設計/記録のみ、モデル・係数・地理・CIコードは変更しない。


### 2026-12-25 ECO-002/003 再利用第一段階
- ec06bd9, c11436a: 旧捕食応答の相互干渉を現行炭素密度へ移植（分母 b+K+I*a、I=1は暫定無次元係数、旧30の直移植ではない）。陸上採食の低密度アクセスを追加の stock/(stock+K) で制限。既存W3 energyDemographyと摂食上限を維持。既定値は旧挙動。
- [4de3567](https://github.com/gohamanojapan-afk/civitas-world/commit/4de3567beac4f8fe8654894ef8d7375f35d07a07): 混在・独立転置それぞれ10年、同初期総CNPのcontrol/access/interference/combined/fine（96×4、細384×2）を追加。保存検証は既存run、年次履歴を出力。CI未確認、定量結果未取得。固定holdout未変更・未実行。
- 根/種子再生、動物備蓄（移動・捕食・死亡時の保存を含む）、全餌共通予算、腐肉分離は未実装。riparianの予算引数のみ追加し未接続。次回CI確認後にこれらを独立pulseで実装する。生存強制なし。


### ECO-002/004/005 再利用第二段階
- 2d67a34,40e3386: 旧regenerationの根・種子からの移送と新規地上部成長の25%根/5%種子配分をopt-in実装。CNP植物総量を保持、種子Cを台帳に追加。種子死亡・休眠・根維持費の独立検証は未完。
- 4def980: 既存energyDemographyを用いた独立consumerBudget、全餌比例配分上限、60日備蓄、死体CNP台帳を追加。ネットワーク未接続、移動/捕食時の備蓄移送、腐肉分解と腐肉食は次工程。酸素制限下の未使用備蓄と死亡時配分は要監査。
- d02a7c5: 根種子pulse、2餌/半期飢餓96/384/768のCNP保存pulse、10年両配置の同初期量再生on/offと細刻み比較。CI未確認、結果未取得。前回CI 51666460903は確認時実行中。holdout不変、未実行。


## 計算予算・段階検証（2026-12-25）
新機構は単一反応→1タイル→2–5タイル→25→457→全球/長期。各段階で実測時間・反応回数・メモリを評価し、詳細参照を保持したまま等価な要素集約・解析解・粗視化を比較する。保存則、過渡応答、絶滅/回復、振動、独立対照・固定holdoutを維持。主要連続量5%は暫定目安、現象別基準を事前設定。予想時間1.5倍で診断、2倍で原則停止し最後の正常状態・進捗・残差・計算回数を可能な範囲で保存、最小再現から原因を調べる。単純なtimeout延長は禁止。
CI 51666460903/51666678471は15分の実行枠付近でcancelled、ログにoperation canceled。旧条件の再実行だけで約10–11分を消費、新規再生試験に到達せず。混在10年基準/アクセス/競合/併用/細刻みの年10植生 kgC 962762/970466/944387/955068/894116、草食3669.74/3692.37/4208.80/4254.39/4171.37、肉食440.86/438.89/444.72/430.02/430.64。併用の植生粗細差6.82%（細基準）、魚は改善なし。部分ログでありCI全体成功ではない。
10fc7e3,fac3ecb: 局所pulseを先頭に移しpush時は30秒の予算、旧全条件は--longと手動workflow_dispatchで保持。長期枠30分は暫定、次回は個別条件分割・進捗/チェックポイント・プロファイルを追加し、長期実験を再実行する前に局所CIを確認。モデル係数・holdout変更なし。今回CI構成のみ、公開ゲーム変更なし。


### 1タイル局所食物網・縮約試験
- e1e3793: dawn-lab-local-food.mjs に既存regeneratePlant/protectGrowth/consumerBudgetを再利用。植生、草食、肉食（生体・備蓄を比例捕食、腐肉との共通予算）、腐肉食、腐肉と落葉の別在庫、腐肉の微生物無機化との有限競合。CNP閉鎖、kg/m²、湿潤度外部指定、酸素無制限、微生物生体・水・全エネルギー台帳なし。詳細は同率落葉2区分、縮約は1区分。異なる分解率への一般化不可。
- 69579ca,2a73cb4: 通常/半年干ばつ、2年、96/384/768刻み、同初期量の再生・備蓄off対照、四半期履歴、CNP絶対誤差1e-12、非負、縮約誤差1e-9を検査。予測1秒、1.5秒警告、2秒停止時状態/残差/進捗/メモリをログ、外部5秒上限。予測は暫定で実測による更新が必要。CI [51669828078](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51669828078) 確認時queued。大規模・holdout未実行、公開ゲーム未接続。次は結果確認、独立機構off対照と停止経路の強制試験、異率落葉縮約・酸素/水/微生物統合を局所で検討。


### 局所縮約結果と収束診断
CI 51669828078 success、全試験130.896ms、最大CNP絶対誤差6.67e-16 kg/m²、同率落葉縮約最大相対差3.16e-15、落葉評価1536→768。通常詳細/縮約17.62/15.54ms、干ばつ20.36/5.51ms（単回・JIT順序交絡、速度確定不可）。384/768最大点別相対差通常100.07%、干ばつ16.89%、微量腐肉が支配。草食年2通常0.000967085、干ばつ0.0000416367 kgC/m²、回復未達。d4daf01で変数別履歴最大量を分母とする収束指標（5%ゲート）を追加、旧点別指標も保持、再生off/備蓄off独立対照、仮想時計による停止経路試験、予測250ms/停止500ms。新CI未確認。微量資源の枯渇時刻・累積フラックス検証は残る。異率落葉縮約・水酸素・微生物生体・地域移動未実装。大規模/holdout未実行、公開ゲーム変更なし。


### 局所干ばつ原因・異率落葉縮約
CI 51669998097 success、203.77ms/予測250ms、停止経路合格、384/768履歴最大量基準最大差通常0.3093%/干ばつ0.3394%。干ばつ年2草食 kgC/m² 基準4.16367e-5、再生off同値、備蓄off3.06252e-5。01126aa/d408868: 捕食off、採食能力半分/倍、基準の独立対照と摂食・生体純増・捕食フラックス診断。異率落葉0.2/0.6年^-1と単一0.4の比較、通常/干ばつ、384/768、履歴最大量基準5%採用判定、CNP保存。予測500ms/停止1000ms（条件追加の暫定予算）、実測未取得。大規模/holdout未実行、公開ゲーム未変更。縮約採用は結果確認後。
CI 51670140676 success: 187.17ms/500ms、CNP最大4.996e-16。干ばつ年2草食基準41.64、捕食off674.09 mgC/m²（16.19倍）、干ばつ終了時451.93→674.09 off、基準273.49→41.64。採食能力半/倍は完全同値（共通上限が拘束）。基準累積捕食645.72 mgC/m²（備蓄含む）、草食内部純増減-326.53 mgC/m²（全2年）。異率縮約最大履歴差通常3.234%/干ばつ2.685%、詳細粗細差0.310%/0.341%、単回詳細/縮約5.665/5.430ms、3.534/3.162ms。局所2年のみ条件付き合格、長期・累積フラックス・反復速度未検証。次は捕食低密度避難/餌切替の独立対照、干ばつ後のみ捕食off、異率縮約長期単一資源pulse。

### 干ばつ後の捕食対照・長期縮約
907a793/3bd7446: 1年まで同一履歴をassert、以後のみ捕食off、密度逃避scale .0003 kgC/m²、隠れ場所50%、腐肉への餌切替scale2を独立比較。384/768刻み、CNP・非負・履歴収束5%ゲート。異率落葉0.2/0.6、初期比60/40、単率0.4、閉鎖pulseと一定投入0.1/年の解析解を300年まで評価。8回交互順序の速度測定、予測750ms/停止1500ms。係数は探索用、実測校正なし。CI未確認、大規模/holdout/公開ゲーム変更なし。長期単率縮約は短期合格を根拠に採用しない。

CI 51670354940 success: matched history through drought end 273.494 mgC/m² grazer; year2 baseline41.637/off407.941/escape178.679/refuge115.227/switch198.994. Switch peaks302.125 at1.5y then falls, predator438.794 at2y; carrion depleted, scavenger163.768 vs baseline222.485. All new arms convergence <=0.339%, CNP <=3.34e-16. Analytic pulse max initial-normalized error10.561%, residual at100y 1.23669e-9 vs4.24835e-18, at300y 5.25391e-27 vs7.66765e-53. Constant input equilibrium .366667 vs .25 (-31.818%), max initial-normalized error15.007%. Reject single .4 rate for general long-term use; retain two pools. Alternating 8 repeats median detail2.483597ms/reduced2.203542ms (-11.28%), total335.367ms/750ms. Analytic ledger explicit detailed CNP check, reduced release nonnegative; reduced explicit CNP assertion and cumulative flux comparison to strengthen later. No large runs. Next: persistent mechanisms across drought, combined factorial, alternative food tradeoff, exact two-pool update and multi-rate aggregation by timescale. [CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51670354940)


### 恒常的逃避・腐肉対照と厳密高速化
0740f23/86f5f13: 干ばつ前から逃避・隠れ場所・餌切替を個別/併用、基準と併用の捕食者腐肉off対照、捕食者腐肉摂取量を記録。異率2区分を保持し固定dt・湿潤度0/1の指数分解率を事前計算、CNP直接移送。384/768収束5%ゲート、8回交互速度比較、等価性1e-10、予測750ms/停止1500ms維持。キャッシュは固定刻み・離散湿潤度専用、一般環境未対応。CI結果未確認、大規模/holdout/公開ゲーム未変更。

CI 51670601361 success: year2 grazer/predator/scavenger mgC/m² base 41.637/359.444/222.485, escape188.991/310.680/222.485, refuge123.073/342.854/222.485, switch307.154/444.969/172.448, combined448.593/408.866/148.825, combinedNoCarrion592.279/14.658/222.485, baseNoCarrion39.324/127.679/222.485. Combined predator carrion940.894 mgC/m² cumulative, predation241.961; noCarrion predation122.542. Caveat switch preference still responds to inaccessible carrion in combinedNoCarrion; next isolate availability-aware preference, sequential priority vs simultaneous bids. Combined drought end410.198→448.593. Max convergence .342%, CNP3.61e-16. Cached two-pool exactMax0 sampled history, median4.01093→3.57174ms (-10.95%), noisy timings, total517.220ms/750ms. Cache restricted fixed dt wet0/1, validate key and fallback before general use. No large runs. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51670601361


### 腐肉同時配分
1c4fd80/11caf21: 草食反応後の腐肉スナップショットを捕食者・腐肉食・微生物で比例配分、捕食者共通摂食上限を事前適用、新規死亡は次の競合まで保留。未利用配分の再配分なし。利用不能餌を選好から除外。キャッシュdt・湿潤度・分解率・区分数照合、不一致は直接計算。順序反転・枯渇・余剰・餌off・フォールバック試験、従来7対照再実行、750ms予測/1500ms停止。CI未確認。大規模・holdout未実行。

CI 51670861662 success (historical skipped): allocation permutation/cache fallback/unavailable food pass. Year2 grazer/predator/scavenger mgC/m² base 41.64/359.44/222.48, escape188.99/310.68/222.48, refuge123.07/342.85/222.48, switch310.88/424.79/182.16, combined486.05/386.66/165.35, combinedNoCarrion313.75/72.53/222.48, baseNoCarrion39.32/127.68/222.48. Combined carrion flux predator947.05/scavenger552.98/microbe665.38 mgC/m². Max CNP 4.72e-16 across seven arms, convergence .342%. Cache sampled history exact, median direct5.335/cache5.455ms (+2.25%, no speed gain demonstrated); total643.876ms/750ms. Next validate full-state consumer execution permutation, scarcity stress, optimize cache validation outside hot loop, long local stability. Combined changes include preference correction so effects not isolated. No large runs. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51670861662


### 局所順序・長期ゲート
7f28715/d9ff259: 捕食者/腐肉食反応順序反転、腐肉初期0/1e-12/1e-7/.001の全状態比較、CNP、優先配分×旧選好×腐肉可否の8対照（優先配分は同一スナップショット内の優先で旧逐次モデル完全再現ではない）。固定dt/ratesを準備時に確定、湿潤度/区分数は毎回確認。8回交互速度測定。10年→30年、384/768、2年pilotから予測、残予算と5%収束ゲート、全体予測1100ms/停止2000ms（追加試験分の暫定増額）。CI未確認。草食→捕食の段階順序は固定、全反応の任意順序独立性は未検証。大規模・holdout未実行。

CI 51671153349 local success, historical skipped. Reversed predator/scavenger full-state one-step scarcity tests pass. Factorial corrected preference with carrion on: simultaneous vs priority grazer486.05/484.73, predator386.66/422.20, scavenger165.35/137.30 mgC/m²; carrion off old vs corrected grazer592.29/313.75. Prepared median4.893→4.690ms (-4.14%, noisy). 10y forecast159.88ms actual85.45; 30y forecast479.63 actual206.37; total1370.71ms vs1100 prediction/2000 stop. 384/768 max history normalized convergence .339%, CNP1.943e-15. Combined 10/20/30y grazer427.08/412.98/412.80 predator160.41/162.01/162.16 scavenger16.44/14.71/14.59 mgC/m². Apparent steady state under prescribed wet after initial drought, not proof of global stability; carcass stock roughly halves at finer dt, needs flux/stock-specific convergence (history normalization masks tiny stock). Next recurrent drought, initial-state perturbations, carcass residence-time diagnostic, finite oxygen/water coupling. No large runs. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671153349


### 腐肉滞留・長期耐性
8bceff0/3e35996: 単一反応の定量供給・線形除去解析解とステップ末供給/定量除去比較。局所モデルは腐肉遭遇半飽和0.0001 kgC/m²を探索用に追加（既定0維持）、生成・消費・在庫積分の台帳、384/768/1536比較。30年の単発干ばつ/5年ごと半年干ばつ/初期動物量0.25倍・4倍を独立比較、初期CNPは鉱物プールから移送。予測1800ms/停止3000ms、残予算で段階実行。解析解は単一反応参照であり非線形食物網への直接適用ではない。CI未確認。大規模・holdout未実行。

CI 51671462563 local success, historical skipped. Single reaction exact stock50 mgC/m², flux3950 mgC/m², residence .05y independent n96–1536; legacy stock proportional dt. Integrated 2y old stock .565854/.283291/.141723 mgC/m² at384/768/1536, new54.9831/55.2657/55.4071; new cumulative consumption2087.255/2087.015/2086.895 mgC/m², residence .536153/.536741/.537035y. 30y modified/recurrent/low/high grazer682.622/551.123/689.313/682.164, predator257.732/76.581/278.251/258.399 mgC/m²; scavenger effectively collapses all arms (3.795e-20/2.520e-17/1.250e-17/1.529e-19 kgC/m²). Not full coexistence; investigate scavenger encounter/maintenance and competition with predator/microbe via independent controls, invasion at fixed resource equilibrium, no forced survival. Recurrent periodic not stationary; compare phase-matched cycles. Max history convergence .3424%, endpoint carrion .4234%, cumulative flux .05831%, CNP2.942e-15. Forecast290.37ms each actual207.33/204.85/186.44/181.93; total1995.60ms vs1800/3000. Residence is stock integral/throughput, not cohort lifetime. No large runs. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671462563


### 腐肉食侵入・独立対照
cd2f322/c71b002/bfe0aee: 既定値を維持し、腐肉食の半飽和密度0.00001、維持割合0.3、捕食者腐肉off、微生物腐肉分解off、発見+維持複合を独立比較。30年384/768、摂食/維持充足/出生死亡率。腐肉食ゼロの30年住民状態から1e-8 kgC/m²を鉱物より移送し1年侵入（同一住民状態で機構変更、各機構固有平衡ではない）。反復干ばつ5年周期の同位相年末比較。予測3500ms/停止7000ms、追加試験分暫定増額。CI未確認。大規模・holdoutなし。

CI 51671733844 success, historical skipped. 30y scavenger mgC/m² base3.795e-14, encounter32.787, maintenance1.996, predatorCarrionOff .019394, microbeOff3.509e-12, combined275.223; combined grazer735.654 predator190.435 carcass6.292. Rare invasion annual log growth -1.26833/.05748/-.14782/-.78859/-1.13509/.85652, fine signs identical. Base invasion maintenance coverage46.58%, encounter/maintenance/combined100%; maintenance alone still negative growth. Integrated base coverage83.31%, birth/death .194/.533 per body-year; combined99.72%, .225/.205. Phase matched recurrent baseline cycles years21–25 vs26–30: grazer max relative change ~2.41%, predator ~4.50%, scavenger continues collapse. Phase output keys year20/25/30 are cycle-end labels, not individual years. Max control history convergence .3403%, CNP2.97e-15; combined final carcass relative difference ~2.95%, requires individual convergence. Forecast403.95ms/arm actual226–246ms, total4640.86ms vs3500/7000. Invasion/phase loops only global guard, no separate forecast; next split fast regression and local extended diagnostics, per-stage budget. Combined provisional, not calibrated or equilibrium proven; test each resident equilibrium, reciprocal invasion, parameter range and recurrent combined. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51671733844


### 共存領域探索
75b7620/94f58bf: 1タイル、半飽和密度1e-5/3e-5/1e-4 kgC/m² × 維持割合.3/.5/.7、侵入指数符号変化区間の中点追加。各条件30年住民（対象群ゼロ）から1年微量侵入、全群30年の末期5年変化を別評価。複合条件で草食・捕食・腐肉食の個別欠落住民と反復干ばつ、384/768比較。30年は準平衡候補であり厳密平衡ではない。独立workflow、全体12秒上限、pilot由来個別予測、1.5倍警告/2倍停止、CNP/非負性。既存回帰試験は変更なし。CI未確認、大規模なし。

CI 51672094006 success: grid lambda rows h10/30/100 mgC/m², m.3/.5/.7: [.856049,.456736,.057007],[.433549,.033796,-.437497],[-.148557,-.897140,-1.269380]. h30 m.6=-.166237. Reciprocal representative grazer/predator/scavenger .399844/.399844/.856049, fine signs agree; missing-grazer resident also loses other animals, so not proof of mutual invasibility of all boundary attractors. Representative final relative convergence grazer .0866%, predator .0769%, scavenger .0970%, carcass 2.9766%; max CNP3.331e-15. Recurrent 30y all survive but predator phase drift up to ~52%, not periodic equilibrium. Total2028.52ms/12000. 7b829d1 adds h30 m.525/.55/.575 at384/768 and 100y recurrent same-phase comparison at30/50/75/100y; CI pending. No multi-tile or holdout. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672094006

CI 51672274929 success: h30 mgC/m² m.525/.55/.575 lambda384=-.016203/-.066208/-.116219, 768=-.016107/-.066109/-.116115. Boundary bracket .50–.525, linear interpolation ~.5169 (not verified root). 100y recurrent representative h10 m.3 all guilds survive; final384 grazer796.136 predator60.713 scavenger249.146 carcass6.732 mgC/m²; fine796.543/60.752/249.318/6.937. Max same-phase relative change (denominator latest, annual samples) at100y .2653/.6591/.2194/.3380%, fine similar. At30y predator 107.06% using latest denominator (52% using previous denominator). 100y forecast1136.74/2273.48ms actual161.20/305.60ms; total3277.97/12000ms. CNP max extended2.415e-15. Next check all stocks and within-year phases, perturbations and 5-year drought, finite water/O2 coupling; no claim global stability. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672274929

### 外乱耐性・連成最小反応
2e6ffbf/43347a4/42b05f8: 100年周期住民から50年対照、5年連続乾燥、全動物0.1倍/2倍、落葉半量鉱物化を独立比較。CNP閉鎖、月次全状態、5年同位相最大相対差、以後5%以内の回復判定（周期開始年表示）、384/768末端比較。12秒全体予算、個別予測1.5倍警告/2倍停止。CH2O+O2→CO2+H2Oの有限酸素・水依存反応を別試験、固定触媒で微生物増殖なし、C/H/O原子保存。既存生態系には未連成。CI未確認。大規模なし。

CI 51672491874 failed at high perturbation nonnegative assertion: mineral donor insufficient, not runtime. Partial384 resident monthly all-stock drift .7409%, 50y dry grazer6.478 mgC/m² predator/scavenger effectively zero; low mineral transfer grazer16.302 predator.2036 scavenger11470.689 mgC/m²; neither recovered. 592ab60 caps requested doubling by available CNP, reports realized factor; adds independent 90% mortality transfer to carcass vs mineral transfer. Same budget, no forced survival. Rerun pending; partial results not full verification. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672491874

CI 51672679183 success (execution, not convergence gate). Monthly all-stock cycle drift .7409/.7038% at384/768. 50y dry and both 90% loss arms fail recovery; dry predator/scavenger effectively extinct, low/mortality scavenger ~11.3–11.5 gC/m². Resource transfer recovery cycle starts year10 both. High realized factors1.045192/1.022585, recovery35/30, not matched perturbation; mineral availability strongly dt-dependent. All-stock endpoint relative errors ~100–103%; low/mortality predator endpoint differs ~2x. Next diagnose mineral step-order and near-zero stocks with named per-stock flux/absolute errors, matched high perturbation, 1536 refinement, drought duration threshold; do not expand tiles. CH2O reaction oxygen exhausted .4 mol, organic .6, CO2 .4, water .6, CHO residual ~1e-15; no microbial biomass yet. Total3218.97ms/12000, max CNP2.47e-15. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672679183

### 鉱物資源収束・干ばつ境界
 ee028cf/f50cfe0/aba87d6: 植物吸収に任意の半飽和密度（C換算制限元素、暫定.0001 kgC/m²）を追加、既定0維持。単一供給吸収の従来/線形解析解/飽和比較、384/768/1536、在庫・累積供給吸収・滞留指標。100年住民の旧新比較、共通実現可能増加率（最大2%）、半年/1/2/3/5年乾燥後50年末端比較。CNP・炭素鉱物フラックス保存、個別予測1.5倍警告/2倍停止、全体12秒。末端比較は持続回復の証明ではない。CI未確認、大規模なし。

CI 51672946642 success execution, not convergence: single legacy stock2.604/1.302/.651 mgC/m²; exact50, saturation55.556 all resolutions. Integrated h=.0001 mineral N4.998/2.499/1.412 mgN/m² vs legacy4.998/2.499/1.250; unresolved stiffness. C cumulative uptake2.087509/2.087744/2.087800 kg/m², max CNP4.19e-15. Matched increase1.262655%, endpoint animal deviations <=.163%. Dry .5 and1 schedules accidentally identical (union with baseline second-half drought); cannot infer half-year boundary. 2/3y predator effectively extinct, 5y predator/scavenger extinct, provisional. Total7084.46ms/12000. d50a68b corrects first-year schedule and tests h=.001 (provisional sensitivity, not calibration), CI pending. Need named stock/flux convergence and monthly recovery before expansion. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51672946642

CI 51673030630 stopped by forecast admission guard before final three 1536 drought arms; h=.001 resident N14.118116/14.118056/14.118025 mg/m² (relative .000644%), cumulative C uptake2.085370/2.085221/2.085147 kg/m², max CNP5.50e-15. Matched +2% endpoint animal deviation <=.255%; corrected half-year endpoint deviation <=.923%, 1y ~59%, 2/3y predator effectively extinct at384/768, 5y predator/scavenger effectively extinct. f235336 reforecasts stress stages from measured warmed 100y runs with 20% margin plus existing 1.5 multiplier; unchanged 12s budget, adds monthly sustained recovery for animal bodies and mineral CNP (not all stocks). CI pending. h=.001 provisional biological sensitivity, not calibration. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51673030630

CI 51673243560 success all arms, total9502.504/12000ms, stress forecasts246/492/984ms vs actual ~123–479ms. All resolutions matched +2% sustained monthly six-stock tolerance from cycle0; all drought arms recovery=null through50y, including half-year despite endpoint <1% (phase displacement or slow convergence, not diagnosed). 1536 final 2y grazer15989.479 predator5.289e-11 scavenger3848.969 mgC/m²; 3y1188.600/~0/269.898; 5y6.504/~0/~0. Max CNP stress5.496e-15. Next separate phase-shift vs amplitude, full-stock monthly diagnostics, matched drought onset at normal dry season vs extra dry, refine 1–2y predator survival and 3–5y scavenger boundary. Compare conservative stiff uptake at fixed h=.0001 to h=.001 without tuning. No multi-tile. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51673243560

### 生息圏接続・メタ群集（優先順位変更）
局所絶滅を許容し、広域の避難・再定着・供給元衰退を評価。単一タイル鉱物数値解法は並行継続。efd1a57: 同一半飽和密度の後退Euler吸収、既定旧解法維持。供給と吸収の分割誤差は残る。1e11539/3590a4b: 等面積タイルのスナップショット移動、生体と備蓄移送、移動費用を出発地備蓄から鉱物Cへ、供給元制約、隣接のみ、強制補充なし。0c85d6d: 2タイル保存ゲート後、3タイル30年、5年干ばつ、移動なし/接続/分断/高移動率/全域干ばつ、384/768、年次生体量・方向別累積移動・費用・CNP・予算12秒。適性は水分×食料/競争の暫定指標、移動率と費用未校正、高移動率は供給元衰退の感度条件であって衰退を保証しない。微量残存からの回復と真のゼロからの再定着は別途識別。CI未確認。25/457/holdout/公開ゲーム変更なし。

CI 51674115445 success execution: implicit isolated stock11.111111 mgC/m² all384/768/1536, uptake1988.888889 mgC/m²; integrated mineral N explicit4.993/2.497/1.410 vs implicit6.402/3.906/2.658 mgN/m², unresolved split/stiffness. Two-tile positive grazer/predator transfer, CNP5.55e-17, scavenger zero reserve no transfer. Three-tile all connected arms zero actual flux/cost, identical to isolated when weather matched; reserve-only funding blocks migration. Do not claim recolonization. 768 isolated A year30 grazer .395518 mgC/m² predator/scavenger effectively zero; C797.104/60.993/249.588. Max CNP8.327e-15, total4981.276/12000ms. Next allocate migration budget from current food energy before reproduction, distinguish local energy expenditure and transfer, assert positive flux in appropriate synthetic controls, compare zero-cost diagnostic only, true-zero colonization and unequal area later. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51674115445

Food-funded migration: 40e99fa/37fb304/1ff05b1/d25f705 implement optional earmarking of current food surplus after maintenance before births, fraction 0.5 times positive neighboring suitability difference, held in reserve then charged by conservative migration. Unused earmark remains reserve until next reaction; provisional, no forced movement. Synthetic reproduction tradeoff and positive two-tile transfer gates; 3-tile matched arms plus initially zero A animal stock (CNP transferred to mineral). CI pending; no claim of recolonization. Mineral split error remains open, prior implicit comparison retained. No large-scale or game changes.

CI 51674469964 failed connected 384 step550 tile2 scavenger reserve=-Number.MIN_VALUE; isolated passed. 657027d bounds per-edge debit by remaining donor body/reserve, rejects unrepresentable positive cost, clamps only negative subnormal up to 4 MIN_VALUE (explicit numerical tolerance); 7950dbd adds subnormal regression. CI pending. Mineral split improvement remains outstanding; no recolonization claim yet. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51674469964

CI 51674668049 success, all 12 arms, 8012.52/12000ms, max CNP8.327e-15. 768 A year30 mgC/m² isolated .3955/~0/~0, connected761.964/2.697/177.356, blocked28.205/~0/.07494, high rate774.886/80.165/275.991, zero742.671/2.465/172.730. Zero A exactly zero at year5, recovery B→A cumulative66.686/3.065/135.992 mgC/m², no artificial seeding. Connected C endpoint766.007/46.332/232.738 vs isolated797.104/60.993/249.588; high rate C733.758/54.284/239.254, no donor collapse. AllDry symmetric no flux and near extinction. Connected A endpoint resolution differences .243/1.317/.252%; blocked scavenger ~16% difference (tiny stock). Need distinguish blocked climate vs edge effects, zero isolated matched control, longer phase convergence, moving drought, reserve-only escape when no food, unequal areas. Mineral split error still open. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51674668049

e7bca87: next matched factorial climateOnly/edgeOnly/blocked/connected and zero/zeroIsolated, 384/768, same 12s budget, prior sink/allDry evidence retained in CI51674668049. Explicit zero-stock assertions. CI pending; no claim of factorial effects until measured.

Emergency evacuation prototype c26c7d7 / 1ccefc5 / fa146e1: compare constant hazards over common horizon; positive survival advantage drives fractional departure, reserve then bounded body catabolism, CNP debit/credit, finite transit duration, exponential mortality to origin carcass (provisional edge location), unknown destination prior. Equal-area 2/3 tile isolated transport tests 384/768/1536, 12s global budget, 500ms per arm provisional forecast. No local food reaction coupling yet; food-funded reserve interface relies on existing consumerBudget; travel energy prepaid, no water or explicit edge geography, no learning yet. CI pending. Next integrate endogenous hazard estimates and food-funded allocation, test matched resident mortality and unknown information update, transit cost and spatial carcass allocation, convergence. Existing metacommunity and mineral work retained.

CI 51675343400 success all15 isolated transport arms, 57.770ms/12000ms, max CNP2.776e-16. Escape 1536 departed741.858, arrived519.174, dead118.165, catabolism74.186, transit30.334 mgC/m²; unknown departed479.136 arrived327.291; stay/danger zero. Escape arrival difference 384/1536 .037%; no actual resident mortality or destination demography in this test. Hazard estimates external, food earmarking not coupled, unknown prior fixed, prepaid cost not included in survival score, origin carcass approximation. Next integrate these explicitly with local food and matched controls; validate reserve-funded and mixed funding, edge location and decision horizon sensitivity. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51675343400

Coupled emergency prototype 151310c/70474e8/f1f1441: prospective guild food and reserve deficit hazard, unknown prior updated on successful arrival, surplus earmark before births, finite transit with ongoing reserve/body metabolism and deficit mortality, first/second half edge deposits to origin/destination. Matched 2/3 tile 15y drought controls 384/768 after 100y warmup, CNP includes transit, 12s budget. Limitations: prospective intake approximate, no independent physiological condition variable, fixed prior/no forgetting, travel decision does not fully price ongoing metabolism, midpoint geography approximate, no water, no game changes. CI pending.

CI 51675625688 success all12 coupled arms, 3158.021ms/12000ms, max CNP2.293e-14. 768 A year15 grazer mgC/m² isolated .048485, legacy69.491/64.153 (2/3 tiles), emergency119.026/383.121; emergency A predator effectively zero, scavenger8.003/76.106. 3 tile emergency all-direction/all-guild departure954.950, dry468.998, arrival589.305, transit death280.952, transit metabolism36.945 mgC/m²; no remaining transit. 384/768 A grazer endpoint difference .829% (3 tiles), scavenger .984%, 2 tile grazer1.086%; not universal convergence. Knowledge updated on arrival but stale values persist; 1→2 grazer estimate2.2 while later climate changes. Need per-edge/guild flux and births/deaths, exact food maintenance diagnostics, risk score consistent with actual transit deficit/catabolism, information aging, independent spatial carcass and funding tests, longer recovery. No claim of improved total survival or predator recovery. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51675625688

Adaptive evacuation bc2c9f1/97fa37a/3179902/fa6192d: timestamped observations relax toward prior with decay, small uncertainty-driven exploration, shared transit metabolism for prospective surviving body and actual cohort, directional body/reserve costs, deaths, arrival and carcass ledgers, guild demographic/energy diagnostics. Matched 15y 2/3 tile fixed/aged/oracle/cheap comparisons at 384/768; oracle is diagnostic only, cheap removes departure cost only, not ongoing metabolism. Aged combines decay and exploration, not separate effects yet. Resident hazard remains approximate; pre-reaction prediction may differ from post-reaction funding; aggregate demographic diagnostics not per tile; no independent prey manipulation yet. 12s budget, CI pending. No forced survival or game changes.


## 必要十分な複雑さ / Minimum Sufficient Complexity (2026-12-25)
User-approved development rule: For every substantive detailed mechanism, define the simplest plausible reference model (null/baseline, aggregate law, analytical solution or coarse-grained approximation) before selecting complexity. If a meaningful simple control cannot be constructed, document why. Develop in both directions: simple → detailed to explain missing phenomena, and detailed → simple to test whether aggregate behavior can be retained with fewer variables, parameters and operations. Preserve detailed references, frozen controls and holdouts; do not simplify existing models wholesale. Select the least complex model that meets predeclared, phenomenon-specific acceptance criteria, not the one with the most mechanisms or merely the fastest runtime. Compare matched initial conditions, forcing, boundaries, units, time horizons and parameter budgets; separate structural differences from numerical error. Evaluate transient and long-term behavior, spatial distributions, extreme events, extinction/recovery, conservation and nonnegativity, time/space convergence, runtime, memory and operation counts. Conservation applies to all modeled quantities including transit and external flux ledgers; explicitly disclose unmodeled quantities. Compare against observations independently where available; agreement with a detailed model alone is not validation. Report tradeoffs, failed simplifications and uncertainty; if evidence is inconclusive retain alternatives and do not declare equivalence. Retain existing staged verification and 1.5x warning/2x stop rules. No forced survival, equilibrium or movement.
First application: animal dispersal. Repair failed adaptive CI 51676348509 before interpreting its results. Compare M0 no movement, M1 density-gradient diffusion, M2 resource-dependent, M3 survival-risk, M4 expected net growth/fitness, M5 diffusion + fitness. Match travel duration, cost, metabolism, mortality and movement capacity when comparing decision rules; also run a separate cost-free conservative diffusion mathematical control. Distinguish gross bidirectional random movement from net diffusion when travel costs apply. Test equal habitat/unequal density, equal density/unequal habitat, 3-tile five-year drought and buffer crowding, recovery, then long-term and larger scales only after local gates. Record directional/guild flux, local births/deaths, transit losses, CNP, convergence and compute. Check whether B→C flow actually occurs rather than inferring it from stocks. Do not select a winner in advance; no fixed population cap. This entry authorizes comparison policy, not wholesale replacement or a claim of implementation/CI success.

CI 51676348509 failed forecast budget after 768 arm 3411.798ms vs1800 forecast, CNP3.719e-15; no conservation failure in completed arm. 72aed5e bounds prospective transit integration to four steps (actual remains fine; approximation error not yet measured); 475217a/37178fb split resolution jobs, retain 12s per job. 65ca036/8884985/a61b937 add exact cost-free pair diffusion and M0–M5 shared-transit 3-tile 15y comparison. M1 net gradient best-neighbor approximation, not full simultaneous Fick flux; M4/M5 use provisional food-growth proxy and perfect current habitat knowledge, M3 uses aged observations, so information assumptions confound comparisons. Separate equal-density/resource and unequal-density controls, matched knowledge, gross diffusion, forecast accuracy, local demographic ledgers and long-term tests remain. CI pending; no winner selected or game changes.

CI 51677412243 success adaptive split 3337.878/9736.409ms at384/768, max CNP3.286e-14; aged 3-tile A predator 9.619e-9/2.276e-9 kgC/m², oracle ~4.1e-23, cheap 1.565e-8/2.399e-9. CI 51677450281 success all12 dispersal arms, 3605.666/7304.719ms, max CNP6.445e-14. 768 M0–M5 A year15 grazer mgC/m² .048485/445.982/60.739/79.805/.0000163/802.111; B→C dry grazer departures 0/0/1114.346/6.211/0/0, C→B 0/431.126/306.145/190.170/314.292/408.166. M1/M5 predator near extinction all tiles, M2 strongest B→C. M3 A grazer 384 417.483 vs768 79.805, large nonconvergence despite conservation; do not select model. Next exact simultaneous edge diffusion with gross random-walk control and matched movement intensity, equal habitat/density tests, isolate food proxy vs actual intake, information assumptions, per-tile birth/death and migration energy allocation, coarse forecast error and M3 resolution sensitivity. No forced recovery or game change. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51677412243 https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51677450281

3ad7a9d/ca94ce4/dadccd9/10a8b32: simultaneous multi-edge departures with snapshot proportional donor debit and bounded total hazard, net/gross/resource edge controls, cost-free snapshot Euler control, D=.05/.2/1, gross departure-cost zero diagnostic, two-tile density/resource decision assertions, 3-tile 15y at384/768, per-tile demographic diagnostics, coarse/fine prediction error grid and M3 repeat. Same nominal edge coefficient is not matched realized flow; resource normalization provisional. Pair tests are decision-level, not full ecological trajectories. Predator starvation decomposition and causal cost/metabolism factorial remain; M3 convergence not assumed. 12s per group, CI pending. No game change.
