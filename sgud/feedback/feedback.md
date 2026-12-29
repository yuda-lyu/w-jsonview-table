# 回饋

本檔記任務結束時對自有套件、全域技能、全域設定之調整提案,一條一列,只增不改;處置結果另記一列並寫明承接哪一條.

| 日期 | 類別 | 對象 | 內容 | 依據 |
|---|---|---|---|---|
| 2026-12-30 | 自有套件 | w-playwright | #1 於 Node.js 載入時,若全域已有 `document`(jsdom 或假 DOM 之測試),拋出 `ERR_INVALID_URL` 而無法載入:打包後之程式以有無 `document` 判斷是否在瀏覽器內.建議改以 `process.versions.node` 判斷,或於 README 寫明須先於假 `document` 載入 | 1.0.21,先設 `globalThis.document` 再載入即重現;未設者正常 |
| 2026-12-30 | 自有套件 | w-jsonview-table | #2 `package.json` 之 `repository.url` 指向 `w-jsonview-tree`,npm 頁面之原始碼連結因此錯誤 | `package.json` 之 `repository` |
| 2026-12-30 | 自有套件 | w-jsonview-tree | #3 對繼承之可列舉欄位照列,本套件晚於 1.0.53 起只列自身欄位,同一份資料於兩套件之顯示不同.如要一致,須擇一並同步兩邊帳本 | 本帳本 R2;`w-jsonview-tree` 帳本 R5 |
| 2026-12-30 | 處置 | w-jsonview-table | #4 承接 #2:`repository.url` 已改為 `w-jsonview-table`(晚於 1.0.53) | `package.json` |
| 2026-12-30 | 處置 | w-jsonview-tree、w-jsonview-table | #5 承接 #3:兩套件各自維持.JSON 資料沒有繼承欄位,不受影響;README 已寫明本套件之顯示 | 本帳本 R2 |
