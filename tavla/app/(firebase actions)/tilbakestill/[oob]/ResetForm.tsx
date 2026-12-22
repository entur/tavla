'use client'
import { FormError } from 'app/_components/Form/FormError'
import { SubmitButton } from 'app/_components/Form/SubmitButton'
import ClientOnlyTextField from 'app/_components/NoSSR/TextField'
import {
    type FormFeedback,
    getFormFeedbackForError,
    getFormFeedbackForField,
} from 'app/(innlogget)/utils/forms'
import { FirebaseError } from 'firebase/app'
import { confirmPasswordReset, getAuth } from 'firebase/auth'
import { redirect } from 'next/navigation'
import { useActionState } from 'react'
import { getClientApp } from 'src/utils/firebaseClient'

function ResetForm({ oob }: { oob: string }) {
    const submit = async (
        _previousState: FormFeedback | undefined,
        data: FormData,
    ) => {
        const password = data.get('password') as string
        const repeatPassword = data.get('repeat_password') as string

        if (password !== repeatPassword)
            return getFormFeedbackForError('auth/password-no-match')

        try {
            const app = await getClientApp()
            const auth = getAuth(app)

            await confirmPasswordReset(auth, oob, password)
        } catch (error: unknown) {
            if (error instanceof FirebaseError) {
                return getFormFeedbackForError(error)
            }
            return getFormFeedbackForError('general')
        }
        redirect('/?login=email')
    }

    const [state, action] = useActionState(submit, undefined)

    return (
        <form className="flex w-[30%] min-w-40 flex-col gap-4" action={action}>
            <ClientOnlyTextField
                name="password"
                label="Nytt passord"
                type="password"
                autoComplete="new-password"
                {...getFormFeedbackForField('password', state)}
            />
            <ClientOnlyTextField
                name="repeat_password"
                label="Gjenta passord"
                type="password"
                autoComplete="new-password"
                {...getFormFeedbackForField('repeat_password', state)}
            />
            <FormError {...getFormFeedbackForField('user', state)} />
            <FormError {...getFormFeedbackForField('general', state)} />
            <SubmitButton variant="primary">Tilbakestill passord</SubmitButton>
        </form>
    )
}

export { ResetForm }
