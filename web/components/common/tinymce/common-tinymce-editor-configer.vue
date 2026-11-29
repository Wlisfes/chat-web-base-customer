<script lang="tsx">
import { computed, defineComponent, h } from 'vue'
import { HelpFilled } from '@vicons/carbon'
import { useState } from '@/hooks'

export default defineComponent({
    name: 'CommonTinymceEditorConfiger',
    emits: ['-insert'],
    props: {
        /**编辑器默认内容**/
        htmlContent: { type: String, default: '' },
        /**编辑器纯文本内容**/
        textContent: { type: String, default: '' }
    },
    setup(props, { emit, slots }) {
        const { state, setState } = useState({
            hint: false,
            items: ['sign', 'string', 'url', 'phone', 'date']
        })

        /**纯 Ascii 走 160/153，含非 Ascii 走 70/67。变量按字面长度计入。**/
        const faseNode = computed(() => {
            const text = props.textContent.replace(/\r\n|\r/g, '\n')
            const ascii = /^[\x00-\x7F]*$/.test(text)
            const limit = ascii ? 160 : 70
            const segment = ascii ? 153 : 67
            const length = text.length
            const count = length === 0 ? 0 : length <= limit ? 1 : Math.ceil(length / segment)
            return { length, limit, count }
        })

        async function fetchClick(text: string) {
            const tagName = `<span class="non-editable">{${text}}</span>`
            return emit('-insert', tagName)
        }

        return () => (
            <div class="common-tinymce-editor-configer font-mono flex justify-between p-inline-5 select-none">
                <div class="flex flex-1 items-center gap-x-6">
                    <common-base-button secondary class="h-20!" type="primary" size="tiny" icon="nest-issues-book">
                        插入变量:
                    </common-base-button>
                    {state.items.map(text => (
                        <common-base-button class="h-20!" size="tiny" type="info" dashed strong onClick={() => fetchClick(text)}>
                            {`{${text}}`}
                        </common-base-button>
                    ))}
                </div>
                <div class="flex items-center gap-x-6 text-12 line-height-20">
                    <n-text depth={3}>{`${faseNode.value.length}/${faseNode.value.limit}`}</n-text>
                    <n-tag type="success" size="small" round bordered={false} class="h-20 text-12 p-inline-8!">
                        {`${faseNode.value.count} 条`}
                    </n-tag>
                    <common-base-popover
                        offset-x={7}
                        class="max-w-360"
                        placement="top-end"
                        v-model:visible={state.hint}
                        on-clickoutside={() => setState({ hint: false })}
                    >
                        <common-base-trigger-popover v-model:visible={state.hint} class="flex items-center cursor-pointer">
                            <n-icon size={16}>{h(HelpFilled)}</n-icon>
                        </common-base-trigger-popover>
                        <common-base-content-popover>
                            非Ascii码短信内容第一条按70字符计算，超过70字符按67字/条计算；Ascii码短信内容第一条按160字计算，超过则按153字/条计算。
                        </common-base-content-popover>
                    </common-base-popover>
                </div>
            </div>
        )
    }
})
</script>
