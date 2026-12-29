# WAR-07a 独立階層・直轄台帳
仮想ゲーム限定。既存 sovereign validateNestedMembership（codex/src/sovereignty.mjs、blob 09d7e5b129798b585ba1bd03fdb18353bcaeb75e）を直接再利用。既存 aggregateUniqueMembershipRecords を人口集計対照に使用。configured-diplomacy / configured-government は関係指標・行政指標、SM13 は領土状態指標、diplomatic-contracts は条約提案であり一意の直轄/宗主国状態を保持しない。WAR-02/03 のG03保留と最新07設計を照合。既存核・Codex実行系は不変更。
契約：各勢力の直接宗主国は0/1、各集落タイルの直轄ownerは1。独立はnull。多階層を許し、暫定安全条件として自己従属・循環・未知ID・重複登録を拒否。直轄/宗主国の別変更は外部で承認されたイベントのみを受ける（敗戦や貢納受諾の判定は本カード外）。鞍替えで下位関係・直轄・集落IDを変更しない。単一タイルの直轄移転は他タイルや宗主国を変えない。貢納先は直接宗主国のみ。領域探索は配下の直轄タイルの集合（重複なし）。首都喪失・勢力消滅・解放・占領タイミング・貢納額・同時変更・動員予約を自動決定しない。安定集落IDで07g人口台帳と照合、人口更新は行わない。
試験前予算：固定例と4勢力の全256親割当、seed不要、1秒内想定、1.5秒診断、2秒停止。合格条件：森林以外拒否、各タイル一意、全タイル・人口保存、下位関係維持、無効操作原子性、既存集計との一致、再実行バイト一致。

## 結果
Node24、1451項目合格、125森林受理・131循環拒否、タイル・人口残差0（人口台帳は無変更の対照）、0.478秒、JSON再実行バイト一致。既存sovereignty回帰8/8成功。再現: `timeout 2s node scripts/test-independent-war-territory.mjs > /tmp/war-territory.json && cmp evaluation/independent-war-territory/result.json /tmp/war-territory.json`。専用CIと索引CIはコミット後確認。既存07g・戦闘核・距離係数・他系列・本体変更なし。深い/大規模階層の性能、領地なし勢力の扱い、実際の外交イベント統合は保留。
