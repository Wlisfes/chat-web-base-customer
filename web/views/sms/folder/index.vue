<script lang="tsx">
import { defineComponent } from 'vue'
import { useChunkService, useColumnService } from '@/hooks'
import * as feedback from '@/components/sms/hooks'
import * as Service from '@/api'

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
                    { title: '文件名称', key: 'fileName', minWidth: 220, ellipsis: { tooltip: true } },
                    { title: '状态', key: 'status', width: 110 },
                    { title: '总行数', key: 'totalCount', width: 100 },
                    { title: '有效', key: 'validCount', width: 100 },
                    { title: '无效', key: 'invalidCount', width: 100 },
                    { title: '重复', key: 'duplicateCount', width: 100 },
                    { title: '文件大小', key: 'fileSize', width: 120 },
                    { title: '上传时间', key: 'createTime', width: 170 }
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
                    cols-row-height={48}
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
                        col_status: (data: Omix) => (
                            <common-base-chunk value={data.status} items={chunkOptions.value.statusOptions}></common-base-chunk>
                        ),
                        col_fileSize: (data: Omix) => formatFileSize(data.fileSize)
                    }}
                </common-database-table>
            </common-base-element>
        )
    }
})

/** 文件字节数转成可读大小；空值显示横线。 */
function formatFileSize(value: number | string | null | undefined) {
    const size = Number(value)
    if (!Number.isFinite(size) || size < 0) {
        return '-'
    }
    if (size < 1024) {
        return `${size} B`
    }
    if (size < 1024 * 1024) {
        return `${(size / 1024).toFixed(1)} KB`
    }
    return `${(size / 1024 / 1024).toFixed(1)} MB`
}
</script>
