// Runs the Firestore integration tests against their own emulator on a free port,
// so they never collide with dev:persist (8080). The Firebase CLI has no --port
// flag, so we write a copy of firebase.json with the port and start it via emulators:exec.
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const PROJECT_ID = 'demo-tavla-test'
const root = path.join(import.meta.dirname, '..')

const ports = JSON.parse(
    execFileSync('node', [path.join(root, 'e2e/pick-ports.mjs')], {
        encoding: 'utf-8',
    }),
)

const baseFirebaseConfig = JSON.parse(
    fs.readFileSync(path.join(root, 'firebase.json'), 'utf-8'),
)
const configPath = path.join(root, 'firebase.firestore-test.json')
fs.writeFileSync(
    configPath,
    JSON.stringify(
        {
            ...baseFirebaseConfig,
            emulators: {
                ...baseFirebaseConfig.emulators,
                firestore: {
                    ...baseFirebaseConfig.emulators.firestore,
                    port: ports.firestore,
                },
                ui: { enabled: false },
            },
        },
        null,
        4,
    ),
)

const vitestArgs = ['vitest', 'run', '--project', 'firestore']
    .concat(process.argv.slice(2))
    .map((arg) => JSON.stringify(arg))
    .join(' ')

const child = spawn(
    'yarn',
    [
        'firebase',
        'emulators:exec',
        '--only',
        'firestore',
        `--project=${PROJECT_ID}`,
        '--config',
        configPath,
        `yarn ${vitestArgs}`,
    ],
    {
        cwd: root,
        stdio: 'inherit',
        env: { ...process.env, GOOGLE_PROJECT_ID: PROJECT_ID },
    },
)

child.on('exit', (code, signal) => {
    process.exit(code ?? (signal ? 1 : 0))
})
