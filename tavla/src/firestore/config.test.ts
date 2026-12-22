import { describe, expect, it } from 'vitest'
import { getConfig } from './config'
import { seedConfig } from './test/seed'

describe('getConfig', () => {
    it('returns the config/env document', async () => {
        await seedConfig({ bucket: 'test-bucket' })

        expect(await getConfig()).toEqual({ bucket: 'test-bucket' })
    })
})
