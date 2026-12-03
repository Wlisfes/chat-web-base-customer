<script lang="tsx">
import { defineComponent, ref, computed, nextTick, Fragment, PropType, Comment, CSSProperties } from 'vue'
import { Search, DownToBottom, UpToTop } from '@vicons/carbon'
import { useVModels } from '@vueuse/core'
import { isObject } from '@/utils'
import { FormInst } from 'naive-ui'

export default defineComponent({
    name: 'CommonDatabaseSearch',
    emits: [
        'update:when',
        'update:loading',
        'update:initialize',
        'update:formState',
        'update:database',
        '-update:database',
        '-submit',
        '-restore'
    ],
    props: {
        /**操作功能**/
        function: { type: Array as PropType<Array<'search' | 'restore' | 'collapse' | 'deploy' | 'abstract'>>, default: () => [] },
        /**折叠收缩配置**/
        when: { type: Boolean, default: true },
        /**开启loading**/
        loading: { type: Boolean, default: false },
        /**初始化状态**/
        initialize: { type: Boolean, default: false },
        /**是否展示标签**/
        showLabel: { type: Boolean, default: false },
        /**表单节点样式**/
        formClass: { type: String, default: '' },
        /**表单item最新宽度**/
        formMinmax: { type: Number, default: 240 },
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) },
        /**文案描述宽度**/
        labelWidth: { type: Number, default: 80 },
        /**页头标题。默认保持短信模板页原文。**/
        title: { type: String, default: '短信模板' },
        /**页头说明。默认保持短信模板页原文。**/
        document: { type: String, default: '未通过审核的模板不能用于发送短信' },
        /**搜索栏字段自定义排版规则**/
        database: { type: Array as PropType<Array<Omix>>, default: () => [] }
    },
    setup(props, { emit, expose, slots }) {
        const formOptions = ref<Omix>({})
        const formRef = ref({} as Omix<FormInst>)
        const { when, loading, initialize, formState, database } = useVModels(props, emit)
        const styled = computed<CSSProperties>(() => ({
            gap: '10px',
            display: 'grid',
            'grid-auto-flow': 'row dense',
            '--n-form-minmax': `${props.formMinmax}px`,
            'grid-template-columns': 'repeat(auto-fill, minmax(min(100%, var(--n-form-minmax, 240px)), 1fr))'
        }))
        /**展开、收起**/
        async function fetchClickUpdate() {
            return await nextTick(() => (when.value = !when.value))
        }
        /**节点判断过滤**/
        function fetchColumnCheck(vnode: Array<Omix>, names: Array<string>) {
            return vnode.filter(node => {
                return isObject<Omix>(node.type) ? names.includes(node.type.name) : false
            })
        }
        /**把排版规则写回列节点，并按 database 顺序排列；未挂载 vnode 只能通过 props 接收显隐**/
        function fetchColumnCheckForms<T extends Omix>(vnode: Array<T>): Array<T> {
            const columns = vnode.map(node => {
                node.props = node.props ?? {}
                node.props.database = database.value
                return node
            })
            return columns.sort((a, b) => {
                const aIndex = database.value.findIndex(item => item.prop === (a.prop ?? a.props?.prop))
                const bIndex = database.value.findIndex(item => item.prop === (b.prop ?? b.props?.prop))
                return (aIndex === -1 ? Infinity : aIndex) - (bIndex === -1 ? Infinity : bIndex)
            })
        }
        /**操作功能节点判断过滤：只去掉条件渲染为假时产生的注释节点；组件最终是否渲染出内容由 DOM :empty 判断**/
        function fetchColumnCheckFunctions<T extends Omix>(vnode: Array<T>): Array<T> {
            if (isObject<Omix>(vnode[0]?.props) && vnode[0]?.props.abstract) {
                return (vnode[0]?.children?.default?.() ?? []).flat(1).filter((node: Omix) => node.type !== Comment)
            }
            return vnode
        }
        /**子节点分类**/
        function fetchColumnTransaction(vnode: Array<Omix>) {
            return {
                vnode,
                columns: fetchColumnCheckForms(fetchColumnCheck(vnode, ['CommonDatabaseSearchColumn'])),
                functions: fetchColumnCheckFunctions(fetchColumnCheck(vnode, ['CommonDatabaseSearchFunction']))
            }
        }

        /**导出配置**/
        expose(formOptions.value)

        return () => {
            const { columns, functions } = fetchColumnTransaction((slots.default?.() ?? []) as Array<Omix>)

            return (
                <common-base-element is-white class="common-database-search flex flex-col relative overflow-hidden">
                    <common-base-header
                        title={props.title}
                        document={props.document}
                        class-name="flex gap-x-10 m-be-auto"
                        class="justify-between p-inline-20 p-bs-16"
                    >
                        {functions}
                        {props.function.includes('search') && (
                            <common-base-button
                                class="min-w-80"
                                type="primary"
                                icon={Search}
                                secondary={initialize.value || loading.value ? false : true}
                                loading={initialize.value || loading.value}
                                disabled={loading.value || initialize.value}
                                onClick={(e: MouseEvent) => emit('-submit', formState.value)}
                            >
                                查询
                            </common-base-button>
                        )}
                        {props.function.includes('restore') && columns.length > 0 && (
                            <common-base-button class="min-w-80" disabled={initialize.value} onClick={() => emit('-restore')}>
                                重置
                            </common-base-button>
                        )}
                        {props.function.includes('collapse') && columns.length > 0 && (
                            <common-base-button
                                class="min-w-80"
                                icon={when.value ? UpToTop : DownToBottom}
                                disabled={initialize.value}
                                onClick={fetchClickUpdate}
                            >
                                {when.value ? '收起' : '展开'}
                            </common-base-button>
                        )}
                        {props.function.includes('deploy') && columns.length > 0 && (
                            <common-database-search-settings
                                columns={columns}
                                initialize={initialize.value}
                                v-model:database={database.value}
                                on-update:database={(...args: Array<any>) => emit('-update:database', ...args)}
                            ></common-database-search-settings>
                        )}
                    </common-base-header>
                    {columns.length > 0 && (
                        <common-base-collapse v-model:when={when.value}>
                            <form-base-container
                                ref={formRef}
                                style={styled.value}
                                class={`common-database-formstate ${props.formClass}`}
                                label-placement="left"
                                model={formState.value}
                                show-label={props.showLabel}
                                label-width={props.labelWidth}
                            >
                                <Fragment>{columns}</Fragment>
                            </form-base-container>
                        </common-base-collapse>
                    )}
                </common-base-element>
            )
        }
    }
})
</script>

<style lang="scss" scoped>
.common-database-formstate {
    position: relative;
    &.formstate-collapse :deep(.common-database-search-column.grid-col-span-2) {
        grid-column: span 1 / span 1 !important;
    }
}
</style>
