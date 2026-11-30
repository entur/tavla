import { SmallAlertBox } from '@entur/alert'
import type { VariantType } from '@entur/form'

function FormError({
    feedback,
    variant,
}: {
    feedback?: string
    variant?: VariantType
}) {
    if (!feedback || !variant) return null
    const isError = variant === 'negative' || variant === 'error'
    return (
        <SmallAlertBox variant={variant} role={isError ? 'alert' : 'status'}>
            {feedback}
        </SmallAlertBox>
    )
}

export { FormError }
