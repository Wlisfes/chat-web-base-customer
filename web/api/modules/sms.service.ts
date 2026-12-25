import { request } from '@/utils'

/**当前客户的短信应用静态枚举**/
export function httpBaseSmsAppEnums() {
    return request({
        url: '/api/sms/app/enums',
        method: 'GET'
    })
}

/**当前登录客户的短信应用分页列表。客户身份由 token 解析，不传 userKeyId。**/
export function httpBaseSmsColumnMineApp(data: Omix) {
    return request({
        url: '/api/sms/app/mine/column',
        method: 'POST',
        data
    })
}

/**当前登录客户的短信应用下拉。客户身份由 token 解析，不传 userKeyId。**/
export function httpBaseSmsSelectMineApp(data: Omix = {}) {
    return request({
        url: '/api/sms/app/mine/select',
        method: 'POST',
        data
    })
}

/**当前登录客户新增短信应用。客户身份由 token 解析，不传 userKeyId。**/
export function httpBaseSmsCreateMineApp(data: Omix) {
    return request({
        url: '/api/sms/app/mine/create',
        method: 'POST',
        data
    })
}

/**当前登录客户更新自己的短信应用状态**/
export function httpBaseSmsUpdateMineApp(data: Omix) {
    return request({
        url: '/api/sms/app/mine/update',
        method: 'POST',
        data
    })
}

/**号码文件静态枚举**/
export function httpBaseSmsFileEnums() {
    return request({
        url: '/api/sms/file/enums',
        method: 'GET'
    })
}

/**短信模板静态枚举**/
export function httpBaseSmsTemplateEnums() {
    return request({
        url: '/api/sms/template/enums',
        method: 'GET'
    })
}

/**当前登录客户查询自己的短信模板详情。**/
export function httpBaseSmsTemplateResolver(data: Omix) {
    return request({
        url: '/api/sms/template/mine/resolve',
        method: 'POST',
        data
    })
}

/**当前登录客户的短信模板分页列表。客户身份由 token 解析，不传 userKeyId。**/
export function httpBaseSmsColumnMineTemplate(data: Omix) {
    return request({
        url: '/api/sms/template/mine/column',
        method: 'POST',
        data
    })
}

/**当前登录客户新增短信模板。类型跟随所选应用，新建后进入待审核。**/
export function httpBaseSmsCreateMineTemplate(data: Omix) {
    return request({
        url: '/api/sms/template/mine/create',
        method: 'POST',
        data
    })
}

/**当前登录客户更新自己的短信模板。已通过审核的模板不能修改。**/
export function httpBaseSmsUpdateMineTemplate(data: Omix) {
    return request({
        url: '/api/sms/template/mine/update',
        method: 'POST',
        data
    })
}

/**当前登录客户查询已通过审核的短信模板，供发送页选择。**/
export function httpBaseSmsSelectMineTemplate(data: Omix) {
    return request({
        url: '/api/sms/template/mine/select',
        method: 'POST',
        data
    })
}

/**当前登录客户删除自己的短信模板。已通过审核的模板不能删除。**/
export function httpBaseSmsDeleteMineTemplate(data: Omix) {
    return request({
        url: '/api/sms/template/mine/delete',
        method: 'POST',
        data
    })
}

/**
 * 客户侧 mine 接口。身份从 token 取，请求体不传 userKeyId，也不提供切换客户。
 * 应用和模板的 mine 接口已经接通。下面这些路径按同一约定预留：
 * 服务端还没有对应控制器时，请求会失败，页面走错误态或禁用，不用本地假数据冒充成功。
 * 不要改走需要调用方传 userKeyId 的 /task/* 或 /dispatch/submit。
 */

/**当前登录客户的号码文件分页。POST /api/sms/file/mine/column**/
export function httpBaseSmsColumnMineFile(data: Omix) {
    return request({
        url: '/api/sms/file/mine/column',
        method: 'POST',
        data
    })
}

/**当前登录客户的号码文件计数。POST /api/sms/file/mine/summary**/
export function httpBaseSmsSummaryMineFile(data: Omix = {}) {
    return request({
        url: '/api/sms/file/mine/summary',
        method: 'POST',
        data
    })
}

