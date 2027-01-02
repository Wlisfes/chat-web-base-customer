<script lang="tsx">
import { computed, defineComponent, PropType } from 'vue'
import { useVModels } from '@vueuse/core'

export default defineComponent({
    name: 'WebSmsSendManual',
    emits: ['update:formState'],
    props: {
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) }
    },
    setup(props, { emit }) {
        const { formState } = useVModels(props, emit)
        /** 与后端号码规则一致：可带前导 +，主体 8 到 15 位数字。 */
        const SMS_NUMBER_PATTERN = /^\+?\d{8,15}$/

        /**号码只允许数字和前导加号，分隔只允许英文逗号、换行。**/
        function fetchAllowNumber(value: string) {
            return /^[+\d,\r\n]*$/.test(value) && !/\+\d*\+/.test(value) && !/(^|[,\r\n])\d+\+/.test(value)
        }

        /**按英文逗号、换行拆分，空段不计入。**/
        const numberSummary = computed(() => {
            const filled = String(formState.value.fileContent ?? '')
                .split(/[,\r\n]+/)
                .map(number => number.trim())
                .filter(Boolean)
            const valid = filled.filter(number => SMS_NUMBER_PATTERN.test(number))
            const unique = new Set(valid)
            return {
                valid: unique.size,
                invalid: filled.length - valid.length,
                duplicate: valid.length - unique.size
            }
        })

        return () => (
            <div class="web-sms-send-manual flex flex-col flex-1 p-inline-16 p-bs-16 overflow-hidden">
                <form-base-input
                    class="h-full"
                    type="textarea"
                    allow-input={fetchAllowNumber}
                    v-model:value={formState.value.fileContent}
                    placeholder="请输入接收号码，多个接收号码使用英文逗号或者换行隔开"
                ></form-base-input>
                <n-text depth="3" class="text-12 line-height-14 p-bs-10 select-none">
                    共 {numberSummary.value.valid} 个号码准备就绪
                    {numberSummary.value.invalid > 0 ? `，${numberSummary.value.invalid} 个无效` : ''}
                    {numberSummary.value.duplicate > 0 ? `，${numberSummary.value.duplicate} 个重复` : ''}
                </n-text>
            </div>
        )
    }
})
</script>

<style lang="scss" scoped>
.web-sms-send-manual {
    position: relative;
    :deep(.n-input-wrapper) {
        resize: none !important;
    }
}
</style>
