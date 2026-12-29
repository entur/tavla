'use client'

import { FilterChip } from '@entur/chip'
import { FeedbackText } from '@entur/form'
import { Text } from '@entur/typography'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { startTransition, useActionState } from 'react'
import { type ElementsState, saveElements } from './actions'
import type { ElementsValue } from './validation'

function EditElements({
    bid,
    hideClock,
    hideLogo,
    trackingLocation,
}: {
    bid: string
    hideClock: boolean
    hideLogo: boolean
    trackingLocation: EventProps<'board_settings_changed'>['location']
}) {
    const { capture } = usePosthogTracking()

    async function handleSave(
        _prevState: ElementsState,
        payload: { element: 'clock' | 'logo'; value: ElementsValue },
    ) {
        const result = await saveElements(bid, payload.value)

        if (result?.status === 'success') {
            capture('board_settings_changed', {
                location: trackingLocation,
                setting: 'element_select',
                value: payload.element,
            })
        }
        return result
    }

    const [state, action] = useActionState(handleSave, null)

    const error = state?.status === 'error' ? state.message : undefined

    function handleToggle(element: 'clock' | 'logo', checked: boolean) {
        const next: ElementsValue = {
            hideClock: element === 'clock' ? !checked : hideClock,
            hideLogo: element === 'logo' ? !checked : hideLogo,
        }

        startTransition(() => {
            action({ element, value: next })
        })
    }

    return (
        <div className="flex flex-col gap-1">
            <Text variant="paragraph" className="mb-2">
                Vis elementer
            </Text>
            <div className="mb-2 flex h-full flex-row gap-3">
                <FilterChip
                    name="clock"
                    value="clock"
                    checked={!hideClock}
                    onChange={(e) => handleToggle('clock', e.target.checked)}
                >
                    Klokke
                </FilterChip>
                <FilterChip
                    name="logo"
                    value="logo"
                    checked={!hideLogo}
                    onChange={(e) => handleToggle('logo', e.target.checked)}
                >
                    Logo
                </FilterChip>
            </div>
            {error && (
                <FeedbackText variant="negative" role="alert">
                    {error}
                </FeedbackText>
            )}
        </div>
    )
}

export { EditElements }
