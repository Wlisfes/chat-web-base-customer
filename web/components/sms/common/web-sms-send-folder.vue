<script lang="tsx">
import { defineComponent, computed, PropType } from 'vue'
import { useVModels } from '@vueuse/core'

export default defineComponent({
    name: 'WebSmsSendFolder',
    emits: ['update:formState'],
    props: {
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) },
        /**号码文件下拉**/
        fileOptions: { type: Array as PropType<Array<Omix>>, default: () => [] }
    },
    setup(props, { emit }) {
        const { formState } = useVModels(props, emit)
        /**选中附件信息**/
        const items = computed(() => props.fileOptions.filter(e => formState.value.fileKeys.includes(e.fileId)))
        /**选中号码文件统计：文件数、准备就绪号码数、无效与重复号码数**/
        const summary = computed(() => {
            const fileCount = items.value.length
            const valid = items.value.reduce((total, item) => total + Number(item.validCount ?? item.totalCount ?? 0), 0)
            const invalid = items.value.reduce((total, item) => total + Number(item.invalidCount ?? 0), 0)
            const duplicate = items.value.reduce((total, item) => total + Number(item.duplicateCount ?? 0), 0)
            return { fileCount, valid, invalid, duplicate }
        })

        function fetchDelete(item: Omix) {
            return (formState.value.fileKeys = formState.value.fileKeys.filter((fileId: string) => {
                return fileId !== item.fileId
            }))
        }

        return () => (
            <div class="web-sms-send-folder flex flex-col flex-1 overflow-hidden">
                <div class="p-16 overflow-hidden">
                    <form-base-select
                        multiple
                        clearable
                        filterable
                        value-field="fileId"
                        label-field="fileName"
                        placeholder="请选择号码文件"
                        options={props.fileOptions}
                        v-model:value={formState.value.fileKeys}
                        render-tag={({ option, handleClose }: { option: Omix; handleClose: Function }) => (
                            <n-tag class="p-bs-6 p-be-6" closable on-close={handleClose}>
                                {option.fileName}
                            </n-tag>
                        )}
                        render-label={(data: Omix) => (
                            <div class="flex items-center gap-x-10 overflow-hidden">
                                <span class="w-140">{`${data.totalCount}个号码`}</span>
                                <span class="flex-1 overflow-hidden">{data.fileName}</span>
                            </div>
                        )}
                    ></form-base-select>
                </div>
                <div class="flex flex-col gap-y-8 overflow-hidden">
                    <common-base-scrollbar className="p-inline-16">
                        <div class="flex flex-col gap-y-8 overflow-hidden">
                            {items.value.map((item, index) => (
                                <common-base-button full tertiary key={item.fileId} class="h-36 p-inline-7">
                                    <common-base-chunk type="blue" class="p-0 w-24 flex justify-center">
                                        {index + 1}
                                    </common-base-chunk>
                                    <div class="flex flex-1 gap-x-10 items-center text-left m-is-10 m-ie-20 overflow-hidden">
                                        <n-ellipsis>{item.fileName}</n-ellipsis>
                                        <common-base-chunk round type="success">
                                            {item.totalCount}
                                        </common-base-chunk>
                                    </div>
                                    <common-base-button
                                        tertiary
                                        icon-size={16}
                                        type="error"
                                        class="w-22 h-22 p-0"
                                        icon="nest-close"
                                        onClick={() => fetchDelete(item)}
                                    ></common-base-button>
                                </common-base-button>
                            ))}
                        </div>
                    </common-base-scrollbar>
                    {summary.value.fileCount > 0 && (
                        <n-text depth="3" class="text-12 line-height-12 select-none p-inline-16">
                            已选 {summary.value.fileCount} 个号码文件，共 {summary.value.valid} 个号码准备就绪
                            {summary.value.invalid > 0 ? `，${summary.value.invalid} 个无效` : ''}
                            {summary.value.duplicate > 0 ? `，${summary.value.duplicate} 个重复` : ''}
                        </n-text>
                    )}
                </div>
            </div>
        )
    }
})
</script>
