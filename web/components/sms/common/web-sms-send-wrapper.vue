<script lang="tsx">
import { computed, defineComponent, PropType } from 'vue'
import { Settings, Timer, Lightning } from '@vicons/carbon'
import { useVModels } from '@vueuse/core'
import { moment } from '@/utils'

export default defineComponent({
    name: 'WebSmsSendWrapper',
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
        /**已选模板**/
        const activeTemplate = computed(() => {
            return props.templateOptions.find((item: Omix) => item.templateId === formState.value.templateId)
        })

        function fetchHeadComponent() {
            return (
                <div class="flex items-center gap-x-10 overflow-hidden">
                    <n-text depth="1" strong class="text-16 whitespace-nowrap">
                        短信内容
                    </n-text>
                    <div class="flex overflow-hidden">
                        <form-base-chunk-segment v-model:value={formState.value.contentType}>
                            <n-tab name="customize">自定义短信</n-tab>
                            <n-tab name="template">模板短信</n-tab>
                        </form-base-chunk-segment>
                    </div>
                </div>
            )
        }

        return () => (
            <common-base-element is-white is-border class="web-sms-send-wrapper min-h-360 b-rd-6 overflow-hidden">
                <form-base-column class="h-full" required path="appKeyId" v-slots={{ label: fetchHeadComponent }}>
                    <common-base-element class="flex flex-col flex-1 overflow-hidden">
                        {['customize'].includes(formState.value.contentType) ? (
                            <common-tinymce-editor
                                class="p-16 overflow-hidden"
                                min-height={240}
                                disabled={props.state.loading}
                                placeholder="请输入模板内容"
                                v-model:textContent={formState.value.textContent}
                                v-model:htmlContent={formState.value.htmlContent}
                            ></common-tinymce-editor>
                        ) : (
                            <web-sms-send-template
                                template-options={props.templateOptions}
                                v-model:formState={formState.value}
                            ></web-sms-send-template>
                        )}
                    </common-base-element>

                    {/* {['template'].includes(formState.value.contentType) && (
                        <div class="web-sms-send-template flex flex-col flex-1 p-inline-16 p-bs-16 gap-y-10 overflow-hidden">
                            <form-base-select
                                clearable
                                filterable
                                value-field="templateId"
                                label-field="templateName"
                                placeholder="请选择短信模板"
                                options={props.templateOptions}
                                v-model:value={formState.value.templateId}
                            ></form-base-select>
                            {activeTemplate.value && (
                                <div
                                    class="flex flex-col gap-y-8 p-12 b-rd-6 overflow-hidden"
                                    style="background-color: var(--common-body-bg-color)"
                                >
                                    <n-text depth="3" class="text-12 select-none">
                                        模板ID：{activeTemplate.value.templateId}
                                    </n-text>
                                    <n-text class="text-14 whitespace-pre-wrap break-all">{activeTemplate.value.content}</n-text>
                                </div>
                            )}
                        </div>
                    )} */}
                </form-base-column>
            </common-base-element>
        )
    }
})
</script>

<style lang="scss" scoped>
.web-sms-send-wrapper {
    position: relative;
    :deep(.n-form-item-label) {
        align-items: center;
        padding: 10px 16px 10px 10px;
        border-bottom: 1px solid var(--divider-color);
        transition: border-color 0.3s var(--n-bezier);
        .n-form-item-label__text {
            flex: 1;
            overflow: hidden;
        }
    }
    :deep(.n-form-item-blank) {
        flex-direction: column;
        align-items: initial;
        overflow: hidden;
    }
}
</style>
