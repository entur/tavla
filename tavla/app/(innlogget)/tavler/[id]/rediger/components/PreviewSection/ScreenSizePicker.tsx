'use client'
import { ChoiceChip, ChoiceChipGroup } from '@entur/chip'
import { BaseExpand, ExpandArrow } from '@entur/expand'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { useId, useState } from 'react'
import { SCREEN_SIZES, type ScreenSizeKey } from './utils'

export function ScreenSizePicker({
    value,
    onChange,
    trackingLocation,
}: {
    value: ScreenSizeKey
    onChange: (value: ScreenSizeKey) => void
    trackingLocation: EventProps<'preview_screen_size_changed'>['location']
}) {
    const { capture } = usePosthogTracking()
    const contentId = useId()
    const [open, setOpen] = useState(false)

    const handleExpandToggle = () => {
        capture('preview_settings_toggled', {
            location: trackingLocation,
            action: open ? 'closed' : 'opened',
        })
        setOpen(!open)
    }

    const handleScreenSizeChange = (size: ScreenSizeKey) => {
        capture('preview_screen_size_changed', {
            location: trackingLocation,
            value: size,
        })
        onChange(size)
    }

    return (
        <>
            <button
                type="button"
                className="flex items-center gap-1 self-start text-sm"
                aria-expanded={open}
                aria-controls={contentId}
                onClick={handleExpandToggle}
            >
                Flere skjermstørrelser
                <ExpandArrow open={open} />
            </button>
            <BaseExpand open={open} id={contentId}>
                <ChoiceChipGroup
                    name="preview-screen-size"
                    aria-label="Skjermstørrelse"
                    value={value}
                    onChange={(e) => {
                        handleScreenSizeChange(e.target.value as ScreenSizeKey)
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
        </>
    )
}
