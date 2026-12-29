import { Link as EnturLink, Heading, Text } from '@entur/typography'
import HedgehogIllustration from 'assets/illustrations/Hedgehog.png'
import type { Metadata } from 'next'
import Image from 'next/image'
import { Questions } from './components/Questions'

export const metadata: Metadata = {
    title: 'Ofte stilte spørsmål | Entur Tavla - Sanntidsskjerm og avgangstavle for offentlig transport',
    description: 'Finn svar på ofte stilte spørsmål om Tavla',
}

function Hjelp() {
    return (
        <main id="main-content">
            <div className="bg-secondary">
                <div className="flex-start container flex flex-row justify-between gap-10 pb-12 pt-12 lg:w-3/4 xl:w-1/2">
                    <div className="flex flex-col gap-4">
                        <Heading as="h1" variant="title-1">
                            Ofte stilte spørsmål
                        </Heading>
                        <Text>
                            Nedenfor kan du finne svar på ofte stilte spørsmål.
                            Finner du ikke svaret du leter etter, ber vi deg{' '}
                            <EnturLink href="mailto:tavla@entur.org">
                                ta kontakt med oss på tavla@entur.org
                            </EnturLink>
                            .
                        </Text>
                    </div>
                    <Image
                        src={HedgehogIllustration}
                        alt="Illustrasjon av et pinnsvin"
                        className="w-1/4 max-md:hidden xl:w-1/3"
                    />
                </div>
            </div>
            <div className="container flex flex-col gap-14 pb-20 pt-12 lg:w-3/4 xl:w-1/2">
                <div>
                    <Questions />
                </div>
                <div className="flex flex-col gap-4">
                    <Heading as="h2" variant="title-2">
                        Guide: Hvordan komme i gang med Tavla
                    </Heading>
                    <Text>
                        Vi har laget en guide som skal gjøre det enklere å komme
                        i gang med Tavla og hvordan du oppretter en
                        avgangstavle.
                    </Text>
                    <div className="flex flex-col">
                        <iframe
                            src="https://www.kakadu.no/entur/slik-oppretter-du-en-tavle/embed"
                            loading="lazy"
                            width="100%"
                            height="690px"
                            className="overflow-hidden"
                            title="Instruksjoner som viser hvordan du oppretter en tavle"
                        ></iframe>
                    </div>
                </div>
                <div className="flex flex-col gap-4">
                    <Heading as="h2" variant="title-2">
                        GitHub
                    </Heading>
                    <Text>
                        Tavla sin kildekode er tilgjengelig for alle,{' '}
                        <EnturLink
                            href="https://github.com/entur/tavla"
                            target="_blank"
                        >
                            sjekk ut koden på GitHub (åpnes i ny fane)
                        </EnturLink>
                        . Dette gjør at du kan følge utviklingen av produktet
                        direkte og foreslå forbedringer selv.
                    </Text>
                </div>
            </div>
        </main>
    )
}

export default Hjelp
