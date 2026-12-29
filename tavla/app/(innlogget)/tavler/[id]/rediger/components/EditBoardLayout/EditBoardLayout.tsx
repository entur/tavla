'use client'
import { FeedbackText, Radio, RadioGroup } from '@entur/form'
import { Text } from '@entur/typography'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { startTransition, useActionState, useMemo, useOptimistic } from 'react'
import type { BoardDB } from 'types/db-types/boards'
import { NewFeatureTag } from '../PromoteNewFeature/NewFeatureTag'
import { ORGANISERING_STOPPESTEDER_ANCHOR_ID } from '../PromoteNewFeature/utils'
import { type LayoutState, saveLayout } from './actions'
import { LayoutPreview } from './LayoutPreview'
import { getAvailableLayoutModes } from './utils'
import type { LayoutValue } from './validation'

type Props = {
    board: BoardDB
    trackingLocation: EventProps<'board_settings_changed'>['location']
}

const layoutModes: Record<LayoutValue, string> = {
    auto: 'Automatisk',
    horizontal: 'Horisontal',
    vertical: 'Vertikal',
    highlight: 'Fremhev',
    grid: 'Rutenett',
}

export function EditBoardLayout({ board, trackingLocation }: Props) {
    const { capture } = usePosthogTracking()

    const tileCount = board.tiles.length

    const availableLayoutModes = useMemo(
        () =>
            getAvailableLayoutModes(tileCount).map((value) => ({
                value,
                title: layoutModes[value],
            })),
        [tileCount],
    )

    const [optimisticLayout, setOptimisticLayout] = useOptimistic(
        board.layout ?? 'auto',
    )

    async function handleSave(_prevState: LayoutState, value: LayoutValue) {
        const result = await saveLayout(board.id, value)

        if (result?.status === 'success') {
            capture('board_settings_changed', {
                location: trackingLocation,
                setting: 'layout',
                value: value,
            })
        }

        return result
    }

    const [state, action] = useActionState(handleSave, null)

    const error = state?.status === 'error' ? state.message : undefined

    function handleChange(value: LayoutValue) {
        startTransition(() => {
            setOptimisticLayout(value)
            action(value)
        })
    }

    const viewLayoutsVertically = availableLayoutModes.length >= 5

    return (
        <div>
            <div className="flex flex-row gap-2">
                <Text
                    variant="paragraph"
                    id={ORGANISERING_STOPPESTEDER_ANCHOR_ID}
                    tabIndex={-1}
                    className="mb-2 scroll-mt-40"
                >
                    Organisering av stoppesteder
                </Text>
                <NewFeatureTag />
            </div>
            <Text variant="subparagraph" className="mb-4">
                Velg hvordan stoppestedene skal være organisert på Tavla. Dersom
                du velger automatisk, vil de organiseres basert på dimensjonene
                til skjermen.{' '}
            </Text>
            <div
                className={
                    viewLayoutsVertically
                        ? 'flex flex-col items-start gap-4'
                        : 'flex flex-col items-start gap-4 sm:flex-row'
                }
            >
                <RadioGroup
                    name="layout"
                    value={optimisticLayout}
                    onChange={(e) =>
                        handleChange(e.target.value as LayoutValue)
                    }
                >
                    {availableLayoutModes.map((mode) => (
                        <div
                            key={mode.value}
                            className={
                                viewLayoutsVertically
                                    ? 'flex w-full flex-row items-center justify-between gap-4 sm:w-80'
                                    : 'flex w-full flex-row items-center justify-between gap-4 sm:w-auto sm:flex-col sm:justify-between'
                            }
                        >
                            <Radio value={mode.value}>{mode.title}</Radio>
                            <LayoutPreview
                                value={mode.value}
                                tileCount={tileCount}
                            />
                        </div>
                    ))}
                </RadioGroup>
            </div>
            {error && (
                <FeedbackText variant="negative" role="alert">
                    {error}
                </FeedbackText>
            )}
        </div>
    )
}
