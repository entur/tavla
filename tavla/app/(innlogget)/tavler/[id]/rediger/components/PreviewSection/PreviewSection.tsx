'use client'
import { DesktopIcon } from '@entur/icons'
import { Heading6 } from '@entur/typography/legacy'
import type { EventProps } from 'app/posthog/events'
import { useId, useState } from 'react'
import { Preview } from './Preview'
import { ScreenSizePicker } from './ScreenSizePicker'
import {
    applyViewMode,
    SCREEN_SIZES,
    type ScreenSizeKey,
    type ViewMode,
} from './utils'
import { ViewModePicker } from './ViewModePicker'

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
    const headingId = useId()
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
                    <ViewModePicker
                        value={viewMode}
                        onChange={setViewMode}
                        trackingLocation={trackingLocation}
                    />
                </div>
                <ScreenSizePicker
                    value={screenSize}
                    onChange={setScreenSize}
                    trackingLocation={trackingLocation}
                />
                <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
                    <Preview boardLink={boardLink} screen={screen} />
                </div>
            </section>
        </div>
    )
}
