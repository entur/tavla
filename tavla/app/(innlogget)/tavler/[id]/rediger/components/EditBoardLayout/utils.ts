import type { BoardDB } from 'types/db-types/boards'
import { type LayoutValue, layoutSchema } from './validation'

/**
 * Checks whether a given layout is a valid configuration for a given number of tiles.
 * @param layout - The layout to validate.
 * @param tileCount - The number of tiles on the board.
 * @returns true if the layout is valid for this tile count.
 */
export function isValidLayoutConfiguration(
    layout: LayoutValue,
    tileCount: number,
) {
    if (layout === 'horizontal' || layout === 'vertical')
        return tileCount >= 2 && tileCount <= 4
    if (layout === 'highlight') return tileCount === 3 || tileCount === 4
    if (layout === 'grid') return tileCount === 4
    return true
}

/**
 * Gets all layout values that are valid for a given number of tiles.
 * @param tileCount - The number of tiles on the board.
 * @returns The layout values valid for this tile count.
 */
export function getAvailableLayoutModes(tileCount: number) {
    return layoutSchema.options.filter((value) =>
        isValidLayoutConfiguration(value, tileCount),
    )
}

/**
 * Resolves which layout should actually be used, given the current tile count.
 * @param layout - The current layout (or undefined if not set).
 * @param tileCount - The number of tiles on the board.
 * @returns The layout unchanged if it's valid for this tile count, otherwise 'auto'.
 */
export function resolveLayout(
    layout: LayoutValue | undefined,
    tileCount: number,
): LayoutValue {
    if (!layout || !isValidLayoutConfiguration(layout, tileCount)) return 'auto'
    return layout
}

/**
 * Checks whether the "Organisering av stoppesteder" layout section should be shown.
 * @param board - The board, used to check tile count and whether tiles are combined.
 * @param isEditBoardLayoutEnabled - Whether the EDIT_BOARD_LAYOUT feature flag is on.
 * @returns true if the layout section should be rendered.
 */
export function showEditBoardLayout(
    board: Pick<BoardDB, 'isCombinedTiles' | 'tiles'>,
    isEditBoardLayoutEnabled: boolean,
): boolean {
    return (
        isEditBoardLayoutEnabled &&
        !board.isCombinedTiles &&
        board.tiles.length >= 2 &&
        board.tiles.length <= 4
    )
}
