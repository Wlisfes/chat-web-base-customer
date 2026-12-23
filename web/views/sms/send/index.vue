<script lang="tsx">
import { defineComponent } from 'vue'
import { SendAltFilled } from '@vicons/carbon'

export default defineComponent({
    name: 'WebSmsSender',
    setup() {
        return () => (
            <common-base-element class="flex flex-col absolute inset-0 overflow-hidden">
                <common-base-header is-white title="创建任务" class="p-inline-20 p-block-16 gap-x-16">
                    <web-sms-send-segment></web-sms-send-segment>
                </common-base-header>
                <common-base-wrapper>
                    <common-base-element class="flex-1 overflow-hidden"></common-base-element>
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
