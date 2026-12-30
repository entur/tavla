'use client'
import { SearchIcon } from '@entur/icons'
import { Text } from '@entur/typography'
import ClientOnlyTextField from 'app/_components/NoSSR/TextField'
import type { LastSeen } from 'app/_utils/getLastSeen'
import type { Folder } from 'app/(innlogget)/utils/types'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import type { BoardDB } from 'src/types/db-types/boards'
import { useSearchAndFilter } from '../hooks/useSearchAndFilter'
import EmptyOverview from './EmptyOverview'

const BoardTable = dynamic(
    () =>
        import('./BoardTable').then((mod) => ({
            default: mod.BoardTable,
        })),
    { ssr: false },
)

interface FoldersAndBoardsContentProps {
    folders: Folder[]
    privateBoards: BoardDB[]
    allBoards: BoardDB[]
    lastSeen: LastSeen
}

export function FoldersAndBoardsContent({
    folders,
    privateBoards,
    allBoards,
    lastSeen,
}: FoldersAndBoardsContentProps) {
    const elementsListCount = privateBoards.length + folders.length
    const [search, setSearch] = useState('')
    const [countText, setCountText] = useState(
        `${folders.length} mapper og ${allBoards.length} tavler`,
    )

    const { folders: filteredFolders, boards: filteredBoards } =
        useSearchAndFilter(search, folders, privateBoards, allBoards)

    // Updates the count text with debounce to make screen reader able to announce the changes
    useEffect(() => {
        const boardCount = search.trim()
            ? filteredBoards.length
            : allBoards.length

        const timer = setTimeout(
            () =>
                setCountText(
                    `${filteredFolders.length} mapper og ${boardCount} tavler`,
                ),
            500,
        )
        return () => clearTimeout(timer)
    }, [
        search,
        filteredFolders.length,
        filteredBoards.length,
        allBoards.length,
    ])

    if (elementsListCount === 0) {
        return (
            <EmptyOverview text="Her var det tomt gitt! Start med å opprette en mappe eller en tavle" />
        )
    }

    return (
        <>
            <ClientOnlyTextField
                label="Søk på navn på tavle eller mappe"
                prepend={<SearchIcon aria-hidden="true" />}
                value={search}
                onChange={(e) => {
                    setSearch(e.target.value)
                }}
                id="search"
                clearable
                onClear={() => {
                    setSearch('')
                }}
            />
            <div className="mt-8 flex flex-col">
                <Text
                    variant="subparagraph"
                    tone="subdued"
                    aria-live="polite"
                    aria-atomic="true"
                >
                    {countText}
                </Text>
                {filteredFolders.length === 0 && filteredBoards.length === 0 ? (
                    <EmptyOverview text="Ingen resultater funnet for ditt søk." />
                ) : (
                    <BoardTable
                        folders={filteredFolders}
                        boards={filteredBoards}
                        lastSeen={lastSeen}
                    />
                )}
            </div>
        </>
    )
}
