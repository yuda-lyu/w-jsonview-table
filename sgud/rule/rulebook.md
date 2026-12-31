# 規則帳本

本檔為套件設計與開發階段之規則帳本(藍圖),為要求程式碼須長成什麼樣,或由規格產出之測試(項目/說明/流程)有哪些,包含軸、單一擁有者、已知限制、破壞性變更紀錄,以及對應是哪些測試檔案或指令等,由agent自行編列、擴充與維護.當前已做到哪些記於`sgud/state/state.md`.過長時依類型拆為`rulebook_<類型>.md`,本檔只留索引.

## 索引

| 條 | 規則 | 測試 |
|---|---|---|
| R1 | 各種值如何顯示,轉為文字時不拋錯 | `unit-WJsonviewTable`〈各種值之顯示〉 |
| R2 | 物件只列自身之可列舉欄位,每個欄位只讀一次 | 同檔〈物件之欄位〉 |
| R3 | 先檢查輸入並產生全部內容,才更動元素 | 同檔〈放入元素與失敗時不更動〉 |
| R4 | 巢狀上限 50 層 | 同檔〈巢狀之上限〉 |
| R5 | 設定物件:不改寫、只讀一次、無效視為未給 | 同檔〈設定物件〉 |
| R6 | 超連結之鍵與位址 | 同檔〈超連結〉 |
| R7 | 布林值之文字與圖片 | 同檔〈布林值〉 |
| R8 | 樣式限定於本套件之元素,沒有無效之選擇器 | `unit-css` |
| R9 | README 之範例須可照抄執行 | `unit-readme` |
| R10 | 測試之載入方式、假 DOM 與真瀏覽器檢查 | `test/tools/` |
| R11 | 界限(刻意不做) | — |

盤點指令皆於套件根執行.

## R1 值之顯示

1. 物件與陣列為巢狀表格,其餘之值為文字.未給設定時,JSON 資料之畫面(節點、類別、計算後樣式)為對外之承諾,改動時以 R10 之檢查與改版前比對.
2. 資料之文字(含鍵、布林值之自訂文字)只由 `sn` 以文字節點放入,不以字串指派 HTML.
3. 轉為文字只用 `toText`,任何值皆不拋錯:`Symbol('x')` 為 `Symbol(x)`,`BigInt` 為其數字,轉換時拋錯者為 `(Unreadable)`.一個值無法顯示時,其他欄位照常顯示.
4. 內容不在自身欄位內之內建物件由 `getBuiltinText` 取文字:`Date` 為 ISO 時間或 `Invalid Date`,`RegExp`、`Error`、`DOMException` 為其文字(`Error` 為 `名稱: 訊息`),`Map`、`Set` 為型別名與個數,不展開.類別為 `jh-type-unk`.另有自身欄位者(例如 `Error` 之 `code`),文字之下再列欄位表格,不可只顯示其一.取文字時拋錯者視為一般物件.

- 盤點:`git grep -nE "createTextNode|innerHTML|outerHTML|insertAdjacentHTML|document\.write" -- src/*.mjs`,2 處:`sn` 內 1 處,另 1 處為註解(已套);`git grep -nE "toText\(|String\(" -- src/*.mjs`,6 處:`toText` 之宣告、內文與呼叫各 1,`getBuiltinText` 內 2(在 `try` 內),`isLinkKey` 之鍵 1(已套).

## R2 物件之欄位

1. 只列 `Object.keys` 所得之鍵,次序相同;繼承者不列.欄位全為繼承之物件(`URL`、`DOMRect` 等平台物件)因此顯示 `(Empty Object)`,README 請使用端先取出要看之欄位.姊妹套件 `w-jsonview-tree` 對繼承欄位刻意照列,兩者不同.
2. 判定型別、顯示與產生連結所用之值為同一次讀取所得(欄位可能為 getter).

- 盤點:`git grep -nE "data\[|Object\.keys\(| in data" -- src/*.mjs`,3 處:`Object.keys` 1 處,物件與陣列各讀 1 處(已套).

## R3 輸入檢查與副作用之次序

1. 先檢查 `rootElem`,再讀設定並產生全部內容(循環參照於此時判定),皆成功後才清空元素、加類別、放入內容.任何拋錯皆不更動元素之內容與類別.
2. 訊息為固定文字,不含輸入值:`invalid rootElem: must be an element`、`invalid jsonObj: must not contain circular references`.
3. 元素以 `nodeType === 1` 判定,不用 `instanceof Element`:其他框架(iframe)之元素亦須可用.
4. 循環參照以祖先集合判定並拋錯,與 `w-jsonview-tree` 相同;同一物件於多處重複出現者照常完整顯示.不以標記代替:互相參照之物件以標記顯示時,每一條不重複之路徑都會展開,列數可達指數量級.
5. 清空用 `textContent`:啟用 Trusted Types 之頁面會拒絕以字串指派 `innerHTML`.

