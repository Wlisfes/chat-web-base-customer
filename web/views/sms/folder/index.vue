<script lang="tsx">
import { defineComponent, h, Fragment } from 'vue'
import { useChunkService, useColumnService } from '@/hooks'
import { Chat, Settings, Edit } from '@vicons/carbon'
import * as Service from '@/api'

export default defineComponent({
    name: 'WebSmsFolder',
    setup() {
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
                        <common-base-button type="primary" icon="nest-plus">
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
                </common-database-search>
            </common-base-element>
        )
    }
})
</script>
