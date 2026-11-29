export * from '@/utils'
export * from '@/store/modules/mouse'
export * from '@/store/modules/global'
export * from '@/store/modules/sms/template'
export * from '@/store/modules/sms/app'
import { defineStore, storeToRefs } from 'pinia'
import { isReactive, toRaw } from 'vue'

/**
 * 导出解构函数：把 store 拆成可直接解构的字段，并保留响应式。
 * - ref / computed：由 storeToRefs 转成 ref，解构后仍可读写（formState.value、chunkOptions.value）
 * - reactive 对象（如列表 state）：原样返回。storeToRefs 对它执行的是 toRef，会把它包成 Ref，
 *   解构后 state.dataSource 变成 undefined（只能写 state.value.dataSource）；
 *   而它本身已是 reactive 代理，直接返回即可保持响应式。
 * - 普通值 / 函数：直接取 store 上的值。
 **/
export function useStore<T extends ReturnType<typeof defineStore>>(useDataStore: T) {
    const data = useDataStore() as ReturnType<T>
    const refs = storeToRefs(data)
    const result = { ...data, ...refs }
    /**reactive 对象用原引用覆盖回去，避免被 storeToRefs 包成 ref 后 state.xxx 取不到值**/
    const raw = toRaw(data) as Record<string, unknown>
    for (const key in raw) {
        if (isReactive(raw[key])) (result as Record<string, unknown>)[key] = raw[key]
    }
    return result
}
