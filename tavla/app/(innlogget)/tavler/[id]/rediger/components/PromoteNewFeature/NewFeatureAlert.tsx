'use client'
import { BannerAlertBox } from '@entur/alert'
import { Link } from '@entur/typography/legacy'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import { useEffect, useState } from 'react'
import {
    dismissNewFeatureAlert,
    isNewFeatureAlertDismissed,
    ORGANISERING_STOPPESTEDER_ANCHOR_ID,
    useNewFeatureBannerVariant,
} from './utils'

type Props = {
    trackingLocation: EventProps<'new_feature_alert_clicked'>['location']
}

export function NewFeatureAlert({ trackingLocation }: Props) {
    const { capture } = usePosthogTracking()
    const variant = useNewFeatureBannerVariant()
    const [dismissed, setDismissed] = useState(true)

    useEffect(() => {
        setDismissed(isNewFeatureAlertDismissed())
    }, [])

    if (variant !== 'test' || dismissed) {
        return null
    }

    return (
        <BannerAlertBox
            variant="information"
            title="Nå kan du organisere stoppestedene dine!"
            closable={true}
            onClose={() => {
                dismissNewFeatureAlert()
                setDismissed(true)
                capture('new_feature_alert_dismissed', {
                    location: trackingLocation,
                })
            }}
        >
            <Link
                href={`#${ORGANISERING_STOPPESTEDER_ANCHOR_ID}`}
                onClick={() =>
                    capture('new_feature_alert_clicked', {
                        location: trackingLocation,
                    })
                }
            >
                Test det ut her
            </Link>
        </BannerAlertBox>
    )
}
