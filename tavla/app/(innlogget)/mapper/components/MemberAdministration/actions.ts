'use server'
import * as Sentry from '@sentry/nextjs'
import { getFolderIfUserHasAccess } from 'app/(innlogget)/actions'
import {
    removeUserFromFolder,
    userCanEditFolder,
} from 'app/(innlogget)/utils/firebase'
import {
    type FormFeedback,
    getFormFeedbackForError,
} from 'app/(innlogget)/utils/forms'
import { handleError } from 'app/(innlogget)/utils/handleError'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { adminAuth } from 'src/firebaseAdmin'
import { addOwnerToFolder } from 'src/firestore/folders'
import { logToGcp } from 'src/utils/logging'

export async function removeUserAction(
    _prevState: FormFeedback | undefined,
    data: FormData,
) {
    const folderId = data.get('folderid')?.toString() ?? ''
    const uid = data.get('uid')?.toString() ?? ''

    logToGcp('info', 'action invoked: removeUserAction', {
        type: 'server-action',
        action: 'removeUserAction',
        folderId,
    })
    const access = await userCanEditFolder(folderId)
    if (!access) return redirect('/')

    try {
        await removeUserFromFolder(folderId, uid)
        revalidatePath('/')
    } catch (error) {
        logToGcp('error', 'action failed: removeUserAction', {
            type: 'server-action',
            action: 'removeUserAction',
            folderId,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        Sentry.captureException(error, {
            extra: {
                message: 'Error while removing user from folder',
                folderID: folderId,
            },
        })
        return handleError(error)
    }
}

export async function inviteUserAction(
    _prevState: FormFeedback | undefined,
    data: FormData,
) {
    const folderid = data.get('folderid')?.toString() ?? ''
    logToGcp('info', 'action invoked: inviteUserAction', {
        type: 'server-action',
        action: 'inviteUserAction',
        folderId: folderid,
    })

    const email = data.get('email')?.toString()
    if (!email) return getFormFeedbackForError('auth/invalid-email')

    const access = await userCanEditFolder(folderid)
    if (!access) return redirect('/')

    const invitee = await adminAuth()
        .getUserByEmail(email)
        .catch(() => undefined)

    if (!invitee) return getFormFeedbackForError('auth/user-not-found')

    const folder = await getFolderIfUserHasAccess(folderid)

    if (!folder) return getFormFeedbackForError('folder/not-found')

    if (folder?.owners?.includes(invitee.uid))
        return getFormFeedbackForError('folder/user-already-invited')

    try {
        await addOwnerToFolder(folderid, invitee.uid)
        revalidatePath('/')
    } catch (error) {
        logToGcp('error', 'action failed: inviteUserAction', {
            type: 'server-action',
            action: 'inviteUserAction',
            folderId: folder.id,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        Sentry.captureException(error, {
            extra: {
                message: 'Error while inviting user to folder',
                folderID: folderid,
            },
        })
        return handleError(error)
    }
}
