'use client'
import { useToast } from '@entur/alert'
import { Button } from '@entur/button'
import { DeleteIcon } from '@entur/icons'
import { FormError } from 'app/_components/Form/FormError'
import {
    getFormFeedbackForField,
    type TFormFeedback,
} from 'app/(innlogget)/utils/forms'
import { startTransition, useActionState } from 'react'
import type { FolderDB } from 'src/types/db-types/folders'
import { remove } from './actions'

function DeleteLogo({
    folderid,
    logo,
}: {
    folderid?: FolderDB['id']
    logo?: FolderDB['logo']
}) {
    const { addToast } = useToast()

    async function handleDelete(_prevState: TFormFeedback | undefined) {
        const error = await remove(folderid, logo)

        if (!error) addToast('Logo slettet')

        return error
    }

    const [deleteState, action, isPending] = useActionState(
        handleDelete,
        undefined,
    )

    function handleClick() {
        startTransition(() => {
            action()
        })
    }

    return (
        <>
            <Button
                type="button"
                width="fluid"
                variant="secondary"
                onClick={handleClick}
                loading={isPending}
                disabled={isPending}
            >
                Slett logo
                <DeleteIcon />
            </Button>
            <FormError {...getFormFeedbackForField('general', deleteState)} />
        </>
    )
}

export { DeleteLogo }
