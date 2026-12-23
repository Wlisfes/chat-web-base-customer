import { toRefs, computed, ref } from 'vue'
import { darkTheme, lightTheme } from 'naive-ui'
import { defineStore } from 'pinia'
import { isDarkLockedPath, themeOverrides } from '@/utils'
import { useState } from '@/hooks/modules/hook-state'
import { getRequestPath, useCoutext, AUTH } from '@/hooks/modules/hook-context'

export const useMouse = defineStore('APP_NEST_MOUSE_STORE', () => {
    const { cookies } = useCoutext()
    const currentPath = typeof window === 'undefined' ? getRequestPath() : window.location.pathname
    const { state, setState } = useState({
        /**主题**/
        theme: isDarkLockedPath(currentPath) ? 'dark' : (cookies.get(AUTH.APP_NEST_THEME) ?? 'light'),
        /**主题色**/
        primaryColor: cookies.get(AUTH.APP_NEST_PRIMARY_COLOR) ?? '#536dfe'
    })
    /**页面级强制主题，不写入 cookie，离开页面后恢复用户偏好。**/
    const forcedTheme = ref<'light' | 'dark' | null>(null)
    const activeTheme = computed(() => forcedTheme.value ?? state.theme)

    /**切换主题。强制主题期间只改偏好，当前页保持锁定。**/
    async function fetchThemeUpdate(theme?: 'light' | 'dark') {
        const next = theme ?? (state.theme === 'light' ? 'dark' : 'light')
        return await setState({ theme: next }).then(async () => {
            return await cookies.set(AUTH.APP_NEST_THEME, next)
        })
    }

    function lockTheme(theme: 'light' | 'dark') {
        forcedTheme.value = theme
    }

    function unlockTheme() {
        forcedTheme.value = null
    }

    return {
        ...toRefs(state),
        state,
        /**主题反转**/
        inverted: computed(() => activeTheme.value === 'dark'),
        /**主题配色**/
        themeStyle: computed(() => (activeTheme.value === 'dark' ? darkTheme : lightTheme)),
        /**自定义主题配置**/
        themeOverrides: computed(() => themeOverrides(activeTheme.value === 'dark', state)),
        setState,
        fetchThemeUpdate,
        lockTheme,
        unlockTheme
    }
})
