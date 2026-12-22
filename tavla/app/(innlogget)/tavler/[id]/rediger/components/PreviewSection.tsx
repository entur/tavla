'use client'
import { ChoiceChip, ChoiceChipGroup } from '@entur/chip'
import { BaseExpand, ExpandArrow } from '@entur/expand'
import { DesktopIcon } from '@entur/icons'
import { Heading6 } from '@entur/typography'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { useId, useState } from 'react'
import { Preview, type ScreenSize } from './Preview'

const SCREEN_SIZES = {
    fullHd: { label: 'Full HD', size: { width: 1920, height: 1080 } },
    hd: { label: 'HD', size: { width: 1280, height: 720 } },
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
                className="flex flex-col gap-3 px-4 pt-3 pb-4 bg-secondary rounded h-[70vh] min-w-0"
            >
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading6
                        margin="none"
                        as="h2"
                        id={headingId}
                        className="flex items-center gap-2"
                    >
                        <DesktopIcon aria-hidden />
                        Forhåndsvisning
                    </Heading6>
                    <div className="[&_.eds-choice-chip]:mr-2 [&_.eds-choice-chip:last-child]:mr-0">
                        <ChoiceChipGroup
                            name="preview-view-mode"
                            aria-label="Retning"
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
                <button
                    type="button"
                    className="flex items-center gap-1 self-start text-sm"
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
                    Flere skjermstørrelser
                    <ExpandArrow open={settingsOpen} />
                </button>
                <BaseExpand open={settingsOpen} id={settingsId}>
                    <ChoiceChipGroup
                        name="preview-screen-size"
                        aria-label="Skjermstørrelse"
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
                                <ChoiceChip size="small" key={key} value={key}>
                                    {`${label} (${size.width} × ${size.height})`}
                                </ChoiceChip>
                            ),
                        )}
                    </ChoiceChipGroup>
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
