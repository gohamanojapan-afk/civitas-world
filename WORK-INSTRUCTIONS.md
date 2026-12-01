# 開発指示

対象は gohamanojapan-afk/civitas-world の main のみ。旧 civitas は読み取り参照のみ。毎回HEADとチェックポイントを確認し、既存コードを再利用できる場合は原典と由来を記録する。プロトタイプ優先。監査全件完了を着手条件にしない。数理計算と世界法則を分離する。暫定係数を明示する。関連する機能をまとめて実装・試験し、実行結果と未検証を区別する。各作業でチェックポイントを更新し、実際に完了した内容だけ報告する。

## Mandatory publication gate (user approved)
Every implementation must include GitHub Pages deployment, not just a commit. Verify the deployment run for the relevant revision and report its actual status, the deployment progress URL and the public game URL every time. If deployment is pending or failed, explicitly report that implementation is not yet publicly verified; never claim success prematurely. Preserve the existing public game URL.

## Publication reporting clarification
Until GEO-09 is complete, omit the game URL from reports; report deployment progress URL and actual status. Continue approved GEO stages without repeated approval after publication checks.