- 盤點:`git grep -nE "rootElem\.|throw new Error" -- src/*.mjs`,共 6 處:拋錯 2 處,檢查 1 處,更動元素 3 處且相連於 `Init` 之末(已套).

## R4 巢狀上限

1. 物件與陣列合計最多 50 層表格(`MAX_DEPTH`),第 51 層起有內容之物件與陣列顯示 `(Too Deep)`,類別同該型別之空值(`jh-type-object jh-empty`、`jh-type-array jh-empty`);同層其餘之值與空物件、空陣列照常顯示,不拋錯.
2. 只由 `nest` 計算層數,物件與陣列皆經過它.循環參照與資料之 getter 拋錯(R3)因此只檢查會顯示之前 50 層:第 51 層起之物件與陣列不讀取其欄位,該處之循環參照與會拋錯之 getter 不檢出,元素照常取代;第 50 層之欄位直接指回上層者仍為循環參照(先判循環,後判層數).不另掃描全部層數:掃描須走訪不顯示之資料,巢狀過深者又會使呼叫堆疊溢位.
3. 上限之依據為瀏覽器排版巢狀表格之能力,不是呼叫堆疊:超過時不是拋錯,而是整個分頁當掉,程式無法攔截.以逐層包一層之資料實測,物件、陣列、交錯三種資料之結果相同(無頭 Chromium 161,2026-12-30):

| 外層容器 | 可顯示之最深層數 | 當掉之層數 |
|---|---|---|
| 無 | 94 | 95 |
| 40 層區塊 | 73 | 75 |
| 40 層 flex | 76 | 78 |
| 40 層直向 flex | 71 | 73 |
| 20 層 grid | 79 | 81 |
| 20 層捲動容器(`position: relative` 加 `overflow: auto`) | 82 | 84 |
| 10 層表格 | 84 | 86 |
| 20 層 `inline-block` | 37 | 38 |

4. 50 層於一般頁面之外層容器內皆有餘裕;連續 20 層 `inline-block` 內仍會當掉,屬罕見之版面,不為此再降低上限.沒有量測 Firefox 與 Safari.
5. 改動上限、儲存格或表格之樣式時,重跑 R10 之真瀏覽器檢查.

- 盤點:`git grep -nE "MAX_DEPTH|nest\(" -- src/*.mjs`,5 處:上限之宣告與使用各 1,`nest` 之宣告 1、呼叫 2(已套).

## R5 設定物件

1. 設定只於進入時由 `getOptions` 讀取,產生各鍵皆有值之新物件,其後只用該物件;不寫入呼叫端之物件(凍結者亦可用),同一物件連續使用之結果相同.
2. 只由 `getOwn` 讀取:設定物件與其內之 `hyperlinks`、`bool`、`bool.text`、`bool.img` 須為一般物件(原型為 `Object.prototype` 或 `null`),且只取自有欄位,類別之實例與繼承而來之設定視為未給;每個鍵只讀一次,讀取時拋錯者視為未給.
3. 值之型別不符者視為未給而採用預設,不拋錯:開關只有 `true`(`showArrayIndex` 只有 `false`)會改變預設,文字(`hyperlinks.target`、`bool.text` 之兩值)須為非空字串,`keys` 須為陣列.
4. 預設值與上列兩點之限制以 JSDoc 與 README〈選項〉為準,三處須一致.

- 盤點:`git grep -nE "getOwn\(|getStr\(" -- src/*.mjs`,共 17 列,皆在讀取設定之函數內(已套);`git grep -nwE "option" -- src/*.mjs`,註解以外 8 處,`getOptions` 以外沒有讀取其欄位者(已套).

## R6 超連結

1. 鍵之判定只在 `isLinkKey`,物件與陣列共用:鍵一律轉為文字後與 `keys`(數字亦轉為文字)比對,不以真假值略過空字串與 `0`.
2. 陣列各項沿用該陣列之鍵;陣列直接位於陣列內時,其鍵為所在之序號.最上層之陣列沒有鍵,各項不產生連結.
3. 位址之判定只在 `isLinkAddress`:去頭尾空白後為空者不產生連結;以 `URL` 解析後之協定為 `http`、`https`、`mailto`、`tel`,或不含協定之相對位址,才產生連結.一律看解析之結果,不比對字串開頭.
4. 不產生連結者照原文顯示為文字.
5. `target` 為 `_blank`(不分大小寫)者加 `rel="noopener noreferrer"`.
6. 協定之判定自寫於本套件:`w-jsonview-tree` 沒有此功能,`wsemi` 之網址判斷只收 `http` 與 `https`,且本套件零依賴.

