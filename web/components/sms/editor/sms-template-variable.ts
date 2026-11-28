/**短信模板可插入变量。保存时还原为 ${name}。**/
export const SMS_TEMPLATE_VARIABLES = [
    { key: 'code', label: '验证码' },
    { key: 'name', label: '姓名' },
    { key: 'mobile', label: '手机号' },
    { key: 'time', label: '时间' }
] as const

const VARIABLE_PATTERN = /\$\{([A-Za-z][A-Za-z0-9_]*)\}/g

/**把 ${name} 转成编辑器里不可拆开的变量标签。**/
export function encodeSmsTemplateContent(content?: string | null) {
    return (content ?? '').replace(VARIABLE_PATTERN, (_match, key: string) => {
        const variable = SMS_TEMPLATE_VARIABLES.find(item => item.key === key)
        const label = variable?.label ?? key
        return `<span class="common-tinymce-variable" contenteditable="false" data-variable="${key}">${label}</span>`
    })
}

/**把变量标签还原成 ${name}，并去掉富文本标签。**/
export function decodeSmsTemplateContent(html?: string | null) {
    const source = (html ?? '')
        .replace(/<span[^>]*data-variable="([A-Za-z][A-Za-z0-9_]*)"[^>]*>.*?<\/span>/gi, '${$1}')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>\s*<p[^>]*>/gi, '\n')
        .replace(/<\/?p[^>]*>/gi, '')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
    return source.replace(/\n{3,}/g, '\n\n').trim()
}
