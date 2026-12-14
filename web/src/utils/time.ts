const timeFormat = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
})

export function formatTime(ms: number): string {
    return timeFormat.format(ms)
}
