import { createRouter as _createRouter, createMemoryHistory, createWebHistory, type Router } from 'vue-router'
import { useGlobal, useMouse, useStore, fetchConcat } from '@/store'
import { isDarkLockedPath } from '@/utils'
import { clientRoutes } from '@/router/modules/client'
import { webRoutes } from '@/router/modules/web'

/**路由配置**/
export const routes = fetchConcat(webRoutes, clientRoutes)
/**初始化路由实例**/
export function createRouter(options: Omix<{ ssr: boolean }>) {
    return _createRouter({
        history: options.ssr ? createMemoryHistory() : createWebHistory(),
        routes
    })
}

/**Pinia 安装后再绑定守卫，store 只取一次。显式传入 pinia，避免 SSR 并发渲染拿到其他请求的 store。**/
export function setupGuardRouter(router: Router, pinia?: Parameters<typeof useGlobal>[0]) {
    const { fetchInitialize, loggedIn } = useStore(useGlobal, pinia)
    const { lockTheme, unlockTheme } = useStore(useMouse, pinia)
    router.beforeEach(async to => {
        if (isDarkLockedPath(to.path)) lockTheme('dark')
        else unlockTheme()
        return await fetchInitialize().then(() => {
            if (to.meta.AUTH === 'AUTH' && !loggedIn.value && to.path !== '/main/login') {
                return { path: '/main/login', replace: true }
            }
            if (to.meta.AUTH === 'AUTH_NONE' && loggedIn.value && to.path !== '/web/home') {
                return { path: '/web/home', replace: true }
            }
        })
    })
}
