import './WJsonviewTable.css'


/**
 * 前端通過元素展示Json資料為表格，因 [Fork: {@link https://github.com/marianoguerra/json.human.js json.human.js}] 的js與css設定無法進行模組化，自己下載來修改
 *
 * 物件與陣列顯示為表格，物件只列出自身之可列舉欄位，其餘之值顯示為文字。Date顯示ISO時間(不合法者為Invalid Date)，RegExp與Error顯示其文字，Map與Set顯示型別名與個數
 *
 * @export
 * @param {Object} jsonObj 輸入Json物件，亦可為陣列或單一值，不可含循環參照，物件與陣列巢狀超過50層者，其內容不讀取而以'(Too Deep)'代替，該處之循環參照與會拋錯之getter亦不檢出
 * @param {Element} rootElem 輸入初始化元素，成功時取代其原有內容
 * @param {Object} [option={}] 輸入設定物件，預設為空物件，不會被改寫，與其內之hyperlinks、bool、bool.text、bool.img皆須為一般物件且只讀取自有欄位(類別之實例與繼承而來之設定視為未給)，各設定之值型別不符者視為未給
 * @param {Boolean} [option.showArrayIndex=true] 輸入是否顯示陣列指標，預設為true
 * @param {Boolean} [option.hyperlinks.enable=false] 輸入是否產生超連結，預設為false，只有http、https、mailto、tel之網址與不含協定之相對位址會產生超連結，其餘之值顯示為文字
 * @param {Array} [option.hyperlinks.keys=['url']] 輸入產生超連結之key名稱，可輸入多種key，為陣列，數字視同其文字，預設key為['url']
 * @param {String} [option.hyperlinks.target='_blank'] 輸入產生超連結之開啟方式，須為非空字串，預設為'_blank'
 * @param {Boolean} [option.bool.showText=true] 輸入是否將boolean顯示為文字，預設為true，但以圖片顯示時預設為false，沒有可用之圖片時一律顯示文字
 * @param {Object} [option.bool.text={true:'true',false:'false'}] 輸入將boolean顯示為文字之對應名稱，兩個值各須為非空字串，不符者該值採用預設，預設為{true:'true',false:'false'}
 * @param {Boolean} [option.bool.showImage=false] 輸入是否將boolean顯示為圖片，預設為false，須於option.bool.img給予兩張圖片才有作用
 * @param {Object} [option.bool.img={true:'',false:''}] 輸入將boolean顯示為圖片之對應圖片網址，缺任一張者改以文字顯示，預設為{true:'',false:''}
 * @throws {Error} rootElem非元素拋出Error('invalid rootElem: must be an element')，jsonObj含循環參照拋出Error('invalid jsonObj: must not contain circular references')，拋錯時皆不更動rootElem
 */
