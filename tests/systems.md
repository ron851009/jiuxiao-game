# 第 4-1 階段｜控火、描符與引靈

以 test 的 d840c71 為基準。純搬移後打包的 HTML 與該版相同，SHA-256 為
`c91b5f6c5357de0bd6b535266ab11160756ee1ddb704652e6969a53311106086`。
V17.6.14-test.3 另含下列修正。

## 修改與打包

- 丹藥品質、控火及紀錄分別在 `src/systems/pill-grades.js`、`alchemy.js`、`alchemy-log.js`。
- 符籙品質與描符分別在 `src/systems/talisman-grades.js`、`tracing.js`。
- `src/systems/spring.js` 負責引靈和加成。模板內的兩種餵養成功後都呼叫 `ylAfterFeed`。保留原本的每年次數、月份、各設施門檻及忠誠上限。
- 各檔由 `build.py` 按模板原位置插回同一作用域，仍有共用狀態與初始化順序的依賴。不要單獨載入。以 `python build.py pack ../candidate.html` 輸出至新檔，檢查差異後再更新根目錄 index.html。
- 執行 `python build.py check` 及 `python tests/mobile.py --baseline ../main`。基準目錄放正式版唯讀副本。測試用合成資料，離線測試的本機伺服器限制外部字型連線。手機模擬以固定動畫時間和隨機數控制引靈，仍操作實際陣眼按鈕。

## 重現與驗收

1. 在測試站完成引靈，至少一處命中兩股，立即重新載入。舊版保留加成卻漏記紀事。新版應只留一筆紀事，命中一股的設施不發獎，當年無法重開引靈。
2. 凡人角色持有靈獸區加成且靈寵忠誠 60，先餵一份靈藥渣再普通餵養。舊版先到 65，延後使用加成。新版依序為 69、74。另驗證忠誠 93 普通餵養後加成實得 2，以及舊檔忠誠 0 無加成時餵藥渣只到 5。
3. 驗證藥圃收成、閉關各用一次加成。引靈開始後中斷重開，保留耗時與次數，不發未完成獎勵。控火及描符分別驗證開始前取消、放棄、重載及完成。
4. 快取更新只清理舊版九霄快取，讀取限當前版本。測試加入另一份同網址不同內容的快取，確認它保留且斷網重開能讀到遊戲與兩槽進度。
5. iPhone 使用「九霄測試」檢查頁尾 -test.3，實測觸控切換陣眼及重開後的紀事。無需清除網站資料。避免使用正式存檔。

## 第 4-2A 階段｜靈寵與靈田

以 test 的 `3886ecc` 為基準。只拆檔時的 HTML 與前版逐位元組相同，SHA-256 為 `180ce832baaff3c61c0c660ffe53c02736098a5f14723e41971021cc4fcb5936`。測試站的 `V17.6.14-test.4` 另修正第二次進化的材料提示，更新頁尾和測試快取。

- `pets.js` 管理靈寵資料、效果、收養與餵養。`pet-growth.js` 處理進化和月結。`pet-loyalty.js`、`pet-molin.js` 保留法則與寶物對忠誠、墨麟的影響。
- `pet-release.js`、`pet-release-menu.js` 與 `pet-adoption.js` 分別處理放生結算、確認選單、滿欄收養。放生報恩事件仍在 `src/legacy/freed-pets.js`，不得改動註冊順序。
- `fields.js` 與 `field-dregs.js` 負責作物、播種、成長、收成及催熟。各段維持原位置，洞府共用頁面、按鈕入口、跨系統物品註冊仍在模板。
- 重現舊問題時，將青蛇進化為玄冰蛇，畫面會同時列出三份二次進化材料。新版的提示與扣料共用 `petEvolutionOptions`，只列千年雪蓮兩株和三階妖丹兩枚。進化門檻、數量及存檔中的形態編號不變。
- 手機回歸涵蓋三條進化路線、材料不符、滿欄取消及放生換寵、出戰與重開、開墾及藥渣催熟。iPhone 可從「九霄測試」檢查頁尾 -test.4，再進「洞府經營」查看靈寵、靈田。沒有進化角色時不必動用正式版進度。

## 第 4-2B 階段｜洞府、陣法與天地靈物

基準為 test 的 `927bcc5`。執行 `python build.py check` 後，打包檔仍為 V17.6.14-test.4，SHA-256 為 `7b8cc91570af2dbcf619d39adf79be1b72adcc8cc11dede5f10053e3b27fb772`。遊戲頁面與離線快取不變。

