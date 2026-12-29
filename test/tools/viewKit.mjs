//viewKit, 於Node.js載入本套件之原始碼並讀出畫面內容
//  原始碼首行匯入css, Node.js不認得此副檔名, 故以載入掛鉤換成空模組; document換成假DOM
import { registerHooks } from 'module'
import { createDocument } from './fakeDom.mjs'


registerHooks({
    load(url, context, nextLoad) {
        if (url.endsWith('.css')) {
            return { format: 'module', source: '', shortCircuit: true }
        }
        return nextLoad(url, context)
    },
})


globalThis.document = createDocument()


//匯入須在掛鉤與document就緒之後
let { default: WJsonviewTable } = await import('../../src/WJsonviewTable.mjs')


let createElement = (tag) => document.createElement(tag)


//draw, 畫出資料並回傳其所在元素
let draw = (data, option) => {
    let root = createElement('div')
    WJsonviewTable(data, root, option)
    return root
}


//find, 取元素下某標籤之全部元素, 依出現順序
let find = (el, tag) => {
    return (el.childNodes || []).flatMap((v) => [...(v.tag === tag ? [v] : []), ...find(v, tag)])
}


//rows, 最外層表格之各列: [鍵(不顯示者為null), 值之顯示文字]
let rows = (root) => {
    let table = root.childNodes[0]
    return table.childNodes[0].childNodes.map((tr) => {
        let vs = tr.childNodes.map((v) => v.textContent)
        return vs.length === 1 ? [null, vs[0]] : vs
    })
}


//hrefs, 全部超連結之網址
let hrefs = (root) => find(root, 'a').map((v) => v.getAttribute('href'))


export {
    WJsonviewTable,
    createDocument,
    createElement,
    draw,
    find,
    rows,
    hrefs
}
