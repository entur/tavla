import { MapPinIcon, NewIcon, ShareIcon } from '@entur/icons'
import { Heading, Text } from '@entur/typography'

export function Tavla123() {
    return (
        <div className="py-16 mx-6 flex flex-col gap-4 text-left lg:text-center">
            <Heading variant="title-1" as="h2">
                Tavle på 1, 2, 3
            </Heading>
            <Text>Så enkelt er det å lage en tavle</Text>

            <div className="mt-12 grid grid-cols-1 gap-2 lg:grid-cols-3 lg:gap-32 mx-auto">
                <div className="flex flex-col items-start gap-2 text-left rounded-2xl pt-6">
                    <div className="bg-coral p-3 mb-4 rounded-2xl text-white">
                        <MapPinIcon width={36} height={36} />
                    </div>
                    <Heading as="h3" variant="subtitle-1">
                        Legg til stoppesteder
                    </Heading>
                    <Text className="text-()">
                        Skriv inn en adresse, et sted eller et stoppested og
                        legg til stoppesteder. Du kan velge så mange du vil.
                    </Text>
                </div>

                <div className="flex flex-col items-start gap-2 text-left rounded-2xl pt-6">
                    <div className="bg-coral p-3 mb-4 rounded-2xl text-white">
                        <NewIcon width={36} height={36} />
                    </div>
                    <Heading as="h3" variant="subtitle-1">
                        Tilpass visningen
                    </Heading>
                    <Text>
                        Tilpass visningen etter dine behov. Velg fargemodus,
                        tekststørrelse, legg til logo og filtrer på linjer.
                    </Text>
                </div>

                <div className="flex flex-col items-start gap-2 text-left rounded-2xl pt-6">
                    <div className="bg-coral p-3 mb-4 rounded-2xl text-white">
                        <ShareIcon width={36} height={36} />
                    </div>
                    <Heading as="h3" variant="subtitle-1">
                        Åpne og del
                    </Heading>
                    <Text>
                        Åpne lenken til din tavle på hvilken som helst enhet med
                        nettleser, og du er ferdig. Oppdater når som helst, fra
                        hvor som helst.
                    </Text>
                </div>
            </div>
        </div>
    )
}
