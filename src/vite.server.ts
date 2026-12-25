import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Request } from 'express'
import { ViteDevServer, createServer, fetchViteRender, loadWebServer } from '@server/utils'

let viteServer: ViteDevServer

export async function createViteServer() {
    if (!viteServer) {
        viteServer = await createServer('web')
    }
    return viteServer
}

/**只丢掉 SSR 入口。invalidateAll 会把客户端模块图一起清掉，热更新就会在调度刷新时失败。**/
async function loadEntryServer(vite: ViteDevServer) {
    const entry = await vite.moduleGraph.getModuleByUrl('/entry-server.ts')
    if (entry) vite.moduleGraph.invalidateModule(entry)
    return vite.ssrLoadModule('/entry-server.ts')
}

export async function createRouteServer(request: Request) {
    if (process.env.NODE_ENV === 'production') {
        const webServer = await loadWebServer()
        const options = await webServer.render(request, webServer.manifest)
        return fetchViteRender(webServer.template, options)
    }

    const vite = await createViteServer()
    const html = readFileSync(resolve(process.cwd(), 'web/index.html'), 'utf-8')
    const element = await vite.transformIndexHtml('/index.html', html)
    const loaded = await loadEntryServer(vite)
    const options = await loaded.render(request, {}, vite)
    return fetchViteRender(element, options)
}
