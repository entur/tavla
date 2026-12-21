'use client'
import { ChoiceChip, ChoiceChipGroup } from '@entur/chip'
import { BaseExpand, ExpandArrow } from '@entur/expand'
import { DesktopIcon } from '@entur/icons'
import { Heading5 } from '@entur/typography'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { useId, useState } from 'react'
import { Preview, type ScreenSize } from './Preview'

const SCREEN_SIZES = {
    hd: { label: 'HD', size: { width: 1280, height: 720 } },
    fullHd: { label: 'Full HD', size: { width: 1920, height: 1080 } },
    '4k': { label: '4K', size: { width: 3840, height: 2160 } },
    '4:3': { label: '4:3', size: { width: 1024, height: 768 } },
    ultrawide: { label: 'Ultrabred', size: { width: 2560, height: 1080 } },
} satisfies Record<string, { label: string; size: ScreenSize }>

export type ScreenSizeKey = keyof typeof SCREEN_SIZES

const VIEW_MODES = ['Liggende', 'Stående'] as const

type ViewMode = (typeof VIEW_MODES)[number]

export function PreviewSection({
    boardLink,
    breadcrumbs,
    trackingLocation,
}: {
    boardLink: string
    breadcrumbs: React.ReactNode
    trackingLocation: EventProps<'view_mode_changed'>['location']
}) {
    const [viewMode, setViewMode] = useState<ViewMode>('Liggende')
    const [screenSize, setScreenSize] = useState<ScreenSizeKey>('fullHd')
    const { capture } = usePosthogTracking()
    const headingId = useId()
    const settingsId = useId()
    const [settingsOpen, setSettingsOpen] = useState(false)
    const screen = applyViewMode(SCREEN_SIZES[screenSize].size, viewMode)

    return (
        <div className="flex flex-col gap-4">
            {breadcrumbs}
            <section
                aria-labelledby={headingId}
                className="flex flex-col gap-4 p-4 bg-secondary rounded h-[70vh] min-w-0"
            >
                <Heading5 margin="none" as="h2" id={headingId}>
                    <button
                        type="button"
                        className="flex items-center gap-2"
                        aria-expanded={settingsOpen}
                        aria-controls={settingsId}
                        onClick={() => {
                            capture('preview_settings_toggled', {
                                location: trackingLocation,
                                action: settingsOpen ? 'closed' : 'opened',
                            })
                            setSettingsOpen(!settingsOpen)
                        }}
                    >
                        <DesktopIcon aria-hidden />
                        Se hvordan tavla kan se ut på ulike skjermer
                        <ExpandArrow open={settingsOpen} />
                    </button>
                </Heading5>
                <BaseExpand open={settingsOpen} id={settingsId}>
                    <div className="flex items-start gap-8">
                        <div className="min-w-0 flex-1">
                            <ChoiceChipGroup
                                name="preview-screen-size"
                                label="Skjermstørrelse"
                                value={screenSize}
                                onChange={(e) => {
                                    const size = e.target.value as ScreenSizeKey
                                    capture('preview_screen_size_changed', {
                                        location: trackingLocation,
                                        value: size,
                                    })
                                    setScreenSize(size)
                                }}
                            >
                                {Object.entries(SCREEN_SIZES).map(
                                    ([key, { label, size }]) => (
                                        <ChoiceChip
                                            size="small"
                                            key={key}
                                            value={key}
                                        >
                                            {`${label} (${size.width} × ${size.height})`}
                                        </ChoiceChip>
                                    ),
                                )}
                            </ChoiceChipGroup>
                        </div>
                        <div className="shrink-0">
                            <ChoiceChipGroup
                                name="preview-view-mode"
                                label="Retning"
                                value={viewMode}
                                onChange={(e) => {
                                    const mode = e.target.value as ViewMode
                                    capture('view_mode_changed', {
                                        location: trackingLocation,
                                        value: mode,
                                    })
                                    setViewMode(mode)
                                }}
                            >
                                {VIEW_MODES.map((mode) => (
                                    <ChoiceChip
                                        size="small"
                                        key={mode}
                                        value={mode}
                                    >
                                        {mode}
                                    </ChoiceChip>
                                ))}
                            </ChoiceChipGroup>
                        </div>
                    </div>
                </BaseExpand>
                <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
                    <Preview boardLink={boardLink} screen={screen} />
                </div>
            </section>
        </div>
    )
}

function applyViewMode({ width, height }: ScreenSize, viewMode: ViewMode) {
    const long = Math.max(width, height)
    const short = Math.min(width, height)
    return viewMode === 'Stående'
        ? { width: short, height: long }
        : { width: long, height: short }
}
