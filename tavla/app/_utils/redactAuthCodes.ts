const OOB_PATH = /\/(tilbakestill|verifiser)\/[^/?#]+/g
const OOB_QUERY = /([?&]oobCode=)[^&#]*/g

export const REDACTED = '[skjult]'

/**
 * Redacts one-time (oob) codes for password reset and email
 * verification from a URL or path.
 *
 *
 * @param value URL, path or other text that may contain a one-time code.
 * @returns The text with any one-time codes redacted.
 */
function redactAuthCodes(value: string): string {
    return value
        .replace(OOB_PATH, `/$1/${REDACTED}`)
        .replace(OOB_QUERY, `$1${REDACTED}`)
}

/**
 * Applies {@link redactAuthCodes} to every top-level string value in a
 * properties object, e.g. `$current_url`, `$pathname` and `$referrer` on a
 * PostHog event. Other values are copied unchanged, and the original object
 * is not mutated.
 *
 * @param properties The object to sanitize.
 * @returns A copy of the object with one-time codes redacted.
 */
export function redactAuthCodesInProperties<T extends Record<string, unknown>>(
    properties: T,
): T {
    const result: Record<string, unknown> = { ...properties }
    for (const [key, value] of Object.entries(result)) {
        if (typeof value === 'string') {
            result[key] = redactAuthCodes(value)
        }
    }
    return result as T
}
