import { Heading, Text } from '@entur/typography'
import doves from 'assets/illustrations/Doves.png'
import hedgehog from 'assets/illustrations/Hedgehog.png'
import squirrel from 'assets/illustrations/Squirrel.png'
import type { Metadata } from 'next'
import Image from 'next/image'
import { ExpandableInfo } from './components/ExpandableInfo'

export const metadata: Metadata = {
    title: 'Personvern | Entur Tavla - Sanntidsskjerm og avgangstavle for offentlig transport',
    description:
        'Les om hvordan Entur Tavla håndterer personopplysninger, informasjonskapsler, analyseverktøy og driftslogging for å beskytte ditt personvern.',
}

function Personvern() {
    return (
        <main id="main-content" className="container pb-10">
            <div className="mb-8 flex flex-col justify-center gap-4">
                <Heading as="h1" variant="title-1">
                    Personvern
                </Heading>
                <Text>
                    Sist oppdatert:{' '}
                    <time dateTime="2026-11-30">30. november 2026</time>
                </Text>

                <div className="flex flex-col items-center gap-4 pt-4 text-center sm:grid sm:grid-cols-3">
                    <div className="flex flex-col items-center justify-center gap-2">
                        <Image
                            className="h-40 w-auto"
                            src={squirrel}
                            alt="Illustrasjon av et ekorn som holder en nøtt"
                            aria-hidden
                        />
                        <Heading as="h2" variant="title-2">
                            Personopplysninger
                        </Heading>
                        <Text>
                            Vi lagrer e-postadressen du oppretter din profil
                            med.
                        </Text>
                    </div>
                    <div className="flex flex-col items-center justify-center gap-2">
                        <Image
                            className="h-40 w-auto"
                            src={doves}
                            alt="Illustrasjon av to duer som sitter mot hverandre"
                            aria-hidden
                        />
                        <Heading as="h2" variant="title-2">
                            Informasjonskapsler
                        </Heading>
                        <Text>
                            Vi lagrer informasjonskapsler for å huske at du er
                            logget inn.
                        </Text>
                    </div>
                    <div className="flex flex-col items-center justify-center gap-2">
                        <Image
                            className="h-40 w-auto"
                            src={hedgehog}
                            alt="Illustrasjon av et pinnsvin som sitter på bakken med et blad"
                            aria-hidden
                        />
                        <Heading as="h2" variant="title-2">
                            Analyse og drift
                        </Heading>
                        <Text>
                            Vi lagrer pseudonyme data om din bruk og tekniske
                            driftslogger for å forbedre og drifte tjenestene
                            våre.
                        </Text>
                    </div>
                </div>
            </div>
            <ExpandableInfo />
        </main>
    )
}

export default Personvern
