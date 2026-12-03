/**客户短信第一期纯函数。页面不得写死版式示例里的数字、文件名和金额。**/

export const SMS_FILE_MAX_BYTES = 20 * 1024 * 1024
export const SMS_FILE_EXTENSIONS = ['csv', 'txt', 'xlsx']
export const SMS_CONTENT_LIMIT = 1000
export const SMS_POLL_MS = 5000
export const SMS_TEMPLATE_FILE_NAME = '号码文件模板.csv'
export const SMS_ENCODING_RULE =
    'GSM7（英文等）首段 160、后续 153；UCS2（含中文等）首段 70、后续 67。填写时的分段只是预估，提交以服务端为准。'

export const SMS_FILE_STATUS = [
    { value: 'parsing', label: '解析中', type: 'warning' },
    { value: 'ready', label: '校验完成', type: 'success' },
    { value: 'error', label: '格式错误', type: 'error' }
]

export const SMS_TASK_STATUS = [
    { value: 'pending', label: '待发送', type: 'info' },
    { value: 'sending', label: '发送中', type: 'warning' },
    { value: 'completed', label: '已完成', type: 'success' },
    { value: 'failed', label: '失败', type: 'error' },
    { value: 'cancelled', label: '已取消', type: 'default' }
]

export const SMS_RECORD_STATUS = [
    { value: 'pending', label: '待提交', type: 'default' },
    { value: 'queued', label: '已入队', type: 'info' },
    { value: 'submitted', label: '提交成功', type: 'info' },
    { value: 'rejected', label: '提交失败', type: 'error' },
    { value: 'success', label: '发送成功', type: 'success' },
    { value: 'failed', label: '发送失败', type: 'error' },
    { value: 'delivered', label: '已送达', type: 'success' },
    { value: 'cancelled', label: '已取消', type: 'default' }
]

export const SMS_TYPE_LABELS: Record<string, string> = {
    SOTP: '验证码',
    OTP: '验证码',
    otp: '验证码',
    NTFY: '通知',
    NOTIFY: '通知',
    notify: '通知',
    MRKT: '营销',
    MARKET: '营销',
    market: '营销'
}

const GSM7_BASIC = new Set([
    ...'@£$¥èéùìòÇ'.split(''),
    '\n',
    ...'Øø'.split(''),
    '\r',
    ...'ÅåΔ_ΦΓΛΩΠΨΣΘΞ'.split(''),
    ...'ÆæßÉ'.split(''),
    ...' !"#¤%&\'()*+,-./0123456789:;<=>?¡'.split(''),
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿'.split(''),
    ...'abcdefghijklmnopqrstuvwxyzäöñüà'.split('')
])
const GSM7_EXT = new Set('^{}\\[~]|€'.split(''))
const VARIABLE_PATTERN = /\$\{([A-Za-z][A-Za-z0-9_]*)\}/g

export function readErrorMessage(error: unknown, fallback = '请求失败') {
    if (typeof error === 'string' && error.trim()) return error.trim()
    if (error && typeof error === 'object') {
        const node = error as { message?: unknown; msg?: unknown }
        const message = node.message ?? node.msg
        if (typeof message === 'string' && message.trim()) return message.trim()
    }
    return fallback
}

export function asRecord(value: unknown): Omix {
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Omix) : {}
}

export function asList(value: unknown): Omix[] {
    return Array.isArray(value) ? (value as Omix[]) : []
}

export function toNumber(value: unknown) {
    const number = Number(value)
    return Number.isFinite(number) ? number : 0
}

export function textOf(value: unknown, fallback = '') {
    if (value === null || value === undefined) return fallback
    const text = String(value).trim()
    return text || fallback
}

export function formatCount(value: unknown) {
    if (value === null || value === undefined || value === '') return '—'
    const number = Number(value)
    if (!Number.isFinite(number)) return '—'
    return new Intl.NumberFormat('zh-CN').format(number)
}

export function formatMoney(amount: unknown, currency?: unknown) {
    if (amount === null || amount === undefined || amount === '') return '—'
    const code = textOf(currency)
    const text =
        typeof amount === 'number' ? new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 6 }).format(amount) : textOf(amount, '—')
    if (text === '—') return '—'
    return code ? code + ' ' + text : text
}

export function fileExtension(name: string) {
    const index = name.lastIndexOf('.')
    return index >= 0 ? name.slice(index + 1).toLowerCase() : ''
}

