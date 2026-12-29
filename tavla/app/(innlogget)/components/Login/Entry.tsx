'use client'

import { ButtonGroup, SecondaryButton } from '@entur/button'
import { EmailIcon } from '@entur/icons'
import { Heading } from '@entur/typography'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import squirrel from 'assets/illustrations/Squirrel.png'
import Image from 'next/image'
import Link from 'next/link'
import Google from './Google'

function Entry() {
    const { capture } = usePosthogTracking()

    return (
        <div className="flex flex-col items-center">
            <Image
                src={squirrel}
                aria-hidden="true"
                alt=""
                className="h-1/2 w-1/2"
            />

            <Heading as="h1" variant="subtitle-1" spacing="xl">
                Velg hvordan du vil fortsette
            </Heading>

            <ButtonGroup className="flex w-full flex-col pb-4">
                <SecondaryButton
                    width="fluid"
                    aria-label="Fortsett uten bruker"
                    as={Link}
                    href="lag-tavle"
                    onClick={() => {
                        capture('board_create_without_user', {
                            location: 'user_modal',
                            context: 'entry',
                        })
                    }}
                >
                    Fortsett uten bruker
                </SecondaryButton>
                <SecondaryButton
                    width="fluid"
                    aria-label="Logg inn med mail"
                    as={Link}
                    href="?login=email"
                    onClick={() => {
                        capture('user_login_method_selected', {
                            location: 'user_modal',
                            method: 'email',
                            context: 'entry',
                        })
                    }}
                >
                    <EmailIcon /> Logg inn med mail
                </SecondaryButton>
                <Google
                    userTrackingContext="entry"
                    trackingLocation="user_modal"
                />

                <div className="mb-8 mt-4 w-full rounded-sm border-2"></div>

                <SecondaryButton
                    width="fluid"
                    aria-label="Opprett bruker"
                    as={Link}
                    href="?login=create"
                    onClick={() => {
                        capture('user_create_started', {
                            location: 'user_modal',
                            context: 'entry',
                        })
                    }}
                >
                    Opprett bruker
                </SecondaryButton>
            </ButtonGroup>
        </div>
    )
}

export { Entry }
