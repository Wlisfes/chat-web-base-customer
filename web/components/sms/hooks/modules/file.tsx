import { createComponent, PropsState } from '@/utils/modules/component'

/**上传号码文件**/
export async function fetchSmsFileUpload(props: PropsState<Omix>) {
    return await import('@/components/sms/feedback/sms-file-feedback-upload.vue').then(component => {
        return createComponent(component.default, props)
    })
}
