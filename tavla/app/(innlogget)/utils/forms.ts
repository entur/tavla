import type { VariantType } from '@entur/utils'
import { FirebaseError } from 'firebase/app'

export type InputType =
    | 'general'
    | 'user'
    | 'email'
    | 'password'
    | 'repeat_password'
    | 'name'
    | 'file'
    | 'column'
    | 'folder'
    | 'closest_stop_places'
    | 'stop_place'

export type FormFeedback = {
    form_type: InputType
    feedback?: string
    variant?: VariantType
}

export type FormError = FirebaseError | string

export function getFormFeedbackForField(
    form_type: InputType,
    feedback?: FormFeedback,
) {
    if (form_type === feedback?.form_type) return feedback
}

export function getFormFeedbackForError(
    e?: FormError,
    email?: string,
): FormFeedback {
    let code = e
    if (e instanceof FirebaseError) {
        code = e.code
    }
    switch (code) {
        case 'auth/invalid-email':
            return {
                form_type: 'email',
                feedback: 'E-postadressen er ikke gyldig.',
                variant: 'negative',
            }
        case 'auth/user-disabled':
            return {
                form_type: 'user',
                feedback: 'Kontoen har blitt deaktivert.',
                variant: 'negative',
            }
        case 'auth/user-not-found':
            return {
                form_type: 'email',
                feedback:
                    'Det finnes ingen konto assosiert med denne e-postadressen.',
                variant: 'warning',
            }
        case 'auth/wrong-password':
            return {
                form_type: 'password',
                feedback: 'Passordet er ikke gyldig.',
                variant: 'negative',
            }
        case 'auth/email-already-in-use':
            return {
                form_type: 'email',
                feedback: 'E-postadressen er allerede i bruk.',
                variant: 'warning',
            }
        case 'auth/weak-password':
            return {
                form_type: 'password',
                feedback: 'Passordet er for kort – det må være minst 6 tegn.',
                variant: 'warning',
            }
        case 'auth/missing-password':
            return {
                form_type: 'password',
                feedback: 'Du må skrive inn et passord.',
                variant: 'negative',
            }
        case 'auth/unverified':
            return {
                form_type: 'user',
                feedback: `E-postadressen er ikke verifisert. Vi har sendt en verifiseringslenke til ${email}.`,
                variant: 'warning',
            }
        case 'auth/create':
            return {
                form_type: 'user',
                feedback: `Brukeren din er opprettet! Før du er i mål, må du åpne verifiseringslenken som har blitt sendt til ${email}.`,
                variant: 'success',
            }
        case 'auth/password-no-match':
            return {
                form_type: 'repeat_password',
                feedback: 'Passordene er ikke like.',
                variant: 'negative',
            }
        case 'auth/too-many-requests':
            return {
                form_type: 'user',
                feedback:
                    'Kontoen har blitt midlertidig låst grunnet gjentatte mislykkede påloggingsforsøk.',
                variant: 'warning',
            }
        case 'auth/operation-not-allowed':
            return {
                form_type: 'general',
                feedback: 'Du har ikke tilgang til å utføre denne operasjonen',
                variant: 'negative',
            }
        case 'auth/expired-action-code':
            return {
                form_type: 'user',
                feedback: 'Lenken du har fulgt er utgått.',
                variant: 'negative',
            }
        case 'auth/invalid-action-code':
            return {
                form_type: 'user',
                feedback: 'Lenken du har fulgt er ugyldig.',
                variant: 'negative',
            }
        case 'auth/missing-email':
            return {
                form_type: 'email',
                feedback: 'Skriv inn en e-postadresse.',
                variant: 'warning',
            }
        case 'folder/not-found':
            return {
                form_type: 'general',
                feedback: 'Fant ikke mappen',
                variant: 'negative',
            }
        case 'folder/user-already-invited':
            return {
                form_type: 'general',
                feedback: 'Denne personen er allerede medlem av mappen.',
                variant: 'information',
            }
        case 'folder/name-missing':
            return {
                form_type: 'name',
                feedback: 'Du har ikke gitt mappen et navn',
                variant: 'negative',
            }
        case 'board/not-found':
            return {
                form_type: 'general',
                feedback: 'Denne tavla finnes ikke',
                variant: 'negative',
            }
        case 'board/name-missing':
            return {
                form_type: 'name',
                feedback: 'Du har ikke gitt tavla et navn',
                variant: 'negative',
            }
        case 'board/tiles-name-missing':
            return {
                form_type: 'name',
                feedback: 'Navnet kan ikke være tomt',
                variant: 'negative',
            }

        case 'board/tiles-no-lines-selected':
            return {
                form_type: 'general',
                feedback: 'Du må velge en eller flere linjer for å lagre',
                variant: 'warning',
            }

        case 'folder/name-mismatch':
            return {
                form_type: 'name',
                feedback: 'Navnet på mappen er ikke skrevet riktig',
                variant: 'negative',
            }
        case 'delete/email-mismatch':
            return {
                form_type: 'email',
                feedback: 'E-posten samsvarer ikke med kontoen din',
                variant: 'negative',
            }
        case 'file/invalid':
            return {
                form_type: 'file',
                feedback:
                    'Du må legge til en gyldig fil (APNG, JPEG, PNG, SVG, GIP, WEBP).',
                variant: 'negative',
            }
        case 'file/size-too-big': {
            return {
                form_type: 'file',
                feedback: 'Filen du prøver å laste opp er for stor.',
                variant: 'negative',
            }
        }
        case 'create/closest_stop_places-missing': {
            return {
                form_type: 'closest_stop_places',
                feedback: 'Du må velge et eller flere nærliggende stoppesteder',
                variant: 'negative',
            }
        }
        case 'create/stop_place-missing': {
            return {
                form_type: 'stop_place',
                feedback: 'Du har ikke valgt stoppested',
                variant: 'negative',
            }
        }
        case 'create/position-failed': {
            return {
                form_type: 'stop_place',
                feedback: 'Kunne ikke hente posisjonen din',
                variant: 'negative',
            }
        }
        case 'reset/email-sent': {
            return {
                form_type: 'email',
                feedback:
                    'Vi har sendt deg en lenke for å nullstille passordet.',
                variant: 'success',
            }
        }
        case 'file/rate-limit': {
            return {
                form_type: 'file',
                feedback: 'Noe gikk galt. Vennligst prøv igjen senere',
                variant: 'negative',
            }
        }
        case 'firebase/general': {
            return {
                form_type: 'general',
                feedback: 'En teknisk feil har oppstått. Vennligst prøv igjen.',
                variant: 'negative',
            }
        }
        case 'contact/message-missing': {
            return {
                form_type: 'user',
                feedback: 'Vennligst legg igjen en melding.',
                variant: 'negative',
            }
        }
        case 'survey/content-missing': {
            return {
                form_type: 'general',
                feedback:
                    'Vennligst velg et alternativ eller skriv en kommentar',
                variant: 'negative',
            }
        }
    }

    return {
        form_type: 'general',
        feedback: 'En feil har oppstått.',
        variant: 'negative',
    }
}
