'use client'
import { FeatureFlags } from 'app/posthog/featureFlags'
import { useFeatureFlagVariantKey } from 'posthog-js/react'

/**
 * The anchor id used to link/scroll from the promo banner to the
 * "Organisering av stoppesteder" section.
 */
export const ORGANISERING_STOPPESTEDER_ANCHOR_ID = 'organisering-stoppesteder'

/**
 * Reads the variant for the "new feature" promo banner/tag AB test.
 * @returns 'control', 'test', or undefined while the flag is loading.
 */
export function useNewFeatureBannerVariant() {
    return useFeatureFlagVariantKey(FeatureFlags.NEW_FEATURE_BANNER_AB_TEST)
}
