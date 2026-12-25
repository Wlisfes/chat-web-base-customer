import '@/styles/index.scss'
import 'uno.css'
import { createSSRApp, type App as VueApp } from 'vue'
import { createPinia, setActivePinia, type Pinia } from 'pinia'
import { setup } from '@css-render/vue3-ssr'
import type { Request } from 'express'
import type { Router } from 'vue-router'
import { createRouter, setupGuardRouter } from '@/router'
import { applyLocale, getDefaultLocale, i18n } from '@/i18n'
import { CoutextServer, createPageLogger } from '@/plugins'
import App from '@/App.vue'

export interface AppOptions {
    ssr: boolean
    request?: Request
}

export interface AppServer {
    app: VueApp
    router: Router
    pinia: Pinia
    collect: () => string
    fetchWinston: () => ReturnType<typeof createPageLogger>
}

export function createAppServer(options: AppOptions): AppServer {
    const app = createSSRApp(App)
    const router = createRouter(options)
    const pinia = createPinia()
    /**请求挂在本次渲染自己的 pinia 上，SSR 并发渲染时 cookie 不会串到其他请求。**/
    ;(pinia as Omix<{ __request?: Request }>).__request = options.request
    /**立即激活本实例，之后 applyLocale、守卫里的 useCoutext 读到的都是本次请求。**/
    setActivePinia(pinia)
    const { collect } = setup(app)

    app.use(CoutextServer(options.ssr, options.request))
    applyLocale(getDefaultLocale())
    app.use(pinia)
    if (!options.ssr && typeof window !== 'undefined' && window.__INITIAL_DATA__) {
        pinia.state.value = window.__INITIAL_DATA__
    }
    setupGuardRouter(router, pinia)
    app.use(router)
    app.use(i18n)

    return {
        app,
        router,
        pinia,
        collect,
        fetchWinston: () => createPageLogger()
    }
}
