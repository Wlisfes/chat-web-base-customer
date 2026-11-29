import { defineStore } from 'pinia'
import { useChunkService } from '@/hooks/modules/hook-chunk-service'
import { useColumnService } from '@/hooks/modules/hook-column-service'
import * as Service from '@/api'

export const useSmsTemplateStore = defineStore('APP_SMS_TEMPLATE_STORE', () => {
    /**模板静态枚举。首屏卡片要显示类型、审核状态文案，必须和列表一起在服务端拉完**/
    const { chunkOptions, fetchChunkService } = useChunkService(() => Service.httpBaseSmsTemplateEnums(), {
        immediate: false
    })
    const { formRef, state, formState, fetchRefresh } = useColumnService(
        (base, payload) => Service.httpBaseSmsColumnMineTemplate({ ...payload, page: base.page, size: base.size }),
        {
            immediate: false,
            formState: {
                templateId: undefined,
                templateName: undefined,
                type: undefined,
                audit: undefined
            }
        }
    )

    /**首屏数据：列表和枚举并行拉取，SSR 输出才能带上下拉文案与卡片状态**/
    async function fetchInitialize() {
        return await Promise.all([fetchRefresh(), fetchChunkService()])
    }

    return {
        formRef,
        state,
        formState,
        chunkOptions,
        fetchRefresh,
        fetchChunkService,
        fetchInitialize
    }
})
