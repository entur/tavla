import { describe, expect, it } from 'vitest'
import { readRaw, seedRaw, seedUser } from './test/seed'
import {
    addBoardIdToUser,
    createUser,
    deleteUserDoc,
    getUser,
    removeBoardIdFromUser,
} from './users'

describe('getUser', () => {
    it('returns a valid user', async () => {
        await seedUser('user-1', { owner: ['board-1'] })

        expect(await getUser('user-1')).toEqual({
            uid: 'user-1',
            owner: ['board-1'],
        })
    })

    it('returns only the uid when the user document does not exist', async () => {
        expect(await getUser('missing')).toEqual({ uid: 'missing' })
    })

    it('returns null when the user data is invalid', async () => {
        await seedRaw('users', 'user-1', { owner: 'not-an-array' })

        expect(await getUser('user-1')).toBeNull()
    })
})

describe('createUser', () => {
    it('creates an empty user document', async () => {
        await createUser('user-1')

        expect(await readRaw('users', 'user-1')).toEqual({})
    })

    it('rejects when the user already exists', async () => {
        await seedUser('user-1')

        await expect(createUser('user-1')).rejects.toThrow()
    })
})

describe('addBoardIdToUser', () => {
    it('adds the board id without duplicates', async () => {
        await seedUser('user-1', { owner: ['board-1'] })

        await addBoardIdToUser('user-1', 'board-2')
        await addBoardIdToUser('user-1', 'board-2')

        expect(await readRaw('users', 'user-1')).toEqual({
            owner: ['board-1', 'board-2'],
        })
    })
})

describe('removeBoardIdFromUser', () => {
    it('removes the board id', async () => {
        await seedUser('user-1', { owner: ['board-1', 'board-2'] })

        await removeBoardIdFromUser('user-1', 'board-1')

        expect(await readRaw('users', 'user-1')).toEqual({
            owner: ['board-2'],
        })
    })
})

describe('deleteUserDoc', () => {
    it('deletes the user document', async () => {
        await seedUser('user-1')

        await deleteUserDoc('user-1')

        expect(await readRaw('users', 'user-1')).toBeUndefined()
    })
})
