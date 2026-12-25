import type { ViteDevServer } from 'vite'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { createGenerator, type UserConfig } from 'unocss'
import config from '../../uno.config'

let generator: ReturnType<typeof createGenerator> | undefined
let resetCss = ''

function loadReset() {
    if (resetCss) return resetCss
    resetCss = readFileSync(resolve(process.cwd(), 'node_modules/@unocss/reset/normalize.css'), 'utf-8')
    return resetCss
}

/**Vite 的 render context.modules 是 Set，不能直接当数组用。**/
function moduleIds(modules: Iterable<string> | undefined) {
    return modules ? [...modules] : []
}

/**生产 CSS 是按路由拆开的。首屏组件样式必须内联，不能等入口 JS 后再拉。**/
function loadScopedCss(modules: Iterable<string> | undefined) {
    const base = resolve(process.cwd(), 'build/client')
    let manifest: Record<string, string[]> = {}
    try {
        manifest = JSON.parse(readFileSync(resolve(base, '.vite/ssr-manifest.json'), 'utf-8'))
    } catch {
        return ''
    }
    const seen = new Set<string>()
    return moduleIds(modules)
        .flatMap(id => manifest[id.split('?')[0]] || [])
        .filter(file => file.endsWith('.css') && !seen.has(file) && seen.add(file))
        .map(file => readFileSync(resolve(base, file.replace(/^\//, '')), 'utf-8'))
        .join('\n')
}

/**按本次 SSR HTML 生成原子类。**/
export async function collectAtomicCss(html: string) {
    generator ??= createGenerator(config as UserConfig)
    return (await generator.generate(html)).css
}

/**开发态把本次渲染用到的全局样式、组件样式和原子类收成一段，随 HTML 返回。**/
export async function collectRenderCss(vite: ViteDevServer | undefined, html: string, modules?: Iterable<string>) {
    const chunks: string[] = []
    if (vite) {
        const global = await readInlineCss(vite, '/styles/index.scss')
        if (global) chunks.push(global)
        const seen = new Set<string>()
        for (const id of moduleIds(modules)) {
            const file = id.split('?')[0]
            if (!file.endsWith('.vue') || seen.has(file)) continue
            seen.add(file)
            const mod = await vite.ssrLoadModule(file)
            const scope = mod?.default?.__scopeId?.replace(/^data-v-/, '')
            if (!scope) continue
            const css = await readInlineCss(vite, `${file}?vue&type=style&index=0&scoped=${scope}&lang.scss`)
            if (css) chunks.push(css)
        }
    } else {
        chunks.push(loadReset())
        const scoped = loadScopedCss(modules)
        if (scoped) chunks.push(scoped)
    }
    const atomic = await collectAtomicCss(html)
    if (atomic) chunks.push(atomic)
    if (!chunks.length) return ''
    return `<style id="app-ssr-style">${chunks.join('\n')}</style>`
}

/**开发态样式模块导出的是 JS。取出字符串，不能把模块源码塞进 style 标签。**/
async function readInlineCss(vite: ViteDevServer, id: string) {
    const transformed = await vite.transformRequest(id)
    return extractCss(transformed?.code ?? '')
}

function extractCss(code: string) {
    const marker = 'const __vite__css = '
    const start = code.indexOf(marker)
    if (start < 0) return ''
    const raw = code.slice(start + marker.length).trimStart()
    if (raw.startsWith('`')) return unescapeTemplate(raw.slice(1, raw.lastIndexOf('`')))
    if (raw.startsWith('"') || raw.startsWith("'")) return JSON.parse(raw.slice(0, raw.indexOf('\n')).replace(/;$/, ''))
    return ''
}

function unescapeTemplate(value: string) {
    return value
        .replace(/\\`/g, '`')
        .replace(/\\\$/g, '$')
        .replace(/\\\\/g, '\\')
        .replace(/\/\*# sourceMappingURL=[\s\S]*$/, '')
        .trim()
}
