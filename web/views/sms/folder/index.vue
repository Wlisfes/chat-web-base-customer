<script lang="tsx">
import { defineComponent } from 'vue'
import { fetchDialogService, fetchNotifyService } from '@/plugins'
import { useChunkService, useColumnService } from '@/hooks'
import { fetchBytefor, fetchCheckUrlBlank, isEmpty } from '@/utils'
import * as feedback from '@/components/sms/hooks'
import * as Service from '@/api'

export default defineComponent({
    name: 'WebSmsFolder',
    setup() {
        const { chunkOptions } = useChunkService(() => Service.httpBaseSmsAppEnums(), {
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
                    { title: '文件名称', key: 'fileName', minWidth: 200 },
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

        /**下载、预览号码文件**/
        async function fetchCheckMineResolver(e: Omix, item: Omix) {
            return await e.fetchState({ loading: true, disabled: true }).then(async () => {
                try {
                    return await Service.httpBaseSmsResolveMineFile({ fileId: item.fileId }).then(async ({ data }) => {
                        if (item.download) {
                            if (isEmpty(data.fileUrl)) {
                                return await fetchNotifyService({ type: 'warning', title: '暂无可用的下载地址' })
                            }
                            return await fetchCheckUrlBlank('download', data.fileUrl)
                        } else if (item.check) {
                            if (isEmpty(data.checkUrl)) {
                                return await fetchNotifyService({ type: 'warning', title: '暂无可用的预览地址' })
                            }
                            return await fetchCheckUrlBlank('check', data.checkUrl)
                        }
                        return await fetchNotifyService({ type: 'error', title: '无操作方式' })
                    })
                } catch (err) {
                    return await fetchNotifyService({ type: 'error', title: err.message })
                } finally {
                    return await e.fetchState({ loading: false, disabled: false })
                }
            })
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
                            options={chunkOptions.value.fileStatusOptions}
                            v-model:value={formState.value.status}
                        ></form-base-select>
                    </common-database-search-column>
                </common-database-search>
                <common-database-table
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
                            <common-base-chunk value={data.status} items={chunkOptions.value.fileStatusOptions}></common-base-chunk>
                        ),
                        col_command: (data: Omix) => (
                            <common-base-element class="min-w-160 flex items-center gap-x-10 overflow-hidden">
                                <common-base-button
                                    text
                                    title="预览"
                                    type="info"
                                    onClick={(event: MouseEvent, e: Omix) => fetchCheckMineResolver(e, { check: true, ...data })}
                                >
                                    预览
                                </common-base-button>
                                <common-base-button
                                    text
                                    title="下载"
                                    type="info"
                                    onClick={(event: MouseEvent, e: Omix) => fetchCheckMineResolver(e, { download: true, ...data })}
                                >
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
