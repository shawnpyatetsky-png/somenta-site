// Live circle times shown in the signup survey.
// Each time is set in the city it's meant for, so daylight saving is handled
// automatically. To change a time, edit it here — nothing else needs to change.

export type CircleSlot = {
  id: string
  label: string        // internal name, used in emails and the database
  weekday: number      // 0 = Sunday … 6 = Saturday, in the slot's own timezone
  hour: number         // 24-hour clock, in the slot's own timezone
  minute: number
  timeZone: string     // IANA timezone name
}

// Circles running right now
export const CURRENT_CIRCLES: CircleSlot[] = [
  { id: 'wed-pt', label: 'Wednesday 5:15pm Pacific', weekday: 3, hour: 17, minute: 15, timeZone: 'America/Los_Angeles' },
  { id: 'sun-pt', label: 'Sunday 9:00am Pacific', weekday: 0, hour: 9, minute: 0, timeZone: 'America/Los_Angeles' },
]

// Possible new circles, offered when neither current time works
export const BACKUP_CIRCLES: CircleSlot[] = [
  { id: 'tue-cet', label: 'Tuesday 7:00pm Central Europe', weekday: 2, hour: 19, minute: 0, timeZone: 'Europe/Berlin' },
  { id: 'mon-et', label: 'Monday 7:00pm Eastern', weekday: 1, hour: 19, minute: 0, timeZone: 'America/New_York' },
  { id: 'thu-syd', label: 'Thursday 7:00pm Sydney', weekday: 4, hour: 19, minute: 0, timeZone: 'Australia/Sydney' },
]

// Minutes a timezone is ahead of UTC at a given moment
function offsetMinutes(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(at)
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  return Math.round((asUtc - at.getTime()) / 60000)
}

// The next real moment this slot happens
export function nextOccurrence(slot: CircleSlot, now = new Date()): Date {
  // Today's date as seen in the slot's timezone
  const local = new Date(now.getTime() + offsetMinutes(now, slot.timeZone) * 60000)
  const daysAhead = (slot.weekday - local.getUTCDay() + 7) % 7
  for (const extra of [0, 7]) {
    const wall = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + daysAhead + extra, slot.hour, slot.minute)
    // Convert the wall-clock time to a real moment (two passes settle DST edges)
    let instant = wall - offsetMinutes(new Date(wall), slot.timeZone) * 60000
    instant = wall - offsetMinutes(new Date(instant), slot.timeZone) * 60000
    if (instant > now.getTime()) return new Date(instant)
  }
  return new Date(now)
}

// e.g. "Wednesdays at 8:15 PM" in the viewer's own timezone
export function formatForViewer(slot: CircleSlot, viewerZone: string): string {
  const at = nextOccurrence(slot)
  const day = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: viewerZone }).format(at)
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: viewerZone }).format(at)
  return `${day}s at ${time}`
}

// Short name of the viewer's timezone, e.g. "PST" or "GMT+1"
export function zoneName(viewerZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short', timeZone: viewerZone }).formatToParts(new Date())
  return parts.find(p => p.type === 'timeZoneName')?.value ?? viewerZone
}
