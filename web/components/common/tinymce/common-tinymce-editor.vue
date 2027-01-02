<script lang="tsx">
import { computed, defineComponent, inject, onMounted, ref, watch, PropType } from 'vue'
import { changeColor, composite } from 'seemly'
import { useVModels } from '@vueuse/core'
import { useThemeVars } from 'naive-ui'
import { useState } from '@/hooks'
import { isEmpty } from '@/utils'
import type { Editor, TinyMCE } from 'tinymce'
import 'tinymce/skins/ui/oxide/skin.min.css'

let tinymceModule: Promise<TinyMCE> | null = null

/**主题、模型、图标和插件只在浏览器里加载，避免 SSR 执行 tinymce。**/
async function loadTinymce() {
    if (typeof window === 'undefined') {
        return Promise.reject(new Error('tinymce 仅在浏览器环境初始化'))
    }
    try {
        return (tinymceModule ||= import('tinymce/tinymce').then(async module => {
            const tinymce = (module.default ?? module) as TinyMCE
            window.tinymce = tinymce
            await Promise.all([
                import('tinymce/themes/silver'),
                import('tinymce/icons/default'),
                import('tinymce/models/dom'),
                import('tinymce/plugins/autoresize')
            ])
            return tinymce
        }))
    } catch (error) {
        tinymceModule = null
        throw error
    }
}

