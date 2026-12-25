import { resolve } from 'path'
import { defineConfig, type ConfigEnv, type UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import UnoCSS from 'unocss/vite'
import SvgLoader from 'vite-svg-loader'
import Components from 'unplugin-vue-components/vite'
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers'
import compression from 'vite-plugin-compression'
import { fetchEnvService, vueFilePlugin } from './config'

export default defineConfig(({ mode, isSsrBuild }: ConfigEnv): UserConfig => {
    return {
        root: resolve(__dirname),
        envPrefix: ['VITE_', 'NODE_WEB_'],
        define: fetchEnvService(mode),
        resolve: {
            alias: {
                '@': resolve(__dirname, './')
            }
        },
        build: {
            rollupOptions: {
                output: {
                    format: isSsrBuild ? 'cjs' : 'es'
                }
            }
        },
        server: {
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
        },
        ssr: {
            noExternal: isSsrBuild
                ? true
                : [
                      'naive-ui',
                      'vueuc',
                      'date-fns',
                      'vue-i18n',
                      '@css-render/vue3-ssr',
                      'class-validator',
                      'aos-observer',
                      '@vueuse/core',
                      'vue-collapsed',
                      'vue-draggable-plus',
                      '@vicons/carbon',
                      'big.js',
                      '@better-scroll/core',
                      '@better-scroll/mouse-wheel',
                      '@better-scroll/observe-dom',
                      '@better-scroll/observe-image',
                      '@better-scroll/scroll-bar',
                      '@better-scroll/shared-utils'
                  ],
            external: ['tinymce', '@tinymce/tinymce-vue', 'vite']
        },
        plugins: [
            vue(),
            vueFilePlugin(),
            vueJsx(),
            SvgLoader({ defaultImport: 'component' }),
            UnoCSS({ mode: 'global' }),
            Components({
                dirs: ['components', 'layouts'],
                extensions: ['vue'],
                dts: 'web.components.d.ts',
                include: [/\.vue$/, /\.vue\?vue/, /\.tsx$/],
                exclude: [/[\\/]layouts[\\/]layout\.vue$/],
                resolvers: [NaiveUiResolver()]
            }),
            compression({ threshold: 10240 }),
            {
                name: 'ssr-critical-assets',
                apply: 'build',
                transformIndexHtml: {
                    order: 'post',
                    handler(html) {
                        if (!html.includes('<!--app-ssr-assets-->')) return html
                        const tags = [...html.matchAll(/<script type="module"[^>]*><\/script>|<link rel="stylesheet"[^>]*>/g)].map(
                            match => match[0]
                        )
                        return html.replace(new RegExp(tags.map(tag => tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*')), '').replace(
                            '<!--app-ssr-assets-->',
                            tags
                                .sort((left, right) => Number(left.startsWith('<script')) - Number(right.startsWith('<script')))
                                .join('\n        ')
                        )
                    }
                }
            }
        ]
    }
})