- `estate-talents.js`、`estate-items.js` 保留天賦、種子、靈獸蛋及早期陣盤的註冊位置。`estate-menu.js` 和 `estate-actions.js` 負責洞府共用介面與按鈕。靈寵及靈田沿用 4-2A 的檔案。
- `formations.js` 是初始陣法定義。`formation-plans.js` 管理陣圖、陣盤及宗門陣法，保留舊檔補入已學陣圖的規則。`formation-workshop.js` 的陣房會覆寫早期佈陣函式，之後模板再套用耗時修行心得。調整佈陣時應檢查這個順序。
- `estate-formations.js` 將洞府的陣法分頁改為查看與前往陣房。`formation-actions.js` 是按鈕對照表的一部分，須插入原有物件。坐騎與法則的額外介面仍由模板依序擴充。
- `spirits.js` 含靈物榜、相遇、收服、煉化、加成與融合。`spirit-record.js` 在事件顯示時記錄已見靈物。法則和其他系統發放靈物的邏輯仍在模板。
- 手機測試以合成舊檔操作聚靈陣成功與失敗，驗證扣料、靈石、月份、陣圖、經驗及洞府顯示。固定螢火星砂相遇後，實際點選收服、逐月閉關重開，另驗證同類融合成敗與第三縷保留。
- iPhone 可在「九霄測試」進入「洞府經營」→「陣法」→「前往陣房」→「洞府大陣」，查看聚靈陣。回洞府切換「靈物錄」確認榜單與進度。無須消耗正式版資源。

## 第 4-3 階段｜百藝、物品、行囊與清河坊市

基準為 test 的 `25ec6f3`。打包方式仍是 `python build.py check`，輸出與上一階段逐位元組相同。沿用 V17.6.14-test.4 和原快取。以下檔名均位於 `src/systems/`，副檔名為 .js。

| 功能 | 原始碼位置 |
| --- | --- |
| 持有量、品級、扣料、基本物品、進階材料與使用 | inventory、items、advanced-items、item-use |
| 行囊分類、使用和一般買賣按鈕 | bag、inventory-controls |
| 一般買賣、年度限購、頁籤和法寶售出 | market、market-menu、market-tabs |
| 代煉、拍賣、黑市、延伸頁面與數量按鈕 | commission、auction、black-market、market-services、market-controls |
| 丹方、一般煉丹與丹房 | pill-recipes、pill-menu |
| 符譜、摸索、一般繪符和符房 | talisman-catalog、talisman-crafting、talisman-menu、talisman-controls |
| 煉器材料、鍛造和器房 | forging、forge-menu、forge-controls |
| 典籍與研讀返回、交易及製作提示、事件補經驗、耗時加成 | craft-books、book-access、craft-feedback、craft-event-xp、craft-time |

- 各段仍在原有位置展開。controls 與 market-tabs 包含事件處理片段，請檢查打包後的完整腳本。陣房載入後會更新共用頁籤，耗時計算須保留在各製作函式定義之後。
- 手動控火、描符、陣法沿用既有檔案。法寶修復與強化、坐騎製作見第 4-4 階段。宗門兌換、任務專用配方及共用事件分派仍在模板，修改跨系統功能時須一起核對。
- 手機測試沿用一般交易、限購與百藝案例，補驗兩份聚氣丹代煉成敗、拍賣得標與未得標、黑市巡查與出售、丹經研讀返回及重開。測試以合成存檔固定材料、拍品和隨機結果。
- iPhone 可在「九霄測試」進入「清河坊市」→「代煉」，調整數量未送出前不應扣款。再從「百藝」輪流切換丹房、符房、器房與陣房，確認可正常離開。無須動用正式版進度。

## 第 4-4 階段｜法寶、裝備與坐騎

以下檔案都在 `src/systems/`，副檔名為 `.js`。依模板原位合併，共用同一份遊戲狀態。

| 功能 | 檔案 |
| --- | --- |
| 法寶基礎資料、屬性加成、穿戴與本命、修復強化 | artifacts、equipment-effects、equipment-menu、artifact-controls、artifact-upgrades |
| 古寶、龍族秘寶、九幽古寶與鎮幽古劍 | ancient-artifacts、dragon-artifacts、abyss-artifacts |
| 青冥、玄黃、套裝加成、舊龍寶升階、交易與事件 | immortal-sets、set-effects、dragon-migration、set-market、set-events |
| 坐騎物品、出行耗時、種類、舊檔轉換與取得 | mount-items、mount-travel、mount-catalog、mounts、mount-sources |
| 坐騎製作、餵養、維修、切換與洞府頁面 | mount-workshop、mount-menu、mount-controls |

- 保留坐騎物品的初始登記及後續覆寫順序。萬妖嶺馴服沿用既有事件檔。託人照料與傳送陣仍由共用流程處理。
- 龍族、九幽與仙階套裝會依序擴充法寶效果、耐久與交易判斷。請以打包後的腳本驗證，避免單獨載入片段。
- 手機回歸沿用穿戴、修復、強化與本命案例，新增餵蜜、維修流雲梭、舊版 ride 轉換、機關木鳶成敗、青冥件數與舊龍珠升階。使用合成存檔檢查重開結果。
- iPhone 在「九霄測試」開啟「洞府經營」→「坐騎」，有坐騎時可切換騎乘與步行並重開確認。另從「百藝」→「器房」查看坐騎配方，再開「法寶」檢查裝備欄。無需使用正式存檔。

