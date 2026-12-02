<script lang="tsx">
import { defineComponent, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchDialogService, fetchNotifyService } from '@/plugins'
import { usePagePoll } from '@/components/sms/hooks/use-page-poll'
import {
    SMS_TASK_STATUS,
    formatCount,
    formatMoney,
    normalizeTaskRow,
    normalizeTaskSummary,
    readErrorMessage,
    readPage,
    textOf
} from '@/components/sms/sms-phase1'
import * as Service from '@/api'

const TASK_DOC = '只显示当前账号的任务。待发送可以取消，发送中不能暂停。'
const FILTERS = [{ value: '', label: '全部' }, ...SMS_TASK_STATUS]

export default defineComponent({
    name: 'WebSmsTask',
    setup() {
        const router = useRouter()
        const poll = usePagePoll()
        const page = ref(1)
        const size = ref(20)
        const total = ref(0)
        const list = ref<Omix[]>([])
        const status = ref('')
        const initialize = ref(true)
        const loading = ref(false)
        const failed = ref(false)
        const summary = ref<ReturnType<typeof normalizeTaskSummary> | null>(null)
        const summaryFailed = ref(false)
        const drawer = ref(false)
        const current = ref<Omix | null>(null)
        const detailFailed = ref(false)
        let sizeChanging = false

        async function fetchSummary() {
            try {
                const { data } = await Service.httpBaseSmsSummaryMineTask()
                summary.value = normalizeTaskSummary(data)
                summaryFailed.value = false
            } catch {
                summary.value = null
                summaryFailed.value = true
            }
        }

        async function fetchList(silent = false) {
            if (!silent) loading.value = true
            try {
                const { data } = await Service.httpBaseSmsColumnMineTask({
                    page: page.value,
                    size: size.value,
                    status: status.value || undefined
                })
                const pageData = readPage(data)
                list.value = pageData.list.map(normalizeTaskRow)
                total.value = pageData.total
                failed.value = false
                if (data?.summary) summary.value = normalizeTaskSummary(data)
            } catch {
                if (!silent) {
                    failed.value = true
                    list.value = []
                    total.value = 0
                }
            } finally {
                loading.value = false
                initialize.value = false
            }
        }

        async function refresh(silent = false) {
            await Promise.all([fetchList(silent), fetchSummary()])
            const sending = list.value.some(item => item.status === 'sending') || (summary.value?.sending ?? 0) > 0
            poll.sync(sending, () => refresh(true))
        }

        async function openDetail(row: Omix) {
            current.value = row
            detailFailed.value = false
            drawer.value = true
            try {
                const { data } = await Service.httpBaseSmsResolveMineTask({ keyId: row.keyId })
                current.value = normalizeTaskRow({ ...row, ...(data ?? {}) })
            } catch (error) {
                detailFailed.value = true
                const message = readErrorMessage(error, '')
                if (message) current.value = { ...row, message }
            }
        }

        function started(error: unknown) {
            const message = readErrorMessage(error, '')
            const code = (error as Omix)?.code
            return code === 409 || /已开始|不能取消|状态已/.test(message)
        }

        async function cancelTask(row: Omix) {
            return fetchDialogService({
                title: '取消发送任务',
                type: 'warning',
                cancel: '确认取消',
                submit: '取消',
                content: '取消后这条任务不会再发送。只有待发送可以取消。',
                async onSubmit(done: Function) {
                    await done({ loading: true })
                    try {
                        await Service.httpBaseSmsCancelMineTask({ keyId: row.keyId, ...(row.version ? { version: row.version } : {}) })
                        await done({ visible: false })
                        await fetchNotifyService({ title: '任务已取消' })
                        if (current.value?.keyId === row.keyId) drawer.value = false
                        return refresh()
                    } catch (error) {
                        await done({ visible: false })
                        if (started(error)) {
                            await fetchNotifyService({ type: 'warning', title: '任务已开始，不能取消。' })
                            return refresh()
                        }
                        return fetchNotifyService({ type: 'error', title: readErrorMessage(error, '取消失败') })
                    }
                }
            })
        }

        function chooseStatus(value: string) {
            status.value = value
            page.value = 1
            fetchList()
        }

        onMounted(() => refresh())

        const columns = [
            { title: '任务', key: 'taskName', minWidth: 220 },
            { title: '来源', key: 'sourceLabel', minWidth: 180 },
            { title: '进度', key: 'progress', minWidth: 180 },
            { title: '状态', key: 'status', minWidth: 120 },
            { title: '创建时间', key: 'createTime', minWidth: 170 }
        ]

        function cardValue(value: number | undefined) {
            if (summaryFailed.value || value === undefined) return '—'
            return formatCount(value)
        }

        return () => (
            <common-base-element class="sms-page">
                <common-database-search title="发送任务" document={TASK_DOC} function={['abstract']}>
                    <common-database-search-function abstract>
                        <common-base-button type="primary" onClick={() => router.push('/web/sms/send')}>
                            新建发送任务
                        </common-base-button>
                    </common-database-search-function>
                </common-database-search>
                <common-base-scrollbar class="flex-1">
                    <div class="flex flex-col gap-14 p-20">
                        <div class="grid gap-14 grid-cols-2 min-[1100px]:grid-cols-4">
                            {[
                                ['待发送', summary.value?.pending],
                                ['发送中', summary.value?.sending],
                                ['已完成', summary.value?.completed],
                                ['失败', summary.value?.failed]
                            ].map(([label, value]) => (
                                <common-base-element is-white is-border class="p-inline-16 p-block-14" key={String(label)}>
                                    <n-text depth={3}>{label}</n-text>
                                    <div class="text-24 line-height-32 m-bs-4">
                                        {initialize.value ? '—' : cardValue(value as number | undefined)}
                                    </div>
                                </common-base-element>
                            ))}
                        </div>
                        <div class="flex flex-wrap gap-8">
                            <n-radio-group value={status.value} size="small" onUpdate:value={chooseStatus}>
                                {FILTERS.map(item => (
                                    <n-radio-button value={item.value} key={item.value || 'all'}>
                                        {item.label}
                                    </n-radio-button>
                                ))}
                            </n-radio-group>
                        </div>
                        {failed.value ? (
                            <common-base-element is-white is-border class="min-h-180 flex flex-col items-center justify-center gap-6 p-20">
                                <n-text class="text-16">发送任务加载失败</n-text>
                                <n-text depth={3}>不要把失败显示成没有任务。</n-text>
                                <common-base-button onClick={() => refresh()}>重新加载</common-base-button>
                            </common-base-element>
                        ) : !initialize.value && !list.value.length ? (
                            <common-base-element is-white is-border class="min-h-180 flex flex-col items-center justify-center gap-6 p-20">
                                <n-text class="text-16">{status.value ? '这个状态下没有任务。' : '还没有发送任务。'}</n-text>
                                {status.value ? null : (
                                    <common-base-button type="primary" onClick={() => router.push('/web/sms/send')}>
                                        去创建发送任务
                                    </common-base-button>
                                )}
                            </common-base-element>
                        ) : (
                            <common-database-table
                                class="min-h-320"
                                flex-height={false}
                                show-command
                                page={page.value}
                                size={size.value}
                                total={total.value}
                                loading={loading.value}
                                initialize={initialize.value}
                                data={list.value}
                                columns={columns}
                                onUpdate:page={(value: number) => {
                                    page.value = value
                                    if (!sizeChanging) fetchList()
                                }}
                                onUpdate:size={(value: number) => {
                                    sizeChanging = true
                                    size.value = value
                                    page.value = 1
                                    sizeChanging = false
                                    fetchList()
                                }}
                                v-slots={{
                                    col_taskName: (row: Omix) => (
                                        <div class="flex flex-col">
                                            <n-text>{row.taskName}</n-text>
                                            <n-text depth={3}>
                                                {row.templateName} · {row.appName}
                                            </n-text>
                                        </div>
                                    ),
                                    col_sourceLabel: (row: Omix) => row.sourceLabel,
                                    col_progress: (row: Omix) => (
                                        <div class="flex flex-col gap-4 w-160">
                                            <n-progress type="line" percentage={row.percent} show-indicator={false} height={6}></n-progress>
                                            <n-text depth={3}>
                                                已处理 {formatCount(row.processed)} / {formatCount(row.total)}
                                            </n-text>
                                        </div>
                                    ),
                                    col_status: (row: Omix) => (
                                        <div class="flex items-center gap-6">
                                            <common-base-chunk value={row.status} items={SMS_TASK_STATUS}></common-base-chunk>
                                            {row.status === 'pending' && row.planTime ? <n-text depth={3}>{row.planTime}</n-text> : null}
                                        </div>
                                    ),
                                    col_command: (row: Omix) => (
                                        <div class="flex items-center gap-8">
                                            <common-base-button text type="primary" onClick={() => openDetail(row)}>
                                                详情
                                            </common-base-button>
                                            {row.status === 'pending' ? (
                                                <common-base-button text type="error" onClick={() => cancelTask(row)}>
                                                    取消
                                                </common-base-button>
                                            ) : null}
                                        </div>
                                    )
                                }}
                            ></common-database-table>
                        )}
                    </div>
                </common-base-scrollbar>
                <n-drawer show={drawer.value} width={420} onUpdate:show={(value: boolean) => (drawer.value = value)}>
                    <n-drawer-content title="任务详情" native-scrollbar={false}>
                        {current.value ? (
                            <div class="flex flex-col gap-10">
                                {detailFailed.value ? <n-text type="error">任务详情加载失败，以下是列表中的内容。</n-text> : null}
                                {[
                                    ['任务', current.value.taskName],
                                    ['来源', current.value.sourceLabel],
                                    ['应用', current.value.appName],
                                    ['模板', current.value.templateName],
                                    ['状态', ''],
                                    ['总数', formatCount(current.value.total)],
                                    ['成功', formatCount(current.value.success)],
                                    ['失败', formatCount(current.value.failed)],
                                    ['取消', formatCount(current.value.cancelled)],
                                    [
                                        '计费条数',
                                        current.value.chargeCount === null ||
                                        current.value.chargeCount === undefined ||
                                        current.value.chargeCount === ''
                                            ? '—'
                                            : formatCount(current.value.chargeCount)
                                    ],
                                    ['金额', current.value.amountText || formatMoney(current.value.amount, current.value.currency)],
                                    ['计划发送', textOf(current.value.planTime, '—')],
                                    ['创建时间', current.value.createTime]
                                ].map(([label, value]) => (
                                    <common-base-columns-wrapper label={label} label-class="w-5em m-ie-10" key={label}>
                                        {label === '状态' ? (
                                            <common-base-chunk value={current.value?.status} items={SMS_TASK_STATUS}></common-base-chunk>
                                        ) : (
                                            value
                                        )}
                                    </common-base-columns-wrapper>
                                ))}
                                <n-progress type="line" percentage={current.value.percent}></n-progress>
                                <n-text depth={3}>
                                    已处理 {formatCount(current.value.processed)} / {formatCount(current.value.total)}
                                </n-text>
                                {current.value.status === 'failed' && current.value.message ? (
                                    <n-text type="error">{current.value.message}</n-text>
                                ) : null}
                                {current.value.status === 'pending' ? (
                                    <common-base-button type="error" secondary onClick={() => current.value && cancelTask(current.value)}>
                                        取消任务
                                    </common-base-button>
                                ) : null}
                            </div>
                        ) : null}
                    </n-drawer-content>
                </n-drawer>
            </common-base-element>
        )
    }
})
</script>