export function validateNumberFile(file: File) {
    const extension = fileExtension(file.name)
    if (!SMS_FILE_EXTENSIONS.includes(extension)) {
        return file.name + ' 不是 CSV、TXT 或 XLSX，未入库。'
    }
    if (file.size > SMS_FILE_MAX_BYTES) {
        return file.name + ' 超过 20MB，未入库。'
    }
    return ''
}

export function normalizeFileStatus(value: unknown) {
    const status = textOf(value).toLowerCase()
    if (['parsing', 'processing', 'pending', 'running'].includes(status)) return 'parsing'
    if (['ready', 'passed', 'validated', 'completed', 'success', 'done'].includes(status)) return 'ready'
    if (['error', 'invalid', 'failed', 'format_error'].includes(status)) return 'error'
    return status || 'parsing'
}

export function normalizeFileRow(row: Omix): Omix {
    const status = normalizeFileStatus(row.status)
    const validCount = row.validCount ?? row.valid ?? row.count
    const invalidCount = row.invalidCount ?? row.invalid
    const duplicateCount = row.duplicateCount ?? row.duplicate ?? row.duplicates
    return {
        ...row,
        keyId: row.keyId ?? row.id,
        fileName: textOf(row.fileName ?? row.name, '未命名文件'),
        status,
        validCount: status === 'parsing' && (validCount === null || validCount === undefined) ? null : validCount,
        invalidCount: status === 'parsing' && (invalidCount === null || invalidCount === undefined) ? null : invalidCount,
        duplicateCount: status === 'parsing' && (duplicateCount === null || duplicateCount === undefined) ? null : duplicateCount,
        uploadTime: textOf(row.uploadTime ?? row.createTime, '—'),
        message: textOf(row.message ?? row.reason ?? row.errorMessage)
    }
}

export function normalizeFileSummary(data: unknown) {
    const node = asRecord(data)
    const summary = asRecord(node.summary ?? node)
    return {
        fileCount: toNumber(summary.fileCount ?? summary.total ?? summary.files),
        availableCount: toNumber(summary.availableCount ?? summary.validCount ?? summary.available),
        pendingCount: toNumber(summary.pendingCount ?? summary.pending ?? summary.unreadyCount)
    }
}

export function readPage(data: unknown) {
    if (Array.isArray(data)) return { list: data as Omix[], total: data.length }
    const node = asRecord(data)
    const list = asList(node.list ?? node.records ?? node.items)
    return { list, total: toNumber(node.total ?? list.length) }
}

export function listTemplateVariables(content?: string | null) {
    const names: string[] = []
    const seen = new Set<string>()
    for (const match of String(content ?? '').matchAll(VARIABLE_PATTERN)) {
        if (!seen.has(match[1])) {
            seen.add(match[1])
            names.push(match[1])
        }
    }
    return names
}

export function renderTemplateContent(content: string, values: Record<string, string>) {
    return String(content ?? '').replace(VARIABLE_PATTERN, (full, name: string) => {
        const value = values[name]
        return value ? value : full
    })
}

export function parseManualNumbers(text: string) {
    const numbers: string[] = []
    const invalid: Array<{ line: number; text: string; reason: string }> = []
    String(text ?? '')
        .split(/\r?\n/)
        .forEach((raw, index) => {
            const value = raw.trim()
            if (!value) return
            if (value.includes('+')) {
                invalid.push({ line: index + 1, text: value, reason: '含加号，请去掉加号' })
                return
            }
            if (!/^\d+$/.test(value)) {
                invalid.push({ line: index + 1, text: value, reason: '只能填写数字' })
                return
            }
            numbers.push(value)
        })
    return { numbers, invalid }
}

function segmentCount(length: number, first: number, next: number) {
    if (length <= 0) return 0
    if (length <= first) return 1
    return 1 + Math.ceil((length - first) / next)
}

export function estimateSmsContent(content: string) {
    const text = String(content ?? '')
    const length = Array.from(text).length
    let septets = 0
    for (const char of Array.from(text)) {
        if (GSM7_BASIC.has(char)) {
            septets += 1
            continue
        }
        if (GSM7_EXT.has(char)) {
            septets += 2
            continue
        }
        return {
            encoding: 'UCS2' as const,
            length,
            segments: segmentCount(length, 70, 67),
            rule: 'UCS2 · 首段 70，超出按 67'
        }
    }
    return {
        encoding: 'GSM7' as const,
        length,
        segments: segmentCount(septets, 160, 153),
        rule: 'GSM7 · 首段 160，超出按 153'
    }
}