## 第 4-5 階段｜宗門、書院與任務

以下名稱對應 `src/systems/` 下的 JavaScript 檔。既有任務文本仍在 `src/tasks/`，支線、仙途及早期事件資料仍在 `src/legacy/`。

| 功能 | 檔案 |
| --- | --- |
| 宗門靈根、門派與功法、入門條件、師承 | sect-roots、sect-catalog、sect-manuals、sect-entry、sect-cards、sect-race、sect-mentor、org-entry |
| 身分、升遷、書院講堂、院試、大比 | org-ranks、org-study、academy-formation、org-contest |
| 年貢、閉關提醒、報備與預繳、自訂閉關年數與壽元提醒 | org-year、org-dues、sect-dues-warning、seclusion-custom、sect-dues-controls、sect-prepayment |
| 上繳、兌換、靈獸蛋與兌換提示 | org-exchange、org-manuals、sect-pet-shop、org-exchange-feedback |
| 宗門與書院頁面、退宗退學、叛逃與執法堂 | org-base-menu、org-menu、org-cave-menu、org-entry-controls、org-controls、org-exit、sect-flight、sect-judgment、sect-interrupts |
| 委託、任務榜、組隊、接取與結算 | org-events、org-job-templates、task-choices、task-registration、task-board、task-team、task-rewards、task-settlement、task-controls |
| 支線期限與詳情、仙途進度、九幽任務頁 | side-quests、side-quest-menu、quest-progress、quest-menu、quest-bar、quest-controls、quest-abyss-intro、quest-abyss-update、quest-finale |

- 依模板原位展開。早期頁面與後續覆寫保留原順序，調整實際操作時一併檢查 org-menu、task-controls 和 task-registration。部分控制程式是共用按鈕表的片段。戰鬥、角色關係、過月、存檔與其他任務觸發點仍共用遊戲狀態。
- 沿用宗門與書院加入、任務中途跨版讀取、上繳、兌換、離開與升遷測試。另用合成角色驗證陣道與器道講堂、院試兩種結果及當年限制、仙途領獎、支線詳情與期限。
- iPhone 開「九霄測試」→「任務」→「支線」，有支線時開啟詳情再返回。從「宗門・書院」查看入口，已入學的角色可查看講堂與院試。單純查看不需要退出、重開角色或覆蓋存檔。

## 第 4-6 階段｜人際與人物關係

下表對應 `src/systems/` 的 JavaScript 檔。250 位江湖過客的名單沿用 `src/npcs.txt`，18 位角色的劇情資料沿用 `src/stories/`。人物代號、選項順序及舊存檔欄位維持原樣。

| 功能 | 檔案 |
| --- | --- |
| 人物名冊、好感與贈禮、人物詳情、關係確認 | npc-catalog、affinity、affinity-events、race-affinity、relation-menu、relation-controls、relationships |
| 宗門與遊歷人物、師徒、同門互助 | sect-contacts、travel-contacts、mentor-catalog、mentor-meet、sect-peers、peer-support |
| 人物成長與近況、送藥、師尊死劫 | npc-life、npc-news、npc-rescue、mentor-crises、mentor-rescue、mentor-rescue-menu |
| 情緣、邀請與道侶 | romance-styles、romance-dialogue、romance、partners、romance-menu |
| 江湖過客與人間故人 | passer-catalog、passer-help、passer-encounter、passer-menu、acquaintance-stories、acquaintance-menu |
| 個人故事、專屬劇情條件及進度 | personal-stories、personal-meeting、arc-requirements、arc-meeting、arc-menu |

- 依模板原位打包，人物詳情、相遇與情緣會依序擴充。保留原有註冊順序及共用狀態。過月、戰鬥、任務、事件及讀檔仍會呼叫人物功能。
- 行動版以合成角色驗證贈禮冷卻、好感上限、知己與兄弟門檻、返回名冊、送丹療傷和修復道基。另沿用過客與角色劇情的離線重開測試。
- iPhone 開「九霄測試」→「人際」→「查看江湖過客」→「返回人際」，再查看「人間故人」。未結識人物時可直接返回。已有熟人時可點姓名檢查關係及贈禮選項，不必實際送禮。

## 第 4-7 階段｜戰鬥與對手

| 範圍 | src/systems 下的檔案（省略 .js） |
| --- | --- |
| 戰鬥按鈕、受傷與勝率 | battle-controls、battle-injury、battle-odds |
| 招式、敵方意圖與對手辨識 | battle-skills、battle-intent、foe-catalog、foe-identity、foe-names |
| 開戰、傷害、選單與回合結算 | battle-start、battle-damage、battle-menu、battle-turn、battle-result |
| 九幽戰鬥加成 | abyss-combat、abyss-boss-combat |

