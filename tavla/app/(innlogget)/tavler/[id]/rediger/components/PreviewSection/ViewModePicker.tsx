'use client'
import { ChoiceChip, ChoiceChipGroup } from '@entur/chip'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { VIEW_MODES, type ViewMode } from './utils'

export function ViewModePicker({
    value,
    onChange,
    trackingLocation,
}: {
    value: ViewMode
    onChange: (value: ViewMode) => void
    trackingLocation: EventProps<'view_mode_changed'>['location']
}) {
    const { capture } = usePosthogTracking()

    const handleChange = (mode: ViewMode) => {
        capture('view_mode_changed', {
            location: trackingLocation,
            value: mode,
        })
        onChange(mode)
    }

    return (
        <ChoiceChipGroup
            name="preview-view-mode"
            aria-label="Retning"
            value={value}
            onChange={(e) => {
                handleChange(e.target.value as ViewMode)
            }}
        >
            {VIEW_MODES.map((mode) => (
                <ChoiceChip size="small" key={mode} value={mode}>
                    {mode}
                </ChoiceChip>
            ))}
        </ChoiceChipGroup>
    )
}
