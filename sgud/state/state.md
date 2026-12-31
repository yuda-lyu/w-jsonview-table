# 狀態

本檔記已開發功能之最新狀態(只記現況;過程見 `sgud/exp/experience.md`).規則見 `sgud/rule/rulebook.md`.

## 功能現況

| 功能 | 狀態 | 規則 | 測試檔 |
|---|---|---|---|
| 物件與陣列以巢狀表格顯示,其餘之值以文字顯示 | 完成 | R1 | `unit-WJsonviewTable` |
| `Symbol`、無法轉為文字之值、`Date`、`RegExp`、`Error`、`Map`、`Set` 之顯示 | 完成(晚於 1.0.53) | R1 | `unit-WJsonviewTable` |
| 只列自身欄位 | 完成(晚於 1.0.53) | R2 | `unit-WJsonviewTable` |
| 輸入檢查、循環參照、失敗時不更動元素 | 完成(晚於 1.0.53) | R3 | `unit-WJsonviewTable` |
| 巢狀上限 50 層 | 完成(晚於 1.0.53) | R4 | `unit-WJsonviewTable`、`test/tools/checkInBrowser.mjs` |
| 設定物件不改寫、無效視為未給 | 完成(晚於 1.0.53) | R5 | `unit-WJsonviewTable` |
| 超連結:預設鍵 `url`、鍵之比對、協定之限制 | 完成(晚於 1.0.53) | R6 | `unit-WJsonviewTable` |
| 布林值之文字與圖片 | 完成(缺圖改以文字顯示為晚於 1.0.53) | R7 | `unit-WJsonviewTable` |
| 樣式限定於本套件之元素 | 完成(晚於 1.0.53) | R8 | `unit-css`、`test/tools/checkInBrowser.mjs` |
| README 範例可照抄執行,示範頁只傳入既有之設定 | 完成(npm 範例之修正為晚於 1.0.53,示範頁為晚於 1.0.54) | R9 | `unit-readme` |

## 已知缺口與待辦

- 刻意不做者見 R11.
- 奇偶列底色、列框線、滑鼠移入之底色從未生效而已刪除(R8);不補做成有效之樣式,外觀維持不變(2026-12-30 裁定).
- 真瀏覽器檢查不納入 `npm test`(不為此加開發依賴),改動樣式、節點結構或巢狀上限時依 R10 第 3 點執行.巢狀上限只在 Chromium 量測.

## 最近一輪:rl1983(2026-12-31,晚於 1.0.54)

- 程式之行為不變,原始碼只改 JSDoc.依外審寫明三項既有行為:設定物件只收一般物件並只讀自有欄位(R5)、循環參照與會拋錯之 getter 只檢查會顯示之前 50 層(R4)、`hyperlinks.target` 與 `bool.text` 須為非空字串(R5);前兩項之界線與示範頁所傳之設定(R9)各有一案.
- `examples/ex-formatter.html` 不再傳入不存在之 `expanded`,其餘示範頁所傳之設定皆存在.`docs/examples/` 於發布時產生.
- 驗證:全套 `npm test` 86 passing、0 failing.真瀏覽器檢查沒有重跑(樣式、節點結構與巢狀上限皆未改);最近一次為 2026-12-30,121 項通過,含未給設定時與 1.0.53 之 HTML 及計算後樣式相同.
