<script lang="tsx">
import { defineComponent } from 'vue'
import { fetchDialogService, fetchNotifyService } from '@/plugins'
import { fetchBytefor } from '@/utils'
import { useChunkService, useColumnService, useState } from '@/hooks'
import * as feedback from '@/components/sms/hooks'
import * as Service from '@/api'

/** 预览标题里用的文件名：空名兜底。 */
function readPreviewFileName(fileName: string | undefined) {
    const name = String(fileName ?? '').trim()
    return name || '号码文件'
}

/** 号码文件内容预览行数上限（含表头），与后端 SMS_NUMBER_FILE_PREVIEW_ROWS 保持一致。 */
const PREVIEW_ROW_WINDOW = 500

export default defineComponent({
    name: 'WebSmsFolder',
    setup() {
        /**预览弹窗状态：加载中、数据行（已去掉表头）、是否被截断。**/
        const { state: previewState, setState: setPreviewState } = useState({
            loading: false,
            rows: [] as string[],
            truncated: false
        })

        const { chunkOptions } = useChunkService(() => Service.httpBaseSmsFileEnums(), {
            immediate: true
        })
        const { formRef, state, formState, instOptions, fetchRefresh } = useColumnService(
            (base, payload) => Service.httpBaseSmsColumnMineFile({ ...payload, page: base.page, size: base.size }),
            {
                formState: {
                    /**模糊搜索关键词**/
                    vague: undefined,
                    /**号码文件状态**/
                    status: undefined
                },
                columns: [
                    { title: '文件名称', key: 'fileName', minWidth: 300 },
                    { title: '状态', key: 'status', minWidth: 100 },
                    { title: '总行数', key: 'totalCount', minWidth: 100 },
                    { title: '有效', key: 'validCount', minWidth: 100 },
                    { title: '无效', key: 'invalidCount', minWidth: 100 },
                    { title: '重复', key: 'duplicateCount', minWidth: 100 },
                    { title: '文件大小', key: 'fileSize', minWidth: 100 },
                    { title: '上传时间', key: 'createTime', minWidth: 170 }
                ]
            }
        )
        /** 打开号码文件上传弹窗。上传成功后刷新当前列表。 */
        async function fetchUploadSmsFile() {
            return feedback.fetchSmsFileUpload({
                title: '上传文件',
                onSubmit: () => fetchRefresh()
            })
        }

        /** 查询号码文件详情，附带一份新的临时下载地址。 */
        async function fetchFileDetail(data: Omix) {
            const { data: detail } = await Service.httpBaseSmsResolveMineFile({ keyId: data.keyId })
            return detail ?? {}
        }

        /** 查询号码文件内容：服务端解析 xlsx 后返回第一列行（含表头），这里去掉表头只展示号码。 */
        async function fetchFileContent(data: Omix) {
            const { data: content } = await Service.httpBaseSmsContentMineFile({ keyId: data.keyId })
            return {
                rows: (content?.rows ?? []).slice(1),
                total: content?.total ?? 0,
                truncated: Boolean(content?.truncated)
            }
        }

        /** 预览号码文件：先读第一列号码行，再弹窗展示。xlsx 等二进制格式浏览器无法原生渲染，由服务端解析。 */
        async function fetchPreviewSmsFile(data: Omix) {
            await setPreviewState({ loading: true, rows: [], truncated: false })
            try {
                const content = await fetchFileContent(data)
                await setPreviewState({ loading: false, rows: content.rows, truncated: content.truncated })
            } catch (err) {
                await setPreviewState({ loading: false })
                return await fetchNotifyService({ type: 'error', title: err.message || '号码文件内容加载失败' })
            }
            return fetchDialogService({
                title: readPreviewFileName(data.fileName),
                contentClass: 'p-block-12',
                cancel: '关闭',
                submit: '下载文件',
                async onSubmit(done: Function) {
                    await fetchDownloadSmsFile(data)
                    return await done({ visible: false })
                },
                content: (
                    <common-base-element class="flex flex-col gap-y-12">
                        <common-base-element class="flex flex-wrap items-center gap-x-20 gap-y-8 text-13">
                            <span>总行数：{data.totalCount ?? 0}</span>
                            <span>
                                有效 / 无效 / 重复：
                                {`${data.validCount ?? 0} / ${data.invalidCount ?? 0} / ${data.duplicateCount ?? 0}`}
                            </span>
                            <span>文件大小：{fetchBytefor(data.fileSize ?? 0)}</span>
                            <span>上传时间：{data.createTime ?? '-'}</span>
                        </common-base-element>
                        {previewState.truncated && (
                            <common-base-element class="text-13 text-gray-400">
                                仅预览前 {PREVIEW_ROW_WINDOW} 行，完整内容请下载文件查看。
                            </common-base-element>
                        )}
                        {previewState.loading ? (
                            <common-base-element class="text-center text-gray-400 p-block-20">加载中...</common-base-element>
                        ) : previewState.rows.length === 0 ? (
                            <common-base-element class="text-center text-gray-400 p-block-20">文件暂无数据</common-base-element>
                        ) : (
                            <common-base-element class="border border-solid border-gray-200 rounded-4 max-h-[420px] overflow-auto">
                                <table class="w-full border-collapse text-13">
                                    <thead>
                                        <tr>
                                            <th class="w-16 text-left p-8 border-b border-solid border-gray-200 bg-gray-50">#</th>
                                            <th class="text-left p-8 border-b border-solid border-gray-200 bg-gray-50">号码</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {previewState.rows.map((row, index) => (
                                            <tr>
                                                <td class="w-16 p-8 border-b border-solid border-gray-100 text-gray-400">{index + 1}</td>
                                                <td class="p-8 border-b border-solid border-gray-100 break-all">{row || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </common-base-element>
                        )}
                    </common-base-element>
                )
            })
        }

        /** 下载号码文件：先取临时下载地址，再触发浏览器下载。 */
        async function fetchDownloadSmsFile(item: Omix) {
            try {
                return await Service.httpBaseSmsResolveMineFile({ keyId: item.keyId }).then(async ({ data }) => {
                    if (!data.fileUrl) {
                        return await fetchNotifyService({ type: 'warning', title: '暂无可用的下载地址' })
                    }
                    const link = document.createElement('a')
                    link.href = data.fileUrl
                    link.download = data.fileName || '号码文件'
                    link.target = '_blank'
                    link.rel = 'noopener'
                    link.click()
                })
            } catch (err) {
                return await fetchNotifyService({ type: 'error', title: err.message || '下载失败' })
            }
        }

        /** 删除号码文件：二次确认后同时清理 Garage 对象与数据库记录。 */
        async function fetchDeleteSmsFile(data: Omix) {
            return fetchDialogService({
                title: '删除号码文件',
                type: 'warning',
                positiveType: 'error',
                content: `删除后不可恢复，确定删除「${data.fileName ?? '号码文件'}」吗？`,
                cancel: '删除',
                submit: '取消',
                async onSubmit(done: Function) {
                    return await done({ loading: true }).then(async () => {
                        try {
                            await Service.httpBaseSmsDeleteMineFile({ keyId: data.keyId })
                            return await done({ visible: false }).then(async () => {
                                await fetchNotifyService({ title: '号码文件已删除' })
                                return await fetchRefresh()
                            })
                        } catch (err) {
                            return await done({ loading: false }).then(async () => {
                                return await fetchNotifyService({ type: 'error', title: err.message || '删除失败' })
                            })
                        }
                    })
                }
            })
        }

        return () => (
            <common-base-element class="flex flex-col absolute inset-0 overflow-hidden">
                <common-database-search
                    title="号码文件"
                    function={['search', 'restore', 'collapse', 'deploy', 'abstract']}
                    form-class="p-bs-10 p-inline-20"
                    class="p-be-16"
                    ref={formRef}
                    v-model:loading={state.loading}
                    v-model:when={state.when}
                    v-model:database={state.database}
                    v-model:formState={formState.value}
                    on-update:database={instOptions.fetchUpdateDatabase}
                    on-restore={instOptions.fetchRestore}
                    on-submit={instOptions.fetchRequest}
                >
                    <common-database-search-function abstract>
                        <common-base-button type="primary" icon="nest-plus" onClick={fetchUploadSmsFile}>
                            上传文件
                        </common-base-button>
                    </common-database-search-function>
                    <common-database-search-column prop="vague" label="文件名称">
                        <form-base-input
                            clearable
                            placeholder="请输入文件名称"
                            v-model:value={formState.value.vague}
                            on-submit={fetchRefresh}
                        ></form-base-input>
                    </common-database-search-column>
                    <common-database-search-column prop="status" label="文件状态">
                        <form-base-select
                            clearable
                            placeholder="请选择文件状态"
                            options={chunkOptions.value.statusOptions}
                            v-model:value={formState.value.status}
                        ></form-base-select>
                    </common-database-search-column>
                </common-database-search>
                <common-database-table
                    class="p-inline-16 p-block-16"
                    show-command
                    limit={state.limit}
                    total={state.total}
                    columns={state.columns}
                    v-model:page={state.page}
                    v-model:size={state.size}
                    v-model:data={state.dataSource}
                    v-model:loading={state.loading}
                    v-model:initialize={state.initialize}
                    on-update:page={(page: number) => fetchRefresh({ page })}
                    on-update:size={(size: number) => fetchRefresh({ page: 1, size })}
                >
                    {{
                        col_fileSize: (data: Omix) => fetchBytefor(data.fileSize),
                        col_status: (data: Omix) => (
                            <common-base-chunk value={data.status} items={chunkOptions.value.statusOptions}></common-base-chunk>
                        ),
                        col_command: (data: Omix) => (
                            <common-base-element class="flex items-center gap-x-10 overflow-hidden">
                                <common-base-button text title="预览" type="info" onClick={() => fetchPreviewSmsFile(data)}>
                                    预览
                                </common-base-button>
                                <common-base-button text title="下载" type="info" onClick={() => fetchDownloadSmsFile(data)}>
                                    下载
                                </common-base-button>
                                <common-base-button text title="删除" type="error" onClick={() => fetchDeleteSmsFile(data)}>
                                    删除
                                </common-base-button>
                            </common-base-element>
                        )
                    }}
                </common-database-table>
            </common-base-element>
        )
    }
})
</script>
