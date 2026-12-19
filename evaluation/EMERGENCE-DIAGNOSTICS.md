# CIVITAS 創発診断 — Integrated 229

基準: [Integrated 228](https://github.com/gohamanojapan-afk/civitas-world/commit/561f5190f793face235145403c0b492085f03230)。100年、28,566 active tiles、50/100年再開成功。企業・銀行は0。原因を仮定して係数を変更しない。

## 動作

`advanceScenarioState(state, geography, years, {onEmergence: report => ...})` は年次コミットが成功したときだけ、観察用の JSON 互換オブジェクトを通知する。診断は既存の世界・保存データ・乱数シード・取引・係数を変更しない。指定しなければ診断を作らない。長期試験と既存10年統合試験がログに `emergenceDiagnostics` を出力する。永久世界履歴には追加しない。

## 読み方

- `finance.enterprise`: 産業ごとの形成判定。初めに満たさなかった条件を1件だけ記録する。
- `finance.bank.formation`: 新規銀行に対する通貨候補ごとの形成判定。`renewal`: 既存銀行の新規貸付サイクル判定。既存債権の返済・引出しはこの形成診断の対象外。
- `status`: evaluated・disabled・not-called・no-industries・no-trade-evidence・no-eligible-currencies。判定に入っていない年を、形成失敗と混同しない。
- `evaluated` は候補年の数。 `outcomes` の合計と一致する。`proposed` は既存プランナーが成立処理を提案した件数であり、コミット後の実際の成立件数は `committed.eventKinds` や登録数で照合する。
- `committed`: 年末の登録数（全登録とactive）、人口・出生・死亡、実際に承認された物々交換の量、その年の歴史イベント種別。整数合計は精度を守るため10進文字列。
- 判定順に依存する first-exit 分類で、複数条件の同時不足や因果関係は推定しない。企業の既存資本拡張は形成判定から除外。銀行の候補対象は既存の有効な商品貨幣であって全タイルではない。
- 世界法則全1,767項目の適合監査、マクロ経済推定、最適係数探索ではない。

## 検証

既存の企業・銀行テストに加え、観測有無で同じプランと入力が保たれること、候補の初回脱落理由、コミット差分、同一seedでの世界・台帳一致をテストする。228と同じ100年試験の出力を比較し、観測が挙動を変えないことを確かめてから、自然に成立しない条件の分析を進める。
