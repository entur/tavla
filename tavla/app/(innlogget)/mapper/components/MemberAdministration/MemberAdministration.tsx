'use client'
import { Button } from '@entur/button'
import { UsersIcon } from '@entur/icons'
import { Modal } from '@entur/modal'
import { Text } from '@entur/typography'
import type { AuthenticatedUser } from 'app/(innlogget)/mapper/[id]/page'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { useState } from 'react'
import type { FolderDB } from 'src/types/db-types/folders'
import type { UserDB } from 'src/types/db-types/users'
import { InviteUser } from './InviteUser'
import { MemberList } from './MemberList'

function MemberAdministration({
    folder,
    uid,
    members,
}: {
    folder: FolderDB
    uid: UserDB['uid']
    members: AuthenticatedUser[]
}) {
    const [isOpen, setIsOpen] = useState(false)

    const { capture } = usePosthogTracking()

    return (
        <>
            <Button
                onClick={() => {
                    capture('folder_members_manage_started', {
                        location: 'folder',
                        folder_id: folder.id,
                    })
                    setIsOpen(true)
                }}
                variant="secondary"
            >
                Administrer medlemmer
                <UsersIcon />
            </Button>
            <Modal
                title="Administrer medlemmer"
                open={isOpen}
                onDismiss={() => {
                    capture('folder_members_manage_cancelled', {
                        location: 'folder',
                        folder_id: folder.id,
                        method: 'dismissed',
                    })
                    setIsOpen(false)
                }}
                size="medium"
            >
                <div className="flex flex-col gap-6">
                    <Text variant="paragraph">
                        Administrer hvem som skal ha tilgang til tavlene i denne
                        mappen. Du kan kun legge til medlemmer som har opprettet
                        en bruker på Tavla.
                    </Text>
                    <MemberList
                        folderid={folder.id}
                        uid={uid}
                        members={members}
                    />
                    <InviteUser folderid={folder.id} />
                </div>
            </Modal>
        </>
    )
}

export { MemberAdministration }
