import assert from 'assert/strict'
import fs from 'fs'
import postcss from 'postcss'
import * as cheerio from 'cheerio'
import { draw } from './tools/viewKit.mjs'


//樣式檔之守門(R8): 全部選擇器限定於本套件之元素內, 且皆對得到畫面上之元素


let SCOPE = '.CompCssDJsonViewTable '


//getSelectors, 樣式檔內全部選擇器, 逗號群組逐一列出
let getSelectors = (css) => {
    let r = []
    postcss.parse(css).walkRules((rule) => {
        r.push(...rule.selectors)
    })
    return r
}


//getUnscoped, 未限定於本套件元素內之選擇器
let getUnscoped = (selectors) => selectors.filter((v) => !v.startsWith(SCOPE))


//getUnused, 對不到畫面上任何元素之選擇器, 滑鼠移入之條件不計
let getUnused = (selectors, html) => {
    let $ = cheerio.load(html)
    return selectors.filter((v) => $(v.replace(/:hover\b/g, '')).length === 0)
}


describe('WJsonviewTable.css(R8)', function() {

    let selectors = getSelectors(fs.readFileSync(new URL('../src/WJsonviewTable.css', import.meta.url), 'utf8'))

    //含全部種類之值之畫面
    let html = draw({ i: 1, d: 1.5, s: 'x', es: '', t: true, f: false, n: null, o: {}, l: [1], url: '/x' }, {
        hyperlinks: { enable: true },
        bool: { showImage: true, showText: true, img: { true: 'y.png', false: 'n.png' } },
    }).outerHTML

    it('should limit every selector to the elements of this package', function() {
        assert.ok(selectors.length > 20)
        assert.deepEqual(getUnscoped(selectors), [])
        assert.deepEqual(getUnscoped(getSelectors(`${SCOPE}.a, .b{ color: red }\r\n.c{ color: red }`)), ['.b', '.c'])
    })

    it('should have no selector that matches nothing', function() {
        assert.deepEqual(getUnused(selectors, html), [])
        assert.deepEqual(getUnused([`${SCOPE}.jh-type-object > tr`, `${SCOPE}.jh-type-object tr:hover`], html), [`${SCOPE}.jh-type-object > tr`])
    })

})
