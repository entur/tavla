import { describe, expect, it } from 'vitest'
import {
    addBoardIdToFolder,
    addOwnerToFolder,
    clearFolderLogo,
    createFolder,
    deleteFolderDoc,
    getFolder,
    getFolderForBoard,
    getFoldersByOwner,
    removeBoardIdFromFolder,
    removeOwnerFromFolder,
    updateFolder,
} from './folders'
import {
    createRawTestDoc,
    createTestFolder,
    readStoredFolder,
} from './test/testData'

describe('getFolder', () => {
    it('returns the folder', async () => {
        const folder = await createTestFolder({ owners: ['user-1'] })

        expect(await getFolder(folder.id)).toEqual(folder)
    })

    it('returns undefined when the folder does not exist', async () => {
        expect(await getFolder('missing')).toBeUndefined()
    })

    it('returns the raw data when the folder is invalid', async () => {
        await createRawTestDoc('folders', 'folder-1', { name: 42 })

        expect(await getFolder('folder-1')).toEqual({
            id: 'folder-1',
            name: 42,
        })
    })
})

describe('createFolder', () => {
    it('creates a folder owned by the user with no boards', async () => {
        const ref = await createFolder('Ny mappe', 'user-1')

        const storedFolder = await readStoredFolder(ref.id)
        expect(storedFolder).toEqual({
            name: 'Ny mappe',
            owners: ['user-1'],
            boards: [],
        })
    })
})

describe('updateFolder', () => {
    it('updates the fields', async () => {
        const folder = await createTestFolder()

        await updateFolder(folder.id, { name: 'Nytt navn' })

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder?.name).toBe('Nytt navn')
    })

    it('rejects when the folder does not exist', async () => {
        await expect(
            updateFolder('missing', { name: 'Nytt navn' }),
        ).rejects.toThrow()
    })
})

describe('clearFolderLogo', () => {
    it('removes the logo', async () => {
        const folder = await createTestFolder({
            logo: 'https://example.com/logo.png',
        })

        await updateFolder(folder.id, { logo: clearFolderLogo() })

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder).not.toHaveProperty('logo')
    })
})

describe('deleteFolderDoc', () => {
    it('deletes the folder', async () => {
        const folder = await createTestFolder()

        await deleteFolderDoc(folder.id)

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder).toBeUndefined()
    })
})

describe('addBoardIdToFolder', () => {
    it('adds the board id', async () => {
        const folder = await createTestFolder({ boards: ['board-1'] })

        await addBoardIdToFolder(folder.id, 'board-2')

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder?.boards).toEqual(['board-1', 'board-2'])
    })

    it('does not add duplicate board ids', async () => {
        const folder = await createTestFolder({ boards: ['board-1'] })

        await addBoardIdToFolder(folder.id, 'board-1')

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder?.boards).toEqual(['board-1'])
    })
})

describe('removeBoardIdFromFolder', () => {
    it('removes the board id', async () => {
        const folder = await createTestFolder({
            boards: ['board-1', 'board-2'],
        })

        await removeBoardIdFromFolder(folder.id, 'board-1')

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder?.boards).toEqual(['board-2'])
    })
})

describe('addOwnerToFolder', () => {
    it('adds the owner', async () => {
        const folder = await createTestFolder({ owners: ['user-1'] })

        await addOwnerToFolder(folder.id, 'user-2')

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder?.owners).toEqual(['user-1', 'user-2'])
    })

    it('does not add duplicate owners', async () => {
        const folder = await createTestFolder({ owners: ['user-1'] })

        await addOwnerToFolder(folder.id, 'user-1')

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder?.owners).toEqual(['user-1'])
    })
})

describe('removeOwnerFromFolder', () => {
    it('removes the owner', async () => {
        const folder = await createTestFolder({ owners: ['user-1', 'user-2'] })

        await removeOwnerFromFolder(folder.id, 'user-1')

        const storedFolder = await readStoredFolder(folder.id)
        expect(storedFolder?.owners).toEqual(['user-2'])
    })
})

describe('getFoldersByOwner', () => {
    it('returns only the folders the user owns', async () => {
        const owned = await createTestFolder({ owners: ['user-1', 'user-2'] })
        await createTestFolder({ owners: ['user-2'] })

        expect(await getFoldersByOwner('user-1')).toEqual([owned])
    })

    it('returns an empty list when the user owns no folders', async () => {
        await createTestFolder({ owners: ['user-2'] })

        expect(await getFoldersByOwner('user-1')).toEqual([])
    })
})

describe('getFolderForBoard', () => {
    it('returns the folder containing the board', async () => {
        await createTestFolder({ boards: ['board-2'] })
        const folder = await createTestFolder({ boards: ['board-1'] })

        expect(await getFolderForBoard('board-1')).toEqual(folder)
    })

    it('returns null when no folder contains the board', async () => {
        expect(await getFolderForBoard('board-1')).toBeNull()
    })
})
