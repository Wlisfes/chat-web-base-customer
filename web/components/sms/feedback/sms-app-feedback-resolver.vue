<script lang="tsx">
import { computed, defineComponent, PropType } from 'vue'
import { useChunkService, useFormService } from '@/hooks'
import { fetchNotifyService } from '@/plugins'
import * as Service from '@/api'

export default defineComponent({
    name: 'SmsAppFeedbackResolver',
    emits: ['close', 'submit'],
    props: {
        /**标题**/
        title: { type: String, required: true },
        /**操作指令**/
        command: { type: String as PropType<'CREATE' | 'UPDATE'>, default: 'CREATE' },
        /**编辑操作详情数据**/
        node: { type: Object as PropType<Omix>, default: () => ({}) }
    },
    setup(props, { emit }) {
        const { chunkOptions, fetchChunkService } = useChunkService(() => Service.httpBaseSmsAppEnums(), {
            immediate: false
        })
        const isUpdate = computed(() => props.command === 'UPDATE')
        const { formState, formRef, state, setState, setForm, fetchReste, fetchValidater } = useFormService({
            callback: fetchSmsAppResolver,
            formState: {
                /**应用名称**/
                appName: props.node.appName,
                /**应用类型**/
                type: props.node.type,
                /**报告推送地址**/
                pushUrl: props.node.pushUrl
            },
            rules: {
                appName: [
                    { required: true, message: '请输入应用名称', trigger: ['blur', 'change'] },
                    { max: 64, message: '应用名称长度不能超过64位', trigger: ['blur'] }
                ],
                type: { required: true, message: '请选择应用类型', trigger: ['blur', 'change'] },
                pushUrl: {
                    validator: (_rule: Omix, value: string) => {
                        const text = String(value ?? '').trim()
                        if (!text) return true
                        if (text.length > 1024) return new Error('报告推送地址长度不能超过1024位')
                        try {
                            const url = new URL(text)
                            if (!['http:', 'https:'].includes(url.protocol)) {
                                return new Error('报告推送地址必须以 http 或 https 开头')
                            }
                            return true
                        } catch {
                            return new Error('请输入有效的报告推送地址')
                        }
                    },
                    trigger: ['blur']
                }
            }
        })

        /**应用详情。新增只拉类型枚举，编辑用当前行回填。**/
        async function fetchSmsAppResolver() {
            try {
                await fetchChunkService()
                if (isUpdate.value) {
                    await setForm(
                        fetchReste({
                            appName: props.node.appName,
                            type: props.node.type,
                            pushUrl: props.node.pushUrl
                        })
                    )
                }
            } catch (err) {
                await fetchNotifyService({ type: 'error', title: err.message })
            }
            return await setState({ initialize: false })
        }

        /**确定提交表单。编辑只提交应用名称和推送地址。**/
        async function fetchSubmit() {
            return await fetchValidater().then(async error => {
                if (error) {
                    return await setState({ loading: false, disabled: false })
                }
                const appName = String(formState.value.appName ?? '').trim()
                const pushUrl = String(formState.value.pushUrl ?? '').trim() || undefined
                try {
                    if (isUpdate.value) {
                        await Service.httpBaseSmsUpdateMineApp({
                            keyId: props.node.keyId,
                            appName,
                            pushUrl
                        })
                    } else {
                        await Service.httpBaseSmsCreateMineApp({
                            appName,
                            type: formState.value.type,
                            pushUrl
                        })
                    }
                    return await setState({ visible: false }).then(async () => {
                        await emit('submit', { done: setState })
                        return await fetchNotifyService({ title: '操作成功' })
                    })
                } catch (err) {
                    return await setState({ loading: false, disabled: false }).then(async () => {
                        return await fetchNotifyService({ type: 'error', title: err.message })
                    })
                }
            })
        }

        return () => (
            <common-dialog-provider
                title={props.title}
                width={520}
                v-model:visible={state.visible}
                v-model:loading={state.loading}
                v-model:initialize={state.initialize}
                onSubmit={fetchSubmit}
                onCancel={() => setState({ visible: false })}
                onClose={() => emit('close', { done: setState })}
            >
                <form-base-container
                    size="medium"
                    ref={formRef}
                    model={formState.value}
                    rules={state.rules}
                    disabled={state.loading}
                    require-mark-placement="left"
                >
                    {!isUpdate.value && (
                        <form-base-column label="应用类型" path="type">
                            <form-base-select
                                filterable
                                placeholder="请选择应用类型"
                                options={chunkOptions.value.typeOptions}
                                v-model:value={formState.value.type}
                            ></form-base-select>
                        </form-base-column>
                    )}
                    <form-base-column label="应用名称" path="appName">
                        <form-base-input
                            maxlength={64}
                            placeholder="请输入应用名称"
                            v-model:value={formState.value.appName}
                        ></form-base-input>
                    </form-base-column>
                    <form-base-column label="推送地址" path="pushUrl">
                        <form-base-input
                            maxlength={1024}
                            placeholder="请输入报告推送地址"
                            v-model:value={formState.value.pushUrl}
                        ></form-base-input>
                    </form-base-column>
                </form-base-container>
            </common-dialog-provider>
        )
    }
})
</script>
