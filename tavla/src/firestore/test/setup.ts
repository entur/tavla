import { beforeEach } from 'vitest'

const PROJECT_ID = 'ent-tavla-dev'
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST

if (!emulatorHost) {
    throw new Error(
        'FIRESTORE_EMULATOR_HOST is not set. Run the Firestore tests with `yarn test:firestore` so they never hit a real Firestore.',
    )
}

beforeEach(async () => {
    const res = await fetch(
        `http://${emulatorHost}/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`,
        { method: 'DELETE' },
    )
    if (!res.ok) {
        throw new Error(`Firestore emulator reset failed: ${res.status}`)
    }
})
