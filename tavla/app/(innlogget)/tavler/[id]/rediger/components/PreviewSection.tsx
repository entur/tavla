'use client'
import { IconButton } from '@entur/button'
import { Dropdown, type NormalizedDropdownItemType } from '@entur/dropdown'
import { SegmentedControl } from '@entur/form'
import { ValidationInfoIcon } from '@entur/icons'
import { Tooltip } from '@entur/tooltip'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { useState } from 'react'
import { Preview, type ScreenSize } from './Preview'

const SCREEN_SIZES: NormalizedDropdownItemType<ScreenSize>[] = [
    { label: 'HD (1280 × 720)', value: { width: 1280, height: 720 } },
    { label: 'Full HD (1920 × 1080)', value: { width: 1920, height: 1080 } },
    { label: '4K (3840 × 2160)', value: { width: 3840, height: 2160 } },
    { label: '4:3 (1024 × 768)', value: { width: 1024, height: 768 } },
    { label: 'Ultrabred (2560 × 1080)', value: { width: 2560, height: 1080 } },
]

const DEFAULT_SCREEN_SIZE =
    SCREEN_SIZES[1] as NormalizedDropdownItemType<ScreenSize>

const HELP_TEXT = 'Skjermstørrelse og retning gjelder kun forhåndsvisningen.'

type ViewMode = 'Liggende' | 'Stående'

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
    const [screenSize, setScreenSize] =
        useState<NormalizedDropdownItemType<ScreenSize>>(DEFAULT_SCREEN_SIZE)
    const { capture } = usePosthogTracking()

    const { width, height } = screenSize.value
    const screen =
        viewMode === 'Stående'
            ? {
                  width: Math.min(width, height),
                  height: Math.max(width, height),
              }
            : {
                  width: Math.max(width, height),
                  height: Math.min(width, height),
              }

    return (
        <div className="flex flex-col gap-4">
            {breadcrumbs}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex items-center gap-2">
                    <Dropdown
                        items={SCREEN_SIZES}
                        label="Skjermstørrelse"
                        selectedItem={screenSize}
                        onChange={(item) => {
                            if (item) setScreenSize(item)
                        }}
                        className="w-64"
                    />
                    <Tooltip content={HELP_TEXT} placement="top">
                        <IconButton aria-label={HELP_TEXT}>
                            <ValidationInfoIcon aria-hidden />
                        </IconButton>
                    </Tooltip>
                </div>
                <SegmentedControl
                    value={viewMode}
                    onChange={(value) => {
                        const mode = value as ViewMode
                        capture('view_mode_changed', {
                            location: trackingLocation,
                            value: mode,
                        })
                        setViewMode(mode)
                    }}
                >
                    <SegmentedControl.Item value="Liggende">
                        Liggende
                    </SegmentedControl.Item>
                    <SegmentedControl.Item value="Stående">
                        Stående
                    </SegmentedControl.Item>
                </SegmentedControl>
            </div>
            <section className="flex flex-col items-center justify-center p-2 bg-secondary rounded h-[70vh] min-w-0">
                <Preview boardLink={boardLink} screen={screen} />
            </section>
        </div>
    )
}
