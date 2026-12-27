<script lang="tsx">
import { defineComponent, PropType, VNode } from 'vue'

export default defineComponent({
    name: 'WebSmsSendHeader',
    props: {
        /**表头文案**/
        title: { type: String },
        /**图标组件**/
        component: { type: Object as PropType<VNode> },
        /**标题样式**/
        className: { type: String, default: '' }
    },
    setup(props, { slots }) {
        return () => (
            <div class="flex items-center gap-x-10 select-none overflow-hidden">
                <n-icon-wrapper size={32} border-radius={6}>
                    <common-base-icon size={20} component={props.component} />
                </n-icon-wrapper>
                {slots.default ? slots.default() : <n-h3 class={`m-0! ${props.className}`}>{props.title}</n-h3>}
            </div>
        )
    }
})
</script>
