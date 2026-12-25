# CIVITAS — 過去の議論・解決策ナレッジベース
現在の再開位置と検証済みゲートは [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md)。本台帳の「次」「pending」は各時点の履歴、後続証拠を優先。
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

CI 51678293270 success all20 arms, max CNP3.742e-14, max group9667.008ms/12000; prediction absolute error .000174932/.000184911 at384/768 (18 cases each). 768 net D .05/.2/1 predator sum mgC/m² 57.505/39.493/.0360; gross 41.906/2.995/~1.026e-9. Net dry B→C grazer departures117.004/148.332/95.330, gross254.707/619.263/1078.822; resource .2/1 262.132/810.902. Gross .2 departure cost zero raises predator sum2.995→10.397, transit death67.925→57.420, births316.382→378.068, local deaths410.530→485.710 mgC/m². M3 A grazer remains 417.483 vs79.805 mgC/m², nonconvergent despite small isolated prediction error. a6c4981/c1d06e7 add gross .2 normal/noAllocation/noAllocation+zero departure cost/instantaneous cost-free control at both resolutions; instantaneous also removes transit delay and hazard, not independent mortality control. CI pending; realized flow matching and starvation-specific decomposition remain. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51678293270


### ECO-MOVE-02 — simultaneous flux and controlled diagnostics (2026-12-25)
CI [51678293270](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51678293270) succeeded all four grid jobs (384/768 × net/gross group). At 768, D=.05/.2/1 yr^-1, year15 summed resident predator structural density (mgC/m², sum over three equal-area tile densities, not a geographic mass) net 57.505/39.493/.0360, gross 41.906/2.995/1.026e-9; resource D=.2/1 72.101/78.577. Gross D=.2 zero departure cost 10.397 versus 2.995. Grazer B→C cumulative dry departures net 117.004/148.332/95.330, gross 254.707/619.263/1078.822, resource 262.132/810.902. Max CNP residual 3.742e-14 kg/m², max job 9667ms within 12s. These are simulated, not observed. Same nominal D is not equal actual departure; no model selected.
Additional diagnostic controls: exact analytic 3-node equal-area diffusion at D=.05/.2/1, edge-order and Euler refinement; independently redistribute density or plant stocks between two tiles and run M0/net/gross/resource one year; 3-tile five-year drought and 10-year recovery. Matched gross/resource pair uses post-reaction planning with no anticipatory reserve earmarking, and matches total structural carbon departure per guild, not per-capita rate. Resource preserves directional weights and cap D=1; report unattainable target, then throttle both to common feasible departure (no invented direction). This is an experimental global normalization, not a proposed natural rule. Mineral CNP, reserve/transit/body ledgers, per-tile demographic balances, competing-hazard mortality splits, prey intake and reserve/maintenance allocation, departure cost/transit metabolism/risk removal controls, and no-movement arms. M3 coarse/fine forecast and synchronous arrival observation alternatives, live-snapshot error sampling and 384/768/1536 coarse reference; 5% provisional convergence gate for meaningful nonzero stocks, absolute errors near zero. Preserve 12s per job and separate cost groups; local n1536 first attempt stopped on budget before year15, mutable conservation accumulator avoids per-cohort allocation with same summation order, retry locally succeeded. Check peak sampled heap, cohort updates and reaction counts; thresholds are diagnostics, not forced coexistence. All parameter values provisional; no physical water/oxygen/heat closure (prescribed moisture; carbon-equivalent energy only), no geography/holdout or public game behavior changed. CI results for added diagnostics pending.


ECO-MOVE-02 verified in [CI 51679129815](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129815), commit f798f06: success 19 jobs, 43 ecological arms plus analytic cases, max CNP 3.203e-14 kg/m², max structural/transit ledger residual 1.819e-16 kgC/m², peak sampled heap 42.124 MB, peak 1386 cohorts, maximum job 6280.165ms / 12000; 1536 M3 31,827,411 cohort updates. At D=1, cost-free 3-node Euler center error at 64 substeps .004648 (relative .268% of analytic 1.733049); all D=.05/.2/1 and reverse edge order tests success. Pair, 768 1y, density contrast total grazer departures M0/net/gross/resource 0/158.437/346.911/3.233 mgC/m²; resource contrast 0/0/340.756/4.678. Max pair endpoint 384→768 relative change .196%; net correctly did not move equal-density animals in resource-only contrast. Gross migration is mean-field expected bidirectional flow, not individual stochastic trajectories.
At 768 3-tile gross vs resource, fixed gross target attainable resource fractions .65858 grazer/.52050 predator/.97301 scavenger, not equal. Common feasible match actual 15y departures grazer 2858.90081/2858.90083, predator 194.33203/194.33203 mgC/m²; B→C dry grazer 436.8445/917.0174, C→B 290.5771/187.5777; year15 resident predator 15.84482/3.62838, grazer A/B/C 350.814/442.584/581.092 vs 483.435/468.971/480.549. Resource moves disproportionately to C during drought but does not guarantee predator survival, even with matched aggregate flow; local resource proxy, finite eligible donors, spatial distribution and nutrition matter. 384→768 common relative maxima 3.72% gross/6.76% resource (low-stock predators), fixed target 5.15% resource; retain sensitivity. 
Gross D=.2 at768, year15 predator summed resident density mgC/m² normal 2.99455, cost=0 10.39686, transit metabolism=0 18.85247, other transit hazard=0 4.85626, all three off (keep .1y transit and reserve allocation) 44.77705, M0 84.39687. Normal start182.255 + births316.382 - natural207.710 - local starvation202.820 - body departure cost6.450 - body transit metabolism10.680 - travel death25.318 - transit starvation death42.607 - remaining transit = end2.995. Actual prey intake1259.347 and carrion384.596, combined1643.943, versus M0 prey4244.921 and carrion934.501 (different total population exposure; report alongside need/maintenance). Removing transit metabolism also removes deficit-induced transit starvation; other risk removal does not. All-off still below M0, implicating delay/spatial redistribution and anticipatory reserve allocation as additional mechanisms; cannot separate those here. Competing-hazard decomposition is model-defined, not empirical mortality. Predator body budgets per tile and global reserves/transit conserved; carbon-equivalent energy residual checked, no physical thermal or oxygen/water ledger in this prototype.
M3 coarse year15 A grazer 384/768/1536 417.483/79.805/83.569 mgC/m² (fine-relative last change 4.50%); A scavenger 85.797/8.958/9.644 (last 7.11%, not fully converged). Fine prediction at384/768 gives A grazer417.669/79.840; live snapshot max absolute forecast survival probability error .00016624/.00017572/.00018050, 0/1620 sampled choice switches at each resolution; synchronous arrival hazard observation gives identical endpoints at384/768. Coarse forecast unlikely dominant cause of the large 384→768 discrepancy in this experiment; unresolved threshold/timestep interaction with local ecology and warmup. Full 1536 fine-prediction trajectory not run; next independent fixed initial resident vs separately warmed states, phase/threshold diagnostics, matched actual food intake and no-allocation/instant-delay contrast, test finer only if admitted under budget. No winner; holdout and real-region/global integration unchanged.
Regression checks on f798f06: [local dispersal 51679129767](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129767), [adaptive 51679129808](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129808), [metacommunity 51679129772](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129772), [primary food 51679129857](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129857) success; [Pages 51679127696](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679127696) success. [Diffusion 51679129789](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129789) 768 stopped at 12s, earlier [51678827350](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51678827350) failed forecast admission after 3 arms. [Mineral 51679129812](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129812) forecast admission (pilot inflated estimate, completed resident residuals <=4.719e-15). Split diagnostic into two arms per job, mineral stress by resolution and early/late, keep same residents and matched perturbation factor (other resolutions warm h=.001; h=0 checked in their own jobs), refresh projected runtime from actual warm runs; retain 12s/1.5x/2x rules, no model parameters changed. Local mineral 1536 late first full-resolution grouping stopped on forecast; split retry 9195ms success. Repair CI pending. Preserve old runs as evidence, no claim of full regression success yet.


ECO-MOVE-02 budget repair verified (81a9950): [51679591751](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679591751) success all four diffusion jobs, eight arms, max CNP 3.109e-15 kg/m², max 7128.155ms; [51679591795](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679591795) success all six mineral jobs, all 18 stress arms, same matched perturbation .02 in each, max CNP 5.496e-15, max 7617.263ms. Both retain 12000ms budget. 768 predator resident density sum mgC/m² normal 2.99455; no anticipatory allocation 5.01062; no allocation + zero departure fee 7.01015; instant cost-free gross 71.81036 (also removes delay and transit hazard, not isolated delay). These findings strengthen the need to isolate delay vs spatial mixing and allocation; no model selection. [Integrated browser 51679129833](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129833) and [Ideal hydrology 51679129790](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129790) success. [Numerical engine 51679129879](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129879) in progress at this check; distinct from the successful local gates. [Repair revision Pages 51679590099](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679590099) completed/success; prior implementation Pages success. Next: fixed warm-state M3 resolution/threshold control, explicit actual intake vs approximate food score; matched gross/resource per-capita sensitivity, independent delay effect; only after local acceptance scale to ideal 25, then development/control real-region patches and fixed holdouts. No holdout changes, no observed values invented. 

Final follow-up: [Numerical engine tests 51679129879](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51679129879) completed successfully after the preceding check. All implementation-triggered checks listed above passed or have a successful split repair; implementation and repair Pages deployments succeeded. Documentation-only publication is separate.

Predator response: CI 51678827350 at384 completed all four arms; final predator sum mgC/m² 2.987/4.995/6.990/71.666 normal/noAllocation/noAllocation zero departure cost/instant. 768 first three completed, fourth not completed; no claim of full CI success. 3255cea/d46c6d6 expose opt-in predator rate, refuge, interference, intake, maintenance, birth and mass-action encounter controls, defaults retained. f037f53/8701715 add 10 arms × 2 resolutions, annual stocks and cumulative regional budgets, 12s per job. Simple control replaces encounter kernel only, retains bounded CNP feeding, carrion and demographic budget; not pure Lotka–Volterra. Intake arm holds absolute maintenance constant but changes reserve capacity; instant arm changes multiple transit mechanisms. CI pending; no model selection or game change.

Boundary movement: CI 51680014080 all20 success; 768 B predator year5/year15 mgC/m² base43.827/.573, birth identical, rate73.906/.001916, instant97.733/24.008. 3a8745e/afd62d5/dca23d0 add opt-in instantaneous boundary net diffusion, uniform conditional distance mean min(width,reach)/2, reserve-only cost, routine-distance subtraction, co-directional prey encounter proxy, prey-density following; 5 stages ×384/768, 12s budget. Provisional 69km width, 10km reach, 5km routine, D952.2 km²/y; reach fraction diagnostic only, not explicit spatial population or departure constraint. Routine equals mean so L2 cost zero at defaults; need distance-bin integration of positive excess, matched flux and actual transit cohorts before causal conclusions. Boundary hunt debits destination prey bounded by proposed flux, not tracked individual transit prey; additional feeding bypasses ordinary intake cap and reserve cap, must integrate common feeding budget before adoption. Spatial convergence plan: same 69km square, 1/4/16 equal-area cells, fixed physical D and external forcing, area-weighted CNP, uniform and smooth initial fields, compare domain mean and coarse-projected spatial moments, 4/16 gradients against finer reference; 1 cell cannot resolve internal gradient. Separate physical travel from numerical face crossings; no per-crossing artificial mortality; compare cost per physical distance and time resolution. CI pending, no game change.

CI 51680969655 all10 success, max CNP3.053e-15, max runtime779.719ms. 768 B predator year15 mgC/m² L0/L1/L2 24.00835, L3 23.87187, L4 22.72650. L1/L2 actual cost zero; reserve-only debit confounds comparison. ec964d7 integrates uniform conditional excess distance E[(X-r)+]=(max(0,s-r)^2)/(2s), s=min(width,reach), and funds shortfall from moving tissue with CNP mineral return. Default L1 mean5km, L2 excess1.25km. Tissue catabolism is provisional, not measured physiological rate. CI pending. Next common intake budget and spatial convergence, retain L0. https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51680969655

CI 51681298864 all10 success; 768 L1/L2 cumulative cost 8.034/2.006 mgC/m², B predator year15 L0–L4 24.008/23.860/23.971/23.836/22.694 mgC/m². 4cb3a67/c69d022/c63519d integrate boundary encounter offer into ordinary predator prey offer and shared intake/demography, actual arriving biomass bounds offer, no extra reserve credit; all five arms use movement-first ordering. Encounter is a proxy, not tracked transit prey; actual encounter-specific consumption not separately attributed, ordinary refuge cap still applies. CI pending. Next spatial convergence 1/4/16 and matched ordering control; no game change.

CI 51681545770 all10 success; 768 integrated L0–L4 B predator year15 24.0084/23.8604/23.9715/23.8344/22.6899 mgC/m²; encounter offers L3/L4 3.2067/3.4321 mgC/m² (not actual intake). Spatial experiment 8bdebdf/ffed40b: fixed 69km square, 1/4/16/64 equal cells, closed boundaries, fixed physical D952.2 km²/y, cell-averaged cosine initial grazer perturbation balanced against mineral, area-weighted CNP, 1y diffusion analytic Neumann reference, ecological wet control, mode0/2, 384/768. 64 is numerical reference not truth. No assertion of cost convergence yet; per-crossing distance fee may be grid dependent. Ecological control does not include drought or pursuit, no model selection. CI pending, 12s budget, no game change.

CI51681842178 all8 jobs/32 cases success, 768 pure diffusion relative amplitude error 4/16/64 cells .450998/.101985/.0230215; old mode2 cost .127076/.325416/.418319 mgC/m², not grid independent. 119dbd7/c2b602a/936254b opt-in cost proportional to cell width times net transferred biomass, approximates integral of absolute net flux distance, routine fraction .25 provisional (not physiological calibration), old cost retained. Not actual individual path length or gross random movement; cannot infer total locomotion from net flux. 12 jobs/48 cases compare old/new, analytic and ecological controls; no drought yet. CI pending. Next compare convergence of cost and stocks, then drought and pursuit, no game change.

CI51682136859 all12 jobs/48 cases success. 768 pure physical cost 4/16/64 .876822/1.122686/1.184076 mgC/m²; eco .858446/1.086015/1.141450; convergence improved, absolute coefficient uncalibrated. 18c870c/8de6645 fixed 69km square left half drought 5y then recovery10y, 1/4/16/64 cells, 384/768, mode0/2/4, physicalCost true, integrated offers, area-weighted CNP, annual half-domain stocks, 12s cap and 1.5x warning/2x forecast stop. One-cell averages forcing, not spatially equivalent under nonlinear reactions. Pursuit and encounter proxies may remain grid dependent; no adoption before comparison. CI pending; no game change.

CI51682509761 all24 success. 768 mode2 cost 4/16/64 cells 3.162/3.067/3.022 mgC/m²; safe half year5 grazer96.689/57.752/48.909, predator .11066/.06710/.06006; mode0 also near extinction, so cost not necessary for collapse. One-cell averaged moisture hides drought heterogeneity. c5ec222/3390de8 add zero-cost D sweep 0/9.522/95.22/952.2 km²/y at16/64 cells and384/768, 16 jobs; isolate connectivity before resource-directed transport. D=0 isolated control, not survival guarantee. Need compare local feeding diagnostics and directed flux next; no causal claim yet. CI pending, no game change.

CI51682801078 all16 success; 64 cells 768 D0/9.522/95.22/952.2 safe predator year15 60.9506/53.6242/5.97675/5.52e-10 mgC/m², dry-half grazer year15 .04848/293.008/832.709/139.241. Strong diffusion causes collapse under this forcing even without cost; weak diffusion supports recolonization. 16b1bff/3ad5edf/404824a add opt-in resource-biased net flux q=Ddt/L² max(0,a exp(beta deltaFood/2)-b exp(-beta deltaFood/2)), local food proxies, beta0/2/4, D95.22/952.2, 16/64 cells,384/768, no cost, 24 jobs. Omniscient adjacent resource proxy, no memory, no empirical calibration; bias can change total realized flow, not matched flow; compare later. No forced survival, no game change, CI pending.

