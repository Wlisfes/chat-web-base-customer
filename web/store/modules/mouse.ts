import { toRefs, computed } from 'vue'
import { darkTheme, lightTheme } from 'naive-ui'
import { defineStore } from 'pinia'
import { isDarkLockedPath, themeOverrides } from '@/utils'
import { useState } from '@/hooks/modules/hook-state'
import { getRequestPath, useCoutext, AUTH } from '@/hooks/modules/hook-context'

export const useMouse = defineStore('APP_NEST_MOUSE_STORE', () => {
    const { cookies } = useCoutext()
    const currentPath = typeof window === 'undefined' ? getRequestPath() : window.location.pathname
    const locked = isDarkLockedPath(currentPath)
    const { state, setState } = useState({
        /**主题。锁定页直接写入，随 SSR 状态水合，避免刷新时先按 cookie 画成浅色。**/
        theme: locked ? 'dark' : (cookies.get(AUTH.APP_NEST_THEME) ?? 'light'),
        /**主题色**/
        primaryColor: cookies.get(AUTH.APP_NEST_PRIMARY_COLOR) ?? '#536dfe',
        /**当前页是否锁定暗黑。必须进 store，客户端水合后才能继续锁住。**/
        themeLocked: locked
    })
    const activeTheme = computed(() => (state.themeLocked ? 'dark' : state.theme))

    /**切换主题。强制主题期间只改偏好，当前页保持锁定。**/
    async function fetchThemeUpdate(theme?: 'light' | 'dark') {
        const next = theme ?? (state.theme === 'light' ? 'dark' : 'light')
        return await setState({ theme: next }).then(async () => {
            return await cookies.set(AUTH.APP_NEST_THEME, next)
        })
    }

    function lockTheme(theme: 'light' | 'dark') {
        state.theme = theme
        state.themeLocked = true
    }

    function unlockTheme() {
        state.themeLocked = false
        state.theme = cookies.get(AUTH.APP_NEST_THEME) ?? 'light'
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
