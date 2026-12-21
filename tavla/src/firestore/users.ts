import * as Sentry from '@sentry/nextjs'
import { FieldValue } from 'firebase-admin/firestore'
import { adminDb } from 'src/firebaseAdmin'
import type { BoardDB } from 'src/types/db-types/boards'
import { UserDBSchema } from 'src/types/db-types/users'
import { logToGcp } from 'src/utils/logging'

export async function getUser(uid: string) {
    const userDoc = await adminDb().collection('users').doc(uid).get()
    const userData = {
        uid: userDoc.id,
        ...userDoc.data(),
    }
    const parsedUser = UserDBSchema.safeParse(userData)
    if (!parsedUser.success) {
        logToGcp('warning', 'user data validation failed', {
            type: 'server-action',
            action: 'getUserWithBoardIds',
            errorMessage: parsedUser.error.message,
        })
        Sentry.captureMessage('User data validation failed', {
            level: 'warning',
            extra: {
                error: parsedUser.error,
            },
        })
        return null
    }
    return parsedUser.data
}

export async function deleteUserDoc(uid: string) {
    return adminDb().collection('users').doc(uid).delete()
}

export async function addBoardIdToUser(uid: string, bid: BoardDB['id']) {
    await adminDb()
        .collection('users')
        .doc(uid)
        .update({ owner: FieldValue.arrayUnion(bid) })
}

export async function removeBoardIdFromUser(uid: string, bid: BoardDB['id']) {
    await adminDb()
        .collection('users')
        .doc(uid)
        .update({ owner: FieldValue.arrayRemove(bid) })
}

export async function createUser(uid: string) {
    await adminDb().collection('users').doc(uid).create({})
}
