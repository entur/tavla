'use client'
import { GithubIcon } from '@entur/icons'
import { Logo } from '@entur/menu'
import { Link as EnturLink, Heading, Text } from '@entur/typography'
import DeleteAccount from 'app/(innlogget)/components/DeleteAccount/DeleteAccount'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import Link from 'next/link'
import { showUC_UI as showUserCentricsUI } from './ConsentHandler'

function Footer({ loggedIn }: { loggedIn: boolean }) {
    const { capture } = usePosthogTracking()
    return (
        <footer className="eds-contrast">
            <div className="container pb-20 pt-16">
                <Logo
                    productName="Tavla"
                    size="small"
                    aria-label="Entur Tavla logo"
                />
                <div className="mt-6 flex flex-col justify-between gap-8 sm:flex-row">
                    <div className="flex flex-col gap-4 not-italic">
                        <Heading variant="subtitle-1" as="h2">
                            Entur AS
                        </Heading>
                        <ul className="flex flex-col gap-4">
                            <li>
                                <address className="items-center not-italic">
                                    Rådhusgata 5, 0151 Oslo
                                    <br aria-hidden />
                                    Postboks 1554, 0117 Oslo
                                </address>
                            </li>
                            <li className="items-center">
                                <Text className="items-center">
                                    Organisasjonsnummer:
                                    <br aria-hidden />
                                    917 422 575
                                </Text>
                            </li>
                            <li>
                                <EnturLink
                                    href="https://www.entur.org/kontakt-oss/"
                                    onClick={() =>
                                        capture('contact_customer_service', {
                                            location: 'footer',
                                        })
                                    }
                                    target="_blank"
                                >
                                    Kontakt kundesenteret (åpnes i ny fane)
                                </EnturLink>
                            </li>
                            <li>
                                <EnturLink
                                    href="mailto:tavla@entur.org"
                                    target="_blank"
                                    onClick={() =>
                                        capture('contact_tavla', {
                                            location: 'footer',
                                        })
                                    }
                                >
                                    Kontakt Tavla
                                </EnturLink>
                            </li>
                        </ul>
                    </div>
                    <div className="flex flex-col gap-4">
                        <Heading variant="subtitle-1" as="h2">
                            Informasjon
                        </Heading>
                        <ul className="flex flex-col gap-4">
                            <li>
                                <EnturLink
                                    href="/hjelp"
                                    as={Link}
                                    onClick={() =>
                                        capture('faq_link_clicked', {
                                            location: 'footer',
                                        })
                                    }
                                >
                                    Ofte stilte spørsmål
                                </EnturLink>
                            </li>
                            <li className="flex flex-row items-center gap-1">
                                <EnturLink
                                    as={Link}
                                    href="https://uustatus.no/nb/erklaringer/publisert/ffb3d21b-fbb4-48ed-9043-bb2a904f3143"
                                    target="_blank"
                                >
                                    Tilgjengelighetserklæring (åpnes i ny fane)
                                </EnturLink>
                            </li>
                            {loggedIn && (
                                <li className="flex flex-row items-center gap-1">
                                    <DeleteAccount />
                                </li>
                            )}
                            <li>
                                <EnturLink as={Link} href="/personvern">
                                    Personvernerklæring
                                </EnturLink>
                            </li>
                            <li>
                                <EnturLink
                                    as="button"
                                    onClick={() => {
                                        capture('cookie_settings_opened', {
                                            location: 'footer',
                                        })
                                        showUserCentricsUI()
                                    }}
                                    className="self-start"
                                >
                                    Informasjonskapsler
                                </EnturLink>
                            </li>
                            <li className="flex flex-row items-center gap-1">
                                <EnturLink
                                    href="https://github.com/entur/tavla"
                                    target="_blank"
                                    onClick={() =>
                                        capture('github_link_clicked', {
                                            location: 'footer',
                                        })
                                    }
                                >
                                    GitHub (åpnes i ny fane)
                                </EnturLink>
                                <GithubIcon size={25} aria-hidden />
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export { Footer }
