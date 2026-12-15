# Samtykke og cookie-banner

Tavla bruker noen tredjepartsverktøy som setter informasjonskapsler eller samler inn data om brukeren. Disse slås bare på i nettleseren hvis brukeren har samtykket. I dag gjelder det **PostHog** (produktanalyse) og **Sentry** (feilrapportering). I resten av dokumentet, og i Usercentrics, kalles slike verktøy *tjenester*. Banneret og lagringen av samtykket håndteres av [Usercentrics](https://usercentrics.com/) (UC), samme løsning som resten av Entur bruker.

Grunnregelen: **ingen tjeneste som ikke er strengt nødvendig slås på før brukeren har sagt ja**, og den slås av igjen hvis brukeren trekker samtykket.

## Hvordan det henger sammen

```text
app/layout.tsx
 ├─ <Script> laster UC-banneret (loader.js) med USERCENTRICS_DATA_SETTINGS_ID
 └─ <ConsentHandler> lytter på UC_CONSENT-eventet
        ├─ PostHog: ja → init + opt_in + identify   | nei → opt_out + reset + rydd localStorage
        └─ Sentry:  ja → init + setUser             | nei → init som dropper alle events
```

1. UC-skriptet lastes `beforeInteractive` i `app/layout.tsx`. Det viser banneret første gang en bruker kommer inn, og lagrer valget.
2. UC sender eventet `UC_CONSENT` både ved første sidelast og hver gang samtykket endres.
3. [`ConsentHandler`](../tavla/app/_components/ConsentHandler.tsx) leser eventet via `formatConsentEvent` i [`cmpUtils.ts`](../tavla/src/utils/cmpUtils.ts) og slår hver tjeneste av eller på.

Fordi samme handler kjører både ved oppstart og ved endring, slår den alltid av eksplisitt når samtykke mangler, også om tjenesten aldri ble slått på.

## Viktige detaljer

- **Tjenester matches på navn.** `ConsentHandler` finner PostHog og Sentry ved å sjekke om tjenestenavnet fra UC *inneholder* `posthog` eller `sentry` (uten hensyn til store og små bokstaver). Endrer noen navnet på tjenesten i UC, slutter koden å kjenne den igjen, og tjenesten blir aldri slått på.
- **PostHog er av som standard.** `opt_out_capturing_by_default: true`, og `autocapture` og `capture_pageview` er av. Ikke endre disse: de gjør at ingenting sendes før samtykke er gitt. Events sendes eksplisitt via `usePosthogTracking()`.
- **PostHog sender ingenting fra localhost.** `before_send` blokkerer events lokalt og logger dem til konsollen i stedet.
- **Sentry i nettleseren** er av i `sentry.client.config.ts` (`enabled: false`) og slås bare på fra `initSentry` i `ConsentHandler`.
- **CSP.** UC-domenene (`web.cmp.usercentrics.eu`, `privacy-proxy.usercentrics.eu`, `*.usercentrics.eu`) må stå i Content-Security-Policy i `next.config.js`, ellers blokkerer nettleseren banneret. En ny tjeneste trenger sannsynligvis også egne CSP-oppføringer.

## Åpne banneret igjen

| Hvor | Funksjon | Viser |
|---|---|---|
| «Informasjonskapsler» i footeren (`Footer.tsx`) | `showUC_UI()` | Første lag (kort oversikt) |
| Knappen under «Informasjonskapsler» på `/personvern` | `showUC_UI_second()` | Andre lag (detaljer per tjeneste) |

Teksten om informasjonskapsler for brukerne ligger på personvernsiden (`app/personvern/components/ExpandableInfo.tsx`, seksjonen `#informasjonskapsler`). Den må holdes i takt med tjenestene som er satt opp i UC.

## Legge til en ny tjeneste som krever samtykke

1. **I Usercentrics:** legg tjenesten til som en Data Processing Service (DPS) for Tavla, og oppdater bannerteksten om nødvendig.
2. **I `ConsentHandler`:** lag en `isXService`-sjekk på navnet, og gjør det samme som for PostHog/Sentry. Initialiser tjenesten bare når `consentGiven` er `true`, og slå den av (og rydd opp i det den har lagret) når den er `false`.
3. **Sørg for at tjenesten ikke initialiseres** andre steder, f.eks. i en egen config-fil eller via en provider.
4. **CSP:** legg til domenene tjenesten trenger i `next.config.js`.
5. **Personvernsiden:** beskriv tjenesten under «Informasjonskapsler».
6. **Etter prodsetting:** sjekk at banneret dukker opp på nytt for eksisterende brukere, og at det ikke kommer data inn i tjenesten fra brukere som har sagt nei.

En tjeneste som er strengt nødvendig (f.eks. innloggings-cookies) trenger ikke samtykke, men skal likevel stå på personvernsiden.

## Teste lokalt

- **Utkast i UC:** lagre endringen som utkast i UC, og fjern kommentaren foran `data-draft="true"` på `<Script>` i `app/layout.tsx`. Banneret bruker da utkastet (det tar litt tid å laste). Ikke commit denne endringen.
- **Sjekke at PostHog bare slås på med samtykke:** sett `debug: true` i `basePostHogOptions` i `ConsentHandler.tsx`. PostHog logger til konsollen når den initialiseres. Si nei i banneret og sjekk at ingenting logges, si ja og sjekk at det logges.
- **Nullstille samtykke:** slett informasjonskapsler og localStorage for `localhost:3000` i utviklerverktøyene, så dukker banneret opp igjen.

## Miljøvariabler

| Variabel | Brukes til |
|---|---|
| `USERCENTRICS_DATA_SETTINGS_ID` | Hvilket UC-oppsett banneret laster |
| `NEXT_PUBLIC_POSTHOG_TOKEN` | PostHog-prosjektet |
| `NEXT_PUBLIC_SENTRY_DSN_URL` | Sentry-prosjektet |
