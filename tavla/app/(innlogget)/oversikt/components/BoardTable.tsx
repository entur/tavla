'use client'
import { BoardIcon, FolderIcon, ValidationInfoFilledIcon } from '@entur/icons'
import { BulletBadge, Tag } from '@entur/layout'
import {
    DataCell,
    HeaderCell,
    Table,
    TableBody,
    TableHead,
    TableRow,
    useSortableData,
} from '@entur/table'
import { Tooltip } from '@entur/tooltip'
import type { LastSeen } from 'app/_utils/getLastSeen'
import { TableActions } from 'app/(innlogget)/oversikt/components/Column/Actions'
import {
    DEFAULT_BOARD_NAME,
    DEFAULT_FOLDER_NAME,
} from 'app/(innlogget)/utils/constants'
import { formatTimestamp, lastActiveToStatus } from 'app/(innlogget)/utils/time'
import type { Folder } from 'app/(innlogget)/utils/types'
import Link from 'next/link'
import type { BoardDB } from 'src/types/db-types/boards'

type BoardTableProps = {
    folders?: Folder[]
    boards: BoardDB[]
    lastSeen?: LastSeen
}

type BaseTableItem = {
    id: string
    name: string
    link: string
    lastModified?: number
}

type BoardTableItem = BaseTableItem & {
    type: 'board'
    board: BoardDB
    lastActiveTimestamp?: number
}

type FolderTableItem = BaseTableItem & {
    type: 'folder'
    folder: Folder
}

export type TableItem = BoardTableItem | FolderTableItem

const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000

const createdLast24Hours = (data: BoardTableItem) => {
    const timestamp = data.board.meta.created
    if (!timestamp) return false

    const now = Date.now()
    const twentyFourHoursAgo = now - TWENTY_FOUR_HOURS

    return timestamp >= twentyFourHoursAgo
}

function BoardTable({ folders = [], boards, lastSeen = {} }: BoardTableProps) {
    const foldersMapped: TableItem[] = folders.map((folder) => ({
        type: 'folder',
        id: folder.id,
        name: `${folder?.name ?? DEFAULT_FOLDER_NAME} (${folder.boardCount})`,
        link: `/mapper/${folder.id}`,
        lastModified: folder.lastUpdated,
        folder: folder,
    }))

    const boardsMapped: TableItem[] = boards.map((board) => ({
        type: 'board',
        id: board.id,
        name: board.meta.title ?? DEFAULT_BOARD_NAME,
        link: `/tavler/${board.id}/rediger`,
        lastModified: board.meta.dateModified,
        lastActiveTimestamp: mostRecentTimestamp(
            board.meta.lastActiveTimestamp,
            lastSeen[board.id],
        ),
        board: board,
    }))

    const tableItems: TableItem[] = foldersMapped.concat(boardsMapped)

    const { sortedData, getSortableHeaderProps, getSortableTableProps } =
        useSortableData(tableItems, {
            key: 'lastActiveTimestamp',
            order: 'descending',
        })

    const sortedFolders = sortedData
        ?.filter((data) => data.type === 'folder')
        .sort((a, b) => a.name.localeCompare(b.name, 'no'))
    const sortedBoards = sortedData?.filter((data) => data.type === 'board')

    const sortedTableItems: TableItem[] = [...sortedFolders, ...sortedBoards]

    return (
        <div className="overflow-x-auto">
            <Table {...getSortableTableProps()}>
                <TableHead>
                    <TableRow className="bg-secondary">
                        <HeaderCell
                            {...getSortableHeaderProps({ name: 'name' })}
                        >
                            Navn
                        </HeaderCell>
                        <HeaderCell
                            className="flex min-w-[175px] items-center"
                            aria-describedby="last-active-description"
                            {...getSortableHeaderProps({
                                name: 'lastActiveTimestamp',
                            })}
                        >
                            <span
                                id="last-active-description"
                                className="sr-only"
                            >
                                Viser når tavlen sist var i bruk. «Aktiv nå»
                                betyr at tavlen har vært online de siste 3
                                minuttene.
                            </span>
                            Sist aktiv
                            <Tooltip
                                content="Viser når tavlen sist var i bruk. «Aktiv nå» betyr at tavlen har vært online de siste 3 minuttene."
                                placement="top"
                            >
                                <ValidationInfoFilledIcon
                                    className="ml-1 mb-0.5"
                                    style={{ cursor: 'help' }}
                                />
                            </Tooltip>
                        </HeaderCell>
                        <HeaderCell
                            className="text-nowrap"
                            {...getSortableHeaderProps({
                                name: 'lastModified',
                            })}
                        >
                            Sist endret
                        </HeaderCell>
                        <HeaderCell>Handlinger</HeaderCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {sortedTableItems?.map((data: TableItem) => (
                        <TableRow
                            key={data.id}
                            className="odd:bg-primary even:bg-secondary"
                        >
                            <DataCell className="flex flex-row items-center gap-4">
                                <Link
                                    href={data.link}
                                    className="flex flex-row items-center gap-2 hover:underline"
                                >
                                    {data.type === 'folder' ? (
                                        <FolderIcon aria-label="Mappe-ikon" />
                                    ) : (
                                        <BoardIcon aria-label="Tavle-ikon" />
                                    )}
                                    {data.name}
                                </Link>
                                {data.type === 'board' &&
                                    data.board.isArrivals && (
                                        <Tag variant="neutral">
                                            Ankomsttavle
                                        </Tag>
                                    )}
                                {data.type === 'board' &&
                                    createdLast24Hours(data) && (
                                        <Tag variant="information">Ny</Tag>
                                    )}
                            </DataCell>
                            <DataCell>
                                {data.type === 'board' ? (
                                    <LastActive
                                        timestamp={data.lastActiveTimestamp}
                                    />
                                ) : (
                                    '-'
                                )}
                            </DataCell>
                            <DataCell>
                                {data?.lastModified
                                    ? formatTimestamp(data.lastModified)
                                    : '-'}
                            </DataCell>
                            <DataCell className="flex flex-row gap-1">
                                <TableActions data={data} />
                            </DataCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

/**
 * Renders the last active status for a board.
 * Displays a green badge if the board is currently active, otherwise a gray badge with when it was last active.
 *
 * @param timestamp - When the board was last active (ms since epoch)
 */
function LastActive({ timestamp }: { timestamp?: number }) {
    const { isActive, label } = lastActiveToStatus(timestamp)
    return (
        <BulletBadge variant={isActive ? 'success' : 'neutral'}>
            {label}
        </BulletBadge>
    )
}

/**
 * Returns the most recent of two timestamps.
 *
 * @param a - The first timestamp (ms since epoch)
 * @param b - The second timestamp (ms since epoch)
 * @returns The most recent timestamp, or undefined if both are undefined
 */
function mostRecentTimestamp(a?: number, b?: number) {
    if (a === undefined) return b
    if (b === undefined) return a
    return Math.max(a, b)
}

export { BoardTable }
