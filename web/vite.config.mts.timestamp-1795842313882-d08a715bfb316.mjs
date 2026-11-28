// web/vite.config.mts
import { resolve as resolve2 } from "path";
import { defineConfig } from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/vite/dist/node/index.js";
import vue from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import vueJsx from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/@vitejs/plugin-vue-jsx/dist/index.mjs";
import UnoCSS from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/unocss/dist/vite.mjs";
import SvgLoader from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/vite-svg-loader/index.js";
import Components from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/unplugin-vue-components/dist/vite.js";
import { NaiveUiResolver } from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/unplugin-vue-components/dist/resolvers.js";
import compression from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/vite-plugin-compression/dist/index.mjs";

// web/config/modules/vite.ts
import { resolve } from "path";
import dotenv from "file:///F:/chat-web-service/chat-web-base-customer/node_modules/dotenv/lib/main.js";
function fetchEnvService(mode) {
  const config = dotenv.config({ path: resolve(process.cwd(), `env/.env.${mode}`) }).parsed ?? {};
  const defined = {};
  Object.entries(config).forEach(([key, value]) => {
    if (key.startsWith("NODE_WEB_")) {
      defined[`import.meta.env.${key}`] = JSON.stringify(value);
    }
  });
  return defined;
}

// web/config/modules/vue-file.ts
import { relative } from "path";
function vueFilePlugin() {
  let root = "";
  return {
    name: "vue-file",
    enforce: "post",
    configResolved(config) {
      root = config.root;
    },
    transform(code, id) {
      const filename = id.split("?")[0];
      if (!filename.endsWith(".vue") || id.includes("type=") || !code.includes("_sfc_main")) return;
      const file = JSON.stringify(relative(root, filename).replace(/\\/g, "/"));
      const exported = code.replace(
        /export default \/\*#__PURE__\*\/_export_sfc\(_sfc_main, \[([\s\S]*?)\]\)/,
        (_, props) => `export default /*#__PURE__*/_export_sfc(_sfc_main, [${props}${props.trim() ? ", " : ""}['__file', ${file}]])`
      );
      if (exported !== code) return exported;
      const plain = code.replace(
        /export default _sfc_main\b/,
        `export default ((_sfc_main.__vccOpts || _sfc_main).__file = ${file}, _sfc_main)`
      );
      if (plain !== code) return plain;
      return `${code}
;(_sfc_main.__vccOpts || _sfc_main).__file = ${file}
`;
    }
  };
}

