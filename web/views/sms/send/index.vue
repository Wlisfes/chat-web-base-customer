<script lang="tsx">
import { defineComponent } from 'vue'
import { SendAltFilled, Settings } from '@vicons/carbon'
import { useFormService } from '@/hooks'

export default defineComponent({
    name: 'WebSmsSender',
    setup() {
        const { formState, formRef, state, setState, setForm, fetchReste, fetchValidater } = useFormService({
            formState: {
                type: 'common',
                /**应用主键ID**/
                appKeyId: undefined,
                /**任务名称**/
                taskName: undefined,
                /**任务创建来源**/
                source: 'web',
                /**短信内容**/
                content: undefined,
                /**模板ID**/
                templateId: undefined,
                /**发送模式**/
                planType: undefined,
                /**发送时间**/
                planTime: undefined,
                /**号码文件**/
                fileKey: undefined
            },
            rules: {}
        })

        return () => (
            <common-base-element class="flex flex-col absolute inset-0 overflow-hidden">
                <common-base-header is-white title="创建任务" class="p-inline-20 p-block-16 gap-x-16">
                    <form-base-chunk-segment v-model:value={formState.value.type}>
                        <n-tab name="common">常规短信</n-tab>
                        <n-tab name="marketing">营销短信</n-tab>
                    </form-base-chunk-segment>
                </common-base-header>
                <common-base-wrapper>
                    <common-base-element is-white is-border class="flex flex-1 p-16 overflow-hidden">
                        <form-base-container
                            class="form-base-sender flex flex-1 p-6 gap-6 overflow-hidden"
                            size="medium"
                            ref={formRef}
                            model={formState.value}
                            rules={state.rules}
                            disabled={state.loading}
                            require-mark-placement="left"
                        >
                            <common-base-element is-white class="w-320 p-16 b-rd-6 overflow-hidden">
                                <div class="flex items-center gap-x-10 p-be-16 overflow-hidden">
                                    <n-icon-wrapper size={32} border-radius={6}>
                                        <common-base-icon size={20} component={<Settings />} />
                                    </n-icon-wrapper>
                                    <n-h3 class="m-0!">基础配置</n-h3>
                                </div>
                                <form-base-column label="应用账号" path="appKeyId">
                                    <form-base-select
                                        filterable
                                        placeholder="请选择应用账号"
                                        //options={chunkOptions.value.typeOptions}
                                        v-model:value={formState.value.appKeyId}
                                    ></form-base-select>
                                </form-base-column>
                                <form-base-column label="任务名称" path="taskName">
                                    <form-base-input
                                        maxlength={128}
                                        autosize={{ minRows: 1, maxRows: 3 }}
                                        type="textarea"
                                        placeholder="请输入任务名称"
                                        v-model:value={formState.value.taskName}
                                    ></form-base-input>
                                </form-base-column>
                            </common-base-element>
                            <div class="flex flex-col flex-1 gap-6 overflow-hidden">
                                <div class="grid-cols-2 flex-1 gap-6 overflow-hidden">
                                    <common-base-element is-white>2</common-base-element>
                                    <common-base-element is-white>3</common-base-element>
                                </div>
                                <common-base-element is-white class="h-200">
                                    3
                                </common-base-element>
                            </div>
                        </form-base-container>
                        <common-base-element class="w-320 p-0">预览</common-base-element>
                    </common-base-element>
                    {/* <div class="flex flex-1 p-16 gap-x-16 overflow-hidden">
                        <common-base-element is-white is-border class="flex-1 overflow-hidden">
                            <form-base-container
                                class="w-full h-full flex overflow-hidden"
                                size="medium"
                                ref={formRef}
                                model={formState.value}
                                rules={state.rules}
                                disabled={state.loading}
                                require-mark-placement="left"
                            >
                                <common-base-element class="w-280 p-16">
                                    <form-base-column label="应用账号" path="type">
                                        <form-base-select
                                            filterable
                                            placeholder="请选择应用账号"
                                            //options={chunkOptions.value.typeOptions}
                                            v-model:value={formState.value.type}
                                        ></form-base-select>
                                    </form-base-column>
                                </common-base-element>
                                <common-base-element class="flex-1 overflow-hidden"></common-base-element>
                            </form-base-container>
                        </common-base-element>
                        <common-base-element is-white is-border class="w-320"></common-base-element>
                    </div> */}
                    <common-base-element is-white class="flex justify-center p-inline-20 p-block-16">
                        <common-base-button class="min-w-160" type="primary" size="large" icon={SendAltFilled}>
                            发送短信
                        </common-base-button>
                    </common-base-element>
                </common-base-wrapper>
            </common-base-element>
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
