'use client'
import { Tag } from '@entur/layout'
import { useNewFeatureBannerVariant } from './utils'

export function NewFeatureTag() {
    const variant = useNewFeatureBannerVariant()
    return variant === 'test' ? <Tag variant="blue">Ny</Tag> : null
}
