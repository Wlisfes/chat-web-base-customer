import { isPromise } from '@/utils'
import { createPageLogger, resolvePageLabel } from '@/plugins'
import { type HttpServerConfig } from '@/interface'
import { createAppServer } from '@/main'

if (import.meta.env.DEV) {
    window.addEventListener('unhandledrejection', event => {
        const reason = event.reason
        if (reason instanceof TypeError && /nodeType/.test(reason.message)) event.preventDefault()
    })
    window.addEventListener('error', event => {
        if (event.error instanceof TypeError && /nodeType/.test(event.error.message)) event.preventDefault()
    })
}

const { app, router, pinia, fetchWinston } = createAppServer({ ssr: false })
document.documentElement.dataset.theme = window.__INITIAL_DATA__?.APP_NEST_MOUSE_STORE?.theme === 'dark' ? 'dark' : 'light'

router.beforeResolve(async (to, from, next) => {
    if (from && !from.name) {
        return next()
    }

    const matched = router.resolve(to).matched
    const prevMatched = router.resolve(from).matched
    let diffed = false
    const activated = matched.filter((record, index) => diffed || (diffed = prevMatched[index] !== record))
    if (!activated.length) {
        return next()
    }

    const logger = fetchWinston()
    const config: HttpServerConfig = {
        logger,
        pinia,
        route: to,
        router,
        request: {},
        env: import.meta.env
    }
    await runHttpServer(matched, config)
    document.title = String(to.meta.title || import.meta.env.NODE_WEB_SEO_TITLE || '')
    return next()
})

router.isReady().then(() => {
    app.mount('#app')
    if (import.meta.hot) {
        // KeepAlive 缓存的是旧页面实例。局部热更新只换类型，刷新时会拿到空节点。
        import.meta.hot.on('vite:beforeUpdate', payload => {
            const pageChanged = payload.updates?.some(update => /\/views\/.*\.vue/.test(update.path))
            if (!pageChanged) return
            payload.updates = payload.updates.filter(update => !/\/views\/.*\.vue/.test(update.path))
            window.location.reload()
        })
    }
})

async function runHttpServer(matched: typeof router.currentRoute.value.matched, config: HttpServerConfig) {
    const tasks = matched.flatMap(record => Object.values(record.components || {}))
    await Promise.all(
        tasks.map(component => {
            const page = component as {
                name?: string
                __name?: string
                __file?: string
                httpServer?: (config: HttpServerConfig) => unknown
            }
            const loader = page.httpServer
            if (!loader) {
                return Promise.resolve()
            }
            const result = loader({ ...config, logger: createPageLogger(resolvePageLabel(page), config.route.path) })
            return isPromise(result) ? result : Promise.resolve(result)
        })
    )
}