- 維持原位打包與加成套用順序。共用事件選擇、戰後獎勵、渡劫與存讀檔仍由原流程銜接。
- 手機模擬用基準版合成角色施招、防禦、使用困敵陣盤，再轉入測試版接續服丹、啟動隱匿陣、重開及撤退。檢查回氣、陣效、耗材、戰況清除與靈石，沿用妖狼勝敗及逃跑測試。
- iPhone 使用「九霄測試」的測試角色 → 外出歷練 → 遇敵後手動防禦 → 記下戰況 → 關閉再開啟測試版。確認接續同一場戰鬥，結束後再重開，確認沒有重複結算。

## 第 4-8 階段｜修練、突破與渡劫

| 範圍 | src/systems 下的檔案（省略 .js） |
| --- | --- |
| 境界資料、壽元、瓶頸與境界表 | realm-catalog、realm-gates、realm-upper、realm-menu |
| 修練加成、速度、突破率與修為進度 | cultivation-modifiers、practice-bonus、practice-growth、cultivation-rates、cultivation-gain、abyss-cultivation、race-cultivation |
| 閉關、打磨根基及療傷 | seclusion、seclusion-core、seclusion-controls、seclusion-heal |
| 衝關準備、金丹品質、心魔與結算 | breakthrough-controls、breakthrough-items、breakthrough-menu、breakthrough-actions、core-quality、breakthrough-demon、breakthrough-limit、breakthrough |
| 天雷、護體及渡劫結果 | tribulation、tribulation-menu、tribulation-controls、tribulation-turn |

- 各段在原位置打包。高境界資料仍在低境界之後追加，九幽、種族與心魔上限仍依原順序套用。過月、照料、法則、死亡與存讀檔沿用共用流程。
- 手機模擬涵蓋凡人閉關及衝關成敗、化神巔峰法則門檻、三雷及五雷成功與失敗存活。比對經過月份、晉階、護身符消耗、傷勢，以及結算後重開。第 4-10 階段另測渡劫中途重開。
- iPhone 使用「九霄測試」的測試角色 → 閉關至瓶頸 → 點衝關 → 稍後再衝，確認時間及修為不變。再次衝關，結算後重開比對境界、修為與傷勢。

## 第 4-9 階段｜開局與輪迴

| 範圍 | src/systems 下的檔案（省略 .js） |
| --- | --- |
| 初始天資與出身 | character-roots、character-roll、character-races、character-race-select |
| 建角畫面與草稿 | character-intro、character-menu、character-preview、character-draft、character-reset、character-shortcuts、character-begin |
| 坐化、重擲與印記 | character-death、death-menu、rebirth-marks、rebirth-inherit、rebirth-controls |
| 前世紀錄及世界推進 | rebirth-snapshot、rebirth-world |
| 開局模式與共用天命按鈕 | mode-selection、mode-menu、mode-controls、mode-resume |

- 保留原位打包及共用事件順序，模式與天命來信共用同一個監聽器。建角草稿沿用原鍵，存檔槽管理和天命任務結算仍由原流程負責。
- 手機模擬以合成角色坐化，檢查築基、金丹、薪火加圓滿的印記數及重開一致性。三印記轉世選半妖，重擲後重開草稿，進入模式選擇再重開，確認天資、前世紀錄、世界年份與自由問道。另由 phase0 檢查第二槽雙印記、離線重開與第一槽隔離。
- iPhone 開「九霄測試」，僅在空白槽建角。選出身、輸入姓名、重擲再重開，確認草稿保留。進入模式選擇時重開，應能繼續選擇。無須重置或讓既有角色坐化。

## 第 4-10 階段｜存檔與讀檔

| 範圍 | src/systems 下的檔案（省略 .js） |
| --- | --- |
| 進度快照與歷練接續 | save-snapshot、save-resume-tour |
| 欄位與數值檢查 | save-validation、save-ranges |
| 槽位、讀寫、摘要、舊檔遷移及自動存檔 | slot-layout、slot-storage、slot-metadata、slot-migration |
| 選單、切槽及匯入匯出 | save-menu、slot-actions、save-transfer、save-codec |
| 載入、啟動與重開 | save-load、save-start、save-bootstrap |

- 按原位置打包，沿用既有鍵名、五槽格式與 JXXL1 存檔碼。建角草稿及結局紀錄由原模組負責。
- 手機模擬以合成資料測試舊單槽遷移、零值、取消匯入、負靈石、recent 格式錯誤時的回復、全形冒號和換行、第一槽拒寫與恢復，以及三雷與五雷第一回合後重開。拒寫測試僅限第一槽主資料，未模擬所有儲存故障。
- iPhone 在「九霄測試」以測試角色開啟存檔，複製匯出碼，貼回匯入欄，看到確認畫面後按取消。重開核對角色、月份與靈石。不要用正式角色做覆蓋測試。

## 第 5-2 階段｜功法與參悟

以 test 的 70b0128 為基準，維持原登記順序與同一作用域。以下檔案位於 `src/systems/`。

