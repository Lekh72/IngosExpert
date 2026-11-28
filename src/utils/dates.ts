import dayjs from 'dayjs'
import 'dayjs/locale/ru'
import type { Slot } from '../api/types'

dayjs.locale('ru')

export function startOfWeek(date = dayjs()) {
  const shift = (date.day() + 6) % 7
  return date.startOf('day').subtract(shift, 'day')
}

export function formatIso(date: dayjs.Dayjs) {
  return date.format('YYYY-MM-DD')
}

export function formatDayTitle(iso: string) {
  return dayjs(iso).format('dd, D MMMM')
}

export function weekLabel(from: dayjs.Dayjs) {
  const to = from.add(6, 'day')
  if (from.month() === to.month()) return `${from.format('D')}–${to.format('D MMMM')}`
  return `${from.format('D MMM')} – ${to.format('D MMM')}`
}

export function enumerateTimes(from: string, to: string, step: number): string[] {
  const start = toMinutes(from)
  const end = toMinutes(to)
  if (start === null || end === null || step <= 0 || end <= start) return []
  const times: string[] = []
  for (let minute = start; minute + step <= end; minute += step) {
    times.push(fromMinutes(minute))
  }
  return times
}

export function toMinutes(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

function fromMinutes(total: number) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function isLunch(time: string) {
  const minute = toMinutes(time)
  return minute !== null && minute >= 13 * 60 && minute < 14 * 60
}

export function slotKey(date: string, time: string) {
  return `${date}|${time}`
}

export function sameAvailability(left: Slot | undefined, right: Slot | undefined) {
  const leftClosed = left?.state === 'unavailable'
  const rightClosed = right?.state === 'unavailable'
  return leftClosed === rightClosed
}
