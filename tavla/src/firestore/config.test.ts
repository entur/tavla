import { describe, expect, it } from 'vitest'
import { getConfig } from './config'
import { createTestConfig } from './test/testData'

describe('getConfig', () => {
    it('returns the config/env document', async () => {
        await createTestConfig({ bucket: 'test-bucket' })

        expect(await getConfig()).toEqual({ bucket: 'test-bucket' })
    })
})
