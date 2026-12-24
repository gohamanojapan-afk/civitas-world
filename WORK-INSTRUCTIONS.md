# 開発指示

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
