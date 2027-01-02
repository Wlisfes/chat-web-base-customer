<script lang="tsx">
import { defineComponent } from 'vue'
import { useFormService, useSelectService, useChunkService } from '@/hooks'
import { SendAltFilled, Settings, Timer, Lightning } from '@vicons/carbon'
import { moment } from '@/utils'
import * as Service from '@/api'

export default defineComponent({
    name: 'WebSmsSender',
    setup() {
        /**短信枚举**/
        const { chunkOptions } = useChunkService(() => Service.httpBaseSmsAppEnums(), {
            immediate: true
        })
        /**应用账号**/
        const appOptions = useSelectService(() => Service.httpBaseSmsSelectMineApp(), {
            immediate: true
        })
        /**号码文件**/
        const fileOptions = useSelectService(() => Service.httpBaseSmsSelectMineFile(), {
            immediate: true
        })
        /**短信模板**/
        const templateOptions = useSelectService(() => Service.httpBaseSmsSelectMineTemplate(), {
            immediate: true
        })
        const { formState, formRef, state, setState, setForm, fetchReste, fetchValidater } = useFormService({
            formState: {
                /**任务类型：手动输入-manual、上传文件-upload、号码文件-folder**/
                tsakType: '',
                /**应用ID**/
                appId: undefined,
                /**应用主键ID**/
                appKeyId: undefined,
                /**任务名称**/
                taskName: undefined,
                /**接收号码类型：手动输入-manual、上传文件-upload、号码文件-folder**/
                fileType: 'manual',
                /**手动输入号码**/
                fileContent: undefined,
                /**号码文件ID列表**/
                fileKeys: [],
                /**短信类型：自定义短信-customize、模板短信-template**/
                contentType: 'customize',
                /**text内容**/
                textContent: undefined,
                /**html内容**/
                htmlContent: undefined,
                /**模板主键**/
                templateId: undefined,
                /**发送模式：立即发送-immediate、定时发送-awaiting**/
                planType: 'immediate',
                /**时区**/
                timeZone: '8',
                /**发送时间**/
                planTime: undefined
            }
        })

        async function fetchSubmit() {
            return await fetchValidater().then(async (error: boolean) => {
                if (error) {
                    return await setState({ loading: false, disabled: false })
                }
            })
        }

        return () => (
            <web-sms-send-container class="flex flex-col overflow-hidden">
                <common-base-header is-white title="创建任务" class="p-inline-20 p-block-16 gap-x-16">
                    <form-base-chunk-segment v-model:value={formState.value.type}>
                        <n-tab name="common">常规短信</n-tab>
                        <n-tab name="marketing">营销短信</n-tab>
                    </form-base-chunk-segment>
                </common-base-header>
                <common-base-wrapper>
                    <common-base-element is-white is-border class="send-wrapper flex flex-1 p-16 gap-16 overflow-hidden">
                        <form-base-container
                            class="form-base-sender flex flex-1 p-6 gap-6 overflow-hidden"
                            size="medium"
                            ref={formRef}
                            model={formState.value}
                            rules={state.rules}
                            disabled={state.loading}
                            require-mark-placement="left"
                        >
                            <web-sms-send-sider v-model:formState={formState.value} app-options={appOptions}></web-sms-send-sider>
                            <div class="send-wrapper grid-cols-2 flex-1 gap-6 overflow-hidden">
                                <web-sms-send-receive
                                    v-model:formState={formState.value}
                                    file-options={fileOptions.dataSource.value}
                                ></web-sms-send-receive>
                                <web-sms-send-wrapper
                                    set-form={setForm}
                                    v-model:formState={formState.value}
                                    template-options={templateOptions.dataSource.value}
                                ></web-sms-send-wrapper>
                            </div>
                        </form-base-container>
                        <common-base-element class="check-wrapper w-300 p-0">预览</common-base-element>
                    </common-base-element>
                    <common-base-element is-white class="flex justify-center p-inline-20 p-block-16">
                        <common-base-button class="min-w-160" type="primary" size="large" icon={SendAltFilled} onClick={fetchSubmit}>
                            发送短信
                        </common-base-button>
                    </common-base-element>
                </common-base-wrapper>
            </web-sms-send-container>
        )
    }
})
</script>

<style lang="scss" scoped>
.n-form.form-base-sender {
    position: relative;
    border-radius: 8px;
    transition: background-color 0.3s var(--n-bezier);
    background-color: var(--common-body-bg-color);
}
</style>
