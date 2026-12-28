<script lang="tsx">
import { defineComponent, PropType } from 'vue'
import { Settings, Timer, Lightning } from '@vicons/carbon'
import { useVModels } from '@vueuse/core'
import { moment } from '@/utils'

export default defineComponent({
    name: 'WebSmsSendSider',
    emits: ['update:formState', '-change:value'],
    props: {
        /**表单对象**/
        formState: { type: Object as PropType<Omix>, default: () => ({}) },
        /**应用对象配置**/
        appOptions: { type: Object as PropType<Omix>, default: () => ({}) }
    },
    setup(props, { emit }) {
        const { formState } = useVModels(props, emit)

        return () => (
            <common-base-element is-white is-border class="w-300 p-16 b-rd-6 overflow-hidden">
                <web-sms-send-header class="p-be-16" component={<Settings />}>
                    基础配置
                </web-sms-send-header>
                <form-base-column label="应用账号" path="appId" rule={{ required: true, trigger: 'blur', message: '请选择应用账号' }}>
                    <form-base-select
                        filterable
                        value-field="appId"
                        label-field="appName"
                        placeholder="请选择应用账号"
                        loading={props.appOptions.loading.value}
                        options={props.appOptions.dataSource.value}
                        v-model:value={formState.value.appId}
                    ></form-base-select>
                </form-base-column>
                <form-base-column label="任务名称" path="taskName" rule={{ required: true, trigger: 'blur', message: '请输入任务名称' }}>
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
                        <form-base-chunk-segment class="max-w-286" tab-class="line-height-26" v-model:value={formState.value.planType}>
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
                                //disabled={state.disabled}
                                time-picker-props={{ format: 'HH:mm:ss' }}
                                v-model:formatted-value={formState.value.planTime}
                                is-date-disabled={(time: number) => moment(time).isBefore(moment(), 'day')}
                            />
                        )}
                    </div>
                </form-base-column>
            </common-base-element>
        )
    }
})
</script>
