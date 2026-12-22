import { beforeEach } from 'vitest'

const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST
const projectId = process.env.GOOGLE_PROJECT_ID

if (!emulatorHost || !projectId) {
    throw new Error(
        'FIRESTORE_EMULATOR_HOST or GOOGLE_PROJECT_ID is not set. Run the Firestore tests with `yarn test:firestore` so they never hit a real Firestore.',
    )
}

beforeEach(async () => {
    const res = await fetch(
        `http://${emulatorHost}/emulator/v1/projects/${projectId}/databases/(default)/documents`,
        { method: 'DELETE' },
    )
    if (!res.ok) {
        throw new Error(`Firestore emulator reset failed: ${res.status}`)
    }
})