function WJsonviewTable(jsonObj, rootElem, option) {
    let prefixer = makePrefixer('jh')
    let p = prefixer
    let ARRAY = 1
    let BOOL = 2
    let INT = 3
    let FLOAT = 4
    let STRING = 5
    let OBJECT = 6
    let FUNCTION = 7
    let UNK = 99

    let STRING_CLASS_NAME = p('type-string')
    let STRING_EMPTY_CLASS_NAME = p('type-string') + ' ' + p('empty')

    let BOOL_TRUE_CLASS_NAME = p('type-bool-true')
    let BOOL_FALSE_CLASS_NAME = p('type-bool-false')
    let BOOL_IMAGE = p('type-bool-image')
    let INT_CLASS_NAME = p('type-int') + ' ' + p('type-number')
    let FLOAT_CLASS_NAME = p('type-float') + ' ' + p('type-number')

    let OBJECT_CLASS_NAME = p('type-object')
    let OBJ_KEY_CLASS_NAME = p('key') + ' ' + p('object-key')
    let OBJ_VAL_CLASS_NAME = p('value') + ' ' + p('object-value')
    let OBJ_EMPTY_CLASS_NAME = p('type-object') + ' ' + p('empty')

    let FUNCTION_CLASS_NAME = p('type-function')

    let ARRAY_KEY_CLASS_NAME = p('key') + ' ' + p('array-key')
    let ARRAY_VAL_CLASS_NAME = p('value') + ' ' + p('array-value')
    let ARRAY_CLASS_NAME = p('type-array')
    let ARRAY_EMPTY_CLASS_NAME = p('type-array') + ' ' + p('empty')

    let HYPERLINK_CLASS_NAME = p('a')

    let UNKNOWN_CLASS_NAME = p('type-unk')

    //巢狀表格過深時瀏覽器之分頁會當掉(約90層, 位於多層容器內時更少), 故限制層數
    let MAX_DEPTH = 50

    //可產生超連結之協定
    let LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:']


    //Init
    Init(jsonObj, rootElem, option)


    /**
     * Initialize
     */
    function Init(jsonObj, rootElem, option) {

        //check
        if (!rootElem || rootElem.nodeType !== 1) {
            throw new Error('invalid rootElem: must be an element')
        }

        //render, 先產生全部內容才更動rootElem, 使拋錯時保留原有內容
        let node = format(jsonObj, getOptions(option))

        //clear, 不用innerHTML: 啟用Trusted Types之頁面不接受以字串指派
        rootElem.textContent = ''

        //add class
        rootElem.classList.add('CompCssDJsonViewTable')

        //append
        rootElem.appendChild(node)

    }


    function makePrefixer(prefix) {
        return function(name) {
            return prefix + '-' + name
        }
    }


    function isArray(obj) {
        return Object.prototype.toString.call(obj) === '[object Array]'
    }


    //轉為顯示文字, 任何值皆不拋錯(Symbol不可用字串相加轉換, 函數之toString可能被改寫而拋錯)
    function toText(data) {
        try {
            return String(data)
        }
        catch (err) {
            return '(Unreadable)'
        }
    }


    function sn(tagName, className, data) {
        let result = document.createElement(tagName)

        result.className = className
        result.appendChild(document.createTextNode(toText(data)))

        return result
    }


    function scn(tagName, className, child) {
        let result = document.createElement(tagName)
        let i
        let len

        result.className = className

        if (isArray(child)) {
            for (i = 0, len = child.length; i < len; i += 1) {
                result.appendChild(child[i])
            }
        }
        else {
            result.appendChild(child)
        }

        return result
    }


    function linkNode(child, href, target) {
        let a = scn('a', HYPERLINK_CLASS_NAME, child)
        a.setAttribute('href', href)
        a.setAttribute('target', target)
        if (target.toLowerCase() === '_blank') {
            a.setAttribute('rel', 'noopener noreferrer')
        }
        return a
    }


    //是否為可產生超連結之位址, 以URL解析所得之協定判定, 與瀏覽器開啟連結時之解讀一致; 不含協定之相對位址得基底之協定
    function isLinkAddress(text) {
        if (text.trim() === '') {
            return false
        }
        try {
            return LINK_PROTOCOLS.indexOf(new URL(text, 'https://localhost/').protocol) >= 0
        }
        catch (err) {
            return false
        }
    }


    //該key之值是否要產生超連結, 物件之欄位與陣列(以其上層之key)共用, 最上層沒有key
    function isLinkKey(options, key) {
        return options.hyperlinks.enable && key !== undefined && options.hyperlinks.keys.indexOf(String(key)) >= 0
    }


    function getType(obj) {
        let type = typeof obj

        switch (type) {
        case 'boolean':
            return BOOL
        case 'string':
            return STRING
        case 'number':
            return (obj % 1 === 0) ? INT : FLOAT
        case 'function':
            return FUNCTION
        default:
            if (isArray(obj)) {
                return ARRAY
            }
            else if (obj === Object(obj)) {
                return OBJECT
            }
            else {
                return UNK
            }
        }
    }


    //內容不在自身欄位內之內建物件, 取其顯示文字, 其餘物件回傳null
    function getBuiltinText(data) {
        try {
            switch (Object.prototype.toString.call(data)) {
            case '[object Date]':
                return isNaN(data.getTime()) ? 'Invalid Date' : data.toISOString()
            case '[object RegExp]':
            case '[object Error]':
            case '[object DOMException]':
                return String(data)
            case '[object Map]':
                return 'Map(' + data.size + ')'
            case '[object Set]':
                return 'Set(' + data.size + ')'
            default:
                return null
            }
        }
        catch (err) {
            return null
        }
    }


    //產生巢狀之一層, ancestors為包含data之各層物件與陣列
    function nest(data, className, ancestors, create) {
        if (ancestors.has(data)) {
            throw new Error('invalid jsonObj: must not contain circular references')
        }
        if (ancestors.size >= MAX_DEPTH) {
            return sn('span', className, '(Too Deep)')
        }
        ancestors.add(data)
        let result = create()
        ancestors.delete(data)
        return result
    }


    //產生值之儲存格, key為該值之key, linkable為該值是否要產生超連結
    function cell(className, value, options, key, linkable, ancestors) {
        let node = _format(value, options, key, ancestors)
        if (linkable && typeof (value) === 'string' && isLinkAddress(value)) {
            node = linkNode(node, value, options.hyperlinks.target)
        }
        return scn('td', className, node)
    }


    function _format(data, options, parentKey, ancestors) {

        let result
        let container
        let type = getType(data)

        switch (type) {

        case BOOL: {
            let boolOpt = options.bool
            container = document.createElement('div')

            if (boolOpt.showImage) {
                let img = document.createElement('img')
                img.setAttribute('class', BOOL_IMAGE)
                img.setAttribute('src', data ? boolOpt.img.true : boolOpt.img.false)

                container.appendChild(img)
            }

            if (boolOpt.showText) {
                container.appendChild(data
                    ? sn('span', BOOL_TRUE_CLASS_NAME, boolOpt.text.true)
                    : sn('span', BOOL_FALSE_CLASS_NAME, boolOpt.text.false))
            }

            result = container
            break

        }

        case STRING: {
            if (data === '') {
                result = sn('span', STRING_EMPTY_CLASS_NAME, '(Empty Text)')
            }
            else {
                result = sn('span', STRING_CLASS_NAME, data)
            }
            break
        }

        case INT: {
            result = sn('span', INT_CLASS_NAME, data)
            break
        }

        case FLOAT: {
            result = sn('span', FLOAT_CLASS_NAME, data)
            break
        }

        case OBJECT: {
            let text = getBuiltinText(data)
            let keys = Object.keys(data)

            if (keys.length > 0) {
                result = nest(data, OBJ_EMPTY_CLASS_NAME, ancestors, () => {
                    let childs = keys.map((key) => {
                        let tr = document.createElement('tr')
                        tr.appendChild(sn('th', OBJ_KEY_CLASS_NAME, key))
                        tr.appendChild(cell(OBJ_VAL_CLASS_NAME, data[key], options, key, isLinkKey(options, key), ancestors))
                        return tr
                    })
                    return scn('table', OBJECT_CLASS_NAME, scn('tbody', '', childs))
                })
                if (text !== null) {
                    result = scn('div', '', [sn('span', UNKNOWN_CLASS_NAME, text), result])
                }
            }
            else if (text !== null) {
                result = sn('span', UNKNOWN_CLASS_NAME, text)
            }
            else {
                result = sn('span', OBJ_EMPTY_CLASS_NAME, '(Empty Object)')
            }
            break
        }

        case FUNCTION: {
            result = sn('span', FUNCTION_CLASS_NAME, data)
            break
        }

        case ARRAY: {
            if (data.length > 0) {
                result = nest(data, ARRAY_EMPTY_CLASS_NAME, ancestors, () => {
                    let childs = []
                    let linkable = isLinkKey(options, parentKey)

                    for (let key = 0, len = data.length; key < len; key += 1) {
                        let tr = document.createElement('tr')

                        if (options.showArrayIndex) {
                            tr.appendChild(sn('th', ARRAY_KEY_CLASS_NAME, key))
                        }
                        tr.appendChild(cell(ARRAY_VAL_CLASS_NAME, data[key], options, key, linkable, ancestors))

                        childs.push(tr)
                    }

                    return scn('table', ARRAY_CLASS_NAME, scn('tbody', '', childs))
                })
            }
            else {
                result = sn('span', ARRAY_EMPTY_CLASS_NAME, '(Empty List)')
            }
            break
        }

        default: {
            result = sn('span', UNKNOWN_CLASS_NAME, data)
            break
        }

        }

        return result
    }


    //讀取設定物件之自有欄位, 非一般物件(原型為Object.prototype或null)或讀取時拋錯者視為未給
    function getOwn(obj, key) {
        try {
            let proto = Object.getPrototypeOf(obj)
            let isPlain = typeof obj === 'object' && (proto === null || Object.getPrototypeOf(proto) === null)
            return isPlain && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined
        }
        catch (err) {
            return undefined
        }
    }


    function getStr(obj, key, def) {
        let v = getOwn(obj, key)
        return typeof v === 'string' && v !== '' ? v : def
    }


    //由傳入之設定產生各鍵皆有值之新物件, 不改寫傳入者
    function getOptions(option) {
        return {
            showArrayIndex: getOwn(option, 'showArrayIndex') !== false,
            hyperlinks: getHyperlinkOptions(getOwn(option, 'hyperlinks')),
            bool: getBoolOptions(getOwn(option, 'bool')),
        }
    }


    function getHyperlinkOptions(hyperlinks) {
        let keys = getOwn(hyperlinks, 'keys')
        return {
            enable: getOwn(hyperlinks, 'enable') === true,
            keys: (isArray(keys) ? keys : ['url']).filter((v) => typeof v === 'string' || typeof v === 'number').map(String),
            target: getStr(hyperlinks, 'target', '_blank'),
        }
    }


    function getBoolOptions(bool) {
        let text = getOwn(bool, 'text')
        let img = getOwn(bool, 'img')
        let imgTrue = getStr(img, 'true', '')
        let imgFalse = getStr(img, 'false', '')

        //兩張圖皆有才以圖片顯示, 沒有圖片時一律顯示文字, 否則看不到值
        let showImage = getOwn(bool, 'showImage') === true && imgTrue.trim() !== '' && imgFalse.trim() !== ''
        let showText = getOwn(bool, 'showText') === true || !showImage

        return {
            text: {
                true: getStr(text, 'true', 'true'),
                false: getStr(text, 'false', 'false')
            },
            img: {
                true: imgTrue,
                false: imgFalse
            },
            showImage,
            showText
        }
    }


    function format(data, options) {
        let result

        result = _format(data, options, undefined, new Set())
        result.className = result.className + ' ' + prefixer('root')

        return result
    }


}


export default WJsonviewTable
