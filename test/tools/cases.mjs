//cases, 供checkInBrowser.mjs於真瀏覽器與假DOM各畫一次之案例, 以程式碼文字記載, 兩邊各自產生資料
//  每列: [名稱, 資料, 設定]
//  same為有效之JSON資料與設定, 改版前後之畫面須相同; other為其餘者


let same = [
    ['small', `{ a1: 123, b1: 'xyz', c1: [1.2, 3.4, '5.6', true], d1: { cid: 'WK2WHS', name: 'peter', unique: false } }`, 'undefined'],
    ['every type', `{ n: null, t: true, f: false, i: 0, m: -7, d: 1.5, e: 1e+21, s: 'x', es: '', o: {}, l: [], oo: { a: { b: { c: 1 } } }, ll: [[1, [2]], [], {}] }`, '{}'],
    ['array of objects', `[{ id: 1, v: 'a' }, { id: 2, v: 'b' }, [3, 4]]`, 'null'],
    ['number', '12', 'undefined'],
    ['string', `'abc'`, 'undefined'],
    ['empty string', `''`, 'undefined'],
    ['boolean', 'true', 'undefined'],
    ['null', 'null', 'undefined'],
    ['empty object', '{}', 'undefined'],
    ['empty array', '[]', 'undefined'],
    ['tags in text', `{ '<b>k</b>': '<i>v</i> &amp; "q"', 'nbsp\\u00A0': 'a\\u00A0b' }`, 'undefined'],
    ['keys in order', `{ b: 1, 2: 'x', a: 3, 1: 'y', constructor: 4, length: 5 }`, 'undefined'],
    ['30 levels', `Array.from({ length: 30 }).reduce((v, _, i) => i % 2 ? [v, i] : { a: v, b: i }, 'end')`, 'undefined'],
    ['no array index', `{ a: [1, [2, 3]] }`, '{ showArrayIndex: false }'],
    ['array index', `[1, 2]`, '{ showArrayIndex: true }'],
    ['links off', `{ url: 'https://example.com/' }`, `{ hyperlinks: { enable: false, keys: ['url'] } }`],
    ['links, _self', `{ url: 'https://example.com/?a=1&b="2"', other: 'https://example.com/' }`, `{ hyperlinks: { enable: true, keys: ['url'], target: '_self' } }`],
    ['links in an array', `{ url: ['https://example.com/', '/x', 5], z: ['https://example.com/'] }`, `{ hyperlinks: { enable: true, keys: ['url'], target: 'view' } }`],
    ['boolean text', `{ a: true, b: false }`, `{ bool: { showText: true, text: { true: 'Yes', false: 'No' } } }`],
    ['boolean image', `{ a: true, b: false }`, `{ bool: { showImage: true, img: { true: 'data:,y', false: 'data:,n' } } }`],
    ['boolean image and text', `{ a: true, b: false }`, `{ bool: { showImage: true, showText: true, img: { true: 'data:,y', false: 'data:,n' }, text: { true: 'Y' } } }`],
]


let other = [
    ['blank target', `{ url: 'https://example.com/' }`, `{ hyperlinks: { enable: true } }`],
    ['addresses', `{ url: ['mailto:user@example.com', 'tel:123', '//example.com/x', '?a', 'ftp://example.com/', 'about:blank', ' HTTPS://example.com/ ', '', '  '] }`, `{ hyperlinks: { enable: true } }`],
    ['one image only', `{ a: true, b: false }`, `{ bool: { showImage: true, img: { true: 'data:,y' } } }`],
    ['builtin objects', `{ d: new Date(0), x: new Date(NaN), r: /a/g, e: new TypeError('bad'), m: new Map([[1, 2]]), s: new Set([1, 2]) }`, 'undefined'],
    ['error with fields', `Object.assign(new Error('bad'), { code: 'E1' })`, 'undefined'],
    ['symbol and bigint', `{ s: Symbol('x'), b: 123n, u: undefined, f: () => 1 }`, 'undefined'],
    ['60 levels', `Array.from({ length: 60 }).reduce((v, _, i) => i % 2 ? [v, i] : { a: v, b: i }, 'end')`, 'undefined'],
]


export {
    same,
    other
}
