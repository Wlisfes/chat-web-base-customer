<script lang="tsx">
import { defineComponent } from 'vue'

export default defineComponent({
    name: 'WebSmsSender',
    setup() {
        return () => (
            <common-base-element class="flex flex-col absolute inset-0 overflow-hidden">
                <common-base-header is-white title="创建任务" class="p-inline-20 p-block-16 gap-x-16">
                    <web-sms-send-segment></web-sms-send-segment>
                </common-base-header>
                <common-base-wrapper content-class="p-inline-16 p-block-16">
                    <common-base-element></common-base-element>
                </common-base-wrapper>
            </common-base-element>
        )
    }
})
</script>
