<script lang="tsx">
import { defineComponent } from 'vue'
import { SendAltFilled, Settings, Timer, Lightning } from '@vicons/carbon'
import { useFormService, useSelectService } from '@/hooks'
import { moment } from '@/utils'
import * as Service from '@/api'

export default defineComponent({
    name: 'WebSmsSender',
    setup() {
        /**已激活的应用账号**/
        const appOptions = useSelectService(() => Service.httpBaseSmsSelectMineApp({ status: 'active' }), {
            immediate: true
        })
        /**已校验的号码文件**/
        const fileOptions = useSelectService(() => Service.httpBaseSmsSelectMineFile({ status: 'validated' }), {
            immediate: true
        })
        const { formState, formRef, state, setState, setForm, fetchReste, fetchValidater } = useFormService({
            formState: {
                type: 'common',
                /**应用ID**/
                appId: undefined,
                /**应用主键ID**/
                appKeyId: undefined,
                /**任务名称**/
                taskName: undefined,
                /**任务创建来源**/
                source: 'web',
                /**接收号码类型：手动输入-manual、上传文件-upload、号码文件-folder**/
                fileType: 'manual',
                /**手动输入号码**/
                fileContent: undefined,
                /**号码文件ID列表**/
                fileKeys: ['o8eeDwfyKpDF8Fp1', 'Ko6A9i9dUUL7dehC', '4d49b8dc-d8f3-4dcb-9dce-d413217146d7'],
                /**短信内容**/
                content: undefined,
                /**模板ID**/
                templateId: undefined,
                /**发送模式：立即发送-immediate、定时发送-awaiting**/
                planType: 'immediate',
                /**时区**/
                timeZone: '',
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
                            <common-base-element is-white is-border class="w-320 p-16 b-rd-6 overflow-hidden">
                                <web-sms-send-header class="p-be-16" component={<Settings />}>
                                    基础配置
                                </web-sms-send-header>
                                <form-base-column
                                    label="应用账号"
                                    path="appId"
                                    rule={{ required: true, trigger: 'blur', message: '请选择应用账号' }}
                                >
                                    <form-base-select
                                        filterable
                                        value-field="appId"
                                        label-field="appName"
                                        placeholder="请选择应用账号"
                                        loading={appOptions.loading.value}
                                        options={appOptions.dataSource.value}
                                        v-model:value={formState.value.appId}
                                    ></form-base-select>
                                </form-base-column>
                                <form-base-column
                                    label="任务名称"
                                    path="taskName"
                                    rule={{ required: true, trigger: 'blur', message: '请输入任务名称' }}
                                >
                                    <form-base-input
                                        maxlength={128}
                                        autosize={{ minRows: 1, maxRows: 3 }}
                                        type="textarea"
                                        placeholder="请输入任务名称"
                                        v-model:value={formState.value.taskName}
                                    ></form-base-input>
                                </form-base-column>
                                <form-base-column
                                    required
                                    label="发送时间"
                                    path="planType"
                                    //rule={{ required: true, trigger: 'blur', message: '请输入任务名称' }}
                                >
                                    <div class="flex flex-col flex-1 gap-10 overflow-hidden">
                                        <form-base-chunk-segment
                                            class="max-w-286"
                                            tab-class="line-height-26"
                                            v-model:value={formState.value.planType}
                                        >
                                            <n-tab name="immediate">
                                                <common-base-icon size={18} component={<Lightning />} />
                                                <span class="p-is-5">立即发送</span>
                                            </n-tab>
                                            <n-tab name="awaiting">
                                                <common-base-icon size={18} component={<Timer />} />
                                                <span class="p-is-5">定时发送</span>
                                            </n-tab>
                                        </form-base-chunk-segment>
                                        {['awaiting'].includes(formState.value.planType) && (
                                            <form-base-date-picker
                                                type="datetime"
                                                clearable={false}
                                                placement="left-start"
                                                placeholder="请选择生效时间"
                                                format="yyyy-MM-dd HH:mm:ss"
                                                value-format="yyyy-MM-dd HH:mm:ss"
                                                disabled={state.disabled}
                                                time-picker-props={{ format: 'HH:mm:ss' }}
                                                v-model:formatted-value={formState.value.planTime}
                                                is-date-disabled={(time: number) => moment(time).isBefore(moment(), 'day')}
                                            />
                                        )}
                                    </div>
                                </form-base-column>
                            </common-base-element>
                            <div class="flex flex-col flex-1 gap-6 overflow-hidden">
                                <div class="send-center grid-cols-2 flex-1 gap-6 overflow-hidden">
                                    <web-sms-send-receive
                                        v-model:formState={formState.value}
                                        file-options={fileOptions.dataSource.value}
                                    ></web-sms-send-receive>
                                    <common-base-element is-white is-border>
                                        3
                                    </common-base-element>
                                </div>
                                <common-base-element is-white is-border class="h-240">
                                    3
                                </common-base-element>
                            </div>
                        </form-base-container>
                        <common-base-element class="check-wrapper w-360 p-0">预览</common-base-element>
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
