'use client'

import {
    type Active,
    type Announcements,
    closestCenter,
    DndContext,
    type DragEndEvent,
    KeyboardSensor,
    type Over,
    PointerSensor,
    type ScreenReaderInstructions,
    useSensor,
    useSensors,
} from '@dnd-kit/core'
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { FeedbackText } from '@entur/form'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { useEffect, useState } from 'react'
import type { BoardDB, BoardTileDB } from 'src/types/db-types/boards'
import { saveUpdatedTileOrder } from './actions'
import { DNDAbleStopPlaceTile } from './DNDAbleStopPlaceTile'

const screenReaderInstructions: ScreenReaderInstructions = {
    draggable: `
    Trykk på mellomromstasten for å plukke opp et stoppested.
    Bruk piltastene for å flytte stoppestedet.
    Trykk mellomrom igjen for å slippe stoppestedet på ny plass, eller trykk escape for å avbryte.
  `,
}

function getTileName(active: Active | Over) {
    const tile = active.data.current?.tile as BoardTileDB | undefined
    return tile?.displayName ?? tile?.name ?? 'stoppestedet'
}

const announcements: Announcements = {
    onDragStart({ active }) {
        return `Plukket opp stoppestedet ${getTileName(active)}.`
    },
    onDragOver({ active, over }) {
        if (over) {
            return `Stoppestedet ${getTileName(active)} ble flyttet ved ${getTileName(over)}.`
        }
        return `Stoppestedet ${getTileName(active)} er ikke lenger over et slippområde.`
    },
    onDragEnd({ active, over }) {
        if (over) {
            return `Stoppestedet ${getTileName(active)} ble sluppet ved ${getTileName(over)}.`
        }
        return `Stoppestedet ${getTileName(active)} ble sluppet.`
    },
    onDragCancel({ active }) {
        return `Flyttingen ble avbrutt. Stoppestedet ${getTileName(active)} ble sluppet.`
    },
}

export function TileList({
    board,
    trackingLocation,
}: {
    board: BoardDB
    trackingLocation: EventProps<'stop_place_moved'>['location']
}) {
    const [tileArray, setTileArray] = useState<BoardTileDB[]>(board.tiles)
    const [error, setError] = useState<string | undefined>(undefined)
    const { capture } = usePosthogTracking()

    useEffect(() => {
        setTileArray(board.tiles)
    }, [board.tiles])

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    )

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event
        if (!over || active.id === over.id) return

        const oldIndex = tileArray.findIndex((t) => t.uuid === active.id)
        const newIndex = tileArray.findIndex((t) => t.uuid === over.id)
        if (oldIndex === -1 || newIndex === -1) return

        const previousArray = tileArray
        const newArray = arrayMove(tileArray, oldIndex, newIndex)
        setTileArray(newArray)

        const result = await saveUpdatedTileOrder(board.id, newArray)
        if (result?.status === 'error') {
            setTileArray(previousArray)
            setError(result.message)
            return
        }

        setError(undefined)
        capture('stop_place_moved', { location: trackingLocation })
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            accessibility={{ announcements, screenReaderInstructions }}
        >
            <SortableContext
                items={tileArray.map((tile) => tile.uuid)}
                strategy={verticalListSortingStrategy}
            >
                <div className="flex flex-col gap-2">
                    {tileArray.map((tile) => (
                        <DNDAbleStopPlaceTile
                            key={tile.uuid}
                            board={board}
                            tile={tile}
                            trackingLocation={trackingLocation}
                        />
                    ))}
                    {error && (
                        <FeedbackText variant="negative" role="alert">
                            {error}
                        </FeedbackText>
                    )}
                </div>
            </SortableContext>
        </DndContext>
    )
}
