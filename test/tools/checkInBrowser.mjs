//checkInBrowser, 於真瀏覽器(無頭)檢查本套件之畫面, 補單元測試之假DOM看不到者; 改動樣式、節點結構或巢狀上限時執行(規則帳本R10)
//用法: node test/tools/checkInBrowser.mjs --from <夾> [--base <改版前之src夾>]
//  --from  已安裝w-playwright之資料夾(其下有node_modules/w-playwright); 本套件不依賴它, 故須指定
//  --base  給定時, 另以cases.mjs之same各案比對改版前後之outerHTML與全部元素之計算後樣式(含滑鼠移入時)
//檢查: ①各案之outerHTML與假DOM相同 ②改版前後之畫面相同(有--base時) ③樣式不影響本套件以外之元素 ④巢狀過深之資料於各種外層容器內仍能顯示
//  末行為RESULT pass=N fail=M, 有fail者離開碼1; 只開一次瀏覽器, 約10秒
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'
import { same, other } from './cases.mjs'


let getArg = (name) => {
    let i = process.argv.indexOf(name)
    return i >= 0 ? process.argv[i + 1] : ''
}
let fdFrom = getArg('--from')
let fdBase = getArg('--base')
if (!fdFrom) {
    console.log('usage: node test/tools/checkInBrowser.mjs --from <folder with node_modules/w-playwright> [--base <src folder of the previous version>]')
    process.exit(2)
}
let m = createRequire(path.join(path.resolve(fdFrom), 'noop.js'))('w-playwright')
let wpw = m.default || m
let { WJsonviewTable, createElement } = await import('./viewKit.mjs') //須後於w-playwright載入: 後者以有無document判斷是否在瀏覽器內
let fdSrc = fileURLToPath(new URL('../../src', import.meta.url))


let nPass = 0
let nFail = 0
let check = (name, ok, msg = '') => {
    if (ok) {
        nPass += 1
    }
    else {
        nFail += 1
        console.log(`FAIL ${name} ${msg}`)
    }
}


//genPage, 開一個分頁並載入某版之樣式與程式, 不經建置: 去除匯入與匯出列
let genPage = async (browser, fd, body = '<div id="r"></div>') => {
    let page = await browser.newPage()
    await page.setContent(`<!DOCTYPE html><html><body style="font-size:10pt">${body}</body></html>`)
    await page.addStyleTag({ content: fs.readFileSync(path.join(fd, 'WJsonviewTable.css'), 'utf8') })
    let code = fs.readFileSync(path.join(fd, 'WJsonviewTable.mjs'), 'utf8')
    await page.addScriptTag({ content: code.replace(/^import .*$/m, '').replace(/^export default .*$/m, 'window.jv = WJsonviewTable') })
    return page
}


//drawCase, 於分頁內畫一案, 回傳outerHTML與各元素之計算後樣式
let drawCase = async (page, [, data, option], hover = false) => {
    let html = await page.evaluate(([data, option]) => {
        let r = document.querySelector('#r')
        r.replaceChildren()
        r.removeAttribute('class')
        window.jv((0, eval)(`(${data})`), r, (0, eval)(`(${option})`)) // eslint-disable-line no-eval
        return r.outerHTML
    }, [data, option])
    if (hover) {
        await page.locator('#r tr, #r span').last().hover()
    }
    let styles = await page.evaluate(() => {
        return [document.querySelector('#r'), ...document.querySelectorAll('#r *')].map((el) => {
            let cs = getComputedStyle(el)
            return el.tagName + '.' + el.className + ';' + [...cs].map((k) => `${k}:${cs.getPropertyValue(k)}`).join(';')
        })
    })
    return { html, styles }
}


//diffStyles, 第一個不同之元素與屬性, 相同者回傳空字串
let diffStyles = (a, b) => {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if (a[i] !== b[i]) {
            let x = String(a[i]).split(';')
            let y = String(b[i]).split(';')
            let k = x.findIndex((v, j) => v !== y[j])
            return `${x[0]} ${x[k]} => ${y[k]}`
        }
    }
    return ''
}