export function maskSmsPhone(value: unknown, countryCode?: unknown) {
    const raw = textOf(value)
    if (!raw) return '—'
    if (raw.includes('*')) return raw
    const digits = raw.replace(/\D/g, '')
    if (!digits) return '—'
    const last = digits.slice(-4)
    const code = textOf(countryCode).replace(/\D/g, '')
    if (code && digits.startsWith(code) && digits.length > code.length) {
        const national = digits.slice(code.length)
        const head = national.length > 4 ? national.slice(0, Math.min(3, national.length - 4)) : ''
        return code + head + '****' + (national.slice(-4) || last)
    }
    if (!code) {
        const lead = digits.slice(0, Math.max(0, digits.length - 8))
        return lead + '****' + last
    }
    const head = digits.length > 4 ? digits.slice(0, Math.min(3, digits.length - 4)) : ''
    return code + head + '****' + last
}

export function normalizeTaskStatus(value: unknown) {
    const status = textOf(value).toLowerCase()
    if (['pending', 'scheduled', 'waiting'].includes(status)) return 'pending'
    if (['sending', 'running', 'processing'].includes(status)) return 'sending'
    if (['completed', 'done', 'success', 'finished'].includes(status)) return 'completed'
    if (['failed', 'error'].includes(status)) return 'failed'
    if (['cancelled', 'canceled'].includes(status)) return 'cancelled'
    return status
}

export function taskSourceLabel(row: Omix) {
    const ready = textOf(row.sourceLabel ?? row.sourceText)
    if (ready.startsWith('网页 ·') || ready === 'API') return ready
    const fileName = textOf(row.fileName ?? row.sourceFileName)
    const source = textOf(row.source ?? row.sourceType, 'web').toLowerCase()
    if (fileName) return '网页 · ' + fileName
    if (source === 'api') return 'API'
    return '网页 · 手动输入'
}

export function taskProgress(row: Omix) {
    const total = toNumber(row.totalCount ?? row.total)
    const success = toNumber(row.successCount ?? row.success)
    const failed = toNumber(row.failCount ?? row.failedCount ?? row.failed)
    const cancelled = toNumber(row.cancelCount ?? row.cancelledCount ?? row.cancelled)
    const processed = success + failed + cancelled
    const percent = total <= 0 ? 0 : Math.min(100, (processed / total) * 100)
    return { total, success, failed, cancelled, processed, percent: Number.isFinite(percent) ? percent : 0 }
}

export function normalizeTaskRow(row: Omix): Omix {
    const progress = taskProgress(row)
    const amountMissing = row.amount === null || row.amount === undefined || row.amount === ''
    return {
        ...row,
        keyId: row.keyId ?? row.id,
        taskName: textOf(row.taskName ?? row.name, '未命名任务'),
        templateName: textOf(row.templateName ?? row.templateId, '—'),
        appName: textOf(row.appName ?? row.appAlias, '—'),
        status: normalizeTaskStatus(row.status),
        sourceLabel: taskSourceLabel(row),
        planTime: textOf(row.planTime),
        createTime: textOf(row.createTime, '—'),
        amountText: amountMissing ? '—' : formatMoney(row.amount, row.currency),
        chargeCount: row.chargeCount ?? row.segments,
        message: textOf(row.message ?? row.remark ?? row.failReason),
        total: progress.total,
        success: progress.success,
        failed: progress.failed,
        cancelled: progress.cancelled,
        processed: progress.processed,
        percent: progress.percent
    }
}

export function normalizeTaskSummary(data: unknown) {
    const node = asRecord(asRecord(data).summary ?? data)
    return {
        pending: toNumber(node.pending ?? node.pendingCount),
        sending: toNumber(node.sending ?? node.sendingCount),
        completed: toNumber(node.completed ?? node.completedCount ?? node.done),
        failed: toNumber(node.failed ?? node.failedCount ?? node.fail)
    }
}

export function normalizeRecordStatus(value: unknown) {
    const status = textOf(value).toLowerCase()
    if (SMS_RECORD_STATUS.some(item => item.value === status)) return status
    if (status === 'canceled') return 'cancelled'
    return status
}

