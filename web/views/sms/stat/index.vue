<script lang="tsx">
import { defineComponent, onMounted, ref } from 'vue'
import { moment } from '@/utils'
import { formatCount, formatDeliveryRate, formatRatio, normalizeStat, readErrorMessage } from '@/components/sms/sms-phase1'
import * as Service from '@/api'

const STAT_DOC = '按当前账号汇总。数字来自所选时间范围，不使用示例数据。'

export default defineComponent({
    name: 'WebSmsStat',
    setup() {
        const range = ref<'today' | '7d' | '30d' | 'custom'>('7d')
        const startTime = ref('')
        const endTime = ref('')
        const customStart = ref<string | null>(null)
        const customEnd = ref<string | null>(null)
        const timeError = ref('')
        const loading = ref(true)
        const failed = ref(false)
        const ready = ref(false)
        const stat = ref<ReturnType<typeof normalizeStat> | null>(null)

        function bounds(kind: 'today' | '7d' | '30d') {
            const end = moment().endOf('day')
            const start =
                kind === 'today'
                    ? moment().startOf('day')
                    : moment()
                          .subtract(kind === '7d' ? 6 : 29, 'day')
                          .startOf('day')
            return { startTime: start.format('YYYY-MM-DD HH:mm:ss'), endTime: end.format('YYYY-MM-DD HH:mm:ss') }
        }

        async function fetchStat(nextStart: string, nextEnd: string) {
            loading.value = true
            failed.value = false
            ready.value = false
            stat.value = null
            timeError.value = ''
            startTime.value = nextStart
            endTime.value = nextEnd
            try {
                const { data } = await Service.httpBaseSmsSummaryMineStat({ startTime: nextStart, endTime: nextEnd })
                stat.value = normalizeStat(data)
                ready.value = true
            } catch (error) {
                failed.value = true
                stat.value = null
                readErrorMessage(error)
            } finally {
                loading.value = false
            }
        }

        function choose(kind: 'today' | '7d' | '30d' | 'custom') {
            range.value = kind
            if (kind === 'custom') {
                loading.value = false
                failed.value = false
                ready.value = false
                stat.value = null
                if (customStart.value && customEnd.value) applyCustom()
                return
            }
            const next = bounds(kind)
            return fetchStat(next.startTime, next.endTime)
        }

        function applyCustom() {
            if (!customStart.value || !customEnd.value) return
            if (moment(customStart.value).isAfter(moment(customEnd.value))) {
                timeError.value = '开始时间不能晚于结束时间'
                ready.value = false
                stat.value = null
                failed.value = false
                return
            }
            return fetchStat(customStart.value, customEnd.value)
        }

        onMounted(() => choose('7d'))

        function bar(value: number, max: number) {
            if (!max) return 0
            return Math.min(100, (value / max) * 100)
        }

        return () => {
            const data = stat.value
            const empty = ready.value && data && data.submitted === 0
            const rate = data ? formatDeliveryRate(data.submitted, data.delivered, data.deliveryRate) : '—'
            const maxApp = Math.max(0, ...(data?.apps.map(item => item.submitted) ?? [0]))
            const maxType = Math.max(0, ...(data?.types.map(item => item.count) ?? [0]))
            const maxFail = Math.max(0, ...(data?.failures.map(item => item.count) ?? [0]))
            const cards = [
                ['提交', data ? formatCount(data.submitted) : '—'],
                ['成功', data ? formatCount(data.success) : '—'],
                ['失败', data ? formatCount(data.failed) : '—'],
                ['送达率', data ? rate : '—']
            ]
            return (
                <common-base-element class="sms-page">
                    <common-base-header class="p-inline-20 p-block-16 justify-between" title="发送统计" document={STAT_DOC}>
                        <div class="flex flex-col items-end gap-8">
                            <n-radio-group value={range.value} size="small" onUpdate:value={choose}>
                                <n-radio-button value="today">今日</n-radio-button>
                                <n-radio-button value="7d">近 7 天</n-radio-button>
                                <n-radio-button value="30d">近 30 天</n-radio-button>
                                <n-radio-button value="custom">自定义</n-radio-button>
                            </n-radio-group>
                            {range.value === 'custom' ? (
                                <div class="flex flex-col gap-4 w-320">
                                    <form-base-date-picker
                                        type="datetimerange"
                                        start-time={customStart.value}
                                        end-time={customEnd.value}
                                        onUpdate:startTime={(value: string | null) => {
                                            customStart.value = value
                                            applyCustom()
                                        }}
                                        onUpdate:endTime={(value: string | null) => {
                                            customEnd.value = value
                                            applyCustom()
                                        }}
                                    ></form-base-date-picker>
                                    {timeError.value ? <n-text type="error">{timeError.value}</n-text> : null}
                                </div>
                            ) : null}
                        </div>
                    </common-base-header>
                    <common-base-scrollbar class="flex-1">
                        <div class="flex flex-col gap-14 p-inline-20 p-be-20">
                            <div class="grid gap-14 grid-cols-2 min-[1100px]:grid-cols-4">
                                {cards.map(([label, value]) => (
                                    <common-base-element is-white is-border class="p-inline-16 p-block-14" key={label}>
                                        <n-text depth={3}>{label}</n-text>
                                        <div class="text-24 line-height-32 m-bs-4">
                                            {loading.value ? (
                                                <n-skeleton text width="40%"></n-skeleton>
                                            ) : empty && label === '送达率' ? (
                                                '—'
                                            ) : (
                                                value
                                            )}
                                        </div>
                                    </common-base-element>
                                ))}
                            </div>
                            {range.value === 'custom' && !ready.value && !loading.value && !failed.value ? (
                                <common-base-element is-white is-border class="min-h-140 flex items-center justify-center p-16">
                                    <n-text depth={3}>{timeError.value || '请选择开始和结束时间。'}</n-text>
                                </common-base-element>
                            ) : failed.value ? (
                                <common-base-element
                                    is-white
                                    is-border
                                    class="min-h-180 flex flex-col items-center justify-center gap-6 p-20"
                                >
                                    <n-text class="text-16">发送统计加载失败</n-text>
                                    <common-base-button onClick={() => fetchStat(startTime.value, endTime.value)}>
                                        重新加载
                                    </common-base-button>
                                </common-base-element>
                            ) : loading.value ? (
                                <div class="sms-stat-grid">
                                    {['按应用', '按类型', '失败原因'].map(title => (
                                        <common-base-element is-white is-border class="p-16" key={title}>
                                            <n-text>{title}</n-text>
                                            <n-skeleton text repeat={3} class="m-bs-12"></n-skeleton>
                                        </common-base-element>
                                    ))}
                                </div>
                            ) : empty || !data ? (
                                <div class="sms-stat-grid">
                                    {['按应用', '按类型', '失败原因'].map(title => (
                                        <common-base-element is-white is-border class="min-h-140 flex flex-col gap-8 p-16" key={title}>
                                            <n-text>{title}</n-text>
                                            <n-text depth={3}>这个时间范围内没有数据。</n-text>
                                        </common-base-element>
                                    ))}
                                </div>
                            ) : (
                                <div class="flex flex-col gap-14">
                                    {data.daily.length ? (
                                        <common-base-element is-white is-border class="p-16">
                                            <n-text>提交趋势</n-text>
                                            <div class="flex flex-col gap-10 m-bs-12">
                                                {data.daily.map(item => (
                                                    <div key={item.date}>
                                                        <div class="flex justify-between">
                                                            <n-text>{item.date}</n-text>
                                                            <n-text depth={3}>{formatCount(item.submitted)}</n-text>
                                                        </div>
                                                        <n-progress
                                                            class="m-bs-4"
                                                            type="line"
                                                            percentage={bar(
                                                                item.submitted,
                                                                Math.max(...data.daily.map(day => day.submitted))
                                                            )}
                                                            show-indicator={false}
                                                            height={8}
                                                        ></n-progress>
                                                    </div>
                                                ))}
                                            </div>
                                        </common-base-element>
                                    ) : null}
                                    <div class="sms-stat-grid">
                                        <common-base-element is-white is-border class="p-16">
                                            <n-text>按应用</n-text>
                                            {data.apps.length ? (
                                                data.apps.map(item => (
                                                    <div class="m-bs-12" key={item.name}>
                                                        <div class="flex justify-between gap-8">
                                                            <n-text>{item.name}</n-text>
                                                            <n-text depth={3}>
                                                                提交 {formatCount(item.submitted)} · 成功 {formatCount(item.success)} · 失败{' '}
                                                                {formatCount(item.failed)}
                                                            </n-text>
                                                        </div>
                                                        <n-progress
                                                            class="m-bs-6"
                                                            type="line"
                                                            percentage={bar(item.submitted, maxApp)}
                                                            show-indicator={false}
                                                            height={8}
                                                        ></n-progress>
                                                    </div>
                                                ))
                                            ) : (
                                                <n-text class="m-bs-12" depth={3}>
                                                    这个时间范围内没有数据。
                                                </n-text>
                                            )}
                                        </common-base-element>
                                        <common-base-element is-white is-border class="p-16">
                                            <n-text>按类型</n-text>
                                            {data.types.length ? (
                                                data.types.map(item => (
                                                    <div class="m-bs-12" key={item.label}>
                                                        <div class="flex justify-between">
                                                            <n-text>{item.label}</n-text>
                                                            <n-text depth={3}>{formatCount(item.count)}</n-text>
                                                        </div>
                                                        <n-progress
                                                            class="m-bs-6"
                                                            type="line"
                                                            percentage={bar(item.count, maxType)}
                                                            show-indicator={false}
                                                            height={8}
                                                        ></n-progress>
                                                    </div>
                                                ))
                                            ) : (
                                                <n-text class="m-bs-12" depth={3}>
                                                    这个时间范围内没有数据。
                                                </n-text>
                                            )}
                                        </common-base-element>
                                        <common-base-element is-white is-border class="p-16">
                                            <n-text>失败原因</n-text>
                                            {data.failures.length ? (
                                                data.failures.map(item => (
                                                    <div class="m-bs-12" key={item.rank + item.statusCode}>
                                                        <div class="flex justify-between gap-8">
                                                            <n-text>
                                                                {item.rank} {item.message}
                                                            </n-text>
                                                            <n-text depth={3}>
                                                                {item.statusCode} · {formatCount(item.count)} ·{' '}
                                                                {formatRatio(item.count, data.failed, item.ratio)}
                                                            </n-text>
                                                        </div>
                                                        <n-progress
                                                            class="m-bs-6"
                                                            type="line"
                                                            status="error"
                                                            percentage={bar(item.count, maxFail)}
                                                            show-indicator={false}
                                                            height={8}
                                                        ></n-progress>
                                                    </div>
                                                ))
                                            ) : (
                                                <n-text class="m-bs-12" depth={3}>
                                                    这个时间范围内没有数据。
                                                </n-text>
                                            )}
                                        </common-base-element>
                                    </div>
                                </div>
                            )}
                        </div>
                    </common-base-scrollbar>
                </common-base-element>
            )
        }
    }
})
</script>
