<script lang="tsx">
import { defineComponent, onMounted, ref } from 'vue'
import { fetchDialogService, fetchNotifyService } from '@/plugins'
import { usePagePoll } from '@/components/sms/hooks/use-page-poll'
import {
    downloadNumberTemplate,
    formatCount,
    normalizeFileRow,
    normalizeFileSummary,
    readErrorMessage,
    readPage,
    validateNumberFile
} from '@/components/sms/sms-phase1'
import * as Service from '@/api'

const FILE_DOC = '上传当前账号的号码包。系统去重并按国际号码校验，单文件最大 20MB、50 万个号码。未校验完成不能用于发送。'

export default defineComponent({
    name: 'WebSmsFile',
    setup() {
        const poll = usePagePoll()
        const page = ref(1)
        const size = ref(20)
        const total = ref(0)
        const list = ref<Omix[]>([])
        const select = ref<Omix[]>([])
        const initialize = ref(true)
        const loading = ref(false)
        const failed = ref(false)
        const summary = ref<ReturnType<typeof normalizeFileSummary> | null>(null)
        const summaryFailed = ref(false)
        const uploadError = ref('')
        const uploading = ref(false)
        const drawer = ref(false)
        const current = ref<Omix | null>(null)
        const detailLoading = ref(false)
        const detailFailed = ref(false)
        const samples = ref<Omix[]>([])
        let sizeChanging = false

        function countText(value: unknown, failedCard = false) {
            if (failedCard) return '—'
            return formatCount(value ?? 0)
        }

        async function fetchSummary() {
            try {
                const { data } = await Service.httpBaseSmsSummaryMineFile()
                summary.value = normalizeFileSummary(data)
                summaryFailed.value = false
            } catch {
                summary.value = null
                summaryFailed.value = true
            }
        }

        async function fetchList(silent = false) {
            if (!silent) loading.value = true
            try {
                const { data } = await Service.httpBaseSmsColumnMineFile({ page: page.value, size: size.value })
                const pageData = readPage(data)
                const next = pageData.list.map(normalizeFileRow)
                if (silent) {
                    const selected = new Set(select.value.map(item => item.keyId))
                    select.value = next.filter(item => selected.has(item.keyId))
                } else {
                    select.value = []
                }
                list.value = next
                total.value = pageData.total
                failed.value = false
            } catch {
                if (!silent) {
                    failed.value = true
                    list.value = []
                    total.value = 0
                    select.value = []
                }
            } finally {
                loading.value = false
                initialize.value = false
            }
        }

        async function refresh(silent = false) {
            await Promise.all([fetchList(silent), fetchSummary()])
            poll.sync(
                list.value.some(item => item.status === 'parsing'),
                () => refresh(true)
            )
        }

        async function openDetail(row: Omix) {
            current.value = row
            samples.value = []
            detailFailed.value = false
            drawer.value = true
            detailLoading.value = true
            try {
                const { data } = await Service.httpBaseSmsResolveMineFile({ keyId: row.keyId })
                const detail = normalizeFileRow({ ...row, ...(data ?? {}) })
                current.value = detail
                const rawSamples = data?.invalidSamples ?? data?.samples ?? data?.errors ?? []
                samples.value = Array.isArray(rawSamples) ? rawSamples : []
            } catch {
                detailFailed.value = true
            } finally {
                detailLoading.value = false
            }
        }

        async function removeFiles(rows: Omix[]) {
            const ids = rows.map(item => item.keyId).filter(Boolean)
            if (!ids.length) return
            return fetchDialogService({
                title: '删除号码文件',
                type: 'error',
                positiveType: 'error',
                cancel: '删除',
                submit: '取消',
                content: '删除后不能再用于新的发送。已经创建的任务不受影响。',
                async onSubmit(done: Function) {
                    await done({ loading: true })
                    try {
                        await Service.httpBaseSmsDeleteMineFile({ keyIds: ids, keyId: ids.length === 1 ? ids[0] : undefined })
                        await done({ visible: false })
                        await fetchNotifyService({ title: '已删除号码文件' })
                        page.value = 1
                        return refresh()
                    } catch (error) {
                        await done({ visible: false })
                        return fetchNotifyService({ type: 'error', title: readErrorMessage(error, '删除失败') })
                    }
                }
            })
        }

        async function onUpload(options: Omix) {
            const file = options.file?.file as File | null
            options.onFinish?.()
            if (!file) return
            const message = validateNumberFile(file)
            if (message) {
                uploadError.value = message
                return fetchNotifyService({ type: 'error', title: message })
            }
            uploading.value = true
            uploadError.value = ''
            try {
                await Service.httpBaseSmsUploadMineFile(file)
                await fetchNotifyService({ title: '文件已上传，正在解析' })
                page.value = 1
                return refresh()
            } catch (error) {
                uploadError.value = readErrorMessage(error, '上传失败，文件未入库。')
                return fetchNotifyService({ type: 'error', title: uploadError.value })
            } finally {
                uploading.value = false
            }
        }

        onMounted(() => refresh())

        const columns = [
            { title: '文件名', key: 'fileName', minWidth: 220 },
            { title: '有效号码', key: 'validCount', minWidth: 110 },
            { title: '无效', key: 'invalidCount', minWidth: 90 },
            { title: '重复', key: 'duplicateCount', minWidth: 90 },
            { title: '上传时间', key: 'uploadTime', minWidth: 170 },
            { title: '状态', key: 'status', minWidth: 160 }
        ]

        function countCell(value: unknown) {
            return value === null || value === undefined || value === '' ? '—' : formatCount(value)
        }

        return () => (
            <common-base-element class="sms-page">
                <common-database-search title="号码文件" document={FILE_DOC} function={['abstract']}>
                    <common-database-search-function abstract>
                        <common-base-button onClick={downloadNumberTemplate}>下载标准模板</common-base-button>
                    </common-database-search-function>
                </common-database-search>
                <common-base-scrollbar class="flex-1">
                    <div class="flex flex-col gap-14 p-20">
                        <div class="grid gap-14 grid-cols-1 min-[1100px]:grid-cols-3">
                            {[
                                ['文件数', summary.value ? summary.value.fileCount : summaryFailed.value ? null : total.value],
                                ['可用号码', summary.value?.availableCount],
                                ['待处理', summary.value?.pendingCount]
                            ].map(([label, value]) => (
                                <common-base-element is-white is-border class="p-inline-16 p-block-14">
                                    <n-text depth={3}>{label}</n-text>
                                    <div class="text-24 line-height-32 m-bs-4">
                                        {initialize.value || summaryFailed.value ? '—' : countText(value)}
                                    </div>
                                </common-base-element>
                            ))}
                        </div>
                        <n-upload
                            accept=".csv,.txt,.xlsx"
                            multiple
                            show-file-list={false}
                            disabled={uploading.value}
                            custom-request={onUpload}
                        >
                            <n-upload-dragger>
                                <div class="flex items-center gap-12 text-left">
                                    <div class="w-40 h-40 flex items-center justify-center rounded-3 bg-[var(--primary-color-suppl)]">
                                        <n-text type="primary" class="text-18">
                                            ↑
                                        </n-text>
                                    </div>
                                    <div class="flex flex-col gap-4">
                                        <n-text depth={1}>{uploading.value ? '正在上传…' : '将号码文件拖到这里，或点击选择文件'}</n-text>
                                        <n-text depth={3}>
                                            CSV、TXT、XLSX · 20MB · 50 万行 · 列：国家区号、号码 · 区号不含加号，留空按 86
                                        </n-text>
                                        {uploadError.value ? <n-text type="error">{uploadError.value}</n-text> : null}
                                    </div>
                                </div>
                            </n-upload-dragger>
                        </n-upload>
                        {initialize.value || (!failed.value && list.value.length) ? (
                            <common-database-table
                                class="min-h-320"
                                flex-height={false}
                                show-select
                                show-command
                                page={page.value}
                                size={size.value}
                                total={total.value}
                                loading={loading.value}
                                initialize={initialize.value}
                                data={list.value}
                                select={select.value}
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
                                onUpdate:select={(rows: Omix[]) => (select.value = rows)}
                                v-slots={{
                                    default: () => (
                                        <div class="flex items-center gap-12 p-inline-14 p-block-12 border-b border-[var(--divider-color)]">
                                            <n-text depth={3}>已选 {select.value.length} 个</n-text>
                                            <div class="flex-1"></div>
                                            <common-base-button
                                                type="error"
                                                secondary
                                                disabled={!select.value.length}
                                                onClick={() => removeFiles(select.value)}
                                            >
                                                批量删除
                                            </common-base-button>
                                        </div>
                                    ),
                                    col_fileName: (row: Omix) => (
                                        <div class="flex flex-col">
                                            <n-button text type="primary" onClick={() => openDetail(row)}>
                                                {row.fileName}
                                            </n-button>
                                            {row.status === 'parsing' ? <n-text depth={3}>正在解析，完成后才能用于发送</n-text> : null}
                                        </div>
                                    ),
                                    col_validCount: (row: Omix) => countCell(row.validCount),
                                    col_invalidCount: (row: Omix) => countCell(row.invalidCount),
                                    col_duplicateCount: (row: Omix) => countCell(row.duplicateCount),
                                    col_status: (row: Omix) => (
                                        <div class="flex flex-col gap-4">
                                            <common-base-chunk
                                                value={row.status}
                                                items={[
                                                    { value: 'parsing', label: '解析中', type: 'warning' },
                                                    { value: 'ready', label: '校验完成', type: 'success' },
                                                    { value: 'error', label: '格式错误', type: 'error' }
                                                ]}
                                            ></common-base-chunk>
                                            {row.message ? <n-text type="error">{row.message}</n-text> : null}
                                        </div>
                                    ),
                                    col_command: (row: Omix) => (
                                        <common-base-button text type="error" onClick={() => removeFiles([row])}>
                                            删除
                                        </common-base-button>
                                    )
                                }}
                            ></common-database-table>
                        ) : failed.value ? (
                            <common-base-element is-white is-border class="min-h-180 flex flex-col items-center justify-center gap-6 p-20">
                                <n-text class="text-16">号码文件加载失败</n-text>
                                <common-base-button onClick={() => refresh()}>重新加载</common-base-button>
                            </common-base-element>
                        ) : (
                            <common-base-element
                                is-white
                                is-border
                                class="min-h-180 flex flex-col items-center justify-center gap-6 p-20 text-center"
                            >
                                <n-text class="text-16">还没有号码文件。</n-text>
                                <n-text depth={3}>先下载标准模板，填入国家区号和号码后再上传。</n-text>
                                <common-base-button onClick={downloadNumberTemplate}>下载标准模板</common-base-button>
                            </common-base-element>
                        )}
                    </div>
                </common-base-scrollbar>
                <n-drawer show={drawer.value} width={420} onUpdate:show={(value: boolean) => (drawer.value = value)}>
                    <n-drawer-content title={current.value?.fileName || '号码文件'} native-scrollbar={false}>
                        {detailLoading.value ? <n-skeleton text repeat={6}></n-skeleton> : null}
                        {detailFailed.value ? <n-text type="error">号码文件详情加载失败</n-text> : null}
                        {current.value ? (
                            <div class="flex flex-col gap-10">
                                <common-base-columns-wrapper label="状态" label-class="w-5em m-ie-10">
                                    <common-base-chunk
                                        value={current.value.status}
                                        items={[
                                            { value: 'parsing', label: '解析中', type: 'warning' },
                                            { value: 'ready', label: '校验完成', type: 'success' },
                                            { value: 'error', label: '格式错误', type: 'error' }
                                        ]}
                                    ></common-base-chunk>
                                </common-base-columns-wrapper>
                                <common-base-columns-wrapper label="有效" label-class="w-5em m-ie-10">
                                    {countCell(current.value.validCount)}
                                </common-base-columns-wrapper>
                                <common-base-columns-wrapper label="无效" label-class="w-5em m-ie-10">
                                    {countCell(current.value.invalidCount)}
                                </common-base-columns-wrapper>
                                <common-base-columns-wrapper label="重复" label-class="w-5em m-ie-10">
                                    {countCell(current.value.duplicateCount)}
                                </common-base-columns-wrapper>
                                <common-base-columns-wrapper label="上传时间" label-class="w-5em m-ie-10">
                                    {current.value.uploadTime}
                                </common-base-columns-wrapper>
                                {current.value.message ? <n-text type="error">{current.value.message}</n-text> : null}
                                <n-text class="m-bs-8" depth={1}>
                                    无效样例
                                </n-text>
                                {samples.value.length ? (
                                    samples.value.map((item, index) => (
                                        <div class="flex flex-col gap-2 p-block-8 border-t border-[var(--divider-color)]" key={index}>
                                            <n-text depth={3}>第 {item.row ?? item.line ?? item.rowNumber ?? '—'} 行</n-text>
                                            <n-text>{item.raw ?? item.content ?? item.rawContent ?? '—'}</n-text>
                                            <n-text type="error">{item.reason ?? item.message ?? '—'}</n-text>
                                        </div>
                                    ))
                                ) : (
                                    <n-text depth={3}>没有无效样例。</n-text>
                                )}
                            </div>
                        ) : null}
                    </n-drawer-content>
                </n-drawer>
            </common-base-element>
        )
    }
})
</script>
