<script lang="tsx">
import { defineComponent, PropType } from 'vue'
import { Settings, Timer, Lightning } from '@vicons/carbon'
import { useVModels } from '@vueuse/core'
import { moment } from '@/utils'

export default defineComponent({
    name: 'WebSmsSendWrapper',
    emits: ['update:formState'],
    props: {
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) }
    },
    setup(props, { emit }) {
        const { formState } = useVModels(props, emit)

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
                    大撒大撒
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
