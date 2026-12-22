'use server'

import * as Sentry from '@sentry/nextjs'
import { updateBoardsInFolder } from 'app/_utils/updateBoardsInFolder'
import { userCanEditFolder } from 'app/(innlogget)/utils/firebase'
import { getFormFeedbackForError } from 'app/(innlogget)/utils/forms'
import { handleError } from 'app/(innlogget)/utils/handleError'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { adminStorage } from 'src/firebaseAdmin'
import { getConfig } from 'src/firestore/config'
import { clearFolderLogo, updateFolder } from 'src/firestore/folders'
import type { FolderDB } from 'src/types/db-types/folders'
import { logToGcp } from 'src/utils/logging'
import { getFilename } from './utils'

export async function remove(
    folderid?: FolderDB['id'],
    logo?: FolderDB['logo'],
) {
    if (!folderid || !logo)
        return getFormFeedbackForError('auth/operation-not-allowed')

    logToGcp('info', 'action invoked: removeLogo', {
        type: 'server-action',
        action: 'removeLogo',
        folderId: folderid,
    })
    const file = getFilename(logo)

    if (!file) return getFormFeedbackForError()

    const access = await userCanEditFolder(folderid)
    if (!access) return redirect('/')

    try {
        const bucket = adminStorage().bucket((await getConfig()).bucket)
        const logoFile = bucket.file('logo/' + file)

        await Promise.all([
            logoFile.delete(),
            updateFolder(folderid, { logo: clearFolderLogo() }),
        ])
        await updateBoardsInFolder(folderid)
        revalidatePath('/')
    } catch (error) {
        logToGcp('error', 'action failed: removeLogo', {
            type: 'server-action',
            action: 'removeLogo',
            folderId: folderid,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
            context: { fileName: file },
        })
        Sentry.captureException(error, {
            extra: {
                message: 'Error while removing logo from folder',
                folderID: folderid,
                fileName: file,
            },
        })
        return handleError(error)
    }
}
