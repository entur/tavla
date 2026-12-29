'use client'
import { Button } from '@entur/button'
import { ImageIcon } from '@entur/icons'
import { Modal } from '@entur/modal'
import { Text } from '@entur/typography'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import Image from 'next/image'
import { useState } from 'react'
import type { FolderDB } from 'src/types/db-types/folders'
import { DeleteLogo } from './DeleteLogo'
import { LogoInput } from './LogoInput'

function UploadLogo({ folder }: { folder: FolderDB }) {
    const [isOpen, setIsOpen] = useState(false)

    const { capture } = usePosthogTracking()

    return (
        <>
            <Button
                variant="secondary"
                onClick={() => {
                    capture('folder_logo_upload_started', {
                        location: 'folder',
                        folder_id: folder.id,
                    })
                    setIsOpen(true)
                }}
            >
                Last opp logo <ImageIcon />
            </Button>
            <Modal
                open={isOpen}
                onDismiss={() => {
                    capture('folder_logo_upload_cancelled', {
                        location: 'folder',
                        folder_id: folder.id,
                        method: 'dismissed',
                    })
                    setIsOpen(false)
                }}
                title="Last opp logo"
                size="medium"
            >
                <div className="flex flex-col gap-4">
                    <Text variant="paragraph">
                        Velg hvilken logo som skal vises på alle tavlene i
                        mappen.
                    </Text>
                    {folder.logo && (
                        <div className="relative flex h-40 items-center justify-center rounded border-2 border-tertiary bg-black">
                            <Image
                                src={folder.logo}
                                alt="Mappelogo"
                                objectFit="contain"
                                fill
                                className="p-8"
                            />
                        </div>
                    )}
                    {folder.logo && (
                        <DeleteLogo folderid={folder.id} logo={folder.logo} />
                    )}
                    {!folder.logo && <LogoInput folderid={folder.id} />}
                </div>
            </Modal>
        </>
    )
}

export { UploadLogo }
