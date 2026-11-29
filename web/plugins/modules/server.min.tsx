import type { App } from 'vue'
import type { Request } from 'express'
import { fetchSetCoutext } from '../../hooks/modules/hook-context'

export function CoutextServer(ssr: boolean, request?: Request) {
    return {
        install(_app: App) {
            if (ssr && request) {
                fetchSetCoutext(request)
            }
        }
    }
}