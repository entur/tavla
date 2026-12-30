import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
    resolve: {
        alias: {
            app: path.resolve(__dirname, 'app'),
            src: path.resolve(__dirname, 'src'),
            types: path.resolve(__dirname, 'src/types'),
            utils: path.resolve(__dirname, 'src/utils'),
        },
    },
    test: {
        environment: 'node',
        projects: [
            {
                extends: true,
                test: {
                    name: 'unit',
                    include: ['app/**/*.test.ts', 'src/**/*.test.ts'],
                    exclude: ['src/firestore/**'],
                },
            },
            {
                extends: true,
                resolve: {
                    alias: {
                        'server-only': path.resolve(
                            __dirname,
                            'src/firestore/test/serverOnlyStub.ts',
                        ),
                    },
                },
                test: {
                    name: 'firestore',
                    include: ['src/firestore/**/*.test.ts'],
                    setupFiles: ['src/firestore/test/setup.ts'],
                    fileParallelism: false,
                },
            },
        ],
    },
})
