'use client'
import { CopyableText } from '@entur/alert'
import { PrimaryButton, SecondaryButton } from '@entur/button'
import { ExpandablePanel } from '@entur/expand'
import {
    BugIcon,
    ChartIcon,
    CookieIcon,
    ExternalIcon,
    FileIcon,
    PrivacyIcon,
    UserIcon,
} from '@entur/icons'
import {
    DataCell,
    HeaderCell,
    Table,
    TableBody,
    TableHead,
    TableRow,
} from '@entur/table'
import { Tooltip } from '@entur/tooltip'
import {
    Link as EnturLink,
    Heading,
    ListItem,
    Text,
    TextContainer,
    UnorderedList,
} from '@entur/typography'
import { showUC_UI_second } from 'app/_components/ConsentHandler'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import type { ComponentType, ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { waitFor } from 'src/utils/cmpUtils'

const emailSubject = 'Forespørsel om å slette analysedata'
const emailBody = (id: string) => {
    return `Hei! %0D%0A%0D%0A Jeg ønsker at dere sletter analysedata dere har for min enhet med ID: %0D%0A%0D%0A ${id}`
}

function PanelTitle({
    icon: Icon,
    children,
}: {
    icon: ComponentType<{ 'aria-hidden'?: boolean }>
    children: ReactNode
}) {
    return (
        <span className="flex items-center gap-2">
            <Icon aria-hidden />
            {children}
        </span>
    )
}

function ExpandableInfo() {
    const [controllerId, setControllerId] = useState('UKJENT FEIL')
    const params = useSearchParams()
    const open = params?.get('indeks')

    useEffect(() => {
        async function fetchControllerId() {
            await waitFor(() => typeof window.__ucCmp !== 'undefined')
            const _id = await window.__ucCmp?.getControllerId()
            setControllerId(_id)
        }
        fetchControllerId()
    }, [])

    return (
        <div className="flex flex-col items-center justify-center gap-1 p-4">
            <ExpandablePanel
                title={<PanelTitle icon={FileIcon}>Kort oppsummert</PanelTitle>}
                defaultOpen
            >
                <div className="flex flex-col gap-4">
                    <Text>
                        Oversikt over hva vi behandler, hvorfor og hvor lenge.
                        Detaljene finner du i avsnittene under.
                    </Text>
                    <section className="overflow-x-auto">
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <HeaderCell>Opplysninger</HeaderCell>
                                    <HeaderCell>Formål</HeaderCell>
                                    <HeaderCell>Behandlingsgrunnlag</HeaderCell>
                                    <HeaderCell>Lagringstid</HeaderCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                <TableRow>
                                    <DataCell>E-postadresse</DataCell>
                                    <DataCell>
                                        Innlogging og administrasjon av tavler
                                    </DataCell>
                                    <DataCell>Samtykke</DataCell>
                                    <DataCell>
                                        Så lenge profilen er aktiv
                                    </DataCell>
                                </TableRow>
                                <TableRow>
                                    <DataCell>Pseudonyme bruksdata</DataCell>
                                    <DataCell>
                                        Forstå og forbedre bruken av tjenesten
                                    </DataCell>
                                    <DataCell>Samtykke</DataCell>
                                    <DataCell>
                                        Til du ber om sletting, og uansett innen
                                        ett år
                                    </DataCell>
                                </TableRow>
                                <TableRow>
                                    <DataCell>
                                        IP-adresse og tekniske logger
                                    </DataCell>
                                    <DataCell>
                                        Sikker drift og feilsøking
                                    </DataCell>
                                    <DataCell>
                                        Berettiget interesse (
                                        <Tooltip
                                            placement="top"
                                            content="Personvernforordningen artikkel 6 nr. 1 bokstav f"
                                        >
                                            <EnturLink
                                                href="https://lovdata.no/lov/2018-06-15-38/gdpr/artikkel_6"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                art. 6 nr. 1 bokstav f
                                            </EnturLink>
                                        </Tooltip>
                                        )
                                    </DataCell>
                                    <DataCell>Inntil 30 dager</DataCell>
                                </TableRow>
                                <TableRow>
                                    <DataCell>
                                        Tavle-ID, skjermstørrelse og
                                        nettlesertype
                                    </DataCell>
                                    <DataCell>
                                        Statistikk og driftsoversikt over aktive
                                        tavler
                                    </DataCell>
                                    <DataCell>
                                        Berettiget interesse (
                                        <Tooltip
                                            placement="top"
                                            content="Personvernforordningen artikkel 6 nr. 1 bokstav f"
                                        >
                                            <EnturLink
                                                href="https://lovdata.no/lov/2018-06-15-38/gdpr/artikkel_6"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                art. 6 nr. 1 bokstav f
                                            </EnturLink>
                                        </Tooltip>
                                        )
                                    </DataCell>
                                    <DataCell>24 timer</DataCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </section>
                </div>
            </ExpandablePanel>
            <ExpandablePanel
                title={
                    <PanelTitle icon={UserIcon}>
                        Behandling av personopplysninger
                    </PanelTitle>
                }
            >
                <TextContainer>
                    <Heading as="h3" variant="subtitle-1">
                        Behandlingsansvar
                    </Heading>
                    <Text>
                        Entur AS, org.nr. 917 422 575 (heretter «Entur» eller
                        «vi»), er behandlingsansvarlig for lagring og bruk av
                        dine personopplysninger.
                    </Text>
                    <Text>
                        Vi vil alltid behandle personopplysningene dine i
                        samsvar med norsk lov. Nedenfor finner du informasjon om
                        hvilke personopplysninger vi behandler når du bruker
                        tavla, hva vi bruker personopplysningene til og hvilke
                        rettigheter du har.
                    </Text>
                    <Text>
                        Du kan når som helst kontakte{' '}
                        <EnturLink
                            as={Link}
                            href="mailto:personvernombud@entur.org"
                        >
                            Enturs personvernombud på personvernombud@entur.org
                        </EnturLink>{' '}
                        hvis du har spørsmål om hvordan vi behandler
                        personopplysninger.
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Personopplysninger vi behandler og formålet med
                        behandlingen av dem
                    </Heading>
                    <Text>
                        Vi samler inn og registrerer de personopplysningene du
                        fyller inn når du oppretter en profil, det vil si den
                        e-postadressen du oppgir. E-postadressen din blir
                        behandlet for disse formålene:
                    </Text>
                    <UnorderedList className="pl-8">
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Innlogging og tilgang til kontoen din:{' '}
                            </Text>
                            e-postadressen er brukernavnet du logger inn med, og
                            knytter tavlene du oppretter til kontoen din, slik
                            at du kan finne, redigere og administrere dem (også
                            på tvers av enheter).
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Tilgang til og deling av mapper:{' '}
                            </Text>
                            for å styre hvilke delte mapper du er medlem av, og
                            for at du skal kunne invitere andre til, eller selv
                            bli invitert til, mapper. Invitasjoner sendes til
                            e-postadressen.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Kontosikkerhet:{' '}
                            </Text>
                            for å bekrefte e-postadressen ved registrering og
                            for å kunne tilbakestille passordet ditt.
                        </ListItem>
                    </UnorderedList>
                    <Text>
                        Du kan opprette og dele en tavle uten å lage en profil.
                        Velger du det, ber vi ikke om e-postadresse, og tavla
                        lagres uten å være knyttet til deg eller en konto – du
                        deler den via en lenke. En profil (med e-postadresse)
                        trenger du bare hvis du vil lagre og administrere
                        tavlene dine over tid, for eksempel redigere uten at
                        delingslenken endres og samle tavler i mapper.
                    </Text>
                    <Text>
                        I tillegg behandler vi analysedata om hvordan tjenesten
                        brukes, dersom du samtykker til det. Disse opplysningene
                        er knyttet til en pseudonym sporings-ID og regnes som
                        pseudonyme personopplysninger – vi lagrer verken
                        e-postadresse, navn eller IP-adresse. Formålet er å
                        forstå og forbedre bruken av tjenesten, og
                        behandlingsgrunnlaget er samtykket ditt. Du kan lese mer
                        under «Informasjonskapsler» og «Analyseverktøy».
                    </Text>
                    <Text>
                        Når du besøker tjenesten, registreres det tekniske
                        opplysninger i infrastrukturens tilgangslogger, blant
                        annet IP-adressen din som en personopplysning.
                        Opplysningene behandles for sikkerhet, feilsøking og
                        drift, med berettiget interesse som behandlingsgrunnlag
                        (
                        <EnturLink
                            href="https://lovdata.no/lov/2018-06-15-38/gdpr/artikkel_6"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            personvernforordningen artikkel 6 nr. 1 bokstav f
                        </EnturLink>
                        ), og oppbevares i inntil 30 dager. Dette skjer
                        uavhengig av om du har en profil. Du kan lese mer under
                        «Feilsøking og driftslogging».
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Hvor lenge lagrer vi opplysningene?
                    </Heading>
                    <Text>
                        Vi lagrer og behandler personopplysningene om deg så
                        lenge du har en aktiv profil. Du kan når som helst
                        slette profilen din selv, og da slettes e-postadressen
                        din. Tekniske driftslogger og tilgangslogger (se
                        «Feilsøking og driftslogging») oppbevares i inntil 30
                        dager, mens aktivitetsdata fra visningsskjermer slettes
                        automatisk etter 24 timer. Analysedata oppbevares i ett
                        år eller til du ber om sletting, se avsnittet «Sletting
                        av analysedata». Trekker du tilbake samtykket, slutter
                        vi å samle inn analysedata, men allerede innsamlede data
                        slettes først når du ber om det eller etter et år.
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Automatiserte avgjørelser
                    </Heading>
                    <Text>
                        Vi bruker ikke personopplysningene dine til
                        automatiserte avgjørelser eller profilering med rettslig
                        eller tilsvarende vesentlig virkning for deg.
                    </Text>
                </TextContainer>
            </ExpandablePanel>
            <ExpandablePanel
                title={
                    <PanelTitle icon={CookieIcon}>
                        Informasjonskapsler
                    </PanelTitle>
                }
                defaultOpen={open === '2'}
                id="informasjonskapsler"
            >
                <TextContainer>
                    <Heading as="h3" variant="subtitle-1">
                        Strengt nødvendige informasjonskapsler
                    </Heading>
                    <Text>
                        For at nettstedet vårt skal fungere, er det nødvendig å
                        lagre noen informasjonskapsler. Disse kan du ikke slå
                        av. Samtykkene dine håndteres av samtykkeverktøyet
                        Usercentrics. Trykk på knappen «Detaljert informasjon om
                        informasjonskapslene» for å lese mer om dem.
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Innsikt om bruk av nettstedet for å øke brukervennlighet
                    </Heading>
                    <Text>
                        For at vi skal kunne gjøre sidene våre mer
                        brukervennlige, trenger vi samtykke til å lagre og
                        analysere informasjon om hvordan du bruker nettstedet.
                        Basert på for eksempel hva du klikker på og hvilke sider
                        hos Entur du besøker, kan vi lære hvordan sidene blir
                        brukt og tilpasse innholdet vårt. For å forstå hvordan
                        du opplever nettstedet, utleder vi hvilken nettleser og
                        hvilket operativsystem du bruker fra User
                        Agent-headeren, men lagrer ikke selve strengen. Vi
                        lagrer heller ikke IP-adressen din i analyseverktøyet –
                        se «Feilsøking og driftslogging» for hvordan IP-adresse
                        behandles i tilgangslogger.
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Oppdage tekniske feil som oppstår for å raskere løse
                        feil
                    </Heading>
                    <Text>
                        For å se hva som gikk galt hvis en feil oppstår når du
                        bruker nettstedet, trenger vi samtykke til å lagre og
                        analysere informasjon om hva som skjedde. Til dette
                        bruker vi feilsporingsverktøyet Sentry. Det gjør det
                        lettere og raskere å finne ut av årsaken til feilen og
                        hvordan den bør håndteres. For å forstå hva som skjedde,
                        bruker vi også informasjon om din maskintype,
                        programvareversjon og nettleser (User Agent).
                        IP-adressen din registreres i infrastrukturens
                        tilgangslogger for sikkerhet og drift – se «Feilsøking
                        og driftslogging».
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Sletting av analysedata
                    </Heading>
                    <Text>
                        Dersom du ønsker å slette analysedataene dine kan du
                        enten trykke på knappen under, eller sende en melding
                        til{' '}
                        <EnturLink
                            as={Link}
                            href="mailto:tavla@entur.org"
                            className="gap-1"
                        >
                            tavla@entur.org <ExternalIcon />
                        </EnturLink>{' '}
                        med sporings-IDen din om at du ønsker at vi sletter
                        dataen din. Sporings-IDen kan du hente nedenfor.
                    </Text>

                    <div className="flex flex-col gap-4">
                        <PrimaryButton onClick={() => showUC_UI_second()}>
                            Detaljert informasjon om informasjonskapslene
                            <CookieIcon aria-hidden />
                        </PrimaryButton>
                        <SecondaryButton
                            href={`mailto:tavla@entur.org?subject=${emailSubject}&body=${emailBody(controllerId)}`}
                            as="a"
                        >
                            Send forespørsel om å slette analysedata
                        </SecondaryButton>
                        <CopyableText
                            successHeading="ID kopiert"
                            aria-label="Kopier din sporings-ID"
                            textToCopy={controllerId}
                            className="flex max-w-full"
                        >
                            Kopier din sporings-ID
                        </CopyableText>
                    </div>
                </TextContainer>
            </ExpandablePanel>
            <ExpandablePanel
                title={<PanelTitle icon={ChartIcon}>Analyseverktøy</PanelTitle>}
            >
                <TextContainer>
                    <Heading as="h3" variant="subtitle-1">
                        Analyseverktøy
                    </Heading>
                    <Text>
                        For å kunne lage løsninger for et så brukervennlig
                        nettsted som mulig bruker vi analyseverktøyet PostHog.
                        Ved hjelp av PostHog kan vi samle inn data og analysere
                        hvordan{' '}
                        <EnturLink as={Link} href="/">
                            tavla.entur.no
                        </EnturLink>{' '}
                        blir brukt. PostHog behandler data i Europa, og vi
                        lagrer ikke IP-adressen din.
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Hvilken informasjon lagres?
                    </Heading>
                    <Text>
                        PostHog mottar generell web- og appstatistikk. Dette er
                        pseudonyme personopplysninger: de identifiserer deg ikke
                        direkte – PostHog lagrer verken e-postadresse, navn
                        eller IP-adresse – men de er knyttet til en pseudonym
                        sporings-ID som gjenkjenner nettleseren din på tvers av
                        besøk.
                    </Text>
                    <UnorderedList className="pl-8">
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Sporings-ID:{' '}
                            </Text>
                            En pseudonym ID (samme som du kan hente under
                            «Informasjonskapsler»). Denne blir ikke sporet på
                            tvers av domener.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Land:{' '}
                            </Text>
                            Hvilket land du befinner deg i.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Sidevisninger:{' '}
                            </Text>
                            Hvilke sider du besøker. Adressene kan inneholde
                            ID-en til en tavle eller mappe. Disse ID-ene kan vi
                            i teamet koble til profilen som eier tavla eller
                            mappa, og derfor regner vi analysedataene som
                            pseudonyme personopplysninger.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Referrer:{' '}
                            </Text>{' '}
                            Siden du kommer fra blir lagret dersom det er
                            tilgjengelig.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Nettleser og enhet:{' '}
                            </Text>
                            Vi leser User Agent-headeren for å utlede hvilken
                            nettleser og operativsystem du bruker. Selve User
                            Agent-strengen lagres ikke i PostHog.
                        </ListItem>
                    </UnorderedList>
                </TextContainer>
            </ExpandablePanel>
            <ExpandablePanel
                title={
                    <PanelTitle icon={BugIcon}>
                        Feilsøking og driftslogging
                    </PanelTitle>
                }
            >
                <TextContainer>
                    <Heading as="h3" variant="subtitle-1">
                        Teknisk logging for drift og feilsøking
                    </Heading>
                    <Text>
                        For å kunne drifte tjenesten på en sikker og stabil
                        måte, og for å finne og rette feil, logger vi tekniske
                        hendelser på våre servere. Disse loggene lagres hos
                        Google Cloud Platform (GCP). Behandlingsgrunnlaget er
                        vår berettigede interesse i sikker og stabil drift av
                        tjenesten (
                        <EnturLink
                            href="https://lovdata.no/lov/2018-06-15-38/gdpr/artikkel_6"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            personvernforordningen artikkel 6 nr. 1 bokstav f
                        </EnturLink>
                        ).
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Hvilken informasjon logges?
                    </Heading>
                    <Text>
                        Loggene inneholder teknisk informasjon om hendelser og
                        feil i tjenesten:
                    </Text>
                    <UnorderedList className="pl-8">
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Tavle- og mappe-ID:{' '}
                            </Text>
                            identifikatorer for tavlene og mappene en handling
                            gjelder.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Sti og statuskoder:{' '}
                            </Text>
                            hvilket endepunkt som ble kalt og resultatet av
                            kallet.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Feilkoder:{' '}
                            </Text>
                            hva som gikk galt når en feil oppstår.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Nettleser (User Agent):{' '}
                            </Text>
                            informasjon om nettleseren og operativsystemet som
                            ble brukt.
                        </ListItem>
                    </UnorderedList>
                    <Text>
                        Disse applikasjonsloggene inneholder{' '}
                        <Text as="strong" weight="bold">
                            ikke
                        </Text>{' '}
                        e-postadressen din, bruker-ID eller IP-adressen din.
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Tilgangslogger i infrastrukturen
                    </Heading>
                    <Text>
                        Tjenesten driftes på Enturs plattform, og trafikken går
                        gjennom en felles infrastruktur (lastbalanserer) som
                        fører tilgangslogger over forespørslene som kommer inn.
                        Disse loggene registrerer blant annet:
                    </Text>
                    <UnorderedList className="pl-8">
                        <ListItem>
                            <Text as="strong" weight="bold">
                                IP-adresse:{' '}
                            </Text>
                            IP-adressen forespørselen kommer fra.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Forespørsel:{' '}
                            </Text>
                            tidspunkt, metode, adressen (URL) som ble kalt,
                            statuskode og hvilken side forespørselen kom fra
                            (referer).
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Nettleser (User Agent):{' '}
                            </Text>
                            informasjon om nettleseren og operativsystemet.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Tekniske kjennetegn:{' '}
                            </Text>
                            tilkoblingens tekniske fingeravtrykk samt grov
                            geografisk region og nettverksoperatør.
                        </ListItem>
                    </UnorderedList>
                    <Text>
                        Tilgangsloggene brukes til sikkerhet, feilsøking og
                        drift av tjenesten. Behandlingsgrunnlaget er vår
                        berettigede interesse i sikker og stabil drift (
                        <EnturLink
                            href="https://lovdata.no/lov/2018-06-15-38/gdpr/artikkel_6"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            personvernforordningen artikkel 6 nr. 1 bokstav f
                        </EnturLink>
                        ).
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Aktivitetsmåling for visningsskjermer
                    </Heading>
                    <Text>
                        Skjermer som viser en tavle sender jevnlig teknisk
                        informasjon til oss slik at vi kan måle bruk av
                        tjenesten. Dette omfatter:
                    </Text>
                    <UnorderedList className="pl-8">
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Tavle-ID:{' '}
                            </Text>
                            hvilken tavle som vises.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Fane-ID:{' '}
                            </Text>
                            en tilfeldig ID per nettleserfane, slik at vi kan
                            telle hvor mange skjermer som viser samme tavle.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Skjermstørrelse og nettlesertype:{' '}
                            </Text>
                            nettlesertypen bruker vi kun til å avgjøre om
                            skjermen er en mobil eller ikke, og selve teksten
                            lagres ikke.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Visningsinformasjon:{' '}
                            </Text>
                            hvilken app som viser tavla, om den er åpnet via en
                            direktelenke til en holdeplass, og hvilket fylke
                            holdeplassen ligger i.
                        </ListItem>
                    </UnorderedList>
                    <Text>
                        Denne informasjonen brukes aggregert og slettes
                        automatisk etter 24 timer.
                    </Text>
                    <Heading as="h3" variant="subtitle-1">
                        Databehandlere
                    </Heading>
                    <Text>
                        Vi benytter databehandlere som behandler
                        personopplysninger på våre vegne. For å sikre dine
                        rettigheter har vi inngått databehandleravtaler som
                        regulerer hvordan opplysningene kan behandles:
                    </Text>
                    <UnorderedList className="pl-8">
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Google Cloud Platform:{' '}
                            </Text>
                            lagring og drift. Dataene lagres i Googles
                            datasentre i EU (europe-west1).
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                PostHog:{' '}
                            </Text>
                            analyse av bruk. PostHog behandler data i Europa.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Sentry:{' '}
                            </Text>
                            feilsporing, dersom du samtykker til det. Sentry
                            behandler data i EU.
                        </ListItem>
                        <ListItem>
                            <Text as="strong" weight="bold">
                                Usercentrics:{' '}
                            </Text>
                            håndtering av samtykke til informasjonskapsler.
                            Usercentrics behandler data i EU.
                        </ListItem>
                    </UnorderedList>
                </TextContainer>
            </ExpandablePanel>
            <ExpandablePanel
                title={
                    <PanelTitle icon={PrivacyIcon}>Dine rettigheter</PanelTitle>
                }
            >
                <TextContainer>
                    <Heading as="h3" variant="subtitle-1">
                        Dine rettigheter
                    </Heading>
                    <Text>
                        Du har rett til innsyn i personopplysningene vi
                        behandler om deg, og du kan be om at opplysningene
                        rettes, suppleres eller slettes. Du kan også be om at
                        behandlingen begrenses, protestere mot behandling som
                        skjer på grunnlag av vår berettigede interesse, og be om
                        å få utlevert opplysningene dine i et strukturert,
                        alminnelig anvendt og maskinlesbart format. Der
                        behandlingen bygger på samtykke kan du når som helst
                        trekke samtykket tilbake. Det påvirker ikke lovligheten
                        av behandlingen som skjedde før du trakk det tilbake.
                    </Text>
                    <Text>
                        For å bruke rettighetene dine, eller hvis du har
                        spørsmål om hvordan vi behandler personopplysninger, kan
                        du kontakte{' '}
                        <EnturLink
                            as={Link}
                            href="mailto:personvernombud@entur.org"
                        >
                            Enturs personvernombud på personvernombud@entur.org
                        </EnturLink>
                        . Ønsker du å slette analysedataene dine, finner du
                        fremgangsmåten under «Informasjonskapsler».
                    </Text>
                    <Text>
                        Dersom du mener at vi behandler personopplysninger i
                        strid med personvernregelverket, har du rett til å{' '}
                        <EnturLink
                            href="https://www.datatilsynet.no/om-datatilsynet/kontakt-oss/klage-til-datatilsynet/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            klage til Datatilsynet
                        </EnturLink>
                        .
                    </Text>
                </TextContainer>
            </ExpandablePanel>
        </div>
    )
}

export { ExpandableInfo }
