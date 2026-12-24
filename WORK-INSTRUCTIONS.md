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
