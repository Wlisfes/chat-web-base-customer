import { readdirSync, readFileSync, statSync } from 'fs'
import { resolve } from 'path'
import { Request } from 'express'
import { ViteDevServer, createServer, fetchViteRender, loadWebServer } from '@server/utils'

let viteServer: ViteDevServer
let entryStamp = 0

export async function createViteServer() {
    if (!viteServer) {
        viteServer = await createServer('web')
    }
    return viteServer
}

/**web 改动不会触发 Nest 重启。整棵 web 目录有变化就清掉 Vite SSR 模块缓存。**/
function webStamp(dir: string): number {
    return readdirSync(dir, { withFileTypes: true }).reduce((total, entry) => {
        if (entry.name === 'node_modules') return total
        const file = resolve(dir, entry.name)
        return total + (entry.isDirectory() ? webStamp(file) : statSync(file).mtimeMs)
    }, 0)
}

async function loadEntryServer(vite: ViteDevServer) {
    const stamp = webStamp(resolve(process.cwd(), 'web'))
    if (stamp !== entryStamp) {
        vite.moduleGraph.invalidateAll()
        entryStamp = stamp
    }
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