export function normalizeRecordRow(row: Omix): Omix {
    const status = normalizeRecordStatus(row.sendStatus ?? row.status)
    const code = textOf(row.statusCode ?? row.code)
    const message = textOf(row.statusMessage ?? row.reason ?? row.message)
    const failed = ['rejected', 'failed'].includes(status)
    return {
        ...row,
        keyId: row.keyId ?? row.id ?? row.msgId,
        phone: maskSmsPhone(row.maskedPhone ?? row.phone ?? row.toNumber, row.countryCode ?? row.callingCode),
        appName: textOf(row.appName ?? row.appAlias, '—'),
        templateName: textOf(row.templateName ?? row.templateId, '—'),
        status,
        statusCode: failed && code ? code : '—',
        message: failed && message ? message : '—',
        sendTime: textOf(row.sendTime ?? row.submitTime ?? row.createTime, '—')
    }
}

export function typeLabel(value: unknown) {
    const raw = textOf(value)
    return SMS_TYPE_LABELS[raw] ?? '其他'
}

export function normalizeStat(data: unknown) {
    const node = asRecord(data)
    const submitted = toNumber(node.submitted ?? node.submitCount ?? node.total)
    const success = toNumber(node.success ?? node.successCount)
    const failed = toNumber(node.failed ?? node.failCount ?? node.fail)
    const delivered = toNumber(node.delivered ?? node.deliveredCount)
    const apps = asList(node.apps ?? node.byApp)
        .map(item => ({
            name: textOf(item.appName ?? item.name ?? item.appAlias, '未命名应用'),
            submitted: toNumber(item.submitted ?? item.submitCount ?? item.total),
            success: toNumber(item.success ?? item.successCount),
            failed: toNumber(item.failed ?? item.failCount)
        }))
        .filter(item => item.submitted || item.success || item.failed)
    const typeMap = new Map<string, number>()
    asList(node.types ?? node.byType).forEach(item => {
        const label = typeLabel(item.type ?? item.name)
        const count = toNumber(item.submitted ?? item.count ?? item.total ?? item.success)
        typeMap.set(label, (typeMap.get(label) ?? 0) + count)
    })
    const typeOrder = ['验证码', '通知', '营销', '其他']
    const types = typeOrder.filter(label => typeMap.has(label)).map(label => ({ label, count: typeMap.get(label) ?? 0 }))
    const failures = asList(node.failures ?? node.failReasons ?? node.topFailures)
        .slice(0, 5)
        .map((item, index) => ({
            rank: textOf(item.rank, String(index + 1)).padStart(2, '0'),
            message: textOf(item.message ?? item.reason ?? item.statusMessage, '—'),
            statusCode: textOf(item.statusCode ?? item.code, '—'),
            count: toNumber(item.count ?? item.total),
            ratio: item.ratio ?? item.percent
        }))
    const daily = asList(node.daily ?? node.trend ?? node.series)
        .map(item => ({
            date: textOf(item.date ?? item.day),
            submitted: toNumber(item.submitted ?? item.count ?? item.total)
        }))
        .filter(item => item.date)
    return { submitted, success, failed, delivered, deliveryRate: node.deliveryRate ?? node.rate, apps, types, failures, daily }
}

export function formatDeliveryRate(submitted: number, delivered: number, rate: unknown) {
    if (!submitted) return '—'
    if (typeof rate === 'string' && rate.trim()) return rate.trim()
    if (typeof rate === 'number' && Number.isFinite(rate)) {
        // 服务端 deliveryRate 已是 0 到 100 的百分数，不是 0 到 1 的比率。
        return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 }).format(rate) + '%'
    }
    const percent = (delivered / submitted) * 100
    return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 }).format(percent) + '%'
}

export function isQuoteMissingMessage(message: string) {
    return /报价/.test(message) && !/无法获取|超时|不存在|404|Cannot|Not Found/i.test(message)
}

export function formatRatio(count: number, total: number, ratio: unknown) {
    if (typeof ratio === 'string' && ratio.trim()) return ratio.trim()
    if (typeof ratio === 'number' && Number.isFinite(ratio)) {
        const percent = ratio <= 1 ? ratio * 100 : ratio
        return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 }).format(percent) + '%'
    }
    if (!total) return '—'
    return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 }).format((count / total) * 100) + '%'
}

export function downloadNumberTemplate() {
    const content = '\uFEFF' + 'country_code,phone\n86,13800138000\n'
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = SMS_TEMPLATE_FILE_NAME
    link.click()
    URL.revokeObjectURL(url)
}
