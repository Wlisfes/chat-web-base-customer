<script lang="tsx">
import { defineComponent } from 'vue'
import { SendAltFilled } from '@vicons/carbon'
import { useFormService } from '@/hooks'

export default defineComponent({
    name: 'WebSmsSender',
    setup() {
        const { formState, formRef, state, setState, setForm, fetchReste, fetchValidater } = useFormService({
            formState: {},
            rules: {}
        })

        return () => (
            <common-base-element class="flex flex-col absolute inset-0 overflow-hidden">
                <common-base-header is-white title="创建任务" class="p-inline-20 p-block-16 gap-x-16">
                    <web-sms-send-segment></web-sms-send-segment>
                </common-base-header>
                <common-base-wrapper>
                    <div class="flex flex-1 p-16 gap-x-16 overflow-hidden">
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
                                <common-base-element class="w-280 p-16"></common-base-element>
                                <common-base-element class="flex-1 overflow-hidden"></common-base-element>
                            </form-base-container>
                        </common-base-element>
                        <common-base-element is-white is-border class="w-320"></common-base-element>
                    </div>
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
