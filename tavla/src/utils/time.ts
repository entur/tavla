export function formatDateToISO(date: Date) {
    const isoString = date.toISOString()
    const isoFormat = isoString.replace(/\.\d{3}Z$/, 'Z')
    return isoFormat
}

export function addMinutesToDate(date: Date, minutesToAdd: number) {
    return new Date(date.setMinutes(date.getMinutes() + minutesToAdd))
}
