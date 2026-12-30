'use client'
import { useToast } from '@entur/alert'
import { Button, ButtonGroup } from '@entur/button'
import { Modal } from '@entur/modal'
import { Tooltip } from '@entur/tooltip'
import { Heading3, Paragraph, SubParagraph } from '@entur/typography/legacy'
import { FormError } from 'app/_components/Form/FormError'
import { HiddenInput } from 'app/_components/Form/HiddenInput'
import { SubmitButton } from 'app/_components/Form/SubmitButton'
import ClientOnlyTextField from 'app/_components/NoSSR/TextField'
import { DeleteButton } from 'app/(innlogget)/oversikt/components/Column/DeleteBoard'
import {
    type FormFeedback,
    getFormFeedbackForError,
    getFormFeedbackForField,
} from 'app/(innlogget)/utils/forms'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import ducks from 'assets/illustrations/Ducks.png'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useActionState, useState } from 'react'
import type { FolderDB } from 'src/types/db-types/folders'
import { deleteFolderAction } from './actions'

function DeleteFolder({
    folder,
    type,
}: {
    folder: FolderDB
    type: 'icon' | 'button'
}) {
    const { addToast } = useToast()
    const { capture } = usePosthogTracking()
    const router = useRouter()

    async function handleDelete(
        prevState: FormFeedback | undefined,
        data: FormData,
    ) {
        const error = await deleteFolderAction(prevState, data)

        if (!error) {
            setIsOpen(false)
            addToast('Mappe slettet!')
            // The action deletes the folder for this page, we need to manually navigate back to the overview page
            router.push('/oversikt')
        }

        return error
    }

    const [state, deleteFolder] = useActionState(handleDelete, undefined)
    const [isOpen, setIsOpen] = useState(false)

    const [nameError, setNameError] = useState<FormFeedback>()

    const submit = async (data: FormData) => {
        const name = data.get('name') as string
        if (name !== folder.name)
            return setNameError(getFormFeedbackForError('folder/name-mismatch'))

        deleteFolder(data)
    }

    const ariaLabel = folder.name ? `Slett mappe ${folder.name}` : 'Slett mappe'

    return (
        <>
            <Tooltip content="Slett mappe" placement="bottom">
                <DeleteButton
                    text="Slett mappe"
                    ariaLabel={ariaLabel}
                    type={type}
                    onClick={() => {
                        capture('folder_delete_started', {
                            location: 'folder',
                            folder_id: folder.id,
                        })
                        setIsOpen(true)
                    }}
                />
            </Tooltip>

            <Modal
                open={isOpen}
                size="small"
                onDismiss={() => {
                    capture('folder_delete_cancelled', {
                        location: 'folder',
                        folder_id: folder.id,
                        method: 'dismissed',
                    })

                    setIsOpen(false)
                    setNameError(undefined)
                }}
                closeLabel="Avbryt sletting"
                aria-label="Slett mappe"
                className="flex flex-col text-center"
            >
                <Image src={ducks} alt="" className="mx-auto h-1/2 w-1/2" />
                <Heading3 margin="bottom" as="h1">
                    Slett mappe
                </Heading3>
                <Paragraph>
                    {`Er du sikker på at du vil slette mappen 
                    "${folder.name}"? Alle tavlene i mappen vil også bli slettet.`}
                </Paragraph>
                <SubParagraph className="text-left font-medium">
                    Bekreft ved å skrive inn navnet på mappen. Feltet er
                    påkrevd.
                </SubParagraph>
                <form action={submit}>
                    <HiddenInput id="oname" value={folder.name} />
                    <HiddenInput id="folderid" value={folder.id} />

                    <ClientOnlyTextField
                        name="name"
                        label="Mappenavn"
                        type="text"
                        required
                        aria-required
                        {...getFormFeedbackForField('name', nameError)}
                    />
                    <FormError {...getFormFeedbackForField('general', state)} />
                    <ButtonGroup className="mt-8 flex flex-row">
                        <Button
                            type="button"
                            variant="secondary"
                            aria-label="Avbryt sletting"
                            onClick={() => {
                                capture('folder_delete_cancelled', {
                                    location: 'folder',
                                    folder_id: folder.id,
                                    method: 'cancelled',
                                })
                                setIsOpen(false)
                                setNameError(undefined)
                            }}
                            width="fluid"
                            className="w-1/2"
                        >
                            Avbryt
                        </Button>
                        <SubmitButton
                            variant="negative"
                            aria-label="Ja, slett"
                            className="w-1/2"
                            width="fluid"
                            onClick={() => {
                                capture('folder_deleted', {
                                    location: 'folder',
                                    folder_id: folder.id,
                                })
                            }}
                        >
                            Ja, slett
                        </SubmitButton>
                    </ButtonGroup>
                </form>
            </Modal>
        </>
    )
}

export { DeleteFolder }
