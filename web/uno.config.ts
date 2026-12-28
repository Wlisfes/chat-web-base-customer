import { defineConfig, presetAttributify, presetTagify, presetUno } from 'unocss'
import presetRemToPx from '@unocss/preset-rem-to-px'

export default defineConfig({
    presets: [presetUno(), presetAttributify(), presetTagify(), presetRemToPx({ baseFontSize: 4 })],
    rules: [
        ['border-transition', { transition: 'border-color .3s var(--cubic-bezier-ease-in-out)' }],
        ['text-transition', { transition: 'color .3s var(--cubic-bezier-ease-in-out)' }],
        ['bg-transition', { transition: 'background-color 0.3s var(--cubic-bezier-ease-in-out)' }],
        ['inline-size-container', { 'container-type': 'inline-size' }],
        [/^grid-columns-(\d+)$/, ([, d]) => ({ display: 'grid', 'grid-template-columns': `repeat(${d}, minmax(0px, 1fr))` })],
        [/^grid-cols-(\d+)$/, ([, d]) => ({ display: 'grid', 'grid-template-columns': `repeat(${d}, minmax(0px, 1fr))` })],
        [/^grid-auto-(\d+)$/, ([, d]) => ({ display: 'grid', 'grid-template-columns': `repeat(auto-fit, minmax(${d}px, 1fr))` })]
    ],
    shortcuts: [
        { 'max-width-inline': 'w-full max-w-1480 m-inline-auto p-inline-20' },
        { 'sms-page': 'flex flex-col absolute inset-0 overflow-hidden' },
        { 'sms-send-grid': 'grid gap-14 grid-cols-1 min-[1100px]:grid-cols-[minmax(0,1fr)_340px]' },
        { 'sms-stat-grid': 'grid gap-14 grid-cols-1 min-[1100px]:grid-cols-3' }
    ]
})
