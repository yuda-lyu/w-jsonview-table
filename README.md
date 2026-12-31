# w-jsonview-table
A wrapper for json.human.js.

![language](https://img.shields.io/badge/language-JavaScript-orange.svg) 
[![npm version](http://img.shields.io/npm/v/w-jsonview-table.svg?style=flat)](https://npmjs.org/package/w-jsonview-table) 
[![license](https://img.shields.io/npm/l/w-jsonview-table.svg?style=flat)](https://npmjs.org/package/w-jsonview-table) 
[![npm download](https://img.shields.io/npm/dt/w-jsonview-table.svg)](https://npmjs.org/package/w-jsonview-table) 
[![npm download](https://img.shields.io/npm/dm/w-jsonview-table.svg)](https://npmjs.org/package/w-jsonview-table) 
[![jsdelivr download](https://img.shields.io/jsdelivr/npm/hm/w-jsonview-table.svg)](https://www.jsdelivr.com/package/npm/w-jsonview-table)

## 定位
於網頁元素內以巢狀表格展示JSON資料之工具

## 何時用 / 不適用
- 適用:網頁內把 JSON 物件以巢狀表格呈現供閱讀
- 適用:指定欄位值顯示為超連結,或自訂布林值之顯示文字
- 不適用:以樹狀展開收合檢視請用 `w-jsonview-tree`
- 不適用:需排序、篩選、編輯之資料表格請用 `w-aggrid-vue` 或 `w-table-vue`
- 不適用:Vue 2 畫面內之 JSON 檢視元件請用 `w-component-vue` 之 `WJsonView`

## API 一覽
<!-- wpt:api:start -->

| 名稱 | 參數 | 說明 |
| --- | --- | --- |
| WJsonviewTable | jsonObj, rootElem, [option], [option.showArrayIndex], [option.hyperlinks.enable], [option.hyperlinks.keys], [option.hyperlinks.target], [option.bool.showText], [option.bool.text], [option.bool.showImage], [option.bool.img] | 前端通過元素展示Json資料為表格，因 [Fork: [json.human.js](https://github.com/marianoguerra/json.human.js)] 的js與css設定無法進行模組化，自己下載來修改 |

<!-- wpt:api:end -->

## Example
To view some examples for more understanding, visit examples:
> **small data:** [ex-small.html](https://yuda-lyu.github.io/w-jsonview-table/examples/ex-small.html) [[source code](https://github.com/yuda-lyu/w-jsonview-table/blob/master/docs/examples/ex-small.html)]

> **large data:** [ex-large.html](https://yuda-lyu.github.io/w-jsonview-table/examples/ex-large.html) [[source code](https://github.com/yuda-lyu/w-jsonview-table/blob/master/docs/examples/ex-large.html)]

> **formatter:** [ex-formatter.html](https://yuda-lyu.github.io/w-jsonview-table/examples/ex-formatter.html) [[source code](https://github.com/yuda-lyu/w-jsonview-table/blob/master/docs/examples/ex-formatter.html)]

## Installation

### Using npm(ES6 module):
> **Note:** w-jsonview-table is not dependent on any package.
```alias
npm i w-jsonview-table
```
By import:
```alias
import jv from 'w-jsonview-table'

let data={a1:123,b1:'xyz',c1:[1.2,3.4,'5.6',false],d1:{cid:'WK2WHS',name:'peter',unique:false}}
let ele=document.querySelector('#id')

jv(data, ele)
```

### In a browser(UMD module):

Add script for w-jsonview-table.
```alias
<script src="https://yuda-lyu.github.io/w-jsonview-table/dist/w-jsonview-table.umd.js"></script>
```

Directly use:
```alias
let jv=window['w-jsonview-table']

let data={a1:123,b1:'xyz',c1:[1.2,3.4,'5.6',false],d1:{cid:'WK2WHS',name:'peter',unique:false}}
let ele=document.querySelector('#id')

jv(data, ele)
```

## 用法
取自 `examples/ex-small.html`:
```alias
<script src="https://yuda-lyu.github.io/w-jsonview-table/dist/w-jsonview-table.umd.js"></script>
<div id="view"></div>
<script>
    let jv = window['w-jsonview-table']
    let data = { a1: 123, b1: 'xyz', c1: [1.2, 3.4, '5.6', true], d1: { cid: 'WK2WHS', name: 'peter', unique: false } }
    jv(data, document.querySelector('#view'))
</script>
```

### 顯示規則
- 物件與陣列顯示為表格,可巢狀;其餘之值顯示為文字.資料內之文字一律照原文顯示,不解讀為 HTML.
- 第一個參數亦可為陣列或單一值(字串、數字、布林值、`null`).字串不解析:JSON 文字請先以 `JSON.parse` 轉換.
- 物件只列出自身之可列舉欄位,次序同 `Object.keys`.欄位全為繼承之物件(例如 `URL`)顯示 `(Empty Object)`,請先取出要看之欄位再傳入.
- `Date` 顯示 ISO 時間(不合法者為 `Invalid Date`),`RegExp` 與 `Error` 顯示其文字,`Map` 與 `Set` 只顯示型別名與個數(例如 `Map(2)`).
- 物件與陣列巢狀最多顯示 50 層,更深者以 `(Too Deep)` 代替,其內容不讀取,其餘內容照常顯示.

### 選項
```alias
jv(data, ele, {
    showArrayIndex: false,
    hyperlinks: { enable: true, keys: ['url', 'home'], target: '_blank' },
    bool: { text: { true: 'Yes', false: 'No' } },
})
```

| 選項 | 預設 | 說明 |
| --- | --- | --- |
| `showArrayIndex` | `true` | 是否顯示陣列各項之序號 |
| `hyperlinks.enable` | `false` | 是否產生超連結 |
| `hyperlinks.keys` | `['url']` | 要產生超連結之鍵.值為字串陣列者,其各項亦產生超連結.陣列直接位於陣列內時,其鍵為所在之序號 |
| `hyperlinks.target` | `'_blank'` | 超連結之開啟方式,須為非空字串 |
| `bool.text` | `{ true: 'true', false: 'false' }` | 布林值之顯示文字,兩個值各須為非空字串,不符者該值採用預設 |
| `bool.showImage` | `false` | 是否以圖片顯示布林值 |
| `bool.img` | 無 | 布林值之圖片網址,格式為 `{ true, false }`,兩張皆須給 |
| `bool.showText` | `true`;以圖片顯示時為 `false` | 是否顯示布林值之文字 |

- 會產生超連結之值:協定為 `http`、`https`、`mailto`、`tel` 之網址,以及不含協定之相對位址.其他協定、空字串與只有空白之字串只顯示文字.
- `bool.showText` 為 `false` 而沒有可用之圖片時(沒有開啟 `bool.showImage`,或 `bool.img` 缺任一張),仍顯示文字.
- 第三個參數與其內之 `hyperlinks`、`bool`、`bool.text`、`bool.img` 須為一般物件(物件字面值、`JSON.parse` 所得之物件,或原型為 `null` 之物件),且只讀取其自有欄位.類別之實例整個視為未給,繼承而來之設定視為未給.
- 選項之值不符者(例如 `null`、以 `1` 代替 `true`、文字給空字串)視為未給而採用預設.傳入之選項物件不會被改寫,可重複使用.

### 錯誤
下列情形拋出 `Error`,且元素之原有內容與類別不變:

| 情形 | 訊息 |
| --- | --- |
| 第二個參數不是元素(例如 `querySelector` 找不到而得 `null`) | `invalid rootElem: must be an element` |
| 資料含循環參照 | `invalid jsonObj: must not contain circular references` |

資料之 getter 拋錯時,該錯誤照原樣拋出,元素同樣不變.

循環參照與會拋錯之 getter 只檢查會顯示之前 50 層:位於第 51 層以下者不檢出,不拋錯,元素之內容照常取代.

## Breaking changes

### 晚於 1.0.53

| 情形 | 改前 | 改後 | 使用端該怎麼改 |
| --- | --- | --- | --- |
| 開啟 `hyperlinks.enable` 而未給 `hyperlinks.keys` | 沒有超連結 | `url` 之值產生超連結 | 不要者不開啟 `enable`,或給 `keys: []` |
| 超連結之值為其他協定、空字串或只有空白 | 產生超連結 | 只顯示文字 | 需要其他協定者自行產生連結 |
| `target` 為 `_blank` 之超連結 | 沒有 `rel` | 有 `rel="noopener noreferrer"` | 開啟之頁面需要來源頁資訊者,`target` 改用其他名稱 |
| `hyperlinks.keys` 含空字串、`'0'` 或數字 | 物件與陣列之判定不同,部分不產生超連結 | 兩者相同,一律以文字比對 | 不要者自 `keys` 移除 |
| 物件之繼承欄位 | 列出 | 不列出 | 需要者先複製為自身欄位再傳入 |
| 物件與陣列巢狀超過 50 層 | 照常顯示,約 90 層以上瀏覽器分頁停止運作 | 超過之處顯示 `(Too Deep)` | 需要看更深處者,取出該部分另行顯示 |
| `Date`、`RegExp`、`Map`、`Set`、`Error` | 顯示 `(Empty Object)`;有自身欄位者只列欄位 | 顯示其文字或個數;有自身欄位者另列欄位 | 不必改 |
| `Symbol`,或轉為文字時拋錯之函數 | 拋錯,其餘內容亦不顯示 | `Symbol` 顯示為文字,該類函數顯示 `(Unreadable)` | 不必改 |
| 資料含循環參照 | 拋出 `RangeError`,元素已被清空 | 拋出 `Error`,訊息見〈錯誤〉,元素不變 | 以 `RangeError` 判別者改為比對訊息 |
| 第二個參數不是元素 | 拋出 `TypeError` | 拋出 `Error`,訊息見〈錯誤〉 | 以 `TypeError` 判別者改為比對訊息 |
| 開啟 `bool.showImage` 而 `bool.img` 缺圖 | 顯示無效之圖片或拋錯 | 顯示文字 | 給齊兩張圖片 |
| 選項之值型別不符 | 依真假值判斷、拋錯或照樣採用 | 視為未給 | `1`、`'true'` 改為 `true`,`0`、`''` 改為 `false` |
| 第三個參數或其內之 `hyperlinks`、`bool`、`bool.text`、`bool.img` 為類別之實例,或其設定為繼承而來 | 採用 | 視為未給 | 改以物件字面值列出各設定 |
| 傳入之選項物件 | 被填入預設值,第二次使用時結果可能不同;凍結之物件拋錯 | 不改寫 | 原由該物件讀取預設值者改為自行給定 |
| 自訂樣式以單一類別覆寫本套件之樣式(例如 `.jh-value`) | 有作用 | 部分樣式之優先序提高而蓋過該覆寫 | 選擇器前加 `.CompCssDJsonViewTable` 並載入於本套件之後 |
| 頁面內其他使用 `jh-` 類別之元素 | 部分受本套件之樣式影響 | 不受影響 | 原依賴該樣式者自行指定 |

## Documentation
To view documentation or get support, visit [docs](https://yuda-lyu.github.io/w-jsonview-table/global.html).
