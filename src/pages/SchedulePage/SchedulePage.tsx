import { useEffect, useMemo, useState } from 'react'
import { ApiError, saveDay } from '../../api/client'
import type { DaySchedule, Slot } from '../../api/types'
import { DayCard } from '../../components/DayCard/DayCard'
import { SlotFilter, type SlotFilterValue } from '../../components/SlotFilter/SlotFilter'
import { slotMatches } from '../../utils/slots'
import { Loading, Message } from '../../components/ScreenState/ScreenState'
import { WeekSwitcher } from '../../components/WeekSwitcher/WeekSwitcher'
import { useSchedule, useWeek } from '../../hooks/useSchedule'
import { enumerateTimes, isLunch } from '../../utils/dates'
import styles from './SchedulePage.module.css'

export function SchedulePage() {
  const week = useWeek()
  const schedule = useSchedule(week.dateFrom, week.dateTo)
  const [days, setDays] = useState<DaySchedule[]>([])
  const [notices, setNotices] = useState<Record<string, string>>({})
  const [saveError, setSaveError] = useState('')
  const [warnings, setWarnings] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState<SlotFilterValue>('all')

  useEffect(() => {
    if (schedule.data) {
      setDays(schedule.data.days)
      setNotices({})
      setWarnings([])
    }
  }, [schedule.data])

  const dirty = useMemo(() => days.some((day, index) => dayChanged(schedule.data?.days[index], day)), [days, schedule.data])

  function updateDay(next: DaySchedule) {
    setDays((current) =>
      current.map((day) => {
        if (day.date !== next.date) return day
        let prepared = next
        if (next.working && !day.working) {
          prepared = {
            ...next,
            step: next.step || 30,
            time_from: next.time_from || '09:00',
            time_to: next.time_to || '18:00',
          }
          if (prepared.slots.length === 0) {
            prepared = {
              ...prepared,
              slots: enumerateTimes(prepared.time_from, prepared.time_to, prepared.step).map((time) => ({
                time,
                state: 'free' as const,
              })),
            }
          }
        }
        const rangeChanged =
          day.working &&
          (day.time_from !== prepared.time_from || day.time_to !== prepared.time_to || day.step !== prepared.step)
        if (!rangeChanged) return prepared
        const times = enumerateTimes(prepared.time_from, prepared.time_to, prepared.step || 30)
        const previous = new Map(day.slots.map((slot) => [slot.time, slot]))
        const rebuilt = times.map((time) => previous.get(time) ?? { time, state: 'free' as const })
        const changed = times.join() !== day.slots.map((slot) => slot.time).join()
        setNotices((notes) => ({
          ...notes,
          [day.date]: changed ? 'Сетка изменилась. Проверьте недоступные слоты.' : '',
        }))
        return { ...prepared, slots: rebuilt }
      }),
    )
  }

  function toggle(date: string, time: string) {
    setDays((current) =>
      current.map((day) => {
        if (day.date !== date) return day
        return {
          ...day,
          slots: day.slots.map((slot) => {
            if (slot.time !== time) return slot
            if (slot.state === 'busy') {
              setNotices((notes) => ({ ...notes, [date]: 'На слоте уже назначен осмотр. Закрыть его нельзя.' }))
              return slot
            }
            return { ...slot, state: slot.state === 'unavailable' ? 'free' : 'unavailable', reason: undefined }
          }),
        }
      }),
    )
  }

  function lunch(date: string) {
    setDays((current) =>
      current.map((day) => {
        if (day.date !== date) return day
        let blocked = false
        const slots = day.slots.map((slot) => {
          if (!isLunch(slot.time)) return slot
          if (slot.state === 'busy') {
            blocked = true
            return slot
          }
          return { ...slot, state: 'unavailable' as const, reason: 'Обед' }
        })
        if (blocked) {
          setNotices((notes) => ({ ...notes, [date]: 'Занятый слот в обеде закрыть нельзя.' }))
        }
        return { ...day, slots }
      }),
    )
  }

  async function save() {
    if (!schedule.data) return
    setSaving(true)
    setSaveError('')
    const collected: string[] = []
    try {
      for (let index = 0; index < days.length; index += 1) {
        const day = days[index]
        const original = schedule.data.days[index]
        if (!dayChanged(original, day)) continue
        const result = await saveDay({
          date: day.date,
          working: day.working,
          address: day.address,
          step: day.step || 30,
          time_from: day.time_from,
          time_to: day.time_to,
          slots: changedSlots(original, day),
        })
        collected.push(...result.warnings)
      }
      setWarnings(collected)
      schedule.reload()
    } catch (reason) {
      const message = reason instanceof ApiError ? reason.message : 'Нет соединения, попробуйте позже'
      setSaveError(message)
      if (reason instanceof ApiError && reason.status === 409 && schedule.data) {
        setDays(schedule.data.days)
      }
    } finally {
      setSaving(false)
    }
  }

  if (schedule.loading && !schedule.data) return <Loading />
  if (schedule.error?.status === 401) return <Message text={schedule.error.message} />
  if (schedule.error && !schedule.data) {
    return <Message text={schedule.error.message} action="Повторить" onAction={schedule.reload} />
  }

  return (
    <>
      <WeekSwitcher label={week.label} onPrev={week.prev} onNext={week.next} />
      <SlotFilter value={filter} onChange={setFilter} />
      {days
        .filter((day) => filter === 'all' || day.slots.some((slot) => slotMatches(slot, filter)))
        .map((day) => (
        <DayCard
          key={day.date}
          day={day}
          addresses={schedule.data?.addresses ?? []}
          notice={notices[day.date]}
          filter={filter}
          onChange={updateDay}
          onToggle={(time) => toggle(day.date, time)}
          onLunch={() => lunch(day.date)}
        />
      ))}
      {warnings.length > 0 && <Message text={warnings.join(' ')} />}
      {saveError && <Message text={saveError} action="Повторить" onAction={() => void save()} />}
      <button type="button" className={`primary ${styles.save}`} disabled={!dirty || saving} onClick={() => void save()}>
        {saving ? 'Сохраняем…' : 'Сохранить'}
      </button>
    </>
  )
}

function dayChanged(original: DaySchedule | undefined, day: DaySchedule) {
  if (!original) return true
  if (original.working !== day.working) return true
  if (!day.working) return original.working
  if (original.address !== day.address || original.step !== day.step) return true
  if (original.time_from !== day.time_from || original.time_to !== day.time_to) return true
  return changedSlots(original, day).length > 0
}

function changedSlots(original: DaySchedule | undefined, day: DaySchedule) {
  const source = new Map((original?.slots ?? []).map((slot) => [slot.time, slot]))
  return day.slots
    .filter((slot) => slot.state !== 'busy')
    .filter((slot) => closed(source.get(slot.time)) !== closed(slot))
    .map((slot) => ({ time: slot.time, available: slot.state !== 'unavailable' }))
}

function closed(slot: Slot | undefined) {
  return slot?.state === 'unavailable'
}
