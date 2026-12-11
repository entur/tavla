import { LOCATIONS } from 'app/posthog/events'
import { FeatureFlags } from 'app/posthog/featureFlags'
import { isFeatureEnabled } from 'app/posthog/nodePosthogClient'
import type { BoardDB } from 'src/types/db-types/boards'
import { BoardLinkActions } from './BoardLinkActions'
import { BoardTitle } from './BoardTitle'
import { showEditBoardLayout } from './EditBoardLayout/utils'
import { EditBoardSidebar } from './EditBoardSidebar'
import { PreviewSection } from './PreviewSection'
import { NewFeatureAlert } from './PromoteNewFeature/NewFeatureAlert'
import { PublishDraftBoard } from './PublishDraftBoard/PublishDraftBoard'

export async function EditBoard({
    board,
    boardLink,
    breadcrumbs,
}: {
    board: BoardDB
    boardLink: string
    breadcrumbs: React.ReactNode
}) {
    const isEditBoardLayoutEnabled = await isFeatureEnabled(
        FeatureFlags.EDIT_BOARD_LAYOUT,
    )

    const canShowEditBoardLayout = showEditBoardLayout(
        board,
        isEditBoardLayoutEnabled,
    )

    const trackingLocation = board.isDraft
        ? LOCATIONS.EditBoardWithoutUser
        : LOCATIONS.EditBoardPage

    return (
        <div
            data-transport-palette={board.transportPalette}
            className="flex flex-col gap-12"
        >
            <div className="flex flex-col gap-12 lg:flex-row lg:items-start">
                <section className="flex min-w-0 flex-1 flex-col gap-12 lg:sticky lg:top-12 lg:self-start">
                    <PreviewSection
                        boardLink={boardLink}
                        breadcrumbs={breadcrumbs}
                        trackingLocation={trackingLocation}
                    />
                </section>

                <aside className="w-full shrink-0 lg:w-[536px]">
                    <NewFeatureAlert
                        trackingLocation={trackingLocation}
                        showEditBoardLayout={canShowEditBoardLayout}
                    />
                    <BoardTitle
                        board={board}
                        trackingLocation={trackingLocation}
                    />
                    <EditBoardSidebar
                        board={board}
                        trackingLocation={trackingLocation}
                        isEditBoardLayoutEnabled={isEditBoardLayoutEnabled}
                    />
                </aside>
            </div>

            {board.isDraft ? (
                <PublishDraftBoard board={board} />
            ) : (
                <BoardLinkActions board={board} />
            )}
        </div>
    )
}
