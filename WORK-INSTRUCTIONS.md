# 開発指示

## 2026-12-30 7パーツ実施順の自由化（ユーザー承認・現行）
7パーツの分類番号は固定識別子であり着手順ではない。ユーザーが順序を選び、必要に応じて途中で他パーツへ切替可能。各パーツ内の7→19→37→61→91の段階順、前段の合格・議論ゲート、既存依存/承認・保存則・回帰・CIは維持。独立fixtureで他パーツの完成を待たないが、実出力による接続完了を主張しない。現行はWAR先行、GEOその他は未着手。詳細 [P2-WAR-01監査・議論資料](roadmap-history/2026-12-30-p2-war-01-audit.md)。

## 2026-12-30 第二段階・7パーツ段階検証（ユーザー承認、現行）
[詳細ロードマップ](roadmap-history/2026-12-30-seven-part-integration-roadmap.md)を優先する。各パーツの独立fixture・合格条件を用い7→19→37→61→91を段階検証。各パーツ開始時および各規模拡張前は独立した問題抽出・ユーザー議論カードとし、抽出理由・既存根拠・影響・対策候補を記録して一旦終了、ユーザー合意後に次の実装/検証へ進む。単独検証Aの84カードは基本分母（追加可）。接続B・全体統合Cは別判定。未接続や必須条件不合格は停止し、旧対照・モデル・承認済み契約を維持。今回のユーザー承認は方針のみで数理変更の承認ではない。既存V1/V2/V3/VD、予算・保存則・CI/公開、短報告規則を維持。旧第一段階限定の修正禁止は第一段階の歴史的適用範囲、廃棄せず保存。

## 2026-12-30 WAR 第一段階限定：動作点検優先（ユーザー承認）
[現行32子工程](roadmap-history/2026-12-30-war-visual-first-roadmap.md)では、合格を得るために既存機能を修正したり未実装機能を追加したりしない。可視化・実験初期条件・最小実験接続のみ許容。必須検証失敗や未接続は記録し、試験を停止して独立した次工程を点検する（不合格を合格とは扱わない）。修正は第二・第三段階へ延期。全32カードの現状把握が終了条件。一般の一回一目的・予算・保存則・正式記録・CI規則は維持。


## 2026-12-30 一回一目的・最小実装・早期終了（ユーザー承認）

- 一回一目的：着手時に今回の目的と最小の合格条件を一つ定める。複数目的、長時間の推論が予想される場合は工程を先に細分化する。工程数の増加を許容し、一回の負荷を優先して下げる。
- 最小実装：目的達成に必要な変更だけを行い、既存機能・数理モデルを再利用する。既存数理モデルの変更は別途承認を要する。
- 過度な精緻化の禁止：未要求の精度向上、一般化、最適化、リファクタリング、将来機能、網羅的な資料再読・比較探索を加えない。周辺課題は影響と再検討条件を記録して保留し、当該工程を脱線させない。
- 正常終了：最小合格条件、必須の局所検証・保存則等（該当する場合）、関連回帰試験、正式記録、コミット、CI状態確認を満たした時点で終了する。CI未完了は未検証として明示し、既存の継続判定基準に従う。追加目的に着手しない。
- 早期停止：必須検証の失敗、未解決の契約・保存則、計算予算超過、想定外の大規模化があれば、合格扱いにせず再現情報と残課題を記録し、独立工程に分割する。既存の検証・停止基準を緩和しない。
- 通常は短い推論と局所参照で進め、より深い推論は必須の判断・障害解決に限る。目的を達成した後に完全性のためだけの追加調査を行わない。


## 2026-12-30 局所開発優先・段階別資料参照（ユーザー承認・現行）
目的：目の前の工程の完成を優先し、毎回同じ長文資料や無関係モデルを精読して思考資源を消費しない。GitHub mainを唯一の正式記録とする原則を維持し、従来の再開時一律精読規則は以下の段階別参照に置換する（履歴は保存）。
- 通常の小工程（V1）：AGENTS.md、DEVELOPMENT-STATE.md先頭の現行再開位置、WORK-INSTRUCTIONS.mdの本節、最新main HEADと対象/直前工程CI、直接関係するソース・試験・凍結条件のみ確認。ROADMAP-INSTANT/ROADMAP等は現行カードの必要な範囲だけ参照し、状態ファイルに十分な情報があれば重複読込み不要。引継ぎ・ナレッジ・過去の長文記録・他モデルは必要な箇所に限定する。
- 親工程切替・関連機能の統合（V2）：該当ロードマップ、設計契約、依存コード、保留課題、関連回帰を確認。独立研究（V3）、全体監査、物理契約の矛盾時のみ必要な広範囲を調査する。異常（VD）は最小再現から対象を拡大。新数理機構の追加・変更時は既存資産の対象語検索と候補ソースの確認を維持し、索引全体の精読は不要。
- 思考量は通常の既定を即時相当とし、中等度以上は新設計・複数機構の不明な接続・原因不明の不具合等で必要なときに限る。高い思考量を利用する場合も同じ資料を漫然と精読せず、現行タスクに集中する。周辺課題はID・影響・再検討条件を保存し、保存則違反・構造的矛盾・比較無効化など当該工程の阻害要因のみ即時対処。
- 省略しない：承認範囲、保存則・非負性等の必須検証、事前計算予算と停止基準、対象CI・必要な公開確認、既存モデル/係数/対照維持、正式記録とコミット、適用範囲・保留事項の明記。資料参照の省力化は検証省略や未確認を合格扱いする根拠ではない。現行再開位置に必要なリンクを集約し、歴史的な精読規則より本節を優先する。