/**下载号码文件模板。count 可选，指定生成多少个号码；code 可选，指定国家方向，不传时随机生成不同国家号码。GET /api/sms/file/mine/template**/
export function httpBaseSmsDownloadMineFileTemplate(params: { count?: number; code?: string } = {}) {
    return request({
        url: '/api/sms/file/mine/template',
        method: 'GET',
        params,
        responseType: 'blob'
    })
}

/**当前登录客户上传号码文件。服务端解析，浏览器不数号码。POST /api/sms/file/mine/upload**/
export function httpBaseSmsUploadMineFile(formData: FormData) {
    return request({
        url: '/api/sms/file/mine/upload',
        method: 'POST',
        data: formData,
        timeout: 120000
    })
}

/**当前登录客户删除号码文件。POST /api/sms/file/mine/delete**/
export function httpBaseSmsDeleteMineFile(data: Omix) {
    return request({
        url: '/api/sms/file/mine/delete',
        method: 'POST',
        data
    })
}

/**当前登录客户查询号码文件详情和无效样例。POST /api/sms/file/mine/resolve**/
export function httpBaseSmsResolveMineFile(data: Omix) {
    return request({
        url: '/api/sms/file/mine/resolve',
        method: 'POST',
        data
    })
}

/**当前登录客户读取号码文件内容预览（第一列号码行）。POST /api/sms/file/mine/content**/
export function httpBaseSmsContentMineFile(data: Omix) {
    return request({
        url: '/api/sms/file/mine/content',
        method: 'POST',
        data
    })
}

/**当前登录客户查询号码文件，供发送页区分可用和未完成。POST /api/sms/file/mine/select**/
export function httpBaseSmsSelectMineFile(data: Omix = {}) {
    return request({
        url: '/api/sms/file/mine/select',
        method: 'POST',
        data
    })
}

/**当前登录客户创建发送任务。手输和号码文件走同一条任务。POST /api/sms/task/mine/create**/
export function httpBaseSmsCreateMineTask(data: Omix) {
    return request({
        url: '/api/sms/task/mine/create',
        method: 'POST',
        data
    })
}

/**当前登录客户的发送任务分页。POST /api/sms/task/mine/column**/
export function httpBaseSmsColumnMineTask(data: Omix) {
    return request({
        url: '/api/sms/task/mine/column',
        method: 'POST',
        data
    })
}

/**当前登录客户的发送任务计数。POST /api/sms/task/mine/summary**/
export function httpBaseSmsSummaryMineTask(data: Omix = {}) {
    return request({
        url: '/api/sms/task/mine/summary',
        method: 'POST',
        data
    })
}

/**当前登录客户查询发送任务详情。POST /api/sms/task/mine/resolve**/
export function httpBaseSmsResolveMineTask(data: Omix) {
    return request({
        url: '/api/sms/task/mine/resolve',
        method: 'POST',
        data
    })
}

/**当前登录客户取消待发送任务。POST /api/sms/task/mine/cancel**/
export function httpBaseSmsCancelMineTask(data: Omix) {
    return request({
        url: '/api/sms/task/mine/cancel',
        method: 'POST',
        data
    })
}

/**当前登录客户的发送记录分页。POST /api/sms/record/mine/column**/
export function httpBaseSmsColumnMineRecord(data: Omix) {
    return request({
        url: '/api/sms/record/mine/column',
        method: 'POST',
        data
    })
}

/**当前登录客户的发送统计。POST /api/sms/stat/mine/summary**/
export function httpBaseSmsSummaryMineStat(data: Omix) {
    return request({
        url: '/api/sms/stat/mine/summary',
        method: 'POST',
        data
    })
}

/**当前登录客户按本次发送内容获取生效报价。POST /api/sms/quote/mine/preview**/
export function httpBaseSmsPreviewMineQuote(data: Omix) {
    return request({
        url: '/api/sms/quote/mine/preview',
        method: 'POST',
        data
    })
}
