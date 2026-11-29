<script lang="tsx">
import { defineComponent } from 'vue'

export default defineComponent({
    name: 'CommonBaseTriggerPopover',
    setup(props, { slots }) {
        /**这里只管渲染，点击事件由 n-popover 的 appendEvents 挂到根节点上，自己再绑一份会双写开关**/
        return () => <common-base-element class="common-base-trigger-popover">{slots.default && slots.default()}</common-base-element>
    }
})
</script>
