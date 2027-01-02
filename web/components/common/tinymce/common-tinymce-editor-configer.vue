<script lang="tsx">
import { computed, defineComponent, h } from 'vue'
import { HelpFilled } from '@vicons/carbon'
import { useState } from '@/hooks'

export default defineComponent({
    name: 'CommonTinymceEditorConfiger',
    emits: ['-insert'],
    props: {
        /**是否显示插入变量按钮**/
        showInsert: { type: Boolean, default: false },
        /**编辑器默认内容**/
        htmlContent: { type: String, default: '' },
        /**编辑器纯文本内容**/
        textContent: { type: String, default: '' }
    },
    setup(props, { emit, slots }) {
        const { state } = useState({
            hint: false,
            items: ['sign', 'string', 'code', 'url', 'phone', 'date']
        })

        /**已插入的变量名。同一个变量在一个模板里只能出现一次，对应按钮禁用。**/
        const usedItems = computed(() => {
            const names = new Set<string>()
            for (const match of props.textContent.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)) {
                names.add(match[1])
            }
            return names
        })

        /**纯 Ascii 走 160/153，含非 Ascii 走 70/67。{变量} 是占位符，不计入计费字数。**/
        const faseNode = computed(() => {
            const text = props.textContent.replace(/\r\n|\r/g, '\n').replace(/\{[A-Za-z][A-Za-z0-9_]*\}/g, '')
            const ascii = /^[\x00-\x7F]*$/.test(text)
            /**第一条上限：纯 Ascii 160、含中文 70**/
            const limit = ascii ? 160 : 70
            /**第二条起每段容量：纯 Ascii 153、含中文 67**/
            const segment = ascii ? 153 : 67
            const length = text.length
            /**条数：第一条按 limit，之后每 segment 算一段**/
            const count = length === 0 ? 0 : length <= limit ? 1 : 1 + Math.ceil((length - limit) / segment)
            /**左侧显示「当前条已用 / 当前条上限」，先扣掉前面几条的容量**/
            const used = count <= 1 ? length : length - limit - (count - 2) * segment
            const size = count <= 1 ? limit : segment

            return { length, limit, count, used, size }
        })

        async function fetchClick(text: string) {
            if (usedItems.value.has(text)) {
                return
            }
            const tagName = `<span class="non-editable">{${text}}</span>`
            return emit('-insert', tagName)
        }

        return () => (
            <div class="common-tinymce-editor-configer font-mono flex justify-between p-inline-5 select-none">
                {props.showInsert ? (
                    <div class="flex flex-1 items-center gap-x-6">
                        <common-base-button secondary class="h-20!" type="primary" size="tiny" icon="nest-issues-book">
                            插入变量:
                        </common-base-button>
                        {state.items.map(text => (
                            <common-base-button
                                class="h-20!"
                                size="tiny"
                                type="info"
                                dashed
                                strong
                                disabled={usedItems.value.has(text)}
                                onClick={() => fetchClick(text)}
                            >
                                {`{${text}}`}
                            </common-base-button>
                        ))}
                    </div>
                ) : (
                    <div class="flex-1"></div>
                )}
                <div class="flex items-center gap-x-6 text-12 line-height-20">
                    <div class="flex items-center overflow-hidden">
                        <n-text strong depth={1} type="primary">
                            {faseNode.value.used}
                        </n-text>
                        <n-text strong depth={3}>{`/${faseNode.value.size}`}</n-text>
                    </div>
                    <common-base-button class="h-20! p-is-6 p-ie-4" size="tiny" type="primary" strong secondary>
                        <span style={{ letterSpacing: '2px' }}>{`${faseNode.value.count}条`}</span>
                    </common-base-button>
                    <common-base-popover offset-x={5} class="max-w-360" trigger="hover" placement="top-end" v-model:visible={state.hint}>
                        <common-base-trigger-popover class="flex items-center cursor-pointer">
                            <common-base-button
                                class="h-20! p-inline-3!"
                                type="tertiary"
                                tertiary
                                icon-size={14}
                                icon={h(HelpFilled)}
                            ></common-base-button>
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