- `manual-catalog.js` 放初始功法及進化表。血煞功、擴充、高階與法則真經分別由 `manual-blood.js`、`manual-extended.js`、`manual-upper.js`、`manual-law.js` 補登。門派專屬功法仍在 `sect-manuals.js`。
- `manual-practice.js` 處理加成、習得、半年參悟與進化，`manual-requirements.js` 判定篇章門檻，`manual-rewards.js` 處理事件獎勵。過月與法則參悟仍走原流程。
- `manual-menu.js`、`manual-info.js`、`manual-controls.js` 負責主修畫面、說明與按鈕。進化按鈕使用 EVO 索引，改動登記順序須同步核對測試。
- 手機驗收用九霄測試的獨立角色，在築基後期主修歸元吐納訣中篇，點功法、參悟下篇。確認經過半年，全篇後備妥火靈芝進化赤陽歸元訣，改修原功法並重開確認兩本都保留。

## 第 5-3 階段｜法則參悟與融合

從 test 的 e6e5b8c 搬移後，打包結果與原版逐位元組相符。八個來源檔都在 `src/systems/`，按 `build.py` 登記順序插回模板。

- `law-catalog.js`、`law-mind.js`、`law-sources.js` 管理法則種類、效果與靈物條件。
- `law-progress.js` 依實際閉關月數結算。 `law-menu.js` 管理參悟畫面和扣費，`law-insight.js` 處理大成上限、玉簡與累積進度。
- `law-fusion.js` 定義十組融合和加成，`law-fusion-actions.js` 處理選單、閉關與心魔效果。

V17.6.14-test.5 修正續融多耗壽元。舊版讀取已完成 239 個月的火冰融合後，按繼續融合又閉關 240 個月。現在依剩餘月份做宗門預繳檢查與閉關。未改存檔格式，也不回補過往已結算的月份。

手機驗收使用九霄測試的獨立煉虛角色，從洞府經營進入靈物錄。火、冰皆大成時，首次融合耗 30,000 靈石，累計 240 個月。中斷重開後繼續只走剩餘月數，不重扣費。合成存檔測試另驗冰之法則首次參悟收 3,000 靈石、耗 120 月，進度 119 月續修只需 1 月。

## V17.6.65～71｜地點頁與守關者

- `places.js`：八地共用的地點頁（場景圖 `img/place/`、建議境界、氛圍句、兩顆大按鈕）。九幽界域另有入口頁，不走這裡。
- `guardians.js`：八地守關者與五位境界守關（畫像 `img/boss/`）。`GUARD` 放文字與抉擇，`gdOdds` 先定出這一檔該有的勝算（`GD_W` 中心、`GD_LO`／`GD_CAP` 上下限，戰力每多 1 點只加 0.3），再用 `gdSim` 照回合公式推演、反推對方的攻擊力，所以選單數字就是實際勝率；改戰鬥公式時兩邊要一起改。青石村另走 `gdHomeEv` 的三段劇情（`cur.st`），`S.gd.hm` 記住上回怎麼收謝禮。進度存在 `S.gd`：`b` 是各地勝場與可再戰月份，`cur` 是進行中的挑戰，`buf` 是衝關加成，`yl` 是待使用的靈泉之氣。
- 這兩個檔排在最後載入，開機第一次畫首頁時還不能用，跨檔呼叫要先看 `gdOn`。
- 測試在 `tests/places.py`；強化材料、熔煉與任務獎勵在 `tests/enhance.py`。

## V17.6.72｜首頁境界圖與快突破光效

- 境界圖 `img/art/`：1170×1340 的 webp，人物與懸崖位置每張一致，頭頂的金丹、元嬰、法相中心在圖高 33.5%、36%、38%、水平置中。新增種族或性別的圖要照同一構圖，光效才對得上。
- 光效三張不隨人物換：`fx_vortex.webp`（漩渦）、`fx_thunder.webp`（天雷）是黑底圖，用濾色疊加；`figure_mask.webp` 是人物與懸崖的去背遮罩，人物輪廓不同就要另做一張。
- 疊放順序：境界圖、壓暗、漩渦、天雷、前景。前景是同一張境界圖套遮罩，金丹、元嬰、化神再加一塊柔邊橢圓（CSS 的 `--ob`），所以頭頂的東西會在漩渦前面。
- 修為九成（最後一階）加 `fx`，修滿再加 `full`。

## V17.6.73｜種族人物圖與一般戰鬥勝算