export default defineComponent({
    name: 'CommonTinymceEditor',
    emits: ['focus', 'blur', 'change', 'ready', 'update:htmlContent', 'update:textContent'],
    props: {
        /**编辑内容**/
        value: { type: String as PropType<string | undefined>, default: '' },
        /**禁用编辑**/
        disabled: { type: Boolean, default: false },
        /**编辑器最小高度**/
        minHeight: { type: Number, default: 80 },
        /**占位提示**/
        placeholder: { type: String, default: '请输入模板内容' },
        /**编辑器默认内容**/
        htmlContent: { type: String, default: '' },
        /**编辑器纯文本内容**/
        textContent: { type: String, default: '' },
        /**初始化时是否触发change事件**/
        initChange: { type: Boolean, default: false },
        /**是否显示插入变量按钮**/
        showInsert: { type: Boolean, default: false }
    },
    setup(props, { emit }) {
        const textarea = ref<HTMLTextAreaElement>()
        const vars = useThemeVars()
        const formItem = inject<Omix | null>('n-form-item', null)
        const editor = ref<Editor>()
        const { disabled, htmlContent, textContent } = useVModels(props, emit)
        const { state, setState } = useState({
            visible: false,
            loading: true,
            subclass: false,
            focus: false,
            html: '',
            text: ''
        })
        /**状态主题样式**/
        const statusColor = computed(() => {
            const status = formItem?.mergedValidationStatus?.value
            if (status === 'error') return vars.value.errorColor
            if (status === 'warning') return vars.value.warningColor
            return vars.value.primaryColorHover
        })
        /**变量节点配色：对齐 n-button type="primary" secondary，主题色叠 16% 透明度。**/
        const tokenStyle = computed(() => {
            const color = vars.value.primaryColor
            return {
                color,
                backgroundColor: composite(vars.value.bodyColor, changeColor(color, { alpha: 0.16 }))
            }
        })
        /**容器节点样式**/
        const className = computed(() => ({
            'common-base-tinymce__wrapper relative': true,
            'is-focus': state.focus && !disabled.value,
            'is-disabled': disabled.value,
            'is-status': ['error', 'warning'].includes(formItem?.mergedValidationStatus?.value)
        }))

        onMounted(async () => {
            if (typeof window === 'undefined') return
            return await fetchCreateTinymce().then(async ([vm]) => {
                await setState({ loading: false })
                await fetchWriteContent(htmlContent.value)
                const { html, text } = await fetchReadContent(vm)
                return await setState({ html, text }).then(async () => {
                    if (props.initChange) {
                        await fetchEmitContent({ html, text })
                        await emit('change', { vm, html, text })
                    }
                    return await emit('ready', { vm, html, text })
                })
            })
        })

        /**插入内容、节点**/
        async function fetchInsertContent(element: string) {
            if (!editor.value) return false
            return await editor.value.insertContent(element)
        }

        /**获取Content**/
        async function fetchReadContent(vm: Editor) {
            const html = vm.getContent()
            const text = vm.getContent({ format: 'text' })
            if (text !== '\n' && text.endsWith('\n')) {
                return { vm, html, text: text.slice(0, -1) }
            } else {
                return { vm, html, text }
            }
        }

        /**设置Content**/
        watch(() => htmlContent.value, fetchWriteContent)
        async function fetchWriteContent(element: string) {
            if (!editor.value) return false
            if (!element) {
                return editor.value.setContent('')
            } else if (element !== state.html) {
                return editor.value.setContent(element)
            }
        }

        async function fetchEmitContent(scope: { html: string; text: string }) {
            textContent.value = scope.text
            return (htmlContent.value = scope.html)
        }

        /**主题、模型、图标和插件已随模块打包，禁止再按页面路径请求静态资源。**/
        async function fetchCreateTinymce() {
            const tinymce = await loadTinymce()
            return tinymce.init({
                target: textarea.value,
                license_key: 'gpl',
                skin: false,
                content_css: false,
                content_style: [
                    `html {
                        margin: 0;
                        font-size: 14px;
                        min-height: ${props.minHeight}px;
                        color: var(--text-color, ${vars.value.textColor2});
                    }`,
                    `body {
                        box-sizing: border-box;
                        min-height: ${props.minHeight}px;
                        color: var(--text-color, ${vars.value.textColor2});
                    }`,
                    `p {
                        margin: 0;
                        line-height: 24px
                    }`,
                    `.mce-content-body[data-mce-placeholder]:not(.mce-visualblocks)::before {
                        color: ${vars.value.placeholderColor};
                        content: attr(data-mce-placeholder);
                        position: absolute;
                    }`,
                    `.mce-content-body:not([dir=rtl])[data-mce-placeholder]:not(.mce-visualblocks)::before {
                        left: 10px;
                    }`,
                    `.non-editable {
                        font-size: 12px;
                        font-weight: 600;
                        line-height: 20px;
                        display: inline-block;
                        margin: 0 2px;
                        color: ${tokenStyle.value.color};
                        background-color: ${tokenStyle.value.backgroundColor};
                        border-radius: 3px;
                        padding: 0 4px;
                        outline: none;
                        pointer-events: none;
                        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
                    }`
                ].join('\n'),
                placeholder: props.placeholder,
                editable_root: !disabled.value, //是否禁用
                min_height: props.minHeight, //最小高度
                menubar: false, // 顶部菜单栏
                toolbar: false, // 自定义工具栏
                statusbar: false, // 隐藏底部状态栏
                plugins: 'autoresize', //自动调整高度
                autoresize_bottom_margin: 0,
                paste_as_text: true, //粘贴纯文本
                paste_block_drop: true, //禁用内容拖放
                noneditable_class: 'non-editable', //禁用变量
                newline_behavior: 'invert', //回车不插入p标签
                font_size_input_default_unit: 'px', //设置默认字体单位
                init_content_sync: true, //减少初始化闪烁
                promotion: false,
                branding: false,
                setup: (vm: Editor) => {
                    vm.on('init', async () => {
                        editor.value = vm
                        // vm.dom.setStyle(vm.getDoc().documentElement, 'min-height', `${props.minHeight}px`)
                        return fetchEditorState()
                    })
                    vm.on('focus', async event => {
                        return await setState({ visible: true, focus: true }).then(() => {
                            return emit('focus', { event, vm })
                        })
                    })
                    vm.on('blur', async event => {
                        return await setState({ visible: false, focus: false }).then(() => {
                            return emit('blur', { event, vm })
                        })
                    })
                    vm.on('keyup', async event => {
                        if (event.key === 'Backspace') {
                            const { text, html } = await fetchReadContent(vm)
                            if (text === '' && html === '') {
                                await setState({ html, text })
                                await fetchEmitContent({ html, text })
                                return emit('change', { event, vm, html, text })
                            }
                        }
                    })
                    vm.on('input', async event => {
                        return await fetchReadContent(vm).then(async ({ text, html }) => {
                            await setState({ html, text })
                            await fetchEmitContent({ html, text })
                            console.log({ html, text })
                            return await emit('change', { event, vm, html, text })
                        })
                    })
                    vm.on('change', async event => {
                        return await fetchReadContent(vm).then(async ({ text, html }) => {
                            await setState({ html, text })
                            await fetchEmitContent({ html, text })
                            return emit('change', { event, vm, html, text })
                        })
                    })
                }
            })
        }

        watch(() => [formItem?.mergedValidationStatus?.value, disabled.value], fetchEditorState)
        function fetchEditorState() {
            if (!editor.value) {
                return false
            } else {
                editor.value.mode.set(disabled.value ? 'readonly' : 'design')
                editor.value.getBody().setAttribute('contenteditable', disabled.value ? 'false' : 'true')
                editor.value.dom.setStyles(editor.value.getDoc().documentElement, {
                    '--caret-color': statusColor.value,
                    '--text-color': disabled.value ? vars.value.textColorDisabled : vars.value.textColor2
                })
            }
        }

        return () => (
            <common-base-element class="common-base-tinymce-editor w-full max-w-full">
                <div class={className.value} style={{ '--status-color': statusColor.value }}>
                    <textarea ref={textarea}></textarea>
                    {isEmpty(htmlContent.value) && isEmpty(textContent.value) && props.disabled && (
                        <n-p class="absolute top--8 left-10  select-none line-height-22 text-[var(--placeholder-color)]">
                            {props.placeholder}
                        </n-p>
                    )}
                    <common-tinymce-editor-configer
                        class="p-block-5 overflow-hidden"
                        show-insert={props.showInsert}
                        on-insert={fetchInsertContent}
                        html-content={htmlContent.value}
                        text-content={textContent.value}
                    ></common-tinymce-editor-configer>
                </div>
            </common-base-element>
        )
    }
})
</script>

<style lang="scss" scoped>
.common-base-tinymce__wrapper {
    border: 1px solid var(--border-color);
    border-radius: var(--border-radius);
    background-color: var(--input-color);
    transition:
        color 0.3s var(--n-bezier),
        border-color 0.3s var(--n-bezier),
        background-color 0.3s var(--n-bezier),
        box-shadow 0.3s var(--n-bezier);
    :deep(.tox-tinymce) {
        border: none;
        box-shadow: none;
        border-radius: var(--border-radius);
    }
    :deep(.tox-edit-area__iframe) {
        background-color: transparent;
    }
    &.is-disabled {
        cursor: not-allowed;
        background-color: var(--input-color-disabled);
    }
    &.is-status {
        border-color: var(--status-color);
    }
    &.is-focus {
        border-color: var(--status-color, var(--primary-color-hover));
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--status-color, var(--primary-color-hover)) 20%, transparent);
    }
}
</style>
