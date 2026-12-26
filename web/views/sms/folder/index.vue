<script lang="tsx">
import { defineComponent } from 'vue'
import { fetchDialogService, fetchNotifyService } from '@/plugins'
import { fetchBytefor } from '@/utils'
import { useChunkService, useColumnService } from '@/hooks'
import * as feedback from '@/components/sms/hooks'
import * as Service from '@/api'

/** kkFileView 在线预览入口。与 chat-web-* 其他服务同域，由云端 nginx 终止 TLS 后转发到本机容器。 */
const KKFVIEW_ONLINE_PREVIEW_URL = 'https://chat-web-kkfileview.lisfes.cn/onlinePreview'

/** 把文件下载地址编码成 kkFileView 的 url 参数：Base64 后整体 encodeURIComponent，避免地址里的签名参数被截断。 */
function buildKkfileviewPreviewUrl(fileUrl: string) {
    const encoded = encodeURIComponent(fileUrl)
    const base64 = btoa(encoded)
    return `${KKFVIEW_ONLINE_PREVIEW_URL}?url=${encodeURIComponent(base64)}`
}

export default defineComponent({
    name: 'WebSmsFolder',
    setup() {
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

        /** 预览号码文件：先取临时下载地址，再交给 kkFileView 在线预览（xlsx/docx/csv/pdf 由它服务端转换）。 */
        async function fetchPreviewSmsFile(data: Omix) {
            try {
                const { data: detail } = await Service.httpBaseSmsResolveMineFile({ keyId: data.keyId })
                if (!detail?.fileUrl) {
                    return await fetchNotifyService({ type: 'warning', title: '暂无可用的预览地址' })
                }
                window.open(buildKkfileviewPreviewUrl(detail.fileUrl), '_blank', 'noopener')
            } catch (err) {
                return await fetchNotifyService({ type: 'error', title: err.message || '号码文件预览失败' })
            }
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
