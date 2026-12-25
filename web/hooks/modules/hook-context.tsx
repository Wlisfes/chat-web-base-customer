import { ref } from 'vue'
import { getActivePinia } from 'pinia'
import { Request } from 'express'
import Cookies, { CookieSetOptions } from 'universal-cookie'

/**客户端与历史调用的回退上下文。SSR 请求绑定在各自 pinia 实例上，避免并发渲染互相覆盖。**/
const ctx = ref<Request>({} as Request)

/**读取当前请求上下文：SSR 取本次渲染 pinia 上的请求，客户端回退到模块级空对象。**/
export function fetchResolveRequest(): Request {
    const pinia = getActivePinia() as Omix<{ __request?: Request }> | undefined
    return pinia?.__request ?? ctx.value
}

export function getRequestPath() {
    const request = fetchResolveRequest()
    return request.originalUrl || request.url || ''
}

export enum AUTH {
    /**主题存储**/
    APP_NEST_THEME = 'APP_NEST_THEME',
    /**主题色存储**/
    APP_NEST_PRIMARY_COLOR = 'APP_NEST_PRIMARY_COLOR',
    /**语言存储存**/
    APP_NEST_LOCALE = 'APP_NEST_LOCALE',
    /**token存储**/
    APP_NEST_TOKEN = 'APP_NEST_TOKEN',
    /**访问令牌有效期，单位秒**/
    APP_NEST_TOKEN_EXPIRES = 'APP_NEST_TOKEN_EXPIRES',
    /**访问令牌签发时间**/
    APP_NEST_TOKEN_CREATED = 'APP_NEST_TOKEN_CREATED'
}

export async function fetchSetCoutext(request: Request) {
    return (ctx.value = request)
}

export function useCoutext(options: CookieSetOptions = { maxAge: 30 * 24 * 60 * 60 }) {
    const request = fetchResolveRequest()
    const cookies = new Cookies(request.headers?.cookie, options)

    return { ctx: request, cookies, AUTH }
}
