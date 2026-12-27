<script lang="tsx">
import { defineComponent, nextTick, PropType } from 'vue'
import { useVModels } from '@vueuse/core'

export default defineComponent({
    name: 'FormBaseChunkSegment',
    emits: ['update:value', '-change:value'],
    props: {
        /**绑定数据**/
        value: { type: [Number, String] as PropType<number | string> }
    },
    setup(props, { emit, slots }) {
        const { value } = useVModels(props, emit)

        async function fetchUpdate(vague: typeof props.value) {
            return await nextTick(() => (value.value = vague)).then(() => {
                return emit('-change:value', value.value)
            })
        }

        return () => (
            <n-tabs
                class="form-base-chunk-segment select-none"
                type="segment"
                animated
                tabs-padding={20}
                tab-class="line-height-22 min-w-70 box-border"
                tab-style={{
                    '--n-tab-padding': '2px 12px',
                    '--n-font-weight-strong': 500,
                    '--n-tab-text-color-active': 'var(--n-bar-color)',
                    '--n-tab-text-color-hover': 'var(--n-bar-color)'
                }}
                v-model:value={value.value}
                on-update:value={fetchUpdate}
            >
                {slots.default && slots.default()}
            </n-tabs>
        )
    }
})
</script>