- 五組人物圖 `img/art/<組名>-<境界>.jpg`（720×1280，原檔不改），對照表在 `home.js` 的 `RACE_ART`：`種族_性別` 對應組名，每張三個數字是裁切位置與漩渦中心。人族男性、缺種族或性別的舊存檔、載圖失敗都用原本那組。
- 每張另有 `-mask.webp` 遮罩（人物加上元嬰、法相、天門），漩渦才會轉在後面。換圖時要重做遮罩。
- 這批圖不放進 `sw.js` 的預先下載清單（合計約 6 MB）；看過的圖會自動快取，並在背景先載下一個境界。
- `battle-start.js` 的 `btSim` 是唯一一份戰鬥推演，守關者（`gdSim`）與一般戰鬥（`btReal`）共用；改戰鬥公式時要一起改。宗門任務的 `curTask.lv` 由 `odds()` 加一次；`fe.e` 已含這個值，`btReal` 先扣回再算。`odds()` 仍是難度值，畫面顯示與速戰速決用 `btReal().win`。

## V17.6.75｜宗門任務校準、報酬與天工玉

- `task-rewards.js`：`TKC`／`TKLO`／`TKCAP` 是各難度的中心、下限、上限。`tkPct` 算技能判定，`tkFight` 先定勝率再用 `btSim` 反推對手攻擊；兩者只在 `curTask` 存在時生效，非任務的宗門事件照舊。
- `tkOptPay` 是每個選項會入帳的貢獻與靈石，`tkPreview` 是清單與詳情用的範圍；`gainAmt` 是唯一的貢獻換算（含隊友分成），改倍率只改這裡。
- 選項用 `tkOut` 記下結果：`win` 辦成、`fail` 辦砸、`safe` 不冒險。只有 `win`（難度中以下也含 `safe`）給完成獎勵。
- 天工玉 `tgy`：`enhJade` 是畫面上的開關（不存檔），`enhRate` 已含加成，必成時不消耗。
- 測試在 `tests/tasks.py`。

## V17.6.76｜失敗結算與強化確認

- 任務失敗時 `taskEnd` 直接寫總額 `貢獻+X（基礎A＋苦勞B）`，`tkJoin` 會把內文原本那筆基礎貢獻拿掉；`pgGain` 認得後面的括號並放進方框。
- `enhAsk(u, run)` 是法寶頁與器房共用的強化確認；真正執行仍是 `enhArt`。彈窗出現後 350 毫秒內不接受點擊，避免連點直接按到確認。

## V17.6.77｜九幽、靈物、法則的橫式場景圖

- 圖檔 `img/jiuyou/`（9 張）、`img/lingwu/`（6 張）、`img/law/`（5 張），都是 1080×607 的 jpg 原檔，檔名照圖包。約 2.4 MB，不放進 `sw.js` 的預先下載清單，看過的會自動快取。
- `scene-art.js` 的 `lsPick(k)` 決定事件（`ev`）、戰鬥（`bt`）、結果（`res`）該放哪張；沒有指定的回傳 null，照舊用地點圖。`lsR` 只給這一次結果用（三種結局），換事件就清掉。
- 樣式 `.pg-art.ls`：圖鋪滿畫面上半部（最多 58%），下緣漸暗接標題；文字長時圖先縮。左右會裁掉，主角不在中間的圖在 `LS_X` 設水平位置。視窗標題帶 `data-ls="資料夾/檔名"` 就會變成整頁場景。
- `mile()` 是里程碑頁（法則領悟、法則融合、榜前六的靈物煉化完成）。閉關或事件途中達成的先記下，等手上的事跑完再依序顯示，看完回到出關頁或結果頁。以前直接用 `big()`，會被後面的視窗關掉或蓋掉。
- 測試在 `tests/scene_art.py`，也會逐一打開測試站「本版功能試玩」的「場景圖驗收」。

## V17.6.78｜種族境界用詞與對手名稱

- `realm-gates.js`：`rn(i)` 是玩家自己種族的境界名，`rx(字串)` 把系統文字裡的人族境界詞換成自己的叫法（人族與化形為人後原樣回傳，「築基丹」是丹名不換），`rnOf(存檔)` 照那個存檔的種族。新寫的系統文字提到玩家境界時一律用這三個，不要直接寫 `REALMS[..].n`；故人與敵人的境界照舊用 `REALMS`。
- `realm-words.js` 在最後載入，把丹藥說明、地點條件、里程碑、稱號條件與守關者台詞改成讀取時才換字。
- 存檔摘要（`slotMetaFrom`）多了 `race`、`hx`，舊摘要缺種族時會從存檔重建。
- `foe-catalog.js` 補上九幽的對手名稱；決戰由 `foeInfo` 直接回傳「九幽之主」。
- 測試在 `tests/race_words.py`。
- 九幽補圖：外圍（L1）、中層（L2）整層共用一張；`JY_LORD_ART` 是「成為九幽之主」四段；`JY_FIN_ART` 是任務「九幽之謎」的三種終局。`05-jiuyou-lord.jpg` 已由 10 取代，檔案保留、沒有使用。
- 天工玉：`jadeLine(a)` 是清單上每件法寶那一行；`#enhAskJade` 是確認彈窗裡的開關，與清單上方的開關共用 `enhJade`。

## V17.6.79｜封面、備份提醒、執念入道暫停開放

