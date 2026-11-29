<script lang="tsx">
import { defineComponent, h } from 'vue'
import { useChunkService, useColumnService } from '@/hooks'
import { Chat, Settings } from '@vicons/carbon'
import * as feedback from '@/components/sms/hooks'
import * as Service from '@/api'

export default defineComponent({
    name: 'WebSmsTemplate',
    setup() {
        const { chunkOptions } = useChunkService(() => Service.httpBaseSmsTemplateEnums(), {
            immediate: true
        })
        const { formRef, state, formState, fetchRefresh } = useColumnService(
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
                <common-base-element
                    is-white
                    class="common-database-search flex flex-col overflow-hidden"
                    style={{ '--n-form-minmax': `200px` }}
                >
                    <form-base-container
                        ref={formRef}
                        label-placement="left"
                        model={formState.value}
                        style={{
                            gap: '10px',
                            display: 'grid',
                            'grid-auto-flow': 'row dense',
                            'grid-template-columns': 'repeat(auto-fill, minmax(min(100%, var(--n-form-minmax, 200px)), 1fr))'
                        }}
                    >
                        <common-database-search-column prop="vague" label="模板">
                            <form-base-input
                                clearable
                                placeholder="请输入模板名称/ID"
                                v-model:value={formState.value.vague}
                                on-submit={fetchRefresh}
                            ></form-base-input>
                        </common-database-search-column>
                        <common-database-search-column prop="type" label="短信类型">
                            <form-base-select
                                clearable
                                placeholder="全部类型"
                                options={chunkOptions.value.typeOptions}
                                v-model:value={formState.value.type}
                            ></form-base-select>
                        </common-database-search-column>
                        <common-database-search-column prop="audit" label="审核状态">
                            <form-base-select
                                clearable
                                placeholder="全部状态"
                                options={chunkOptions.value.auditOptions}
                                v-model:value={formState.value.audit}
                            ></form-base-select>
                        </common-database-search-column>
                    </form-base-container>
                </common-base-element>
                <common-database-search
                    is-white
                    form-class="p-inline-20"
                    ref={formRef}
                    label-width={85}
                    v-model:loading={state.loading}
                    v-model:when={state.when}
                    v-model:database={state.database}
                    v-model:formState={formState.value}
                >
                    <common-database-search-column prop="templateId" label="模板ID">
                        <form-base-input
                            clearable
                            placeholder="请输入模板名称/ID"
                            v-model:value={formState.value.templateId}
                            on-submit={fetchRefresh}
                        ></form-base-input>
                    </common-database-search-column>
                    <common-database-search-column prop="templateName" label="模板名称">
                        <form-base-input
                            clearable
                            placeholder="请输入模板名称"
                            v-model:value={formState.value.templateName}
                            on-submit={fetchRefresh}
                        ></form-base-input>
                    </common-database-search-column>
                    <common-database-search-column prop="type" label="短信类型">
                        <form-base-select
                            clearable
                            placeholder="全部类型"
                            options={chunkOptions.value.typeOptions}
                            v-model:value={formState.value.type}
                        ></form-base-select>
                    </common-database-search-column>
                    <common-database-search-column prop="audit" label="审核状态">
                        <form-base-select
                            clearable
                            placeholder="全部状态"
                            options={chunkOptions.value.auditOptions}
                            v-model:value={formState.value.audit}
                        ></form-base-select>
                    </common-database-search-column>
                </common-database-search>
                <common-base-scrollbar>
                    <common-base-columns-template class="gap-16 p-20" type="auto-fill" number={360}>
                        {state.dataSource.map((item: Omix) => (
                            <common-base-element key={item.keyId} is-white is-border is-hover>
                                <div class="flex gap-x-10 p-inline-14 p-block-14 overflow-hidden">
                                    <common-base-alert-wrapper class="p-10" type="info" items={chunkOptions.value.typeOptions}>
                                        <n-icon size={28} color="var(--n-icon-color)">
                                            {h(Chat)}
                                        </n-icon>
                                    </common-base-alert-wrapper>
                                    <div class="flex flex-col flex-1 gap-y-2 overflow-hidden">
                                        <n-ellipsis tooltip={false}>
                                            <n-text class="text-16 line-height-24" depth={1}>
                                                {item.templateName ?? '-'}
                                            </n-text>
                                        </n-ellipsis>
                                        <n-text class="line-height-22" depth={3}>
                                            {item.templateId ?? '-'}
                                        </n-text>
                                    </div>
                                    <div class="m-be-auto flex items-center gap-x-12">
                                        <common-base-chunk value={item.audit} items={chunkOptions.value.auditOptions}></common-base-chunk>
                                    </div>
                                </div>
                                <div class="flex flex-col gap-y-10 p-inline-14 p-be-14 relative overflow-hidden">
                                    <common-base-columns-wrapper label-class="w-4.6em m-ie-10" label="短信类型">
                                        <common-base-chunk value={item.type} items={chunkOptions.value.typeOptions}></common-base-chunk>
                                    </common-base-columns-wrapper>
                                    <common-base-columns-wrapper label-class="w-4.6em m-ie-10" label="模板内容">
                                        <n-ellipsis line-clamp={2} tooltip={false}>
                                            {item.content ?? '-'}
                                        </n-ellipsis>
                                    </common-base-columns-wrapper>
                                    <common-base-columns-wrapper label-class="w-4.6em m-ie-10" label="创建时间">
                                        {item.createTime ?? '-'}
                                    </common-base-columns-wrapper>
                                </div>
                                <div
                                    class="flex p-14 gap-x-14 items-center justify-end"
                                    style={{ transition: 'border-color 0.3s var(--n-bezier)', borderTop: '1px solid var(--divider-color)' }}
                                >
                                    <common-base-button
                                        class="p-inline-6"
                                        secondary
                                        icon-size={20}
                                        icon={Settings}
                                        onClick={() => fetchUpdateSmsTemplate(item)}
                                    ></common-base-button>
                                </div>
                            </common-base-element>
                        ))}
                    </common-base-columns-template>
                </common-base-scrollbar>
            </common-base-element>
        )
    }
})
</script>
