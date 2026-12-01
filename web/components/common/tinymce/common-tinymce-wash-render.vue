<script lang="tsx">
import { defineComponent, computed, CSSProperties } from 'vue'
import { changeColor, composite } from 'seemly'
import { useThemeVars } from 'naive-ui'

export default defineComponent({
    name: 'CommonTinymceWashRender',
    props: {
        /**编辑器默认内容**/
        content: { type: String, default: '' }
    },
    setup(props, ctx) {
        const vars = useThemeVars()
        const styled = computed<CSSProperties>(() => {
            return {
                '--non-color': vars.value.primaryColor,
                '--non-background-color': composite(vars.value.bodyColor, changeColor(vars.value.primaryColor, { alpha: 0.16 }))
            }
        })

        return () => <div class="common-tinymce-wash-render" style={styled.value} v-html={props.content}></div>
    }
})
</script>

<style lang="scss" scoped>
.common-tinymce-wash-render {
    position: relative;
    :deep(p) {
        margin: 0;
        line-height: 24px;
    }
    :deep(.non-editable) {
        font-size: 12px;
        font-weight: 600;
        line-height: 20px;
        display: inline-block;
        margin: 0 2px;
        color: var(--non-color);
        background-color: var(--non-background-color);
        border-radius: 3px;
        padding: 0 4px;
        outline: none;
        pointer-events: none;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
        transition:
            color 0.3s var(--n-bezier),
            border-color 0.3s var(--n-bezier),
            background-color 0.3s var(--n-bezier);
    }
}
</style>
