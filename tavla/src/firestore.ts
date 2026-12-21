import { FieldValue } from 'firebase-admin/firestore'
import type { BoardDB } from 'src/types/db-types/boards'
import { adminDb } from './firebaseAdmin'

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
