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

const NEW_FEATURE_ALERT_DISMISSED_KEY = 'new-feature-alert-dismissed'

/**
 * Checks whether the user has previously dismissed the new-feature promo banner.
 * @returns true if the dismissal is stored in localStorage.
 */
export function isNewFeatureAlertDismissed(): boolean {
    try {
        return localStorage.getItem(NEW_FEATURE_ALERT_DISMISSED_KEY) === 'true'
    } catch {
        return false
    }
}

/**
 * Persists that the user has dismissed the new-feature promo banner, so it stays hidden.
 */
export function dismissNewFeatureAlert() {
    try {
        localStorage.setItem(NEW_FEATURE_ALERT_DISMISSED_KEY, 'true')
    } catch {}
}