CI51683147385 all24 success. 64 cells 768 D952.2 beta0/2/4 safe predator year5 .06084/14.9243/90.9439 and year15 5.52e-10/1.5756/8.7832 mgC/m². D95.22 beta2 16/64 safe predator year15 24.546/24.184. ca04e97/196e3a7/d879de0 add source-local same-state diffusion departure budget diagnostic, redistribute resource-biased positive bids to capped unbiased outgoing amount; if no positive resource bids, no departure. Not globally matched realized cumulative flow; cannot initiate movement from uniform density under zero budget. 16 cases beta2/4 D95.22/952.2 16/64 cells 384/768. Compare direction effect conditional on departure, next independent calibration or gross budget. CI pending, no game change.

CI51683479850 all16 success. 64 cells 768 D95.22 beta4 matched vs unbiased year15 safe predator 27.4382 vs5.97675, dry predator11.554 vs1.95974 mgC/m², cumulative total departures923.487 vs1172.550; same-state source budget is not globally matched realized flow. 16/64 matched beta4 safe predator27.207/27.438; beta2 12.885/18.496 not converged. b0954f0/3b068b3 add 100y four-cell screening D95.22 mode2 physical cost, beta0/2/4, matched/unmatched, single vs repeated 5y drought every25y,384/768,20 jobs,12s cap. Not final model selection or empirical calibration; next refine successful and failed cases spatially and test resource information. No forced survival or game change. CI pending.

CI51683754797 all20 success; 768 four-cell single drought all five arms recover to safe predator ~61 mgC/m² year100; repeated drought annual safe predator minima unbiased/beta2/beta4/matched2/matched4 3.771/13.456/12.173/4.246/8.464, year100 264.487/132.372/155.788/254.928/154.253. Annual minima not within-year minima; finite horizon not proof of equilibrium. 7e32755 repeats identical 20 cases on 16 cells, fixed 12s cap; budget failure is diagnostic, not reason to increase timeout. Compare annual trajectories and minima before selecting model; resource information still perfect adjacent proxy. No game change.

CI51684331090 all20 success; 768 16-cell single drought all recover safe predator ~61 mgC/m². Repeated annual minima unbiased/beta2/beta4/matched2/matched4 1.294/7.973/9.057/1.644/8.075; matched4 four-cell8.464, not proof of trajectory convergence. 768 max runtime10660.52ms, max CNP2.97e-15. fa2bd70 caches resource scores once per tile per step and combines unbiased budget accumulation with initial edge pass, same equations and order per source; bd5f297 reruns 20 cases. Compare numerical outputs to frozen CI and runtime (runner variability); 64-cell century deferred until budget permits, no timeout increase or game change. CI pending.

CI51684615242 all20 success; all ten 768 final stocks, annual safe predator minima and max CNP exactly match prior CI51684331090. Runtime mixed, max10369ms vs10661ms; no general speedup claim. b55b646/293c020 add opt-in one-row symmetry strip: identical initial rows and x-only forcing imply zero vertical net flux in mode2, equal area weights and horizontal spacing unchanged. Compare k4 strip against full16, then k8/k16 equivalent64/256 under symmetry only; 18 cases 384/768, beta0/4 and matched4 repeated century. Not applicable to heterogeneous geography or spontaneous symmetry breaking; floating point differences possible. Fixed12s cap, no game change. CI pending.

CI51684996978 all18 success. Strip k4 vs full16 768 final stocks and annual minima agree to roundoff; matched4 runtime1.745 vs6.544s, max k16 runtime9.403s. 16/64/256 equivalent annual safe predator minima unbiased1.294/1.660/1.396, beta4 9.057/9.111/9.655, matched4 8.075/9.093/10.093 mgC/m². Not full trajectory convergence or general geography. 1526719/63cbf37/0d768a3 add optional perceived resource exponential lag alpha=-expm1(-dt/tau), tau0/.1/1y, initialized current scores, 64/256 equivalent,384/768, matched/unmatched beta4, repeated century,24 cases. This is temporal perception proxy, not explicit individual exploration or information acquisition; adjacent true scores still sampled each step. Fixed12s budget, no game change, CI pending.

CI51685309329 all24 success. 256 equivalent 768 annual safe predator minima lag0/.1/1 unmatched9.655/10.198/13.137, matched10.093/10.433/13.954 mgC/m². Lag1 unmatched 64/256 year100 safe predator139.589/140.236, minima12.869/13.137. Max runtime10374ms, max CNP1.277e-15 (768). Lag may damp transient response, not empirical optimum. 5e6c7cf/64b4081 add full-grid asymmetric drought footprint, upper half boundary +1 cell lower half -1, affected area half; 16/64 cells,384/768, bias0 or4 lag0/1, 15y,12 cases. Physical footprint offset currently one cell, hence different physical geometry by resolution; compare robustness, not strict convergence until fixed physical offset. No strip, no forced survival, no game change. CI pending.


