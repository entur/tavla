'use server'
import * as Sentry from '@sentry/nextjs'
import { userCanEditBoard } from 'app/(innlogget)/utils/firebase'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getBoard, updateBoard } from 'src/firestore/boards'
import { logToGcp } from 'utils/logging'
import { isValidLayoutConfiguration } from './utils'
import { type LayoutValue, layoutSchema } from './validation'

export type LayoutState =
    | { status: 'success' }
    | { status: 'error'; message: string }
    | null

export async function saveLayout(
    bid: string,
    value: LayoutValue,
): Promise<LayoutState> {
    if (!(await userCanEditBoard(bid))) redirect('/')
    logToGcp('info', 'action invoked: saveLayout', {
        type: 'server-action',
        action: 'saveLayout',
        bid,
    })

    const parsed = layoutSchema.safeParse(value)
    if (!parsed.success)
        return {
            status: 'error',
            message: parsed.error.issues[0]?.message ?? 'Ugyldig layout',
        }

    const board = await getBoard(bid)
    if (board && !isValidLayoutConfiguration(parsed.data, board.tiles.length)) {
        return {
            status: 'error',
            message: 'Ugyldig layout for antall stoppesteder',
        }
    }

    try {
        await updateBoard(bid, { layout: parsed.data })
    } catch (error) {
        logToGcp('error', 'action failed: saveLayout', {
            type: 'server-action',
            action: 'saveLayout',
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
