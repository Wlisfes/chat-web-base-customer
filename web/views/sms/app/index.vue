<script lang="tsx">
import { defineComponent, h, onMounted } from 'vue'
import { Chat, Settings } from '@vicons/carbon'
import { useGlobal, useSmsAppStore, useStore } from '@/store'

export default defineComponent({
    name: 'WebSmsApp',
    /**显式传入 pinia，避免 SSR 并发请求共用 activePinia 串到别的请求实例**/
    async httpServer({ pinia }) {
        return await useSmsAppStore(pinia).fetchInitialize()
    },
    setup() {
        const { faseUser } = useStore(useGlobal)
        /**解构 store：ref/computed 拿到 ref（formState/chunkOptions 要 .value），reactive 的 state 直接访问**/
        const { formRef, state, formState, chunkOptions, fetchInitialize } = useStore(useSmsAppStore)

        /**首屏由 httpServer 拉数据；客户端跳转进来或服务端没拿到数据时补一次，避免页面空白**/
        onMounted(() => {
            if (!state.dataSource.length || !Object.keys(chunkOptions.value).length) return fetchInitialize()
        })

        return () => (
            <common-base-element class="flex flex-col absolute inset-0 overflow-hidden">
                <common-database-search
                    is-white
                    ref={formRef}
                    label-width={85}
                    v-model:loading={state.loading}
                    v-model:when={state.when}
                    v-model:database={state.database}
                    v-model:formState={formState.value}
                >
                    <common-base-header
                        class="p-inline-20 p-block-16 justify-between"
                        title="短信应用"
                        document="创建或修改应用请联系商务人员或在线客服，您可以选择一个应用进行发送短信。"
                    ></common-base-header>
                </common-database-search>
                <common-base-scrollbar>
                    <common-base-columns-template class="gap-20 p-inline-20 p-block-20" type="auto-fill" number={320}>
                        {(state.dataSource ?? []).map((item: Omix) => (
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
                                        <common-base-chunk value={item.type} items={chunkOptions.value.typeOptions}></common-base-chunk>
                                    </div>
                                </div>
                                <div class="flex flex-col gap-y-10 p-inline-14 p-be-14 relative overflow-hidden">
                                    <common-base-columns-wrapper label-class="w-4.6em m-ie-10" label="应用ID">
                                        <n-ellipsis tooltip={false}>{item.appId ?? '-'}</n-ellipsis>
                                    </common-base-columns-wrapper>
                                    <common-base-columns-wrapper label-class="w-4.6em m-ie-10" label="应用状态">
                                        <common-base-chunk value={item.status} items={chunkOptions.value.statusOptions}></common-base-chunk>
                                    </common-base-columns-wrapper>
                                    <common-base-columns-wrapper label-class="w-4.6em m-ie-10" label="创建时间">
                                        {item.createTime ?? '-'}
                                    </common-base-columns-wrapper>
                                </div>
                                <div
                                    class="flex p-14 gap-x-14 items-center justify-end"
                                    style={{ transition: 'border-color 0.3s var(--n-bezier)', borderTop: '1px solid var(--divider-color)' }}
                                >
                                    <common-base-button class="p-inline-6" secondary icon-size={20} icon={Settings}></common-base-button>
                                    <common-base-button type="primary" tertiary>
                                        发送短信
                                    </common-base-button>
                                </div>
                            </common-base-element>
                        ))}
                        <common-base-element class="p-14 flex flex-col gap-y-5 h-217 items-center justify-center" is-white is-border>
                            <common-base-button text type="primary">
                                <common-base-icon size={18} name="nest-plus"></common-base-icon>
                                <span class="text-16 p-is-5">添加应用</span>
                            </common-base-button>
                            <n-text depth={3}>
                                已添加应用数：{state.total}，还可添加应用数：{(faseUser.value.config?.smsAppLimit ?? 0) - state.total}
                            </n-text>
                        </common-base-element>
                    </common-base-columns-template>
                </common-base-scrollbar>
            </common-base-element>
        )
    }
})
</script>
