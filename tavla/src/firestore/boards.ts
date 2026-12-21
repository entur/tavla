import * as Sentry from '@sentry/nextjs'
import { FieldPath, FieldValue } from 'firebase-admin/firestore'
import { chunk } from 'lodash'
import { adminDb } from 'src/firebaseAdmin'
import {
    type BoardDB,
    BoardDBSchema,
    type BoardTileDB,
} from 'src/types/db-types/boards'
import { logToGcp } from 'src/utils/logging'

export async function getBoard(bid: BoardDB['id']) {
    try {
        const board = await adminDb().collection('boards').doc(bid).get()
        if (!board.exists) {
            return undefined
        }
        const boardData = {
            id: board.id,
            ...board.data(),
        }
        const parsedBoard = BoardDBSchema.safeParse(boardData)
        if (!parsedBoard.success) {
            logToGcp('warning', 'board data validation failed', {
                type: 'firestore',
                bid,
                errorMessage: parsedBoard.error.message,
            })
            Sentry.captureMessage(
                'Board data validation failed for board ' + bid,
                {
                    level: 'warning',
                    extra: {
                        error: parsedBoard.error,
                    },
                },
            )
            return boardData as BoardDB
        }
        return parsedBoard.data
    } catch (error) {
        logToGcp('error', 'fetching board from firebase failed', {
            type: 'firestore',
            bid,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        Sentry.captureException(error, {
            level: 'error',
            extra: {
                boardId: bid,
                operation: 'getBoard',
            },
        })
        throw new Error(
            `Failed to fetch board ${bid}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            { cause: error },
        )
    }
}

export async function updateBoard(
    bid: BoardDB['id'],
    data: Record<string, unknown>,
) {
    await adminDb()
        .collection('boards')
        .doc(bid)
        .update({ ...data, 'meta.dateModified': Date.now() })
}

export async function createBoard(boardData: Omit<BoardDB, 'id'>) {
    const now = Date.now()
    return adminDb()
        .collection('boards')
        .add({
            ...boardData,
            meta: {
                ...boardData.meta,
                created: now,
                dateModified: now,
            },
        })
}

export async function getBoardByCustomUrl(customUrl: string) {
    try {
        const query = await adminDb()
            .collection('boards')
            .where('customUrl', '==', customUrl)
            .get()
        if (query.empty || !query.docs[0]) return null

        const boardData = {
            id: query.docs[0].id,
            ...query.docs[0].data(),
        }
        const parsedBoard = BoardDBSchema.safeParse(boardData)
        if (!parsedBoard.success) {
            logToGcp('warning', 'board data validation failed', {
                type: 'firestore',
                bid: boardData.id,
                errorMessage: parsedBoard.error.message,
            })
            Sentry.captureMessage(
                'Board data validation failed for board ' + boardData.id,
                {
                    level: 'warning',
                    extra: {
                        error: parsedBoard.error,
                    },
                },
            )
            return boardData as BoardDB
        }
        return parsedBoard.data
    } catch (error) {
        logToGcp('error', 'fetching board by custom url from firebase failed', {
            type: 'firestore',
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
            context: { customUrl },
        })
        Sentry.captureException(error, {
            level: 'error',
            extra: {
                customUrl,
                operation: 'getBoardByCustomUrl',
            },
        })
        throw new Error(
            `Failed to fetch board by custom URL ${customUrl}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            { cause: error },
        )
    }
}

export async function getBoards(ids?: BoardDB['id'][]) {
    logToGcp('info', 'action invoked: getBoards', {
        type: 'server-action',
        action: 'getBoards',
    })
    if (!ids) return []

    const batches = chunk(ids, 20)
    try {
        const queries = batches.map((batch) =>
            adminDb()
                .collection('boards')
                .where(FieldPath.documentId(), 'in', batch)
                .get(),
        )

        const refs = await Promise.all(queries)
        return refs.flatMap((ref) =>
            ref.docs.map((doc) => {
                const boardData = { id: doc.id, ...doc.data() }
                const parsedBoard = BoardDBSchema.safeParse(boardData)

                if (!parsedBoard.success) {
                    logToGcp('warning', 'board data validation failed', {
                        type: 'server-action',
                        action: 'getBoards',
                        bid: doc.id,
                        errorMessage: parsedBoard.error.message,
                    })

                    Sentry.captureMessage(
                        'Board data validation failed in getBoards',
                        {
                            level: 'warning',
                            extra: {
                                error: parsedBoard.error.message,
                                boardId: doc.id,
                            },
                        },
                    )
                    return boardData as BoardDB
                }

                return parsedBoard.data
            }),
        )
    } catch (error) {
        logToGcp('error', 'action failed: getBoards', {
            type: 'server-action',
            action: 'getBoards',
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
            context: { ids: (ids ?? []).join(',') },
        })
        Sentry.captureMessage('Error while fetching list of boards: ' + ids)
        throw error
    }
}

export function clearCustomUrl() {
    return FieldValue.delete()
}

export function clearBoardLocation() {
    return FieldValue.delete()
}

export function clearInfoMessage() {
    return FieldValue.delete()
}

export function removeTileFromBoard(tile: BoardTileDB | undefined) {
    return FieldValue.arrayRemove(tile)
}

export function addTilesToBoard(tiles: BoardTileDB[]) {
    return FieldValue.arrayUnion(...tiles)
}

export async function deleteBoardDoc(bid: BoardDB['id']) {
    return adminDb().collection('boards').doc(bid).delete()
}
