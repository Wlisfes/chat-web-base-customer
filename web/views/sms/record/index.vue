<script lang="tsx">
import { computed, defineComponent, onMounted, ref } from 'vue'
import { moment } from '@/utils'
import { SMS_RECORD_STATUS, asList, formatCount, normalizeRecordRow, readPage } from '@/components/sms/sms-phase1'
import * as Service from '@/api'

const RECORD_DOC = '只显示当前账号的发送记录。列表号码打码，失败保留状态码和说明。'

export default defineComponent({
    name: 'WebSmsRecord',
    setup() {
        const page = ref(1)
        const size = ref(20)
        const total = ref(0)
        const list = ref<Omix[]>([])
        const apps = ref<Omix[]>([])
        const phone = ref('')
        const appKeyId = ref<number | null>(null)
        const status = ref<string | null>(null)
        const startTime = ref<string | null>(null)
        const endTime = ref<string | null>(null)
        const timeError = ref('')
        const initialize = ref(true)
        const loading = ref(false)
        const failed = ref(false)
        const filtered = ref(false)
        let sizeChanging = false

        const rangeInvalid = computed(() =>
            Boolean(startTime.value && endTime.value && moment(startTime.value).isAfter(moment(endTime.value)))
        )

        function markFiltered() {
            filtered.value = Boolean(phone.value || appKeyId.value || status.value || startTime.value || endTime.value)
        }

        async function fetchApps() {
            try {
                const { data } = await Service.httpBaseSmsSelectMineApp()
                apps.value = asList(data)
            } catch {
                apps.value = []
            }
        }

        async function fetchList() {
            if (rangeInvalid.value) {
                timeError.value = '开始时间不能晚于结束时间'
                return
            }
            timeError.value = ''
            loading.value = true
            markFiltered()
            try {
                const { data } = await Service.httpBaseSmsColumnMineRecord({
                    page: page.value,
                    size: size.value,
                    phone: phone.value || undefined,
                    vague: phone.value || undefined,
                    appKeyId: appKeyId.value || undefined,
                    sendStatus: status.value || undefined,
                    status: status.value || undefined,
                    startTime: startTime.value || undefined,
                    endTime: endTime.value || undefined
                })
                const pageData = readPage(data)
                list.value = pageData.list.map(normalizeRecordRow)
                total.value = pageData.total
                failed.value = false
            } catch {
                failed.value = true
                list.value = []
                total.value = 0
            } finally {
                loading.value = false
                initialize.value = false
            }
        }

        function search() {
            page.value = 1
            return fetchList()
        }

        function reset() {
            phone.value = ''
            appKeyId.value = null
            status.value = null
            startTime.value = null
            endTime.value = null
            timeError.value = ''
            return search()
        }

        function applyRange(kind: 'today' | '7d' | '30d') {
            const end = moment().endOf('day')
            const start =
                kind === 'today'
                    ? moment().startOf('day')
                    : moment()
                          .subtract(kind === '7d' ? 6 : 29, 'day')
                          .startOf('day')
            startTime.value = start.format('YYYY-MM-DD HH:mm:ss')
            endTime.value = end.format('YYYY-MM-DD HH:mm:ss')
            timeError.value = ''
            return search()
        }

        onMounted(() => {
            fetchApps()
            fetchList()
        })

        const columns = [
            { title: '号码', key: 'phone', minWidth: 150 },
            { title: '应用', key: 'appName', minWidth: 140 },
            { title: '模板', key: 'templateName', minWidth: 140 },
            { title: '状态', key: 'status', minWidth: 110 },
            { title: '状态码', key: 'statusCode', minWidth: 110 },
            { title: '说明', key: 'message', minWidth: 180 },
            { title: '发送时间', key: 'sendTime', minWidth: 170 }
        ]

        return () => (
            <common-base-element class="sms-page">
                <common-database-search
                    title="发送记录"
                    document={RECORD_DOC}
                    function={['search', 'restore', 'abstract']}
                    form-class="p-bs-10 p-inline-20"
                    class="p-be-12"
                    loading={loading.value}
                    initialize={initialize.value}
                    on-submit={search}
                    on-restore={reset}
                >
                    <common-database-search-function abstract>
                        <n-text depth={3}>共 {failed.value ? '—' : formatCount(total.value)} 条</n-text>
                    </common-database-search-function>
                    <common-database-search-column prop="phone" label="号码">
                        <form-base-input
                            clearable
                            placeholder="搜索号码"
                            value={phone.value}
                            onUpdate:value={(value: string) => (phone.value = value)}
                            on-submit={search}
                        ></form-base-input>
                    </common-database-search-column>
                    <common-database-search-column prop="appKeyId" label="应用">
                        <form-base-select
                            clearable
                            placeholder="全部应用"
                            options={apps.value.map(item => ({ label: item.appName || item.appAlias, value: item.keyId }))}
                            value={appKeyId.value}
                            onUpdate:value={(value: number | null) => (appKeyId.value = value)}
                        ></form-base-select>
                    </common-database-search-column>
                    <common-database-search-column prop="status" label="状态">
                        <form-base-select
                            clearable
                            placeholder="全部状态"
                            options={SMS_RECORD_STATUS}
                            value={status.value}
                            onUpdate:value={(value: string | null) => (status.value = value)}
                        ></form-base-select>
                    </common-database-search-column>
                    <common-database-search-column prop="time" label="时间范围" span={2}>
                        <div class="flex flex-col gap-6">
                            <form-base-date-picker
                                type="datetimerange"
                                start-time={startTime.value}
                                end-time={endTime.value}
                                onUpdate:startTime={(value: string | null) => (startTime.value = value)}
                                onUpdate:endTime={(value: string | null) => (endTime.value = value)}
                            ></form-base-date-picker>
                            <div class="flex gap-8">
                                <n-button text type="primary" onClick={() => applyRange('today')}>
                                    今日
                                </n-button>
                                <n-button text type="primary" onClick={() => applyRange('7d')}>
                                    近 7 天
                                </n-button>
                                <n-button text type="primary" onClick={() => applyRange('30d')}>
                                    近 30 天
                                </n-button>
                            </div>
                            {timeError.value ? <n-text type="error">{timeError.value}</n-text> : null}
                        </div>
                    </common-database-search-column>
                </common-database-search>
                <div class="flex-1 overflow-hidden p-inline-20 p-be-20">
                    {failed.value ? (
                        <common-base-element is-white is-border class="min-h-180 h-full flex flex-col items-center justify-center gap-6">
                            <n-text class="text-16">发送记录加载失败</n-text>
                            <common-base-button onClick={fetchList}>重新加载</common-base-button>
                        </common-base-element>
                    ) : !initialize.value && !list.value.length ? (
                        <common-base-element
                            is-white
                            is-border
                            class="min-h-180 h-full flex flex-col items-center justify-center gap-6 text-center"
                        >
                            <n-text class="text-16">{filtered.value ? '没有匹配的发送记录。' : '还没有发送记录。'}</n-text>
                            {filtered.value ? null : <n-text depth={3}>任务到点展开后会出现在这里。</n-text>}
                            {filtered.value ? <common-base-button onClick={reset}>重置筛选条件</common-base-button> : null}
                        </common-base-element>
                    ) : (
                        <common-database-table
                            class="h-full"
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
                                col_status: (row: Omix) => (
                                    <common-base-chunk value={row.status} items={SMS_RECORD_STATUS}></common-base-chunk>
                                )
                            }}
                        ></common-database-table>
                    )}
                </div>
            </common-base-element>
        )
    }
})
</script>
