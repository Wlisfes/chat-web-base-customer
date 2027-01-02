<script lang="tsx">
import { defineComponent } from 'vue'

export default defineComponent({
    name: 'WebSmsSender',
    setup(props, { slots }) {
        return () => (
            <common-base-element
                wrap="absolute inset-0 inline-size-container web-sms-send-container"
                class-name="inset-wrapper h-full w-full flex flex-col overflow-hidden"
            >
                {slots.default && slots.default()}
            </common-base-element>
        )
    }
})
</script>

<style lang="scss" scoped>
@container (max-width: 1480px) {
    :deep(.inset-wrapper) .send-wrapper {
        grid-template-columns: repeat(1, minmax(0px, 1fr));
    }
}
@container (max-width: 1080px) {
    :deep(.inset-wrapper) .check-wrapper {
        display: none;
    }
}
</style>
