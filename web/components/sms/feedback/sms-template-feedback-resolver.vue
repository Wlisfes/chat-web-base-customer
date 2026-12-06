<script lang="tsx">
import { defineComponent, PropType } from 'vue'
import { useFormService, useSelectService } from '@/hooks'
import { fetchNotifyService } from '@/plugins'
import * as Service from '@/api'

export default defineComponent({
    name: 'SmsTemplateFeedbackResolver',
    emits: ['close', 'submit'],
    props: {
        /**标题**/
        title: { type: String, required: true },
        /**操作指令**/
        command: { type: String as PropType<'CREATE' | 'UPDATE' | 'CLONE'>, default: 'CREATE' },
        /**编辑操作详情数据**/
        node: { type: Object as PropType<Omix>, default: () => ({}) }
    },
    setup(props, { emit }) {
        const appOptions = useSelectService(() => Service.httpBaseSmsSelectMineApp(), {
            immediate: false
        })
        const { formState, formRef, state, setState, setForm, fetchReste, fetchValidater } = useFormService({
            callback: fetchSmsTemplateResolver,
            formState: {
                /**短信应用主键**/
                appKeyId: props.node.appKeyId,
                /**模板名称**/
                templateName: props.node.templateName,
                /**模板内容**/
                content: props.node.content,
                /**模板原始内容**/
                htmlContent: props.node.htmlContent
            },
            rules: {
                appKeyId: { required: true, type: 'number', message: '请选择短信应用', trigger: ['blur'] },
                templateName: { required: true, message: '请输入模板名称', trigger: 'blur' },
                content: { required: true, message: '请输入模板内容', trigger: 'blur' }
            }
        })

        /**模板详情。新增不请求详情，编辑回填当前行。**/
        async function fetchSmsTemplateResolver() {
            const taskNames: Array<Promise<Omix>> = [appOptions.fetchRequest()]
            if (['CREATE'].includes(props.command)) {
                return await Promise.all(taskNames).then(async () => {
                    return await setState({ initialize: false })
                })
            } else {
                taskNames.unshift(Service.httpBaseSmsTemplateResolver({ keyId: props.node.keyId }))
            }
            return await Promise.all(taskNames).then(async ([{ data }]) => {
                try {
                    return await setForm(fetchReste({ ...data })).then(async () => {
                        return await setState({ initialize: false })
                    })
                } catch (err) {
                    return await setState({ initialize: false }).then(async () => {
                        return await fetchNotifyService({ type: 'error', title: err.message })
                    })
                }
            })
        }

        /**确定提交表单。类型由后端按所选应用写入。**/
        async function fetchSubmit() {
            return await fetchValidater().then(async error => {
                if (error) {
                    return await setState({ loading: false, disabled: false })
                }
                try {
                    if (['CREATE', 'CLONE'].includes(props.command)) {
                        await Service.httpBaseSmsCreateMineTemplate({ ...formState.value })
                    } else if (['UPDATE'].includes(props.command)) {
                        await Service.httpBaseSmsUpdateMineTemplate({
                            keyId: props.node.keyId,
                            templateName: formState.value.templateName,
                            content: formState.value.content,
                            htmlContent: formState.value.htmlContent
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
                width={750}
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
                    base-columns-template
                    base-columns-template-props={{ class: 'gap-x-20', type: 'auto-fit', number: 260 }}
                >
                    <form-base-column label="短信应用" path="appKeyId">
                        <form-base-select
                            filterable
                            label-field="appName"
                            value-field="keyId"
                            placeholder="请选择短信应用"
                            disabled={['UPDATE'].includes(props.command)}
                            loading={appOptions.loading.value}
                            options={appOptions.dataSource.value}
                            v-model:value={formState.value.appKeyId}
                        ></form-base-select>
                    </form-base-column>
                    <form-base-column label="模板名称" path="templateName">
                        <form-base-input
                            maxlength={64}
                            placeholder="请输入模板名称"
                            v-model:value={formState.value.templateName}
                        ></form-base-input>
                    </form-base-column>
                    <form-base-column full label="模板内容" path="content">
                        <common-tinymce-editor
                            disabled={state.loading}
                            placeholder="请输入模板内容"
                            v-model:textContent={formState.value.content}
                            v-model:htmlContent={formState.value.htmlContent}
                        ></common-tinymce-editor>
                    </form-base-column>
                </form-base-container>
            </common-dialog-provider>
        )
    }
})
</script>
