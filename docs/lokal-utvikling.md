# Lokal utvikling

Tips for å teste funksjonalitet lokalt som krever litt ekstra oppsett utover `yarn dev:persist`. Grunnoppsettet står i [`tavla/README.md`](../tavla/README.md).

## Teste logo-opplasting

Mapper kan ha en logo som vises på alle tavlene i mappen. Logoen lastes opp via `POST /api/upload` (`tavla/app/api/upload/route.ts`) og slettes via `remove` i `tavla/app/(innlogget)/mapper/components/UploadLogo/actions.ts`. Begge bruker Firebase Admin SDK mot Cloud Storage, og finner navnet på bucketen i Firestore-dokumentet `config/env`.

Lokalt havner filene i Storage-emulatoren, fordi `FIRESTORE_EMULATOR_HOST` og `FIREBASE_STORAGE_EMULATOR_HOST` er satt i `tavla/.env.development`. Start appen med `yarn dev:persist` som vanlig.

### 1. Opprett `config/env` i Firestore-emulatoren

Hvis dokumentet ikke allerede finnes i din lokale `.db`:

1. Åpne Emulator UI på <http://127.0.0.1:4000> og gå til Firestore.
2. Opprett collection `config` med dokument `env`.
3. Legg til feltet `bucket` (string) med verdien `ent-tavla-dev.appspot.com`.
4. Sjekk at feltet faktisk har verdien etter at du har lagret. Står det `""`, eller sier UI-et at dokumentet ikke finnes, feiler opplastingen med `Cannot read properties of undefined (reading 'bucket')`.

Med `yarn dev:persist` blir dokumentet lagret i `.db`, så dette trenger du bare gjøre én gang.

### 2. Gi midlertidig lesetilgang i `storage.rules`

Etter at filen er lagret, henter serveren en nedlastings-URL med `getDownloadURL`. Storage-emulatoren sjekker det kallet mot `tavla/storage.rules`, som nekter all tilgang. Uten endringen under feiler opplastingen med `403 Permission denied. No READ permission`.

Legg til en regel for `logo/` i `tavla/storage.rules`:

```diff
     match /{allPaths=**} {
       allow read, write: if false;
     }
+    match /logo/{file} {
+      allow read: if true;
+    }
```

Emulatoren laster reglene på nytt automatisk, så du trenger ikke starte på nytt.

### 3. Tillat bilder fra `127.0.0.1` i `next.config.js`

Modalen viser logoen med `next/image`, som går via Next sin bildeoptimalisering. Next nekter som standard å hente bilder fra private IP-adresser som `127.0.0.1` (beskyttelse mot SSRF). Uten endringen under står det bare «Mappelogo» i modalen, og serverloggen sier `hostname resolved to private IP`. Opplastingen virker likevel, og logoen vises på tavlen.

Legg til `dangerouslyAllowLocalIP` under `images` i `tavla/next.config.js`:

```diff
     images: {
         remotePatterns: [
             ...
         ],
+        dangerouslyAllowLocalIP: true,
         dangerouslyAllowSVG: true,
```

Next starter dev-serveren på nytt når `next.config.js` endres. Du må logge inn igjen etterpå.

> ⚠️ **Ikke commit endringene i steg 2 og 3.** `tavla/storage.rules` deployes til Firebase, og `dangerouslyAllowLocalIP` skal ikke være på i produksjon. Rull tilbake begge når du er ferdig å teste.

### 4. Test

1. Gå til en mappe og last opp en logo. Logoen skal vises i modalen.
2. Sjekk under Storage i Emulator UI at filen ligger i `logo/`.
3. Slett logoen i appen og sjekk at filen forsvinner fra emulatoren.

Logo-URL-en skal starte med `http://127.0.0.1:9199`. Starter den med `firebasestorage.googleapis.com`, gikk opplastingen til den ekte bucketen. Sjekk da at emulator-variablene står i `tavla/.env.development`, og at de ikke er overstyrt i `.env.local`.
