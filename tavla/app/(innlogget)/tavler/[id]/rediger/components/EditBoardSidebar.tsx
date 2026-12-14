'use client'
import { Heading4 } from '@entur/typography'
import type { LOCATIONS } from 'app/posthog/events'
import type { BoardDB } from 'types/db-types/boards'
import { AddStopPlaceTile } from './AddStopPlace/AddStopPlaceTile'
import { EditBoardLayout } from './EditBoardLayout/EditBoardLayout'
import { EditElements } from './EditElements/EditElements'
import { EditFontSize } from './EditFontSize/EditFontSize'
import { EditInfoMessage } from './EditInfoMessage/EditInfoMessage'
import { EditLanguage } from './EditLanguage/EditLanguage'
import { EditTheme } from './EditTheme/EditTheme'
import { EditTransportPalette } from './EditTransportPalette/EditTransportPalette'
import { EditViewType } from './EditViewType/EditViewType'
import { TileList } from './TileList/TileList'
import { WalkingDistanceForm } from './WalkingDistance/WalkingDistance'

export function EditBoardSidebar({
    board,
    trackingLocation,
    isEditBoardLayoutEnabled,
}: {
    board: BoardDB
    trackingLocation:
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    isEditBoardLayoutEnabled: boolean
}) {
    return (
        <div className="flex flex-col gap-8 text-sm">
            <EditSection title="Legg til stoppesteder">
                <AddStopPlaceTile
                    board={board}
                    trackingLocation={trackingLocation}
                />
                <TileList board={board} trackingLocation={trackingLocation} />
            </EditSection>

            <EditSection title="Hvordan vil du at Tavla skal se ut?">
                <EditViewType
                    bid={board.id}
                    hasCombinedTiles={board.isCombinedTiles}
                    trackingLocation={trackingLocation}
                />
                <EditTheme
                    bid={board.id}
                    theme={board.theme ?? 'dark'}
                    trackingLocation={trackingLocation}
                />
                <EditFontSize
                    bid={board.id}
                    fontSize={board.meta.fontSize ?? 'medium'}
                    trackingLocation={trackingLocation}
                />
                <EditTransportPalette
                    board={board}
                    trackingLocation={trackingLocation}
                />
                {isEditBoardLayoutEnabled &&
                    !board.isCombinedTiles &&
                    board.tiles.length >= 2 &&
                    board.tiles.length <= 4 && (
                        <EditBoardLayout
                            board={board}
                            trackingLocation={trackingLocation}
                        />
                    )}
            </EditSection>

            <EditSection title="Hva vil du vise på tavla?">
                <EditInfoMessage
                    bid={board.id}
                    infoMessage={board.footer}
                    trackingLocation={trackingLocation}
                />
                <WalkingDistanceForm
                    bid={board.id}
                    location={board.meta.location}
                    trackingLocation={trackingLocation}
                />
                <EditElements
                    bid={board.id}
                    hideClock={board.hideClock ?? false}
                    hideLogo={board.hideLogo ?? false}
                    trackingLocation={trackingLocation}
                />
                <EditLanguage
                    bid={board.id}
                    language={board.language ?? 'nb'}
                    trackingLocation={trackingLocation}
                />
            </EditSection>
        </div>
    )
}

function EditSection({
    children,
    title,
}: {
    children: React.ReactNode
    title: string
}) {
    return (
        <section className="flex flex-col rounded-xl gap-4 my-8">
            <Heading4 margin="none" as="h2">
                {title}
            </Heading4>
            {children}
        </section>
    )
}
