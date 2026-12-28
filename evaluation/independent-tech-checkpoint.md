# Independent TECH / TRADE research pause — 2026-12-28 JST
ユーザー指示によりここで研究停止。再開は明示指示後。正式本体・ロードマップ・凍結対照・Pagesは変更しない。TECH 3/7完了（TECH-02動的回帰保留）。次 TECH-04a 自己増幅と逓減比較、未着手。
## 再利用資産
- [TECH-01](independent-tech-01-audit.md) 720c9ff38688b643be7834a1661769e4a6f51ada: 集落式監査、SM15既存資産、7工程、技術力の分離契約。
- [TECH-02a](independent-tech-02a-control.md) 69bee7c0404849d521501f88b29a3ba981630879: 工業生産力は集落内に残し交易対象から除外、食料・高級品二財対照。
- [TECH-02b](independent-tech-02b-neutral.mjs) fbbf8e40c2272a8d6d5a497903e40bacde08f407: 5条件500年、中立倍率誤差4.01e-16、旧記録式との比較。
- [TECH-02c](independent-tech-02c-market.mjs) 79517eee2595964a9768a33e1e04cdefe402b30e: 457タイル363参加、静的交易差0、旧結果誤差3.13e-16。動的回帰未実施。
- [TECH-03a](independent-tech-03a-relief.mjs) 4ac8d5ade25c6b3a0fb7c036e3e580d3a5441580: 7タイル500年、固定人口、地形依存で山岳T4.5、平地最大1.8333。地形依存を仮定した結果。
- [TECH-03b](independent-tech-03b-population.mjs) fbae442b190ca4c429cf7a8c8a97a17d4503e8b4: 山岳N5、平地N100、等初期値で山岳T=4.5/1.00623/.225/1.65（居住有無/平方根/線形/飽和）、平地最大1.8333。異初期値も保存。人口依存式は未採用。
- [二財500年対照](independent-trade-03e-final.json) 5689775641262c7e6970e48ebe483808b9a76c11: 無交易N12310.0146、二財N12385.6956。 [2300年初期状態](independent-trade-03b-resume2.json)。 [旧三財短期](independent-trade-04e-3-short.json) de89e32fe7622a674655f7c719c94e34084c6d76: 歴史的対照、現行TECHでは工業財取引なし。
- [91タイル原典](../roadmap-history/2026-12-27-independent-91-settlement-checkpoint.md)、[SM15](../engine/src/models/sm15.mjs)、[経済技術接続](../engine/src/models/economic-technology-connection.mjs)。
## 設計と保留
固有技術は原則非減少、N_eff=N*f(T)を生産用途に限定、実人口は維持。技術が技術を生む。地形勾配・辺境学術都市・道路による技術貸与・供与側非減算・借り手固有技術と有効技術の分離を検討。初期T、人口依存性、増幅・逓減、貸与期間/価格/能力、恒久習得、Fmax/Q直接作用は未決。人口より蓄積技術を重視する案は助手提案で未承認。固定人口試験は都市創発の証明ではない。実物食料・材料・労働台帳なし。旧動的実行コード未保存。次工程はTECH-04a、05貸与、06空間拡張、07交易統合。RAIN-ROAD/GEO-CLASS/正式本体も停止維持。
## CI
TECH-03b push 52200972830/52200972882/52200972902/52200972908 全成功確認。既存CIでありTECH専用ではない。今回文書保存のみ、新規実験なし。
