<script lang="tsx">
import { defineComponent } from 'vue'

export default defineComponent({
    name: 'SmsSkeletonTemplate',
    props: {
        /**骨架屏**/
        initialize: { type: Boolean, default: true }
    },
    setup(props, { slots }) {
        return () => (
            <common-skeleton-provider
                class-name="flex flex-col flex-1 overflow-hidden"
                loading={props.initialize}
                v-slots={{ render: slots.default }}
            >
                <common-base-columns-template class="gap-16 p-20" type="auto-fill" number={400}>
                    {Array.from({ length: 20 }, (_, index) => (
                        <common-base-element is-white is-hover>
                            <div class="flex gap-x-10 p-inline-14 p-block-14 justify-between overflow-hidden">
                                <n-skeleton class="w-120 h-24" sharp={false} />
                                <n-skeleton class="w-70 h-24" sharp={false} />
                            </div>
                            <div class="flex flex-col gap-y-10 p-inline-14 p-be-14 overflow-hidden">
                                <div class="grid-columns-2 gap-x-10">
                                    <common-base-columns-wrapper
                                        class="p-block-2"
                                        label={<n-skeleton class="w-60 m-ie-10 h-20" sharp={false} />}
                                    >
                                        <n-skeleton class="w-full h-20" sharp={false} />
                                    </common-base-columns-wrapper>
                                    <common-base-columns-wrapper
                                        class="p-block-2"
                                        label={<n-skeleton class="w-60 m-ie-10 h-20" sharp={false} />}
                                    >
                                        <n-skeleton class="w-full h-20" sharp={false} />
                                    </common-base-columns-wrapper>
                                </div>
                                <common-base-columns-wrapper
                                    class="p-block-2"
                                    label={<n-skeleton class="w-60 m-ie-10 h-20" sharp={false} />}
                                >
                                    <n-skeleton class="w-70% h-20" sharp={false} />
                                </common-base-columns-wrapper>
                            </div>
                            <div class="flex flex-col p-inline-14 p-be-14 overflow-hidden">
                                <div class="grid-columns-3 gap-x-10 p-block-2">
                                    <n-skeleton class="h-20" sharp={false} />
                                    <n-skeleton class="h-20" sharp={false} />
                                    <n-skeleton class="h-20" sharp={false} />
                                </div>
                                <div class="grid-columns-2 gap-x-10 p-block-2">
                                    <n-skeleton class="h-20" sharp={false} />
                                    <n-skeleton class="h-20" sharp={false} />
                                </div>
                            </div>
                            <div class="flex gap-x-14 items-center justify-between p-inline-14 p-be-14">
                                <n-skeleton class="h-24 w-70" sharp={false} />
                                <div class="flex items-center gap-x-14">
                                    <n-skeleton class="h-24 w-24" sharp={false} />
                                    <n-skeleton class="h-24 w-24" sharp={false} />
                                </div>
                            </div>
                        </common-base-element>
                    ))}
                </common-base-columns-template>
            </common-skeleton-provider>
        )
    }
})
</script>
