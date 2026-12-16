'use server'
import * as Sentry from '@sentry/nextjs'
import { userCanEditBoard } from 'app/(innlogget)/utils/firebase'
import { FieldValue } from 'firebase-admin/firestore'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getBoard, updateBoard } from 'src/firestore'
import type { LocationDB } from 'src/types/db-types/boards'
import { logToGcp } from 'src/utils/logging'
import { getTileWithWalkingDistance } from '../AddStopPlace/utils'
import { locationSchema } from './validation'

export type FormState =
    | { status: 'success' }
    | { status: 'error'; message: string }
    | null

function isSameLocation(a: LocationDB | undefined, b: LocationDB | undefined) {
    if (!a && !b) return true
    if (!a || !b) return false
    return (
        a.coordinate?.lat === b.coordinate?.lat &&
        a.coordinate?.lng === b.coordinate?.lng
    )
}

export async function saveWalkingDistance(
    bid: string,
    value?: LocationDB,
): Promise<FormState> {
    if (!(await userCanEditBoard(bid))) redirect('/')
    logToGcp('info', 'action invoked: saveWalkingDistance', {
        type: 'server-action',
        action: 'saveWalkingDistance',
        bid,
    })

    const parsed = value ? locationSchema.safeParse(value) : undefined

    if (parsed && !parsed.success) {
        logToGcp('error', 'invalid location payload', {
            type: 'server-action',
            action: 'saveWalkingDistance',
            bid,
            errorMessage: parsed.error.message,
        })
        return { status: 'error', message: 'Ugyldig posisjon' }
    }

    const location = parsed?.data

    try {
        const board = await getBoard(bid)
        if (!board) return { status: 'error', message: 'Fant ikke tavla' }

        if (!isSameLocation(location, board.meta.location)) {
            const tiles = await Promise.all(
                board.tiles.map((tile) =>
                    getTileWithWalkingDistance(tile, location),
                ),
            )

            await updateBoard(bid, {
                'meta.location': location ?? FieldValue.delete(),
                tiles,
            })
        }
    } catch (error) {
        logToGcp('error', 'action failed: saveWalkingDistance', {
            type: 'server-action',
            action: 'saveWalkingDistance',
            bid,
            errorName: error instanceof Error ? error.name : undefined,
            errorMessage:
                error instanceof Error ? error.message : String(error),
        })
        Sentry.captureException(error, { extra: { boardID: bid } })
        return { status: 'error', message: 'Noe gikk galt. Prøv igjen.' }
    }

    revalidatePath(`/tavler/${bid}/rediger`)
    revalidatePath(`/lag-tavle/${bid}`)
    return { status: 'success' }
}
