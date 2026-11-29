<script lang="tsx">
import { defineComponent, PropType, VNode } from 'vue'

export default defineComponent({
    name: 'CommonBaseHeader',
    props: {
        /**页面标题**/
        title: { type: [String, Object] as PropType<string | VNode>, Required: true },
        /**副标题说明**/
        document: { type: [String, Object] as PropType<string | VNode> },
        /**右侧节点样式**/
        className: { type: String, default: '' }
    },
    setup(props, { slots }) {
        return () => (
            <common-base-element class="common-base-header flex overflow-hidden">
                {props.title && (
                    <div class="flex flex-col overflow-hidden">
                        <n-h1 class="text-22 line-height-32 m-0">{props.title}</n-h1>
                        {props.document && (
                            <n-p depth={3} class="text-14 line-height-20 m-bs-4 overflow-hidden">
                                {props.document}
                            </n-p>
                        )}
                    </div>
                )}
                {slots.default && <div class={props.className}>{slots.default()}</div>}
            </common-base-element>
        )
    }
})
</script>
