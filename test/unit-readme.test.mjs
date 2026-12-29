import assert from 'assert/strict'
import fs from 'fs'
import { WJsonviewTable, createElement, rows, hrefs } from './tools/viewKit.mjs'


//取README內全部呼叫本套件之程式碼區塊, 逐段實跑(R9)
let readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
let blocks = [...readme.matchAll(/```alias\n([\s\S]*?)```/g)].map((m) => m[1]).filter((c) => c.includes('jv('))


//toCode, 去除匯入列與script、div標籤, 只留可執行之程式碼
let toCode = (block) => {
    return block
        .replace(/^import jv from 'w-jsonview-table'$/m, '')
        .replace(/^<script src=.*$/m, '')
        .replace(/^<div .*$/m, '')
        .replace(/^<\/?script>$/gm, '')
}


describe('README(R9)', function() {

    it('should have four examples: npm, browser, usage and options', function() {
        assert.equal(blocks.length, 4)
        assert.ok(blocks[0].includes(`import jv from 'w-jsonview-table'`))
        assert.ok(blocks[1].includes(`window['w-jsonview-table']`))
        assert.ok(blocks[2].includes('<script>'))
        assert.ok(blocks[3].startsWith('jv(data, ele, {'))
    })

    it('should apply every setting of the options example', function() {
        let ele = createElement('div')
        let data = { url: '/x', home: ['/y'], other: '/z', list: ['a'], yes: true, no: false }
        let run = new Function('jv', 'data', 'ele', `'use strict'\n${blocks[3]}`) // eslint-disable-line no-new-func
        run(WJsonviewTable, data, ele)
        assert.deepEqual(hrefs(ele), ['/x', '/y'])
        assert.deepEqual(rows(ele), [['url', '/x'], ['home', '/y'], ['other', '/z'], ['list', 'a'], ['yes', 'Yes'], ['no', 'No']])
    })

    blocks.slice(0, 3).forEach((block, i) => {
        it(`should draw the data into the selected element by example ${i + 1}`, function() {
            let root = createElement('div')
            let sels = []
            let document = {
                querySelector: (sel) => {
                    sels.push(sel)
                    return root
                },
            }

            //npm範例之jv由匯入取得, 瀏覽器範例之jv由window取得
            let names = block.includes('import jv') ? ['jv', 'document'] : ['window', 'document']
            let args = block.includes('import jv') ? [WJsonviewTable, document] : [{ 'w-jsonview-table': WJsonviewTable }, document]
            let run = new Function(...names, `'use strict'\n${toCode(block)}`) // eslint-disable-line no-new-func
            run(...args)

            assert.equal(sels.length, 1)
            let r = rows(root)
            assert.deepEqual(r.map((v) => v[0]), ['a1', 'b1', 'c1', 'd1'])
            assert.deepEqual(r[0], ['a1', '123'])
            assert.deepEqual(r[3], ['d1', 'cidWK2WHSnamepeteruniquefalse'])
        })
    })

})
