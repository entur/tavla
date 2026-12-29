'use client'

import { ButtonGroup } from '@entur/button'
import { Heading, Text } from '@entur/typography'
import { FormError } from 'app/_components/Form/FormError'
import { SubmitButton } from 'app/_components/Form/SubmitButton'
import ClientOnlyTextField from 'app/_components/NoSSR/TextField'
import { useSearchParamsSetter } from 'app/(innlogget)/hooks/useSearchParamsSetter'
import {
    type FormFeedback,
    getFormFeedbackForError,
    getFormFeedbackForField,
} from 'app/(innlogget)/utils/forms'
import { handleError } from 'app/(innlogget)/utils/handleError'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import musk from 'assets/illustrations/Musk.png'
import {
    createUserWithEmailAndPassword,
    getAuth,
    sendEmailVerification,
} from 'firebase/auth'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useActionState, useState } from 'react'
import { getClientApp } from 'src/utils/firebaseClient'
import { claimBoardForUser, create } from './actions'
import Google from './Google'
import type { LoginPage } from './types'

function Create() {
    const { capture } = usePosthogTracking()
    const [email, setEmail] = useState('')
    const claimBoard = useSearchParams().get('claimBoard') ?? undefined
    const getPathWithParams = useSearchParamsSetter<LoginPage>('login')
    const submit = async (
        _previousState: FormFeedback | undefined,
        data: FormData,
    ) => {
        const email = data.get('email') as string
        const password = data.get('password') as string
        const repeat = data.get('repeat_password') as string
        if (password !== repeat)
            return getFormFeedbackForError('auth/password-no-match')

        try {
            const app = await getClientApp()
            const auth = getAuth(app)
            const credential = await createUserWithEmailAndPassword(
                auth,
                email,
                password,
            )
            await create(credential.user.uid)
            if (claimBoard) {
                const result = await claimBoardForUser(
                    credential.user.uid,
                    claimBoard,
                )
                if (result.claimed) {
                    capture('draft_board_claimed', { location: 'user_modal' })
                }
            }
            await sendEmailVerification(credential.user)
            return getFormFeedbackForError('auth/create', email)
        } catch (e) {
            return handleError(e)
        }
    }
    const [state, action] = useActionState(submit, undefined)

    return (
        <div className="flex flex-col items-center">
            <Image
                src={musk}
                aria-hidden="true"
                alt="Illustrasjon av en moskus"
                className="h-1/2 w-1/2"
            />

            <Heading as="h1" variant="subtitle-1" spacing={{ bottom: 'xs' }}>
                Opprett ny bruker
            </Heading>
            <form className="flex w-full flex-col gap-4" action={action}>
                <div>
                    <ClientOnlyTextField
                        name="email"
                        label="E-post"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        {...getFormFeedbackForField('email', state)}
                    />
                </div>
                <div>
                    <ClientOnlyTextField
                        name="password"
                        label="Passord"
                        type="password"
                        autoComplete="new-password"
                        {...getFormFeedbackForField('password', state)}
                    />
                </div>
                <div>
                    <ClientOnlyTextField
                        name="repeat_password"
                        label="Gjenta passord"
                        type="password"
                        autoComplete="new-password"
                        {...getFormFeedbackForField('repeat_password', state)}
                    />
                </div>
                <FormError {...getFormFeedbackForField('user', state)} />
                <FormError {...getFormFeedbackForField('general', state)} />
                <ButtonGroup className="flex flex-row gap-4 pb-4">
                    <SubmitButton
                        variant="primary"
                        width="fluid"
                        aria-label="Opprett bruker"
                        onClick={() => {
                            capture('user_create_method_selected', {
                                location: 'user_modal',
                                method: 'email',
                            })
                        }}
                    >
                        Opprett bruker
                    </SubmitButton>
                </ButtonGroup>
            </form>
            <Text variant="paragraph" className="text-center text-sm">
                Ved å opprette en bruker samtykker du til at vi behandler
                personopplysninger som beskrevet i{' '}
                <Link className="underline" href="/personvern">
                    personvernerklæringen
                </Link>
                .
            </Text>
            <div className="mb-8 mt-4 w-full rounded-sm border-2"></div>
            <Google
                userTrackingContext="create"
                trackingLocation="user_modal"
            />
            <Text variant="paragraph" className="mt-10 text-center">
                Har du allerede en bruker?{' '}
                <Link
                    className="underline"
                    href={getPathWithParams('email')}
                    onClick={() =>
                        capture('user_login_started', {
                            location: 'user_modal',
                            context: 'create',
                        })
                    }
                >
                    Logg inn
                </Link>
            </Text>
        </div>
    )
}

export { Create }
