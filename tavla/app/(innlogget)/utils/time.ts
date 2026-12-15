const SECOND = 1_000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const MONTH = 30 * DAY
const YEAR = 365 * DAY

const SECOND_S = 1
const MINUTE_S = 60 * SECOND_S
const HOUR_S = 60 * MINUTE_S
const DAY_S = 24 * HOUR_S

const timeFormat = Intl.DateTimeFormat('no-NB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Oslo',
}).format

const dateFormat = Intl.DateTimeFormat('no-NB', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
    timeZone: 'Europe/Oslo',
}).format

export function formatTimestamp(millis?: number) {
    if (!millis) return '-'

    const timeAgo = Date.now() - millis

    if (timeAgo > YEAR) return getTimeSince(timeAgo, YEAR)
    if (timeAgo > MONTH) return getTimeSince(timeAgo, MONTH)
    if (timeAgo > DAY) return getTimeSince(timeAgo, DAY)
    if (timeAgo > HOUR) return getTimeSince(timeAgo, HOUR)
    if (timeAgo > MINUTE) return getTimeSince(timeAgo, MINUTE)
    if (timeAgo > 10 * SECOND) return getTimeSince(timeAgo, SECOND)
    return 'Nå'
}

function getTimeSince(timeAgo: number, divisor: number) {
    const count = Math.floor(timeAgo / divisor)
    const plural = count !== 1

    const timeText = {
        [SECOND]: plural ? 'sekunder' : 'sekund',
        [MINUTE]: plural ? 'minutter' : 'minutt',
        [HOUR]: plural ? 'timer' : 'time',
        [DAY]: plural ? 'dager' : 'dag',
        [MONTH]: plural ? 'måneder' : 'måned',
        [YEAR]: 'år',
    }

    return timeText[divisor]
        ? `${count} ${timeText[divisor]} siden`
        : 'en stund siden'
}

export function formatWalkTime(duration?: number) {
    if (!duration) return '-'
    if (duration >= DAY_S) {
        return `1+ dag`
    }

    const totalMinutes = Math.ceil(duration / MINUTE_S)
    const hours = Math.floor(totalMinutes / 60)
    const remainingMinutes = totalMinutes % 60

    if (hours > 0 && remainingMinutes > 0) {
        return `${hours} t ${remainingMinutes} min`
    } else if (hours > 0) {
        return `${hours} t`
    } else {
        return `${remainingMinutes} min`
    }
}

/**
 * Converts when a board was last active into a status for the "Sist aktiv" column.
 * Under 3 minutes counts as active, under an hour gives minutes, earlier today gives
 * "I dag" + time of day, and anything older gives date + time.
 * @param lastActiveMillis - When the board was last active (ms since epoch); missing or 0 means never
 * @returns Whether the board is active now, and the text to show
 */
export function lastActiveToStatus(lastActiveMillis?: number) {
    if (!lastActiveMillis)
        return { isActive: false, label: 'Ingen aktivitet registrert' }

    const timeAgo = Date.now() - lastActiveMillis

    if (timeAgo < 3 * MINUTE) return { isActive: true, label: 'Aktiv nå' }
    if (timeAgo < HOUR)
        return {
            isActive: false,
            label: `${Math.floor(timeAgo / MINUTE)} min siden`,
        }
    if (isToday(lastActiveMillis))
        return {
            isActive: false,
            label: `I dag kl. ${timeFormat(lastActiveMillis)}`,
        }
    return {
        isActive: false,
        label: `${dateFormat(lastActiveMillis)} kl. ${timeFormat(lastActiveMillis)}`,
    }
}

/**
 * Checks whether a timestamp falls on today's date in Norwegian time. Used because ssr and client may have different local times.
 *
 * @param millis - The timestamp to check (ms since epoch)
 * @returns True if the timestamp is today in Europe/Oslo
 */
function isToday(millis: number) {
    return dateFormat(millis) === dateFormat(Date.now())
}
