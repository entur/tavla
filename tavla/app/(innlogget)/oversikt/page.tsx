import { Heading } from '@entur/typography'
import { getLastSeen } from 'app/_utils/getLastSeen'
import {
    getFoldersForUser,
    getPrivateBoardsForUser,
} from 'app/(innlogget)/actions'
import { getUserFromSessionCookie } from 'app/(innlogget)/utils/server'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getBoards } from 'src/firestore/boards'
import { CreateBoard } from '../components/CreateBoard/CreateBoard'
import { CreateFolder } from '../components/CreateFolder/CreateFolder'
import { FoldersAndBoardsContent } from './components/FoldersAndBoardsContent'

export const metadata: Metadata = {
    title: `Mapper og tavler | Entur Tavla - Sanntidsskjerm og avgangstavle for offentlig transport`,
    description: `Se og administrer alle dine tavler og mapper på ett sted. Opprett nye tavler, organiser dem i mapper og inviter andre til å samarbeide.`,
}

async function FoldersAndBoardsPage() {
    const user = await getUserFromSessionCookie()
    if (!user) redirect('/')

    const folders = await getFoldersForUser()
    const privateBoards = await getPrivateBoardsForUser(folders)

    const allFolderBoardIds = folders
        .flatMap((folder) => folder.boards || [])
        .filter(Boolean)
    const privateBoardIds = privateBoards.map((board) => board.id)

    const [folderBoards, lastSeen] = await Promise.all([
        getBoards(allFolderBoardIds),
        getLastSeen([...privateBoardIds, ...allFolderBoardIds]),
    ])
    const allBoards = [...privateBoards, ...folderBoards]

    return (
        <main id="main-content" className="container flex flex-col gap-8 pb-20">
            <div className="flex flex-row justify-between max-sm:flex-col">
                <Heading as="h1" variant="title-1">
                    Mine tavler
                </Heading>
                <div className="flex flex-row gap-4">
                    <CreateBoard folders={folders} trackingLocation="admin" />
                    <CreateFolder />
                </div>
            </div>

            <div className="gap-4">
                <FoldersAndBoardsContent
                    folders={folders}
                    privateBoards={privateBoards}
                    allBoards={allBoards}
                    lastSeen={lastSeen}
                />
            </div>
        </main>
    )
}

export default FoldersAndBoardsPage