//各種外層容器, 層數為一般頁面之數倍: [名稱, 起始標籤, 結束標籤, 層數]
let wraps = [
    ['none', '', '', 0],
    ['div', '<div>', '</div>', 40],
    ['flex', '<div style="display:flex">', '</div>', 40],
    ['flex column', '<div style="display:flex; flex-direction:column">', '</div>', 40],
    ['grid', '<div style="display:grid">', '</div>', 20],
    ['table', '<table><tbody><tr><td>', '</td></tr></tbody></table>', 10],
    ['inline-block', '<div style="display:inline-block">', '</div>', 10],
    ['scroll', '<div style="position:relative; overflow:auto">', '</div>', 20],
]


let browser = await wpw.launchChromium({ headless: true })
try {
    console.log('browser', browser.version())
    let page = await genPage(browser, fdSrc)

    //①
    for (let c of [...same, ...other]) {
        let root = createElement('div')
        root.setAttribute('id', 'r')
        WJsonviewTable((0, eval)(`(${c[1]})`), root, (0, eval)(`(${c[2]})`)) // eslint-disable-line no-eval
        let r = await drawCase(page, c)
        check(`fake dom: ${c[0]}`, r.html === root.outerHTML, `\n  browser ${r.html}\n  fake    ${root.outerHTML}`)
    }

    //②
    if (fdBase) {
        let pageBase = await genPage(browser, path.resolve(fdBase))
        for (let c of same) {
            for (let hover of [false, true]) {
                let a = await drawCase(pageBase, c, hover)
                let b = await drawCase(page, c, hover)
                let name = `${c[0]}${hover ? ' (hover)' : ''}`
                check(`same html: ${name}`, a.html === b.html, `\n  before ${a.html}\n  after  ${b.html}`)
                let d = diffStyles(a.styles, b.styles)
                check(`same style: ${name}`, a.styles.length > 1 && d === '', d)
            }
        }
        await pageBase.close()
    }

    //③, 頁面上另有使用相同類別名稱之元素, 其樣式須與沒有載入本套件之樣式時相同
    let kpClass = ['jh-root', 'jh-type-object', 'jh-type-array', 'jh-key', 'jh-value', 'jh-array-key', 'jh-object-key', 'jh-type-string', 'jh-type-number', 'jh-empty', 'jh-a']
    let body = `<div id="r"></div><div id="o">${kpClass.map((c) => `<table class="${c}"><tbody><tr class="${c}"><td class="${c}"><span class="${c}">x</span></td></tr></tbody></table>`).join('')}</div>`
    let pageOther = await genPage(browser, fdSrc, body)
    let readOther = () => pageOther.evaluate(() => {
        return [...document.querySelectorAll('#o *')].map((el) => {
            let cs = getComputedStyle(el)
            return el.tagName + '.' + el.className + ';' + [...cs].map((k) => `${k}:${cs.getPropertyValue(k)}`).join(';')
        })
    })
    let withCss = await readOther()
    await pageOther.evaluate(() => document.querySelectorAll('style').forEach((v) => v.remove()))
    let d = diffStyles(await readOther(), withCss)
    check('style of other elements', withCss.length === kpClass.length * 5 && d === '', d)

    //④
    for (let [name, a, b, k] of wraps) {
        let pageDeep = await genPage(browser, fdSrc, `${a.repeat(k)}<div id="r"></div>${b.repeat(k)}`)
        let r = await pageDeep.evaluate(() => {
            let v = 'end'
            for (let i = 0; i < 300; i++) {
                v = i % 2 ? [v, 1] : { a: v, b: 1 }
            }
            let r = document.querySelector('#r')
            window.jv(v, r)
            return r.getBoundingClientRect().height > 0 && r.textContent.includes('(Too Deep)') ? 'ok' : 'not shown'
        }).catch((err) => err.message.split('\n')[0])
        check(`deep data in ${k} ${name}`, r === 'ok', r)
        await pageDeep.close().catch(() => {})
    }
}
finally {
    await browser.close()
}

console.log(`RESULT pass=${nPass} fail=${nFail}`)
process.exitCode = nFail > 0 ? 1 : 0
