<script lang="tsx">
import { computed, defineComponent, inject, onMounted, ref, watch, PropType } from 'vue'
import { useState } from '@/hooks/modules/hook-state'
import { useThemeVars } from 'naive-ui'
import { useVModels } from '@vueuse/core'
import { isEmpty } from '@/utils'
import tinymce, { Editor } from 'tinymce/tinymce'
import 'tinymce/themes/silver'
import 'tinymce/icons/default'
import 'tinymce/models/dom'
import 'tinymce/plugins/autoresize'
import 'tinymce/skins/ui/oxide/skin.min.css'

export default defineComponent({
    name: 'CommonBaseTinymceEditor',
    emits: ['focus', 'blur', 'change', 'ready', 'update:htmlContent', 'update:textContent'],
    props: {
        /**编辑内容**/
        value: { type: String as PropType<string | undefined>, default: '' },
        /**禁用编辑**/
        disabled: { type: Boolean, default: false },
        /**编辑器最小高度**/
        height: { type: Number, default: 280 },
        /**占位提示**/
        placeholder: { type: String, default: '请输入内容' },
        /**编辑器默认内容**/
        htmlContent: { type: String, default: '' },
        /**编辑器纯文本内容**/
        textContent: { type: String, default: '' },
        /**初始化时是否触发change事件**/
        initChange: { type: Boolean, default: false }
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
            content: '',
            text: ''
        })

        const statusColor = computed(() => {
            const status = formItem?.mergedValidationStatus?.value
            if (status === 'error') return vars.value.errorColor
            if (status === 'warning') return vars.value.warningColor
            return vars.value.primaryColorHover
        })

        onMounted(async () => {
            return await fetchCreateTinymce().then(async ([vm]) => {
                await setState({ loading: false })
                await fetchWriteContent(htmlContent.value)
                const { html, text } = await fetchReadContent(vm)
                return await setState({ content: html, text: text }).then(async () => {
                    if (props.initChange) {
                        await fetchEmitContent({ html, text })
                        await emit('change', { vm, html, text })
                    }
                    return await emit('ready', { vm, html, text })
                })
            })
        })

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
            if (!editor.value) {
                return false
            } else if (!element) {
                return editor.value.setContent('')
            } else if (element !== state.content) {
                return editor.value.setContent(element)
            }
        }

        async function fetchEmitContent(scope: { html: string; text: string }) {
            textContent.value = scope.text
            return (htmlContent.value = scope.html)
        }

        /**主题、模型、图标和插件已随模块打包，禁止再按页面路径请求静态资源。**/
        async function fetchCreateTinymce() {
            return tinymce.init({
                target: textarea.value,
                license_key: 'gpl',
                skin: false,
                content_css: false,
                content_style: [
                    `html {
                        margin: 0;
                        font-size: 14px;
                        color: var(--text-color, ${vars.value.textColor2});
                    }`,
                    `body {
                        margin: 0;
                        padding: 5px 10px 24px 8px !important;
                        caret-color: var(--caret-color, ${vars.value.primaryColor});
                    }`,
                    `p {
                        margin: 0;
                        line-height: 22px
                    }`,
                    `.mce-content-body[data-mce-placeholder]:not(.mce-visualblocks)::before {
                        color: ${vars.value.placeholderColor};
                        content: attr(data-mce-placeholder);
                        position: absolute;
                    }`,
                    `.mce-content-body:not([dir=rtl])[data-mce-placeholder]:not(.mce-visualblocks)::before {
                        left: 10px;
                    }`
                ].join('\n'),
                placeholder: props.placeholder,
                editable_root: !disabled.value, //是否禁用
                height: props.height,
                min_height: 40, //最小高度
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
                        vm.dom.setStyle(vm.getDoc().documentElement, 'height', `${props.height}px`)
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
                                await setState({ content: html, text })
                                await fetchEmitContent({ html, text })
                                return emit('change', { event, vm, html, text })
                            }
                        }
                    })
                    vm.on('input', async event => {
                        return await fetchReadContent(vm).then(async ({ text, html }) => {
                            await setState({ content: html, text })
                            await fetchEmitContent({ html, text })
                            return await emit('change', { event, vm, html, text })
                        })
                    })
                    vm.on('change', async event => {
                        return await fetchReadContent(vm).then(async ({ text, html }) => {
                            await setState({ content: html, text })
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
            <common-base-element
                style={{ '--status-color': statusColor.value }}
                class={{
                    'common-base-tinymce-editor': true,
                    'is-focus': state.focus && !disabled.value,
                    'is-disabled': disabled.value,
                    'is-status': ['error', 'warning'].includes(formItem?.mergedValidationStatus?.value)
                }}
            >
                <div class="common-base-tinymce__wrapper relative">
                    <textarea ref={textarea}></textarea>
                    {isEmpty(htmlContent.value) && isEmpty(textContent.value) && props.disabled && (
                        <n-p class="absolute top--8 left-10  select-none line-height-22 text-[var(--placeholder-color)]">
                            {props.placeholder}
                        </n-p>
                    )}
                </div>
            </common-base-element>
        )
    }
})
</script>

<style lang="scss" scoped>
.common-base-tinymce-editor {
    display: block;
    width: 100%;
    max-width: 100%;
    :deep(.tox-tinymce) {
        border: 1px solid var(--border-color);
        border-radius: var(--border-radius);
        transition:
            color 0.3s var(--n-bezier),
            border-color 0.3s var(--n-bezier),
            background-color 0.3s var(--n-bezier),
            box-shadow 0.3s var(--n-bezier);
    }
    :deep(.tox-edit-area__iframe) {
        background-color: var(--input-color);
    }
    &.is-disabled {
        cursor: not-allowed;
        :deep(.tox-tinymce) {
            border-color: var(--border-color);
            box-shadow: none;
        }
        :deep(.tox-edit-area__iframe) {
            background-color: var(--input-color-disabled);
        }
    }
    &.is-status :deep(.tox-tinymce) {
        border-color: var(--status-color);
    }
    &.is-focus :deep(.tox-tinymce) {
        border-color: var(--status-color, var(--primary-color-hover));
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--status-color, var(--primary-color-hover)) 20%, transparent);
    }
}
</style>
