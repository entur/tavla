import type { BoardTileDB } from 'src/types/db-types/boards'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
    addTilesToBoard,
    clearBoardLocation,
    clearCustomUrl,
    clearInfoMessage,
    createBoard,
    deleteBoardDoc,
    getBoard,
    getBoardByCustomUrl,
    getBoards,
    removeTileFromBoard,
    updateBoard,
} from './boards'
import {
    createRawTestDoc,
    createTestBoard,
    readStoredBoard,
} from './test/testData'

const NOW = 1_700_000_000_000

const TILE: BoardTileDB = {
    uuid: 'tile-1',
    name: 'Oslo S',
    stopPlaceId: 'NSR:StopPlace:59872',
}

const OTHER_TILE: BoardTileDB = {
    uuid: 'tile-2',
    name: 'Bergen stasjon',
    stopPlaceId: 'NSR:StopPlace:6013',
}

afterEach(() => {
    vi.useRealTimers()
})

describe('getBoard', () => {
    it('returns the board', async () => {
        const board = await createTestBoard({ tiles: [TILE] })

        expect(await getBoard(board.id)).toEqual(board)
    })

    it('returns undefined when the board does not exist', async () => {
        expect(await getBoard('missing')).toBeUndefined()
    })

    it('returns the raw data when the board is invalid', async () => {
        await createRawTestDoc('boards', 'board-1', {
            meta: {},
            tiles: 'invalid',
        })

        expect(await getBoard('board-1')).toEqual({
            id: 'board-1',
            meta: {},
            tiles: 'invalid',
        })
    })
})

describe('createBoard', () => {
    it('sets created and dateModified and keeps the rest of meta', async () => {
        vi.useFakeTimers({ toFake: ['Date'] })
        vi.setSystemTime(NOW)

        const ref = await createBoard({
            meta: { title: 'Ny tavle', fontSize: 'large' },
            tiles: [],
            isCombinedTiles: false,
        })

        const storedBoard = await readStoredBoard(ref.id)
        expect(storedBoard).toEqual({
            meta: {
                title: 'Ny tavle',
                fontSize: 'large',
                created: NOW,
                dateModified: NOW,
            },
            tiles: [],
            isCombinedTiles: false,
        })
    })
})

describe('updateBoard', () => {
    it('updates the fields', async () => {
        const board = await createTestBoard()

        await updateBoard(board.id, { theme: 'light', 'meta.title': 'Ny' })

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard?.theme).toBe('light')
        expect(storedBoard?.meta.title).toBe('Ny')
    })

    it('sets meta.dateModified and keeps the rest of meta', async () => {
        const board = await createTestBoard({
            meta: { title: 'Tavle', created: 1 },
        })
        vi.useFakeTimers({ toFake: ['Date'] })
        vi.setSystemTime(NOW)

        await updateBoard(board.id, { theme: 'light' })

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard?.meta).toEqual({
            title: 'Tavle',
            created: 1,
            dateModified: NOW,
        })
    })

    it('rejects when the board does not exist', async () => {
        await expect(
            updateBoard('missing', { theme: 'light' }),
        ).rejects.toThrow()
    })
})

describe('clearCustomUrl', () => {
    it('removes the custom url', async () => {
        const board = await createTestBoard({ customUrl: 'min-tavle' })

        await updateBoard(board.id, { customUrl: clearCustomUrl() })

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard).not.toHaveProperty('customUrl')
    })
})

describe('clearBoardLocation', () => {
    it('removes the location from meta', async () => {
        const board = await createTestBoard({
            meta: { title: 'Tavle', location: { name: 'Oslo' } },
        })

        await updateBoard(board.id, { 'meta.location': clearBoardLocation() })

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard?.meta).not.toHaveProperty('location')
    })
})

describe('clearInfoMessage', () => {
    it('removes the footer', async () => {
        const board = await createTestBoard({ footer: { footer: 'Hei' } })

        await updateBoard(board.id, { footer: clearInfoMessage() })

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard).not.toHaveProperty('footer')
    })
})

describe('addTilesToBoard', () => {
    it('adds the tiles', async () => {
        const board = await createTestBoard({ tiles: [TILE] })

        await updateBoard(board.id, { tiles: addTilesToBoard([OTHER_TILE]) })

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard?.tiles).toEqual([TILE, OTHER_TILE])
    })

    it('rejects tiles with undefined values', async () => {
        const board = await createTestBoard()

        await expect(
            updateBoard(board.id, {
                tiles: addTilesToBoard([{ ...TILE, displayName: undefined }]),
            }),
        ).rejects.toThrow()
    })
})

describe('removeTileFromBoard', () => {
    it('removes the tile', async () => {
        const board = await createTestBoard({ tiles: [TILE, OTHER_TILE] })

        await updateBoard(board.id, { tiles: removeTileFromBoard(TILE) })

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard?.tiles).toEqual([OTHER_TILE])
    })

    it('does not remove a tile that differs from the stored one', async () => {
        const board = await createTestBoard({ tiles: [TILE] })

        await updateBoard(board.id, {
            tiles: removeTileFromBoard({ ...TILE, name: 'Endret navn' }),
        })

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard?.tiles).toEqual([TILE])
    })
})

describe('getBoardByCustomUrl', () => {
    it('returns the board with the custom url', async () => {
        await createTestBoard()
        const board = await createTestBoard({ customUrl: 'min-tavle' })

        expect(await getBoardByCustomUrl('min-tavle')).toEqual(board)
    })

    it('returns null when no board has the custom url', async () => {
        expect(await getBoardByCustomUrl('finnes-ikke')).toBeNull()
    })
})

describe('getBoards', () => {
    it('returns an empty list when no ids are given', async () => {
        expect(await getBoards()).toEqual([])
    })

    it('fetches more than one batch of 20 ids', async () => {
        const boards = await Promise.all(
            Array.from({ length: 25 }, (_, index) =>
                createTestBoard({ id: `board-${index}` }),
            ),
        )

        const result = await getBoards(boards.map((board) => board.id))

        expect(result).toHaveLength(25)
        expect(result).toEqual(expect.arrayContaining(boards))
    })

    it('skips ids that do not exist', async () => {
        const board = await createTestBoard()

        expect(await getBoards([board.id, 'missing'])).toEqual([board])
    })
})

describe('deleteBoardDoc', () => {
    it('deletes the board', async () => {
        const board = await createTestBoard()

        await deleteBoardDoc(board.id)

        const storedBoard = await readStoredBoard(board.id)
        expect(storedBoard).toBeUndefined()
    })
})
