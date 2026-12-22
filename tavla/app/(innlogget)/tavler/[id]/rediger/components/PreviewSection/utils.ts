export type ScreenSize = { width: number; height: number }

export const SCREEN_SIZES = {
    fullHd: { label: 'Full HD', size: { width: 1920, height: 1080 } },
    hd: { label: 'HD', size: { width: 1280, height: 720 } },
    '4k': { label: '4K', size: { width: 3840, height: 2160 } },
    '4:3': { label: '4:3', size: { width: 1024, height: 768 } },
    ultrawide: { label: 'Ultrabred', size: { width: 2560, height: 1080 } },
} satisfies Record<string, { label: string; size: ScreenSize }>

export type ScreenSizeKey = keyof typeof SCREEN_SIZES

export const VIEW_MODES = ['Liggende', 'Stående'] as const

export type ViewMode = (typeof VIEW_MODES)[number]

/**
 * Orients a screen size to landscape or portrait.
 * @param size - the screen size to orient
 * @param viewMode - 'Liggende' puts the long side horizontally, 'Stående' vertically
 * @returns the screen size with width and height swapped as needed
 */
export function applyViewMode(
    { width, height }: ScreenSize,
    viewMode: ViewMode,
): ScreenSize {
    const long = Math.max(width, height)
    const short = Math.min(width, height)
    return viewMode === 'Stående'
        ? { width: short, height: long }
        : { width: long, height: short }
}
