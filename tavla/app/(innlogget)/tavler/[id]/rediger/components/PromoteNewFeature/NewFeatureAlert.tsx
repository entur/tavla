'use client'
import { BannerAlertBox } from '@entur/alert'
import { Link } from '@entur/typography'
import type { EventProps } from 'app/posthog/events'
import { usePosthogTracking } from 'app/posthog/usePosthogTracking'
import {
    ORGANISERING_STOPPESTEDER_ANCHOR_ID,
    useNewFeatureBannerVariant,
} from './utils'

type Props = {
    trackingLocation: EventProps<'new_feature_alert_clicked'>['location']
    showEditBoardLayout: boolean
}

export function NewFeatureAlert({
    trackingLocation,
    showEditBoardLayout,
}: Props) {
    const { capture } = usePosthogTracking()
    const variant = useNewFeatureBannerVariant()

    if (variant !== 'test' || !showEditBoardLayout) {
        return null
    }

    return (
        <BannerAlertBox
            variant="information"
            title="Nå kan du organisere stoppestedene dine!"
            closable={true}
            onClose={() =>
                capture('new_feature_alert_dismissed', {
                    location: trackingLocation,
                })
            }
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
