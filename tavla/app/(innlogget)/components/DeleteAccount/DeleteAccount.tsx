'use client'

import { Button, ButtonGroup } from '@entur/button'
import { Modal } from '@entur/modal'
import { Heading, Text } from '@entur/typography'
import { Link as EnturLink } from '@entur/typography/legacy'
import { FormError } from 'app/_components/Form/FormError'
import { SubmitButton } from 'app/_components/Form/SubmitButton'
import ClientOnlyTextField from 'app/_components/NoSSR/TextField'
import { useSearchParamsModal } from 'app/(innlogget)/hooks/useSearchParamsModal'
import {
    type FormFeedback,
    getFormFeedbackForField,
} from 'app/(innlogget)/utils/forms'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import sheep from 'assets/illustrations/Sheep.png'
import Image from 'next/image'
import Link from 'next/link'
import { usePostHog } from 'posthog-js/react'
import { useActionState } from 'react'
import { deleteAccount } from './actions'

function DeleteAccount() {
    const [isOpen, close] = useSearchParamsModal('deleteAccount')

    const posthog = usePostHog()

    const submit = async (
        _prevState: FormFeedback | undefined,
        data: FormData,
    ) => {
        const formFeedback = await deleteAccount(data)
        return formFeedback
    }

    const [formError, deleteAccountAction] = useActionState(submit, undefined)
    const { capture } = usePosthogTracking()

    return (
        <>
            <EnturLink
                href="?deleteAccount"
                as={Link}
                onClick={() => {
                    posthog.capture('DELETE_USER_LINK_FOOTER')
                }}
            >
                Slett bruker
            </EnturLink>
            <Modal
                open={isOpen}
                size="small"
                onDismiss={() => {
                    capture('delete_user_cancelled', {
                        method: 'dismissed',
                    })
                    close()
                }}
                closeLabel="Avbryt sletting"
                aria-label="Slett bruker"
                className="flex flex-col text-center"
            >
                <div className="flex flex-col items-center gap-4">
                    <Image
                        src={sheep}
                        aria-hidden="true"
                        alt="Illustrasjon av sauer"
                        className="h-1/2 w-1/2"
                    />
                    <Heading as="h1" variant="subtitle-1">
                        Slett bruker
                    </Heading>
                    <Text>
                        Er du sikker på at du vil slette din bruker hos Entur
                        Tavla? Alle dine private tavler, samt tavler i mapper
                        der du er eneste medlem, vil bli slettet.
                    </Text>

                    <form action={deleteAccountAction} className="w-full">
                        <Text
                            variant="subparagraph"
                            className="text-left font-medium"
                        >
                            Bekreft ved å skrive inn din e-postadresse
                        </Text>
                        <ClientOnlyTextField
                            name="confirmEmail"
                            label="E-post"
                            type="email"
                            autoComplete="email"
                            required
                            aria-required
                            {...getFormFeedbackForField('email', formError)}
                        />
                        <FormError
                            {...getFormFeedbackForField('general', formError)}
                        />

                        <ButtonGroup className="mt-8 flex flex-row">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    capture('delete_user_cancelled', {
                                        method: 'cancel_button',
                                    })
                                    close()
                                }}
                                width="fluid"
                                className="w-1/2"
                            >
                                Nei, Avbryt
                            </Button>
                            <SubmitButton
                                variant="negative"
                                aria-label="Ja, slett"
                                className="w-1/2"
                                width="fluid"
                                onClick={() => {
                                    posthog.capture('DELETE_USER_BUTTON_MODAL')
                                }}
                            >
                                Ja, slett
                            </SubmitButton>
                        </ButtonGroup>
                    </form>
                </div>
            </Modal>
        </>
    )
}

export default DeleteAccount
