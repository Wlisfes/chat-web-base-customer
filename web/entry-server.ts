import { renderToString } from 'vue/server-renderer'
import type { ViteDevServer } from 'vite'
import { type HttpServerConfig } from '@/interface'
import { type Request } from 'express'
import { createAppServer } from '@/main'
import { locale } from '@/i18n'
import { isPromise } from '@/utils'
import { createPageLogger, resolvePageLabel } from '@/plugins'
import { useGlobal, useMouse } from '@/store'
import { isDarkLockedPath } from '@/utils'
import { collectRenderCss } from '@/utils/modules/ssr-style'
import { setActivePinia } from 'pinia'

export async function render(request: Request, manifest: Record<string, string[]>, vite?: ViteDevServer) {
    const { app, router, pinia, collect, fetchWinston } = createAppServer({ request, ssr: true })
    const logger = fetchWinston()

    await router.push(request.originalUrl)
    await router.isReady()
    setActivePinia(pinia)
    if (isDarkLockedPath(router.currentRoute.value.path)) useMouse(pinia).lockTheme('dark')
    await useGlobal(pinia).fetchInitialize()

    const route = router.currentRoute.value
    const meta = route.meta
    meta.keywords = meta.keywords ?? process.env.NODE_WEB_SEO_KEYWORDS ?? ''
    meta.description = meta.description ?? process.env.NODE_WEB_SEO_DESCRIPTION ?? ''
    if (meta.title && process.env.NODE_WEB_SEO_TITLE) {
        meta.title = `${process.env.NODE_WEB_SEO_TITLE} - ${meta.title}`
    } else {
        meta.title = meta.title || process.env.NODE_WEB_SEO_TITLE || ''
    }

    const config: HttpServerConfig = {
        logger,
        pinia,
        route,
        router,
        request,
        env: process.env
    }
    await runHttpServer(route.matched, config)

    const renderCtx: { modules?: string[] } = {}
    const content = await renderToString(app, renderCtx)
    return {
        content,
        meta,
        state: JSON.stringify(pinia.state.value).replace(/</g, '\\u003c'),
        theme: isDarkLockedPath(route.path) || pinia.state.value.APP_NEST_MOUSE_STORE?.theme === 'dark' ? 'dark' : 'light',
        css: collect(),
        links: `${renderPreloadLinks(renderCtx.modules, manifest)}${await collectRenderCss(vite, content, renderCtx.modules)}`,
        locale: locale.value
    }
}

async function runHttpServer(matched: Array<{ components?: Record<string, any> | null }>, config: HttpServerConfig) {
    const tasks = matched.flatMap(record => Object.values(record.components || {}))
    await Promise.all(
        tasks.map(async component => {
            const resolved = component && typeof component.then === 'function' ? await component : component
            const page = resolved?.default || resolved
            const loader = page?.httpServer || resolved?.httpServer
            if (!loader) return
            const result = loader({ ...config, logger: createPageLogger(resolvePageLabel(page), config.route.path) })
            if (isPromise(result)) await result
        })
    )
}

function renderPreloadLinks(modules: Iterable<string> | undefined, manifest: Record<string, string[]>) {
    const ids = modules ? [...modules] : []
    if (!ids.length) return ''
    const seen = new Set<string>()
    return ids
        .flatMap(id => manifest[id] || [])
        .filter(file => {
            if (seen.has(file)) return false
            seen.add(file)
            return true
        })
        .map(file => {
            if (file.endsWith('.js')) return `<link rel="modulepreload" crossorigin href="${file}">`
            if (file.endsWith('.css')) return `<link rel="stylesheet" href="${file}">`
            return ''
        })
        .join('')
}
