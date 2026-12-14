# 事件拆分前盤點（test e038965）

執行 python tests/events.py --show inventory 可輸出完整 JSON 清冊。events、trials 每列依序為編號、區域、選項數、sk、劇情編號、段號、間隔、優先、支線邀請、tv、有條件、靜態內文。缺欄及動態內文記為 null，避免求值改動狀態。另列 TNP、各地過客編號、QDEF 名稱與期限。--show summary 可重算 event-baseline.json。變更時比對兩版清冊再決定是否更新基準，不能只替換雜湊。雜湊不涵蓋函式、動態內文或選項效果。

## 登記與相依關係

- EVENTS 共 2590 筆、6419 個選項。按原始區域互斥統計見基準檔。內含 114 條連續劇情的 432 段、390 筆 tk_ 任務和 17 筆 TRIAL。250 位 WN 過客另按區域與固定編號重建 wn: 事件。
- src/game.html.in 先建 EVENTS、TEV 等陣列，再移除舊遊歷事件、按文首和選項文字包裝效果。部分編號取內文前十字，其他由順序、stableEventId 或明確編號決定。去重後仍有新增事件。拆分須保留註冊與包裝次序，不能只比對數量。
- pickEvent 依區域、優先事件、支線、條件及 recent 加權，另有奇遇、過客及高境界等包裝。showEvent 設定 curArea、curEv，choose 結算。gameSnapshot 寫 pendingTour，restoreTour 依種類還原歷練、遊歷、試煉、宗門任務、大比和戰鬥。重開時 pendingTrib 優先，其次 pendingTour，再到 storyFollow。
- 宗門與書院的 board.L[].e 依賴事件編號，載入遇到失效編號可能清掉整張任務榜。TN 編譯為 tn_劇情編號_段號，S.tn 記段數、月份、旗標、結局及歷史。settleStorySegment 依間隔與條件決定續接或等待，結局寫入 storyCompleted。
- QDEF 用 quests 保存 id、step、due，qdone 用 1 或 -1 記結局。失蹤的孩子限 3 月，書生求藥及荒村妖物限 12 月，鏢局護送及隱士考驗無期限。checkQuests 在超過期限才處罰。書生另連動背包、名聲、因果、好感和後續縣令事件。

## 驗證與阻擋項目

python tests/events.py 在 390px 隔離瀏覽器執行。五支線以合成月份測到期與逾期，書生固定抽選和供應一株紫參，經實際遊歷與選項按鈕接取、重開、交付及再次重開。未覆蓋全部路線、自然抽中機率或所有結局。

另跑 python tests/events.py --show purse。此獨立案例在原基準失敗，未列入通過計數。境界索引 5 的合成角色在清河渡口遇到孩子偷錢袋，選擇「追上去／算了」前重開未恢復選項。此事件在編號去重之後才加入，showEvent 臨時生成 jx_1uooinq，重開後登記表找不到它。修正前暫停搬移事件。修正時應保留此舊編號，先比對清冊僅此筆變動，再把案例納入必跑檢查並驗證舊版待選存檔。

iPhone 僅使用九霄測試的測試槽。遇到支線時記下選項，關閉後重開核對，交付後再重開核對獎勵。毋須清空進度或使用正式帳號。
