# CIVITAS — 引継ぎ監査記録（2026-12-24〜25 JST）

現行の再開位置は [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md)。以下の12/24当時の次工程は履歴として保存し、12/25の追補を適用する。

## 監査範囲と根拠
今回の対象はプロジェクトの継続性であり、モデルの追加実装や1,767件の意味的全件監査ではない。過去チャットの検索で取得できた発言（全文でない部分あり）、この継続チャット、GitHub main の再構成前HEAD [3bdaac4](https://github.com/gohamanojapan-afk/civitas-world/commit/3bdaac4c1b03af6567fc08837764ae35c6830428)、再帰tree 1,677エントリ、既存設計文書・ロードマップ・実験記録、選定CIの結果を照合した。過去チャット全メッセージを漏れなく閲覧できたという意味ではない。未確認は未確認として残す。

### 過去チャットから復元した要求（日本時間の日付にまたがるものは期間）
| 時期・内容 | 復元したユーザー指示/合意 |
|---|---|
| 12/1–3 CIVITAS基本設計、18モデル、Codex | 物理数理世界→法則→事件→状態変更→歴史、原典旧repoは変更せず新repoを使用。全18モデルの基本接続と実動プロトタイプを先行し全1,767適合検証は最終目標として残す。世界体制や文明形成は成立条件から創発、直接付与しない。 |
| 12/4 GEO開発 | GEO-01–09全実装・検証・登録。実地理・地形、気候/土壌/資源/流域、交通、計算地域、統合。現代参照値と歴史状態の区別。 |
| 12/21–22 Civitas開発状況確認、開発継続 | 早期に季節労働/出稼ぎ・輸送隊、四半期/月次在庫、食料A/B/Cの腐敗と加工・保存。卸売だけに固定せずspot/bilateral/forward。身の丈に合う連続設備投資。住宅改修、住宅街の品質・低価格、大家の利益と評価。家系Tier1/2各12、履歴と生存者/資産の保存、Tier3保留。 |
| 12/22–23 Dawn/干ばつの実例と検証 | 文明化以前の生態系の自律的な動的平衡を基準とする。特定人口・生物の存続を強制せず、砂漠の正常な低生産と劣化を区別。植物から草食/肉食、腐肉食/分解/土壌へ閉じた循環。5年干ばつ、回復年数と土壌変化、移動/有限面積での絶滅。詳細は ROADMAP-DAWN の承認節と実験記録。 |
| 12/23 自然史の拡張 | 固定現代観測気候の実験と、現代地理から自然世界を自由に時間発展させる実験を両立。詳細457・外部陸・海洋の区画の水相・熱収支、洪水、地下水履歴、蒸発・降水・移流・地質循環。水・塩資源/長期地質は将来構想。 |
| 12/24 W3-GV/微生物/植生 | 先行W3-GV選定24を固定、局所微生物と既存水・植生モデルの整合。シベリア/豪州holdout、豪州過大の診断。ナイル・サハラ主開発→全球検証→457統合。観測取得と機構開発を並行し、粗い長期近似から段階的に解像度を上げる。 |
| 報告ルール 12/24 | 問題→対策→期待→実行結果、解決済みと残課題、実装とCI検証の区別、コミットとCI直接リンク、継続判断（可能/条件付きなら継続ボタン、CI待ち推奨ならCIリンク）。ロードマップ更新。 |

併せて過去の要件索引 `CIVITAS_requirements_index.csv` の冒頭を確認（DS-01-001〜009、永久ID・名称履歴・状態管理・内部時間・計算間隔・暦・関係データ、name_match/semantic_pending）。索引全件は今回未監査であり、正式な18モデル/1,767件の根拠は旧repoの承認レジストリ（references/source.json、develop c33b627c09d8c448132af504b7f183193d99a16f）。過去のユーザー指示と過去の助手提案は区別する。整理ラベル・優先ゲート・本記録は今回の編集上の決定であり、過去になかった仕様を承認済みに変更するものではない。

## 引継ぎ欠落・分散の対照台帳
| 領域 | 旧資料・既存資産 | 直近の master に不足していた点と復帰先 |
|---|---|---|
| 全体設計/GEO | ARCHITECTURE, references/source.json, world/DESIGN-DECISIONS.md, world/GEOGRAPHY.md, engine/SM01〜18-COVERAGE.md, codex/CHECKPOINT.md | 元の8フェーズだけではプロトタイプの実行状態と全仕様残が不明。恒久地理・観測/歴史分離・適応地域/交通・全18/Codex/1767を master 1–4/G で保持。 |
| 地域境界 | NILE-SAHARA-SCOPE.md, world/scenarios/nile-sahara-{scope,release}-v2.json, evaluation/nile-sahara-control-v1 | 457と全球24の意味は別。203中外部6は除外（元197はナイル80/サハラ117、216は19連結の診断）。457包含260、1連結。旧経済20年対照・旧300年自然史を隔離。N0。 |
| W3水・閉鎖流域・洪水 | ROADMAP-DAWN 承認 Nested global water and energy 節、water-compartment-intervention, basin-network, floodplain-cycle, real-regional-ground, rain-network, compare-history-y6, wet-history map | 局所微生物の乾燥試験で代替されかけた。局所土壌/表面/地下水/湖/蒸散/降水、外部陸・海洋、上流ナイル境界、流域経路、洪水/サハラ湖/湿潤記憶、地下水水頭・毛管上昇、浸透/攪乱/回復/地形侵食, 熱・大気連成をN2/N5に復帰。 |
| 自然史の選択肢 | ROADMAP-DAWN Coupled ecology, soil and climate extension | 固定現代気候（基準/校正）と動的結合気候（人間なし）。降水の外部供給と再循環の二重計上禁止。緯度/季節日射、熱容量、海洋熱慣性、潜熱/放射/循環、既存保存台帳。N2/N5。 |
| 植物 | W3-43, plant-competition-real.mjs, real-regional-root/cnp/seasonal, global-water-budget-screen, root/vegetation/seed bank workflows | 既存5植物群、根吸水・種子/休眠/貯水・腐植・CNP、日射・光競争、根のコスト、成長/枯死、複数平衡。観測との比較や豪州問題は未解決。粗視化N1→N2→N3、Level 0–4で解像度向上。 |
| W3-48/49/50 CNP・気体 | decomposer-cycle, plant-decomposer, coupled-*, nitrogen-species, nitrifiers, phosphorus, oxygen*, atmosphere*, fixation*, rhizosphere-exchange-test 等 | 根圏/菌根・根の炭素供給、資源交換に必ず費用、複数株/化学種、酸素・N2/CO2/Ar・有限大気、リン鉱物/化学種、地下域・土壌/水化学、ガス/水/エネルギー収支。N3。 |
| W3-M01–09 | microbial-habitat/refugia/transport/eps, rhizosphere, global-biocrust, rock-redox/anaerobic/recycling | M01維持・休眠/分解、M02深部生息域、M03微生物・溶質移動、M04 EPS/土壌保水・浸透、M05根圏/菌根、M06biocrust、M07岩石・低エネルギー/Fe/S/H2、M08動物宿主（保留）、M09 457実装。統合部品の範囲は異なる。 |
| 動物・腐肉食・ detritus | ROADMAP-DAWN DC001–008、DC009h-7d-4*、evaluation/dawn-parameter-lab-v1/README.md、scavenger-*, herbivore-*, predator-* | 植生/微生物に集中して動物再導入が追跡されていなかった。草食/肉食/魚、死骸/落葉/糞、分解、低密度遭遇、有限個体絶滅・乾燥・移動・捕食者/被食者の変動、木質/根/種子を含む植物からのエネルギー・N/P収支をN4へ。 |
| 人類・前文明 | ROADMAP-DAWN DC009a–h, h-2〜h-7j, i/j, DC010–011 | 人間の食料・水・労働、狩猟/採集/魚、腐敗、負傷・死亡・出生、探索と私的知識、遠征・帰途コスト、現地解体→肉/皮/骨/角、乾燥→重量/腐敗低減、道具摩耗・設備の連続量、兼業/分業・比較。人間生態系への再接続 H1。農業・牧畜・余剰・財産・交換・税/治安 H2/3。 |
| 労働・経済・物流 | ROADMAP-NILE-SAHARA NS004–019, NILE-SAHARA-SECTOR-*.md, ROADMAP-269-404 A〜B | 生産と販売、在庫・時間・労働を同じ台帳で、価格/資金・出稼ぎ・運搬費・臨時隊・倉庫・投資・保守。需要に合わせた連続設備、遠隔地商人・地域間輸送費、食料A（鮮魚肉）/B（穀物）/C（保存食）例、作物/食料原料・塩/加工・腐敗。スポット/相対/長期契約（10年は会話上の例、固定要件にしない）。住宅性能・賃貸・区画・雇用。C1。 |
| 家系・資産・企業・金融・政治 | NS020–028, ROADMAP-269-404 C〜I, codex/CHECKPOINT.md | 家系Tier1 12家、Tier2 12家、Watchlist・Tier3なし、昇降格と引継ぎ・永久ID/財産保全（運用値は暫定）。個人商人・信用・企業・市場形成、税・政府要請・基金・公共財政、社会的使命、長期契約と世代継承プロジェクト、文化遺産/観光・党派・国家興亡。C2。 |
| 最終457/全球実装と公開 | ROADMAP-NILE-SAHARA NS029–036、ROADMAP-269-404、既存prototype/browser/Pages、WORK-INSTRUCTIONS | 地図＋時刻操作、因果・履歴表示、状態保存・再始動、長期run・性能、モバイルUI。C3/G。既存動作する全球プロトタイプと457経済対照を退行させない。 |
| 長期将来構想 | ROADMAP-DAWN Future research ideas, W3-13 portability | 工業/農業/地下水/含有水輸送の物理台帳、溶塩・岩塩、約1億年地質モデルで資源生成（鉱物・石油・石炭）、火星等の地形適用。別研究系列、現在の主開発の前提にしない。 |
| 開発方法 | 12/24会話、ROADMAP履歴 | Level 0年平均・解析的近似→年連成→季節→日→適応積分。初めから細部完成を待たず数百年蓄積を検討。観測系列を並行。保存/収束/実測・公開をそれぞれ明示。 |

## 今回GitHubでジョブ結果を再確認した代表CI
実行日時は各リンクのrun。これは以前の実装に対する成功であり、新しい粗視化モデル・全連成が検証されたという意味ではない。

| CI | 結果と対象 | 残る限界 |
|---|---|---|
| [51549594631](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51549594631) | success、観測監査（人工画素、MOD17デコード、6主開発のCMR） | 実観測0。HDF本体なし、credentialConfigured=false。 |
| [51548253815](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51548253815) | success、全球24 Audit、先行失敗51547276201をf548c30で在庫制約・診断修正 | 過大植生未解決。履歴記録384刻み/年 turnover 豪州 .0143117164 / アマゾン .0119506748 =119.76%、最大水/CNP保存誤差7.64e-14。モデル量であって観測値ではない。 |
| [51548714689](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51548714689) | success、実457由来のナイル6既存CNP連成基準 | 岩石代謝・複数微生物の新モデルとの接続未実施。 |
| [51545340799](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51545340799) | success、岩石微生物水分活性・乾燥/再給水局所試験 | awは境界条件で土壌水分活性の変換未校正。新モデル未統合。 |
| [51533362727](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51533362727) | success、既存実地理地下水 | 地下水/毛管上昇等の校正・統合は未完。 |
| [51336182303](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51336182303) | success、既存457湿潤履歴6年継続 | 過去のモデルでの継続性、新しい生態系の自然史ではない。 |
| [51441929038](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51441929038) | success、既存457五植物群 | 生物量観測校正・複数微生物/動物/気候との連成未完。 |

過去の記録から確認したが今回ジョブを再取得していない証跡（詳細は凍結元のROADMAP/ROADMAP-DAWN）：閉鎖H2循環 [51544947405](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51544947405)、水制限・刻み収束 [51545106488](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51545106488)、全球水 [51541917548](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51541917548)、biocrust適応積分 [51544239447](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51544239447)。全球旧100年・年50/100再開の成功記録 [48220547021](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/48220547021) はcodex/CHECKPOINTにある（銀行・企業ゼロの創発問題が残る）。Dawn旧300年×457、ナイル創始100（DC008）、DC009h-5の各CI/Pages、NS003の旧20年対照は各詳細文書で追跡。現在のCIの成功から古いモデル以外の完成を推定しない。

### 最新観測CIのログで確認した実データ取得の状態
対象6すべてがCMR metadata-onlyで、計5固有granule。
- hex:26948,26701 → h20v05 (G2600833912-LPCLOUD)
- hex:26433 → h20v06 (G2600833850-LPCLOUD)
- hex:95736 → h18v06 (G2600833925-LPCLOUD)
- hex:25515 → h19v06 (G2600833811-LPCLOUD)
- hex:26432 → h21v06 (G2600833826-LPCLOUD) とh20v06
NASA LP DAACの保護HDF URLが返ったが認証未設定のためダウンロード/画素比較は未実施。ログの人工半端画素/符号付きNPP/nodata/水域除外テストは成功。NPP raw -30000..32700 ×0.0001 kg C/m²/year、製品QC 0..100。砂漠fillをゼロと見なさない。LAIの年比較は日数加重、AGBは地上木質炭素（乾燥Mg/ha×0.1×暫定炭素率0.47）として全植物Cと区別。QC・抽出面積/有効割合（暫定80%）・被覆・年・陸域scopeを明示。観測値のないところでモデルの想定を実観測に換えない。

## 再開時の具体的な接続先と障害
- 主開発6: `evaluation/dawn-parameter-lab-v1/plant-competition-real.mjs` のnile-sampleモード、実457のnormal-history-y4-checkpoint.json、既存 `rainNetworkStep` と `coupledNutrientStep` から再利用。W3-GV代表との重複2のみは設計上別の役割。IDs変更禁止。
- 全球24: `global-validation-sample.mjs`, `global-water-budget-screen.mjs`, `global-biocrust-{screen,refinement,benchmark}.mjs`。holdoutの係数は事前固定。豪州の炭素過大を「CI通過」で解消扱いしない。観測値なしの現段階では相対的なモデル問題。
- 既存457 CNPは kg element/m²、年刻み等、新rocks系は mol/m² と日。化学種、分子量、面積、時刻、CO2境界・水/熱/電子供与体・受容体の変換と同時制約を定義してから一つの台帳に統合。直接足さない。既存5植物群や根の深さ・養分競争、種子・休眠を破棄しない。
- W3-48の地域グラフ履歴: 457ノード、1,255辺、飽和パルスで伝導可能だが河川ルーティングは未実施。流域・岩石組成の欠測がある。旧初期地下水を実測または自然史の成果と誤認しない。W3-42g/hの初期在庫差（毛管移動約86.75万/78.18億 m³）はモデル上の仮定に依存。
- 環境境界は固定気候/動的気候の二方式。5年間のゼロ水供給の既存極端対照を保持、降水ゼロ・半減とナイル上流境界・既存水ストックを混同しない。水系の有限ドナー、N/P在庫、種間資源競合、潜熱、太陽外部/化学エネルギーを計上。詳細過程はLevel 0の仮定として明示し、保存を犠牲にせず後で精密化する。
- 旧Dawnの初期100人は暫定集約単位。自然系を更新してからの基準人口・狩猟・食料・運搬・労働への物理換算を再検証。既存食材区分と設備能力は数値契約を吟味。広いモデルでの平衡は強制しない。
- 旧経済NS004/005は隔離fixture中心、実季節・市場・全資源の同時予約や年度統合に残りあり。地域全体で実際の賃金、移動、帰還、供給、資産・企業の利益を確かめる。ROADMAP-269-404は詳細提案を残し、未実装と既存コードの再監査後に再開。
- 原典1,767件の世界法則・数理モデル・データ層・履歴/Observerを全部実現できたとは判定しない。旧仕様は変更しない。

## 永続的な引継ぎルール
ROADMAP.mdを最初に読む。そこから分野別詳細ROADMAPと今回の監査を読み、HEAD・CI・関連checkpointを照合する。過去の「CI待ち」表記は歴史記録として残っていても、後続の結果が最新ならそれを採用する。各作業後、完了させた項目の範囲、残る不具合・保留・次ゲート、証跡リンクをmasterまたは詳細文書に追記。大きな方針転換や見落としを補う際はここに根拠と変更履歴を記す。実行モデルの変更時は従来のCI/Pages確認を維持。文書更新のみで全機能完了・CI/Pages公開としない。

【12/24時点の次工程・履歴】次回の実装開始は **N1 Level 0植生の粗い長期蓄積モデル**。6タイルから、全球24・holdout比較、既存457へ段階的に広げる。観測の取得は並行し、未実装の水・気候・土壌・微生物・動物・人類・経済を別の領域として残す。新しいチャットでも優先順位を復元できるようにする。


## 2026-12-25 継続性の差分監査
対象main [bc8cd2e](https://github.com/gohamanojapan-afk/civitas-world/commit/bc8cd2e7e8c0825de31f00b31ddf0320c1eeaae0)、再帰tree 1,742エントリ（truncated=false）、最新30コミット・直近25 Runs、既存WORK-INSTRUCTIONS/ROADMAP/ROADMAP-DAWN/ROADMAP-NILE-SAHARA/ROADMAP-269-404/ROADMAP-HANDOFF/DEVELOPMENT-KNOWLEDGE、原典参照/設計/分野別checkpointを照合。既存の全履歴は保持。過去チャットは検索で取得できた部分のみ照合し、全文や1,767件の意味監査を実施したとはしない。旧repoへの変更なし。

| 発見した欠落・不整合 | 対応・根拠 |
|---|---|
| README/旧引継ぎのN1再開指示、巨大WORK-CHECKPOINTのDC009h-7d-4c-2、engine/codexの旧統合進捗が混在。 | 最新はN4/U4 ECO-MOVE-02。小型 [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md) を新設して現行の再開位置を集約、旧分野別台帳は削除せず履歴扱い。READMEと指示書に入口を明記。 |
| 最新非対称実験は文書上pendingのまま。 | [CI 51686168136](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686168136) 12/12成功を全job/logで確認。実装64b4081→旧HEADはROADMAP/ナレッジのみ。条件・全12年次生体量・費用・残差・時間を [原データ](evaluation/dawn-parameter-lab-v1/results/local-drought-asymmetric-51686168136.json) として保存。Pages直前HEAD [51686199598](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51686199598) 成功。 |
| 干ばつ耐性の一般化、移動方式選択・予算の記録が長い履歴に埋没。 | 動物移動のシンプル/詳細双方向比較、CNP/備蓄/費用/真のゼロ再定着、鉱物分割/干ばつ、自然回復・無強制、計算1.5x/2x停止の過去指示は既存WORK-INSTRUCTIONS/ROADMAP/ROADMAP-DAWNに確認。水総量保存と干ばつ後非resetの区別を運用指示に明記。 |
| 400字以内と継続ボタン、毎段階の記録先・引継ぎ漏れ防止が未明文化。 | WORK-INSTRUCTIONSの冒頭に今回のユーザー指示を反映。AGENTS.mdとREADMEから状態・原典・開発命令へ。CI/Pagesの既存ゲートは維持。 |
| 既存の自然史→人類→経済/政治→全球、将来の水/地質/他惑星等が再開時に消え得る。 | 12/24対照台帳と全詳細ROADMAPを温存し、現行stateの未解決/保留カテゴリから辿れるようにした。旧全体ロードマップ・457/24/holdoutと旧対照を変更しない。 |

最新再開は非対称固定物理形状の収束診断。設計判断: 現行運用の短い状態ファイルと履歴台帳を分け、自己コミットのSHA/runは作成後に確定させる。固定offsetの次実験は今回立案した手順で未実装・未検証、既存のユーザー承認や現実校正を意味しない。記憶にない過去チャット内容を補完したふりをせず、後日追加証拠が出れば履歴・状態に追記する。今回モデル・係数・実地理・対照・公開ゲーム変更なし。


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
