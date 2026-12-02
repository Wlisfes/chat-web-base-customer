<script lang="tsx">
import { computed, defineComponent, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchNotifyService } from '@/plugins'
import { moment } from '@/utils'
import {
    SMS_CONTENT_LIMIT,
    SMS_ENCODING_RULE,
    asList,
    asRecord,
    estimateSmsContent,
    formatCount,
    formatMoney,
    isQuoteMissingMessage,
    listTemplateVariables,
    normalizeFileRow,
    parseManualNumbers,
    readErrorMessage,
    readPage,
    renderTemplateContent,
    textOf,
    toNumber
} from '@/components/sms/sms-phase1'
import * as Service from '@/api'

const SEND_DOC = '选择已激活应用和该应用已通过的模板。手输和号码文件都会生成同一条发送任务。'

export default defineComponent({
    name: 'WebSmsSend',
    setup() {
        const route = useRoute()
        const router = useRouter()
        const apps = ref<Omix[]>([])
        const templates = ref<Omix[]>([])
        const files = ref<Omix[]>([])
        const unavailableFiles = ref(0)
        const appState = ref<'loading' | 'ready' | 'error'>('loading')
        const templateState = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
        const fileState = ref<'loading' | 'ready' | 'error'>('loading')
        const appKeyId = ref<number | null>(null)
        const templateKeyId = ref<number | null>(null)
        const mode = ref<'manual' | 'file'>('manual')
        const countryCode = ref('86')
        const phones = ref('')
        const fileKeyId = ref<number | null>(null)
        const values = ref<Record<string, string>>({})
        const when = ref<'now' | 'plan'>('now')
        const planTime = ref<number | null>(null)
        const quoteState = ref<'idle' | 'loading' | 'ready' | 'missing' | 'failed'>('idle')
        const quoteReason = ref('')
        const quoteCountries = ref<Omix[]>([])
        const quoteAmount = ref('—')
        const submitting = ref(false)
        const submitError = ref('')
        let quoteTimer: ReturnType<typeof setTimeout> | undefined
        let quoteSeq = 0

        const app = computed(() => apps.value.find(item => item.keyId === appKeyId.value))
        const template = computed(() => templates.value.find(item => item.keyId === templateKeyId.value))
        const file = computed(() => files.value.find(item => item.keyId === fileKeyId.value))
        const templateText = computed(() => textOf(template.value?.content) || textOf(template.value?.htmlContent).replace(/<[^>]+>/g, ''))
        const variables = computed(() => listTemplateVariables(templateText.value))
        const rendered = computed(() => renderTemplateContent(templateText.value, values.value))
        const estimate = computed(() => estimateSmsContent(rendered.value))
        const manual = computed(() => parseManualNumbers(phones.value))
        const recipients = computed(() => (mode.value === 'file' ? toNumber(file.value?.validCount) : manual.value.numbers.length))
        const signature = computed(() => textOf(app.value?.signature ?? app.value?.signName ?? app.value?.appSign))
        const previewTitle = computed(() => (app.value ? app.value.appName || app.value.appAlias : '未选择应用'))

        const blocks = computed(() => {
            const reasons: string[] = []
            if (appState.value === 'error') reasons.push('短信应用加载失败，请稍后重试。')
            if (!apps.value.length && appState.value === 'ready')
                reasons.push('还没有已激活的短信应用。创建或修改应用请联系商务人员或在线客服。')
            if (apps.value.length && !app.value) reasons.push('请选择已激活应用。')
            if (app.value && templateState.value === 'error') reasons.push('模板加载失败，请稍后重试。')
            if (app.value && templateState.value === 'ready' && !templates.value.length) reasons.push('这个应用还没有已通过的模板。')
            if (app.value && templates.value.length && !template.value) reasons.push('请选择该应用已通过的模板。')
            if (mode.value === 'manual' && !countryCode.value) reasons.push('请填写国家区号，只允许数字。')
            if (mode.value === 'manual' && manual.value.invalid.length)
                reasons.push('有 ' + manual.value.invalid.length + ' 行号码需要修正。')
            if (mode.value === 'file' && fileState.value === 'error') reasons.push('号码文件加载失败，请稍后重试。')
            if (mode.value === 'file' && fileState.value === 'ready' && !files.value.length) reasons.push('还没有可用的号码文件。')
            if (!recipients.value && !(mode.value === 'file' && fileState.value === 'error')) reasons.push('没有有效号码。')
            variables.value.filter(name => !textOf(values.value[name])).forEach(name => reasons.push('变量 ' + name + ' 未填写。'))
            if (estimate.value.length > SMS_CONTENT_LIMIT) reasons.push('渲染后超过 1000 字。')
            if (when.value === 'plan' && (!planTime.value || planTime.value <= Date.now())) reasons.push('定时时间不是未来。')
            if (quoteState.value === 'missing') reasons.push(quoteReason.value || '没有生效报价，不能发送。')
            if (quoteState.value === 'failed') reasons.push('报价暂时无法获取，请稍后重试。')
            if (submitError.value) reasons.push(submitError.value)
            return reasons
        })
        const canSubmit = computed(
            () => !blocks.value.length && quoteState.value === 'ready' && !submitting.value && !appState.value.includes('loading')
        )

        async function fetchApps() {
            appState.value = 'loading'
            try {
                const { data } = await Service.httpBaseSmsSelectMineApp({ status: 'active' })
                apps.value = asList(data).filter(item => !item.status || item.status === 'active')
                appState.value = 'ready'
                const queryId = Number(route.query.appKeyId)
                if (queryId && apps.value.some(item => item.keyId === queryId)) appKeyId.value = queryId
            } catch {
                apps.value = []
                appState.value = 'error'
            }
        }

        async function fetchTemplates(nextApp: number | null) {
            templates.value = []
            templateKeyId.value = null
            if (!nextApp) {
                templateState.value = 'idle'
                return
            }
            templateState.value = 'loading'
            try {
                const { data } = await Service.httpBaseSmsSelectMineTemplate({ appKeyId: nextApp })
                templates.value = asList(data).filter(item => !item.audit || item.audit === 'passed')
                templateState.value = 'ready'
            } catch {
                templateState.value = 'error'
            }
        }

        async function fetchFiles() {
            fileState.value = 'loading'
            try {
                const { data } = await Service.httpBaseSmsSelectMineFile()
                const page = readPage(data)
                const rows = page.list.map(normalizeFileRow)
                files.value = rows.filter(item => item.status === 'ready')
                const extra = asRecord(data).unavailableCount
                unavailableFiles.value = extra === undefined ? rows.filter(item => item.status !== 'ready').length : toNumber(extra)
                fileState.value = 'ready'
                if (fileKeyId.value && !files.value.some(item => item.keyId === fileKeyId.value)) fileKeyId.value = null
            } catch {
                files.value = []
                unavailableFiles.value = 0
                fileState.value = 'error'
            }
        }

        async function fetchQuote() {
            const ready = appKeyId.value && recipients.value && (mode.value === 'file' ? fileKeyId.value : countryCode.value)
            if (!ready) {
                quoteState.value = 'idle'
                quoteReason.value = ''
                quoteCountries.value = []
                quoteAmount.value = '—'
                return
            }
            const seq = ++quoteSeq
            quoteState.value = 'loading'
            try {
                const { data } = await Service.httpBaseSmsPreviewMineQuote({
                    appKeyId: appKeyId.value,
                    templateKeyId: templateKeyId.value,
                    recipientMode: mode.value,
                    countryCode: mode.value === 'manual' ? countryCode.value : undefined,
                    numbers: mode.value === 'manual' ? manual.value.numbers : undefined,
                    fileKeyId: mode.value === 'file' ? fileKeyId.value : undefined,
                    content: rendered.value,
                    encoding: estimate.value.encoding,
                    segments: estimate.value.segments
                })
                if (seq !== quoteSeq) return
                const node = asRecord(data)
                const countries = asList(node.countries ?? node.items).map(item => ({
                    country: textOf(item.country ?? item.countryName ?? item.countryCode, '未知国家'),
                    count: toNumber(item.count ?? item.total),
                    amountText: formatMoney(item.amount, item.currency),
                    missing: Boolean(item.missing || item.available === false),
                    reason: textOf(item.reason ?? item.message)
                }))
                const hasPrice = countries.length > 0 || (node.amount !== undefined && node.amount !== null && node.amount !== '')
                const missing = node.available === false || countries.some(item => item.missing) || !hasPrice
                quoteCountries.value = countries
                quoteAmount.value = countries.length > 1 ? '' : countries[0]?.amountText || formatMoney(node.amount, node.currency)
                if (missing) {
                    quoteState.value = 'missing'
                    quoteReason.value = textOf(
                        node.reason ?? node.message ?? countries.find(item => item.reason)?.reason,
                        '没有生效报价，不能发送。'
                    )
                } else {
                    quoteState.value = 'ready'
                    quoteReason.value = ''
                }
            } catch (error) {
                if (seq !== quoteSeq) return
                const message = readErrorMessage(error, '')
                quoteCountries.value = []
                quoteAmount.value = '—'
                if (isQuoteMissingMessage(message)) {
                    quoteState.value = 'missing'
                    quoteReason.value = message
                } else {
                    quoteState.value = 'failed'
                    quoteReason.value = '报价暂时无法获取，请稍后重试。'
                }
            }
        }

        function scheduleQuote() {
            if (quoteTimer) clearTimeout(quoteTimer)
            quoteTimer = setTimeout(fetchQuote, 400)
        }

        async function submit() {
            if (!canSubmit.value || !app.value || !template.value) return
            submitting.value = true
            submitError.value = ''
            try {
                await Service.httpBaseSmsCreateMineTask({
                    appKeyId: app.value.keyId,
                    templateKeyId: template.value.keyId,
                    taskName: template.value.templateName,
                    recipientMode: mode.value,
                    countryCode: mode.value === 'manual' ? countryCode.value : undefined,
                    numbers: mode.value === 'manual' ? manual.value.numbers : undefined,
                    fileKeyId: mode.value === 'file' ? fileKeyId.value : undefined,
                    variables: values.value,
                    planTime: when.value === 'plan' && planTime.value ? moment(planTime.value).format('YYYY-MM-DD HH:mm:ss') : undefined
                })
                await fetchNotifyService({ title: '发送任务已创建' })
                return router.push('/web/sms/task')
            } catch (error) {
                submitError.value = readErrorMessage(error, '发送任务创建失败')
            } finally {
                submitting.value = false
            }
        }

        watch(appKeyId, value => {
            submitError.value = ''
            fetchTemplates(value)
        })
        watch(
            [mode, countryCode, phones, fileKeyId, templateKeyId, appKeyId, values, rendered],
            () => {
                submitError.value = ''
                scheduleQuote()
            },
            { deep: true }
        )
        watch(variables, names => {
            const next: Record<string, string> = {}
            names.forEach(name => (next[name] = values.value[name] ?? ''))
            values.value = next
        })
        onMounted(() => {
            fetchApps()
            fetchFiles()
        })
        onUnmounted(() => {
            if (quoteTimer) clearTimeout(quoteTimer)
            quoteSeq += 1
        })

        const shownInvalid = computed(() => manual.value.invalid.slice(0, 5))
        const hiddenInvalid = computed(() => Math.max(0, manual.value.invalid.length - shownInvalid.value.length))

        return () => (
            <common-base-element class="sms-page">
                <common-base-header class="p-inline-20 p-block-16" title="发送短信" document={SEND_DOC}></common-base-header>
                <common-base-scrollbar class="flex-1">
                    <div class="sms-send-grid p-inline-20 p-be-20">
                        <common-base-element is-white is-border class="flex flex-col overflow-hidden">
                            <div class="flex flex-col gap-14 p-20">
                                {appState.value === 'ready' && !apps.value.length ? (
                                    <n-alert type="warning" show-icon={false}>
                                        还没有已激活的短信应用。创建或修改应用请联系商务人员或在线客服。
                                    </n-alert>
                                ) : null}
                                {appState.value === 'error' ? (
                                    <n-alert type="error" show-icon={false}>
                                        短信应用加载失败。
                                        <n-button text type="primary" class="m-is-8" onClick={fetchApps}>
                                            重新加载
                                        </n-button>
                                    </n-alert>
                                ) : null}
                                <div class="flex flex-col gap-4">
                                    <n-text depth={3}>应用</n-text>
                                    <form-base-select
                                        clearable
                                        placeholder="请选择已激活应用"
                                        options={apps.value.map(item => ({ label: item.appName || item.appAlias, value: item.keyId }))}
                                        value={appKeyId.value}
                                        onUpdate:value={(value: number | null) => (appKeyId.value = value)}
                                    ></form-base-select>
                                </div>
                                <div class="flex flex-col gap-4">
                                    <n-text depth={3}>模板</n-text>
                                    <form-base-select
                                        clearable
                                        placeholder={templateState.value === 'loading' ? '正在加载模板' : '请选择已通过模板'}
                                        options={templates.value.map(item => ({
                                            label: item.templateName || item.templateId,
                                            value: item.keyId
                                        }))}
                                        value={templateKeyId.value}
                                        onUpdate:value={(value: number | null) => (templateKeyId.value = value)}
                                    ></form-base-select>
                                    {app.value && templateState.value === 'ready' && !templates.value.length ? (
                                        <n-text depth={3}>这个应用还没有已通过的模板。</n-text>
                                    ) : null}
                                    {templateState.value === 'error' ? <n-text type="error">模板加载失败。</n-text> : null}
                                </div>
                                <div class="flex flex-col gap-8">
                                    <n-text depth={3}>收件人</n-text>
                                    <n-radio-group value={mode.value} onUpdate:value={(value: 'manual' | 'file') => (mode.value = value)}>
                                        <n-radio-button value="manual">手动输入</n-radio-button>
                                        <n-radio-button value="file">号码文件</n-radio-button>
                                    </n-radio-group>
                                    {mode.value === 'manual' ? (
                                        <div class="grid gap-8 grid-cols-1 min-[720px]:grid-cols-[88px_minmax(0,1fr)]">
                                            <div class="flex flex-col gap-4">
                                                <n-text depth={3}>国家区号</n-text>
                                                <form-base-input
                                                    value={countryCode.value}
                                                    placeholder="86"
                                                    onUpdate:value={(value: string) =>
                                                        (countryCode.value = String(value ?? '').replace(/\D/g, ''))
                                                    }
                                                ></form-base-input>
                                            </div>
                                            <div class="flex flex-col gap-4">
                                                <n-text depth={3}>号码</n-text>
                                                <n-input
                                                    type="textarea"
                                                    rows={6}
                                                    value={phones.value}
                                                    placeholder="每行一个国内号码，不含区号，不含加号"
                                                    onUpdate:value={(value: string) => (phones.value = value)}
                                                ></n-input>
                                            </div>
                                        </div>
                                    ) : (
                                        <div class="flex flex-col gap-6">
                                            <form-base-select
                                                clearable
                                                placeholder={fileState.value === 'error' ? '号码文件加载失败' : '请选择校验完成的号码文件'}
                                                options={files.value.map(item => ({
                                                    label: item.fileName + ' · ' + formatCount(item.validCount) + ' 个有效号码',
                                                    value: item.keyId
                                                }))}
                                                value={fileKeyId.value}
                                                onUpdate:value={(value: number | null) => (fileKeyId.value = value)}
                                            ></form-base-select>
                                            {fileState.value === 'ready' && !files.value.length ? (
                                                <div class="flex items-center gap-8">
                                                    <n-text depth={3}>还没有可用的号码文件。</n-text>
                                                    <common-base-button text type="primary" onClick={() => router.push('/web/sms/file')}>
                                                        去上传号码文件
                                                    </common-base-button>
                                                </div>
                                            ) : null}
                                            {fileState.value === 'error' ? (
                                                <div class="flex items-center gap-8">
                                                    <n-text type="error">号码文件加载失败。</n-text>
                                                    <common-base-button text type="primary" onClick={fetchFiles}>
                                                        重新加载
                                                    </common-base-button>
                                                </div>
                                            ) : null}
                                            {unavailableFiles.value ? (
                                                <n-button text type="primary" onClick={() => router.push('/web/sms/file')}>
                                                    有 {unavailableFiles.value} 个文件还不能用于发送
                                                </n-button>
                                            ) : null}
                                        </div>
                                    )}
                                    {mode.value === 'manual' ? (
                                        <n-text depth={3}>未写区号的行提交时会补上左侧区号。含加号或非数字的行需要先修正。</n-text>
                                    ) : null}
                                    {shownInvalid.value.map(item => (
                                        <n-text type="error" key={item.line}>
                                            第 {item.line} 行 {item.text}：{item.reason}
                                        </n-text>
                                    ))}
                                    {hiddenInvalid.value ? <n-text type="error">另有 {hiddenInvalid.value} 行需修正</n-text> : null}
                                </div>
                                {variables.value.map(name => (
                                    <div class="flex flex-col gap-4" key={name}>
                                        <n-text depth={3}>变量 {'${' + name + '}'}</n-text>
                                        <form-base-input
                                            value={values.value[name]}
                                            placeholder="必填"
                                            onUpdate:value={(value: string) => (values.value = { ...values.value, [name]: value })}
                                        ></form-base-input>
                                    </div>
                                ))}
                                <div class="flex flex-col gap-8">
                                    <n-text depth={3}>发送时间</n-text>
                                    <n-radio-group value={when.value} onUpdate:value={(value: 'now' | 'plan') => (when.value = value)}>
                                        <n-radio value="now">立即发送</n-radio>
                                        <n-radio value="plan">定时发送</n-radio>
                                    </n-radio-group>
                                    {when.value === 'plan' ? (
                                        <n-date-picker
                                            class="w-full"
                                            type="datetime"
                                            value={planTime.value}
                                            is-date-disabled={(value: number) => value < moment().startOf('day').valueOf()}
                                            onUpdate:value={(value: number | null) => (planTime.value = value)}
                                        ></n-date-picker>
                                    ) : null}
                                </div>
                                <n-text depth={3}>{SMS_ENCODING_RULE}</n-text>
                            </div>
                            {blocks.value.length ? (
                                <div class="p-inline-20 p-be-12">
                                    <n-alert type="error" show-icon={false}>
                                        <div class="flex flex-col gap-4">
                                            {blocks.value.map(item => (
                                                <div key={item}>{item}</div>
                                            ))}
                                        </div>
                                    </n-alert>
                                </div>
                            ) : null}
                            <div class="flex items-center justify-between gap-12 p-20 border-t border-[var(--divider-color)]">
                                <div class="flex flex-col gap-4">
                                    <n-text>
                                        {formatCount(recipients.value)} 个号码 · {estimate.value.encoding} · 预估{' '}
                                        {formatCount(estimate.value.segments * recipients.value)} 条
                                    </n-text>
                                    <n-text depth={3}>{estimate.value.rule}。提交以服务端为准。</n-text>
                                    <n-text depth={3}>
                                        {quoteState.value === 'loading'
                                            ? '正在获取报价'
                                            : quoteCountries.value.length > 1
                                              ? '按国家分别计价'
                                              : '金额 ' + quoteAmount.value}
                                    </n-text>
                                    {quoteCountries.value.length > 1
                                        ? quoteCountries.value.map(item => (
                                              <n-text depth={3} key={item.country}>
                                                  {item.country} · {formatCount(item.count)} 条 ·{' '}
                                                  {item.missing ? item.reason || '没有生效报价' : item.amountText}
                                              </n-text>
                                          ))
                                        : null}
                                </div>
                                <common-base-button type="primary" loading={submitting.value} disabled={!canSubmit.value} onClick={submit}>
                                    {when.value === 'plan' ? '创建定时任务' : '确认发送'}
                                </common-base-button>
                            </div>
                        </common-base-element>
                        <common-base-element is-white is-border class="flex flex-col overflow-hidden">
                            <common-base-header class="p-inline-16 p-block-14" title="实时预览"></common-base-header>
                            <div class="m-16 p-14 rounded-16 bg-[var(--common-body-bg-color)]">
                                <n-text depth={3}>
                                    {previewTitle.value}
                                    {signature.value ? ' · ' + signature.value : ''}
                                </n-text>
                                <div
                                    class={
                                        'm-bs-10 p-12 rounded-8 bg-[var(--card-color)] line-height-24 ' +
                                        (estimate.value.length > SMS_CONTENT_LIMIT ? 'text-[var(--error-color)]' : '')
                                    }
                                >
                                    {rendered.value || '选择模板后显示正文。未填的变量仍显示占位。'}
                                </div>
                            </div>
                            <common-base-columns-wrapper class="p-inline-16 p-be-8" label="字数" label-class="w-4em m-ie-8">
                                <n-text type={estimate.value.length > SMS_CONTENT_LIMIT ? 'error' : undefined}>
                                    {estimate.value.length} / 1000
                                </n-text>
                            </common-base-columns-wrapper>
                            <common-base-columns-wrapper class="p-inline-16 p-be-8" label="编码" label-class="w-4em m-ie-8">
                                {estimate.value.rule}
                            </common-base-columns-wrapper>
                            <common-base-columns-wrapper class="p-inline-16 p-be-16" label="分段" label-class="w-4em m-ie-8">
                                预计 {estimate.value.segments} 段
                            </common-base-columns-wrapper>
                        </common-base-element>
                    </div>
                </common-base-scrollbar>
            </common-base-element>
        )
    }
})
</script>
