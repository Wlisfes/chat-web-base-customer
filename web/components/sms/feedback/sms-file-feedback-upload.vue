<script lang="tsx">
import { defineComponent } from 'vue'
import { fetchNotifyService } from '@/plugins'
import { useFormService } from '@/hooks'
import { fetchContentDispositionFileName, fetchDownloadFile } from '@/utils'
import * as Service from '@/api'

export default defineComponent({
    name: 'SmsFileFeedbackUpload',
    emits: ['close', 'submit'],
    props: {
        /**标题**/
        title: { type: String, required: true }
    },
    setup(props, { emit }) {
        const { formState, formRef, state, setState, fetchValidater } = useFormService({
            initialize: false,
            formState: {
                /**号码文件**/
                list: [] as Array<Omix>
            },
            rules: {
                list: { required: true, type: 'array', min: 1, message: '请选择号码文件', trigger: ['change'] }
            }
        })

        /** 下载号码文件模板。文件由短信服务生成，第一列填写号码。 */
        async function downloadTemplate(event: MouseEvent, mouse: Omix) {
            return await mouse.done({ loading: true, disabled: true }).then(async () => {
                try {
                    return await Service.httpBaseSmsDownloadMineFileTemplate().then(response => {
                        return fetchDownloadFile(
                            response.data,
                            fetchContentDispositionFileName(response.headers?.['content-disposition'], '号码文件模板.xlsx')
                        )
                    })
                } catch (err) {
                    return await fetchNotifyService({ type: 'error', title: err.message || '模板下载失败' })
                } finally {
                    return await mouse.done({ loading: false, disabled: false })
                }
            })
        }

        /** 确定后先校验，再上传当前文件。服务端解析并写入 Garage。 */
        async function fetchSubmit() {
            return await fetchValidater().then(async error => {
                if (error) {
                    return await setState({ loading: false, disabled: false })
                }
                try {
                    const formData = new FormData()
                    formData.append('file', formState.value.list[0].file)
                    await Service.httpBaseSmsUploadMineFile(formData)
                    return await setState({ visible: false }).then(async () => {
                        await emit('submit', { done: setState })
                        return await fetchNotifyService({ title: '号码文件已上传' })
                    })
                } catch (err) {
                    return await setState({ loading: false, disabled: false }).then(async () => {
                        return await fetchNotifyService({ type: 'error', title: err.message || '号码文件上传失败' })
                    })
                }
            })
        }

        return () => (
            <common-dialog-provider
                title={props.title}
                width={640}
                submit="上传"
                v-model:visible={state.visible}
                v-model:loading={state.loading}
                v-model:initialize={state.initialize}
                onSubmit={fetchSubmit}
                onCancel={() => setState({ visible: false })}
                onClose={() => emit('close', { done: setState })}
            >
                <form-base-container
                    size="medium"
                    ref={formRef}
                    model={formState.value}
                    rules={state.rules}
                    disabled={state.loading}
                    require-mark-placement="left"
                >
                    <form-base-column path="list" show-label={false}>
                        <common-base-element class="flex flex-col flex-1 gap-y-10">
                            <common-base-alert-wrapper class="p-inline-10 p-block-5" type="warning" bordered>
                                <common-base-element class="h-30 flex items-center justify-between">
                                    <div class="flex items-center gap-x-10">
                                        <common-base-button
                                            text
                                            icon-size={24}
                                            type="warning"
                                            icon="nest-state-warning"
                                        ></common-base-button>
                                        <n-text depth="3">请先下载模板，在第一列填写号码后再上传。</n-text>
                                    </div>
                                    <common-base-button text type="primary" disabled={state.loading} onClick={downloadTemplate}>
                                        下载模板
                                    </common-base-button>
                                </common-base-element>
                            </common-base-alert-wrapper>
                            <common-base-dragger-uploader
                                v-model:list={formState.value.list}
                                loading={state.loading}
                                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                max-bytes={20 * 1024 * 1024}
                                accept-message="请使用号码文件模板上传"
                                size-message="文件不能超过 20MB"
                            >
                                <n-text depth="3" class="text-14">
                                    只支持号码文件模板，单文件不超过 20MB。请不要上传敏感数据，比如银行卡号和密码
                                </n-text>
                            </common-base-dragger-uploader>
                        </common-base-element>
                    </form-base-column>
                </form-base-container>
            </common-dialog-provider>
        )
    }
})
</script>
