<script lang="tsx">
import { defineComponent } from 'vue'

export default defineComponent({
    name: 'WebSmsSendSegment',
    setup() {
        return () => (
            <n-tabs
                class="web-sms-send-segment"
                type="segment"
                animated
                default-value="chap1"
                tabs-padding={20}
                tab-class="line-height-22 min-w-70 box-border"
                tab-style={{ '--n-tab-padding': '2px 12px', '--n-font-weight-strong': 500 }}
            >
                <n-tab name="chap1">营销短信</n-tab>
                <n-tab name="chap2">第二章</n-tab>
                <n-tab name="chap3">第三章</n-tab>
            </n-tabs>
        )
    }
})
</script>
