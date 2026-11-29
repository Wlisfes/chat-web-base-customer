<script lang="tsx">
import { defineComponent, nextTick, PropType, ref, Ref, watch } from 'vue'
import { PopoverInst, PopoverPlacement } from 'naive-ui'
import { isObject } from '@/utils'

export default defineComponent({
    name: 'CommonBasePopover',
    emits: ['update:visible'],
    props: {
        /**是否展示**/
        visible: { type: Boolean, default: false },
        /**弹出位置**/
        placement: { type: String as PropType<PopoverPlacement>, default: 'bottom' },
        /**触发方式，click 点自身切换、hover 悬浮、manual 全靠外部控制**/
        trigger: { type: String as PropType<'click' | 'hover' | 'focus' | 'manual'>, default: 'click' },
        /**水平偏移，正数向右、负数向左**/
        offsetX: { type: Number, default: 0 },
        /**垂直偏移，正数向下、负数向上**/
        offsetY: { type: Number, default: 0 },
        /**点击外部回调**/
        onClickoutside: { type: Function as PropType<(event: MouseEvent) => void> }
    },
    setup(props, { slots, emit }) {
        const instance = ref() as Ref<PopoverInst>
        /**弹层 teleport 到 body，用唯一 class 找回属于自己的那一个图层。**/
        const marker = `common-base-popover__${Math.random().toString(36).slice(2, 8)}`

        function fetchFollower() {
            return document.querySelector<HTMLElement>(`.${marker}`)?.closest<HTMLElement>('.v-binder-follower-content') ?? null
        }

        /**
         * 弹层位置由 VFollower 写在 transform 上，滚动、resize、翻转时都会整条重写。
         * 所以偏移不能去改 transform，改用独立的 translate 属性：两者会叠加，且互不覆盖。
         */
        watch(() => [props.offsetX, props.offsetY], fetchOffset)
        function fetchOffset() {
            const follower = fetchFollower()
            if (!follower) return
            follower.style.setProperty('translate', `${props.offsetX}px ${props.offsetY}px`)
        }

        /**
         * 弹层在 show 之后才挂载，等一帧再处理；
         * 打开瞬间页面可能还在回流（例如上方内容换行），先按最新位置重算一次，避免锚点停在旧坐标上。
         */
		watch(() => props.visible,show => show && fetchUpdate(), { flush: 'post' })
        async function fetchUpdate() {
            await nextTick()
            await new Promise(resolve => requestAnimationFrame(resolve))
            instance.value?.syncPosition?.()
            return fetchOffset()
        }

        /**节点判断过滤**/
        function fetchColumnCheck(vnode: Array<Omix>, names: Array<string>) {
            return vnode.filter(node => {
                return isObject<Omix>(node.type) ? names.includes(node.type.name) : false
            })
        }

        /**子节点分类**/
        function fetchColumnTransaction(vnode: Array<Omix>) {
            return {
                vnode,
                trigger: fetchColumnCheck(vnode, ['CommonBaseTriggerPopover']),
                content: fetchColumnCheck(vnode, ['CommonBaseContentPopover'])
            }
        }

        return () => {
            const { trigger, content } = fetchColumnTransaction((slots.default?.() ?? []) as Array<Omix>)
            /**trigger 由 naive 定位，这里只能给单个节点；开关和点外部都交给 naive 的 trigger="click"**/
            const element = slots.trigger ? () => slots.trigger?.(instance) : trigger.length > 0 ? () => trigger[0] : undefined
            const contenter = content.length > 0 ? () => content[0] : () => slots.default?.()

            return (
                <n-popover
                    ref={instance}
                    placement={props.placement}
                    trigger={props.trigger}
                    show={props.visible}
                    content-class={marker}
                    onClickoutside={props.onClickoutside}
                    onUpdate:show={(show: boolean) => emit('update:visible', show)}
                >
                    {{ trigger: element, default: contenter }}
                </n-popover>
            )
        }
    }
})
</script>
