'use client'
import { useToast } from '@entur/alert'
import { IconButton } from '@entur/button'
import { DeleteIcon } from '@entur/icons'
import { FormError } from 'app/_components/Form/FormError'
import { HiddenInput } from 'app/_components/Form/HiddenInput'
import {
    getFormFeedbackForField,
    type TFormFeedback,
} from 'app/(innlogget)/utils/forms'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { useActionState } from 'react'
import type { FolderDB } from 'src/types/db-types/folders'
import type { UserDB } from 'src/types/db-types/users'
import { removeUserAction } from './actions'

function RemoveUserButton({
    user,
    folderid,
}: {
    user?: UserDB
    folderid?: FolderDB['id']
}) {
    const { addToast } = useToast()

    const { capture } = usePosthogTracking()

    async function handleRemove(
        prevState: TFormFeedback | undefined,
        data: FormData,
    ) {
        const result = await removeUserAction(prevState, data)

        if (!result) addToast('Medlem fjernet fra mappen')

        return result
    }

    const [state, action] = useActionState(handleRemove, undefined)

    return (
        <div className="flex w-full flex-col items-start">
            <form action={action} aria-live="polite" aria-relevant="all">
                <HiddenInput id="uid" value={user?.uid} />
                <HiddenInput id="folderid" value={folderid} />
                <IconButton
                    type="submit"
                    className="gap-2"
                    onClick={() => {
                        capture('folder_members_managed', {
                            location: 'folder',
                            folder_id: folderid ?? '',
                            method: 'removed',
                        })
                    }}
                >
                    <DeleteIcon />
                    Fjern fra mappe
                </IconButton>
                <FormError {...getFormFeedbackForField('general', state)} />
            </form>
        </div>
    )
}

export { RemoveUserButton }
