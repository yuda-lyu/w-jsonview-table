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
| WJsonviewTable | jsonObj, rootElem, [option], [option.showArrayIndex], [option.hyperlinks.enable], [option.hyperlinks.keys], [option.hyperlinks.target], [option.bool.showText], [option.bool.text] | 前端通過元素展示Json資料為表格，因 [Fork: [json.human.js](https://github.com/marianoguerra/json.human.js)] 的js與css設定無法進行模組化，自己下載來修改 |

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

jv(data, element)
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

## Documentation
To view documentation or get support, visit [docs](https://yuda-lyu.github.io/w-jsonview-table/global.html).
