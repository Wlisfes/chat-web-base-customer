<script lang="tsx">
import { defineComponent } from 'vue'
import { useVModels } from '@vueuse/core'

export default defineComponent({
    name: 'CommonBaseTriggerPopover',
    emits: ['update:visible'],
    props: {
        /**是否展示**/
        visible: { type: Boolean, default: false }
    },
    setup(props, { emit, slots }) {
        const { visible } = useVModels(props, emit)

        async function fetchClick() {
            return (visible.value = !visible.value)
        }

        return () => (
            <common-base-element class="common-base-trigger-popover" onClick={fetchClick}>
                {slots.default && slots.default()}
            </common-base-element>
        )
    }
})
</script>
