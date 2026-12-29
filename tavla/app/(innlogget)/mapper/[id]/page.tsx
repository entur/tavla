import { ButtonGroup } from '@entur/button'
import { FolderIcon } from '@entur/icons'
import { Heading, Text } from '@entur/typography'
import { getLastSeen } from 'app/_utils/getLastSeen'
import {
    getBoardsForFolder,
    getFolderIfUserHasAccess,
} from 'app/(innlogget)/actions'
import { CreateBoard } from 'app/(innlogget)/components/CreateBoard/CreateBoard'
import { DeleteFolder } from 'app/(innlogget)/components/DeleteFolder/DeleteFolder'
import { BoardTable } from 'app/(innlogget)/oversikt/components/BoardTable'
import EmptyOverview from 'app/(innlogget)/oversikt/components/EmptyOverview'
import { BreadcrumbsNav } from 'app/(innlogget)/tavler/[id]/BreadcrumbsNav'
import { getUserFromSessionCookie } from 'app/(innlogget)/utils/server'
import type { UserIdentifier } from 'firebase-admin/auth'
import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { adminAuth } from 'src/firebaseAdmin'
import { getFolder } from 'src/firestore/folders'
import type { FolderDB } from 'src/types/db-types/folders'
import type { UserDB } from 'src/types/db-types/users'
import { MemberAdministration } from '../components/MemberAdministration/MemberAdministration'
import { UploadLogo } from '../components/UploadLogo/UploadLogo'

export type Props = {
    params: Promise<{ id: FolderDB['id'] }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
    const params = await props.params
    const { id } = params
    const folder = await getFolder(id)

    if (!folder?.id) {
        return notFound()
    }
    return {
        title: `${folder.name ?? 'Mappe'} | Entur Tavla - Sanntidsskjerm og avgangstavle for offentlig kollektivtransport`,
        description: `Se og administrer tavler i mappen ${folder.name ?? 'Mappe'}. Inviter andre til å samarbeide, last opp en logo og mer.`,
    }
}

export type AuthenticatedUser = {
    uid: UserDB['uid']
    email?: string
}

async function getAuthenticatedUsers(
    uids: UserDB['uid'][],
): Promise<AuthenticatedUser[]> {
    const userIdentifiers: UserIdentifier[] = uids.map((uid) => ({ uid }))
    const userRecords = await adminAuth().getUsers(userIdentifiers)

    const members: AuthenticatedUser[] = userRecords.users.map((user) => ({
        uid: user.uid,
        email: user.email,
    }))
    return members
}

async function FolderPage(props: Props) {
    const user = await getUserFromSessionCookie()
    if (!user?.uid) return redirect('/')

    const params = await props.params
    const folder = await getFolderIfUserHasAccess(params.id)
    if (!folder?.id) {
        return notFound()
    }
    const [boardsInFolder, lastSeen] = await Promise.all([
        getBoardsForFolder(folder.id),
        getLastSeen(folder.boards ?? []),
    ])

    const owners: UserDB['uid'][] = folder.owners ?? []

    const members: AuthenticatedUser[] = await getAuthenticatedUsers(owners)

    return (
        <main id="main-content" className="container flex flex-col gap-4 pb-20">
            <BreadcrumbsNav type="folder" folder={folder} />
            <div className="flex flex-col justify-between lg:flex-row">
                <Heading
                    as="h1"
                    variant="title-1"
                    className="flex flex-row items-center gap-4"
                >
                    <FolderIcon aria-label="Mappe-ikon" className="!top-0" />
                    {folder.name}
                </Heading>
                <ButtonGroup>
                    <CreateBoard folder={folder} trackingLocation="folder" />
                    <UploadLogo folder={folder} />
                    <MemberAdministration
                        folder={folder}
                        uid={user.uid}
                        members={members}
                    />
                    <DeleteFolder folder={folder} type="button" />
                </ButtonGroup>
            </div>
            <Text variant="paragraph">
                Med en mappe kan du invitere andre til å administrere tavlene
                sammen med deg. Du kan også laste opp en logo, som vil vises i
                alle tavlene.
            </Text>
            <div className="gap-4">
                {boardsInFolder.length === 0 ? (
                    <EmptyOverview text="Her var det tomt gitt! Start med å opprette en tavle" />
                ) : (
                    <div className="flex flex-col">
                        <Text variant="subparagraph" tone="subdued">
                            Antall tavler: {boardsInFolder.length}
                        </Text>
                        <BoardTable
                            boards={boardsInFolder}
                            lastSeen={lastSeen}
                        />
                    </div>
                )}
            </div>
        </main>
    )
}

export default FolderPage
