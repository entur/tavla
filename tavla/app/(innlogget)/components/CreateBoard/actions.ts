'use server'
import * as Sentry from '@sentry/nextjs'
import {
    type FormFeedback,
    getFormFeedbackForError,
} from 'app/(innlogget)/utils/forms'
import { handleError } from 'app/(innlogget)/utils/handleError'
import { getUserFromSessionCookie } from 'app/(innlogget)/utils/server'
import { redirect } from 'next/navigation'
import { createBoard } from 'src/firestore/boards'
import { addBoardIdToFolder } from 'src/firestore/folders'
import { addBoardIdToUser } from 'src/firestore/users'
import type { FolderDB } from 'src/types/db-types/folders'
import { logToGcp } from 'src/utils/logging'

export async function createBoardAction(
    _prevState: FormFeedback | undefined,
    data: FormData,
) {
    const name = data.get('name') as string
    if (!name) return getFormFeedbackForError('board/name-missing')
    const folderid = data.get('folderid') as FolderDB['id']
    const isArrivals = data.get('isArrivals') === 'true'

    const user = await getUserFromSessionCookie()
    if (!user) return getFormFeedbackForError('auth/operation-not-allowed')
    logToGcp('info', 'action invoked: createBoard', {
        type: 'server-action',
        action: 'createBoard',
        folderId: folderid,
    })

    let createdBoard: FirebaseFirestore.DocumentReference | undefined

    try {
        createdBoard = await createBoard({
            tiles: [],
            theme: 'dark',
            isCombinedTiles: false,
            isArrivals,
            meta: {
                title: name.substring(0, 50),
                fontSize: 'medium',
            },
        })

        if (!createdBoard) return getFormFeedbackForError('firebase/general')

        if (folderid) {
            await addBoardIdToFolder(folderid, createdBoard.id)
        } else {
            await addBoardIdToUser(user.uid, createdBoard.id)
        }
    } catch (error) {
        logToGcp('error', 'action failed: createBoard', {
            type: 'server-action',
            action: 'createBoard',
            folderId: folderid,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        Sentry.captureException(error, {
            extra: {
                message:
                    'Error while adding newly created board to either user or folder',
                folderID: folderid,
            },
        })
        return handleError(error)
    }

    redirect(`/tavler/${createdBoard.id}/rediger`)
}
