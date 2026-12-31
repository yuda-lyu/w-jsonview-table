import assert from 'assert/strict'
import { WJsonviewTable, createDocument, createElement, draw, find, rows, hrefs } from './tools/viewKit.mjs'


//各describe之編號為規則帳本(sgud/rule/rulebook.md)之條號


//有原內容之元素
let genUsedRoot = () => {
    let root = createElement('div')
    root.className = 'mine'
    root.appendChild(createElement('p'))
    return root
}


//斷言元素維持genUsedRoot之原樣
let assertUntouched = (root) => {
    assert.equal(root.outerHTML, '<div class="mine"><p></p></div>')
}


//造k層之巢狀資料, 物件與陣列交錯, 最內層為值'end'
let genDeep = (k) => {
    let v = 'end'
    for (let i = 0; i < k; i++) {
        v = i % 2 ? [v] : { a: v }
    }
    return v
}


//links, 開啟超連結後之全部網址
let links = (data, keys) => hrefs(draw(data, { hyperlinks: { enable: true, keys } }))


//toString會拋錯之函數
let genBadFunction = () => {
    let f = () => 1
    f.toString = () => {
        throw new Error('from toString')
    }
    return f
}


describe('WJsonviewTable', function() {

    describe('各種值之顯示(R1)', function() {

        it('should draw objects and arrays as nested tables, and other values as text', function() {
            let root = draw({ i: 1, d: 1.5, s: 'x', es: '', t: true, f: false, n: null, o: {}, l: [], c: [2, { k: 'v' }] })
            let row = (k, v) => `<tr><th class="jh-key jh-object-key">${k}</th><td class="jh-value jh-object-value">${v}</td></tr>`
            let item = (k, v) => `<tr><th class="jh-key jh-array-key">${k}</th><td class="jh-value jh-array-value">${v}</td></tr>`
            let inner = `<table class="jh-type-object"><tbody class="">${row('k', '<span class="jh-type-string">v</span>')}</tbody></table>`
            assert.equal(root.outerHTML, [
                '<div class="CompCssDJsonViewTable"><table class="jh-type-object jh-root"><tbody class="">',
                row('i', '<span class="jh-type-int jh-type-number">1</span>'),
                row('d', '<span class="jh-type-float jh-type-number">1.5</span>'),
                row('s', '<span class="jh-type-string">x</span>'),
                row('es', '<span class="jh-type-string jh-empty">(Empty Text)</span>'),
                row('t', '<div><span class="jh-type-bool-true">true</span></div>'),
                row('f', '<div><span class="jh-type-bool-false">false</span></div>'),
                row('n', '<span class="jh-type-unk">null</span>'),
                row('o', '<span class="jh-type-object jh-empty">(Empty Object)</span>'),
                row('l', '<span class="jh-type-array jh-empty">(Empty List)</span>'),
                row('c', `<table class="jh-type-array"><tbody class="">${item(0, '<span class="jh-type-int jh-type-number">2</span>')}${item(1, inner)}</tbody></table>`),
                '</tbody></table></div>',
            ].join(''))
        })

        it('should draw a single value', function() {
            assert.equal(draw('abc').outerHTML, '<div class="CompCssDJsonViewTable"><span class="jh-type-string jh-root">abc</span></div>')
        })

        it('should show tags in a key, a value and the text of a boolean as text', function() {
            let root = draw({ '<b>k</b>': '<i>v</i>', 't': true }, { bool: { text: { true: '<u>y</u>' } } })
            assert.deepEqual(rows(root), [['<b>k</b>', '<i>v</i>'], ['t', '<u>y</u>']])
            assert.deepEqual(['b', 'i', 'u'].flatMap((tag) => find(root, tag)), [])
        })

        it('should show a symbol, a bigint, undefined and a function as text', function() {
            let f = () => 1
            let root = draw({ s: Symbol('x'), b: 123n, u: undefined, f })
            assert.deepEqual(rows(root), [['s', 'Symbol(x)'], ['b', '123'], ['u', 'undefined'], ['f', '() => 1']])
            assert.deepEqual(find(root, 'span').map((v) => v.className), ['jh-type-unk', 'jh-type-unk', 'jh-type-unk', 'jh-type-function'])
        })

        it('should keep showing the other fields when a value can not be turned into text', function() {
            assert.deepEqual(rows(draw({ a: 1, f: genBadFunction(), z: 2 })), [['a', '1'], ['f', '(Unreadable)'], ['z', '2']])
        })

        it('should show the text of Date, RegExp and Error, and the size of Map and Set', function() {
            let root = draw([new Date(0), new Date(NaN), /a/gi, new TypeError('bad'), new DOMException('stop', 'AbortError'), new Map([['k', 1]]), new Set([1, 2])])
            let texts = ['1970-01-01T00:00:00.000Z', 'Invalid Date', '/a/gi', 'TypeError: bad', 'AbortError: stop', 'Map(1)', 'Set(2)']
            assert.deepEqual(rows(root), texts.map((v, i) => [String(i), v]))
            assert.deepEqual(find(root, 'span').map((v) => v.className), texts.map(() => 'jh-type-unk'))
        })

        it('should show the text of an Error above its own fields', function() {
            let root = draw(Object.assign(new Error('bad'), { code: 'E1' }))
            assert.equal(root.outerHTML, [
                '<div class="CompCssDJsonViewTable"><div class=" jh-root"><span class="jh-type-unk">Error: bad</span>',
                '<table class="jh-type-object"><tbody class=""><tr><th class="jh-key jh-object-key">code</th><td class="jh-value jh-object-value"><span class="jh-type-string">E1</span></td></tr></tbody></table>',
                '</div></div>',
            ].join(''))
        })

        it('should show an Error of which the text can not be read as an object', function() {
            let e = new Error('bad')
            let value = () => {
                throw new Error('from toString')
            }
            Object.defineProperty(e, 'toString', { value })
            assert.deepEqual(rows(draw({ e, z: 1 })), [['e', '(Empty Object)'], ['z', '1']])
        })

    })

    describe('物件之欄位(R2)', function() {

        it('should list only own enumerable fields, in the order of Object.keys', function() {
            let data = Object.create({ inherited: 1 })
            Object.assign(data, { b: 1, 2: 2, a: 3, 1: 4 })
            Object.defineProperty(data, 'hidden', { value: 5, enumerable: false })
            assert.deepEqual(rows(draw(data)), [['1', '4'], ['2', '2'], ['b', '1'], ['a', '3']])
            assert.deepEqual(rows(draw(data)).map((v) => v[0]), Object.keys(data))
        })

        it('should show an object with inherited fields only as an empty object', function() {
            assert.equal(draw(Object.create({ inherited: 1 })).textContent, '(Empty Object)')
        })

        it('should read each field once', function() {
            let n = 0
            let data = {
                get url() {
                    n += 1
                    return n === 1 ? '/first' : 'mailto:second'
                },
            }
            assert.deepEqual(links(data, ['url']), ['/first'])
            assert.equal(n, 1)
        })

    })

    describe('放入元素與失敗時不更動(R3)', function() {

        it('should replace the content of the element, keep its class and add the class of this package once', function() {
            let root = genUsedRoot()
            WJsonviewTable({ a: 1 }, root)
            WJsonviewTable({ b: 2 }, root)
            assert.equal(root.childNodes.length, 1)
            assert.deepEqual(rows(root), [['b', '2']])
            assert.equal(root.className, 'mine CompCssDJsonViewTable')
        })

        it('should replace the content of the element in a page that requires trusted types', function() {
            let root = createDocument({ trustedTypes: true }).createElement('div')
            root.appendChild(createElement('p'))
            WJsonviewTable({ a: 1 }, root)
            assert.deepEqual(rows(root), [['a', '1']])
            assert.equal(root.childNodes.length, 1)
        })

        let kpRoot = [['undefined', undefined], ['null', null], ['a selector', '#id'], ['a number', 1], ['an object', {}], ['a text node', { nodeType: 3 }]]
        kpRoot.forEach(([name, rootElem]) => {
            it(`should throw when rootElem is ${name}`, function() {
                assert.throws(() => WJsonviewTable({ a: 1 }, rootElem), { name: 'Error', message: 'invalid rootElem: must be an element' })
            })
        })

        let genCircular = {
            'an object that contains itself': () => {
                let v = { a: 1 }
                v.self = v
                return v
            },
            'an array that contains itself': () => {
                let v = [1]
                v.push(v)
                return v
            },
            'a circular reference below the top level': () => {
                let v = { a: { b: [] } }
                v.a.b.push(v.a)
                return v
            },
        }
        Object.keys(genCircular).forEach((name) => {
            it(`should throw and leave the element untouched for ${name}`, function() {
                let root = genUsedRoot()
                let data = genCircular[name]()
                assert.throws(() => WJsonviewTable(data, root), { name: 'Error', message: 'invalid jsonObj: must not contain circular references' })
                assertUntouched(root)
            })
        })

        it('should show an object that is referred to several times without a circular reference', function() {
            let o = { x: 1 }
            let l = [2]
            assert.deepEqual(rows(draw({ p: o, q: [o, o], r: l, s: l })), [['p', 'x1'], ['q', '0x11x1'], ['r', '02'], ['s', '02']])
        })

        it('should pass on the error of a getter and leave the element untouched', function() {
            let root = genUsedRoot()
            let data = {
                a: 1,
                get b() {
                    throw new Error('from getter')
                },
            }
            assert.throws(() => WJsonviewTable(data, root), { message: 'from getter' })
            assertUntouched(root)
        })

    })

    describe('巢狀之上限(R4)', function() {

        it('should show 50 levels in full', function() {
            let root = draw(genDeep(50))
            assert.equal(find(root, 'table').length, 50)
            assert.ok(root.textContent.endsWith('end'))
        })

        it('should show a mark in place of the objects and arrays from the 51st level on', function() {
            let kpClass = { 51: 'jh-type-object jh-empty', 52: 'jh-type-array jh-empty' }
            Object.keys(kpClass).forEach((k) => {
                let root = draw(genDeep(Number(k)))
                let span = find(root, 'span')[0]
                assert.equal(find(root, 'table').length, 50)
                assert.equal(span.textContent, '(Too Deep)')
                assert.equal(span.className, k === '51' ? kpClass[51] : kpClass[52])
            })
        })

        it('should show the values beside the mark, including empty objects and arrays', function() {
            let data = { v: 1, o: {}, l: [], deep: { x: 1 }, z: 2 }
            for (let i = 0; i < 49; i++) {
                data = [data]
            }
            let root = draw(data)
            let inner = find(root, 'table')[49]
            let vs = inner.childNodes[0].childNodes.map((tr) => tr.childNodes[1].textContent)
            assert.deepEqual(vs, ['1', '(Empty Object)', '(Empty List)', '(Too Deep)', '2'])
        })

        //只檢查會顯示之前50層: 第51層起之物件與陣列不讀取其內容
        it('should notice a circular reference or a getter that throws within the 50 shown levels only', function() {
            let genCircular = () => {
                let v = { a: 1 }
                v.self = v
                return v
            }
            let genGetter = () => ({
                get b() {
                    throw new Error('from getter')
                },
            })
            let wrap = (v, k) => { //v位於第k+1層
                for (let i = 0; i < k; i++) {
                    v = i % 2 ? [v] : { x: v }
                }
                return v
            }
            for (let [gen, message] of [[genCircular, 'invalid jsonObj: must not contain circular references'], [genGetter, 'from getter']]) {

                //位於第50層: 拋錯, 元素不變
                let root = genUsedRoot()
                assert.throws(() => WJsonviewTable(wrap(gen(), 49), root), { name: 'Error', message })
                assertUntouched(root)

                //位於第51層與更深處: 不檢出, 元素之內容照常取代
                for (let k of [50, 60]) {
                    root = genUsedRoot()
                    WJsonviewTable(wrap(gen(), k), root)
                    assert.equal(find(root, 'table').length, 50)
                    assert.equal(find(root, 'p').length, 0)
                    assert.ok(root.textContent.endsWith('(Too Deep)'))
                }

            }

            //第50層之欄位指回上層者, 其值雖位於第51層, 仍為循環參照
            let inner = {}
            let top = wrap(inner, 49)
            inner.top = top
            assert.throws(() => draw(top), { message: 'invalid jsonObj: must not contain circular references' })
        })

        it('should show data of which the nesting exceeds the call stack', function() {
            let root = draw([genDeep(100000), 'next'])
            assert.equal(find(root, 'table').length, 50)
            assert.deepEqual(rows(root)[1], ['1', 'next'])
        })

    })

    describe('設定物件(R5)', function() {

        let data = { l: ['a'], url: 'https://example.com/', t: true }
        let genOption = () => ({
            showArrayIndex: false,
            hyperlinks: { enable: true, keys: ['url', 0], target: '_self' },
            bool: { showImage: true, showText: true, img: { true: 'y.png', false: 'n.png' }, text: { true: 'Y', false: '' } },
        })

        let freeze = (v) => {
            Object.values(v).forEach((x) => {
                if (typeof x === 'object') {
                    freeze(x)
                }
            })
            return Object.freeze(v)
        }

        it('should not change the given option', function() {
            let kp = [genOption(), {}, { hyperlinks: {}, bool: {} }, { bool: { showText: false, text: {} } }, { hyperlinks: { enable: false, keys: ['url'], target: '_self' } }]
            kp.forEach((option) => {
                let copy = structuredClone(option)
                draw(data, option)
                assert.deepEqual(option, copy)
            })
        })

        it('should accept a frozen option and show the same result each time it is used', function() {
            let option = freeze(genOption())
            let r = draw(data, option).outerHTML
            assert.equal(draw(data, option).outerHTML, r)
            assert.equal(draw(data, genOption()).outerHTML, r)
        })

        it('should keep the link settings of an option that is first used with links off', function() {
            let option = { hyperlinks: { enable: false, keys: ['home'], target: '_self' } }
            let home = { home: '/x' }
            assert.deepEqual(hrefs(draw(home, option)), [])
            option.hyperlinks.enable = true
            let a = find(draw(home, option), 'a')
            assert.deepEqual(a.map((v) => [v.getAttribute('href'), v.getAttribute('target')]), [['/x', '_self']])
        })

        it('should read each setting once', function() {
            let ns = {}
            let count = (o, path) => {
                let r = {}
                Object.keys(o).forEach((k) => {
                    let p = `${path}.${k}`
                    let v = typeof o[k] === 'object' && !Array.isArray(o[k]) ? count(o[k], p) : o[k]
                    let get = () => {
                        ns[p] = (ns[p] || 0) + 1
                        return v
                    }
                    Object.defineProperty(r, k, { enumerable: true, get })
                })
                return r
            }
            let option = count(genOption(), 'option')
            assert.equal(draw(data, option).outerHTML, draw(data, genOption()).outerHTML)
            assert.equal(Object.keys(ns).length, 14)
            assert.deepEqual(Object.values(ns), Object.values(ns).map(() => 1))
        })

        class Setting {

            constructor(o) {
                Object.assign(this, o)
            }

        }

        //非一般物件者視為未給
        let kpInvalid = [['null', null], ['a string', 'abc'], ['a number', 123], ['true', true], ['an array', [1]], ['a function', () => 1], ['a Map', new Map([['a', 1]])]]
        kpInvalid.forEach(([name, v]) => {
            it(`should use the defaults when option or a group of settings is ${name}`, function() {
                let d = draw(data).outerHTML
                assert.equal(draw(data, v).outerHTML, d)
                assert.equal(draw(data, { hyperlinks: v, bool: v }).outerHTML, d)
                assert.equal(draw(data, { bool: { text: v } }).outerHTML, d)
                assert.equal(draw(data, { bool: { showImage: true, img: v } }).outerHTML, d)
            })
        })

        it('should use the defaults for an instance of a class, and for inherited settings', function() {
            let d = draw(data).outerHTML
            assert.equal(draw(data, new Setting(genOption())).outerHTML, d)
            assert.equal(draw(data, Object.create(genOption())).outerHTML, d)
            assert.notEqual(draw(data, Object.assign(Object.create(null), genOption())).outerHTML, d)
        })

        it('should use the default of a setting that can not be read', function() {
            let option = {
                get hyperlinks() {
                    throw new Error('from getter')
                },
                showArrayIndex: false,
            }
            assert.equal(draw(data, option).outerHTML, draw(data, { showArrayIndex: false }).outerHTML)
        })

        it('should hide the array index only when showArrayIndex is false', function() {
            assert.deepEqual(rows(draw(['a'], { showArrayIndex: false })), [[null, 'a']])
            let kp = [undefined, null, true, 0, '', NaN, 'false', 1]
            kp.forEach((showArrayIndex) => {
                assert.deepEqual(rows(draw(['a'], { showArrayIndex })), [['0', 'a']], String(showArrayIndex))
            })
        })

    })

    describe('超連結(R6)', function() {

        it('should not create links by default, nor when enable is not true', function() {
            let kp = [undefined, null, false, 0, 1, 'true', 'false']
            kp.forEach((enable) => {
                assert.deepEqual(hrefs(draw({ url: '/x' }, { hyperlinks: { enable, keys: ['url'] } })), [], String(enable))
            })
            assert.deepEqual(hrefs(draw({ url: '/x' })), [])
        })

        it('should use url as the default key', function() {
            let data = { url: '/x', other: '/y' }
            let kp = [undefined, null, 'other', { 0: 'other' }]
            kp.forEach((keys) => {
                assert.deepEqual(links(data, keys), ['/x'], String(keys))
            })
            assert.deepEqual(links(data, []), [])
            assert.deepEqual(links(data, ['other']), ['/y'])
        })

        it('should link the value itself and keep its text', function() {
            let a = find(draw({ url: ' https://example.com/?a=<1>&b="2" ' }, { hyperlinks: { enable: true, keys: ['url'] } }), 'a')[0]
            assert.equal(a.getAttribute('href'), ' https://example.com/?a=<1>&b="2" ')
            assert.equal(a.textContent, ' https://example.com/?a=<1>&b="2" ')
            assert.equal(a.className, 'jh-a')
            assert.equal(a.childNodes[0].className, 'jh-type-string')
        })

        //同一key之值在物件內與在陣列內之結果須相同
        let kpKey = [
            ['a name', 'home', ['home']],
            ['an empty name', '', ['']],
            ['a number given as text', '0', ['0']],
            ['a number', '0', [0]],
            ['another number', '1', [1]],
        ]
        kpKey.forEach(([name, key, keys]) => {
            it(`should match ${name} for a field, for the items of an array in a field and for the items of an array in an array`, function() {
                assert.deepEqual(links({ [key]: '/x', other: '/y' }, keys), ['/x'])
                assert.deepEqual(links({ [key]: ['/x', '/z'], other: ['/y'] }, keys), ['/x', '/z'])
                if (/\d/.test(key)) {
                    let data = [['/0'], ['/1'], ['/2']]
                    assert.deepEqual(links(data, keys), [`/${key}`])
                }
            })
        })

        it('should not link the items of an array at the top level, nor match keys that are neither text nor numbers', function() {
            assert.deepEqual(links(['/x', '/y'], ['undefined', '0', 0]), [])
            assert.deepEqual(links({ null: '/x', undefined: '/y', true: '/z', a: '/a' }, [null, undefined, true, ['a'], 'a']), ['/a'])
        })

        it('should not pass a key on to the items of an array inside an array', function() {
            assert.deepEqual(links({ url: ['/x', ['/y'], { url: '/z', a: '/w' }] }, ['url']), ['/x', '/z'])
        })

        it('should link only text', function() {
            assert.deepEqual(links({ url: [1, true, null, { a: 'b' }, () => 1, '/x'] }, ['url']), ['/x'])
        })

        let kpLink = ['http://example.com/', 'https://example.com/', 'HTTPS://example.com/', ' https://example.com/ ', 'mailto:user@example.com', 'tel:+886-2-1234', '//example.com/x', '/x', './x', '../x', 'x', '?a=1', '#b', 'a b', '中文']
        kpLink.forEach((text) => {
            it(`should create a link for ${JSON.stringify(text)}`, function() {
                assert.deepEqual(links({ url: text }, ['url']), [text])
                assert.deepEqual(links({ url: [text] }, ['url']), [text])
            })
        })

        //協定以解析之結果判定, 與寫法無關
        let other = 'javascript:0'
        let kpOther = {
            'another protocol': [other, 'data:text/plain,a', 'vbscript:0', 'file:///x', 'ftp://example.com/', 'blob:https://example.com/x', 'about:blank', 'c:\\x', 'example.com:80'],
            'another protocol in any spelling': [other.toUpperCase(), ` ${other}`, `\t\n${other}`, `\u{1}${other}`, other.replace('s', '\ns'), other.replace('s', '\ts'), other.replace(':', '\n:')],
            'an address that can not be parsed': ['http://', 'https://[x'],
        }
        Object.keys(kpOther).forEach((name) => {
            it(`should show the text of ${name} without a link`, function() {
                kpOther[name].forEach((text, i) => {
                    let kp = [{ url: text }, { url: [text] }]
                    kp.forEach((data) => {
                        let root = draw(data, { hyperlinks: { enable: true, keys: ['url'] } })
                        assert.deepEqual(hrefs(root), [], `case ${i}`)
                        assert.equal(find(root, 'span')[0].textContent, text)
                    })
                })
            })
        })

        it('should not create links for empty or blank text', function() {
            assert.deepEqual(links({ url: ['', ' ', '\t\n', '\u00A0', '\u3000'] }, ['url']), [])
            assert.deepEqual(rows(draw({ url: '' }, { hyperlinks: { enable: true, keys: ['url'] } })), [['url', '(Empty Text)']])
        })

        it('should open links in a new page by default, without access to this page', function() {
            let read = (target) => {
                let a = find(draw({ url: '/x' }, { hyperlinks: { enable: true, keys: ['url'], target } }), 'a')[0]
                return [a.getAttribute('target'), a.getAttribute('rel')]
            }
            let kp = [undefined, null, '', 123, '_blank']
            kp.forEach((target) => {
                assert.deepEqual(read(target), ['_blank', 'noopener noreferrer'], String(target))
            })
            assert.deepEqual(read('_BLANK'), ['_BLANK', 'noopener noreferrer'])
            assert.deepEqual(read('_self'), ['_self', null])
            assert.deepEqual(read('view'), ['view', null])
        })

    })

    describe('布林值(R7)', function() {

        //read, 真與假兩值之內容: 圖片以網址, 文字以其文字
        let read = (bool) => {
            return find(draw([true, false], { bool }), 'div').map((v) => {
                return v.childNodes.map((x) => x.tag === 'img' ? `<${x.getAttribute('src')}>` : x.textContent).join(' ')
            })
        }
        let img = { true: 'y.png', false: 'n.png' }

        it('should show true and false as text by default', function() {
            let kp = [undefined, null, {}, { showText: true }, { showImage: false }, { showImage: false, img }, { img }]
            kp.forEach((bool, i) => {
                assert.deepEqual(read(bool), ['true', 'false'], `case ${i}`)
            })
        })

        it('should show the given text, and the default for a text that is empty or not text', function() {
            assert.deepEqual(read({ text: { true: 'Yes', false: 'No' } }), ['Yes', 'No'])
            assert.deepEqual(read({ text: { true: 'Yes' } }), ['Yes', 'false'])
            assert.deepEqual(read({ text: { true: '', false: 0 } }), ['true', 'false'])
        })

        it('should show images, with text only when showText is true', function() {
            assert.deepEqual(read({ showImage: true, img }), ['<y.png>', '<n.png>'])
            assert.deepEqual(read({ showImage: true, img, showText: false }), ['<y.png>', '<n.png>'])
            assert.deepEqual(read({ showImage: true, img, showText: true }), ['<y.png> true', '<n.png> false'])
            let root = draw(true, { bool: { showImage: true, img } })
            assert.equal(find(root, 'img')[0].className, 'jh-type-bool-image')
        })

        it('should show text when there is no usable image, even if showText is false', function() {
            let kp = [
                { showText: false },
                { showText: false, showImage: false, img },
                { showText: false, showImage: 1, img },
                { showText: false, showImage: true },
                { showText: false, showImage: true, img: {} },
                { showText: false, showImage: true, img: { true: 'y.png' } },
                { showText: false, showImage: true, img: { false: 'n.png' } },
                { showText: false, showImage: true, img: { true: 'y.png', false: '' } },
                { showText: false, showImage: true, img: { true: ' ', false: 'n.png' } },
                { showText: false, showImage: true, img: { true: 'y.png', false: ' ' } },
                { showText: false, showImage: true, img: { true: 1, false: 'n.png' } },
            ]
            kp.forEach((bool, i) => {
                assert.deepEqual(read(bool), ['true', 'false'], `case ${i}`)
            })
        })

    })

})
