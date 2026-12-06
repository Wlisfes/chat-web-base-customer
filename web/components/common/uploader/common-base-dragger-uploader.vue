<script lang="tsx">
import { defineComponent, PropType } from 'vue'
import { CloudUpload } from '@vicons/carbon'
import { UploadFileInfo } from 'naive-ui'
import { fetchNotifyService } from '@/plugins'
import { useVModels } from '@vueuse/core'

export default defineComponent({
    name: 'CommonBaseDraggerUploader',
    inheritAttrs: false,
    emits: ['update:list', 'update:loading'],
    props: {
        /**已选文件列表。 */
        list: { type: Array as PropType<Array<UploadFileInfo>>, default: () => [] },
        /**上传中。 */
        loading: { type: Boolean, default: false },
        /**允许选择的文件类型。 */
        accept: { type: String, default: undefined },
        /**最多选择几个文件。 */
        max: { type: Number, default: 1 },
        /**单个文件大小上限，单位字节。不传则不限制。 */
        maxBytes: { type: Number, default: undefined },
        /**格式不符时的提示。 */
        acceptMessage: { type: String, default: '文件格式不正确' },
        /**超过大小上限时的提示。 */
        sizeMessage: { type: String, default: '文件超过大小限制' }
    },
    setup(props, { emit, attrs, slots }) {
        const { list, loading } = useVModels(props, emit)

        /** 文件名是否落在 accept 里。accept 为空时不限制。 */
        function matchesAccept(file: File) {
            if (!props.accept) {
                return true
            }
            const name = file.name.toLowerCase()
            const type = file.type.toLowerCase()
            return props.accept
                .split(',')
                .map(item => item.trim().toLowerCase())
                .filter(Boolean)
                .some(item => {
                    if (item.startsWith('.')) {
                        return name.endsWith(item)
                    }
                    if (item.endsWith('/*')) {
                        return type.startsWith(item.slice(0, -1))
                    }
                    return type === item
                })
        }

        /** 拦截不符合格式或超过大小的文件，不写入表单。 */
        function beforeUpload(data: { file: UploadFileInfo }) {
            const file = data.file.file
            if (!file) {
                return false
            }
            if (!matchesAccept(file)) {
                void fetchNotifyService({ type: 'error', title: props.acceptMessage })
                return false
            }
            if (props.maxBytes && file.size > props.maxBytes) {
                void fetchNotifyService({ type: 'error', title: props.sizeMessage })
                return false
            }
            return true
        }

        /** 文件列表变化后写回绑定值。 */
        function updateFileList(fileList: Array<UploadFileInfo>) {
            list.value = fileList
        }

        return () => (
            <n-upload
                {...attrs}
                accept={props.accept}
                max={props.max}
                file-list={list.value}
                default-upload={false}
                disabled={loading.value}
                on-before-upload={beforeUpload}
                on-update:file-list={updateFileList}
            >
                <n-upload-dragger>
                    <common-base-element class="flex flex-col items-center justify-center gap-y-8 overflow-hidden">
                        <n-icon size={48} depth={3}>
                            <CloudUpload />
                        </n-icon>
                        <n-text depth="1" class="text-16">
                            点击或者拖动文件到该区域来上传
                        </n-text>
                        {slots.default && slots.default()}
                    </common-base-element>
                </n-upload-dragger>
            </n-upload>
        )
    }
})
</script>
