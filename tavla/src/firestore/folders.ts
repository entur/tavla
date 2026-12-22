import * as Sentry from '@sentry/nextjs'
import { FieldValue } from 'firebase-admin/firestore'
import { adminDb } from 'src/firebaseAdmin'
import type { BoardDB } from 'src/types/db-types/boards'
import { type FolderDB, FolderDBSchema } from 'src/types/db-types/folders'
import { logToGcp } from 'src/utils/logging'

export async function getFolder(folderid: FolderDB['id']) {
    try {
        const folder = await adminDb().collection('folders').doc(folderid).get()
        if (!folder.exists) {
            return undefined
        }
        const folderData = {
            id: folder.id,
            ...folder.data(),
        }
        const parsedFolder = FolderDBSchema.safeParse(folderData)
        if (!parsedFolder.success) {
            logToGcp('warning', 'folder data validation failed', {
                type: 'firestore',
                folderId: folderid,
                errorMessage: parsedFolder.error.message,
            })
            Sentry.captureMessage(
                'Folder data validation failed for OID ' + folderid,
                {
                    level: 'warning',
                    extra: {
                        error: parsedFolder.error.flatten(),
                    },
                },
            )
            return folderData as FolderDB
        }
        return parsedFolder.data
    } catch (error) {
        logToGcp('error', 'fetching folder from firebase failed', {
            type: 'firestore',
            folderId: folderid,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        Sentry.captureException(error, {
            level: 'error',
            extra: {
                folderId: folderid,
                operation: 'getFolder',
            },
        })
        throw new Error(
            `Failed to fetch folder ${folderid}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            { cause: error },
        )
    }
}

export async function addBoardIdToFolder(
    folderid: FolderDB['id'],
    bid: BoardDB['id'],
) {
    await adminDb()
        .collection('folders')
        .doc(folderid)
        .update({ boards: FieldValue.arrayUnion(bid) })
}

export async function removeBoardIdFromFolder(
    folderid: FolderDB['id'],
    bid: BoardDB['id'],
) {
    await adminDb()
        .collection('folders')
        .doc(folderid)
        .update({ boards: FieldValue.arrayRemove(bid) })
}

export async function addOwnerToFolder(folderid: FolderDB['id'], uid: string) {
    await adminDb()
        .collection('folders')
        .doc(folderid)
        .update({ owners: FieldValue.arrayUnion(uid) })
}

export async function removeOwnerFromFolder(
    folderid: FolderDB['id'],
    uid: string,
) {
    await adminDb()
        .collection('folders')
        .doc(folderid)
        .update({ owners: FieldValue.arrayRemove(uid) })
}

export async function updateFolder(
    folderid: FolderDB['id'],
    data: Record<string, unknown>,
) {
    await adminDb().collection('folders').doc(folderid).update(data)
}

export async function createFolder(name: string, uid: string) {
    return adminDb()
        .collection('folders')
        .add({
            name,
            owners: [uid],
            boards: [],
        })
}

export function clearFolderLogo() {
    return FieldValue.delete()
}

export async function deleteFolderDoc(folderid: FolderDB['id']) {
    return adminDb().collection('folders').doc(folderid).delete()
}

export async function getFoldersByOwner(uid: string) {
    const owner = adminDb()
        .collection('folders')
        .where('owners', 'array-contains', uid)
        .get()

    const queries = await Promise.all([owner])

    return queries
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
}

export async function getFolderForBoard(bid: BoardDB['id']) {
    try {
        const ref = await adminDb()
            .collection('folders')
            .where('boards', 'array-contains', bid)
            .get()
        const folders = ref.docs.map((doc) => {
            const folderData = {
                id: doc.id,
                ...doc.data(),
            }
            const parsedFolder = FolderDBSchema.safeParse(folderData)
            if (parsedFolder.success) {
                return parsedFolder.data
            } else {
                logToGcp('warning', 'folder data validation failed', {
                    type: 'firestore',
                    bid,
                    folderId: doc.id,
                    errorMessage: parsedFolder.error.message,
                })
                Sentry.captureMessage(
                    'Folder data validation failed for board ' + bid,
                    {
                        level: 'warning',
                        extra: {
                            error: parsedFolder.error,
                            folderId: doc.id,
                        },
                    },
                )
                return folderData as FolderDB
            }
        })
        return folders[0] ?? null
    } catch (error) {
        logToGcp('error', 'fetching folder for board from firebase failed', {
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
                operation: 'getFolderForBoard',
            },
        })
        throw new Error(
            `Failed to fetch folder for board ${bid}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            { cause: error },
        )
    }
}
