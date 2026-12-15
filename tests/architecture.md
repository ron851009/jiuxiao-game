# 第 5 階段｜九霄修仙錄架構盤點與維護

盤點基準為 test 的 f21a22f，對照 main 的 c791259。第 4-2A 階段 927bcc5 至盤點基準的 index.html 與 sw.js 完全相同。與正式版比較仍有測試站標示、清河渡口事件識別碼、靈寵餵食與進化、引靈結算及快取範圍等差異。合併前須另行審查。正式版另有 AGENTS.md 提交，勿以整份測試分支取代正式版。

## 修改位置

| src 下的來源 | 檔案數 | 責任及核對方式 |
| --- | ---: | --- |
| game.html.in | 1 | 頁面、共用狀態、事件串接及打包位置 |
| systems | 237 | 依功能拆出的程式片段，詳見 [系統索引](systems.md) |
| legacy | 42 | 舊式事件與任務註冊，保留邊界、順序與識別碼 |
| events | 22 | 事件資料及選項，見 [事件驗收](events.md) |
| stories | 18 | 人物劇情，保留人物代號、篇名與章節順序 |
| tasks | 13 | 宗門、書院任務，依 TASK_BATCHES 分批展開 |
| npcs.txt | 1 | 江湖過客名單，由 npc_calls 轉換 |

334 個來源檔均納入，無完全相同的檔案。build.py 依模板原位展開，瀏覽器收到一份 HTML，包含三段腳本。部分片段是函式內的分支或物件屬性，不能單獨載入。修改來源後以 python build.py pack ../candidate.html 產出候選檔，先審查與 index.html 的差異。純拆分應逐位元組相同。

## 仍在模板的工作

- 共用狀態 S、過月 passMonth、紀事 log、畫面 render、彈窗 modal 與按鈕分派仍集中於模板。跨檔引用 S 的來源單位有 243 個。優先保留共用入口，避免改變初始化順序。
- 仍有功法與參悟、法則融合、血脈、九幽流程、照料與療傷、歷練選項及結果、執念入道與奇藥救親。事件資料已移出不等於流程也已移出。
- 靜態盤點有 1,594 對跨來源引用，291 個來源單位引用模板。方向由使用端指向宣告端，同一對只算一次，任務生成輸出合計為一個單位。這是共用識別字的引用，不能用來直接決定載入順序。
- 例如 slot-migration 的 save 呼叫 save-snapshot 的 gameSnapshot，後者讀取模板狀態、戰鬥 BT 與渡劫 TB。變更時連同 save-start、save-resume-tour 及戰鬥與天劫中途重開一起驗證。

## 同名登記

作用域分析沒有發現同一綁定重複宣告。OH 共 151 個靜態按鈕名稱，其中 9 個有多次賦值。各名稱對應的程式及同名賦值順序與正式版一致。不得僅憑同名移除。

| 名稱 | 先後位置 | 變更前應驗證 |
| --- | --- | --- |
| ocare、pcare、pcarey、pcarex、hcare | 模板初始設定及後段逐隻託付 | 閉關與療傷前的照料對象、扣費和取消退款 |
| padopt | estate-actions → pet-adoption | 滿額提示及未滿額時呼叫原處理 |
| zbuild | estate-actions → formation-actions | 聚靈陣成功與失敗、提示、扣料、返回陣房 |
| obuy | org-controls → org-exchange-feedback | 兌換扣款、物品及回饋 |
| obaob | sect-prepayment → org-cave-menu | 預繳後返回洞府的路徑 |

## 重跑盤點

在儲存庫根目錄執行。使用隔離的開發環境，../main 為唯讀正式版副本。Node 套件只供盤點使用，遊戲及原有 CI 無須安裝。下列為 Bash 指令。

```bash
python -B build.py check
deps=$(mktemp -d)
npm install --prefix "$deps" --ignore-scripts --no-audit --no-fund acorn@8.19.2 eslint-scope@8.4.0
NODE_PATH="$deps/node_modules" node tests/audit.cjs ../main/index.html > ../audit.json
python tests/mobile.py --baseline ../main
```

audit.json 的 links 可搜尋檔名與跨檔識別字，declarations 列出外層宣告，duplicates 列出同一作用域的重複綁定，external 列出待核對的外部名稱。handlers 列出 OH 登記順序，changedHandlers 比較指定基準，未指定時為 null。來源遺漏、完全重複、語法或重組不符會停止。其餘清單供人工審查，不判定動態鍵、執行時分支、相似邏輯或所有副作用。

本機基礎及事件檢查 44 項，360、390、430px 各 326 項，共 1,022 項通過。計數含不同寬度重複驗證。iPhone 實機另以九霄測試空白槽建角，閉關一月後重開核對月份，再測離線啟動。不要以正式角色覆蓋測試。

## 第 5-1 階段｜按鈕覆寫驗收

九組同名處理中，八組由後段取代原處理。padopt 在未滿欄時仍會呼叫原處理，不能直接刪除前段。本階段保留原打包順序，未更動發布檔。

手動執行 audit.cjs 時，reviewedOverrides 列出已核對的名稱。新增或移除重複名稱、改變登記次數或對調兩段辨識文字會停止。格式修改也可能觸發，請先核對實際行為，再調整 checkOverrides。動態屬性不在此靜態檢查範圍。

GitHub Actions 的 mobile.py 使用合成存檔驗證未滿欄孵化、兩隻幼寵託付與退款、閉關和療傷只扣風險對象、報備返回洞府、十年預繳及重開退款。沿用滿欄替換、聚靈陣成敗、宗門與書院兌換案例。

後續可先拆功法資料，將共用過月與事件結算留到最後。
