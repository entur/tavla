# Firebase functions

## Introduksjon

Denne mappen inneholder oppsettet for firebase functions for tavla. Den består av en config, noe generelt oppsett og selve funksjonene.

## Deploye funksjoner

Funksjonene deployes bare via CI, ikke fra egen maskin. Workflowen `cd/firebase-functions` (`.github/workflows/cd-firebase-functions.yml`) kjører når en endring i `tavla/firebaseFunctions/` merges til `main`. Den deployer først til dev og deretter til prd, men bare hvis dev-deployen gikk bra. Trenger du å deploye på nytt uten en kodeendring, kan du kjøre workflowen manuelt fra Actions-fanen.

For å teste en branch i dev før merge, kjør workflowen `cd/firebase-functions/dev` (`.github/workflows/cd-firebase-functions-dev.yml`) fra Actions-fanen og velg branchen. Den deployer bare til dev, og dev overskrives igjen ved neste deploy fra `main`.

Du kan teste en funksjon manuelt med `gcloud functions call funksjonnavn --gen2` hvis http-endepunkt er satt opp for dette.

Funksjonene ligger under functions i firebase-ui'et. Her er det også lett å finne logger og andre detaljer om funksjonen.

## Opprette en ny funksjon

For å opprette en ny funksjon kan en opprette den i en egen fil i `src`. Deretter må man exportere den fra `index.ts` i `src`
