import { createComponent, PropsState } from '@/utils/modules/component'

/**新增、编辑短信模板**/
export async function fetchSmsTemplateResolver(props: PropsState<Omix>) {
    return await import('@/components/sms/feedback/sms-template-feedback-resolver.vue').then(component => {
        return createComponent(component.default, props)
    })
}