### ECO-MOVE-02 非対称全格子CI結果（2026-12-25）
非対称干ばつ [CI 51686168136](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686168136)（[実装 64b4081](https://github.com/gohamanojapan-afk/civitas-world/commit/64b4081cc45b0f8ce464cff76492b0872ffac39c)）は完了・全12ジョブ成功。全ジョブログから年次結果・条件・実行時間を回収し [実験原データ](evaluation/dawn-parameter-lab-v1/results/local-drought-asymmetric-51686168136.json) に保存。69 km四方、16/64セル、384/768刻み/年、100年warming、5年干ばつ＋10年回復、D=95.22 km²/年、mode2・physicalCost、bias0/4・lag0/1年、全条件 unmatched、閉境界。768刻み・64セルの避難域年5捕食者は無方向12.3555、bias4 lag0 82.9809、lag1 90.2709 mgC/m²、年15は3.7614/17.5873/16.3875、年次最小2.1815/11.6033/12.1610。lag1は年5と年次最小が高いが年15はlag0より低く、常時有利・最適とは言えない。全12最大CNP残差3.886e-16（native kg element/m²）、最長5.646秒（全warmup込み、12秒内部上限内）。offsetが各格子の1セル（17.25/8.625 km）で物理形状が異なるため、空間収束を主張しない。非対称・100年・matched・有限個体/真のゼロからの再定着・地理校正は未検証。最小次工程は固定物理の非対称形状を用いた同条件16/64セル比較（必要なら細分化）、5年干ばつ＋10年回復を維持し、検証後に非対称長期へ。モデル既定値・ゲーム統合は変更しない。

判断: 資源指向と遅れの候補は採用確定せず比較対象として維持。旧無方向・対称strip・非対称1セルoffsetは凍結対照。一般地理ではstripを用いない。次は固定物理offsetの独立対照、次いで予算内で非対称長期とmatched比較。年次最小と年内最小、有限連続ストックと個体絶滅を区別。前回同症状を再調査する場合はこの証拠を再利用する。


## 固定物理形状試験 — 実装・CI待ち
69 km四方、閉境界、固定offset 17.25 km（4/8格子で1/2セル）、乾燥面積50%をassert。旧1セル条件は維持。既存100年warming、5年干ばつ＋10年回復、384/768刻み、bias 0/4、lag 0/1、D=95.22、mode2。既存予算式・12秒上限・1.5倍診断/2倍停止を継承。主要量5%は暫定評価目安、CNP 1e-11、非負性。年次時系列で評価し年内最小とは区別。専用CI 12条件の結果・収束判定は未取得。次はCIログを集約し空間・時間差を評価、長期試験はその後。前HEAD d0d4e09 のPages 51687480465成功確認済み。


## 固定形状CI 51687819901 — 検証結果
全12条件成功、保存誤差最大3.886e-16、実行最大3.955秒。既存空間CI 51687819740、Pages 51687817530成功。全域各種bodyの年次相対差（細格子/細刻みを分母）を比較。空間収束5%基準未達、長期・広域統合は保留。年内最小値は未測定。次工程は境界移動・資源方向付け・狩猟遭遇の格子依存性を診断し、物理距離/面積で正規化されているか検証。係数変更なし。詳細は results/local-drought-fixed-geometry-51687819901.json。


## 固定形状・輸送診断（実装、CI待ち）
既存768刻みの距離正規化総輸送量の細格子基準差は0.42/2.61/2.96%（bias0/4/lag1）、捕食者輸送量は別評価。mode2で境界狩猟無効。年次距離正規化輸送量・捕食者輸送量・費用・局所反応による各body純変化を独立計測する診断フラグ追加。6条件、既存12秒上限と予算式を維持、保存則1e-11、非負性、旧条件維持。追加計測の実行時間と年次反応差をCIで確認する。原因確定・係数変更なし。


## 輸送診断 CI 51688452562 成功
6条件の年次診断原データを results/local-drought-flux-diagnostics-51688452562.json に保存。局所body純変化は出生・死亡・摂食等の合算であり個別原因ではない。次は捕食者の局所反応と輸送の差を分離するため、反応項別計測を検討。空間収束未達のため長期統合保留。係数変更なし。


## 反応項診断 — 実装・CI待ち
無方向条件の4/8格子・768刻み2条件に既存localStep diagnosticを接続。年次出生、自然/飢餓死亡、維持代謝、摂食、捕食/腐肉を面積平均で記録。warmingは計測対象外。既存12秒上限・予算式・保存則・非負性を維持し、追加負荷で超過なら停止し診断を絞る。係数変更なし。次はCI実測と旧無計測時系列の一致、反応項差を評価。長期統合保留。


## 反応項診断 CI 51689122274 — 成功
2条件成功、最大7.272秒、CNP最大2.498e-16。Pages 51689121267、既存空間CI 51689122368成功。回復10年の出生・摂食量減少は個体量減少との交絡あり。needで正規化した診断比を保存（個体時間当たりの厳密率ではない）。次は捕食者body×dtの曝露量を既存診断に追加し、空間別の餌資源・反応率を比較する。長期統合保留、係数変更なし。原データ results/local-drought-reaction-51689122274.json。


## 捕食者曝露量診断 — 実装・CI待ち
既存反応診断に捕食者body×dt、捕食者body×dtで重み付けした生体餌・腐肉在庫（腐肉は共通割当控除後の残量）を追加。2条件・既存予算を維持。次は曝露量当たり出生/死亡/摂食率と餌在庫比較、時系列一致を確認。空間分布そのものは未計測。係数変更なし。


## 反応診断CI起動条件修正
モデル群 dawn-lab-*.mjs と実験スクリプトの変更でも専用CIを起動する。2条件・予算・係数維持。曝露量診断の実測待ち。


## 曝露量診断 CI 51689848104 成功
回復10年のbody×dt正規化結果: [{"k":8,"ms":9234.737414000001,"max":2.498001805406602e-16,"identical":true,"exposure":0.000016213542457581877,"predatorbirths":0.26369816709800525,"predatornaturalDeaths":0.19993492205067778,"predatorstarvationDeaths":0.29976695438116413,"predatorIntake":1.4537035739733304,"predation":1.0021838102858696,"predatorCarrion":0.4515197636874608,"predatorPreyExposure":0.0003602017114935537,"predatorCarrionExposure":0.000042988494822773063},{"k":4,"ms":2918.169606,"max":2.220446049250313e-16,"identical":true,"exposure":0.0000281317781487118,"predatorbirths":0.3033612876618734,"predatornaturalDeaths":0.19994463478299715,"predatorstarvationDeaths":0.22518777905018675,"predatorIntake":1.545616409327516,"predation":1.1217810417858356,"predatorCarrion":0.4238353675416801,"predatorPreyExposure":0.0004129172882107551,"predatorCarrionExposure":0.000043344667119588484}]。捕食者が接する生体餌の加重平均と反応率を比較。腐肉は割当控除後残量。空間分布の因果は未確定。次は乾燥側/湿潤側別の曝露・餌・反応率と境界輸送を分離計測。係数変更なし、長期統合保留。


## 乾燥側・湿潤側の反応診断 — 実装・CI待ち
固定形状の二領域に既存診断集計先を分け、各領域面積平均と全域平均を年次出力。追加の生態反応呼出しなし。回復期も元の乾燥側/湿潤側区分を保持。境界輸送の方向別計測は未実装。2条件・12秒上限・係数維持。次はCIと時系列一致、領域別曝露率の比較。長期統合保留。


## 領域別反応診断 CI 51690812716 成功
回復期の面積平均曝露と曝露正規化反応率: [{"k":8,"ms":6252.951482,"max":2.498001805406602e-16,"identical":true,"regions":[{"region":"dry","ex":0.000002598757805599635,"predatorbirths":0.13311182204374705,"predatorstarvationDeaths":0.7533488228029953,"predation":0.7558774694471813,"predatorPreyExposure":0.0002492900182118276},{"region":"wet","ex":0.000029828327109564092,"predatorbirths":0.27507534833475245,"predatorstarvationDeaths":0.2602491692667009,"predation":1.0236429596197247,"predatorPreyExposure":0.00036986476190833023}]},{"k":4,"ms":3080.066636,"max":2.220446049250313e-16,"identical":true,"regions":[{"region":"dry","ex":0.0000053955419301086,"predatorbirths":0.20547513770814876,"predatorstarvationDeaths":0.5675298633441617,"predation":0.9649972155952236,"predatorPreyExposure":0.0003273664363348236},{"region":"wet","ex":0.00005086801436731496,"predatorbirths":0.31374401702572263,"predatorstarvationDeaths":0.18887574499061144,"predation":1.1384110148385653,"predatorPreyExposure":0.0004219916193831876}]}]。原因確定せず、次は方向別境界輸送と領域別生物量収支を計測。係数変更なし。長期統合保留。


## 領域間捕食者輸送収支 — 実装・CI待ち
既存移動ループで乾燥/湿潤側の境界出発量、到着量、全移動体組織損失、境界横断損失を年次面積平均で記録。追加移動なし。領域収支は到着−出発−域内損失＋局所反応（域内損失=全損失−横断損失）。次はCIで収支閉鎖と時系列一致を確認。既存2条件・12秒上限・係数維持。長期統合保留。


## 領域間捕食者輸送 CI 51691171483 成功
回復期収支・年2〜15閉鎖誤差: [{"k":8,"ms":6512.325029,"max":2.498001805406602e-16,"identical":true,"regions":[{"region":"dry","residual":2.303929616531697e-19,"depart":0,"arrive":0.0000020969292130411855,"internalLoss":5.237896096182777e-9,"reaction":-0.0000021312746555811047},{"region":"wet","residual":1.8973538018496328e-19,"depart":0.000002101460487216753,"arrive":0,"internalLoss":4.0759394789249545e-8,"reaction":-0.000005521637667280881}]},{"k":4,"ms":2992.465979,"max":2.220446049250313e-16,"identical":true,"regions":[{"region":"dry","residual":2.0328790734103208e-20,"depart":0,"arrive":0.000003813807054228352,"internalLoss":6.484430282110576e-9,"reaction":-0.000003032050529225051},{"region":"wet","residual":2.439454888092385e-19,"depart":0.000003830325332223562,"arrive":0,"internalLoss":5.230580812557575e-8,"reaction":-0.000003819226083515148}]}]。年1は初期値未出力のため閉鎖検証対象外。次は固定初期分布・反応なしの輸送収束対照と、移動なしの局所反応対照を比較。係数変更なし、長期統合保留。


## 輸送・局所反応分離対照 — 実装・CI待ち
固定形状4/8格子、768刻み、無方向、4条件。輸送単独は温暖化済み初期状態の乾燥側捕食者body/reserveを75%減らしCNPを鉱物へ保存、反応停止。反応単独は元の初期状態でD=0。異なる初期条件なので両対照間の絶対量比較ではなく各対照の格子差を評価。既存統合条件・係数維持。12秒上限、次はCIと年次収束比較。長期統合保留。


## 分離対照 CI 51692121873 成功
捕食者領域別年次格子差（細格子分母）: [{"control":"transport","maxRelative":0.06844319680720028,"year15":[{"year":15,"halves":[[0.0007965426223471709,0.00003697265217175625,0.0002493178042261282],[0.0007965426223471709,0.00003873567884222726,0.0002493178042261282]]},{"year":15,"halves":[[0.000796542622347171,0.000037097064242586274,0.0002493178042261282],[0.000796542622347171,0.00003860994166600564,0.0002493178042261282]]}],"ms":[918.332471,1928.9942899999999],"max":[8.326672684688674e-17,1.942890293094024e-16]},{"control":"reaction","maxRelative":7.782348153578999e-16,"year15":[{"year":15,"halves":[[4.848482389768323e-8,1.6861547858188882e-17,2.6386087022716984e-9],[0.0007968191735920088,0.00006095055645181674,0.0002495269251037027]]},{"year":15,"halves":[[4.848482389768319e-8,1.686154785818887e-17,2.638608702271699e-9],[0.0007968191735920093,0.00006095055645181669,0.0002495269251037027]]}],"ms":[1026.8254900000002,4323.5123539999995],"max":[8.049116928532385e-16,7.494005416219807e-16]}]。各対照の初期条件は異なるため統合との差の定量的因果分解ではない。次は同一初期条件からの短期輸送・反応分割比較を検討。係数変更なし、長期統合保留。


## 共通初期条件の短期分離実験 — 実装・CI待ち
固定形状4/8格子×統合/輸送単独/反応単独、768刻み、3年、6条件。全条件で乾燥側捕食者body/reserveを75%減らし鉱物へCNP移管、初期領域量も出力。既存対照は維持。短期干ばつ中の差の増幅を比較し、回復期への一般化はしない。12秒上限・係数維持。次はCI・年次差評価。長期統合保留。


## 共通初期条件短期 CI 51692714053 成功
年次捕食者領域別格子差（細格子分母、符号付き）: [{"control":"none","initial":[[[0.0007965426223471709,0.000015187934909753633,0.0002493178042261282],[0.0007965426223471709,0.00006075173963901453,0.0002493178042261282]],[[0.000796542622347171,0.000015187934909753623,0.0002493178042261282],[0.000796542622347171,0.00006075173963901449,0.0002493178042261282]]],"differences":[[-0.08607948260582009,0.0361693931223047],[-0.08677743058853406,0.07439149329258089],[0.0012503797357529289,0.14405099244807767]],"ms":[847.0441430000001,1805.521313],"max":[2.498001805406602e-16,2.498001805406602e-16]},{"control":"transport","initial":[[[0.0007965426223471709,0.000015187934909753633,0.0002493178042261282],[0.0007965426223471709,0.00006075173963901453,0.0002493178042261282]],[[0.000796542622347171,0.000015187934909753623,0.0002493178042261282],[0.000796542622347171,0.00006075173963901449,0.0002493178042261282]]],"differences":[[-0.06844319680720028,0.032468432989407194],[-0.03906734344030049,0.02257215406716675],[-0.025224488950193618,0.016430005004772492]],"ms":[341.776844,886.3710500000001],"max":[8.326672684688674e-17,1.942890293094024e-16]},{"control":"reaction","initial":[[[0.0007965426223471709,0.000015187934909753633,0.0002493178042261282],[0.0007965426223471709,0.00006075173963901453,0.0002493178042261282]],[[0.000796542622347171,0.000015187934909753623,0.0002493178042261282],[0.000796542622347171,0.00006075173963901449,0.0002493178042261282]]],"differences":[[3.835606828444184e-16,-5.9818798625591915e-16],[-1.811879616265907e-16,-3.7509170953288275e-16],[-3.4757071736121764e-16,0]],"ms":[834.047679,977.674136],"max":[4.718447854656915e-16,3.608224830031759e-16]}]。次は同一初期条件で15年に延長し回復期の増幅を確認するか、境界近傍の反応分布を診断する。係数変更なし、長期統合保留。


## 境界近傍反応診断 — 実装・CI待ち
固定形状の乾燥/湿潤側を反対領域セル矩形までの中心距離17.25km以内/外に分類、4集計先に既存反応診断を振り分ける。セル中心による近似であり帯面積は格子間で厳密一致しないためセル数を出力、曝露正規化比較を行う。3年・2条件、元の均一初期状態、追加反応なし。次はCIと境界帯/内部の反応率、格子間の帯面積差を確認。係数変更なし。


## 境界帯診断 CI 51693195340 成功・固定面積対照追加
旧診断の実測保存。正規化率: [{"k":4,"ms":698.652567,"max":1.6653345369377348e-16,"bands":[[{"cells":6,"birth":0.47221125339332687,"starvation":0.14263848944186974,"intake":1.7722760408615723},{"cells":2,"birth":0.43451524971780414,"starvation":0.25043593422264143,"intake":1.6590321259307077},{"cells":6,"birth":0.599876727964505,"starvation":0,"intake":1.999876727964505},{"cells":2,"birth":0.6000000000000008,"starvation":0,"intake":2}],[{"cells":6,"birth":0,"starvation":1.7103142261621826,"intake":0.20128175509383517},{"cells":2,"birth":0,"starvation":1.7997407105188237,"intake":0.13853701203231708},{"cells":6,"birth":0.07168416567220767,"starvation":0.6495545999068516,"intake":1.0166912241310897},{"cells":2,"birth":0.11123586599739888,"starvation":0.4340686287387804,"intake":1.2072305573742985}],[{"cells":6,"birth":0,"starvation":1.825787114492001,"intake":0.1202599876638141},{"cells":2,"birth":0,"starvation":1.8509907888411183,"intake":0.10257343065510975},{"cells":6,"birth":0,"starvation":0.554057531234376,"intake":1.0119480613464529},{"cells":2,"birth":0.0019271646803962802,"starvation":0.2191081528716437,"intake":1.2485020582856887}]]},{"k":8,"ms":1365.1532080000002,"max":2.498001805406602e-16,"bands":[[{"cells":23,"birth":0.5023013862519109,"starvation":0.10651737987014988,"intake":1.8276707417958584},{"cells":9,"birth":0.43407092004365694,"starvation":0.2516087374165566,"intake":1.6577658513598432},{"cells":23,"birth":0.5805685316679279,"starvation":0.0027353923706256405,"intake":1.9786527132601546},{"cells":9,"birth":0.6000000000000036,"starvation":0,"intake":2}],[{"cells":23,"birth":0.008873216617549183,"starvation":1.5848755952374607,"intake":0.2981049569808785},{"cells":9,"birth":0,"starvation":1.7997691563511173,"intake":0.13851704042642693},{"cells":23,"birth":0.055426646190100945,"starvation":0.7600802726342569,"intake":0.9229731954375564},{"cells":9,"birth":0.11195723549973104,"starvation":0.43980399577915424,"intake":1.2039332556807856}],[{"cells":23,"birth":0,"starvation":1.7775889056879544,"intake":0.15407797032015386},{"cells":9,"birth":0,"starvation":1.8497598467075151,"intake":0.1034372801871103},{"cells":23,"birth":0,"starvation":0.704669756686877,"intake":0.9064026014629631},{"cells":9,"birth":0.0009864506527256884,"starvation":0.24233032506667468,"intake":1.231298132343164}]]}]。新対照は4×4の境界帯マスクを8×8へそのまま細分化し、各側近傍75%・内部25%を厳密一致させる。真の等距離帯ではなく固定物理マスク。面積assertと出力追加。旧条件維持、3年2条件、係数変更なし。新CI未確認。次は反応率・時系列一致確認。


## 固定面積境界帯 CI 51693505161 成功
時系列旧条件一致=true。面積・曝露正規化反応率: [{"k":8,"ms":1455.745961,"max":2.498001805406602e-16,"bands":[[{"cells":24,"areaKm2":1785.375,"birth":0.4995178252974806,"starvation":0.11245598690428531,"intake":1.8207256272967551},{"cells":8,"areaKm2":595.125,"birth":0.43410453761814916,"starvation":0.2514776078251439,"intake":1.657891380737382},{"cells":24,"areaKm2":1785.375,"birth":0.5813806114030066,"starvation":0.002621074879342078,"intake":1.9795448588594544},{"cells":8,"areaKm2":595.125,"birth":0.6000000000000031,"starvation":0,"intake":2}],[{"cells":24,"areaKm2":1785.375,"birth":0.008601434634091274,"starvation":1.591493342263404,"intake":0.2931918339442805},{"cells":8,"areaKm2":595.125,"birth":0,"starvation":1.7996243623771648,"intake":0.13861863924291182},{"cells":24,"areaKm2":1785.375,"birth":0.05832502254675262,"starvation":0.7436889840697029,"intake":0.9373575810314139},{"cells":8,"areaKm2":595.125,"birth":0.11193241257433695,"starvation":0.4398720798447497,"intake":1.2038606620393753}],[{"cells":24,"areaKm2":1785.375,"birth":0,"starvation":1.7792454254392884,"intake":0.152915631673645},{"cells":8,"areaKm2":595.125,"birth":0,"starvation":1.849898804312817,"intake":0.10333976031370731},{"cells":24,"areaKm2":1785.375,"birth":0,"starvation":0.6712464714201207,"intake":0.9298187362081779},{"cells":8,"areaKm2":595.125,"birth":0.0011100824787524844,"starvation":0.24207431070589325,"intake":1.231600763025179}]]},{"k":4,"ms":697.75735,"max":1.6653345369377348e-16,"bands":[[{"cells":6,"areaKm2":1785.375,"birth":0.47221125339332687,"starvation":0.14263848944186974,"intake":1.7722760408615723},{"cells":2,"areaKm2":595.125,"birth":0.43451524971780414,"starvation":0.25043593422264143,"intake":1.6590321259307077},{"cells":6,"areaKm2":1785.375,"birth":0.599876727964505,"starvation":0,"intake":1.999876727964505},{"cells":2,"areaKm2":595.125,"birth":0.6000000000000008,"starvation":0,"intake":2}],[{"cells":6,"areaKm2":1785.375,"birth":0,"starvation":1.7103142261621826,"intake":0.20128175509383517},{"cells":2,"areaKm2":595.125,"birth":0,"starvation":1.7997407105188237,"intake":0.13853701203231708},{"cells":6,"areaKm2":1785.375,"birth":0.07168416567220767,"starvation":0.6495545999068516,"intake":1.0166912241310897},{"cells":2,"areaKm2":595.125,"birth":0.11123586599739888,"starvation":0.4340686287387804,"intake":1.2072305573742985}],[{"cells":6,"areaKm2":1785.375,"birth":0,"starvation":1.825787114492001,"intake":0.1202599876638141},{"cells":2,"areaKm2":595.125,"birth":0,"starvation":1.8509907888411183,"intake":0.10257343065510975},{"cells":6,"areaKm2":1785.375,"birth":0,"starvation":0.554057531234376,"intake":1.0119480613464529},{"cells":2,"areaKm2":595.125,"birth":0.0019271646803962802,"starvation":0.2191081528716437,"intake":1.2485020582856887}]]}]。次は同じ物理マスクで捕食者・餌の空間共分散と非線形反応の粗視化誤差を診断。係数変更なし、長期統合保留。


## 固定帯の空間共分散診断 — 実装・CI待ち
4帯の捕食者・草食動物bodyについて初期・年末の平均、積平均、共分散、分散を出力。4/8格子、3年、既存固定帯条件。追加反応なし、年4回の走査のみ。年末スナップショットは時間積分反応率の直接分解ではない。次はCI、旧時系列一致、共分散と摂食率差を確認し、必要なら反応直前の時間積分診断へ。係数変更なし、長期統合保留。


## 空間共分散 CI 51693831088 成功
旧時系列一致=true。年末診断 [{"k":4,"ms":829.615733,"max":1.6653345369377348e-16,"samples":[{"year":0,"bands":[{"cov":-6.617444900424222e-24,"relative":-1.3674850773636349e-16},{"cov":0,"relative":0},{"cov":-6.617444900424222e-24,"relative":-1.3674850773636349e-16},{"cov":0,"relative":0}]},{"year":1,"bands":[{"cov":8.937006348978022e-11,"relative":0.011055621287791795},{"cov":2.3660292870308607e-12,"relative":0.0004568885066689835},{"cov":5.955246199019042e-12,"relative":0.00026443890816897224},{"cov":2.065485821450962e-14,"relative":8.022487231706734e-7}]},{"year":2,"bands":[{"cov":3.1326825457429023e-11,"relative":0.07091399986048136},{"cov":1.1007578011721725e-12,"relative":0.010551321240151753},{"cov":2.2905605030284614e-10,"relative":0.025024792848739152},{"cov":3.3813508206796956e-11,"relative":0.002066970534379921}]},{"year":3,"bands":[{"cov":1.802729990491433e-11,"relative":0.1946139696271185},{"cov":4.610796320089668e-13,"relative":0.0750802355900192},{"cov":3.02760064316564e-10,"relative":0.06850835530404989},{"cov":8.923708079009295e-11,"relative":0.007555327049812219}]}]},{"k":8,"ms":2294.3744920000004,"max":2.498001805406602e-16,"samples":[{"year":0,"bands":[{"cov":-1.9852334701272664e-23,"relative":-4.1024552320909053e-16},{"cov":-1.3234889800848443e-23,"relative":-2.7349701547272697e-16},{"cov":-1.9852334701272664e-23,"relative":-4.1024552320909053e-16},{"cov":-1.3234889800848443e-23,"relative":-2.7349701547272697e-16}]},{"year":1,"bands":[{"cov":2.540338533216796e-10,"relative":0.02768388119017207},{"cov":3.4494818574942255e-12,"relative":0.0006677977008023135},{"cov":6.967272648138976e-11,"relative":0.003307115958618115},{"cov":1.520738922414651e-13,"relative":0.000005918124945754008}]},{"year":2,"bands":[{"cov":8.188117781543494e-11,"relative":0.15064078690235097},{"cov":1.7322637561742117e-12,"relative":0.016617826810049544},{"cov":4.268409416019074e-10,"relative":0.0564346448180647},{"cov":6.263723083661375e-11,"relative":0.003952634583663555}]},{"year":3,"bands":[{"cov":3.867075215702609e-11,"relative":0.3758247204685858},{"cov":5.743859521044045e-13,"relative":0.1058976746161048},{"cov":4.283687285753648e-10,"relative":0.1340974947042267},{"cov":1.5124814559084413e-10,"relative":0.014120471934532341}]}]}]。年末共分散は年間摂食の因果分解ではない。次は細格子を2×2ずつ集約し、同一状態で実際の非線形摂食関数と粗視化評価を比較する。FFTは将来の一様拡散高速化候補、現計画変更なし。長期統合保留。


## 同一状態の粗視化反応プローブ（実装、CI待ち）
8格子の各2×2ブロックで移動直後・年初の同一状態を複製し、全保存プールの面積平均状態と4細胞の実際のlocalStepを比較。湿度・境界帯一致assert、mode2のみ、捕食・総摂食・出生・飢餓死亡を出力。実状態変更なし。3年、年1回のみ、追加240反応、既存予算維持。年間積分ではない。次は符号・大きさと旧時系列一致を確認し補正候補を検討。係数変更なし。


## 粗視化反応プローブ CI 51695132015 成功
旧時系列一致=true。結果は results/local-drought-coarse-probe-51695132015.json。年初スナップショットの同一状態比較であり年間誤差ではない。次は年内を均等サンプリングして時間積分誤差を推定、符号と支配項を確認。係数変更なし、長期統合保留。


## 粗視化反応の年内積分診断（実装、CI待ち）
年12/24回の中点サンプリングを比較（768 steps、stride64/32、8格子、3年）。同一状態の細/粗反応差をサンプル間隔で重み付けして年間推定、12/24の差で積分精度確認。既存年初対照維持。追加反応2880/5760回、既存予算・保存則維持、係数変更なし。ログは全ブロック出力。次はCI・旧時系列一致・年間推定差を確認し、補正候補を選ぶ。年間実測ではなく求積推定。


## N4 地形・方向性移動25タイル試験（実装、CI待ち）
ユーザー指定5×5、7干ばつタイル、5年干ばつ＋10年回復。10km格子、標高60–800m、河川列、同一100年warm、384刻み、閉鎖CNP、外部湿度強制。none/flat/terrain/memory対照。既存local food反応と境界移動の同時フラックス・費用台帳を再利用した独立実験。上り・河川沿いを暫定費用/選択重みに反映、方向別利用記憶5年時定数。年次25タイル植生・3 guild生体量と方向別流量出力。河川水量・実際の飲水、IC接続距離、移動中の滞在・採食は未実装（瞬時境界移動の第一段階）。予算2.66秒程度/arm、1.5倍警告2倍停止、全体12秒上限。CNP<1e-11、非負。旧粗視化積分CI 51697130399成功、Pages 51697128148成功、積分定量評価未実施・保留、5%収束未達は保持。次は4条件CI・年次分布可視化、次いでIC/経路滞在を比較。現実校正・長期統合合格ではない。


## 25タイル地形試験：六角ヘックスへ変更（実装、CI待ち）
ユーザー指定により5×5軸座標の正六角形25枚、中心間10km、隣接6方向（無向56辺）、同面積86.60km²/枚。標高・干ばつ7枚・河川列・4条件・期間・反応係数は維持。旧正方格子版はコミット58bb3a65d27d5e57636b6e4d9f0b49d50fc98476とCI 51700348382に保存、混同しない。次は六角格子CIと年次分布可視化。未実装のIC・経路滞在・水量は引き続き保留。


## 地形試験19ヘックスへの訂正（実装、CI待ち）
ユーザー訂正により半径2の六角形（3/4/5/4/3枚）、中心間10km、19枚、無向42辺・双方向84。西側7枚干ばつ、東側河川5枚、標高60–800mを再配置。期間・4対照・反応係数維持。25枚版e8d6745とCI 51700462381は旧対照として保持。次は19枚版CIと分布可視化。IC・実飲水・経路滞在未実装。


## 干ばつ形状訂正（実装、CI待ち）
ユーザー指定：中心ヘックスと隣接6枚の半径1、計7枚。19枚世界の中央(q=0,r=0)を暫定中心とし、外周12枚を非干ばつ対照にする。標高・河川・4条件・期間維持。旧西側形状はdd18fbdとCI 51700588210に保持。河川は移動費用の代理であり実飲水なし。次はCI・年次分布。


## ROAD-01 独立初期道路網（実装・CI待ち）
ユーザー指定19ヘックス地形を固定（terrain-drought.mjs bb59b349、CI 51700715099・Pages 51700712009成功）。既存生態系変更なし。均質42辺対照、地形適応は距離10km×(1+20×絶対傾斜+非河川0.4)の最小全域木に迂回率2.5超の隣接辺を追加。暫定係数、決定論、全19点連結、辺数削減、三叉点、再現性、元地形一致をCI検証。予算1秒、1.5秒警告、2秒停止。静的比較ページ evaluation/dawn-parameter-lab-v1/road-network.html。中心間のみ、内部地形・実水文・方向別登坂・道路外移動・生存記憶は未実装。最短費用は同一地形費用で比較、道路網削減により迂回増加を許容。次ROAD-02: 7干ばつ配置、道路外探索、利用による発達衰退、成功記憶、連絡路生成を段階検証。旧ECO-MOVE収束未達・積分診断保留維持。

## ROAD-01 初期道路網の非強制連結対照・干ばつ7配置
先行[651cff6](https://github.com/gohamanojapan-afk/civitas-world/commit/651cff6a16ecbfdc63552e8e702f98b781fa1fc3) の[CI 51703729433](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51703729433) 成功確認：全42辺420kmから最低限連結＋迂回率制限で27辺270km、全点対最短費用平均36.844→45.520。追加対照は同一費用（標高差/500m、非河川0.4、中心間10km）で連結を強制しない閾値方式、1.6で20辺・2成分、1.8で36辺・1成分、2.0で42辺、1.8＋最大3枝で25辺・1成分（次数制約は感度対照）。初期地形を変えず独立7配置の干ばつマスク各7枚（中心ID4,5,8,9,10,13,14）を追加。局所assert・再生成一致・JS構文確認済、追加CI/Pages未確認。実験・再現・採否・限界: [ROAD-01追加対照](evaluation/dawn-parameter-lab-v1/road-network-initial.md)、閲覧ページ road-network.html。次はROAD-02：中央配置と無干ばつから固定網/可塑網の5年干ばつ＋10年回復、同時フラックス・CNP・非負性検証、道路外を有限費用で許容。順に全7配置、方向別生存経験、細分地形での並行路連絡。旧主軸の収束未達・食物網・水文・長期統合保留を保持。


## ROAD-01b 細分化道路探索（実装・CI待ち）
ROAD-01の追加対照CI 51703994351、51703994279、Pages 51703992428成功確認。旧結果とコード保持。19親×7の面積比7回転六角格子（親境界近似）、中心間10/√7 km、親標高・河川属性継承。距離費用＋標高差費用を分離し細分化で標高差費用を消さない。河川親内一律優遇は代理。現行27辺、全171中心点対最短路和集合、非河川14中心から最小費用河川中心への需要和集合を比較。共通需要平均・全点対平均（非連結null）・総延長・分岐位置。需要は実際の動物認識でなく仮想対照、全点対和集合と現行網は選定目的も異なるため純粋解像度効果とは断定しない。予算1秒、1.5秒警告、2秒停止。road-refine.html。生態系変更なし。次はCI数値確認、ROAD-02への採否判断。

## ROAD-01b 公開修正
ユーザー報告で深いパスが404。Pages成功のみでは個別URLを保証しない。ルートに自己完結型 road-refine.html を追加（既存計算コードをインライン化、外部モジュール不要）。公開後HTTP・描画確認が必要。元モデル変更なし。

## ROAD-01b 404原因確定
Pages 51705042842 buildログで source: ./docs と確認。ルート配置は公開対象外だった。自己完結HTMLを docs/road-refine.html に配置し、既存公開設定は維持。再デプロイ・HTTP確認待ち。

## ROAD-01c 河川幹線と支線再調整（実装・CI待ち）
ROAD-01b CI51704662053成功、docs配置Pages51705465817成功・ユーザー閲覧確認。C旧需要網を保持、D河川5中心を順に最短路で結ぶ幹線追加、E幹線上任意ノードまで最短支線を再生成、F既存辺探索費用0.65倍で順次支線生成。旧支線は再生成で未使用辺除外。固定14起終点の割引なし費用・最寄河川中心費用・総延長・分岐ID・2需要以上共有延長率・旧辺除外数。0.65と探索順は暫定、全体最適保証なし、動物移動なし。予算2秒、3秒警告4秒停止。生態系変更なし。公開は docs/road-trunk.html に自己完結配置。次はCI定量確認・採否・ROAD-02。

## ROAD-02a 二層局所検証（実装・CI待ち）
ROAD-01c CI51706113053、Pages51706111333成功。原ログJSON保存 results/road-trunk-51706113053.json。ユーザー採用候補C/F固定、D/E履歴保持。19親植生・土壌CNP・水スカラー、133動物生体・体内備蓄CNP。親植生同時需要比例配分、移動は旧状態から出発割合合計を1に制限し生体・備蓄を移送、備蓄移動費を到着親土壌へ保存的返却。道路外有限費用、C/F共通道路費0.65倍は暫定（生成係数とは独立の仮定）。距離・標高費は既存細分辺。水は固定台帳、飲水・水循環、複数guild・捕食・出生死亡・自律選択・滞在時間未実装。局所強制フラックス検証のみ、既存生態系変更なし。CNP絶対誤差1e-10、非負許容1e-12、予算2秒/3秒警告/4秒停止。次はCI確認、複数guildと局所捕食・自律移動を段階追加、中央干ばつ比較前に検証。

## ROAD-02b 局所guild相互作用（実装・CI待ち）
ROAD-02a CI51707071785・Pages51707069507成功、原ログ results/road-layer-51707071785.json 保存。独立road-guild.mjsで草食・肉食・腐食の生体/備蓄と局所死骸CNP、親植生共有、同一サブタイル捕食、捕食残渣・自然死→死骸→腐食備蓄、各guild保存移動を追加。暫定係数、固定順反応、出生・代謝・水・自律移動未実装。捕食者不在隣接区の捕食なし対照、CNP1e-10、非負、予算2秒/3秒警告/4秒停止。既存モデル・C/F変更なし。次はCI確認、自律移動と代謝・出生を段階検証。

## ROAD-02c 自律移動・代謝・出生局所試験（実装・CI待ち）
ROAD-02b CI51707511016・Pages51707509207成功、原ログ results/road-guild-51707511016.json 保存。隣接餌量飽和score差による双方向移動、費用逆数・道路0.65、等score拡散対照、全guild計画を旧状態から生成。備蓄代謝→親土壌、不足時死亡→局所死骸、備蓄→生体増加（出生/成長の代理）。暫定係数、遠方情報・飲水・植生再生・実際の出生個体数・滞在時間未実装。20刻みdt0.1、none/C/F、餌勾配方向・拡散対称・道路外・飢餓・CNP1e-10・非負、2秒予算/3秒警告/4秒停止。既存モデル変更なし。次はCI、植生再生と水制約、無干ばつ安定性を確認してからROAD-03。

## ROAD-02d 植生再生・無干ばつ10年試験（実装・CI待ち）
ROAD-02c CI51707806724・Pages51707803181成功、原ログ results/road-choice-51707806724.json 保存。親土壌CNPから植生への制限付き移送、固定水量の飽和制約、死骸分解→親土壌を追加。炭素は閉鎖台帳代理で大気光合成・水消費・飲水は未実装。暫定係数、強制生存なし。none/C/F固定、10年dt0.25、年次植生・guild生体、全刻みCNP1e-10・非負、各arm予算2秒/3秒警告/4秒停止。水ゼロ成長停止対照。持続性は結果で判断し、CI成功のみで平衡とはしない。次はCI定量確認、時間刻み比較と必要な持続性診断、ROAD-03前に水制約を評価。継続ボタンは「続けましょう」のみ。

## ROAD-02d CI 51708574172 成功 — 実測保存
原データ evaluation/dawn-parameter-lab-v1/results/road-renew-51708574172.json。none/C/Fの10年dt0.25、全群存続、CNP最大3.837e-12、実行40.6–108.4ms。Cの植生133→178.350、草食13.3→15.479、肉食1.33→1.978、腐食0.665→0.618。植生は年2以降減少、平衡未確認。道路差は極小で一般化不可。次は同一初期条件・係数・C/F固定の時間刻み比較と水制約評価。既存モデル変更なし。Pagesは本記録時点未確認。


## ROAD-02d-2 時間刻み収束（実装・CI待ち）
同一初期条件・係数・none/C/Fで10年、dt=0.25/0.125/0.0625の9条件。既存水ゼロ対照と粗刻み結果を保持。年次植生・3 guild生体の細刻み基準最大相対差を各組で出力、暫定5%を評価基準とし未達も記録（CI成功と収束合格を区別）。ゼロ分母は絶対差を別記。CNP1e-10・非負・各arm2秒/3秒警告/4秒停止維持。既存モデル変更なし。次はCI定量評価、水制約診断。前記録Pages51709948028成功。


## ROAD-02d-2 CI51710740741 成功・暫定時間収束合格
全9条件、none/C/Fの年次植生・3 guild生体最大相対差は粗/中2.540%、粗/細4.007%、中/細1.431%以下、5%基準合格。細分6条件CNP最大3.695e-12、最大256ms。原データ evaluation/dawn-parameter-lab-v1/results/road-renew-convergence-51710740741.json。ネットワーク回帰51710740887、Pages51710738033成功。局所10年のみ、空間収束・長期平衡・水文妥当性を保証しない。次は固定水スカラーの段階感度と無干ばつ持続性診断。C/F・既存モデル・係数維持。ROAD-03は水制約評価後。


## ROAD-02d-3 固定水量感度（実装・CI待ち）
既存初期水スカラーに0/0.25/0.5/1/2倍、none/C/F、10年dt0.125、15条件。既定1倍の年次時系列が既存中刻みと厳密一致することをassert。全刻みCNP1e-10・非負、各arm2秒予算/3秒警告/4秒停止。水以外の初期条件・係数・反応・道路固定。実験runner引数のみ追加、既存モデル変更なし。年次植生・3 guildの最小/最終値を評価し単調性や生存を強制しない。固定水感度であり水循環・飲水・長期平衡の検証ではない。次はCI定量確認、必要な持続性診断後ROAD-03。


## ROAD-02d-3 CI51711112477 成功・水感度の課題
15条件成功、CNP最大3.553e-12、最大181ms。原データ evaluation/dawn-parameter-lab-v1/results/road-water-51711112477.json。noneの年10植生は水0で104.051、25–200%で178.635、3 guild生体は全水量で15.497/1.981/0.603とほぼ同じ。C/Fも同様。水ゼロでも既存植生が残り飲水需要なし。初期植生余裕・摂食上限・土壌制限の寄与は未確定。次は親別植生/土壌・成長制限項・摂食需要と実配分を診断し、水量感度の消失原因を分離する。係数変更なし、ROAD-03保留。回帰51711112443、Pages51711111347成功。


## ROAD-02d-4 資源制限診断（実装・CI待ち）
none、水0/25/100%、10年dt0.125、3条件。既存反応をそのまま呼ぶ独立診断runnerで、成長前の水/土壌制限回数、成長量、親別摂食需要と供給可能量（既存feed式から算出、実測移送量とは区別）、年内反応前の最小植生/土壌を集計。旧年次時系列厳密一致、CNP1e-10・非負、各arm2秒/3秒警告/4秒停止。モデル・係数変更なし。次はCIで制限項・需要充足を評価、ROAD-03保留。


## SINGLE-01 単一タイル優先（ユーザー指定、実装・CI待ち）
ROAD-02d-4 CI51711773165、回帰51711773197、Pages51711771426成功。診断原データ evaluation/dawn-parameter-lab-v1/results/road-resource-51711773165.json 保存。19親133サブ・C/Fは凍結保持しROAD-03を保留。単一親・動物なし・移動なしで既存renewのみ、初期植生C7/土壌C3、固定水0/2.5/10、dt0.125、100年、年次全CNPプール。10年も同時系列で評価。CNP1e-10、非負、ゼロ水成長なし、各arm2秒/3秒警告/4秒停止。閉鎖CNP・固定水代理で光合成/水循環/植物自然死なし、平衡の現実性は未保証。次はCI結果確認後、単一親・単一動物区画で草食、肉食、腐肉食/分解を順に追加し干ばつ・回復、必要に応じ300年。生存・平衡強制なし、既存モデル変更なし。


## SINGLE-01 基準試験成功・循環未成立
CI51712620216、回帰51712620257、Pages51712618451成功。原データ evaluation/dawn-parameter-lab-v1/results/single-01-51712620216.json。水0では100年植生7/土壌3不変、水2.5/10では2年以内に植生10/土壌ほぼ0、その後静止。CNP最大1.777e-15、最大3.25ms。動的平衡ではない。植物枯死・更新なしが構造的課題。SINGLE-02草食追加前にSINGLE-01bとして植物枯死・有機物還元の単一タイル独立対照を提案、既存モデル・係数凍結。実装未着手。水循環・光合成は別課題。


## DEV-REUSE-001 — 既存研究資産の重複開発防止
SINGLE-01は固定水代理で過去の詳細水文・植物循環を接続せず100年で静止。CIは数値保存を確認したが、モデル物理の正当化ではない。対策は既存数理資源 [MODEL-LIBRARY.md](MODEL-LIBRARY.md) を新規機構前に検索すること。索引には過去成功CIの対象SHA、適用範囲と失敗・未解決条件を明記。水文・植生・CNPの候補はコードの公開関数も調査。単一タイルの次工程は既存核の再利用と最小回帰、類似式追加は保留。今回物理コード・過去の実測データ・係数変更なし。


## 即時モード対応・工程細分化（2026-12-25 ユーザー指示）
[ROADMAP-INSTANT.md](ROADMAP-INSTANT.md) を現行親ロードマップの実行補助に登録。1ターン原則1カード、既存モデル検索→契約確認→最小回帰→限定統合→CI/Pages→結果保存。初回 A01（SINGLE-REUSE-01a）未着手。旧モデルライブラリCI [51714387755](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51714387755) とPages [51714385960](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51714385960) は成功、対象 f5c53cc。手順は細分化のみで、既存式・係数・対照・仕様・親順序を変更しない。単位や保存則・構造的問題は停止し、必要時のみ高い思考量を推奨。即時モードでの成功を保証しない。


### A01 局所契約調査完了
[調査記録](DEVELOPMENT-STATE.md#a01-局所モデル契約調査2026-12-25)。次A02、既存水モデル単体回帰。統合採否未決、既存数式変更なし。


A02: 旧130年水循環fixtureと保存結果確認済み。新規回帰未実行、次は短縮fixture再試験。詳細は DEVELOPMENT-STATE.md。


A02: 10年水回帰CI実装、結果待ち。詳細 DEVELOPMENT-STATE.md。既存数式変更なし。


A02回帰CI51716519723成功、原データ保存・索引修正。次A03は索引CI確認後。


A02完了。A03既存root-carbon回帰拡張、CI待ち。詳細 DEVELOPMENT-STATE.md。


A03回帰CI51717048956成功、原データ保存。次A04植生再生・世代交代。詳細 DEVELOPMENT-STATE.md。


A04既存世代交代・乾物再生の単体回帰実装、CI待ち。詳細 DEVELOPMENT-STATE.md。


A04回帰CI51717411296成功、原データ保存。次A05微生物・有機物分解。詳細 DEVELOPMENT-STATE.md。


A05分解・微生物C対照・有限酸素単体CI実装、結果待ち。詳細 DEVELOPMENT-STATE.md。


A05単体CI51717732108成功・原データ保存。C対照の干ばつ後残存有機物14.16%刻み差未達を保持。次A06接続設計、正式採用前収束検証。


A06接続契約調査：固定組成rootCarbonと明示CNP cohort非互換を確認。A06a既存統合fixture契約照合へ細分化。A07保留。詳細 DEVELOPMENT-STATE.md。


A06a旧統合fixture契約照合完了。外部C入力・酸素補充・水槽非互換を記録。A06b既存有限大気/水/明示植物統合候補調査。A07保留。


A06b既存25タイル有限CO2・閉鎖水接続を確認。A07a単一タイル水・明示植物接続へ条件付き進行。酸素外部境界、A05収束未達を保持。


A07a限定統合実装、CI待ち。外部酸素・降水境界、A05収束課題保持。詳細 DEVELOPMENT-STATE.md。


A07a CI51719376362成功・原データ保存。干ばつ後植生未回復、栄養還元未接続。次A07b。詳細 DEVELOPMENT-STATE.md。


A07b既存根アクセス・地下水吸収局所試験実装、CI待ち。詳細 DEVELOPMENT-STATE.md。


A07b CI51720080865成功、原データ evaluation/dawn-parameter-lab-v1/results/a07b-root-51720080865.json。12条件、最大水残差0mm。地下水深度別吸収・岩盤アクセス契約合格。根深と根Cの換算未校正、光合成接続未実施。次A07c既存根地下水吸収をA07a水台帳へ接続し、吸水と光固定の対応を対照比較。A05収束・有限酸素保留。


A07c限定統合実装。A07aを凍結対照に、rootGroundwaterUptakeを直接再利用。1km²地表5m基底0 sy.2、根深0/1/3m、通常/5年干ばつ、192/768刻み10年。吸水mmを地下水から控除、蒸散需要上限。光固定の湿潤率に地下水吸水/潜在蒸散を加える暫定adapter（上限1）、生理校正なし。根深固定、有限酸素・栄養還元未接続。A07a同様10秒予想15秒警告20秒停止。12条件CI待ち。既存核変更なし。


A07c CI51720421791・索引51720421913・Pages51720420804成功。原データ evaluation/dawn-parameter-lab-v1/results/a07c-ground-plant-51720421791.json。12条件578.434ms、CNP最大1.22125e-14、水1.61436e-11mm。768刻み根3m通常10年吸水70.9077mm、干ばつ年7まで0、年10 .0134097mm。地表5m、sy.2、根3mの到達閾値400mm、干ばつ前地下水も未到達。全根深で植物C同一（N/P成長制約もあり、吸水の生理効果未証明）。次A07d既存A07c対照を保持し初期地下水位浅い条件を追加、到達可能/不能、有限吸水、干ばつ中の固定・維持を比較。根深固定、光合成adapter未校正。A08保留。


A07d独立浅水位対照実装。A07c既存workflowを再利用し初期地下水100→800mm（地表5m、sy.2、初期水面深1m）だけ変更、呼吸累計追加。通常/5年干ばつ、根0/1/3m、192/768刻み、12条件、同じ保存則・計算予算。深根の干ばつ期間吸水・固定・維持比較、結果を強制しない。地下水貯留が帯容量1000mmを超える場合は既存aquiferのhead上限のみであり越流未接続の局所対照、結果評価時に確認。根深固定・光固定adapter暫定、栄養未接続。CI待ち。


A07d CI51721260586成功、原データ evaluation/dawn-parameter-lab-v1/results/a07d-shallow-ground-51721260586.json。12条件、CNP最大1.2212453270876722e-14、水最大2.3078428057488054e-11mm、年末地下水最大945.4762210976872mm。呼吸ログnullなら未計測として扱う。根深固定・光固定adapter暫定・越流未接続。次A08a既存分解・栄養循環契約の限定統合、A05収束未達と有限酸素を保持。年7/10詳細は原データ参照。


A08a局所栄養還元契約実装。既存necromassStep→growthBudgetStep→plantSurvivalStep。1年192/768刻み、wet/dry/noMicrobes/noUptake、8条件。微生物固定量・成長0・維持未接続の分解/植物吸収だけの対照。吸収要求N .001 P .0001 kg/m²/年、炭素費用各1は暫定。CNP閉鎖、wet正吸収成長、対照吸収0。有限酸素・微生物自律維持・A07水接続は次段、A05収束未達保持。予想10秒、20秒停止、外部25秒。既存核変更なし。CI待ち。


A08a CI51721662787成功、原データ evaluation/dawn-parameter-lab-v1/results/a08a-nutrient-51721662787.json。8条件、CNP最大3.7969627442180354e-14。湿潤のみ吸収・成長正、乾燥/微生物なし/吸収なしは吸収0。固定微生物量・維持なしの限定契約。次A08b既存autonomousSurvivalStepとgrowthBudgetStepの維持・成長接続、有限酸素台帳とA05収束未達保持。


A08b実装：既存necromass→autonomousSurvival→growthBudget→plantSurvivalを各1回。1年192/768刻み、湿潤/乾燥/微生物なし/酸素なし、8条件。活性・休眠微生物CNPと死骸を閉鎖台帳、有限微生物酸素消費台帳（植物呼吸酸素未接続、元素O閉鎖ではない）。乾燥は環境stress1・成長率0・加水分解0、維持反応は既存核通り。無酸素でも既存加水分解は起こり得る。吸収要求・費用暫定。既存核非変更、CI待ち、次は結果保存・収束評価。


A08b CI51722447504成功、原データ evaluation/dawn-parameter-lab-v1/results/a08b-microbial-51722447504.json。8条件、CNP最大3.7969627442180354e-14。湿潤で増殖・酸素消費・植物吸収、無酸素/微生物なし増殖0。次A08c A07水・光合成とA08b接続、植物酸素境界明示、収束評価。微生物酸素のみ有限、元素O閉鎖未達。


A08c局所統合実装：A07d水・地下水・光固定とA08b分解・微生物維持/成長・植物吸収を既存核で接続。10年通常/5年干ばつ、根0/3m、192/768刻み8条件。微生物湿潤は土壌水のみ、植物吸収は暫定m、微生物酸素初期1有限・植物酸素外部境界未接続。CNP・水・微生物酸素台帳。A08b活性微生物量粗/細差47.7%（細基準）、総量差0.02%、収束未達を保持し年次活性/休眠・吸収・固定・水を比較、必要なら刻み診断を先行。既存核非変更。CI待ち。


A08c CI51724577186成功、原データ evaluation/dawn-parameter-lab-v1/results/a08c-integrated-51724577186.json。8条件、CNP最大2.6645352591003757e-14、水最大2.148681232938543e-11mm。年10粗/細相対差 [{"arm":"normal","depth":0,"plant":0.00041045622877326337,"active":0.19919779710674368},{"arm":"normal","depth":3,"plant":0.00282902980548514,"active":0.0013726929789523218},{"arm":"drought","depth":0,"plant":0.0007130564150775739,"active":0.6981527678799531},{"arm":"drought","depth":3,"plant":0.0006058459518818912,"active":0.09838637595141334}]。CI成功は収束合格を意味しない。次A08d活性/休眠の刻み診断、固定予報horizon・反応順序・資源枯渇を比較しA09前に評価。植物酸素未接続、暫定吸収・光固定を保持。


A08d最小再現診断実装。A08b湿潤1年を固定、192/768/3072/12288刻み×予報期間1/12（既存）・1/48年（感度のみ）8条件。月次活性/休眠・可溶C・予報stress・維持不足・酸素を記録、細刻みを基準に5%暫定判定。予報期間変更を収束改善と混同しない。既存核非変更、10秒予算・20秒停止・25秒外部、A09保留。CI待ち。


A08d CI51725471337成功、原データ evaluation/dawn-parameter-lab-v1/results/a08d-convergence-51725471337.json。8条件、CNP最大9.747758156208874e-13。年末 [{"n":192,"h":0.08333333333333333,"active":0.010579087724147692,"dormant":0.009548085114613138},{"n":192,"h":0.020833333333333332,"active":0.01834905945539479,"dormant":0.0017770922661148626},{"n":768,"h":0.08333333333333333,"active":0.0071604033970516495,"dormant":0.012962780994720792},{"n":768,"h":0.020833333333333332,"active":0.010643910755425619,"dormant":0.009527290273471668},{"n":3072,"h":0.08333333333333333,"active":0.0063484896880855474,"dormant":0.013759069177978873},{"n":3072,"h":0.020833333333333332,"active":0.007187553649518913,"dormant":0.012939129216750243},{"n":12288,"h":0.08333333333333333,"active":0.0061694148287598834,"dormant":0.01393350687265352},{"n":12288,"h":0.020833333333333332,"active":0.00639093816073689,"dormant":0.013719211331059586}]。予報期間は感度のみ。次A08e既存維持・成長の反応順序と可溶C枯渇時の予報stress・維持不足の刻み依存を最小対照で診断、A09保留。


A08e実装：A08d湿潤1年・予報1/12年固定、192/768/3072/12288刻み×分解先行/後行/半刻み前後分割の12条件。維持・成長の順は固定、分解総時間dt、既存核非変更。月次活性/休眠・可溶C・stress・維持不足、CNP・酸素台帳。各方式の細刻み基準および方式間差を比較、5%暫定、粗刻み改善だけで採用しない。10秒予算20秒停止25秒外部。A09保留、CI待ち。


A08e CI51725796457成功、原データ evaluation/dawn-parameter-lab-v1/results/a08e-order-51725796457.json。年末 [{"n":192,"order":"before","active":0.010579087724147692,"dormant":0.009548085114613138,"err":6.661338147750939e-15,"elapsed":18.689061000000002},{"n":192,"order":"after","active":0.010751318869109329,"dormant":0.00924441220661919,"err":9.325873406851315e-15,"elapsed":30.297694},{"n":192,"order":"split","active":0.010530674010889345,"dormant":0.009575727169093481,"err":6.217248937900877e-15,"elapsed":47.556976000000006},{"n":768,"order":"before","active":0.0071604033970516495,"dormant":0.012962780994720792,"err":3.730349362740526e-14,"elapsed":99.82695},{"n":768,"order":"after","active":0.0072283762891879435,"dormant":0.01286344370048001,"err":3.2862601528904634e-14,"elapsed":141.656133},{"n":768,"order":"split","active":0.007155750028081087,"dormant":0.012962200082062789,"err":3.907985046680551e-14,"elapsed":183.28616},{"n":3072,"order":"before","active":0.0063484896880855474,"dormant":0.013759069177978873,"err":2.9753977059954195e-14,"elapsed":316.304265},{"n":3072,"order":"after","active":0.006365783452372237,"dormant":0.013734308092068034,"err":2.4424906541753444e-14,"elapsed":426.047669},{"n":3072,"order":"split","active":0.006350285690124022,"dormant":0.013756076170294819,"err":3.3084646133829665e-14,"elapsed":522.628225},{"n":12288,"order":"before","active":0.0061694148287598834,"dormant":0.01393350687265352,"err":9.654499422140361e-13,"elapsed":810.465621},{"n":12288,"order":"after","active":0.006173310936800096,"dormant":0.013927936092406498,"err":9.958700530887654e-13,"elapsed":1104.01138},{"n":12288,"order":"split","active":0.006169877774854692,"dormant":0.013932740543369692,"err":9.636735853746359e-13,"elapsed":1392.335548}]。反応順序比較は診断であり正式採用なし。次A08f資源枯渇時の局所サブステップ比較、固定予報期間、既存核非変更、A09保留。


A08f実装：A08d湿潤1年・予報1/12年・分解先行固定。192/768固定と適応、12288固定参照の5条件。可溶C<総微生物C×維持率0.2×予報1/12のとき外刻み内を12288/年へ細分化、全反応を同じdtで実行。暫定閾値、初期資源0も細分化、外刻み境界のみ判定。実ステップ数・時間・月次状態・CNP・酸素台帳、細刻み基準5%とステップ削減を比較。既存核非変更、10秒予算20秒停止25秒外部。A09保留、CI待ち。


A08f CI51726151771成功、原データ evaluation/dawn-parameter-lab-v1/results/a08f-adaptive-51726151771.json。年末 [{"n":192,"adaptive":false,"steps":192,"active":0.010579087724147692,"dormant":0.009548085114613138,"err":6.661338147750939e-15,"elapsed":17.540041000000002},{"n":192,"adaptive":true,"steps":4098,"active":0.006237353460950062,"dormant":0.013861246858981277,"err":9.481304630298837e-14,"elapsed":227.31232599999998},{"n":768,"adaptive":false,"steps":768,"active":0.0071604033970516495,"dormant":0.012962780994720792,"err":3.730349362740526e-14,"elapsed":267.755136},{"n":768,"adaptive":true,"steps":4503,"active":0.006177564775676091,"dormant":0.013924278154097707,"err":6.794564910705958e-14,"elapsed":440.57444499999997},{"n":12288,"adaptive":false,"steps":12288,"active":0.0061694148287598834,"dormant":0.01393350687265352,"err":9.654499422140361e-13,"elapsed":712.78271}]。細刻み比 [{"n":192,"adaptive":false,"active":0.7147635582602248,"dormant":0.3147392683063439,"steps":192},{"n":192,"adaptive":true,"active":0.01101216794070492,"dormant":0.005186060790917213,"steps":4098},{"n":768,"adaptive":false,"active":0.16062926481650863,"dormant":0.06966845366387375,"steps":768},{"n":768,"adaptive":true,"active":0.001321024301723872,"dormant":0.0006623399722812673,"steps":4503},{"n":12288,"adaptive":false,"active":0,"dormant":0,"steps":12288}]。次A08g統合10年で適応刻みを固定細刻み対照と比較、月次状態・乾燥/回復・計算予算を確認。局所結果のみで正式採用しない。A09保留。


A08g実装：A08c根3mの通常/5年干ばつ10年を固定、768適応（A08f閾値、細分12288）対12288固定、4条件。全水・生物反応同じサブdt、外刻み降雨固定（季節境界整合）。年次状態・実ステップ数・時間、CNP閾値1e-10（長期丸め蓄積を考慮、旧1e-12も実測報告）、水1e-7mm、酸素台帳1e-12。5%暫定精度と削減を比較。根0は次段階、植物酸素未接続。10秒予算15秒警告20秒停止25秒外部。既存核非変更、CI待ち。


2026-12-25 ユーザー承認：A08j通常活性微生物月次最大5.23896%（56月）、干ばつ2.17856%、ステップ削減72.6929%/84.375%、CNP・水保存合格、CI 51732456508、原データ22ba44c・登録8dde33b。暫定5%未達を将来課題として保持しA08k延期。A08jを後続局所実験の暫定候補、12288固定を参照とし、正式採用・観測校正とは区別。A09無干ばつ10年の持続性・流束・非負・保存へ進む。保存則や構造的不具合は延期しない。植物酸素境界未接続も保持。


## ECO-EC-001 — 蓄積する老廃物、保存的な回収・処理・返却（EC設計改訂、2026-12-25）
問題: A11b-4通常100年labileC .943320 kgC/m²（全C約88.49%）、CO2-C .00001863、無機N/P枯渇。[CI 51738092004](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51738092004) 成功は保存・実行のみ。原因は未分離。旧EC-03 [CI 51740061854](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51740061854) 通常10年off/on、192刻み、地上C .0519578/.0575165、CNP最大9.992e-15、水1.944e-11、累積0.854秒。EC放出234.331kJ/m²は初年の.00600849kgC酸化由来、追加仕事なし。10年の有効性は100年蓄積解消/平衡証明ではない。原データ・対照凍結。
判断: ユーザー指定の回収/処理/返却分離、全保存対象レジストリ・有限在庫・回収/返却sigmoid、既存allocateResourcesの需要比例・共同資源、土壌/大気/水・海洋/風経路を使う。詳細・適用条件・不採用理由・化学/媒体未対応・最小試験は [EC詳細ロードマップ](ROADMAP-EC.md)。次EC-04a。新しいモデル/実験・係数の採用はまだ行わない。旧索引CI失敗の原因（欠落とソート）を実Git treeとの照合で特定し再生成、CI待ち。新設の書類以外ソースも原データも変更なし。


## 2026-12-25 EC-06c 生物利用への接続
EC-06c1：EC→生物接続。EC-06b洪水CI [51748440814](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748440814) 成功、8条件、最大残差1.4211e-14、44.08ms。索引CI [51748441005](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51748441005) 失敗は新洪水workflowの未登録（実験失敗ではない）なので索引修正。基準HEAD 6c5d275e25dc8e8015a676a808bd7ddd209dba92。
- ソース監査：ecSpeciesのcollectibleは現時点でlabileCのみ。deadC/N/P直接回収やN/P生成は未実装。processECはlabileC酸化→CO2のみ。returnECはCO2/NH4/NO3/PO4を受け入れる。EC-05aはCO2だけ返却、shared growthBudgetStepにはNH4/NO3/PO4の植物吸収と微生物資源競争が既存。リンの吸着・脱着・風化（phosphorusStep）、炭素/酸素費用付き溶解、既存窒素変換もあり、新数理核は不要。既存洪水/風食は土壌質量＋deadCNPを移送、鉱物/吸着Pは未移送。自然粒子とEC生成物の直接同一視は禁止。
- 第一カードは [fixture](evaluation/dawn-parameter-lab-v1/ec-bio-uptake.mjs) でreturnEC→同一shared resources→growthBudgetStepを直接接続（既存kernel・係数不変）。1m²、1年192等刻み、決定論、閉CNP・酸素消費台帳、合成EC生成物のみ、post-maintenance条件（維持反応自身は対象外）、植物吸収費用/O2制約あり、直接吸収のnull対照。EC off/on×7条件＝14（空、NH4、NO3、両方、Pなし、Nなし、O2なし）、1e-10基準、3秒目標、4.5秒診断、6秒停止。ローカルNode実行成功: CNP最大2.22e-16、O2台帳最大2.74e-15 kg/m²、184.47ms。NH4+Pで微生物C成長0.000541272、植物NH4吸収0.009762674、P吸収0.001886354。NO3のみのN供給では植物NO3吸収0.009816801、微生物成長ゼロ（このdecomposer核はNH4を要求）。無酸素/EC offで吸収・成長ゼロ。N/P個別貯蔵は全植物の成長を示さない。専用CI/索引再CI待ち、公開ゲーム変更なし。
- 次 EC-06c2：溶存P↔吸着P/鉱物Pの既存phosphorusStepとshared phosphate台帳接続を局所対照で確認（同じ初期総P、吸着/脱着/風化on/off、二重計上なし）。c3：有限大気CO2→光合成、c4：既存自然分解によるN/P可用化と水輸送後の生物利用、必要時のみN/P生成の反応・費用契約（未定義はEC内部保留、無償生成禁止）。c5：風/洪水の鉱物・吸着Pの実輸送不足を必要性とともに検証、土壌stock二重計上禁止。各ゲート合格後EC-07、C/F/19親133子/457・固定holdout保持。


## EC-06c5b — 自然風食による鉱物態・吸着態P輸送（2026-12-25 JST）。
- 基準main a108e4f48f701f1bfdf8952a67e8c0731266d99f、索引CI [51751284180](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751284180)・c4b [51750900328](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51750900328) 成功確認。検索 wind/dust/erosion/sediment/mineral/sorbed/phosphorus、EC-RETURN / MIC-CNP。既存 [windErosionStep](engine/src/models/dawn-lab-wind-erosion.mjs) (旧blob a8bc9f375ebc185d9426b37757b71c778e7e8059、等面積 [51747348863](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51747348863)、非等面積 [51747527534](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51747527534) 成功) を拡張。phosphorusStepは反応を所有し輸送は未実装、basinSedimentStepは洪水側の次工程。新規風食数式なし。
- オプション particleP={tiles:{id:{mineral,sorbed}},exported:{mineral,sorbed}}、単位kg元素P/m²（等面積1m²、輸出も同一参照面積）。既存土壌massと同じ侵食割合・風向分配、一括移送で当刻み再侵食なし。入力非破壊、有限非負・担体なしの非ゼロ在庫/未定義組成を拒否。旧返却形状・CNP・侵食率・水分/植生保護は変更なし。deadPは別台帳、溶存P・organicの重複計上禁止。EC生成物の粒子化なし、CO2は大気のみ。
- [局所fixture](evaluation/dawn-parameter-lab-v1/ec-wind-particle-p.mjs)：3等面積セル、1年192刻み、決定論、on/off×乾湿×開閉8条件（1536刻み）、入力不変・既存出力完全一致、分析解3:1分配・同刻み再移送なし・無風/停止/植生保護・不正入力拒否。mass/C/N/deadP/mineralP/sorbedP別保存1e-10、非負。予想3秒、4.5秒診断、6秒停止（外部timeout併用）。ローカルNode24実測 116.75ms、heap 8452576 bytes、最大残差 1.0658141036401503e-14。乾燥閉境界b受取P mineral 0.015112698401179347 / sorbed 0.003778174600294837、湿潤 0.0009445869846584961 / 0.00023614674616462402 kg/m²。既存EC-06b等/非等面積8条件ずつ再実行成功（32.32/41.44ms）。CI pending、公開ゲーム変更なし。
- 次: CI成功後EC-06c5c洪水の同様な保存移送（別カード）、c5d受取粒子→風化/脱着→生物利用、c5e非等面積・絶対質量換算。均質粒子仮定、粒径選別・観測校正・長期/統合未検証。EC-07と固定C/F・19/133・457は保持。

EC-06c5b CI検証: コード 58426bb74f89fe9a2e49615985882148dd9dbf35、専用CI [51751905725](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905725) 成功（job159986515657, Node22、8条件1536刻み、最大残差 1.0658141036401503e-14 kg/m²、68.303123ms、heap 5705400bytes、legacyParity exact）。[原データ](evaluation/dawn-parameter-lab-v1/results/ec-wind-particle-p-51751905725.json)。旧風食等/非等面積再CI [51751905765](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905765)/[51751905916](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905916)、索引 [51751905835](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905835) 成功。数理全体 [51751905924](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905924)・統合ブラウザ [51751905890](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751905890)・その他既存依存CIは実行中、Pages [51751903067](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51751903067) 実行中（公開完了未確認）。次EC-06c5cは依存CIの失敗なしを確認後に着手。自然粒子輸送とEC生成物は別。洪水・非等面積の新粒子P・生物利用は未検証。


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


EC-07chem-16c-1 reuse audit: base 72204dc, index CI51765439843 success. Catalog search denitrif/nitrogen/maintenance found dawn-lab-denitrifiers.mjs (blob f45ec92f): moisture and O2 inhibition, finite nitrate/labileC, growth/death, CNP closure, rounded 15/14 C/N; maintenancePathways (738b5413) denitrifier labileC/nitrate to co2/n2; nitrogenSpeciesStep (d3b9a348) N-only nitrate to atmosphere; allocateResources (ff5a70b8) coupled finite inputs. Reuse existing kinetics and allocation; add opt-in explicit CH2O chemistry only, do not apply both legacy and new debits. Water and acid equivalents absent in legacy. Historical denitrifier CI not independently verified in this stage. Next 16c-2 exact mol/kg and prescribed proton boundary contract; no numerical changes, spatial gate paused.


EC-07chem-16c-2 contract: 5 CH2O + 4 NO3- + 4 H+ -> 5 CO2 + 2 N2 + 7 H2O. Per mol nitrate-N: consume 1.25 mol CH2O and 1 mol proton equivalents; produce 1.25 mol CO2, 0.5 mol N2, 1.75 mol H2O. Boundary stocks kg elemental fuelC/nitrate/n2/co2C and kg molecular water, signed acidEqMol (not pH). Demand kg nitrate-N per step from caller; extent mol N limited by finite explicit fuelC and nitrate using allocateResources. Require explicit prescribed proton boundary opt-in; signed ledger may become negative, representing external buffer exchange, not free proton stock. No implicit generic labileC conversion, no oxygen consumption or ATP yield; legacy kinetics/rounded coefficients unchanged, no duplicate debits. Atom/charge test includes signed boundary H; no closed aqueous speciation claim. Next 16c-3 opt-in kernel. No numerical code changes.


EC-07chem-16c-3: implemented opt-in engine/src/models/dawn-lab-denitrification-chemistry.mjs using allocateResources and exact 16c-2 coefficients. Explicit prescribed proton boundary required; signed acid ledger, finite CH2O and nitrate, no legacy changes or production integration. No new kinetics. Tests not yet executed; next 16c-4 local atom/charge/nonnegative and legacy regression, 3s/4.5s/6s budget. Spatial gate remains paused.


EC-07chem-16c-4: added 108 deterministic factorial cases (CH2O 0/.25/1/5 mol, nitrate 0/.5/2 mol, demand 0/.25/4 mol, signed acid -2/0/3 mol), C/N/H/O/charge closure 1e-10 mol, analytical extent, nonnegative, zero flux, invalid inputs and legacy rounded control. Dedicated CI 3s target/6s timeout. Results pending; next 16c-5 only after success. No production changes.


EC-07chem-16c-5: 16c-4 dedicated CI51766121886/index51766121835 and previous numerical regression51765761854 success. Added 27 sequential nitrification/denitrification cases (NH4 0/1/3 mol, O2 0/1/6 mol, explicit CH2O 0/1/5 mol) to 108 local cases. Combined C/N/H/O/charge, water and acid ledger closure, no same-stage nitrite reuse. Prescribed proton boundary remains external, no kinetics or production integration. CI pending; next 16c-6 evidence verification. Budget 3s/6s.


EC-07chem-16c-6 verified: commit 2017febed3f901bb9f1fa887a417f84d059687e7, dedicated CI51766610986 and index51766610964 success; 135 deterministic cases (108 local +27 sequential), C/N/H/O/charge tolerance 1e-10 mol and runtime <3s assertions passed. Exact log metrics not yet extracted. 16c local gate complete, prescribed external proton boundary and no production coupling remain limitations. Next 16d-1 audit existing urea hydrolysis/synthesis/excretion and N fixation/assimilation models; split into Instant micro-stages before implementation. Spatial gate remains paused.


EC-07chem-16d-1 audit and micro-stage plan: base b88485b, index CI51766860619 success. 16c measured 135 cases, residual 1.7763568394002505e-15 mol, 5.141709ms, heap 5602536 B (CI51766610986). Reuse ureaHydrolysisStep (4bc830b5: rounded water and C coefficients, unresolved speciation), nitrogenFixationStep (e0f05d0e: finite N2/C/O2, provisional aerobic costs), growthBudgetStep (a5adeb72: private fixation and uptake allocation), rootCarbonStep (59cfeeed: nitrate uptake without reduction), road chemical return (prior audit: urea C/N debit, no synthesis energy/H/O or urine water). Split 16d-2 exact hydrolysis contract, 16d-3 opt-in hydrolysis kernel, 16d-4 local tests, 16d-5 synthesis boundary and energy contract, 16d-6 synthesis kernel, 16d-7 local synthesis/hydrolysis and physical urine transfer tests, 16d-8 fixation contract, 16d-9 kernel/tests split as needed, 16d-10 nitrate assimilation contract, 16d-11 kernel/tests split as needed, 16d-12 verification and integration readiness. No implicit generic C conversion or ATP calibration; explicit reducing equivalents and boundary species; no duplicate physical water/chemical water. One micro-stage per turn, 3s/4.5s/6s budget, legacy unchanged. Historical individual CI not reverified. Next 16d-2. No numerical changes.


EC-07chem-16d-2 contract: neutral urea hydrolysis CO(NH2)2 + H2O -> 2 NH3 + CO2. Per mol urea-N atoms consume .5 mol urea and .5 mol H2O, produce 1 mol NH3 and .5 mol CO2. kg elemental ureaN (implicit bound C/H/O by formula), ammoniacalN explicitly neutral NH3 in this adapter, inorganicC explicitly CO2, molecular water kg. Exact C/N=12.011/(2*14.007), water/N=18.0154/(2*14.007). Reuse legacy rate expression -expm1(-rate*activity*dt), finite water and urea; preserve legacy rounded control. reactedWater is cumulative diagnostic only, not a physical stock. No automatic NH3->NH4 conversion: separate prescribed proton boundary NH3+H+->NH4+ required before nitrification, CO2/bicarbonate speciation deferred. No energy yield claim. Next 16d-3 opt-in kernel; no numerical changes.


EC-07chem-16d-3: added opt-in ureaHydrolysisChemistryStep to existing dawn-lab-urea.mjs; legacy function unchanged. Same rate and finite water constraint, exact molecular ratios, neutral NH3/CO2, reactedWater diagnostic only. No speciation or energy coupling. Next 16d-4 local tests; current numerical results pending. Spatial gate paused.


EC-07chem-16d-4: added 144 deterministic local hydrolysis cases, urea 0/.25/1/3 mol, water 0/.1/1/4 mol, dt 0/.1/1, activity 0/.5/1. C/N/H/O closure, exact extent, nonnegative, unchanged input, diagnostic water excluded from stocks, zero flux, invalid inputs and legacy rounded regression. Dedicated CI 3s target/6s timeout. Results pending; next 16d-5 after verification. No production coupling.


EC-07chem-16d-5 synthesis contract: lumped neutral net material reaction 2 NH3 + CO2 -> CO(NH2)2 + H2O, NOT mechanistic urea cycle or reverse enzyme. Actual cycle uses ammonia and aspartate N, bicarbonate C, 3 ATP/4 high-energy phosphate equivalents per urea; auxiliary metabolism and ATP hydrolysis not atomically represented. Explicit neutral NH3 and CO2 stocks kg elemental N/C, ureaN implicit formula, water kg. Demand kg N; extent mol urea limited by finite NH3, CO2 and caller-supplied available chemical work kJ with explicit positive cost kJ/mol urea (uncalibrated, no default). Debit work once, record used work as exported/dissipated proxy, no claim of ATP or full thermodynamic closure. No generic reserve C/N conversion; physical urine water transfer separately via waterTransferStep, no double count. Legacy unchanged. Next 16d-6 opt-in synthesis kernel. 16d-4 dedicated CI success, see run evidence; spatial gate paused.


EC-07chem-16d-6: opt-in ureaSynthesisChemistryStep in dawn-lab-urea-synthesis.mjs, reuse allocateResources for finite neutral NH3/CO2 and explicit caller work kJ. Positive costKJPerMol required, no default calibration; workUsed exported proxy, generated water separate from urine transfer. Legacy unchanged. Tests pending; next 16d-7 local synthesis/hydrolysis and water transfer, split if needed. 16d-4 CI51768050736: 144 cases, residual 3.552713678800501e-15 mol, 3.600478ms, heap 5179576 B. Spatial gate paused.


EC-07chem-16d-7: added 243 synthetic sequential synthesis/physical water transfer/hydrolysis cases, finite NH3/CO2/work/demand and urine transfer fraction. All synthesized urea routed to receiving compartment for hydrolysis; remaining body water separately tracked (fixture retainedBodyWater field is retained body water, not extra urine). C/N/H/O and work debit closure, no hydrolysis work refund. Prescribed transfer and work cost not physiological calibration. Dedicated CI pending; next verify then 16d-8. No production integration.


EC-07chem-16d-8 fixation contract: nitrogenase idealized half-reaction N2 + 8 H+ + 8 e- -> 2 NH3 + H2. Explicit finite reducing-equivalent supply mol electrons and prescribed proton supply mol, signed acidEqMol ledger, N2/NH3 kg elemental N, H2 kg molecular gas. Per mol N atoms: 4 mol e-, 4 mol H+, .5 mol H2. Caller-provided finite work kJ and positive cost per mol N2, no default ATP conversion; biological reference 16 ATP per N2 minimum, not calibrated. Electron donor oxidation and proton source external boundary, not a closed full metabolism; charge closure includes electron boundary. Existing nitrogenFixationStep retains O2 inhibition and carbon cost kinetics, no direct generic C conversion or duplicate debit. Next 16d-9a opt-in kernel, 9b local tests, 9c CI evidence. Urea synthesis CI 51768843424 success. Spatial gate paused.


EC-07chem-16d-9a: added opt-in nitrogenFixationChemistryStep, finite N2/electron/proton/work coupled via allocateResources; neutral NH3 and H2 output, signed acid ledger. Proton supply is boundary capacity, not additional physical H stock; electron supply is boundary reducing capacity. No donor oxidation, ATP calibration, oxygen kinetics or production coupling; legacy unchanged. Next 9b local tests, 9c CI evidence. Numerical results pending. Spatial gate paused.


EC-07chem-16d-9b: base `b7524cafacef92c28d379e1043eb1ca7ed503e4c`; prior numerical engine [51769525302](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51769525302), model library [51769525089](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51769525089) and Pages [51769522653](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51769522653) success. Reused the 9a opt-in fixation kernel and shared allocateResources, no model changes. [Local fixture](evaluation/dawn-parameter-lab-v1/nitrogen-fixation-chemistry-local.mjs): 243 deterministic factorial pulses (N2 0/.5/2 mol, e- 0/4/24 mol, H+ 0/6/24 mol, work 0/3/30 kJ, demand 0/1/3 mol N2 equivalent; synthetic cost 10 kJ/mol), plus two staged pulses at 5 kJ/mol verifying work exhaustion. Analytical min extent, N/H/charge including external boundaries, finite supply/debit/production/work, signed acid ledger (not pH), nonnegative physical stocks, zero flux, input immutable, invalid input rejection, legacy fixation-only regression. Acceptance 1e-10 absolute residual; target 3s, diagnostic 4.5s, stop 6s. Local isolated checkout of exact source files, Node 24.24.0: 245 cases passed, max residual 1.7763568394002505e-15 (maximum across test assertions), 19.905 ms, heap 8044392 B. Dedicated Node22 CI pending; no production/public game change. Donor oxidation, ATP calibration/speciation, production coupling and spatial gate remain unresolved. Next 16d-9c: obtain CI run/job and metrics, record evidence before advancing.


EC-07chem-16d-9c — CI evidence verified 2026-12-25 JST. Tested commit `1af15c20d6b827ac8dd18dc199fa12a2d36e482f`; [CI 51781658981](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51781658981/job/160082296575), Node 22.24.0, 245 cases passed, maxResidual 1.7763568394002505e-15, elapsedMs 12.831052, heapBytes 5172800. Index 51781658953, Pages 51781657296 and health 51791392444 all success. Local acceptance and time budget met; no production coupling, donor oxidation, ATP calibration/speciation or spatial gate verified. Documentation only; no model/game changes. Next 16d-10: nitrate assimilation contract, reuse rootCarbonStep and growthBudgetStep after source audit; no implementation yet.


EC-07chem-16d-10 — nitrate reduction contract (design only), base `2d053decdf46e95c81739e64224484db08fd7321`. Source audit: engine/src/models/dawn-lab-root-carbon.mjs directly debits nitrate kg N and credits plant N through growth; dawn-lab-microbial-growth-budget.mjs allocates nitrate/ammonium/phosphate and directly credits plant.nitrogen. Both remain unchanged as legacy controls. Reuse allocateResources and the finite electron/proton/work pattern in dawn-lab-nitrogen-fixation-chemistry.mjs (9b CI 51781658981). Opt-in local half reaction NO3^- + 10 H+ + 8 e- -> NH4+ + 3 H2O. State nitrate and ammoniacalN in kg elemental N, water kg molecular H2O, finite electronSupplyMol/protonSupplyMol, workKJ, signed acidEqMol (not pH); explicit NH4+ boundary convention, no NH3 equilibrium. Extent mol N = min(demand kg N / molar N mass, nitrate / molar N mass, electron/8, proton/10, work/cost); positive finite synthetic cost supplied explicitly, not ATP calibration. Debit nitrate, electrons, protons, work once; credit ammoniacal N and water once; acid ledger records proton consumption, not an extra physical H stock. Verify N/H/O/charge including boundary supplies, work, nonnegative stocks, immutable inputs, zero flux and repeated depletion; no implicit electron donor oxidation or generic carbon conversion. Product is mineral/reduced N, not organic biomass; future coupling must replace legacy nitrate credit rather than duplicate it, with explicit ownership and separate uptake/organic incorporation. Deterministic local factorial and staged pulses, analytical min reference, legacy regression, 1e-10 absolute tolerance, 3s target/4.5s diagnostic/6s stop. No production coupling, calibration, implementation or new scientific CI yet. Next 16d-11a opt-in kernel only.


EC-07chem-16d-11a: base `34bbd4a0dfb86e023caa5f7864761fcbfb149bbd`; added [nitrateReductionChemistryStep](engine/src/models/dawn-lab-nitrate-reduction-chemistry.mjs) as opt-in local half reaction, directly reusing allocateResources and fixation finite-budget pattern, nitrification molecular water constant. No legacy changes. Input validation, finite coupled demand, signed proton ledger, water and reduced N production, immutable state and zero-extent branch. Implementation only, local numerical tests and dedicated CI not yet run. Next 16d-11b deterministic factorial and staged depletion fixture, legacy regression, dedicated CI; 3s/4.5s/6s budget and 1e-10 tolerance. No production or public game changes; Pages status for new revision pending verification.


EC-07chem-16d-11b: base `5de211d291d329feba14bbcee13d4f13a7d85aaa`; added [fixture](evaluation/dawn-parameter-lab-v1/nitrate-reduction-chemistry-local.mjs) and dedicated Node22 CI. 243 factorial pulses (nitrate 0/.5/2 mol N, electrons 0/4/24 mol, protons 0/6/30 mol, work 0/3/30 kJ, demand 0/1/3 mol N; synthetic 10 kJ/mol) plus two staged pulses at 5 kJ/mol. Analytical min reference, N/H/O/charge including boundary supply, work, water, immutability, nonnegative stocks, zero flux, invalid inputs. Absolute tolerance 1e-10, target 3s, diagnostic 4.5s, stop 6s. Dedicated CI pending; no local execution claimed. Legacy regression remains separate pending (prior numerical engine CI51797391040 in progress); prior Pages CI51797388670 and index51797391056 success. No model/game change in this commit. Next 16d-11c retrieve CI metrics and verify legacy regression before advancing.


EC-07chem-16d-11c — dedicated CI evidence, tested commit `7a984fe91dff5f76af2e0ecf9e4767b7b7619d4d`: [51797562020/job 160132999929](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51797562020/job/160132999929), 245 cases passed, maxResidual 1.7763568394002505e-15, elapsedMs 17.535858000000005, heapBytes 5069152. Index 51797561951 and Pages 51797559337 success. Prior implementation commit 5de211d291d329feba14bbcee13d4f13a7d85aaa integrated browser CI51797391098 success; numerical engine CI51797391040 still in progress. Local acceptance met; legacy regression gate not yet confirmed. No production coupling, donor oxidation, ATP calibration, organic N incorporation or spatial validation claimed. Documentation only. Next 16d-11d confirm numerical engine CI and explicit legacy nitrate uptake regression coverage; then 16d-12 integration readiness audit.


EC-07chem-16d-12b: base `81eaa6ac427662c9927b19f24917db9452a0b3e5`. Numerical engine CI [51797391040](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51797391040) completed success; specific legacy nitrate uptake assertions not independently confirmed from logs. Integrated browser 51797391098, Pages 51797704300, health 51797895061 success; latest index 51797706624 cancelled, cause unverified (prior index 51797561951 success). Fixation and nitrate reduction local chemistry gates passed; production/spatial integration NOT approved. Remaining gates: explicit electron donor oxidation and shared reducing-equivalent ownership; proton/buffer boundary and water ledger ownership; calibrated energy/ATP or explicitly provisional finite work; separate reduced mineral N to organic N incorporation; replace rather than duplicate legacy nitrate credit; explicit legacy uptake regression; one-compartment coupled conservation before 2–5, 25, 457 tiles and 19/133 fixed C/F spatial controls. Reuse existing models before adding kinetics. Next 16d-12c audit existing donor oxidation and organic incorporation models, identify reusable contracts; no numerical changes in this record.


EC-07chem-16d-12d: base `8d5e8c30af56a87b13ce7f87609fa2a946be3afe`; index CI51803489523 and Pages51803488033 success. Source audit 12c: dawn-lab-carbon-oxidation.mjs provides explicit CH2O fuel, molecular water/O2 and provisional oxidationEnergy; microbial-maintenance-pathways supplies legacy demand, rock-redox supplies H2 example, energyDemography uses incompatible food-equivalent units. Reuse carbohydrate constants and allocateResources. Opt-in donor half reaction CH2O + H2O -> CO2 + 4H+ + 4e-. Finite fuelC and molecular water, caller demand in kg C, CO2 ledger kg C, paired mol electron/proton equivalents; signed acid ledger increases by proton production, not additional physical H. Explicit CH2O only, never generic C. Do not call full aerobic oxidation for same fuel; no energy credit for isolated donor half reaction. Shared acceptor allocation must reserve finite electrons/protons/work once across oxygen reduction, nitrate reduction and fixation; no automatic ATP yield, no same-stage product reuse unless explicitly staged, no duplicate water or charge ledger. Future oxygen half reaction O2+4H+ +4e- ->2H2O enables equivalence to existing full oxidation. First implement donor alone, then local factorial and staged closure, then shared acceptor coupling; organic N incorporation remains separate unresolved audit. No production changes. Next 16d-12e donor kernel only.


EC-07chem-16d-12e: base `ca9df2f4dd352c1e3c2467552eb902490ed44643`; added [carbohydrateElectronDonorStep](engine/src/models/dawn-lab-carbohydrate-electron-donor.mjs) using existing carbohydrate.waterPerC and allocateResources. Finite explicit CH2O fuel and water, CO2-C and paired electron/proton equivalents, signed acid ledger, no energy credit, immutable input and validation. Legacy aerobic oxidation unchanged. Local tests not yet executed; prior index CI51803668476 and Pages51803666324 in progress at start. Next 16d-12f donor factorial and staged depletion tests, N/A for N, C/H/O/charge closure, no energy credit, 1e-10 tolerance and 3s/4.5s/6s budget. No production coupling.


EC-07chem-16d-12f: base `284b9d938d024561c3072ddf2ff50da1d1b84f4b`; added [donor fixture](evaluation/dawn-parameter-lab-v1/carbohydrate-electron-donor-local.mjs) and dedicated Node22 CI. 243 factorial cases (fuel 0/.5/2 mol C, water 0/.25/3 mol, demand 0/1/4 mol C, initial electron 0/2/10 mol, proton 0/3/12 mol) plus two staged water depletion pulses. C/H/O/charge, analytic extent, paired equivalents, acid ledger, no energy credit, nonnegative, immutable, zero flux and invalid inputs. Tolerance 1e-10, 3s/4.5s/6s budget. No local execution claimed; dedicated CI pending. Prior engine CI51803778463, index51803778383 and Pages51803776661 in progress at start. Next 12g retrieve CI evidence; no production coupling.


EC-07chem-16d-12h: donor CI evidence at `766c4e583d86b3afcab2d022492e4648e6a6f8ff`: [51803899901/job160153170578](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51803899901/job/160153170578), 245 cases, maxResidual 1.3322676295501878e-15, elapsedMs 10.699438000000004, heapBytes 4871272. Index51803899930, Pages51803897830, health51804017494 success. All 13 implementation commit 284b9d9 workflows success including engine51803778463 and browser51803778388. Oxygen acceptor contract: O2 + 4H+ + 4e- -> 2H2O. Molecular oxygen/water kg, electronSupplyMol/protonSupplyMol are electron and hydrogen-ion equivalents (not free aqueous electrons/protons); retain existing field names. Extent mol O2=min(requested mol O2, oxygen/.0319988, electronSupplyMol/4, protonSupplyMol/4). Debit O2 and paired equivalents once, credit molecular water 2*.0180154 kg per mol O2, subtract 4 mol acidEqMol per mol O2 (signed diagnostic, not independent H stock or pH). No energy credit in isolated acceptor; paired donor+acceptor must reproduce existing aerobic oxidation mass balances, and any provisional energy credit belongs only to the coupled reaction once. No production coupling. Next 16d-12i oxygen acceptor kernel; then local factorial and paired donor equivalence tests. Organic N incorporation and explicit legacy nitrate regression remain open.


EC-07chem-16d-12i: base `9583d7854eb153e9e68887ccc9b9009fcddf08d3`; implemented [oxygenReductionChemistryStep](engine/src/models/dawn-lab-oxygen-reduction-chemistry.mjs) with shared allocator, finite O2/electron/hydrogen-ion equivalents, molecular water credit and signed acid ledger debit, immutable inputs, no isolated energy credit. Demand explicitly mol O2. Legacy oxidation unchanged. Local verification not yet executed. Next 12j factorial, depletion and paired donor equivalence to existing full oxidation, 1e-10 tolerance, 3s/4.5s/6s budget. No production coupling.


EC-07chem-16d-12j: base `7dd90385365810c431e283d00555f16253b2b9df`; added [oxygen reduction fixture](evaluation/dawn-parameter-lab-v1/oxygen-reduction-chemistry-local.mjs) and dedicated CI. 243 factorial O2/electron/H-ion/demand/initial water cases, 2 staged depletion, 27 paired donor/acceptor equivalence cases (272 total), common extent reserved before staged reactions, sufficient initial water for donor; compare legacy full oxidation C/O2/CO2/water, zero remaining equivalents and acid delta. H/O/charge closure, nonnegative, immutable, invalid inputs, no isolated energy credit, tolerance 1e-10, 3s target/4.5s diagnostic/6s stop. No local execution claimed; next 12k retrieve CI evidence. Shared allocation and energy coupling still unresolved; no production coupling.


EC-07chem-16d-12l: oxygen CI [51804874046/job160156286396](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51804874046/job/160156286396), tested 01c0c4287171cdf1e5a6ee59cbc4dabf9507319b, 272 cases, maxResidual 1.7763568394002505e-15, elapsedMs 6.595425, heapBytes 5552784; index51804874065 and Pages51804872687 success. Engine51804763328 and browser51804763217 success; earlier Pages51804762194 cancelled. Health51834417681 failed, later health51853765505 success; cause unverified. Shared acceptor contract: reuse allocateResources progressive fractional filling, equal weights by default (explicit optional positive weights, no biological priority calibration). Snapshot O2 kg, nitrate/N2 kg elemental N, electron and hydrogen-ion equivalents mol, work kJ. Requests in mol O2, mol nitrate-N, mol N2; coupled bundles respectively O2 .0319988 kg/4e/4H; nitrate .014007 kg N/8e/10H/explicit positive work cost; N2 .028014 kg N/8e/8H/explicit positive work cost. Reserve once simultaneously, then invoke existing half-reaction kernels on reserved sub-budgets only; merge product deltas and unused reservations once, not both allocator debit and kernel debit. No same-stage product reuse, no implicit donor oxidation or energy credit, external finite work only; donor stage separate. Validate actual extents and aggregate C/N/H/O/charge/work closure, order invariance, starvation, zero flux and nonnegative stocks. Acid ledger diagnostic only. Organic N incorporation and explicit legacy nitrate regression remain open. Next 12m shared reservation kernel, then local coupled tests. No production coupling.


EC-07chem-16d-12m: base 834c36d78b46c5f3e38950bee4e5197aeaa6850f; added [sharedElectronAllocation](engine/src/models/dawn-lab-shared-electron-allocation.mjs) reservation-only kernel reusing allocateResources, equal default weights, finite O2/nitrate/N2/electron/H-ion/work stocks, explicit positive work costs. No physical stock mutation, product generation or energy credit. Next 12n local reservation tests, then separate reserved half-reaction execution and merge. No local execution or production coupling claimed. Hierarchical progress reporting required by WORK-INSTRUCTIONS; detailed denominator remains open.


EC-07chem-16d-12n: base 0f6db89fc3b766ca21a6077d4c1a4a8a833dd39d; added reservation fixture and dedicated CI, 729 factorial + 3 analytical/zero cases, 732 total. Finite stocks, coupled ratios, residual, bottleneck, immutable inputs, equal/weighted allocation, zero and invalid inputs. 1e-10 tolerance, 3s target/6s stop. No local execution claimed. Next 12o CI evidence, then reserved execution and merge. No production coupling.


EC-07chem-16d-12p: dedicated reservation CI [51860297542](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51860297542), job160333468168, tested 0485110dd9f8f7a612b16b175ba60185d8c293af, 732/732, maxResidual 7.105427357601002e-15, elapsedMs 20.19593, heapBytes 5504976; index51860297566 and Pages51860295457 success. Execution contract: snapshot shared physical stocks and products, reserve using sharedElectronAllocation, execute each existing kernel with its reserved reactant/electron/H-ion/work stocks and zero local product/acid ledgers; use allocated extent as demand (convert nitrate and fixation to kg N). Merge only actual consumption and product increments into original state once; unused reservation stays in original stock. Oxygen kernel gets no work credit; nitrate and fixation use explicit provisional costs. Do not subtract reservation separately. Validate all actual consumption <= reservation within 1e-10, reject invalid or nonfinite state, preserve immutable input and signed acid ledger, no same-stage product reuse. Fixation product boundary retains existing NH3-equivalent convention; nitrate NH4+ boundary distinct for charge accounting. Next 12q execution wrapper implementation, then 12r coupled local tests; no production integration. Hierarchy denominators not yet audited.


EC-07chem-16d-12q: added engine/src/models/dawn-lab-shared-acceptor-chemistry.mjs using existing reservation and three half-reaction kernels; private zero product ledgers, actual consumption merged once, no work credit, no product reuse. NH4/NH3 boundary distinction retained via returned extents; combined ammoniacalN is elemental N only. Absolute 1e-10 guard for roundoff; coupled closure and scale sensitivity not yet tested. Next 12r dedicated coupled fixture/CI. No production integration. Hierarchy denominators unaudited.


EC-07chem-16d-12r: approved planned 24-step scope a–x; r coupled acceptor fixture, s CI evidence, t donor connection, u donor/acceptor integration test, v depletion/competition/performance, w final CI evidence, x evaluation/handoff. Organic incorporation, production and spatial coupling excluded. Earlier a–k exact mapping and higher hierarchy denominators still unaudited. Added 732-case fixture for actual debit, products, elemental N/H/O and charge boundary closure, work, nonnegative immutable state, reservation cap, zero/full/weighted cases; target 3s, stop 6s. CI not yet verified. Next 12s.


EC-07chem-16d-12s (19/24): coupled acceptor CI [51861281885](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51861281885), job160336618649, tested 832d1175c8011e96ea10f8d1cea37b45eb82f6e2, 732/732, maxResidual 2.6645352591003757e-15, elapsedMs 51.613432, heapBytes 5643160. Library integrity51861281856 success; Pages51861280161 in progress at check. Next 12t donor connection; no production coupling. Upper hierarchy counts unaudited.


EC-07chem-16d-12t (20/24): added engine/src/models/dawn-lab-coupled-donor-acceptor.mjs sequential donor→shared acceptor wrapper reusing verified kernels. Explicit donorDemand kg C, no implicit energy generation, unused electron/H-ion equivalents retained as boundary ledgers, acceptor water not available retroactively to donor. This is an explicit experimental boundary sequence, not thermodynamic spontaneous oxidation or production coupling; donor may run without acceptor and accumulate equivalents, which must be assessed in 12u/v. Next 12u integrated conservation and paired oxidation tests. No new CI verified. Upper hierarchy denominators unaudited.


EC-07chem-16d-12u (21/24): added 732-case donor/acceptor fixture and CI; aggregate C/N/H/O/charge/work closure, paired aerobic stoichiometry, initial-water constraint, zero and no-acceptor boundary accumulation. 3s target/6s stop. CI not yet verified. Next 12v CI evidence plus depletion/competition/performance stress; no production integration. Upper hierarchy denominators unaudited.


EC-07chem-16d-12v (22/24): integrated CI [51861638713](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51861638713), job160337760475, tested a5fd4ede9adfd76ba9e9ed4e56811c07db3bc6ab, 732/732, maxResidual 3.552713678800501e-15, elapsedMs 59.373536, heapBytes 5569208; integrity51861638680 and Pages51861635888 success. Added stress fixture 4 scales × 4 weights × 5 depletion modes × 100 sequential steps = 8000 steps; aggregate closure, nonnegativity, boundary accumulation, 3s target/6s stop. Relative tolerance 1e-8 with unit floor, absolute maximum reported. No new CI verified. Next 12w final CI evidence, then 12x evaluation. No production coupling; upper hierarchy denominators unaudited.


EC-07chem-16d-12w (23/24): stress CI [51861841939](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51861841939), job160338405596, tested 4e3c9af746f4002aede138658cae27f63213303d, 8000 steps passed, maxResidual 5.4569682106375694e-12, elapsedMs 505.297982, heapBytes 7475824, average 63.16224775 us/step. Integrity51861842003 success; Pages51861840562 in progress at check. Scope: local boundary model only; no spontaneous donor thermodynamics, ATP calibration, organic N or production/spatial coupling. Next 12x evaluation and handoff; upper hierarchy denominators unaudited.


EC-07chem-16d-12x (24/24): close planned local donor/acceptor scope. Adopt verified kernels as reusable experimental library, not production chemistry. Reservation CI51860297542 732 cases; acceptor CI51861281885 732; donor/acceptor CI51861638713 732; stress CI51861841939 8000 sequential steps, maxResidual 5.4569682106375694e-12, 505.297982ms, heap7475824. Pages51861840562 completed/success. No automatic donor thermodynamic gating, ATP calibration, pH equilibrium, organic N incorporation or spatial coupling; boundary equivalents may accumulate. Next proposed 16d-13a audit organic N incorporation and legacy nitrate uptake, define finite donor/work/buffer ownership and avoid duplicate credits before production integration. Do not implement until scope/denominators audited. Upper hierarchy counts remain unaudited; a–k historical mapping not independently reaudited. No new code in 12x.


EC-07chem-16d-13a (1/10 planned): approved scope a audit, b C/N/work contract, c organic N kernel, d local tests, e CI, f reduction/fixation connection, g coupled tests, h legacy comparison/double-credit regression, i final CI/performance, j evaluation. Source audit root-carbon and microbial-growth-budget: legacy direct nitrate-to-plant-N credit and shared nutrient allocation require explicit replacement boundary, not additive credit. Existing biomass C/N demand is not itself molecular assimilation chemistry. Next b define explicit organic product boundary, finite carbon skeleton and work, NH4/NH3 distinction and water/proton accounting; no assumed ATP calibration or production changes. Upper hierarchy denominators still unaudited.


EC-07chem-16d-13b (2/10): provisional molecular assimilation contract using glutamate dehydrogenase net reductive amination as a representative boundary, not universal GS/GOGAT kinetics: C5H6O5 (neutral 2-oxoglutaric acid equivalent) + NH4+ + H+ + 2e- -> C5H9NO4 (neutral glutamic acid equivalent) + H2O. Alternative NH3 boundary: C5H6O5 + NH3 + 2H+ + 2e- -> C5H9NO4 + H2O. Both C/H/N/O/charge balanced. Explicit finite carbon skeleton stock kg elemental C (5*.012011 kg/mol), separate NH4-N and NH3-N kg elemental N (.014007 kg/mol), organic product ledger kg elemental N with associated C=5*.012011/.014007 times N, water kg molecular (.0180154 kg/mol), electron and H-ion equivalents mol, external finite work kJ with explicit positive provisional cost (not measured ATP stoichiometry). No implicit conversion of labile C to skeleton, no pH/speciation prediction, no direct biomass credit, no same-stage reuse. Reuse allocateResources for simultaneous NH4/NH3 competition. Signed acid ledger diagnostic only. Existing combined ammoniacalN must be split by provenance at later connection, not inferred from pH; legacy plant credit replacement deferred. Next 13c isolated kernel. No code/CI yet; upper hierarchy denominators unaudited.


EC-07chem-16d-13c (3/10): added engine/src/models/dawn-lab-organic-nitrogen-assimilation.mjs isolated assimilation kernel, simultaneous finite NH4/NH3 allocation with explicit carbon skeleton, electron/H-ion/work budgets. Organic N ledger implies fixed associated carbon ratio, not separate duplicate stock. Demand in mol N, equal default fractional weights. No biomass credit, no implicit skeleton synthesis or energy credit. Next 13d local elemental/charge/work tests, including zero, competition and invalid inputs. No new CI verified; upper hierarchy denominators unaudited.


EC-07chem-16d-13d (4/10): added local fixture evaluation/dawn-parameter-lab-v1/organic-nitrogen-assimilation-local.mjs and dedicated CI; 1458 factorial cases + 6 explicit competition/zero/invalid cases = 1464. C/N/H/O/charge/work closure, input immutability, nonnegative, weighted electron competition, depletion. 3s target/6s stop. CI not yet verified; next 13e record or repair. No production changes.


EC-07chem-16d-13e (5/10): dedicated CI 51862610764 job 160340858776 success; library integrity 51862610807 success; Pages 51862608973 in progress at initial check. Log excerpt: 26-12-25T23:13:38.2916629Z {\"cases\":1464,\"maxResidual\":3.552713678800501e-15,\"elapsedMs\":32.655162000000004,\"heapBytes\":5112544}\n2026-12-25T23:13:. Next 13f connect reduction/fixation by explicit provenance and finite budgets, no legacy biomass credit. Upper hierarchy denominators unaudited.


EC-07chem-16d-13f (6/10): added engine/src/models/dawn-lab-coupled-nitrogen-assimilation.mjs sequential donor/acceptor then assimilation wrapper. Explicit NH4/NH3 stocks; nitrate product NH4 and fixation product NH3 split by extents, transient combined ammoniacalN removed from final state, no double credit. Remaining electron/H-ion/work budgets shared across stages; acceptor priority is provisional sequential policy, not biological calibration. No production changes. Next 13g aggregate conservation/competition tests. CI not verified.


EC-07chem-16d-13g (7/10): added evaluation/dawn-parameter-lab-v1/coupled-nitrogen-assimilation-local.mjs and dedicated workflow; 648 factorial + 3 explicit cases = 651 planned checks, aggregate C/N/H/O/charge/work closure, provenance, nonnegative, immutability, depletion and no duplicate ammoniacalN stock. 3s target/6s stop. CI pending; next check result before 13h legacy regression. No production changes.


EC-07chem-16d-13g CI verified (7/10): CI 51863001280 job 160342120282 success, 651 cases, maxResidual 8.881784197001252e-15, elapsedMs 81.62249, heapBytes 6285648. Integrity 51863001349 success; Pages 51862999223 in progress at check. Next 13h legacy comparison and duplicate-credit regression; production unchanged. Upper hierarchy denominators unaudited.


EC-07chem-16d-13h (8/10): added evaluation/dawn-parameter-lab-v1/nitrogen-assimilation-legacy-comparison.mjs and CI running it plus existing EC bio uptake fixture. 54 paired root-carbon vs explicit assimilation conditions, N conservation, finite work/electron/skeleton limitation, negative control detects duplicate legacy biomass credit. Legacy root and microbial models unchanged; this is a local comparison, not a production replacement or full microbial chemistry equivalence. Next 13i CI and performance evidence. CI pending.


EC-07chem-16d-13i (9/10): final comparison CI 51863235979 job 160342873265 success, including existing EC bio uptake fixture. Metrics 3:19:15.4168261Z {\"cases\":54,\"maxResidual\":0,\"elapsedMs\":12.942409000000001,\"heapBytes\":5103360}\n2026-12-25T23:19:. Library integrity 51863235930 success; Pages 51863234090 in progress at check. Prior single kernel 1464 and coupled 651 cases passed. Next 13j evaluation/handoff; production integration, ATP/pH calibration and long-term spatial tests remain outside scope. Upper hierarchy denominators unaudited.


EC-07chem-16d-13j (10/10): close local organic nitrogen assimilation scope; adopt isolated and coupled kernels as reusable experimental assets. CI 51862610764: 1464 cases, residual 3.552713678800501e-15, 32.655162ms; CI 51863001280: 651 cases, residual 8.881784197001252e-15, 81.62249ms; CI 51863235979: 54 comparison cases residual 0, 12.942409ms plus legacy EC uptake 14 arms 158.818913ms. Pages 51863234090 completed/cancelled. No production replacement, skeleton synthesis, ATP/pH calibration, donor thermodynamic gating, or spatial integration. Next proposed 16d-14a audit remaining chemistry/ownership gaps and reconcile formal hierarchy before selecting implementation; specifically carbon skeleton supply and product-to-biomass transfer without double credit, finite donor/work/buffer ownership. No new code in 13j. Upper hierarchy denominators still unaudited; do not claim full 16d completion.


EC-07chem-16d-14a: preliminary remaining-interface audit from recorded contracts, not full source audit. Open gates: (1) explicit carbon skeleton supply and C/H/O ownership; (2) organic N product to biomass transfer with C/N/P stoichiometry and replacement of legacy direct nitrate credit; (3) donor gating/bounded equivalent storage, finite work and buffer ownership; (4) local combined regression and sustained balance; (5) spatial tests only after local gates, then 19/133 fixed C/F drought comparison. ATP and pH calibration remain separate unless required for local stability. Next 14b source audit of carbon skeleton and biomass interfaces, then define bounded implementation cards. No code changes; upper hierarchy counts remain unaudited; do not treat this preliminary list as exhaustive chemistry audit.


EC-07chem-16d-14b: inspected carbon-oxidation (explicit CH2O only, photosynthesis supplies fuelC not skeletonC), microbial-growth-budget (guild biomass C with implicit .1 N/.01 P; plant reserve and N/P separate, direct mineral uptake; private fixation proxy), organic-pools (bulk CNP transfers, no molecular identity), and CHEMISTRY-AUDIT ordered gates. Root-carbon direct mineral credit previously audited. No existing inspected kernel supplies explicit C5H6O5 or transfers glutamate into biomass with molecular closure. Do not reinterpret generic labileC or add organicN without associated C debit. Proposed bounded 14 sequence: a preliminary audit, b source audit, c skeleton reaction contract, d kernel, e local tests/CI, f biomass transfer contract, g kernel, h local tests/CI, i combined ownership test, j evaluation; provisional 10 cards, split if needed. 16e substrate/mineral, 16f physical water, 16g spatial gates remain. Next 14c evaluate representative skeleton synthesis stoichiometry and finite energy; no code changes. Audit is scoped, historical inventory remains open.
