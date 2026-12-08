# Firebase functions

## Introduksjon

Denne mappen inneholder oppsettet for firebase functions for tavla. Den består av en config, noe generelt oppsett og selve funksjonene.

## Deploye funksjoner

Funksjonene deployes automatisk av workflowen `cd/firebase-functions` (`.github/workflows/cd-firebase-functions.yml`) når en endring i `tavla/firebaseFunctions/` merges til `main`. Den deployer først til dev og deretter til prd, men bare hvis dev-deployen gikk bra. Workflowen kan også kjøres manuelt fra Actions-fanen.

Du kan fortsatt deploye fra terminal. Kjør kommandoene fra `tavla/`:

1. Kjør `yarn firebase login` for å logge inn i firebase.
2. Kjør `yarn deploy:functions dev` eller `yarn deploy:functions prd`. Miljøet velger både prosjekt og riktig `.env.dev`/`.env.prd`. Dette er samme script som workflowen kjører.
3. For å deploye én enkelt funksjon, kjør `yarn firebase deploy --only functions:funksjonsnavn --project dev`.
4. Du kan teste manuelt med `gcloud functions call funksjonnavn --gen2` hvis http-endepunkt er satt opp for dette.

Funksjonene ligger under functions i firebase-ui'et. Her er det også lett å finne logger og andre detaljer om funksjonen.

## Opprette en ny funksjon

For å opprette en ny funksjon kan en opprette den i en egen fil i `src`. Deretter må man exportere den fra `index.ts` i `src`
