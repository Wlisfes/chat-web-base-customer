<script lang="tsx">
import { computed, defineComponent, PropType } from 'vue'
import { Settings, Timer, Lightning } from '@vicons/carbon'
import { useVModels } from '@vueuse/core'
import { moment } from '@/utils'

export default defineComponent({
    name: 'WebSmsSendTemplate',
    emits: ['update:formState'],
    props: {
        /**表单通用对象**/
        state: { type: Object as PropType<Omix>, default: () => ({}) },
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) },
        /**模板下拉**/
        templateOptions: { type: Array as PropType<Array<Omix>>, default: () => [] }
    },
    setup(props, { emit }) {
        const { formState } = useVModels(props, emit)

        return () => (
            <common-base-element class="web-sms-send-template flex flex-col flex-1 overflow-hidden">
                <div class="flex flex-col p-inline-16 p-bs-16 overflow-hidden">
                    <form-base-column show-label={false}>
                        <form-base-select
                            clearable
                            filterable
                            value-field="templateId"
                            label-field="templateName"
                            placeholder="请选择短信模板"
                            options={props.templateOptions}
                            v-model:value={formState.value.templateId}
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
