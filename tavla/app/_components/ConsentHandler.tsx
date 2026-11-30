'use client'
import { ToastProvider } from '@entur/alert'
import * as Sentry from '@sentry/react'
import { redactAuthCodesInProperties } from 'app/_utils/redactAuthCodes'
import posthog, { type CaptureResult, type PostHogConfig } from 'posthog-js'
import { PostHogProvider } from 'posthog-js/react'
import { type ReactNode, useEffect } from 'react'
import {
    CONSENT_UPDATED_EVENT,
    type ConsentDetails,
    formatConsentEvent,
    waitFor,
} from 'src/utils/cmpUtils'

declare global {
    interface Window {
        posthog?: {
            identify: (id: string) => void
        }
        Sentry?: {
            setUser: (user: { id: string }) => void
        }
        UC_UI: {
            isInitialized: () => boolean
            showFirstLayer: () => void
            showSecondLayer: () => void
        }
    }
}

export function showUC_UI() {
    if (typeof window !== 'undefined' && window.UC_UI) {
        window.UC_UI.showFirstLayer()
    }
}

export function showUC_UI_second() {
    if (typeof window !== 'undefined' && window.UC_UI) {
        window.UC_UI.showSecondLayer()
    }
}

function sanitizeProperties<T extends Record<string, unknown>>(
    properties: T,
): T {
    const sanitized = redactAuthCodesInProperties(properties)
    delete sanitized.$raw_user_agent
    return sanitized
}

/**
 * Removes the raw User-Agent and redacts one-time auth codes from an event's
 * properties and person properties ($set/$set_once, including the nested
 * copies inside properties) before it is sent to PostHog.
 */
function sanitizeEvent(event: CaptureResult): CaptureResult {
    const properties = sanitizeProperties(event.properties)
    if (properties.$set) properties.$set = sanitizeProperties(properties.$set)
    if (properties.$set_once)
        properties.$set_once = sanitizeProperties(properties.$set_once)
    return {
        ...event,
        properties,
        ...(event.$set && { $set: sanitizeProperties(event.$set) }),
        ...(event.$set_once && {
            $set_once: sanitizeProperties(event.$set_once),
        }),
    }
}

const basePostHogOptions: Partial<PostHogConfig> = {
    api_host: 'https://eu.i.posthog.com',
    capture_pageview: false,
    autocapture: false,
    opt_out_capturing_by_default: true,
    disable_session_recording: true,
    capture_heatmaps: false,
    property_denylist: ['$raw_user_agent'],
    before_send: (event) => {
        if (!event) return null
        if (typeof window !== 'undefined') {
            const hostname = window.location.hostname
            const isLocal = hostname === 'localhost' || hostname === '127.0.0.1'
            if (isLocal) {
                // biome-ignore lint/suspicious/noConsole: Intentional logging for local development
                console.log('PostHog event (blokkert, localhost):', event)
                return null
            }
        }
        return sanitizeEvent(event)
    },
    // debug: true, // Used to test if PostHog turns on only with consent
}

function isPosthogService(name?: string) {
    return !!name && name.toLowerCase().includes('posthog')
}

function isSentryService(name?: string) {
    return !!name && name.toLowerCase().includes('sentry')
}

export function initSentry(consent: boolean) {
    Sentry.close().then(() => {
        if (process.env.NODE_ENV === 'production') {
            Sentry.init({
                dsn: process.env.NEXT_PUBLIC_SENTRY_DSN_URL,
                beforeSend(event) {
                    if (!consent) return null
                    return event
                },
            })
        }
    })
}

export default function ConsentHandler({
    posthogToken,
}: {
    posthogToken: string
}) {
    useEffect(() => {
        if (typeof window === 'undefined') return

        async function handleConsentUpdate(
            event: Event & { detail?: ConsentDetails },
        ) {
            if (typeof window === 'undefined') return

            const consents = formatConsentEvent(event)

            // --- PostHog consent ---
            const posthogConsent = consents?.find((consent) =>
                isPosthogService(consent.name),
            )

            if (posthogConsent?.consentGiven) {
                const controllerId = event.detail?.consent.controllerId

                posthog.init(posthogToken, basePostHogOptions)
                posthog.opt_in_capturing()
                if (controllerId) {
                    posthog.identify(controllerId)
                }
            } else {
                disablePostHog(posthogToken)
            }

            // --- Sentry consent ---
            const sentryConsent = consents?.find((consent) =>
                isSentryService(consent.name),
            )

            if (sentryConsent?.consentGiven) {
                initSentry(true)
                await waitFor(
                    () =>
                        typeof window !== 'undefined' &&
                        window.Sentry !== undefined,
                )
                window.Sentry?.setUser({
                    id: event.detail?.consent.controllerId ?? '',
                })
            } else {
                initSentry(false)
            }
        }

        window.addEventListener(
            CONSENT_UPDATED_EVENT,
            handleConsentUpdate as EventListener,
        )

        return () => {
            window.removeEventListener(
                CONSENT_UPDATED_EVENT,
                handleConsentUpdate as EventListener,
            )
        }
    }, [posthogToken])

    return null
}

function disablePostHog(posthogToken: string) {
    // opt-out og reset
    try {
        posthog.opt_out_capturing()
        posthog.reset()
    } catch {
        // Ignore mistakes
    }

    try {
        const keyPrefix = `ph_${posthogToken}_posthog`
        Object.keys(localStorage).forEach((key) => {
            if (key.startsWith(keyPrefix)) {
                localStorage.removeItem(key)
            }
        })
    } catch {
        // Ignore mistakes
    }
}

export function PHProvider({ children }: { children: ReactNode }) {
    if (typeof window !== 'undefined') {
        window.posthog = posthog
    }

    return <PostHogProvider client={posthog}>{children}</PostHogProvider>
}

export function EnturToastProvider({ children }: { children: ReactNode }) {
    return <ToastProvider>{children}</ToastProvider>
}
