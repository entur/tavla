'use client'
import { FeedbackText, Radio, RadioGroup } from '@entur/form'
import { Paragraph, SubParagraph } from '@entur/typography'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import {
    startTransition,
    useActionState,
    useEffect,
    useMemo,
    useState,
} from 'react'
import type { BoardDB } from 'types/db-types/boards'
import { type LayoutState, saveLayout } from './actions'
import { LayoutPreview } from './LayoutPreview'
import type { LayoutValue } from './validation'

type Props = {
    board: BoardDB
    trackingLocation: EventProps<'board_settings_changed'>['location']
}

const layoutModes: { value: LayoutValue; title: string }[] = [
    { value: 'auto', title: 'Automatisk' },
    { value: 'horizontal', title: 'Horisontal' },
    { value: 'vertical', title: 'Vertikal' },
    { value: 'highlight', title: 'Fremhev' },
    { value: 'grid', title: 'Rutenett' },
]

export function EditBoardLayout({ board, trackingLocation }: Props) {
    const { capture } = usePosthogTracking()

    const tileCount = board.tiles.length
    const availableLayoutModes = useMemo(
        () => getAvailableLayoutModes(tileCount),
        [tileCount],
    )
    const viewLayoutsVertically = tileCount === 4

    const [selectedLayout, setSelectedLayout] = useState<LayoutValue>(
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

    useEffect(() => {
        const isSelectedValid = availableLayoutModes.some(
            (mode) => mode.value === selectedLayout,
        )
        if (!isSelectedValid) {
            setSelectedLayout('auto')
            startTransition(() => action('auto'))
        }
    }, [availableLayoutModes, selectedLayout, action])

    function handleChange(value: LayoutValue) {
        setSelectedLayout(value)
        startTransition(() => {
            action(value)
        })
    }

    return (
        <div>
            <Paragraph className="mb-2">Organisering av stoppesteder</Paragraph>
            <SubParagraph className="mb-4">
                Velg hvordan stoppestedene skal være organisert på Tavla. Dersom
                du velger automatisk, vil de organiseres basert på dimensjonene
                til skjermen.{' '}
            </SubParagraph>
            <div
                className={
                    viewLayoutsVertically
                        ? 'flex flex-col items-start gap-4'
                        : 'flex flex-col items-start gap-4 sm:flex-row'
                }
            >
                <RadioGroup
                    name="layout"
                    value={selectedLayout}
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

function isValidLayout(value: LayoutValue, tileCount: number) {
    if (tileCount < 2 || tileCount >= 5) return value === 'auto'
    if (value === 'highlight') return tileCount === 3 || tileCount === 4
    if (value === 'grid') return tileCount === 4
    return true
}

function getAvailableLayoutModes(tileCount: number) {
    return layoutModes.filter((mode) => isValidLayout(mode.value, tileCount))
}
