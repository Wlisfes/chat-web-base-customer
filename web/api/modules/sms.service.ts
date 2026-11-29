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
