<script lang="tsx">
import { defineComponent, ref, computed, Fragment, PropType, CSSProperties } from 'vue'
import { useVModels } from '@vueuse/core'
import { isObject } from '@/utils'
import { FormInst } from 'naive-ui'

export default defineComponent({
    name: 'CommonDatabaseSearch',
    emits: ['update:loading', '-update:loading', 'update:initialize', '-update:initialize', 'update:formState', '-update:formState'],
    props: {
        /**开启loading**/
        loading: { type: Boolean, default: false },
        /**初始化状态**/
        initialize: { type: Boolean, default: false },
        /**是否展示标签**/
        showLabel: { type: Boolean, default: false },
        /**表单节点样式**/
        formClass: { type: String, default: '' },
        /**表单item最新宽度**/
        formMinmax: { type: Number, default: 200 },
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) },
        /**文案描述宽度**/
        labelWidth: { type: Number, default: 80 }
    },
    setup(props, { emit, expose, slots }) {
        const formOptions = ref<Omix>({})
        const formRef = ref({} as Omix<FormInst>)
        const { loading, initialize, formState } = useVModels(props, emit)
        const styled = computed<CSSProperties>(() => ({
            gap: '10px',
            display: 'grid',
            'grid-auto-flow': 'row dense',
            '--n-form-minmax': `${props.formMinmax}px`,
            'grid-template-columns': 'repeat(auto-fill, minmax(min(100%, var(--n-form-minmax, 200px)), 1fr))'
        }))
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
                headers: fetchColumnCheck(vnode, ['CommonBaseHeader']),
                columns: fetchColumnCheck(vnode, ['CommonDatabaseSearchColumn'])
            }
        }

        /**导出配置**/
        expose(formOptions.value)

        return () => {
            const { headers, columns } = fetchColumnTransaction((slots.default?.() ?? []) as Array<Omix>)

            return (
                <common-base-element class="common-database-search flex flex-col relative overflow-hidden">
                    {headers.length > 0 && <Fragment>{headers}</Fragment>}
                    {columns.length > 0 && (
                        <form-base-container
                            ref={formRef}
                            style={styled.value}
                            class="common-database-formstate"
                            label-placement="left"
                            model={formState.value}
                            show-label={props.showLabel}
                            label-width={props.labelWidth}
                        >
                            <Fragment>{columns}</Fragment>
                        </form-base-container>
                    )}
                </common-base-element>
            )
        }
    }
})
</script>

<style lang="scss" scoped>
.common-database-formstate {
    gap: 10px;
    display: grid;
    grid-auto-flow: row dense;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--n-form-minmax, 200)), 1fr));
    &.formstate-collapse :deep(.common-database-search-column.grid-col-span-2) {
        grid-column: span 1 / span 1 !important;
    }
}
</style>
