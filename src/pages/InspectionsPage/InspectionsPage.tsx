import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatDayTitle } from '../../utils/dates'
import { slotMatches } from '../../utils/slots'
import { SlotFilter, type SlotFilterValue } from '../../components/SlotFilter/SlotFilter'
import { SlotGrid } from '../../components/SlotGrid/SlotGrid'
import { Loading, Message } from '../../components/ScreenState/ScreenState'
import { WeekSwitcher } from '../../components/WeekSwitcher/WeekSwitcher'
import { useSchedule, useWeek } from '../../hooks/useSchedule'
import styles from './InspectionsPage.module.css'

export function InspectionsPage() {
  const week = useWeek()
  const schedule = useSchedule(week.dateFrom, week.dateTo)
  const navigate = useNavigate()
  const [filter, setFilter] = useState<SlotFilterValue>('all')
  const visibleDays = schedule.data?.days
    .map((day) => ({ ...day, slots: day.slots.filter((slot) => slot.state === 'busy' && slotMatches(slot, filter)) }))
    .filter((day) => day.slots.length > 0) ?? []

  if (schedule.loading && !schedule.data) return <Loading />
  if (schedule.error?.status === 401) return <Message text={schedule.error.message} />
  if (schedule.error && !schedule.data) {
    return <Message text={schedule.error.message} action="Повторить" onAction={schedule.reload} />
  }

  return (
    <>
      <WeekSwitcher label={week.label} onPrev={week.prev} onNext={week.next} />
      <SlotFilter value={filter} onChange={setFilter} />
      {visibleDays.length === 0 && <Message text={filter === 'all' ? 'На выбранный период осмотров нет' : 'Таких осмотров нет'} />}
      {visibleDays.map((day) => (
        <section key={day.date} className={styles.day}>
          <h2>{formatDayTitle(day.date)}</h2>
          <SlotGrid
            slots={day.slots}
            mode="view"
            onOpen={(slot) => slot.inspection_id && navigate(`/inspection/${slot.inspection_id}`)}
          />
        </section>
      ))}
    </>
  )
}
