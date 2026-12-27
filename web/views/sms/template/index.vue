<script lang="tsx">
import { defineComponent, Fragment } from 'vue'
import { Edit, Delete, Link } from '@vicons/carbon'
import { useChunkService, useColumnService } from '@/hooks'
import * as feedback from '@/components/sms/hooks'
import * as Service from '@/api'

export default defineComponent({
    name: 'WebSmsTemplate',
    setup() {
        const { chunkOptions } = useChunkService(() => Service.httpBaseSmsAppEnums(), {
            immediate: true
        })
        const { formRef, state, formState, instOptions, fetchRefresh } = useColumnService(
            (base, payload) => Service.httpBaseSmsColumnMineTemplate({ ...payload, page: base.page, size: base.size }),
            {
                formState: {
                    /**模糊搜索关键词**/
                    vague: undefined,
                    /**短信应用**/
                    appKeyId: undefined,
                    /**模板类型**/
                    type: undefined,
                    /**审核状态**/
                    audit: undefined
                }
            }
        )

        /**新增短信模板**/
        async function fetchCreateSmsTemplate() {
            return feedback.fetchSmsTemplateResolver({
                command: 'CREATE',
                title: '添加模板',
                onSubmit: () => fetchRefresh()
            })
        }

        /**复制短信模板**/
        async function fetchCloneSmsTemplate(node: Omix) {
            return feedback.fetchSmsTemplateResolver({
                command: 'CLONE',
                title: '复制模板',
                node,
                onSubmit: () => fetchRefresh()
            })
        }

        /**编辑短信模板**/
        async function fetchUpdateSmsTemplate(node: Omix) {
            return feedback.fetchSmsTemplateResolver({
                command: 'UPDATE',
                title: '编辑模板',
                node,
                onSubmit: () => fetchRefresh()
            })
        }

        return () => (
            <common-base-element class="flex flex-col absolute inset-0 overflow-hidden">
                <common-database-search
                    title="短信模板"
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
                        <common-base-button type="primary" icon="nest-plus" onClick={fetchCreateSmsTemplate}>
                            添加模板
                        </common-base-button>
                    </common-database-search-function>
                    <common-database-search-column prop="vague" label="模板ID">
                        <form-base-input
                            clearable
                            placeholder="请输入模板名称/模板ID"
                            v-model:value={formState.value.vague}
                            on-submit={fetchRefresh}
                        ></form-base-input>
                    </common-database-search-column>
                    <common-database-search-column prop="type" label="模板类型">
                        <form-base-select
                            clearable
                            placeholder="请选择模板类型"
                            options={chunkOptions.value.typeOptions}
                            v-model:value={formState.value.type}
                        ></form-base-select>
                    </common-database-search-column>
                    <common-database-search-column prop="audit" label="审核状态">
                        <form-base-select
                            clearable
                            placeholder="请选择审核状态"
                            options={chunkOptions.value.templateAuditOptions}
                            v-model:value={formState.value.audit}
                        ></form-base-select>
                    </common-database-search-column>
                </common-database-search>
                <sms-skeleton-template initialize={state.initialize}>
                    <common-base-scrollbar>
                        <common-base-columns-template class="gap-16 p-16" type="auto-fill" number={400}>
                            {state.dataSource.length === 0 ? (
                                <common-base-element
                                    class="p-14 flex flex-col gap-y-5 h-255 items-center justify-center"
                                    is-white
                                    is-border
                                >
                                    <common-base-button text type="primary" onClick={fetchCreateSmsTemplate}>
                                        <common-base-icon size={18} name="nest-plus"></common-base-icon>
                                        <span class="text-16 p-is-5">添加模板</span>
                                    </common-base-button>
                                    <n-text depth="3">未通过审核的模板不能用于发送短信。</n-text>
                                </common-base-element>
                            ) : (
                                <Fragment>
                                    {state.dataSource.map((item: Omix) => (
                                        <common-base-element key={item.keyId} is-white is-border is-hover>
                                            <div class="flex gap-x-10 p-inline-14 p-block-14 overflow-hidden">
                                                <n-h1 class="text-18 line-height-24 m-0! flex-1 overflow-hidden">
                                                    <n-ellipsis tooltip={false}>{item.templateName ?? '-'}</n-ellipsis>
                                                </n-h1>
                                                <common-base-chunk
                                                    value={item.type}
                                                    items={chunkOptions.value.typeOptions}
                                                ></common-base-chunk>
                                            </div>
                                            <div class="flex flex-col gap-y-10 p-inline-14 p-be-14 overflow-hidden">
                                                <div class="grid-columns-2 gap-x-10">
                                                    <common-base-columns-wrapper label-class="w-60 m-ie-10" label="应用名称">
                                                        <n-ellipsis tooltip={false}>{item.appKeyIdOptions?.appName ?? '-'}</n-ellipsis>
                                                    </common-base-columns-wrapper>
                                                    <common-base-columns-wrapper label-class="w-60 m-ie-10" label="应用ID">
                                                        <n-ellipsis tooltip={false}>{item.appKeyIdOptions?.appId ?? '-'}</n-ellipsis>
                                                    </common-base-columns-wrapper>
                                                </div>
                                                <common-base-columns-wrapper label-class="w-60 m-ie-10" label="模板ID">
                                                    <n-ellipsis tooltip={false}>{item.templateId ?? '-'}</n-ellipsis>
                                                </common-base-columns-wrapper>
                                            </div>
                                            <common-tinymce-wash-render
                                                content={item.htmlContent}
                                                class="p-inline-14 p-be-14 overflow-hidden"
                                                onClick={() => fetchUpdateSmsTemplate(item)}
                                            ></common-tinymce-wash-render>
                                            <div class="flex gap-x-14 items-center justify-between p-inline-14 p-be-14">
                                                <common-base-chunk
                                                    value={item.audit}
                                                    items={chunkOptions.value.templateAuditOptions}
                                                ></common-base-chunk>
                                                <div class="flex items-center gap-x-14">
                                                    <common-base-button
                                                        text
                                                        icon={Link}
                                                        icon-size={24}
                                                        title="复制"
                                                        onClick={() => fetchCloneSmsTemplate(item)}
                                                    ></common-base-button>
                                                    <common-base-button
                                                        text
                                                        icon={Edit}
                                                        icon-size={24}
                                                        type="primary"
                                                        title="编辑"
                                                        onClick={() => fetchUpdateSmsTemplate(item)}
                                                    ></common-base-button>
                                                    <common-base-button
                                                        text
                                                        icon={Delete}
                                                        icon-size={24}
                                                        type="error"
                                                        title="删除"
                                                        onClick={() => fetchUpdateSmsTemplate(item)}
                                                    ></common-base-button>
                                                </div>
                                            </div>
                                        </common-base-element>
                                    ))}
                                </Fragment>
                            )}
                        </common-base-columns-template>
                    </common-base-scrollbar>
                </sms-skeleton-template>
            </common-base-element>
        )
    }
})
</script>
