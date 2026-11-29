<script lang="tsx">
import { defineComponent } from 'vue'

export default defineComponent({
    name: 'CommonBaseContentPopover',
    setup(props, { slots }) {
        return () => <common-base-element class="common-base-content-popover">{slots.default && slots.default()}</common-base-element>
    }
})
</script>
