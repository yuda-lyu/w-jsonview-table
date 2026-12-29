//fakeDom, 供單元測試使用之最小假DOM, 只提供本套件用到之介面: createElement、createTextNode、nodeType、className、classList.add、
//  setAttribute、getAttribute、appendChild、textContent、innerHTML(只收空字串)、outerHTML
//比真實瀏覽器少者: 樣式與排版、HTML解析; 巢狀過深時真實瀏覽器之分頁會當掉而此處不會. outerHTML與真實瀏覽器是否一致, 由checkInBrowser.mjs核對


let VOID_TAGS = ['img']

let escText = (v) => v.replace(/&/g, '&amp;').replace(/\u00A0/g, '&nbsp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
let escAttr = (v) => escText(v).replace(/"/g, '&quot;')


class Text {

    constructor(text) {
        this.nodeType = 3
        this.textContent = String(text)
    }

    get outerHTML() {
        return escText(this.textContent)
    }

}


class El {

    constructor(tag, doc) {
        this.nodeType = 1
        this.ownerDocument = doc
        this.tag = String(tag).toLowerCase()
        this.attrs = {}
        this.childNodes = []
    }

    get className() {
        return this.getAttribute('class') ?? ''
    }

    set className(v) {
        this.setAttribute('class', v)
    }

    get classList() {
        return {
            add: (c) => {
                let cs = this.className.split(/\s+/).filter(Boolean)
                this.className = [...new Set([...cs, c])].join(' ')
            },
        }
    }

    setAttribute(k, v) {
        this.attrs[k] = String(v)
    }

    getAttribute(k) {
        return Object.hasOwn(this.attrs, k) ? this.attrs[k] : null
    }

    appendChild(node) {
        this.childNodes.push(node)
        return node
    }

    get textContent() {
        return this.childNodes.map((v) => v.textContent).join('')
    }

    set textContent(v) {
        this.childNodes = v === '' ? [] : [new Text(v)]
    }

    set innerHTML(v) {
        if (this.ownerDocument.trustedTypes) {
            throw new TypeError(`This document requires 'TrustedHTML' assignment.`)
        }
        if (v !== '') {
            throw new Error('fakeDom: innerHTML supports an empty string only')
        }
        this.childNodes = []
    }

    get innerHTML() {
        return this.childNodes.map((v) => v.outerHTML).join('')
    }

    get outerHTML() {
        let attrs = Object.keys(this.attrs).map((k) => ` ${k}="${escAttr(this.attrs[k])}"`).join('')
        let head = `<${this.tag}${attrs}>`
        return VOID_TAGS.includes(this.tag) ? head : `${head}${this.innerHTML}</${this.tag}>`
    }

}


//createDocument, 產生一份假文件
//  opt.trustedTypes: 是否啟用Trusted Types, 預設false, 啟用時指派innerHTML即拋錯
//  opt.maxElements: 可建立之元素總數, 預設100000(全部測試合計之數倍), 超過即拋錯, 使走訪停不下來時以失敗現形而不耗盡記憶體
function createDocument({ trustedTypes = false, maxElements = 100000 } = {}) {
    let n = 0
    let doc = {
        trustedTypes,
        createElement: (tag) => {
            n += 1
            if (n > maxElements) {
                throw new Error('fakeDom: too many elements')
            }
            return new El(tag, doc)
        },
        createTextNode: (text) => new Text(text),
    }
    return doc
}


export {
    createDocument
}