- 盤點:`git grep -nE "linkNode\(|isLinkKey\(|isLinkAddress\(" -- src/*.mjs`,7 處:宣告 3,`isLinkKey` 之呼叫 2(物件、陣列),`isLinkAddress` 與 `linkNode` 之呼叫各 1 且相連於 `cell`(已套).

## R7 布林值

1. 預設顯示文字 `true`、`false`.
2. `showImage` 為 `true` 且兩張圖片皆為非空白字串才以圖片顯示;缺任一張者兩個值皆以文字顯示,不輸出無效之 `src`.
3. 以圖片顯示時,`showText` 為 `true` 才另有文字.沒有以圖片顯示時,不論 `showText` 一律有文字,否則看不到值.

## R8 樣式

1. 每個選擇器(含逗號後各個)皆以 `.CompCssDJsonViewTable ` 起首,不影響頁面內其他使用 `jh-` 類別之元素.
2. 每個選擇器皆須對得到本套件產生之元素.
3. 晚於 1.0.53 刪除之無效規則:以 `.jh-type-object > tr`、`.jh-type-array > tr` 指定之奇偶列底色、列框線、末列底線與滑鼠移入之底色.表格與列之間有 `tbody`,該等規則從未生效,刪除不改變畫面.要加入這些效果者屬新功能,須另行決定.

- 盤點:`git grep -nE "^\.jh|, *\.jh" -- src/*.css`,0 處;`git grep -nE "> tr" -- src/*.css`,0 處.逗號後換行者由 `unit-css` 檢查.

## R9 README 之範例

README 內呼叫本套件之程式碼區塊,由 `unit-readme` 逐段實跑.增刪範例時,同步該檔第 1 案之區塊數.

`examples/` 各檔呼叫本套件時傳入之設定,須為 README〈選項〉表所列者,由同檔檢查(呼叫須寫於一行內才取得到).`docs/examples/` 為發布時由 `examples/` 產生,不手改.

- 盤點:`git grep -nE "\bjv\(" -- examples`,4 處,其中 1 處有傳入設定(已套).

## R10 測試之載入方式與真瀏覽器檢查

1. 原始碼首行匯入 css 而 Node.js 不認得,測試一律經 `test/tools/viewKit.mjs` 載入(以 `registerHooks` 將 css 換為空模組).
2. 單元測試用 `test/tools/fakeDom.mjs`,不含樣式、排版與 HTML 解析;其 `outerHTML` 由第 3 點核對與真瀏覽器相同.
3. 改動樣式、節點結構或巢狀上限時,執行 `node test/tools/checkInBrowser.mjs --from <已安裝 w-playwright 之資料夾> --base <改版前之 src 資料夾>`:核對假 DOM、改版前後之 `outerHTML` 與計算後樣式(含滑鼠移入)、本套件以外之元素不受影響、過深之資料於各種外層容器內仍能顯示.末行 `fail=0` 才算通過.本套件沒有依賴 `w-playwright`,故不在 `npm test` 內.
4. 比對用之資料在 `test/tools/cases.mjs`:`same` 為改版前後須相同者,刻意改變顯示者放 `other`.

## R11 界限(刻意不做)

| 情形 | 現行行為 | 不做之理由 |
|---|---|---|
| `Map`、`Set` 之內容 | 只顯示型別名與個數 | 非 JSON 資料,展開屬新功能 |
| 稀疏陣列之空槽 | 依 `length` 逐項列出,顯示 `undefined` | JSON 陣列沒有空槽 |
| 資料之 getter 拋錯 | 該錯誤照原樣拋出,元素不變(R3) | JSON 資料沒有 getter;攔下會掩蓋使用端之錯誤 |
| 同一物件重複出現 | 每處皆完整顯示 | 與 JSON 序列化之結果相同 |
| 字串為 JSON 文字 | 顯示為字串,不解析 | 無從判斷使用端之用意 |
| 元素在 iframe 或 Shadow DOM 內 | 各節點由執行本套件之文件建立,樣式須由使用端載入該處 | 沒有使用端提出需求 |

要改變任一列者,先改本表與 README〈顯示規則〉,再改程式與測試.

## 破壞性變更紀錄

見 README〈Breaking changes〉.
