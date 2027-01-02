<script lang="tsx">
import { defineComponent, PropType } from 'vue'
import { useVModels } from '@vueuse/core'
import { useBaseService } from '@/hooks'
import * as Service from '@/api'

export default defineComponent({
    name: 'WebSmsSendTemplate',
    emits: ['update:formState'],
    props: {
        /**设置表单方法**/
        setForm: { type: Function as PropType<Function>, required: true },
        /**表单通用对象**/
        state: { type: Object as PropType<Omix>, default: () => ({}) },
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) },
        /**模板下拉**/
        templateOptions: { type: Array as PropType<Array<Omix>>, default: () => [] }
    },
    setup(props, { emit }) {
        const { formState } = useVModels(props, emit)

        /**模板详情**/
        const { faseNode, faseState, fetchRequest } = useBaseService(
            () => Service.httpBaseSmsTemplateResolver({ keyId: formState.value.templateId }),
            { immediate: false, loading: false }
        )

        /**模板变更**/
        async function fetchChangeTemplate() {
            return await fetchRequest().then(async () => {
                return await props.setForm({
                    textContent: faseNode.value.textContent,
                    htmlContent: faseNode.value.htmlContent
                })
            })
        }

        return () => (
            <common-base-element class="web-sms-send-template flex flex-col flex-1 overflow-hidden">
                <div class="flex flex-col p-inline-16 p-bs-16 overflow-hidden">
                    <form-base-column show-label={false}>
                        <form-base-select
                            clearable
                            filterable
                            value-field="keyId"
                            label-field="templateName"
                            placeholder="请选择短信模板"
                            options={props.templateOptions}
                            loading={faseState.loading}
                            v-model:value={formState.value.templateId}
                            on-change:value={fetchChangeTemplate}
                        ></form-base-select>
                    </form-base-column>
                    <common-tinymce-editor
                        disabled
                        placeholder="模板内容"
                        v-model:textContent={formState.value.textContent}
                        v-model:htmlContent={formState.value.htmlContent}
                    ></common-tinymce-editor>
                </div>
            </common-base-element>
        )
    }
})
</script>
