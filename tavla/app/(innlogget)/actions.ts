'use server'
import * as Sentry from '@sentry/nextjs'
import type { Folder } from 'app/(innlogget)/utils/types'
import { isEmpty } from 'lodash'
import { redirect } from 'next/navigation'
import { adminDb } from 'src/firebaseAdmin'
import { getFolder } from 'src/firestore'
import { getBoards } from 'src/firestore/boards'
import type { BoardDB } from 'src/types/db-types/boards'
import { type FolderDB, FolderDBSchema } from 'src/types/db-types/folders'
import type { UserDB } from 'src/types/db-types/users'
import { logToGcp } from 'src/utils/logging'
import { FIREBASE_DEV_CONFIG, FIREBASE_PRD_CONFIG } from './utils/constants'
import { getUserWithBoardIds } from './utils/firebase'
import { getUserFromSessionCookie } from './utils/server'

export async function getFirebaseClientConfig() {
    logToGcp('info', 'action invoked: getFirebaseClientConfig', {
        type: 'server-action',
        action: 'getFirebaseClientConfig',
    })
    const env = process.env.GOOGLE_PROJECT_ID
    if (env === 'ent-tavla-prd') return FIREBASE_PRD_CONFIG
    return FIREBASE_DEV_CONFIG
}

function userInFolder(uid?: UserDB['uid'], folder?: FolderDB) {
    return uid && folder?.owners?.includes(uid)
}

export async function getFolderIfUserHasAccess(folderid?: FolderDB['id']) {
    logToGcp('info', 'action invoked: getFolderIfUserHasAccess', {
        type: 'server-action',
        action: 'getFolderIfUserHasAccess',
    })
    if (!folderid) return undefined

    const folder = await getFolder(folderid)

    if (!folder) return redirect('/')

    const user = await getUserFromSessionCookie()

    if (!userInFolder(user?.uid, folder)) {
        return redirect('/')
    }

    return folder
}

export async function getFoldersForUser(): Promise<Folder[]> {
    logToGcp('info', 'action invoked: getFoldersForUser', {
        type: 'server-action',
        action: 'getFoldersForUser',
    })
    const user = await getUserFromSessionCookie()
    if (!user) return redirect('/')

    try {
        const owner = adminDb()
            .collection('folders')
            .where('owners', 'array-contains', user.uid)
            .get()

        const queries = await Promise.all([owner])
        const folders = queries
            .flatMap((query) => query.docs)
            .map((folderDocument) => {
                const folderData = {
                    ...folderDocument.data(),
                    id: folderDocument.id,
                }
                const parsedFolder = FolderDBSchema.safeParse(folderData)

                if (!parsedFolder.success) {
                    Sentry.captureMessage(
                        'Folder data validation failed in getFoldersForUser',
                        {
                            level: 'warning',
                            extra: {
                                error: parsedFolder.error.flatten(),
                                folderId: folderDocument.id,
                            },
                        },
                    )
                    return folderData as FolderDB
                }

                return parsedFolder.data
            })

        // Get all boards-IDS for all folders
        const allBoardIds = folders
            .flatMap((folder) => folder.boards || [])
            .filter(Boolean)

        if (allBoardIds.length === 0) {
            return folders.map((folder) => ({
                ...folder,
                lastUpdated: undefined,
                boardCount: folder.boards?.length || 0,
            }))
        }

        const allBoards = await getBoards(allBoardIds)

        // Calcualte lastUpdated for each folder
        return folders.map((folder) => {
            if (!folder.id || !folder.boards?.length) {
                return { ...folder, lastUpdated: undefined, boardCount: 0 }
            }

            const folderBoards = allBoards.filter(
                (board) => board.id && folder.boards?.includes(board.id),
            )

            const lastUpdated = Math.max(
                0,
                ...folderBoards.map((board) => board.meta?.dateModified || 0),
            )

            return {
                ...folder,
                lastUpdated: lastUpdated > 0 ? lastUpdated : undefined,
                boardCount: folderBoards.length || 0,
            }
        })
    } catch (error) {
        logToGcp('error', 'action failed: getFoldersForUser', {
            type: 'server-action',
            action: 'getFoldersForUser',
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        Sentry.captureMessage(
            `Failed to fetch folders: ${error instanceof Error ? error.message : String(error)}`,
        )
        throw error
    }
}

export async function getBoardsForFolder(folderid: FolderDB['id']) {
    logToGcp('info', 'action invoked: getBoardsForFolder', {
        type: 'server-action',
        action: 'getBoardsForFolder',
        folderId: folderid,
    })
    const folder = await getFolderIfUserHasAccess(folderid)
    if (!folder) return redirect('/')

    const boards = folder.boards
    if (isEmpty(boards)) return []

    return getBoards(boards)
}

export async function getPrivateBoardsForUser(folders: FolderDB[]) {
    const userWithBoards = await getUserWithBoardIds()
    if (!userWithBoards?.uid) return []

    logToGcp('info', 'action invoked: getPrivateBoardsForUser', {
        type: 'server-action',
        action: 'getPrivateBoardsForUser',
    })

    const rawOwner = userWithBoards.owner ?? []

    if (!Array.isArray(rawOwner)) {
        logToGcp('warning', 'invalid owner field type', {
            type: 'server-action',
            action: 'getPrivateBoardsForUser',
            folderId: folders[0]?.id,
            context: { ownerType: typeof rawOwner },
        })
        Sentry.captureMessage(
            'Invalid owner field type in getPrivateBoardsForUser',
            {
                level: 'warning',
                extra: {
                    ownerType: typeof rawOwner,
                },
            },
        )
        return []
    }

    const ownedBoardIds = rawOwner.filter(
        (id): id is string => typeof id === 'string',
    )

    if (ownedBoardIds.length === 0) return []

    const boardIdsInFolders = new Set<BoardDB['id']>()
    folders.forEach((folder) => {
        folder?.boards?.forEach((bid) => {
            if (bid) boardIdsInFolders.add(bid)
        })
    })

    const filteredOwnedBoardIds = ownedBoardIds.filter(
        (bid) => !boardIdsInFolders.has(bid),
    )

    if (filteredOwnedBoardIds.length === 0) return []

    const privateBoards = await getBoards(filteredOwnedBoardIds)

    return privateBoards
}
