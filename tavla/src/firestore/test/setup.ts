import { beforeEach } from 'vitest'

const TEST_PROJECT_ID = 'demo-tavla-test'
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST
const projectId = process.env.GOOGLE_PROJECT_ID

if (!emulatorHost || projectId !== TEST_PROJECT_ID) {
    throw new Error(
        `Firestore tests must run against the emulator with project ${TEST_PROJECT_ID} (got FIRESTORE_EMULATOR_HOST=${emulatorHost}, GOOGLE_PROJECT_ID=${projectId}). Run them with \`yarn test:firestore\` so they never touch dev:persist or a real Firestore.`,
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
