type Omix<T = Record<string, any>> = T & Record<string, any>

declare module '*.vue' {
    import type { DefineComponent } from 'vue'
    const component: DefineComponent<{}, {}, any>
    export default component
}

/**tinymce 6 只给包入口提供类型，子路径模块是副作用注册。**/
declare module 'tinymce/tinymce' {
    import type { TinyMCE } from 'tinymce'
    const tinymce: TinyMCE
    export default tinymce
}

declare module 'tinymce/themes/silver'
declare module 'tinymce/icons/default'
declare module 'tinymce/models/dom'
declare module 'tinymce/plugins/autoresize'
declare module 'tinymce/skins/ui/oxide/skin.min.css'
