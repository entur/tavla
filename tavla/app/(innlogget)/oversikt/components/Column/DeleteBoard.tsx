'use client'
import { useToast } from '@entur/alert'
import { Button, ButtonGroup, IconButton } from '@entur/button'
import { DeleteIcon } from '@entur/icons'
import { OverflowMenuItem } from '@entur/menu'
import { Modal } from '@entur/modal'
import { Tooltip } from '@entur/tooltip'
import { Heading3, Paragraph } from '@entur/typography'
import { FormError } from 'app/_components/Form/FormError'
import { HiddenInput } from 'app/_components/Form/HiddenInput'
import { SubmitButton } from 'app/_components/Form/SubmitButton'
import { deleteBoardAction } from 'app/(innlogget)/oversikt/utils/actions'
import {
    getFormFeedbackForField,
    type TFormFeedback,
} from 'app/(innlogget)/utils/forms'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import sheep from 'assets/illustrations/Sheep.png'
import { isRedirectError } from 'next/dist/client/components/redirect-error'
import Image from 'next/image'
import { useActionState, useState } from 'react'
import type { BoardDB } from 'src/types/db-types/boards'

function DeleteBoard({
    board,
    type,
    trackingLocation,
}: {
    board: BoardDB
    type?: 'icon' | 'button' | 'menuitem'
    trackingLocation: EventProps<'board_deleted'>['location']
}) {
    const { addToast } = useToast()
    const { capture } = usePosthogTracking()

    async function handleDelete(
        prevState: TFormFeedback | undefined,
        data: FormData,
    ) {
        try {
            return await deleteBoardAction(prevState, data)
        } catch (error) {
            // deleteBoardAction redirects when the board is deleted
            if (isRedirectError(error)) addToast('Tavle slettet!')
            throw error
        }
    }

    const [state, deleteBoard] = useActionState(handleDelete, undefined)
    const [isOpen, setIsOpen] = useState(false)

    const ariaLabel = board?.meta?.title
        ? `Slett tavle ${board.meta.title}`
        : 'Slett tavle'

    return (
        <>
            <DeleteButton
                text="Slett tavle"
                ariaLabel={ariaLabel}
                type={type}
                onClick={() => {
                    capture('board_deleted', {
                        location: trackingLocation,
                    })
                    setIsOpen(true)
                }}
            />
            <Modal
                open={isOpen}
                size="small"
                onDismiss={() => {
                    capture('board_delete_cancelled', { method: 'dismissed' })
                    setIsOpen(false)
                }}
                closeLabel="Avbryt sletting"
                aria-label="Slett tavle"
                className="flex flex-col items-center justify-start text-center"
            >
                <Image src={sheep} alt="" className="h-1/2 w-1/2" />
                <Heading3 margin="bottom" as="h1">
                    Slett tavle
                </Heading3>
                <Paragraph className="mb-8">
                    {board?.meta?.title
                        ? `Er du sikker på at du vil slette tavlen "${board.meta.title}"? `
                        : 'Er du sikker på at du vil slette denne tavlen? '}
                    Tavlen vil være borte for godt og ikke mulig å finne tilbake
                    til.
                </Paragraph>

                <form action={deleteBoard} className="w-full">
                    <HiddenInput id="bid" value={board.id} />
                    <FormError {...getFormFeedbackForField('general', state)} />
                    <ButtonGroup className="flex flex-row">
                        <Button
                            type="button"
                            variant="secondary"
                            aria-label="Avbryt sletting"
                            onClick={() => setIsOpen(false)}
                            className="w-1/2"
                            width="fluid"
                        >
                            Avbryt
                        </Button>
                        <SubmitButton
                            variant="negative"
                            width="fluid"
                            aria-label="Ja, slett"
                            className="w-1/2"
                        >
                            Ja, slett
                        </SubmitButton>
                    </ButtonGroup>
                </form>
            </Modal>
        </>
    )
}

function DeleteButton({
    text,
    ariaLabel,
    type,
    onClick,
}: {
    text: string
    ariaLabel: string
    type?: 'button' | 'icon' | 'menuitem'
    onClick: () => void
}) {
    if (type === 'button') {
        return (
            <Button
                variant="secondary"
                aria-label={ariaLabel}
                onClick={onClick}
            >
                {text || ariaLabel}
                <DeleteIcon aria-label="Slette-ikon" />
            </Button>
        )
    } else if (type === 'menuitem') {
        return (
            <OverflowMenuItem onClick={onClick}>
                {text || ariaLabel}
            </OverflowMenuItem>
        )
    }
    return (
        <Tooltip content={text || ariaLabel} placement="bottom">
            <IconButton aria-label={ariaLabel} onClick={onClick}>
                <DeleteIcon aria-label="Slette-ikon" />
            </IconButton>
        </Tooltip>
    )
}

export { DeleteBoard, DeleteButton }
