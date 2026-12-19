<script lang="tsx">
import { defineComponent, h, Fragment } from 'vue'
import { useChunkService, useColumnService } from '@/hooks'
import { Chat, Settings, Edit } from '@vicons/carbon'
import { useGlobal, useStore } from '@/store'
import * as feedback from '@/components/sms/hooks'
import * as Service from '@/api'

export default defineComponent({
    name: 'WebSmsApp',
    setup() {
        const { faseUser } = useStore(useGlobal)
        const { chunkOptions } = useChunkService(() => Service.httpBaseSmsAppEnums(), {
            immediate: true
        })
        const { formRef, state, formState, instOptions, fetchRefresh } = useColumnService(
            (base, payload) => Service.httpBaseSmsColumnMineApp({ ...payload, page: base.page, size: base.size }),
            {
                formState: {
                    /**模糊搜索关键词**/
                    vague: undefined,
                    /**应用类型**/
                    type: undefined,
                    /**应用状态**/
                    status: undefined
                }
            }
        )

        /**新增短信应用**/
        async function fetchCreateSmsApp() {
            return feedback.fetchSmsAppResolver({
                command: 'CREATE',
                title: '添加短信应用',
                onSubmit: () => fetchRefresh()
            })
        }

        /**编辑短信应用**/
        async function fetchUpdateSmsApp(node: Omix) {
            return feedback.fetchSmsAppResolver({
                command: 'UPDATE',
                title: '编辑短信应用',
                node,
                onSubmit: () => fetchRefresh()
            })
        }

        return () => (
            <common-base-element class="flex flex-col absolute inset-0 overflow-hidden">
                <common-database-search
                    title="短信应用"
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
                        <common-base-button type="primary" icon="nest-plus" onClick={fetchCreateSmsApp}>
                            添加应用
                        </common-base-button>
                    </common-database-search-function>
                    <common-database-search-column prop="vague" label="应用ID">
                        <form-base-input
                            clearable
                            placeholder="请输入应用名称/应用ID"
                            v-model:value={formState.value.vague}
                            on-submit={fetchRefresh}
                        ></form-base-input>
                    </common-database-search-column>
                    <common-database-search-column prop="type" label="应用类型">
                        <form-base-select
                            clearable
                            placeholder="请选择应用类型"
                            options={chunkOptions.value.typeOptions}
                            v-model:value={formState.value.type}
                        ></form-base-select>
                    </common-database-search-column>
                    <common-database-search-column prop="status" label="应用状态">
                        <form-base-select
                            clearable
                            placeholder="请选择应用状态"
                            options={chunkOptions.value.statusOptions}
                            v-model:value={formState.value.status}
                        ></form-base-select>
                    </common-database-search-column>
                </common-database-search>
                <sms-skeleton-app initialize={state.initialize}>
                    <common-base-scrollbar>
                        <common-base-columns-template class="gap-16 p-20" type="auto-fill" number={400}>
                            {state.total === 0 ? (
                                <common-base-element
                                    class="p-14 flex flex-col gap-y-5 h-217 items-center justify-center"
                                    is-white
                                    is-border
                                >
                                    <common-base-button text type="primary" onClick={fetchCreateSmsApp}>
                                        <common-base-icon size={18} name="nest-plus"></common-base-icon>
                                        <span class="text-16 p-is-5">添加应用</span>
                                    </common-base-button>
                                    <n-text depth="3">
                                        {`已添加应用数：${state.total}，还可添加应用数：${(faseUser.value.config?.smsAppLimit ?? 0) - state.total}`}
                                    </n-text>
                                </common-base-element>
                            ) : (
                                <Fragment>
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
                                                            {item.appName ?? '-'}
                                                        </n-text>
                                                    </n-ellipsis>
                                                    <n-text class="line-height-22" depth={3}>
                                                        应用名称
                                                    </n-text>
                                                </div>
                                                <div class="m-be-auto flex items-center gap-x-12">
                                                    <common-base-chunk
                                                        value={item.type}
                                                        items={chunkOptions.value.typeOptions}
                                                    ></common-base-chunk>
                                                </div>
                                            </div>
                                            <div class="flex flex-col gap-y-10 p-inline-14 p-be-14 relative overflow-hidden">
                                                <common-base-columns-wrapper label-class="w-4.6em m-ie-10" label="应用ID">
                                                    <n-ellipsis tooltip={false}>{item.appId ?? '-'}</n-ellipsis>
                                                </common-base-columns-wrapper>
                                                <common-base-columns-wrapper label-class="w-4.6em m-ie-10" label="创建时间">
                                                    {item.createTime ?? '-'}
                                                </common-base-columns-wrapper>
                                            </div>
                                            <div class="flex gap-x-14 items-center justify-between p-inline-14 p-be-14">
                                                <common-base-chunk
                                                    value={item.status}
                                                    items={chunkOptions.value.statusOptions}
                                                ></common-base-chunk>
                                                <div class="flex items-center gap-x-14">
                                                    <common-base-button
                                                        text
                                                        icon={Edit}
                                                        icon-size={24}
                                                        title="编辑"
                                                        onClick={() => fetchUpdateSmsApp(item)}
                                                    ></common-base-button>
                                                    <common-base-button
                                                        text
                                                        icon={Settings}
                                                        icon-size={24}
                                                        title="设置"
                                                    ></common-base-button>
                                                </div>
                                            </div>
                                        </common-base-element>
                                    ))}
                                </Fragment>
                            )}
                        </common-base-columns-template>
                    </common-base-scrollbar>
                </sms-skeleton-app>
            </common-base-element>
        )
    }
})
</script>