## 2026-12-30 開発運用更新・U1 CI確定（最新）
ユーザー明示承認で局所開発優先・段階別資料参照・思考量節約を [WORK-INSTRUCTIONS.md](WORK-INSTRUCTIONS.md) と [AGENTS.md](AGENTS.md) に反映。基準main [8dac04b](https://github.com/gohamanojapan-afk/civitas-world/commit/8dac04b5bd8246eaace7b5c366e24819626ed79c) のpush CI全16成功（U1専用[52655847824](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52655847824)、数理[52655847812](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52655847812)、索引[52655847901](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52655847901)）。U1局所V1/CI済。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、追加U1/6完了。次はU2 停戦状態と共通名簿の同期（U1来歴/時刻、既存停戦・共通名簿の直接接続契約、V1）。既存 [U1コード](codex/src/independent-war-event-clock.mjs)、[U1結果](evaluation/independent-war-event-clock/result.json)、[停戦同期](codex/src/independent-war-pause-sync.mjs)、[共通名簿](codex/src/independent-war-shared-return.mjs)、[U計画](roadmap-history/2026-12-29-war07-continuation-design.md) を必要範囲で参照。U3〜U6/全体統合V2の保留維持。今回文書のみ、数理モデル・係数・試験・対照・本体変更なし、新規実験/Pagesなし。文書CIはpush後確認。以下は履歴。

## 2026-12-30 WAR-07h U1/6 イベント来歴・共通時刻 V1（最新工程）
ユーザー追加計画採用・U1実装明示承認。基準main [97c5039](https://github.com/gohamanojapan-afk/civitas-world/commit/97c503936dbc9a6ab11fa465839f4670ba6c8bf7) の文書CI全4成功（索引[52652998441](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52652998441)、化学52652998391/52652998449/52652998499）。T3専用52650709522成功も確認。検索「イベント来歴・共通時刻・予約」：T2/T3 WarSharedReturnを正本の時刻/戦状態/帰還管理として直接再利用、S1/S2/07gを変更しない。独立WarEventClockは信頼済み外部確定イベントをIDで取得し、戦ID・現在日・eventId・sourceId・終戦確定結果を照合して既存処理を呼ぶ。成功後のみ来歴を記録、重複・別戦混同・時刻不一致・不正経路を拒否。時計や人口/予約の複製なし。既存年度境界先行を維持。同時刻の未確定優先順位は新設せず呼出側の明示順序、競合する確定イベントの優先順位は保留。外部の真実性は信頼済み読取り専用resolverの責任、認証・外部直接書込み・復元・停戦状態同期は未接続。
V1予算1/1.5/2秒、代表4条件全合格、最終0.261秒、再実行0.165秒バイト一致、人口/予約/所属残差各0、旧T2/T3 JSONバイト一致。基準25入力blob一致。[U1詳細](evaluation/independent-war-event-clock/README.md)・[結果](evaluation/independent-war-event-clock/result.json)。局所V1条件付き合格、新CI未確認、全統合V2未採用。既存数理モデル/係数/旧試験/対照/本体不変、Pages公開変更なし。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、U1/6局所V1済（CI待ち）。次はU1専用CI成功後U2停戦状態と共通名簿の接続契約/V1、U3〜U6および既存保留課題維持。以下は履歴。

## 2026-12-30 WAR-07h T3結果確定・残課題レビュー（最新工程）
基準main [62eb5a2](https://github.com/gohamanojapan-afk/civitas-world/commit/62eb5a2fbad6a35092dc2b4f8abec1bc7fa610a7) のpush CI全12成功（T3専用[52650709522](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52650709522)、索引[52650709529](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52650709529)、T2 52650709707、S3 52650709531、R3 52650709550、R2 52650709649、S2 52650709667、S1 52650709551、旧統合52650709611、化学52650709526/52650709586/52650709632）。T1〜T3の限定共通名簿・帰還接続は検証済、S3-L01解決。全統合V2は保留。今回ソース照合と計画のみ、実装・新規実験・数理式/係数/旧対照の変更なし。
残課題を依存順に6小工程（仮称U、分母暫定、0/6実装）へ分割提案：U1 イベント来歴と共通時刻の接続契約および局所V1、U2 停戦状態と共通名簿の接続V1、U3 07f年度処理と継戦貢納省略・確定済み追加隊の単一台帳接続V1、U4 地理スナップショット更新契約、U5 年度途中の状態保存・復元契約、U6 全体統合V2と旧回帰・採否。U4/U5は契約合意後のみ必要最小限の独立実装/V1、未確定の経済・地理・復元仕様は推測せず停止。U1〜U3は先行して相互依存を解き、U4/U5は保存則・再現性を損なわない契約を整理する。詳細は[WAR-07設計記録](roadmap-history/2026-12-29-war07-continuation-design.md)。全統合ゲートは残課題の解決またはユーザーが明示承認した適用範囲限定を要する。V3/本体/資源経済は別承認。親WAR分母未確定、子07 7/10、孫07h 8/8暫定、T3/3専用CI済、追加U 0/6暫定。次はユーザーの追加計画承認後U1契約を確定して着手。文書CIはpush後確認。Pages変更なし。以下は履歴。

## 2026-12-30 WAR-07h T3/3 共通名簿・帰還 V2（最新工程）
基準main [f2b4402](https://github.com/gohamanojapan-afk/civitas-world/commit/f2b44026301605d8f4db7ff10eca59a49b944f6c) のpush CI全14成功（T2専用[52608361682](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52608361682)、数理52608361620、Codex52608361969、索引52608361723）。T1/T2の既存S1/S2/07g正本とR2帰還計画を再利用。今回は新規試験・CI・記録のみ、既存数理モデル/係数/旧試験/対照/本体不変。予算1/1.5/2秒、旧核10/15/20秒。V2 4条件（同年度S3-L01再現の回復、年境界と2戦同日帰還、同郷追加隊の最後の帰還と新戦登録、不正境界/終戦イベント拒否）合格。0.312秒、再実行0.220秒・バイト一致、人口/予約集合/所属対応残差各0。旧19試験群合格（JSON15一致、旧核62/98/123確認、最大人口残差1.137e-13、主権8/8）。旧S3の制限再現も保持。詳細 [T3](evaluation/independent-war-shared-return-v2/README.md)・[結果](evaluation/independent-war-shared-return-v2/result.json)。
採否: S3-L01は新接続に限り解決、局所統合V2条件付き採用を推奨。全統合V2未採用。保留T3-L01: 複数戦イベント真正性/順序、停戦位置、T3-L02: 07f継戦貢納省略と追加隊自動接続、T3-L03: 年度途中復元・地理スナップショット更新。V3/本体/資源経済は未承認。独立試験のみ、Pages変更なし。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、T3/3局所V2検証済・新CI未確認、全WAR完成0/10。次はT3専用CIを確認し、残課題の優先順位と全統合ゲートへの追加工程をユーザーとレビュー。以下は履歴。

## 2026-12-30 WAR-07h T2/3 共通名簿・帰還接続 V1（最新工程）
ユーザー明示採用のT1契約を実装。基準main [a1d4b95](https://github.com/gohamanojapan-afk/civitas-world/commit/a1d4b9517dc24ed7bca23618cad446639318268f) の文書push CI全4成功（索引[52607482105](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52607482105)、化学52607482244/52607482050/52607482142）。S1、S2、R2の既存機構を再利用。WarSharedReturn独立接続：S1 bindingsと07g人口正本の結合から戦別名簿/予約導出、別戦新規登録後も旧戦帰還継続。S1/S2の同一liveインスタンス照合、既存R2経路計画の純粋関数planReturn抽出・共有、既存S1.returnHome、S2.rollover、07e.evaluateRealignmentを使用。終戦イベント/戦状態/帰還予定のみ別保持し、到着バッチの事前検査、年境界先行、同郷最終帰還で解放、終戦後追加拒否、年度履歴保存。旧R2 API/旧試験・既存数理式・係数・凍結対照は保持。S2の同値別台帳受理を参照同一性確認へ変更（接続契約のみ）。
V1事前予算1/1.5/2秒、代表5条件合格、0.256秒、再実行0.170秒・バイト一致、人口/予約集合/所属対応残差各0、既存5試験（S1/S2/R2/07g/S3）JSONバイト一致。新戦継続・旧戦最終帰還を確認。数理モデル本体の変更なし。詳細 [T2](evaluation/independent-war-shared-return/README.md)・[結果](evaluation/independent-war-shared-return/result.json)。限定：新規の年初接続を前提、復元や任意の外部直接書込みは対象外、追加は境界時の外部確定入力、地理の自動更新・継戦貢納省略・停戦位置・複合イベント真正性/順序・本体/資源経済等の既存保留を維持。V1だけで全統合V2採用をしない。新CI待ち。独立研究コードのみ、公開ゲーム変更・Pages公開なし。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、T2/3実装・局所検証済（CI未確認）。次はT2 CI確認後T3/3統合V2、S3旧再現の新接続検証・既存16回帰・採否/残課題整理。以下は履歴。


## 2026-12-30 WAR-07h T1/3 共通部隊名簿・帰還接続設計（最新工程）
ユーザー明示指示によりT1設計・記録のみ。基準main [fc71eca](https://github.com/gohamanojapan-afk/civitas-world/commit/fc71ecaa8dce31b119cbf27c6989104ea4a8d8cb) のpush CI全10成功（S3専用[52606368256](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52606368256)、R3 52606368141、R2 52606368220、S2 52606368194、S1 52606368201、旧統合52606368299、索引52606368163、化学52606368104/52606368127/52606368372）。S3-L01の原因は旧R2が初期の部隊名簿と予約を複製保持し、S2の新規登録を参照できないこと。既存07g人口台帳＋S1 bindingsを唯一の部隊・戦ID正本とし、戦別名簿・未帰還状態・有効予約は都度導出する案を推奨。終戦状態・確定帰還イベントのみ別管理し、帰還の前後で人口と予約の同一live台帳を参照する。旧R2の帰還計画・旅程関数・鞍替え・S2年度履歴を再利用、既存数理モデル・係数・旧試験・対照は不変。詳しい契約、代替案、検証条件、保留は [WAR-07 詳細設計](roadmap-history/2026-12-29-war07-continuation-design.md) のT1章。T1は設計文書のみ、実装・V1/V2新規検証なし、今回文書CI未確認。全統合ゲート保留、V3/本体/公開未実施。親WAR分母未確定、子07 7/10、孫07h 8/8暫定、追加T1/3設計済（T総3枚暫定）、S3/3局所V2とCI済、全WAR完成0/10。次はT1文書CI確認とユーザーのT2実装承認後に限り接続実装・V1。T3は統合V2と採否。以下は履歴。


## 2026-12-30 WAR-07h S3/3 共通予約台帳の独立V2再検証（最新工程）
基準main 796062ec1d196117f710042b12177ea333e5184b、S2専用[52538587776](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52538587776)を含むpush CI12件成功（S1回帰52538587728、R3回帰52538587826、数値52538587679、Codex52538588157）。既存S1/S2/R2/07b/07gを直接再利用。新規試験・記録・CIのみ、既存数理モデル・係数・旧試験・対照・公開ゲーム不変。事前予算1/1.5/2秒/試験、旧核10/15/20秒。V2代表4条件（同年度部分解除→新戦登録、帰還中の年越し、同郷追加隊最後の帰還、失敗原子性/年度履歴）実測0.342秒、再実行0.184秒・バイト一致、人口残差0・予約集合残差0。既存16試験群合格（12 JSON一致、旧核62/98/123確認、最大人口残差1.137e-13、主権8/8）。51入力ファイルのblob一致。詳細 [S3](evaluation/independent-war-reservation-v2/README.md)・[結果](evaluation/independent-war-reservation-v2/result.json)。
採否：共通予約の局所V2条件付き合格。旧07bの同年度古い予約による拒否をS2経由で回避、旧07fの年越し予約復活なし、帰還中予約維持、他戦予約維持。重大な残課題S3-L01：R2から同年度個別解除→S2で新戦の部隊登録成功後、旧R2.advanceToが新部隊を名簿外と判定し未帰還旧隊の処理を拒否（状態不変）。R2名簿・旧ロックとS1/S2の単一正本への接続は未完。07f追加隊/継戦貢納省略・地理/年度途中復元・同一live人口同一性検証・複数戦イベント真正性/順序などは保留。追加隊は試験側で明示登録、終戦/経路等は外部確定入力。全統合V2ゲート保留、V3/本体未承認。次はS3専用CI確認後、共通名簿へのR2帰還イベント接続契約をユーザーとレビューし、追加工程の採否を決める。親WAR総数未確定、子07 7/10、孫07h 8/8暫定、S3/3局所検証済・新CI待ち、全WAR完成0/10。以下は履歴。


## 2026-12-29 WAR-07h S2/3 共通予約・年度接続（最新工程）
基準main f4757c9943869252718bcb723c289df28e2c2c4f S1専用52537946951成功、他CI確認時10/11成功・数値実行中。独立WarReservationYearを追加。既存07b候補/順序/容量検証を毎回新しい検証用台帳で再利用し、実予約はS1のみ、年度内開始履歴は独立保持。新戦の全配分・部隊ID・SM・予約を事前検査後にS1で出征、年越しは人口年度のみ進め、履歴リセット、予約はlive未帰還から導出。帰還はS1経由。既存モデル・試験・係数不変。暫定：年度内地理スナップショット固定、各集落1初期部隊、既存戦IDはS1 bindingsから復元、年度途中の履歴復元未対応。旧R2経路/終戦イベント・07f追加隊/継戦スキップの自動接続は未実施、S3で接続契約検証し残課題分類（全統合ゲート保留）。V1代表4条件、予算1/1.5/2秒、人口残差0期待。ローカル実行なし、expected.jsonは期待値、専用CI待ち。親総数未確定、子07 7/10、孫07h 8/8暫定、S2/3実装、次S3はCI確認後。


## 2026-12-29 WAR-07h S1/3 共通動員予約台帳（最新工程）
基準main 9a3e9f661e053f82344dd6ac418d30189ea4616b の設計記録CI全4成功（52536338955/52536338929/52536338882/52536338765）。既存07g WarPopulationLedgerとR2の帰還・同郷ロック契約を再利用。独立WarReservationLedgerは部隊ID→戦IDの対応を保持し、live人口台帳の未帰還部隊から集落予約を導出する（重複した可変ロックを作らない）。同戦別隊許可、他戦拒否、同郷最後の帰還で解除、他戦維持、重複帰還拒否。既存人口の出征・帰還処理を呼び出す。復元時は全活動隊の対応必須。帰還イベントは外部で確定しreturning状態のみ受理。S1は独立層、旧07b/07f/R2接続・年境界・新戦の年度制限はS2、V2はS3。既存数理モデル・係数・試験不変。
V1予算1秒/1.5診断/2停止、代表4条件、人口残差0を期待し、既存07g回帰もCIで確認する。今回ローカル実行未実施、期待値ファイルは実測ではない。専用CI成功まで検証未完了。詳細 evaluation/independent-war-reservation/README.md。外部イベント真正性・複数戦統合等の既存保留維持。親WAR分母未確定、子07位置7/10、孫07h位置8/8暫定、S1/3実装、統合保留。次はS1 CI確認後S2。


## 2026-12-29 WAR-07h 共通動員予約台帳 採用・実装計画（最新工程）
ユーザー明示採用。基準main 6f8de35bcfac3c99e2e711460fba7e794a8196f0、R3 CI全7成功（専用52535753382）。R3で再現した同年度個別解除不能・年越し時の古い予約復活を解消する。共通予約台帳を唯一の有効予約正本とし、出征時登録、同郷の当該戦全部隊帰還後解除、年越しは有効予約のみ維持、新規開戦は正本参照。上位宗主国の年度内開戦制限は別の履歴として維持し、解除で消さない。同一戦追加隊は別ID、固定SM、人口台帳を再利用。旧07b/07f/R2の予約は独立接続で参照・同期し、競合時は正本を優先する設計。原子的登録・失敗時無変更・他戦予約維持を検証。既存数理モデル、係数、既存試験は変更しない。
実装計画（暫定3カード）：S1/3 共通予約台帳・個別帰還解除、V1代表3〜5条件（同郷複数隊、二重予約、他戦保持、重複帰還）。S2/3 年境界・新戦登録接続、V1（帰還済み予約非復活、帰還中維持、年度開戦制限維持、同時刻順序は既存年境界先行）。S3/3 R3再現ケースのV2再検証・既存回帰、人口/予約残差0、古い予約による拒否解消を確認。各V1予算1秒/1.5診断/2停止を暫定とし、実行前に確認。V2予算は実行前に設定。未解決契約は停止・記録し、外部イベント真正性、複数戦・同時受諾順、混合SM戦闘、経済資源、本体統合等の既存保留を維持。V3なし。
現行再開位置 S1/3。設計採用・計画のみ、実装/検証未実施。親WAR分母未確定、子07位置7/10、孫07h位置8/8暫定、R1〜R3完了、S0/3実装済、全統合ゲート保留、全WAR完成0/10。以下は履歴。


## 2026-12-29 WAR-07h追加工程 R3/3 独立統合V2再検証（最新工程）
基準main [b226768](https://github.com/gohamanojapan-afk/civitas-world/commit/b226768ce4c5f101e14cce41dbab7e587ca8b50c) のR2専用[52532457794](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52532457794)、R1 52532457796、旧統合52532457703、索引52532457922、Codex52532457756、数値52532457650、化学52532457742/52532457649/52532457768 全9成功。既存WAR資産を再利用し、数理モデル・対照・既存試験は一切変更しない。R3は検証・記録・CIのみ。事前予算1/1.5/2秒（旧核10/15/20秒）、V2代表4条件と既存14試験群合格（再現された不具合を含む期待値確認）、新V2 0.290秒、10結果バイト一致、旧核62/98/123確認、主権8/8。人口・予約残差0（旧核最大人口残差1.137e-13）。
[詳細](evaluation/independent-war-integration-r3/README.md) [結果](evaluation/independent-war-integration-r3/result.json) [試験](scripts/test-independent-war-integration-r3.mjs)。L01はR1契約内で解消：365日年越し→別隊8人・固定SM→367日評価35→子従属領域拡張→総宗主国受諾→367/369/371日帰還→同郷96・予約解放→新年度新戦予約可。帰還前鞍替え拒否、全帰還後のみ直接親変更、子孫関係維持。L02/L03はR2契約内で改善。ただし同年度、56日個別解放後も旧07bは58日全帰還まで拒否；帰還中年越しでは旧07fが帰還済みcの予約を引き継ぎ、全帰還後も古いx予約が残る再現。外部確定イベント・経路・受諾後の領域/名簿再束縛は試験側契約であり自動化未実施。
採否：R3実施完了、独立接続条件付き合格、全統合V2ゲート保留（CI成功とは区別）。新CI未確認。次はユーザーと動員予約の単一正本・年境界と新戦登録の同期契約をレビューし、承認後に独立接続修正の範囲を確定。残る外部イベント真正性、複数戦・同時受諾順、混合SM戦闘/生産/貢納/経済/資源等は保持。V3/本体/公開未実施。親WAR総数未確定・子07位置7/10・孫07h位置8/8暫定・追加R3/3実施済（CI確認待ち）、全WAR完成0/10。以下は過去の記録。

## 2026-12-29 WAR-07h追加工程 R2/3 終戦・実帰還・動員予約解除（最新工程）
基準main [d570e8d](https://github.com/gohamanojapan-afk/civitas-world/commit/d570e8d3703a544ff32d1fae57d3d4cd901a6bf5) のR1専用[52531139084](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52531139084)、旧統合52531138831、索引52531139132、Codex52531138847、数値52531138931、化学52531139061/52531138898/52531138867 全8成功。ユーザー承認済のR2。検索「帰還・予約・移動時間・鞍替え」：07g returnHome/markReturning、warJourney routeDistanceKm/travelDays、07b priority、07e鞍替え、R1名簿・位置を直接再利用。新規独立接続層で終戦通知を受領、確定済み全隊の現在中心・通過経路・通常速度を入力、検証後に帰還状態へ。逆順経路の計算済み到着時刻で生存者のみ民間へ一度加算。同郷の全隊帰還後だけ有効ロック解除、他戦は維持。全帰還後は戦後処理可・旧priority全戦予約解除、鞍替えは完全名簿で既存関数を呼ぶ。新年度priority.recordStartに有効ロックの排他ガードを接続。
[V1詳細](evaluation/independent-war-return-sync/README.md) [結果](evaluation/independent-war-return-sync/result.json) [実装](codex/src/independent-war-return-sync.mjs)。事前予算1秒/1.5診断/2停止（旧journey 10/15/20秒）、代表4条件合格、0.291秒、人口残差0、再実行一致、旧07g/07b/07f/07e/R1結果5件バイト一致、journey123確認・残差1.137e-13。実験例終戦367、帰還367/369/371、同郷民間96、旧ロック順次解除、新年度予約拒否→成功、帰還前鞍替え拒否→帰還後成功。不正/重複イベント拒否。
L02/L03は独立接続層で対処、ただし旧07bは全戦一括解放しか持たず同年度内の個別再予約を保守的に遮断し得る（有効ロック解放と区別）。経路/終戦通知の真正性は外部契約、連続位置/複数戦・次年度境界/新戦名簿再束縛・同時受諾順・戦後政治確定/資源経済等は保留、R3で接続範囲と残課題を明示。V2再検証・V3・本体未実施、旧数理モデル/係数/試験/公開不変。新CI未確認。
現行再開位置：R2 CI確認後 R3/3統合V2再検証（R1/R2/旧全回帰、統合契約の残課題を再現・採否）。親WAR分母未確定・子07位置7/10・孫07h位置8/8暫定・追加2/3位置（R2実装/V1済、CI待ち、V2ゲート保留）。全WAR完成0/10。以下旧再開記述は履歴。

## 2026-12-29 WAR-07h追加工程 R1/3 共通部隊台帳・年越し同期（最新工程）
ユーザー明示採用：共通部隊台帳、終戦後の実帰還と予約解除。追加工程をR1 年越し同期、R2 終戦・実帰還・同郷全隊帰還後ロック解除、R3 統合V2再検証・既存回帰に分割（暫定3）。基準main [4c7bd03](https://github.com/gohamanojapan-afk/civitas-world/commit/4c7bd031f86c736b22f78dee541f815e5f8d03a0) のV2専用[52528822190](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52528822190)、索引52528822212、化学52528822160/52528822356/52528822222 全5成功。検索「部隊台帳・停戦・年越し・継戦」、既存07gのlive人口台帳、07cの不変位置/時刻、07f年境界、07d評価を直接再利用、独立接続層のみ追加。365倍数の境界時刻を先に処理し、停戦4日を保持、元の隊位置と最新人口を合成、追加隊は固定SM・別ID・出身地中心で停戦終了まで待機（暫定接続規約、追加隊の停戦中移動は未確定）。同時刻停戦終了も年越し先行、過去時刻・未同期名簿・二重境界拒否。完全名簿を維持、他戦の隊位置は除外。外部確定済み追加人数/SMのみ使用、通常移動の変更なし。
[V1詳細](evaluation/independent-war-pause-sync/README.md) [結果](evaluation/independent-war-pause-sync/result.json) [実装](codex/src/independent-war-pause-sync.mjs)。事前予算各1秒/1.5診断/2停止、代表4条件合格、人口残差0、0.451秒、再実行一致、旧07g/07c/07d/07f結果4件バイト一致。年越し後追加隊を含む評価35・民間52、旧本隊不変（合成例）。L01は独立接続層で対処、V2再検証未実施。L02/L03未解決、複数停戦の全体同期・移動/帰還イベントの供給・次年優先台帳・被占領地の動員権限等は保留。V3、資源、本体接続未実施。旧数理モデル/係数/既存試験/公開ゲーム不変。新CI未確認。
現行再開位置：R1 CI確認後 R2終戦・実帰還・動員予約解除の独立接続。全隊帰還後の鞍替え・戦後完了、同郷に複数隊がいれば最後の帰還までロック、人口は各実帰還時一度だけ戻す。親WAR分母未確定・子07位置7/10・孫07h位置8/8暫定・追加1/3位置（R1実装済/V1局所済、CI待ち、V2ゲート保留）。全WAR完成0/10。以下過去の再開記述は履歴。

## 2026-12-29 WAR-07h 独立統合V2検証（最新工程）
ユーザー明示承認。基準main [5684435](https://github.com/gohamanojapan-afk/civitas-world/commit/56844352489d86c48d1f52d6d3f4807177bc5ef6) の07f専用[52526190281](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52526190281)、索引52526190115、Codex52526190079、数値52526190072、化学52526190165/52526190001/52526190071 全7成功。既存07a〜g・凍結係数・旧試験を再利用し、モデル変更なし。V2代表4条件：占領→4日停戦→継戦判定、従属連鎖→終戦通知、年越し/追加別隊、全帰還→鞍替え。人口・予約残差0、0.363秒、再実行バイト一致。旧07a〜g結果7件完全一致、旧interval/groups/journey 62/98/123項目、sovereignty 8/8成功。旧戦闘核最大人口残差1.137e-13、予算内。固定WAR-03b係数やholdout再推定なし。試験側の明示入力・受諾後スナップショット再束縛のみであり、自動統合ではない。
統合ゲート未通過：L01 年越し後旧停戦スナップショットには新隊なし、07d拒否（再現）；L02 全帰還後も07f旧ロック残留（再現）；L03 終戦通知のみで自動帰還なし、受諾イベント真正性/同時親子順・完全帰還範囲・状態同期の契約未確定。既存の異SM戦闘核接続・SMゼロ優先順・経路距離・生産/貢納・資源等保留は維持。[V2詳細](evaluation/independent-war-integration/README.md) [結果](evaluation/independent-war-integration/result.json) [試験](scripts/test-independent-war-integration.mjs)。新専用CI未確認。既存コード/旧試験/係数/公開ゲーム不変。
現行再開位置：07h CI確認後、L01〜03の接続契約レビュー（独立修正は別承認）→V2再検証。V3/本体接続未承認。親WAR分母未確定、子07位置7/10、孫8/8位置（暫定、独立実装7/8・専用CI済7/8・V2実行済/ゲート保留）、全WAR完成0/10。過去の再開記述は履歴。

## 2026-12-29 WAR-07f 独立年越し・追加動員 / V1（最新工程）
ユーザー明示承認。基準main [81b4370](https://github.com/gohamanojapan-afk/civitas-world/commit/81b43707a71a5971efc69d1cec7230d840c20d34) の07e専用[52522917927](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52522917927)、索引52522918115、Codex52522918028、数値52522917989、化学52522917906/52522917896/52522918258 全7成功。検索「年越し・追加動員・人口台帳・予約」、既存07g nextYear/productionPopulation/mobilize と07b予約スナップショットを直接再利用、07c絶対ゲーム日を維持。365日境界のみ1年進め、継続戦の新年貢納省略通知、既存隊・位置/停戦データ維持、旧予約は排他ロックで引継ぎ（旧人数を再減算しない）、追加は外部確定人数/SMで民間→別IDの新隊、同郷でも吸収しない。帰還中戦争への追加は禁止。入力は全未帰還隊の戦争対応および旧予約と一致必須。新規戦争スケジューラへのロック適用・解除/帰還同期、次回境界入力更新、自然人口/経済処理、停戦と新規隊配置・戦闘核接続は07h等へ保留。実装 [モデル](codex/src/independent-war-year.mjs) [検証](evaluation/independent-war-year/README.md) [結果](evaluation/independent-war-year/result.json)。V1事前予算1秒/1.5秒診断/2秒停止、4条件81確認、人口残差0、0.219秒、再実行一致、07g/07b旧結果バイト一致。V2/V3未実施、資源未接続、既存コード/試験/係数/公開ゲーム不変。新CI未確認。
現行再開位置：07f専用CI確認後、WAR-07h独立モデル群統合V2の契約レビューと別途実装承認。親WAR分母未確定、子07位置7/10、孫実行順7/8（暫定、実装7/8、専用CI済6/8）、全WAR完成0/10。07hで旧回帰、年境界・台帳・状態/イベント順等の接続検証を集約。V3と本体統合は別承認。以下の旧再開位置は履歴。

## 2026-12-29 WAR-07e 独立鞍替え・従属連鎖・終戦 / V1（最新工程）
ユーザー明示承認で07eのみ実装。基準main [eb01736](https://github.com/gohamanojapan-afk/civitas-world/commit/eb017362bee8391718183ae1da722f73a761e20c) の索引52521885254・化学52521885247/52521885281/52521885322全4成功、07d専用[52513563080](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52513563080)含む7件全成功。既存07a階層、07d凍結距離係数、07g台帳を再利用し、既存コード・旧試験・係数変更なし。敗戦・交渉・損失反映・対象全隊帰還済の時だけ外部供給期待値を既存係数で比較し、勝者側厳密優位なら直接親のみ変更。07d受諾結果は別フェーズで対象勢力と受領先を明示し、下位含む全領地を探索集合に追加、敵総宗主国の受諾で終戦フラグ。直轄所有・下位親・人口不変。鞍替え時の探索集合は自動拡張しない（受諾のみ明示）。[実装](codex/src/independent-war-affiliation.mjs)・[検証](evaluation/independent-war-affiliation/README.md)・[結果](evaluation/independent-war-affiliation/result.json)。V1事前予算1秒/診断1.5秒/停止2秒、代表4条件130確認、人口残差0、0.140秒、再実行一致、07d結果一致、sovereignty8/8。V2/V3未実施、資源未接続。暫定：首都距離・期待値の供給、全帰還範囲と損失確定、受諾順/親子競合、真正性と再適用、年境界、終戦実帰還は統合時に要確認。全旧回帰は07hのV2へ。新規専用CI未確認、旧CI設定変更なし、本体/公開ゲーム不変。
現行再開位置：07e専用CI確認後、WAR-07f 年越し・追加動員の契約レビューと別途実装承認。親WAR分母未確定、子07位置7/10、孫実行順6/8（暫定、実装6/8、専用CI済5/8）、全WAR完成0/10。以下は以前の履歴で、過去の再開位置はこの節に従う。全体検証方針V1/V2/V3/VDは引き続き現行。

## 2026-12-29 全CIVITAS検証方針 v2（ユーザー正式承認・現行）
目的：機能完成と科学的知見を優先し、単体の網羅探索・検査件数を目的化しない。旧「完成形優先・軽量検証」を具体化する。全系列に適用するが、個別に承認済みの実験・凍結対照・保存契約・採用判定・公開ゲートを解除しない。旧カードの網羅単体試験・全回帰の反復頻度に関する一般規則と競合する場合は本方針を優先する。既存試験資産は削除・緩和しない。
- V1 軽量動作確認（各実装）：最小の正常例、意味のある境界例、重要な異常例を選び、通常3〜5条件を目安（上限・達成ノルマではない）。新規機能の実動作、適用される保存則・非負性・有限性・単位・二重計上・必須状態契約を確認。既存の小さな関連回帰・再利用元試験を優先。重要な保存則違反、構造破綻、未解決の契約、比較を無効にする問題は止める。正常例だけでは保証できない重大リスクには条件を追加し理由を記録。全モデルの保存を一律に主張せず、未接続量を明記。
- V2 接続検証（関連機能群が揃った節目・本体接続前）：境界・台帳・順序・相互作用を小さな端から端までのシナリオで検証、必要な既存回帰をまとめて実行。規模拡大は既存の段階ゲートに従う。V1で省いた回帰の対象・理由・実行予定ゲートを記録して回収し、未検証のまま正式採用・統合しない。
- V3 実証実験（機能群完成後・研究課題が明確なとき）：仮説・対照・観測量・採否基準・条件範囲・予算を事前定義。分布、感度、創発現象、長期挙動、失敗例など、次のモデル判断に役立つ知見を優先。既存独立holdoutを守り、結果に合わせて採用基準を変えない。条件数は必要な精度・変動・費用から決定し、固定ノルマなし。局所→小接続→大規模の段階拡張は維持。研究実験は適用範囲内で別途承認されたもののみ実行。
- VD 原因究明（不具合・予想外の現象）：既存ライブラリと過去の記録を検索、最小再現条件・対照から変数を切り分け、原因と修正範囲を同定。修正後は最小再現を回帰として保存。重大な異常は直ちに対応し、それ以外の精度改善・詳細化は課題ID/影響/再検討条件を記録して完成を優先。原因未確定を明記。
- 記録：問題→仮説/対策→期待→実測→得た知見・採否・保留・次ゲート。件数は条件数とアサーション数を分離し、数を進捗・妥当性の指標にしない。各工程で実装済・V1動作確認・V2/V3未実施/完了・CI状態を明示。計算予算は従来どおり事前設定、1.5倍診断・2倍原則停止、重大な破綻を見逃さない。
- CI合理化：新規小工程は変更依存の軽量V1と関連回帰を優先し、広域・長期回帰はV2/V3・手動起動等へ集約する方針。既存の必須CI/保存試験・公開ゲートは無断で無効化しない。依存関係・共通核・間接import・設定・データ・workflow自体・必須チェックを監査し、漏れない起動条件と手動再実行手段を確保できたものだけ別カードで変更。変更後に対象変更で起動し無関係変更で起動しないことを確認。CIのskip/未実行を成功としない。今回は実行設定・モデル・試験コードを変更せず、方針と監査結果のみ記録する。

CI起動条件監査（基準mainの7件）：lipid-oxidation.yml、shared-oxidation.yml、glutamate-oxidation.yml は全pushおよび手動起動で、無関係な文書・独立機能の更新でも3件起動する。numerical-engine.yml は engine/controller/codex/src/world 等、codex.yml は codex/**、model-library.yml はソース・索引・文書等、independent-war-continuation.yml は限定された関連パスのpushで起動し、各々手動起動も保持。独立WAR追加時のエンジン/Codex全回帰と化学3件について依存監査・重複計測後に絞り込みを検討。索引整合性/共通依存の回帰を維持する。削減効果は未実測、workflowの変更は未実施（今回の7件のみの監査で全workflow網羅ではない）。
基準main [6583b38](https://github.com/gohamanojapan-afk/civitas-world/commit/6583b38d80366a30524e071c8fb362e885426a37) の07d専用CI [52513563080](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52513563080)、索引52513562777、Codex52513562882、数値52513562841、化学52513562754/52513562799/52513562784 全7成功。07dの150条件1978項目、07cの72条件8659項目は単体/機能検証であり科学的妥当性の証明ではない。既存結果を保持。今回新規実験・モデル実装・公開なし。文書コミットのCIは起動後確認する。
現行再開位置：WAR-07e 鞍替え・従属連鎖・終戦（孫6/8位置、実装・専用CI済5/8、暫定、子WAR-07位置7/10、親分母未確定、全WAR完成0/10）。07e/07fは独立V1を基本とし、07hで関連機能の接続・必要な既存回帰・年境界と台帳などのV2をまとめる。V3は研究仮説・規模・予算を定め別途承認後。旧保留課題と正式採用済係数は維持。06以前・EC/ROAD/SM/Codex等の履歴・主軸・ゲート不変。今回の承認は検証運用のみで07e実装や本体接続を新規承認したものではない。

## WAR-07d 独立継戦評価（2026-12-29 JST、最新）
ユーザー明示承認で07dのみ独立実装。基準main [f285fb0](https://github.com/gohamanojapan-afk/civitas-world/commit/f285fb00771e4664197ad08e1dfd3e8ba43247da) の07c専用CI [52512252224](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52512252224)、索引52512252317、Codex52512252230、数値52512252219、化学52512252353/52512252459/52512252189 全7成功。既存WAR-03b凍結JSON（p=1.138,d1=1,d0=10、閾値1は開戦用で変更なし）を直接読み込み、07a所有台帳を再利用、07c完了位置・07g固定SM×残存人数を読み取り。累積占領域隣接の指定対象集落を仮想評価、最大正差の同点全候補を要求候補にし、外部回答が受諾なら全受諾、全拒否なら本隊距離・同距離外部乱数で候補を返す。不利なら停戦選択肢。人口・位置・所有・階層・予約を更新しない。暫定契約：対象・陣営・民間防衛値・抽象距離は外部指定、全活動隊に同係数、撤退帰還隊除外、正差許容1e-9、候補ごと独立仮定で二重計上拒否。150条件1978項目、人口残差0、位置・領土・人口不変、0.391秒、再実行と07a/b/c/g回帰バイト一致。資源未接続。複数受諾順、距離・陣営・民間防衛値供給の本体契約、実帰還/年境界、全対象隊保証、戦争/外交発生と旧保留は統合時に検討。新CI未確認。親WAR分母未確定、子07位置7/10、孫実行順5/8（暫定、実装5/8、専用CI済4/8）、全WAR完成0/10。次はCI確認後07e鞍替え・従属連鎖・終戦の契約レビュー、実装は別承認。既存モデル・係数・旧データ・本体・公開ゲーム不変。
[モデル](codex/src/independent-war-continuation.mjs)・[試験](scripts/test-independent-war-continuation.mjs)・[条件/結果](evaluation/independent-war-continuation/README.md)・[JSON](evaluation/independent-war-continuation/result.json)。

## WAR-07c 独立占領・4日停戦（2026-12-29 JST、最新）
ユーザー明示承認で07cのみ独立実装。基準main [46d6a8e](https://github.com/gohamanojapan-afk/civitas-world/commit/46d6a8ec6405766cc485b921584a976a2739976e) の専用CI [52511158989](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52511158989)、索引52511158871、Codex52511158783、数値52511158767、化学52511158802/52511158826/52511158842全7成功。既存warJourneyは終戦時全隊帰還するため変更せず、07aを直接再利用、07gを読み取り対照。外部確定済み局地戦で攻撃勝利時に防衛集落1タイルの直轄ownerのみ移転、防衛勝利・引分では不変。4ゲーム日停戦、移動中は指定済み隣接次中心に到達後停止、予定が4日超なら4日境界で中心化する暫定離散表現（通常速度の変更なし）。静止隊は不動、部隊・人口台帳・階層・予約は変更なし。72条件8659項目合格、人口残差0、0.416秒、再実行および07a/07b/07g回帰バイト一致。資源量は未接続で保存検証対象外。中心化前の連続位置、全対象隊供給、実帰還同期、再適用防止、年境界を跨ぐ停戦と年次イベント順、継戦評価/鞍替えと旧保留は統合時に検討。新CI未確認。親WAR分母未確定、子07位置7/10、孫実行順4/8（暫定、実装4/8、専用CI済3/8）、全WAR完成0/10。次はCI確認後07d継戦評価の契約レビュー・別途実装承認。既存モデル・固定係数・旧データ・本体/公開ゲーム不変。
[モデル](codex/src/independent-war-pause.mjs)・[試験](scripts/test-independent-war-pause.mjs)・[条件/結果](evaluation/independent-war-pause/README.md)・[JSON](evaluation/independent-war-pause/result.json)。

## WAR-07b 独立貢納順序・開戦制限（2026-12-29 JST、最新）
ユーザー明示承認により07bのみ独立実装。基準main [1309489](https://github.com/gohamanojapan-afk/civitas-world/commit/1309489ec6ba281a7338a3e3b1ebfbde2255b7de) の専用CI [52509162012](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52509162012) と索引52509161856、Codex52509161904、数値52509161859、化学52509161882/52509161883/52509161955、全7成功。07gの残りブラウザー52508041642含む全7成功。07a階層台帳・07g人口台帳を直接照合し、年内高位優先、祖先開戦後の同年下位開戦禁止（解放後も維持）、隣接owner/祖先による要求候補、直接親のみ貢納先、安定集落IDによる攻防予約の重複拒否を実装。要求・開戦・実動員の意思決定は外部、人口・所有権は不変。暫定：年初スナップショット、同深度ID順、内部紛争は保留、集落ごと同時一戦の排他予約。年越し予約持越し・実動員/帰還同期・同時変更・同郷分割・貢納量/受諾・旧保留事項は未解決。局所Node24 2938項目、64隣接辺部分集合、予約・人口残差0、0.292秒、再実行および07a/07g回帰バイト一致。新CI未確認。親WAR兄弟分母未確定、子07位置7/10、孫実行順3/8（暫定、実装3/8、CI済2/8）、全WAR完成0/10。次はCI確認後07c占領・4日停戦の契約レビュー、実装は別承認。既存モデル・本体・固定係数・旧データ・公開ゲーム不変。
[モデル](codex/src/independent-war-priority.mjs)・[試験](scripts/test-independent-war-priority.mjs)・[条件/結果](evaluation/independent-war-priority/README.md)・[JSON](evaluation/independent-war-priority/result.json)。

## WAR-07a 独立階層・直轄台帳（2026-12-29 JST、最新）
ユーザー明示実装承認。基準main [1a8a477](https://github.com/gohamanojapan-afk/civitas-world/commit/1a8a477bed5cdb8680edc1926b4e264f8f948efd) の07g専用CI [52508041603](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52508041603)、索引CI 52508041692、化学3件52508041645/52508041705/52508041722成功。数値エンジン52508041628・ブラウザー52508041642実行中を確認、独立工程のみ条件付き継続（本体接続なし）。
直轄owner（タイル1対1）と直接宗主国（勢力0/1）を分離、既存Codex validateNestedMembershipを直接再利用し、自己従属・循環拒否を暫定安全契約とする。既存aggregateUniqueMembershipRecordsで人口集計対照、既存07g台帳は無変更。鞍替えは直接親のみ変更、下位関係と直轄維持、単一タイル直轄移転と区別。貢納先は直接親のみ、配下領域は一意集合。外交・占領の承認は呼出側（本カードは発生判定なし）。[モデル](codex/src/independent-war-territory.mjs)・[試験](scripts/test-independent-war-territory.mjs)・[条件/結果](evaluation/independent-war-territory/README.md)・[結果JSON](evaluation/independent-war-territory/result.json)。局所Node24 1451項目合格、全256親割当で125森林受理/131循環拒否、タイル・人口残差0、0.478秒、再実行バイト一致、既存sovereignty回帰8/8。新CI未確認。親WAR分母未確定、子07位置7/10、孫実装2/8（暫定、07g専用CI済1/8）、全WAR完成0/10。次はCI確認後07b貢納順序・開戦制限の契約レビュー、実装未承認。首都喪失・領地なし勢力・解放・同時変更・大規模性能・実際の外交接続・旧保留を維持。既存核、データ、係数、本体、他系列不変。


## WAR-07g 独立人口台帳実装（2026-12-29 JST、最新）
ユーザー明示承認。基準main [034c594](https://github.com/gohamanojapan-afk/civitas-world/commit/034c5940eacc12703429783bf4aea7f187fad361) のpush CI 52507203484/52507203560/52507203586/52507203454 全成功。固定SM・出身ID・初期人数を保持、出征/帰還の一回移転、絶対残存値による戦死差分、年越し追加隊を独立管理。現在SM=0の撤退・降伏は判定通知のみ、SM=0の新規編成なし。自然増減は外部確定差分の明示記帳のみ（制度未採用）。既存warGroups/warJourney、SM13整数移転を照合し、連続量・年越し台帳不足のため独立拡張。既存核、WAR-03b採用係数、凍結データ、他系列、本体は不変。
[モデル](engine/src/models/independent-war-population.mjs)・[試験](scripts/test-independent-war-population.mjs)・[条件/結果](evaluation/independent-war-population/README.md)・[結果JSON](evaluation/independent-war-population/result.json)。局所Node24 213項目合格、最大残差0、0.259秒、再実行バイト一致。独立CI・索引CIは新コミット後確認。親WAR兄弟分母未確定、子WAR-07位置7/10、孫実行順1/8（暫定・実装1/8、CI未確認）、全WAR完成0/10。次はCI確認後07a階層従属・直轄の契約レビュー（新規実装未承認）。位置/イベント順/自然人口規則/復元/異SM戦闘接続は保留、その他前記保留も維持。Pages変更なし。従来の実装未承認は本カードのみ解除。


## WAR-07g 年次人口台帳境界レビュー（2026-12-29）
民間人口を生産・追加動員の基準とし、出征中部隊は年境界を越えて保持、帰還生存者のみ加算。自然増減を民間に適用する案は未承認。数値例で保存式確認（手計算、実験なし）。次は07g独立台帳の実装承認・検証。実装0/8、既存核不変。

## WAR-07g SMゼロ境界の採用（2026-12-29）
ユーザー承認。出征時SM=0なら編成なし。出征後に出身集落の現在SM=0なら攻撃隊・援軍は撤退開始、防衛集落SM=0なら降伏。部隊の出征時固定SMは変更せず帰還人数換算に使用。詳細はWAR-07設計記録。実装0/8、次は年次人口台帳境界の設計確認。既存核・係数不変。

## WAR-07g 設計レビュー・依存順（2026-12-29）
実行順は07g→07a→07b→07c→07d→07e→07f→07h（番号維持、暫定8工程）。人口台帳を先行。warGroupsは固定q・初期人数2/3撤退閾値を再利用、warJourneyは終戦時全隊帰還のため継戦用状態管理が別途必要。詳細は[WAR-07設計](roadmap-history/2026-12-29-war07-continuation-design.md)。実装0/8、次は未決契約確認と明示実装承認。既存核・係数変更なし。

## 2026-12-29 WAR-07 継戦・階層従属設計改訂（最新）
[正式設計・採否・保留・暫定8小工程](roadmap-history/2026-12-29-war07-continuation-design.md)。旧降伏・身代金工程を置換。WAR-03b採用値・既存核・他系列不変。親WAR分母未確定、子WAR-07位置7/10（従来番号）、孫設計8工程暫定・実装0/8、全WAR完成0/10維持。次は契約レビューと依存順確定のみ。実装・実験・本体接続未承認。文書CI未確認。

## 2026-12-29 WAR-03b 距離係数の正式採用（最新）
ユーザー明示採用「良いですね もうこれで行きましょう」および正式記録化の指示。基準 [e7eac0d](https://github.com/gohamanojapan-afk/civitas-world/commit/e7eac0d79b53c404876b3e5912880a2231a9058d) の[WAR専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52491831594)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52491831671)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52491829658)、化学3件（52491831584/52491831539/52491831588）全6件成功を確認。
**採用（独立仮想ゲームの設計仕様、実装・統合承認ではない）**：検定前凍結済み候補 p=1.138、d1=1、d0=10、潜在比開戦判定境界1を変更せず正式採用する。[固定候補](evaluation/independent-war-random/fixed-candidate.json)、[判定結果](evaluation/independent-war-random/fixed-evaluation.json)、[実験・再現](evaluation/independent-war-random/README.md)。距離は防衛タイルからのタイル数。w(d)=1 (d≤1)、0 (d≥10)、((10−d)/9)^1.138 (1<d<10)。攻撃本隊と防衛本隊は重複加算せず、援軍に距離係数を適用し、潜在値を比較する。検定の共通qは相殺、既存同点処理（差の数値許容1e−9）は維持。開戦判断はあくまで候補判定、実際の勝敗は既存戦闘モデルで決まる。検定の係数表（d=0..11）：1.000000000, 1.000000000, 0.874557623, 0.751265757, 0.630388305, 0.512271140, 0.397389415, 0.286441548, 0.180569402, 0.082048760, 0.000000000, 0.000000000（表示丸めのみ、原式を正とする）。
採用理由：教師216判定151勝69.907%、捕捉97.419%。独立検定194判定135勝69.588%、目標差−0.412ポイント、Wilson95%区間62.786〜75.629%、捕捉135/141=95.745%（区間91.028〜98.035%）。既存warJourneyの295000項目・人口残差0・再現CI成功。70%は下限ではなく目標付近の設計基準、同等性の証明ではない。直線22部隊、k=.025、SM=q=.5、4ゲーム日/タイル、独立整数一様50..300の仮定範囲での採用。異なる配置・分布・係数・経路・複数局地戦・集落/外交接続への一般性は未検証。新条件で再検定するまで既採用値は再調整しない。使用済検定1000は再現のみ、旧360/180（旧180未実行）・旧990・LINE-01・教師/検定データ・凍結候補・既存核をバイト単位で保持。
**進捗と次ゲート**：親WAR兄弟分母未確定、子03b位置3/10（全WAR完成0/10の実装指標を維持）。旧較正1–3/6はCI確認済、旧4–6は実行せずRANDOM-01の教師探索・独立検定・本採用判断に置換して閉じる（旧工程完了数を偽らない）。代替経路の設計上の3工程は完了（教師探索/独立検定/正式採用、採用文書CIは本コミット後に確認）。次はWAR-07降伏・身代金・戦後処理の設計契約レビュー（残存1/2と撤退・帰還・所属・台帳の競合等、既存§24以降と保留課題を再確認）。WAR-07実装・本体接続・他工程は未承認。今回文書/状態/索引のみ、実験新規実行・モデル・係数変更・公開ゲーム変更なし。過去の「未採用」「次」「CI待ち」は履歴。主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。


### 最新CI修正記録（2026-12-29 JST）
初回コミット [1012077](https://github.com/gohamanojapan-afk/civitas-world/commit/101207733e3fd95a21b92ce46470aa7f5f03fd95) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52491266906) は失敗。教師集計・検定2000走、295000項目、勝敗141/859/0、人口残差0は成功。失敗箇所はNode22と24のべき乗の1 ULP差（最大1.111e−16）でJSON全文同一検査が不合格。評価スクリプトの距離係数表示値だけ絶対誤差1e−14を許容、固定候補・集計・信頼区間・各検定IDと判定を厳密照合する。候補・検定結果・既存モデルは一切変更せず、Node24ローカル再照合・元結果バイト一致。初回索引・化学3件・Pages成功。修正CI待ち。


## 2026-12-29 WAR-03b-RANDOM-01 — 固定候補の独立検定（最新）
ユーザー明示承認。基準 [56cf30e](https://github.com/gohamanojapan-afk/civitas-world/commit/56cf30e6e3a5aaa4d2ff1df32f6f259eac1b1c4a) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52488902448)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52488902566)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52488900340)、化学3件全成功。RANDOM-01教師生成はCI確認済。仮想ゲームの教師1000条件のみで選んだp=1.138、d1=1、d0=10、潜在比境界1を検定前固定。既存warJourney・既存条件をそのまま再利用し独立検定1000条件×2刻み=2000走（再現確認でさらに2000走）。[条件・結果・再現](evaluation/independent-war-random/README.md)、[固定候補](evaluation/independent-war-random/fixed-candidate.json)、[判定結果](evaluation/independent-war-random/fixed-evaluation.json)。教師216判定151勝（69.907%、捕捉151/155=97.419%）、独立検定194判定135勝（69.588%、Wilson95% CI 62.786–75.629%、捕捉135/141=95.745%、Wilson95% CI 91.028–98.035%）。全条件A141/D859/未決0、TP135/FP59/FN6/TN800、目標差−0.412pt、区間に70%を含む（同等性の証明ではない）。295000項目合格、全帰還、人口残差0、最大刻み差1.265e-12日／4.491e-12ゲーム人口単位、2回バイト一致（1025.003/1005.643ms）。旧990・較正360・旧検定180未実行・LINE-01・教師データ・既存核・ゲーム本体・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。新CI/Pages待ち。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫旧3/6 CI確認済、旧4–6保留。本補助独立検定1/1ローカル済。次は独立検定の結果レビューと候補採用判断・較正ロードマップ再計画。許容幅/最低件数/正式採用は未確定、固定候補の再適合は禁止。検定は使用済み（再現CIのみ可、今後の新候補選択には新独立条件が必要）。ゲーム内仮定分布に限る。係数正式採用・本体統合・WAR-07以降未承認。


## 2026-12-29 WAR-03b-RANDOM-01 — 独立教師・検定セット（最新）
ユーザー明示承認。基準 [91fb2ad](https://github.com/gohamanojapan-afk/civitas-world/commit/91fb2ad277ed9e0f1dc9739eef3dd9527609f8b2) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52482669181)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52482669206)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52482666868)、化学3件全成功。LINE-01 CI確認済。単一倍率では距離係数の識別が難しいため独立仮想ゲーム22部隊・k=.025・SM=q=.5・4ゲーム日/タイル、各初期値整数一様50..300（暫定仮定）、固定seed2種で教師1000・検定1000条件。[条件・再現](evaluation/independent-war-random/README.md)、[教師結果](evaluation/independent-war-random/train-result.json)。既存warJourney直接再利用。入力2000条件重複0、生成一致。教師1000×2刻み2000走、295000項目合格、攻撃155勝・防衛845勝・未決0、全帰還、人口残差0、最大刻み差1.336e-12日／4.832e-12ゲーム人口単位、2回バイト一致（1405.100/2532.722ms）。新検定1000は入力のみ、戦闘実行0・勝敗閲覧0。旧990・較正360・旧検定180（未使用）・LINE-01・既存核・ゲーム本体・ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。新CI/Pages待ち。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫3/6 CI確認済。本補助研究1/1ローカル済、較正4/6未着手。次は教師のみを用いる候補比較契約の確定（70%前後、潜在比境界1固定、距離係数候補、許容幅、捕捉率、最低件数）。新旧検定は未実行を維持し、候補凍結まで使用しない。15.5%は仮想入力全体の集計、判定後勝率ではない。係数採用・本体統合・WAR-07以降未承認。


## 2026-12-29 WAR-03b-LINE-01 — 直線22部隊の補助実験（最新）
ユーザー明示承認。基準 [30c2c56](https://github.com/gohamanojapan-afk/civitas-world/commit/30c2c56b2f49faf00b946b2334fff9f4bc01881d) の[専用CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471254051)、[索引CI](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471253889)、[Pages](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/52471251124)、化学3件・health check 全7成功。WAR-03b-3はCI確認済3/6。ユーザー指定の独立仮想ゲーム条件（22部隊、k=.1、SM=q=.5、4ゲーム日/タイル、a=1〜3を.05刻み）を既存warJourneyで計算。[条件・再現](evaluation/independent-war-line/README.md)・[全結果](evaluation/independent-war-line/result.json)・[グラフ](docs/independent-war-line.html)。41条件×2刻み=82走、12013項目合格、人口残差0、最大刻み差4.806e-11日／2.630e-10ゲーム人口単位、全41終結・全帰還、攻撃26勝・防衛15勝・未決0、再実行バイト一致、旧核283項目合格。条件内集計で確率推定ではない。SM=q対応と初期値q適用前は実験仮定。ゲーム本体・旧990・較正360・未使用検証180（実行・結果閲覧0）、ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。新CI/Pages待ち。
親WAR兄弟分母未確定、子03b位置3/10、全WAR完成0/10、孫3/6 CI確認済。今回独立補助1/1ローカル済（較正4/6は未着手）。ユーザー訂正：70%以上ではなく70%前後、潜在比境界1は固定。許容幅・比較候補・母集団は次の判断で確定し、今回研究のレビュー後に較正4/6の再計画へ。固定距離表・本体統合・WAR-07以降未採用/未承認。過去記録のnext/70%下限記載は履歴。


## 2026-12-29 WAR-03b独立較正着手承認（最新）
ユーザー明示承認により独立較正のみ開始。[条件・検証記録](evaluation/independent-war-calibration/README.md)。540条件（較正360・未使用検証180、12家族=8+4、無援軍対照180）、一致重複0、旧990条件への一致0、2711項目合格、2回生成バイト一致（17.832/12.285ms）。戦闘実行0。条件分布・q・速度倍率は仮定、最低候補30件・3家族は暫定。固定表の採用・本体統合・WAR-07以降未承認。既存ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照・旧990条件不変。 1〜6の独立較正実験のみ承認。旧停止指示は履歴。固定係数・外交接続は別途承認。

## 2026-12-29 WAR-03b較正計画・明示承認ゲート（最新）
[WAR較正計画 §38](roadmap-history/2026-12-29-independent-war-design.md#38-war-03b-距離係数較正計画2026-12-29-jst)。仮想ゲームの開戦候補における攻撃側勝率70%を目標に、整数距離表と判定閾値の候補を比較する。既存warJourney・保存結果を再利用し、実戦モデルの変更なし。新較正0/6、旧独立実験6/6済。今回の承認は計画記録・ロードマップ・コミット・CI確認のみ。既存モデル・実験コード・結果・固定係数・公開ゲームは変更しない。新実験着手・固定表の採用・外交接続・WAR-07〜10は未承認。主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照不変。 「続けましょう」は記録/CI確認まで、実験開始の明示承認までは実装・新しい実験を実行しない。旧独立実装承認は新較正には拡張しない。

## 2026-12-29 WAR独立小工程6/6の停止ゲート
[WAR詳細記録](roadmap-history/2026-12-29-independent-war-design.md)／[結果・再現条件](evaluation/independent-war-distance/README.md)。カード6/6ローカル済。新CI/Pages確認・結果保存まで承認範囲、係数最終採用・WAR-07以降・本体接続は未承認。

## 2026-12-29 独立WAR実装承認（最新）
ユーザーがWAR-04〜06の独立実装・段階検証を明示承認。[WAR詳細記録 §33](roadmap-history/2026-12-29-independent-war-design.md#33-war-0406-独立実装開始ユーザー明示承認2026-12-29-jst)／[実験条件・結果](evaluation/independent-war-interval/README.md) により下記WAR設計停止指示のこの範囲のみ解除。計算予算・再利用・公開・CI・対照維持の従来ルールは有効。既存主軸ROAD/EC/SM/Codex・TECH/TRADE停止・SIMPLE・SET-GAP・91対照は不変。WAR-07〜10および本体統合は未承認。旧停止点は歴史記録。

## 2026-12-29 独立WAR設計停止点（ユーザー指示）
[WAR再設計・交易/移住接続の決定記録](roadmap-history/2026-12-29-independent-war-design.md) を今回の独立設計再開の入口に追加。今回は記録・ロードマップ・コミット・CI確認のみ。次WAR-01の契約/設計議論から再開し、採用・暫定・保留を区別、ユーザーの実装承認まで新モデル・係数・実験を開始しない。既存資産検索・台帳・計算予算の規則を維持。既存の主軸・TECH/TRADE停止・SIMPLE・SET-GAP・旧移住対照に変更なし。


## 2026-12-29 独立集落の設計復元（ユーザー指示）
旧チャット「開発状況の確認」復元は[集落再設計・旧チャット復元監査](roadmap-history/2026-12-29-settlement-redesign-handoff.md)。新しい集落設計は実装しない。設計再開時は五つの接続（環境→三財上限→人口/幸福度による生産→食料/工業/高級品→人口/収容力/幸福度、P→幸福度）を既存式で整理し、未定義を推測で補わない。集落→Pをオプションとして考え、将来の防衛/戦争と共通化したい意向を保持。ユーザーが承認するまで新式・追加変数・実装・実験を進めない。旧チャット同名の他系列、主軸ROAD/EC、TECH/TRADE停止点、SIMPLE-01凍結を混同しない。原文全文が入手できた場合は設計復元記録に追記し、過去の採否を無断確定しない。


## 正式な開発状態・継続プロトコル（2026-12-25 ユーザー指示）

- **GitHub mainのみが正式記録。** 新しいチャットの「続けましょう」は下記の再開手順を実行する指示。記憶・旧チャットのみで工程や設計を判断しない。
- 開始前: [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md)（現行再開位置）、本書、[ROADMAP.md](ROADMAP.md)（順序・設計）、[ROADMAP-HANDOFF.md](ROADMAP-HANDOFF.md)、[DEVELOPMENT-KNOWLEDGE.md](DEVELOPMENT-KNOWLEDGE.md)、関連詳細ロードマップ/設計/実験/チェックポイントを読む。main HEAD、差分、該当コード版の最新CI・必要なPagesのrun/job結論を確認し、矛盾は証拠を優先し修正。古いpending/nextを現行指示と見なさない。
- 実験前: 目的、対照、初期条件・境界・単位・刻み・seed、合格条件、予想実行時間と計算予算（1.5倍で進捗確認・診断、2倍で原則停止、進捗停止/異常メモリ増大も対象）を記録。停止時は可能な限り最終正常checkpoint、経過、内部刻み、反応別時間/回数、メモリ、残差、原因を残す。再現最小実験から修正/等価簡略化。timeout延長のみで解決しない。5年干ばつを標準極限対照として継続。閉鎖地球モードでは水総量を保存、局所外部強制モードと区別し、回復時に状態を強制resetしない。
- 各工程の終了・中断前: (a) 本ファイル/ROADMAPの目的・設計契約、(b) DEVELOPMENT-STATEの現位置・実装/検証/CI・残る課題・具体的な次工程、(c) DEVELOPMENT-KNOWLEDGEと実験記録の条件/結果/評価・採用/不採用理由・コード/CIへの固定リンク、(d) ROADMAP-HANDOFFの新規欠落/判断・将来構想と保留事項を更新する。必要なら途中の再開可能な小コミットで保存。コードと引継ぎ状態を揃え、既存設計・未解決・過去データ・対照を消さない。実装済/CI検証済/観測校正済/公開済を別々に表記し、CI未完や取得不能を正直に残す。
- コミット時: mainの新HEADを再確認し、他の変更を上書きせず、差分・参照先・記録欠落を確認。CI起動前はpendingと根拠コードSHAを記す。CI終了後は次回開始時または結果取得後の文書コミットでrun/job、結果と残課題を追記。自身のコミットSHAは作成前に不明なので前回HEAD/検証対象SHAを参照し、最新はmainで確認する。文書のみなら実験/モデルCIを新たに成功したとは言わない。
- チャット報告は原則**400字以内**。問題／対策／期待／実際、今回解決した点と残事項、実装済と検証済、ロードマップ現在位置→次項目、コミット/CI（実行runへの直接リンク、必要なPages/公開状況も）を短く。CI待ち中でも次工程が独立なら「継続可能」または具体的条件付き、影響が大きければ「CI完了待ち推奨」とCIリンク。前二者は短文「続けましょう」を送る継続ボタンを提供。重大な不具合・承認が必要な設計変更のみ文字数例外。詳細表・コード・技術説明はrepo内に保存し反復しない。
- ROADMAP等の旧進行行を現在命令と混同しない。根拠のある変更のみ正規状態に反映し、過去の記載は履歴として保存。原典・凍結対照・保留構想を勝手に削除/変更しない。

対象は gohamanojapan-afk/civitas-world の main のみ。旧 civitas は読み取り参照のみ。毎回HEADとチェックポイントを確認し、既存コードを再利用できる場合は原典と由来を記録する。プロトタイプ優先。監査全件完了を着手条件にしない。数理計算と世界法則を分離する。暫定係数を明示する。関連する機能をまとめて実装・試験し、実行結果と未検証を区別する。各作業でチェックポイントを更新し、実際に完了した内容だけ報告する。

## Mandatory publication gate (user approved)
Every implementation must include GitHub Pages deployment, not just a commit. Verify the deployment run for the relevant revision and report its actual status, the deployment progress URL and the public game URL every time. If deployment is pending or failed, explicitly report that implementation is not yet publicly verified; never claim success prematurely. Preserve the existing public game URL.

## Publication reporting clarification
Until GEO-09 is complete, omit the game URL from reports; report deployment progress URL and actual status. Continue approved GEO stages without repeated approval after publication checks.

## Continuity gate (2026-12-24)
Start each resumed development session with ROADMAP.md (consolidated master) and ROADMAP-HANDOFF.md (audit and links). Then inspect the applicable ROADMAP-DAWN.md, ROADMAP-NILE-SAHARA.md, ROADMAP-269-404.md, current HEAD, relevant checkpoint and latest CI. Historical "pending"/"next" lines are evidence, not a replacement for the current master order. Preserve all old controls and stable regional/holdout IDs. Reuse existing implementations; report missing/unverified integrations explicitly. Keep natural, human, civil/economic, global, deferred geology and observation tracks visible; update status/evidence and next gate on each substantive change. Prototype level 0 first, refine only as needed; no forced outcomes or invented observed results. For implementation reports, summarize problem→intervention→expected→actual, solved and outstanding issues, commit + direct CI/Pages URLs and continuation judgement. Documentation-only commits must not be represented as successful implementation/deployment tests; the earlier mandatory deployment rule for implementations remains.


## Discussion and solution register (2026-12-25)
At every resumed development session, also read DEVELOPMENT-KNOWLEDGE.md and search by symptom and DC/W3 identifiers before duplicating any investigation. Follow its links to source code, experiment reports and CI; check compatibility of units, boundaries, resolution and evidence level before reuse. Maintain stable symptom IDs, append new verified findings and unsuccessful alternatives, explicit conditions, quantitative effects, commit/CI links and unresolved limits after each substantive experiment. Do not replace older evidence, confuse old CI with new integration, or turn chat-only recollections into verified results. The master ROADMAP remains the authority for sequence and approved scope. Keep existing geographic holdouts and frozen controls.


## 計算予算・段階検証（2026-12-25）
新機構は単一反応→1タイル→2–5タイル→25→457→全球/長期。各段階で実測時間・反応回数・メモリを評価し、詳細参照を保持したまま等価な要素集約・解析解・粗視化を比較する。保存則、過渡応答、絶滅/回復、振動、独立対照・固定holdoutを維持。主要連続量5%は暫定目安、現象別基準を事前設定。予想時間1.5倍で診断、2倍で原則停止し最後の正常状態・進捗・残差・計算回数を可能な範囲で保存、最小再現から原因を調べる。単純なtimeout延長は禁止。
CI 51666460903/51666678471は15分の実行枠付近でcancelled、ログにoperation canceled。旧条件の再実行だけで約10–11分を消費、新規再生試験に到達せず。混在10年基準/アクセス/競合/併用/細刻みの年10植生 kgC 962762/970466/944387/955068/894116、草食3669.74/3692.37/4208.80/4254.39/4171.37、肉食440.86/438.89/444.72/430.02/430.64。併用の植生粗細差6.82%（細基準）、魚は改善なし。部分ログでありCI全体成功ではない。
10fc7e3,fac3ecb: 局所pulseを先頭に移しpush時は30秒の予算、旧全条件は--longと手動workflow_dispatchで保持。長期枠30分は暫定、次回は個別条件分割・進捗/チェックポイント・プロファイルを追加し、長期実験を再実行する前に局所CIを確認。モデル係数・holdout変更なし。今回CI構成のみ、公開ゲーム変更なし。


## 必要十分な複雑さ / Minimum Sufficient Complexity (2026-12-25)
User-approved development rule: For every substantive detailed mechanism, define the simplest plausible reference model (null/baseline, aggregate law, analytical solution or coarse-grained approximation) before selecting complexity. If a meaningful simple control cannot be constructed, document why. Develop in both directions: simple → detailed to explain missing phenomena, and detailed → simple to test whether aggregate behavior can be retained with fewer variables, parameters and operations. Preserve detailed references, frozen controls and holdouts; do not simplify existing models wholesale. Select the least complex model that meets predeclared, phenomenon-specific acceptance criteria, not the one with the most mechanisms or merely the fastest runtime. Compare matched initial conditions, forcing, boundaries, units, time horizons and parameter budgets; separate structural differences from numerical error. Evaluate transient and long-term behavior, spatial distributions, extreme events, extinction/recovery, conservation and nonnegativity, time/space convergence, runtime, memory and operation counts. Conservation applies to all modeled quantities including transit and external flux ledgers; explicitly disclose unmodeled quantities. Compare against observations independently where available; agreement with a detailed model alone is not validation. Report tradeoffs, failed simplifications and uncertainty; if evidence is inconclusive retain alternatives and do not declare equivalence. Retain existing staged verification and 1.5x warning/2x stop rules. No forced survival, equilibrium or movement.
First application: animal dispersal. Repair failed adaptive CI 51676348509 before interpreting its results. Compare M0 no movement, M1 density-gradient diffusion, M2 resource-dependent, M3 survival-risk, M4 expected net growth/fitness, M5 diffusion + fitness. Match travel duration, cost, metabolism, mortality and movement capacity when comparing decision rules; also run a separate cost-free conservative diffusion mathematical control. Distinguish gross bidirectional random movement from net diffusion when travel costs apply. Test equal habitat/unequal density, equal density/unequal habitat, 3-tile five-year drought and buffer crowding, recovery, then long-term and larger scales only after local gates. Record directional/guild flux, local births/deaths, transit losses, CNP, convergence and compute. Check whether B→C flow actually occurs rather than inferring it from stocks. Do not select a winner in advance; no fixed population cap. This entry authorizes comparison policy, not wholesale replacement or a claim of implementation/CI success.

## 独立19ヘックス経路研究（2026-12-25）
ユーザー指定のN4-ROAD系列は主軸を凍結置換しない局所研究。19タイルに独立した7タイル干ばつマスクを7配置、初期地形道路生成と動物による可塑化を分離。道路外通行を禁止せず、強制目的地・生存なし。詳細は[ROAD-01](evaluation/dawn-parameter-lab-v1/road-network-initial.md)。


## 必須の数理モデル再利用ゲート（2026-12-25 ユーザー指示）
新規数理モデル作成・既存機構の変更前に [MODEL-LIBRARY.md](MODEL-LIBRARY.md) を必ず参照・検索し、ソース・過去実験・CIを照合する。現象名/同義語・関数・DC/W3/SM番号で検索し、同等の既存モデルを優先再利用（直接importまたは薄いadapter）。候補パス・版・CI・互換性・採否理由・再利用/拡張/新規の分類を工程記録に残す。索引に未掲載の場合も本文・履歴検索を追加。新規・簡略化は既存機構で不足する理由・対照を明記し、既存の原典・結果・凍結対照を保持。索引とカードは同じコミットで更新し、検索/整合性CIを確認する。
定型記録: 検索語 / 候補モデルID・source path・commit / CI・適用条件 / 状態量・単位・境界・刻み・保存則 / 採否理由 / 最小回帰試験 / 次の統合ゲート。検索は開発開始時と新機構ごと。過去の簡略対照と詳細参照は区別。既存モデル資産の検索だけで新規モデル不存在の証明としない。索引は stage 後に --refresh、--check。CIは索引整合性検査であり、科学的再利用判断は記録が必要。


## 即時モード対応・工程細分化（2026-12-25 ユーザー指示）
[ROADMAP-INSTANT.md](ROADMAP-INSTANT.md) を現行親ロードマップの実行補助に登録。1ターン原則1カード、既存モデル検索→契約確認→最小回帰→限定統合→CI/Pages→結果保存。初回 A01（SINGLE-REUSE-01a）未着手。旧モデルライブラリCI [51714387755](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51714387755) とPages [51714385960](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51714385960) は成功、対象 f5c53cc。手順は細分化のみで、既存式・係数・対照・仕様・親順序を変更しない。単位や保存則・構造的問題は停止し、必要時のみ高い思考量を推奨。即時モードでの成功を保証しない。


### 2026-12-25 ユーザー指示：完成形優先・軽量検証
現段階は数値誤差の改善より完成形のモデル構築を優先する。既存モデル再利用を優先し、最小の対照群・期間・刻みで機能、保存則、非負性を確認して次工程へ進む。精度改善・観測校正・大規模反復は将来課題として記録する。ただし保存則違反・構造的不具合は放置しない。実験前に時間予算を設定し、1.5倍で診断、2倍で停止を原則とし、可能な限り状態・残差・経過時間を保存する。A10bはまず軽量局所接続試験とし、固定細刻みの再実行は必要性が明確な場合のみ。

### 問題発生時の既存研究照会（2026-12-25）
問題発見後、新規モデル・修正・追加実験の前に一旦既存研究照会を挟む。model-library/catalog.json、DEVELOPMENT-KNOWLEDGE.md、過去の実験結果・CI・関連コードを問題の語彙で検索し、既検討の原因・対策・適用条件を確認する。再利用・接続漏れ・未解決のいずれかを判定し、根拠を記録してから最小の次工程へ進む。網羅的再調査は不要。今回の種子接続漏れを先例とする。


### 2026-12-25 ECのユーザー方針（現行）
[EC詳細ロードマップ](ROADMAP-EC.md) を作業必須参照に追加する。ECは回収・処理・返却を独立化、有限在庫と保存対象老廃物の種レジストリ、既存核の再利用、実際の化学反応のエネルギー予算と需要比例配分、受入の不足・媒体・容量に応じた返却を規定。ECは暫定補正で自然過程の代替を強制しない。各機構の台帳にEC在庫/輸送/境界を含め、未対応種は消さず、外部流入・散逸を記帳。自然完成後の段階撤去は在庫drain-downを明示、ゼロ強度で新規補正なし。次回EC-04a、一回1カードと従来の計算予算。既存モデル/対照の変更は今回なし。


### 2026-12-25 ユーザー承認：代謝水・局所化学エネルギー（EC-07chem-14）
地表は開放エネルギー系。太陽光・地熱は外部強制として扱い、全タイルの放射・潜熱・温度を新規に一括追跡しない。既存気候水文・光合成の強制/対照は保持。酸化などの局所化学反応では有限の基質・酸素を消費し、化学エネルギー放出＝有用仕事への移送＋散逸（未使用の仕事可能量も散逸に含む）。ATPは当面仕事予算の代理、Pは材料であり燃料ではない。仕事の実消費は別の需要台帳に一度だけ渡す。効率・発熱値は暫定、熱の気候への再入力・蒸発潜熱の全収支は将来に保留。化石燃料は将来、埋没した有機元素と化学エネルギーの有限在庫として形成・採掘・燃焼を結ぶ（熱だけから生成しない）。ECは支持装置であり無償エネルギーや元素を生成しない。
代謝水は `CH2O + O2 -> CO2 + H2O` の明示的基質契約で、燃料Cに結合するH/Oを暗黙在庫として同時に減算する。汎用labileCや全生体Cを自動的にCH2Oと同一視しない。水分子台帳は化学生成/消費を明記、元素H/O閉鎖とは別。動物は体水へ、植物・微生物・ECは明示した局所媒体へ帰属させ、水移送には既存waterTransferStep等を再利用。逆光合成時の有限水・CO2消費、O2生成と基質C増加を同じ契約でつなぐまでは全世界H/O/水閉鎖を主張しない。CNP・所有権・既存対照は維持。


## 階層別進捗表示（2026-12-26 ユーザー指示）
毎回の短い開発報告の冒頭に、現行工程の親・子・孫・必要に応じ詳細工程について、各階層の名称と現在位置（何番目／全何工程）を示す。正式ロードマップの同階層の兄弟工程を数え、識別番号をそのまま完了数と見なさない。分母が未確定なら未確定、暫定計画なら暫定と明示する。追加・分割で分母が変わった場合は理由を短く記載する。位置と完了数は区別し、CI未確認を完了扱いしない。既存の400字程度の簡潔報告、CIリンク、継続判断を維持する。


## 2026-12-26: 04R進行順の再整理（暫定、最新）
ユーザー指示により詳細組成の検討を保存し、完成形優先へ。[生物モデル検討・完成形優先の記録](roadmap-history/2026-12-26-organism-model-checkpoint.md)。R1/R2は限定監査・原典参照のみ完了。次R3（3/6位置、2/6完了、暫定）は最小1タイル循環の既存資産・所有権・台帳の契約整理。R4 縦断プロトタイプ、R5 1タイル短期閉ループ/対照、R6 詳細化選別と空間統合復帰ゲート。旧多変数逆推定とFIBER-01/ASH-01/NUCLEIC-01/Ca鉱物・地質は保留し、既存対照・保存契約は不変。動物/植物/微生物の維持・構造・貯蔵、灰分/Ca、核酸、繊維/消化率の議論と留保を保存。前回HEAD b6aef9c46212682f817caa87adf882ab1a6d94e4 のpush CI 51907873546/51907873496/51907873527/51907873553 全成功を確認。今回文書のみ、新モデル・物理実験・Pages変更なし、今回CI未確認。旧next記載は履歴。



## 2026-12-26 最新優先工程：ROAD-RETURN（ユーザー承認、暫定5回）
19親/133子の道路効果比較を最優先とし、04Rの詳細化は保存して一時停止。ROAD-RETURN-1 (1/5位置、0/5完了) 既存ROAD-02と固定C/F、資源・動物・循環資産の実ソース点検、最小接続仕様確定。2 既存集約CNP・植生・水・動物・循環の限定接続。3 単一タイル保存則・非負・持続性確認。4 19/133道路なし/C/Fの同条件比較。5 既存7配置の5年干ばつ・回復、移動量/費用/生体量/回復速度の結果保存・地理可視化・CI/Pages確認。各回で課題ID、限界、暫定対応、結果への影響、再検討条件を記録し、保存則違反・数値破綻・比較を無効にする問題のみ即時対応、他は保留して次へ。5回は目標であり未合格ゲートを飛ばさない。詳細分子化学、X、Ca、核酸、繊維、観測校正、高速化は保留。既存凍結対照を維持、道路外移動可、強制生存なし、計算予算1.5倍診断/2倍停止。集約モデルの実験であり全元素/化学閉鎖を主張しない。前回ba05595のCI 51909173365/51909173414/51909173456/51909173368 全成功。今回は方針登録のみ、実装・実験未着手、Pages変更なし。旧nextは履歴。
