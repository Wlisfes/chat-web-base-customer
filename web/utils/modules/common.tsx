import DayJS from 'dayjs'
import { cloneDeep } from 'lodash-es'
import { isEmpty, isNotEmpty, isEmail, isArray, isString, isObject } from 'class-validator'
import { v4 } from 'uuid'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
DayJS.extend(timezone)
DayJS.extend(utc)
export { v4, cloneDeep, isEmpty, isNotEmpty, isEmail, isArray, isString, isObject }

export function isPromise(value: unknown): value is Promise<unknown> {
    return !!value && typeof (value as Promise<unknown>).then === 'function'
}

/**dayjs实例**/
export const moment = DayJS

export async function prevent(event: Event, handler?: Function) {
    event.preventDefault()
    return handler?.(event)
}

export async function stop(event: Event, handler?: Function) {
    event.preventDefault()
    event.stopPropagation()
    if (handler && typeof handler === 'function') {
        return await handler(event)
    }
    return event
}

/**回车事件**/
export async function enter(event: KeyboardEvent, handler?: Function) {
    if (event.key === 'Enter' && typeof handler === 'function') {
        return await handler()
    }
    return event
}

/**对象排除空字段**/
export function fetchExclude<T>(data: Omix, options: Omix = {}): Omix<T> {
    return Object.keys(data).reduce((merge: Omix, key: string) => {
        if (isNotEmpty(data[key]) && !(isArray(data[key]) && data[key].length === 0)) {
            merge[key] = data[key]
        }
        return merge
    }, options) as Omix<T>
}

/**从 Content-Disposition 取出服务端给出的文件名。filename* 优先于 filename。 */
export function fetchContentDispositionFileName(disposition: string | undefined, fallback: string) {
    const encoded = disposition?.match(/filename\*=(?:UTF-8''|utf-8'')([^;]+)/i)?.[1]
    if (encoded) {
        try {
            return decodeURIComponent(encoded.trim().replace(/^"|"$/g, ''))
        } catch {
            return fallback
        }
    }
    const plain = disposition?.match(/filename="?([^";]+)"?/i)?.[1]
    return plain?.trim() || fallback
}

/**把接口返回的文件保存到本地。blob 和 arraybuffer 都转成可下载对象。 */
export function fetchDownloadFile(data: Blob | ArrayBuffer, fileName: string) {
    const file = data instanceof Blob ? data : new Blob([data])
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
}

/**文件地址预览、下载组合函数**/
export async function fetchCheckUrlBlank(type: 'check' | 'download', url: string, target: '_self' | '_blank' = '_blank') {
    if (['download'].includes(type)) {
        const link = document.createElement('a')
        link.href = url
        link.target = target
        link.rel = 'noopener'
        link.click()
        return link.remove()
    }
    return window.open(url, target, 'noopener')
}

/**参数组合函数**/
export async function fetchParameter<T>(data: T) {
    return data
}

/**多数组合并**/
export function fetchConcat<T>(...list: Array<Array<T>>): T[] {
    return list.flat()
}

/**按条件取出列表中的一项，找不到时返回空对象。**/
export function fetchCurrent<T>(data: Array<T>, callback: (e: T) => boolean) {
    return (data.find(item => callback(item)) ?? {}) as T
}

/**延时方法**/
export function fetchDelay<T>(delay = 100, handler?: Function): Promise<T> {
    return new Promise(resolve => {
        const timeout = setTimeout(() => {
            resolve(handler?.())
            clearTimeout(timeout)
        }, delay)
    })
}

/**条件链式执行函数**/
export async function fetchHandler<T>(where: boolean | Function, handler?: Function): Promise<T> {
    const value = typeof where === 'function' ? await where() : where
    if (value && typeof handler === 'function') {
        return (await handler()) as T
    }
    return value as T
}

type FetchWhererScope<T> = { value: T; fallback?: T; defaultValue?: T }

/**根据条件返回不同参数。兼容对象参数和直接值参数。**/
export function fetchWherer<T>(where: boolean, value: T, defaultValue?: T): T
export function fetchWherer<T>(where: boolean, scope: FetchWhererScope<T>): T
export function fetchWherer<T>(where: boolean, valueOrScope: T | FetchWhererScope<T>, defaultValue?: T): T {
    if (arguments.length === 2 && isWhererScope<T>(valueOrScope)) {
        if (where) {
            return (valueOrScope.value ?? valueOrScope.defaultValue) as T
        }
        return (valueOrScope.fallback ?? valueOrScope.defaultValue) as T
    }
    return (where ? valueOrScope : defaultValue) as T
}

function isWhererScope<T>(value: T | FetchWhererScope<T>): value is FetchWhererScope<T> {
    return value != null && typeof value === 'object' && ('value' in value || 'fallback' in value || 'defaultValue' in value)
}

/**枚举对象转换**/
export function fetchObsReduce(data: Array<Record<string, any>>, fieldName: string = 'value') {
    return data.reduce<Record<string, any>>((obs, next) => ({ ...obs, [next[fieldName]]: next }), {})
}

/**根据条件返回列表项**/
export function fetchObsGetter<T extends Record<string, any>>(
    data: Array<T>,
    value: any,
    opts: Partial<{ fieldName: string; default: T }> = {}
): T {
    const obs = fetchObsReduce(data, opts.fieldName ?? 'value')
    return (obs[value] ?? opts.default ?? {}) as T
}

/**枚举文本内容回显**/
export function fetchObsContent<T extends Record<string, any>>(
    data: Array<T>,
    value: any,
    opts: Partial<{ key: string; fieldName: string; default: any }> = {}
) {
    const obs = fetchObsGetter(data, value, { fieldName: opts.fieldName, default: {} as T })
    const record = obs as Record<string, any>
    return record[opts.key ?? 'label'] ?? opts.default ?? '-'
}

/**字节转换文字输出**/
export function fetchBytefor(byte: number, dec: number = 2) {
    if (byte === 0) return 'Byte'
    const k = 1024
    const dm = dec < 0 ? 0 : dec
    const sizes = ['Byte', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
    const i = Math.floor(Math.log(byte) / Math.log(k))
    return parseFloat((byte / Math.pow(k, i)).toFixed(dm)) + sizes[i]
}

/**快捷方式。开始时间按当前时刻或自然日回推，结束时间统一为当天结束。*/
export function fetchShortcuts<T extends '近1小时' | '近3小时' | '近24小时' | '近3天' | '近7天' | '近30天'>(type: T | Array<T>) {
    const shortcutRanges = {
        近1小时: () => [moment().subtract(1, 'hour').valueOf(), moment().endOf('day').valueOf()] as [number, number],
        近3小时: () => [moment().subtract(3, 'hour').valueOf(), moment().endOf('day').valueOf()] as [number, number],
        近24小时: () => [moment().subtract(24, 'hour').valueOf(), moment().endOf('day').valueOf()] as [number, number],
        近3天: () => [moment().subtract(2, 'day').startOf('day').valueOf(), moment().endOf('day').valueOf()] as [number, number],
        近7天: () => [moment().subtract(6, 'day').startOf('day').valueOf(), moment().endOf('day').valueOf()] as [number, number],
        近30天: () => [moment().subtract(29, 'day').startOf('day').valueOf(), moment().endOf('day').valueOf()] as [number, number]
    }
    if (isString(type)) {
        return {
            startTime: moment().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'),
            endTime: moment().endOf('day').format('YYYY-MM-DD HH:mm:ss')
        }
    } else if (isArray(type) && type.length > 0) {
        return Object.fromEntries(type.map(name => [name, shortcutRanges[name]]))
    }
    return {}
}
