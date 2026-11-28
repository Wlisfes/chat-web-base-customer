<script lang="tsx">
import { computed, defineAsyncComponent, defineComponent, PropType } from 'vue'
import { useFormService, useSelectService } from '@/hooks'
import { fetchNotifyService } from '@/plugins'
import * as Service from '@/api'
import { decodeSmsTemplateContent, encodeSmsTemplateContent, SMS_TEMPLATE_VARIABLES } from '@/components/sms/editor/sms-template-variable'

const CommonBaseTinymceEditor = defineAsyncComponent(() => import('@/components/common/base/common-base-tinymce-editor.vue'))

export default defineComponent({
    name: 'SmsTemplateFeedbackResolver',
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
        const appOptions = useSelectService(() => Service.httpBaseSmsColumnApp({ page: 1, size: 100 }), {
            immediate: true
        })
        const selectedApp = computed(() => appOptions.dataSource.value.find(item => item.keyId === formState.value.appKeyId))
        const { formState, formRef, state, setState, setForm, fetchReste, fetchValidater } = useFormService({
            callback: fetchSmsTemplateResolver,
            formState: {
                /**短信应用主键**/
                appKeyId: props.node.appKeyId,
                /**模板名称**/
                templateName: props.node.templateName ?? 'dasdasda',
                /**模板内容**/
                content: props.node.content
            },
            rules: {
                appKeyId: { required: true, type: 'number', message: '请选择短信应用', trigger: ['blur', 'change'] },
                templateName: { required: true, message: '请输入模板名称', trigger: 'blur' },
                content: { required: true, message: '请输入模板内容', trigger: 'blur' }
            }
        })

        /**模板详情。新增不请求详情，编辑回填当前行。**/
        async function fetchSmsTemplateResolver() {
            if (['CREATE'].includes(props.command)) {
                return await setState({ initialize: false })
            }
            return await setForm(fetchReste(props.node)).then(async () => {
                return await setState({ initialize: false })
            })
        }

        /**确定提交表单。类型由后端按所选应用写入。**/
        async function fetchSubmit() {
            return await fetchValidater().then(async error => {
                if (error) {
                    return await setState({ loading: false, disabled: false })
                }
                try {
                    if (['CREATE'].includes(props.command)) {
                        await Service.httpBaseSmsCreateTemplate({ ...formState.value })
                    } else if (['UPDATE'].includes(props.command)) {
                        await Service.httpBaseSmsUpdateTemplate({
                            keyId: props.node.keyId,
                            templateName: formState.value.templateName,
                            content: formState.value.content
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
                width={1080}
                v-model:visible={state.visible}
                v-model:loading={state.loading}
                v-model:initialize={state.initialize}
                onSubmit={fetchSubmit}
                onCancel={() => setState({ visible: false })}
                onClose={() => emit('close', { done: setState })}
            >
                <form-base-container
                    require-mark-placement="left"
                    size="medium"
                    ref={formRef}
                    model={formState.value}
                    rules={state.rules}
                    disabled={state.loading}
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
                            disabled
                            maxlength={64}
                            placeholder="请输入模板名称"
                            v-model:value={formState.value.templateName}
                        ></form-base-input>
                    </form-base-column>
                    <form-base-column label="模板内容" path="content">
                        <common-base-tinymce-editor
                            disabled
                            height={280}
                            placeholder="请输入模板内容，点击「插入变量」加入 ${name}"
                            variables={SMS_TEMPLATE_VARIABLES}
                            encode={encodeSmsTemplateContent}
                            decode={decodeSmsTemplateContent}
                            //disabled={state.loading}
                            v-model:htmlContent={formState.value.content}
                        />
                    </form-base-column>
                    <n-text depth={3}>
                        短信类型跟随所选应用{selectedApp.value?.type ? `：${selectedApp.value.type}` : ''}，提交后进入待审核。
                    </n-text>
                </form-base-container>
            </common-dialog-provider>
        )
    }
})
</script>