- 封面在 `device-tips.js`：每次開啟先顯示 `#cover`，按「進入遊戲」才進去；手機瀏覽器另附加到主畫面的教學（`coverTip`），從主畫面開啟、電腦或按過「不再提示」就只有封面。iPhone 主畫面版與 Safari 的存檔是分開的，所以要在開始玩之前提示；已有存檔時改成先教匯出。
- `COVER_ON` 只給測試用：其他測試把它換成 false，直接進遊戲。讀檔後才跳出的視窗由 `setDialogOpen` 的包裝把封面放回最上層。
- 備份提醒 `tipBak`：`S.flags.bakR` 記已提醒過的最高境界（每一世），`jx_tip_bak` 記這台裝置上次提醒的時間；只在首頁閒著時出現。
- 執念入道：`mode-menu.js` 的 `FATE_OPEN` 改成 true 就重新開放。說明頁原文在 `tests/fate-guide.txt`。資料、劇情、舊存檔流程都沒動；`tests/mobile.py` 會打開開關走一遍序章。
- 測試在 `tests/tips.py`。

## V17.6.80｜轉場與驗收情境

- 整頁場景的視窗本身不做淡入（第一格就是不透明底色），只淡入 `.card`：`modal()` 剛打開、或換了一張場景圖時，由 `pages-event.js` 加上 `pg-in`；同一頁更新不重播。
- 測試站「本版功能試玩」多兩類：人物圖驗收（`facePreview`，35 張可前後切換並當場檢查載入、變形、捲動）、仙階標籤與巔峰守關。
- 測試在 `tests/verify.py`（轉場用截圖數亮點，需要 Pillow）。

## V17.6.81｜封面改版

- `device-tips.js` 的 `coverShow(os,app,tip)`：自由問道（`data-cv=free`，有存檔時開 `coverSlots`）、繼續遊戲（`go`）、匯入存檔（`imp`）、加到主畫面（`tip`）。底部彈層都是 `.cv-sh > .cv-st`，點空白、返回鍵都只關彈層。
- 選存檔：`load` 換角色時不先存目前角色（剛讀檔、還沒動過），直接 `setCurSlot`＋`loadSave`；`new` 找第一個空槽；全滿時 `full`→`rep`→`new`＋槽號，舊存檔要到「入山修行」才被寫掉。創角草稿還在時，封面的主按鈕是「繼續創角」。
- 封面圖 `img/art/cover.webp` 是成品（調色、左右延伸、淡出都已經畫進去）：1:1，腳底在 78.1%、塔頂在 12%，`.cv-art` 用 cqw／cqh 讓腳底貼齊遊戲名。換圖要照這個比例，或改 `.215`、`1.507`。
- 遊戲名與副標用內嵌字型 `JX Cover`，只含「九霄修仙錄一世選擇道途」；改字要重做字型檔。
- 色調：`cover.webp` 用首頁插畫取色調成水墨灰，只留最下面那扇門是暖色；左右是鏡射延伸再淡出。底色與按鈕跟遊戲共用 `#0d0f0e`、`--gold`。
- 進遊戲的淡出：`shut()` 先關掉 `#cover`，內容搬到 `#coverOut`（popover）先淡到全黑、再露出後面；不支援 popover 或系統設定減少動態時直接切換。新玩家介紹頁由 `body.cv-bg` 接著顯示封面圖。
- 創角後的選模式頁移除：`openModePick` 在 `FATE_OPEN` 為 false 時直接走 `modeFree`（自由問道）。沒選模式就關掉的舊存檔，讀檔時照樣補成自由問道。重新開放執念時，封面的執念卡要一起改成可點。
- 測試在 `tests/tips.py`。

## V17.6.82｜事件與故事抽取重做

- `event-flow.js` 接管八個歷練／遊歷地點的 `pickEvent`（九幽、宗門、任務不變）。順序：找孩子支線 → 九幽魔將 → 優先事件 55% → 故人回音 → 故事 → 支線邀請 → 過客 → 可再遇 → 單次／日常。
- `evCls(e)`：`o` 單次、`q` 湖中奇遇、`k` 有條件可再遇、`r` 日常、`s` 小景。新事件預設是單次；材料樣板自動是日常；要當小景就標 `evSmall:1`。
- 存檔新欄位（舊檔缺值都可）：`S.evDone`（本世經歷過）、`S.evT`（各地趟數與日常冷卻）、`S.evN`／`S.evK`（可再遇的間隔）、`S.stRun`（連續故事趟數）、`S.stFu`／`S.qx`（奇遇後續）、`S.jyFail`（九幽同一關輸的次數）。舊檔第一次載入時由 `S.evSeen` 轉入單次紀錄。`newChar` 不帶這些欄位。
- `evSettle` 在 `choose()` 結算後呼叫：做完選擇才記；標籤含「改日再來」不記，只隔 20 趟。
- 故事：`stInfo` 判斷可接、占名額、到期日；同地最多 `ST_MAX=3`，等 24 個月以上或境界未到的不占名額；`st.v=1` 是下一趟保底；連兩趟後讓一趟。一般故事間隔上限改 6 個月，原本 24 個月以上、墜星湖、九幽維持原間隔。
- 奇遇後續：事件標 `fu:[地點]`、`w:0`，由 `stReady` 一起排。
- 九幽：`jyLift` 讓顯示、手動戰鬥、速戰速決用同一組難度；`jyReopen` 讓沒了斷界心的人回到最後一段。
- 測試在 `tests/fixes.py` 尾段。

