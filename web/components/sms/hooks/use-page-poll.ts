import { onUnmounted } from 'vue'
import { SMS_POLL_MS } from '@/components/sms/sms-phase1'

/**停留在页面时按固定间隔刷新。离开页面后停止，没有目标行时也不轮询。**/
export function usePagePoll(interval = SMS_POLL_MS) {
    let timer: ReturnType<typeof setInterval> | undefined
    let task = () => {}

    function stop() {
        if (timer) clearInterval(timer)
        timer = undefined
    }

    function sync(active: boolean, run: () => void) {
        task = run
        if (!active) {
            stop()
            return
        }
        if (timer) return
        timer = setInterval(() => task(), interval)
    }

    onUnmounted(stop)
    return { sync, stop }
}