// web/vite.config.mts
var __vite_injected_original_dirname = "F:\\chat-web-service\\chat-web-base-customer\\web";
var vite_config_default = defineConfig(({ mode, isSsrBuild }) => {
  return {
    root: resolve2(__vite_injected_original_dirname),
    envPrefix: ["VITE_", "NODE_WEB_"],
    define: fetchEnvService(mode),
    resolve: {
      alias: {
        "@": resolve2(__vite_injected_original_dirname, "./")
      }
    },
    build: {
      rollupOptions: {
        output: {
          format: isSsrBuild ? "cjs" : "es"
        }
      }
    },
    server: {
      proxy: {
        "/api": {
          target: "https://chat-web.lisfes.cn",
          bypass(request) {
            const path = (request.url ?? "").split("?")[0];
            if (/\.(ts|tsx|mts|cts|vue|js|mjs|cjs|css|scss|json|map|svg)$/i.test(path)) {
              return request.url;
            }
          },
          ws: true,
          changeOrigin: false,
          headers: {
            Host: "chat-web.lisfes.cn"
          }
        }
      }
    },
    ssr: {
      noExternal: isSsrBuild ? true : [
        "naive-ui",
        "vueuc",
        "date-fns",
        "vue-i18n",
        "@css-render/vue3-ssr",
        "class-validator",
        "aos-observer",
        "@vueuse/core",
        "vue-collapsed",
        "vue-draggable-plus",
        "@vicons/carbon",
        "big.js",
        "@better-scroll/core",
        "@better-scroll/mouse-wheel",
        "@better-scroll/observe-dom",
        "@better-scroll/observe-image",
        "@better-scroll/scroll-bar",
        "@better-scroll/shared-utils"
      ],
      external: ["tinymce", "@tinymce/tinymce-vue"]
    },
    plugins: [
      vue(),
      vueFilePlugin(),
      vueJsx(),
      SvgLoader({ defaultImport: "component" }),
      UnoCSS({ mode: "global" }),
      Components({
        dirs: ["components", "layouts"],
        extensions: ["vue"],
        dts: "web.components.d.ts",
        include: [/\.vue$/, /\.vue\?vue/, /\.tsx$/],
        exclude: [/[\\/]layouts[\\/]layout\.vue$/],
        resolvers: [NaiveUiResolver()]
      }),
      compression({ threshold: 10240 })
    ]
  };
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsid2ViL3ZpdGUuY29uZmlnLm10cyIsICJ3ZWIvY29uZmlnL21vZHVsZXMvdml0ZS50cyIsICJ3ZWIvY29uZmlnL21vZHVsZXMvdnVlLWZpbGUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxjaGF0LXdlYi1zZXJ2aWNlXFxcXGNoYXQtd2ViLWJhc2UtY3VzdG9tZXJcXFxcd2ViXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJGOlxcXFxjaGF0LXdlYi1zZXJ2aWNlXFxcXGNoYXQtd2ViLWJhc2UtY3VzdG9tZXJcXFxcd2ViXFxcXHZpdGUuY29uZmlnLm10c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRjovY2hhdC13ZWItc2VydmljZS9jaGF0LXdlYi1iYXNlLWN1c3RvbWVyL3dlYi92aXRlLmNvbmZpZy5tdHNcIjtpbXBvcnQgeyByZXNvbHZlIH0gZnJvbSAncGF0aCdcbmltcG9ydCB7IGRlZmluZUNvbmZpZywgdHlwZSBDb25maWdFbnYsIHR5cGUgVXNlckNvbmZpZyB9IGZyb20gJ3ZpdGUnXG5pbXBvcnQgdnVlIGZyb20gJ0B2aXRlanMvcGx1Z2luLXZ1ZSdcbmltcG9ydCB2dWVKc3ggZnJvbSAnQHZpdGVqcy9wbHVnaW4tdnVlLWpzeCdcbmltcG9ydCBVbm9DU1MgZnJvbSAndW5vY3NzL3ZpdGUnXG5pbXBvcnQgU3ZnTG9hZGVyIGZyb20gJ3ZpdGUtc3ZnLWxvYWRlcidcbmltcG9ydCBDb21wb25lbnRzIGZyb20gJ3VucGx1Z2luLXZ1ZS1jb21wb25lbnRzL3ZpdGUnXG5pbXBvcnQgeyBOYWl2ZVVpUmVzb2x2ZXIgfSBmcm9tICd1bnBsdWdpbi12dWUtY29tcG9uZW50cy9yZXNvbHZlcnMnXG5pbXBvcnQgY29tcHJlc3Npb24gZnJvbSAndml0ZS1wbHVnaW4tY29tcHJlc3Npb24nXG5pbXBvcnQgeyBmZXRjaEVudlNlcnZpY2UsIHZ1ZUZpbGVQbHVnaW4gfSBmcm9tICcuL2NvbmZpZydcblxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKCh7IG1vZGUsIGlzU3NyQnVpbGQgfTogQ29uZmlnRW52KTogVXNlckNvbmZpZyA9PiB7XG4gICAgcmV0dXJuIHtcbiAgICAgICAgcm9vdDogcmVzb2x2ZShfX2Rpcm5hbWUpLFxuICAgICAgICBlbnZQcmVmaXg6IFsnVklURV8nLCAnTk9ERV9XRUJfJ10sXG4gICAgICAgIGRlZmluZTogZmV0Y2hFbnZTZXJ2aWNlKG1vZGUpLFxuICAgICAgICByZXNvbHZlOiB7XG4gICAgICAgICAgICBhbGlhczoge1xuICAgICAgICAgICAgICAgICdAJzogcmVzb2x2ZShfX2Rpcm5hbWUsICcuLycpXG4gICAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIGJ1aWxkOiB7XG4gICAgICAgICAgICByb2xsdXBPcHRpb25zOiB7XG4gICAgICAgICAgICAgICAgb3V0cHV0OiB7XG4gICAgICAgICAgICAgICAgICAgIGZvcm1hdDogaXNTc3JCdWlsZCA/ICdjanMnIDogJ2VzJ1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgc2VydmVyOiB7XG4gICAgICAgICAgICBwcm94eToge1xuICAgICAgICAgICAgICAgICcvYXBpJzoge1xuICAgICAgICAgICAgICAgICAgICB0YXJnZXQ6ICdodHRwczovL2NoYXQtd2ViLmxpc2Zlcy5jbicsXG4gICAgICAgICAgICAgICAgICAgIGJ5cGFzcyhyZXF1ZXN0KSB7XG4gICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBwYXRoID0gKHJlcXVlc3QudXJsID8/ICcnKS5zcGxpdCgnPycpWzBdXG4gICAgICAgICAgICAgICAgICAgICAgICBpZiAoL1xcLih0c3x0c3h8bXRzfGN0c3x2dWV8anN8bWpzfGNqc3xjc3N8c2Nzc3xqc29ufG1hcHxzdmcpJC9pLnRlc3QocGF0aCkpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICByZXR1cm4gcmVxdWVzdC51cmxcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgd3M6IHRydWUsXG4gICAgICAgICAgICAgICAgICAgIGNoYW5nZU9yaWdpbjogZmFsc2UsXG4gICAgICAgICAgICAgICAgICAgIGhlYWRlcnM6IHtcbiAgICAgICAgICAgICAgICAgICAgICAgIEhvc3Q6ICdjaGF0LXdlYi5saXNmZXMuY24nXG4gICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIHNzcjoge1xuICAgICAgICAgICAgbm9FeHRlcm5hbDogaXNTc3JCdWlsZFxuICAgICAgICAgICAgICAgID8gdHJ1ZVxuICAgICAgICAgICAgICAgIDogW1xuICAgICAgICAgICAgICAgICAgICAgICduYWl2ZS11aScsXG4gICAgICAgICAgICAgICAgICAgICAgJ3Z1ZXVjJyxcbiAgICAgICAgICAgICAgICAgICAgICAnZGF0ZS1mbnMnLFxuICAgICAgICAgICAgICAgICAgICAgICd2dWUtaTE4bicsXG4gICAgICAgICAgICAgICAgICAgICAgJ0Bjc3MtcmVuZGVyL3Z1ZTMtc3NyJyxcbiAgICAgICAgICAgICAgICAgICAgICAnY2xhc3MtdmFsaWRhdG9yJyxcbiAgICAgICAgICAgICAgICAgICAgICAnYW9zLW9ic2VydmVyJyxcbiAgICAgICAgICAgICAgICAgICAgICAnQHZ1ZXVzZS9jb3JlJyxcbiAgICAgICAgICAgICAgICAgICAgICAndnVlLWNvbGxhcHNlZCcsXG4gICAgICAgICAgICAgICAgICAgICAgJ3Z1ZS1kcmFnZ2FibGUtcGx1cycsXG4gICAgICAgICAgICAgICAgICAgICAgJ0B2aWNvbnMvY2FyYm9uJyxcbiAgICAgICAgICAgICAgICAgICAgICAnYmlnLmpzJyxcbiAgICAgICAgICAgICAgICAgICAgICAnQGJldHRlci1zY3JvbGwvY29yZScsXG4gICAgICAgICAgICAgICAgICAgICAgJ0BiZXR0ZXItc2Nyb2xsL21vdXNlLXdoZWVsJyxcbiAgICAgICAgICAgICAgICAgICAgICAnQGJldHRlci1zY3JvbGwvb2JzZXJ2ZS1kb20nLFxuICAgICAgICAgICAgICAgICAgICAgICdAYmV0dGVyLXNjcm9sbC9vYnNlcnZlLWltYWdlJyxcbiAgICAgICAgICAgICAgICAgICAgICAnQGJldHRlci1zY3JvbGwvc2Nyb2xsLWJhcicsXG4gICAgICAgICAgICAgICAgICAgICAgJ0BiZXR0ZXItc2Nyb2xsL3NoYXJlZC11dGlscydcbiAgICAgICAgICAgICAgICAgIF0sXG4gICAgICAgICAgICBleHRlcm5hbDogWyd0aW55bWNlJywgJ0B0aW55bWNlL3RpbnltY2UtdnVlJ11cbiAgICAgICAgfSxcbiAgICAgICAgcGx1Z2luczogW1xuICAgICAgICAgICAgdnVlKCksXG4gICAgICAgICAgICB2dWVGaWxlUGx1Z2luKCksXG4gICAgICAgICAgICB2dWVKc3goKSxcbiAgICAgICAgICAgIFN2Z0xvYWRlcih7IGRlZmF1bHRJbXBvcnQ6ICdjb21wb25lbnQnIH0pLFxuICAgICAgICAgICAgVW5vQ1NTKHsgbW9kZTogJ2dsb2JhbCcgfSksXG4gICAgICAgICAgICBDb21wb25lbnRzKHtcbiAgICAgICAgICAgICAgICBkaXJzOiBbJ2NvbXBvbmVudHMnLCAnbGF5b3V0cyddLFxuICAgICAgICAgICAgICAgIGV4dGVuc2lvbnM6IFsndnVlJ10sXG4gICAgICAgICAgICAgICAgZHRzOiAnd2ViLmNvbXBvbmVudHMuZC50cycsXG4gICAgICAgICAgICAgICAgaW5jbHVkZTogWy9cXC52dWUkLywgL1xcLnZ1ZVxcP3Z1ZS8sIC9cXC50c3gkL10sXG4gICAgICAgICAgICAgICAgZXhjbHVkZTogWy9bXFxcXC9dbGF5b3V0c1tcXFxcL11sYXlvdXRcXC52dWUkL10sXG4gICAgICAgICAgICAgICAgcmVzb2x2ZXJzOiBbTmFpdmVVaVJlc29sdmVyKCldXG4gICAgICAgICAgICB9KSxcbiAgICAgICAgICAgIGNvbXByZXNzaW9uKHsgdGhyZXNob2xkOiAxMDI0MCB9KVxuICAgICAgICBdXG4gICAgfVxufSlcbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxcY2hhdC13ZWItc2VydmljZVxcXFxjaGF0LXdlYi1iYXNlLWN1c3RvbWVyXFxcXHdlYlxcXFxjb25maWdcXFxcbW9kdWxlc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxcY2hhdC13ZWItc2VydmljZVxcXFxjaGF0LXdlYi1iYXNlLWN1c3RvbWVyXFxcXHdlYlxcXFxjb25maWdcXFxcbW9kdWxlc1xcXFx2aXRlLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9GOi9jaGF0LXdlYi1zZXJ2aWNlL2NoYXQtd2ViLWJhc2UtY3VzdG9tZXIvd2ViL2NvbmZpZy9tb2R1bGVzL3ZpdGUudHNcIjtpbXBvcnQgeyByZXNvbHZlIH0gZnJvbSAncGF0aCdcbmltcG9ydCBkb3RlbnYgZnJvbSAnZG90ZW52J1xuXG4vKipcdTUzRUFcdTYyOEEgTk9ERV9XRUJfIFx1NTI0RFx1N0YwMFx1NkNFOFx1NTE2NVx1NTIzMCBpbXBvcnQubWV0YS5lbnZcdUZGMENcdTkwN0ZcdTUxNERcdTYyOEFcdThGREJcdTdBMEJcdTczQUZcdTU4ODNcdTUxNjhcdTkwRThcdTYyNTNcdThGREJcdTUyNERcdTdBRUZcdTUzMDVcdTMwMDIqKi9cbmV4cG9ydCBmdW5jdGlvbiBmZXRjaEVudlNlcnZpY2UobW9kZTogc3RyaW5nKSB7XG4gICAgY29uc3QgY29uZmlnID0gZG90ZW52LmNvbmZpZyh7IHBhdGg6IHJlc29sdmUocHJvY2Vzcy5jd2QoKSwgYGVudi8uZW52LiR7bW9kZX1gKSB9KS5wYXJzZWQgPz8ge31cbiAgICBjb25zdCBkZWZpbmVkOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge31cbiAgICBPYmplY3QuZW50cmllcyhjb25maWcpLmZvckVhY2goKFtrZXksIHZhbHVlXSkgPT4ge1xuICAgICAgICBpZiAoa2V5LnN0YXJ0c1dpdGgoJ05PREVfV0VCXycpKSB7XG4gICAgICAgICAgICBkZWZpbmVkW2BpbXBvcnQubWV0YS5lbnYuJHtrZXl9YF0gPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSlcbiAgICAgICAgfVxuICAgIH0pXG4gICAgcmV0dXJuIGRlZmluZWRcbn0iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkY6XFxcXGNoYXQtd2ViLXNlcnZpY2VcXFxcY2hhdC13ZWItYmFzZS1jdXN0b21lclxcXFx3ZWJcXFxcY29uZmlnXFxcXG1vZHVsZXNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkY6XFxcXGNoYXQtd2ViLXNlcnZpY2VcXFxcY2hhdC13ZWItYmFzZS1jdXN0b21lclxcXFx3ZWJcXFxcY29uZmlnXFxcXG1vZHVsZXNcXFxcdnVlLWZpbGUudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6L2NoYXQtd2ViLXNlcnZpY2UvY2hhdC13ZWItYmFzZS1jdXN0b21lci93ZWIvY29uZmlnL21vZHVsZXMvdnVlLWZpbGUudHNcIjtpbXBvcnQgeyByZWxhdGl2ZSB9IGZyb20gJ3BhdGgnXG5pbXBvcnQgdHlwZSB7IFBsdWdpbiB9IGZyb20gJ3ZpdGUnXG5cbi8qKlx1NzUxRlx1NEVBN1x1Njc4NFx1NUVGQVx1OUVEOFx1OEJBNFx1NEUwRFx1NjMwMiBfX2ZpbGVcdTMwMDJcdTUxOTlcdThGREJcdTdFQzRcdTRFRjZcdTVCRkNcdTUxRkFcdUZGMENcdTkwN0ZcdTUxNERcdTYyNTNcdTUzMDVcdTY1RjZcdTg4QUJcdTY0NDdcdTYzODlcdTMwMDIqKi9cbmV4cG9ydCBmdW5jdGlvbiB2dWVGaWxlUGx1Z2luKCk6IFBsdWdpbiB7XG4gICAgbGV0IHJvb3QgPSAnJ1xuICAgIHJldHVybiB7XG4gICAgICAgIG5hbWU6ICd2dWUtZmlsZScsXG4gICAgICAgIGVuZm9yY2U6ICdwb3N0JyxcbiAgICAgICAgY29uZmlnUmVzb2x2ZWQoY29uZmlnKSB7XG4gICAgICAgICAgICByb290ID0gY29uZmlnLnJvb3RcbiAgICAgICAgfSxcbiAgICAgICAgdHJhbnNmb3JtKGNvZGUsIGlkKSB7XG4gICAgICAgICAgICBjb25zdCBmaWxlbmFtZSA9IGlkLnNwbGl0KCc/JylbMF1cbiAgICAgICAgICAgIGlmICghZmlsZW5hbWUuZW5kc1dpdGgoJy52dWUnKSB8fCBpZC5pbmNsdWRlcygndHlwZT0nKSB8fCAhY29kZS5pbmNsdWRlcygnX3NmY19tYWluJykpIHJldHVyblxuICAgICAgICAgICAgY29uc3QgZmlsZSA9IEpTT04uc3RyaW5naWZ5KHJlbGF0aXZlKHJvb3QsIGZpbGVuYW1lKS5yZXBsYWNlKC9cXFxcL2csICcvJykpXG4gICAgICAgICAgICBjb25zdCBleHBvcnRlZCA9IGNvZGUucmVwbGFjZShcbiAgICAgICAgICAgICAgICAvZXhwb3J0IGRlZmF1bHQgXFwvXFwqI19fUFVSRV9fXFwqXFwvX2V4cG9ydF9zZmNcXChfc2ZjX21haW4sIFxcWyhbXFxzXFxTXSo/KVxcXVxcKS8sXG4gICAgICAgICAgICAgICAgKF8sIHByb3BzOiBzdHJpbmcpID0+XG4gICAgICAgICAgICAgICAgICAgIGBleHBvcnQgZGVmYXVsdCAvKiNfX1BVUkVfXyovX2V4cG9ydF9zZmMoX3NmY19tYWluLCBbJHtwcm9wc30ke3Byb3BzLnRyaW0oKSA/ICcsICcgOiAnJ31bJ19fZmlsZScsICR7ZmlsZX1dXSlgXG4gICAgICAgICAgICApXG4gICAgICAgICAgICBpZiAoZXhwb3J0ZWQgIT09IGNvZGUpIHJldHVybiBleHBvcnRlZFxuICAgICAgICAgICAgY29uc3QgcGxhaW4gPSBjb2RlLnJlcGxhY2UoXG4gICAgICAgICAgICAgICAgL2V4cG9ydCBkZWZhdWx0IF9zZmNfbWFpblxcYi8sXG4gICAgICAgICAgICAgICAgYGV4cG9ydCBkZWZhdWx0ICgoX3NmY19tYWluLl9fdmNjT3B0cyB8fCBfc2ZjX21haW4pLl9fZmlsZSA9ICR7ZmlsZX0sIF9zZmNfbWFpbilgXG4gICAgICAgICAgICApXG4gICAgICAgICAgICBpZiAocGxhaW4gIT09IGNvZGUpIHJldHVybiBwbGFpblxuICAgICAgICAgICAgcmV0dXJuIGAke2NvZGV9XFxuOyhfc2ZjX21haW4uX192Y2NPcHRzIHx8IF9zZmNfbWFpbikuX19maWxlID0gJHtmaWxlfVxcbmBcbiAgICAgICAgfVxuICAgIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBc1UsU0FBUyxXQUFBQSxnQkFBZTtBQUM5VixTQUFTLG9CQUFxRDtBQUM5RCxPQUFPLFNBQVM7QUFDaEIsT0FBTyxZQUFZO0FBQ25CLE9BQU8sWUFBWTtBQUNuQixPQUFPLGVBQWU7QUFDdEIsT0FBTyxnQkFBZ0I7QUFDdkIsU0FBUyx1QkFBdUI7QUFDaEMsT0FBTyxpQkFBaUI7OztBQ1IrVSxTQUFTLGVBQWU7QUFDL1gsT0FBTyxZQUFZO0FBR1osU0FBUyxnQkFBZ0IsTUFBYztBQUMxQyxRQUFNLFNBQVMsT0FBTyxPQUFPLEVBQUUsTUFBTSxRQUFRLFFBQVEsSUFBSSxHQUFHLFlBQVksSUFBSSxFQUFFLEVBQUUsQ0FBQyxFQUFFLFVBQVUsQ0FBQztBQUM5RixRQUFNLFVBQWtDLENBQUM7QUFDekMsU0FBTyxRQUFRLE1BQU0sRUFBRSxRQUFRLENBQUMsQ0FBQyxLQUFLLEtBQUssTUFBTTtBQUM3QyxRQUFJLElBQUksV0FBVyxXQUFXLEdBQUc7QUFDN0IsY0FBUSxtQkFBbUIsR0FBRyxFQUFFLElBQUksS0FBSyxVQUFVLEtBQUs7QUFBQSxJQUM1RDtBQUFBLEVBQ0osQ0FBQztBQUNELFNBQU87QUFDWDs7O0FDYitXLFNBQVMsZ0JBQWdCO0FBSWpZLFNBQVMsZ0JBQXdCO0FBQ3BDLE1BQUksT0FBTztBQUNYLFNBQU87QUFBQSxJQUNILE1BQU07QUFBQSxJQUNOLFNBQVM7QUFBQSxJQUNULGVBQWUsUUFBUTtBQUNuQixhQUFPLE9BQU87QUFBQSxJQUNsQjtBQUFBLElBQ0EsVUFBVSxNQUFNLElBQUk7QUFDaEIsWUFBTSxXQUFXLEdBQUcsTUFBTSxHQUFHLEVBQUUsQ0FBQztBQUNoQyxVQUFJLENBQUMsU0FBUyxTQUFTLE1BQU0sS0FBSyxHQUFHLFNBQVMsT0FBTyxLQUFLLENBQUMsS0FBSyxTQUFTLFdBQVcsRUFBRztBQUN2RixZQUFNLE9BQU8sS0FBSyxVQUFVLFNBQVMsTUFBTSxRQUFRLEVBQUUsUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUN4RSxZQUFNLFdBQVcsS0FBSztBQUFBLFFBQ2xCO0FBQUEsUUFDQSxDQUFDLEdBQUcsVUFDQSx1REFBdUQsS0FBSyxHQUFHLE1BQU0sS0FBSyxJQUFJLE9BQU8sRUFBRSxjQUFjLElBQUk7QUFBQSxNQUNqSDtBQUNBLFVBQUksYUFBYSxLQUFNLFFBQU87QUFDOUIsWUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNmO0FBQUEsUUFDQSwrREFBK0QsSUFBSTtBQUFBLE1BQ3ZFO0FBQ0EsVUFBSSxVQUFVLEtBQU0sUUFBTztBQUMzQixhQUFPLEdBQUcsSUFBSTtBQUFBLCtDQUFrRCxJQUFJO0FBQUE7QUFBQSxJQUN4RTtBQUFBLEVBQ0o7QUFDSjs7O0FGOUJBLElBQU0sbUNBQW1DO0FBV3pDLElBQU8sc0JBQVEsYUFBYSxDQUFDLEVBQUUsTUFBTSxXQUFXLE1BQTZCO0FBQ3pFLFNBQU87QUFBQSxJQUNILE1BQU1DLFNBQVEsZ0NBQVM7QUFBQSxJQUN2QixXQUFXLENBQUMsU0FBUyxXQUFXO0FBQUEsSUFDaEMsUUFBUSxnQkFBZ0IsSUFBSTtBQUFBLElBQzVCLFNBQVM7QUFBQSxNQUNMLE9BQU87QUFBQSxRQUNILEtBQUtBLFNBQVEsa0NBQVcsSUFBSTtBQUFBLE1BQ2hDO0FBQUEsSUFDSjtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0gsZUFBZTtBQUFBLFFBQ1gsUUFBUTtBQUFBLFVBQ0osUUFBUSxhQUFhLFFBQVE7QUFBQSxRQUNqQztBQUFBLE1BQ0o7QUFBQSxJQUNKO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDSixPQUFPO0FBQUEsUUFDSCxRQUFRO0FBQUEsVUFDSixRQUFRO0FBQUEsVUFDUixPQUFPLFNBQVM7QUFDWixrQkFBTSxRQUFRLFFBQVEsT0FBTyxJQUFJLE1BQU0sR0FBRyxFQUFFLENBQUM7QUFDN0MsZ0JBQUksNERBQTRELEtBQUssSUFBSSxHQUFHO0FBQ3hFLHFCQUFPLFFBQVE7QUFBQSxZQUNuQjtBQUFBLFVBQ0o7QUFBQSxVQUNBLElBQUk7QUFBQSxVQUNKLGNBQWM7QUFBQSxVQUNkLFNBQVM7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNWO0FBQUEsUUFDSjtBQUFBLE1BQ0o7QUFBQSxJQUNKO0FBQUEsSUFDQSxLQUFLO0FBQUEsTUFDRCxZQUFZLGFBQ04sT0FDQTtBQUFBLFFBQ0k7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0o7QUFBQSxNQUNOLFVBQVUsQ0FBQyxXQUFXLHNCQUFzQjtBQUFBLElBQ2hEO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDTCxJQUFJO0FBQUEsTUFDSixjQUFjO0FBQUEsTUFDZCxPQUFPO0FBQUEsTUFDUCxVQUFVLEVBQUUsZUFBZSxZQUFZLENBQUM7QUFBQSxNQUN4QyxPQUFPLEVBQUUsTUFBTSxTQUFTLENBQUM7QUFBQSxNQUN6QixXQUFXO0FBQUEsUUFDUCxNQUFNLENBQUMsY0FBYyxTQUFTO0FBQUEsUUFDOUIsWUFBWSxDQUFDLEtBQUs7QUFBQSxRQUNsQixLQUFLO0FBQUEsUUFDTCxTQUFTLENBQUMsVUFBVSxjQUFjLFFBQVE7QUFBQSxRQUMxQyxTQUFTLENBQUMsK0JBQStCO0FBQUEsUUFDekMsV0FBVyxDQUFDLGdCQUFnQixDQUFDO0FBQUEsTUFDakMsQ0FBQztBQUFBLE1BQ0QsWUFBWSxFQUFFLFdBQVcsTUFBTSxDQUFDO0FBQUEsSUFDcEM7QUFBQSxFQUNKO0FBQ0osQ0FBQzsiLAogICJuYW1lcyI6IFsicmVzb2x2ZSIsICJyZXNvbHZlIl0KfQo=