## V17.6.83｜奇遇後續修正、27 則境界奇遇、故事輪流

- 奇遇選擇改存 `S.qyx`（原誤用清心丹的 `S.qx`，每次衝關被清掉）。`evInit` 會搬移，並讓舊檔遇過三則卻沒記到選擇的再遇一次。新增存檔欄位前先 grep 欄位名。
- `qiyu-realms.js`：27 則，`c` 用 `S.realm>=n` 開放；後續用 `QR_FU`（地點、記錄鍵、月數、哪些選擇有後續）。
- `S.evT[地點].sr`：同一地點連續故事趟數，滿 2 就讓一趟；`S.stRun` 全部地點合計滿 2 時，只有錯過一次以上的續章能接。`S.stLast` 判斷當場接續的段落算同一趟。
- `st.v` 改成錯過次數，錯過最多的先演；一條被選中時，其他到期的也加一次。
- `S.stNo`：故事開頭拒絕的次數與趟數；隔 20 趟再問，兩次就不再出（主線除外；標「勝算／把握」的失敗不算拒絕）。

## V17.6.84｜同一地點的節奏、行囊全部、收起未學會

- `evPlain(ev)`：採集、材料、小景、魔將、有得打的單次事件＝一般探索或戰鬥。`S.evT[地點].hv`＝連續故事類（故事、主線、奇遇、後續、回音），`.nr`＝連續沒有一般探索或戰鬥。`evRest(area)`：hv≥2 或 nr≥3 時，下一趟強制從日常池抽；`explore` 入口的奇遇、回音、燈也讓一趟。找孩子支線與魔將不受限。墜星湖同樣適用。
- 被讓開的續章照樣累加 `st.v`，之後優先。`EV_DAY` 降為 .15（強制換場已補足，整體約三成）。
- 行囊預設「全部」（`pgBagTab='all'`），`bagOpenCats` 指定分類的入口不變。`pgall`／`pgallt` 收起時，選著的未學會項目改選第一個學會的。

## V17.6.85｜坐化確認、制符空狀態

- 計趟所有地點同一套（`evTripMark`／`evRest`）：般→事→事，下一趟強制換場。說明文字改成「緊接著的那一趟」。
- `FUS.pick`：玩家自己點開的符才保留未學會的選取；關頁或收起清掉。沒有任何已學會的符且沒點開時顯示 `[data-empty=tal]`。
- 九幽結局兩處按鈕改 `yuanask`（確認視窗）→ `yuanman`（執行）；`yuanno` 用 `endHtml` 回到結局畫面。修為圓滿的閉關坐化本來就有確認，不重複問。

## V17.6.86｜故事前後一致、相似事件互斥、過客與材料文字

- 渡口官員：縣令只有周文遠；收鹽幫錢的一律是縣丞；單次事件的求雨縣令在臨水縣、年輕知縣在平江縣；窮書生（舊支線）當的是鄰縣縣令。
- 江神：《江神娶親》的老龜是江神；《江神交替》改由守印的老蚌精主持；《河妖傳聞》的大龜不是江神。
- 跨故事文字用 `⟪tnx:故事¦完結¦否則⟫`、`⟪tnf:故事:旗標¦有¦無⟫`；只能放在內文，不能放在選項結果（故人頁會存原文）。
- 內文寫了年數的段落，`gap` 要等於那個年數（月）。
- `event-canon.js`：`EV_RETIRE`（與多段故事同一件事，不再抽）、`EV_SAME`（一世一則，`evDone` 會查同組）。前文字當編號的事件要改文字，在這裡改 `t`，不要動原文。
- `passer-openings.js`：過客開場只由編號、見面次數、已認識人數決定，讀檔重開文字不變。改名只改 `npcs.txt` 並更新 `NPC_DIGEST`，存檔只認編號。
- `legacy/materials.js`：五種做法各五個寫法，筆數與順序不可變。

## V17.6.87｜築基、元嬰新內容與分批開放

- `events/realm-tales.js`：5 條故事、7 則單次；`systems/story-rewards.js`：`pctN` 獎勵（本階所需修為的 N%）、小境界開放、清河渡口舊內容分批。
- `e.rk` 是該內容所屬的大境界，玩家在該境界時優先抽到；`e.op` 是渡口舊內容的開放點，只擋還沒開始的。
