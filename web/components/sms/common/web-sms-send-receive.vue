<script lang="tsx">
import { defineComponent, PropType } from 'vue'
import { useVModels } from '@vueuse/core'

export default defineComponent({
    name: 'WebSmsSendReceive',
    emits: ['update:formState', '-change:value'],
    props: {
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) },
        /**号码文件下拉**/
        fileOptions: { type: Array as PropType<Array<Omix>>, default: () => [] },
        /**绑定数据**/
        value: { type: [Number, String] as PropType<number | string> }
    },
    setup(props, { emit, slots }) {
        const { formState } = useVModels(props, emit)

        function fetchHeadComponent() {
            return (
                <div class="flex items-center gap-x-10 overflow-hidden">
                    <n-text depth="1" strong class="text-16 whitespace-nowrap">
                        接收号码
                    </n-text>
                    <div class="flex overflow-hidden">
                        <form-base-chunk-segment v-model:value={formState.value.fileType}>
                            <n-tab name="manual">手动输入</n-tab>
                            <n-tab name="upload">上传文件</n-tab>
                            <n-tab name="folder">号码文件</n-tab>
                        </form-base-chunk-segment>
                    </div>
                </div>
            )
        }

        return () => (
            <common-base-element is-white is-border class="web-sms-send-receive min-h-200 b-rd-6 overflow-hidden">
                <form-base-column class="h-full" required path="appKeyId" v-slots={{ label: fetchHeadComponent }}>
                    {['manual'].includes(formState.value.fileType) ? (
                        <web-sms-send-manual v-model:formState={formState.value}></web-sms-send-manual>
                    ) : ['folder'].includes(formState.value.fileType) ? (
                        <web-sms-send-folder v-model:formState={formState.value} file-options={props.fileOptions}></web-sms-send-folder>
                    ) : null}
                </form-base-column>
            </common-base-element>
        )
    }
})
</script>

<style lang="scss" scoped>
.web-sms-send-receive {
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
