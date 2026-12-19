import { createComponent, PropsState } from '@/utils/modules/component'

/**新增、编辑短信应用**/
export async function fetchSmsAppResolver(props: PropsState<Omix>) {
    return await import('@/components/sms/feedback/sms-app-feedback-resolver.vue').then(component => {
        return createComponent(component.default, props)
    })
}
