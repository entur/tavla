# Firebase functions

## Introduksjon

Denne mappen inneholder oppsettet for firebase functions for tavla. Den består av en config, noe generelt oppsett og selve funksjonene.

## Deploye funksjoner

Funksjonene deployes automatisk av workflowen `cd/firebase-functions` (`.github/workflows/cd-firebase-functions.yml`) når en endring i `tavla/firebaseFunctions/` merges til `main`. Den deployer først til dev og deretter til prd, men bare hvis dev-deployen gikk bra. Workflowen kan også kjøres manuelt fra Actions-fanen.

Du kan fortsatt deploye fra terminal:

1. Kjør `firebase login` for å logge inn i firebase

2. For å deploye til enten dev eller prod, kjør `firebase use dev` eller `firebase use prd`. Dette er viktig for å ta i bruk riktig .env-fil.

3. Kjør `firebase deploy --only functions` for å deploye alle functions eller `firebase deploy --only functions:funksjonsnavn` for å deploye en spesifikk funksjon.
4. Du kan teste manuelt med `gcloud functions call funksjonnavn --gen2` hvis http-endepunkt er satt opp for dette.

Funksjonene ligger under functions i firebase-ui'et. Her er det også lett å finne logger og andre detaljer om funksjonen.

## Opprette en ny funksjon

For å opprette en ny funksjon kan en opprette den i en egen fil i `src`. Deretter må man exportere den fra `index.ts` i `src`
