<script lang="tsx">
import { computed, defineComponent, watch, onMounted, PropType, Fragment } from 'vue'
import { useVModels, useCurrentElement, useElementSize } from '@vueuse/core'

export default defineComponent({
    name: 'CommonDatabaseTableVisibility',
    emits: ['update:data', 'update:width'],
    props: {
        /**列设置**/
        showSettings: { type: Boolean, default: false },
        /**自定义宽度**/
        width: { type: Number, default: 48 },
        /**表数据列表**/
        data: { type: Array as PropType<Array<Omix>>, default: () => [] }
    },
    setup(props, { emit, slots }) {
        const { data, width } = useVModels(props, emit)
        const current = useCurrentElement<HTMLElement>()
        const element = useElementSize(current)
        /**无数据时也渲染一行，让骨架屏阶段就能量出操作列宽度**/
        const measureRows = computed(() => (data.value.length > 0 ? data.value : [{ keyId: 0 }]))

        /**挂载时同步量一次：getBoundingClientRect 强制布局，首帧绘制前就能拿到真实按钮组宽度**/
        onMounted(() => {
            const rectWidth = current.value?.getBoundingClientRect().width
            if (rectWidth) fetchApplyWidth(rectWidth)
        })
        watch(() => element.width.value, fetchCurrentWatcher, { immediate: true })
        function fetchCurrentWatcher() {
            /**元素未完成首次布局时量到 0，回写会把首帧稳定宽度冲掉造成跳变，跳过**/
            if (!element.width.value) return
            fetchApplyWidth(element.width.value)
        }
        function fetchApplyWidth(value: number) {
            const next = Math.max(86, Math.ceil(value + 16))
            /**1px 内的亚像素/字体加载抖动不回写，避免列宽反复微跳**/
            if (Math.abs(next - width.value) <= 1) return
            width.value = next
        }

        return () => (
            <div class="absolute top-200% w-max common-database-table-visibility" style={{ visibility: 'hidden' }}>
                <Fragment>
                    {measureRows.value.map(item => (
                        // 每行插槽独立包裹测量，避免 Fragment 返回的文本或组件在隐藏层中横向拼接
                        <div class="w-max">{slots.default ? slots.default(item) : null}</div>
                    ))}
                </Fragment>
            </div>
        )
    }
})
</script>
