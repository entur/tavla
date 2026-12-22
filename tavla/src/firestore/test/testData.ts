import { adminDb } from 'src/firebaseAdmin'
import type { BoardDB } from 'src/types/db-types/boards'
import type { FolderDB } from 'src/types/db-types/folders'
import type { UserDB } from 'src/types/db-types/users'

/**
 * Writes a valid board to the `boards` collection in the emulator.
 * @param overrides - Fields to override on the default board. Pass `id` to choose the document id.
 * @returns The board as stored, including its id.
 */
export async function createTestBoard(
    overrides: Partial<BoardDB> = {},
): Promise<BoardDB> {
    const { id, ...rest } = overrides
    const ref = id
        ? adminDb().collection('boards').doc(id)
        : adminDb().collection('boards').doc()
    const data: Omit<BoardDB, 'id'> = {
        meta: { title: 'Testtavle' },
        tiles: [],
        isCombinedTiles: false,
        ...rest,
    }
    await ref.set(data)
    return { id: ref.id, ...data }
}

/**
 * Writes a valid folder to the `folders` collection in the emulator.
 * @param overrides - Fields to override on the default folder. Pass `id` to choose the document id.
 * @returns The folder as stored, including its id.
 */
export async function createTestFolder(
    overrides: Partial<FolderDB> = {},
): Promise<FolderDB> {
    const { id, ...rest } = overrides
    const ref = id
        ? adminDb().collection('folders').doc(id)
        : adminDb().collection('folders').doc()
    const data: Omit<FolderDB, 'id'> = {
        name: 'Testmappe',
        owners: [],
        boards: [],
        ...rest,
    }
    await ref.set(data)
    return { id: ref.id, ...data }
}

/**
 * Writes a user document to the `users` collection in the emulator.
 * @param uid - The user id, used as document id.
 * @param overrides - Fields to store on the user document.
 * @returns The user as stored, including its uid.
 */
export async function createTestUser(
    uid: string,
    overrides: Omit<Partial<UserDB>, 'uid'> = {},
): Promise<UserDB> {
    const data = { owner: [], ...overrides }
    await adminDb().collection('users').doc(uid).set(data)
    return { uid, ...data }
}

/**
 * Writes the `config/env` document in the emulator.
 * @param data - The config to store.
 * @returns The stored config.
 */
export async function createTestConfig(data: { bucket: string }) {
    await adminDb().collection('config').doc('env').set(data)
    return data
}

/**
 * Writes an arbitrary document without validation, e.g. to test how invalid data is handled.
 * @param collection - The collection to write to.
 * @param id - The document id.
 * @param data - The raw document data.
 * @returns Nothing.
 */
export async function createRawTestDoc(
    collection: string,
    id: string,
    data: Record<string, unknown>,
) {
    await adminDb().collection(collection).doc(id).set(data)
}

/**
 * Reads a user document straight from the emulator, bypassing the data layer.
 * @param uid - The user id.
 * @returns The stored document data, or `undefined` if it does not exist.
 */
export function readStoredUser(uid: string) {
    return readStoredDoc('users', uid)
}

/**
 * Reads a board document straight from the emulator, bypassing the data layer.
 * @param bid - The board id.
 * @returns The stored document data, or `undefined` if it does not exist.
 */
export function readStoredBoard(bid: string) {
    return readStoredDoc('boards', bid)
}

/**
 * Reads a folder document straight from the emulator, bypassing the data layer.
 * @param folderid - The folder id.
 * @returns The stored document data, or `undefined` if it does not exist.
 */
export function readStoredFolder(folderid: string) {
    return readStoredDoc('folders', folderid)
}

/**
 * Reads a document's raw data straight from the emulator.
 * @param collection - The collection to read from.
 * @param id - The document id.
 * @returns The document data, or `undefined` if it does not exist.
 */
async function readStoredDoc(collection: string, id: string) {
    const doc = await adminDb().collection(collection).doc(id).get()
    return doc.data()
}
