import type { ViteDevServer } from 'vite'
import { readFileSync } from 'fs'
import { resolve } from 'path'

declare function __non_webpack_require__(id: string): any

export { ViteDevServer }

export interface EntryOptions {
    content: string
    links: string
    css: string
    state: string
    locale?: string
    theme?: 'light' | 'dark'
    meta: {
        title?: string
        keywords?: string
        description?: string
    }
}

export interface ProductionWebServer {
    template: string
    manifest: Record<string, string[]>
    render: (request: any, manifest: Record<string, string[]>) => Promise<EntryOptions>
}

/**开发态 Vite，中间件模式，不自己托管 index.html。**/
export async function createServer(root: string) {
    const { createServer: createViteDevServer } = await import('vite')
    return createViteDevServer({
        root,
        appType: 'custom',
        server: {
            middlewareMode: true,
            host: true,
            hmr: { host: '127.0.0.1', port: 24681, clientPort: 24681 },
            watch: {
                usePolling: true,
                interval: 150
            },
            proxy: {
                '/api': {
                    target: 'https://chat-web.lisfes.cn',
                    bypass(request) {
                        const path = (request.url ?? '').split('?')[0]
                        if (/\.(ts|tsx|mts|cts|vue|js|mjs|cjs|css|scss|json|map|svg)$/i.test(path)) {
                            return request.url
                        }
                    },
                    ws: true,
                    changeOrigin: false,
                    headers: {
                        Host: 'chat-web.lisfes.cn'
                    }
                }
            }
        }
    })
}

/**生产态读取 Vite 构建产物。__non_webpack_require__ 避免 webpack 把运行时文件收进包内。**/
export function loadWebServer(): ProductionWebServer {
    const base = resolve(process.cwd(), 'build')
    const template = readFileSync(resolve(base, 'client/index.html'), 'utf-8')
    const manifest = JSON.parse(readFileSync(resolve(base, 'client/.vite/ssr-manifest.json'), 'utf-8'))
    const mod = __non_webpack_require__(resolve(base, 'server/entry-server.js'))
    return {
        template,
        manifest,
        render: mod.render || mod.default?.render
    }
}

export function fetchViteRender(html: string, opts: EntryOptions) {
    const theme = opts.theme === 'dark' ? 'dark' : 'light'
    const shell = theme === 'dark' ? 'background:#101014;color:rgba(255,255,255,0.82);' : 'background:#fff;color:rgb(51,54,57);'
    const naive = opts.css ?? ''
    const page = opts.links ?? ''
    return html
        .replace('data-theme="light"', `data-theme="${theme}"`)
        .replace('/*app-ssr-shell*/', shell)
        .replace('<!--app-ssr-placeholder-->', opts.content ?? '')
        .replace('<!--app-ssr-title-->', opts.meta?.title ?? '')
        .replace('!--app-ssr-keywords--', opts.meta?.keywords ?? '')
        .replace('!--app-ssr-description--', opts.meta?.description ?? '')
        .replace("'<!--app--ssr-state-->'", opts.state ?? '{}')
        .replace('<!--app-ssr-locale-->', opts.locale === 'cn' ? 'cn' : 'en')
        .replace('<!--app-ssr-naive-->', naive)
        .replace('<!--app-ssr-style-->', page)
        .replace('<!--app-ssr-assets-->', '')
}
