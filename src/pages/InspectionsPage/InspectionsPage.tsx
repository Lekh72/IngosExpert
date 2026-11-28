import { useNavigate } from 'react-router-dom'
import { formatDayTitle } from '../../utils/dates'
import { SlotGrid } from '../../components/SlotGrid/SlotGrid'
import { Loading, Message } from '../../components/ScreenState/ScreenState'
import { WeekSwitcher } from '../../components/WeekSwitcher/WeekSwitcher'
import { useSchedule, useWeek } from '../../hooks/useSchedule'
import styles from './InspectionsPage.module.css'

export function InspectionsPage() {
  const week = useWeek()
  const schedule = useSchedule(week.dateFrom, week.dateTo)
  const navigate = useNavigate()
  const busyCount = schedule.data?.days.reduce((count, day) => count + day.slots.filter((slot) => slot.state === 'busy').length, 0) ?? 0

  if (schedule.loading && !schedule.data) return <Loading />
  if (schedule.error?.status === 401) return <Message text="Обратитесь к администратору для привязки" />
  if (schedule.error && !schedule.data) {
    return <Message text={schedule.error.message} action="Повторить" onAction={schedule.reload} />
  }

  return (
    <>
      <WeekSwitcher label={week.label} onPrev={week.prev} onNext={week.next} />
      {busyCount === 0 && <Message text="На выбранный период осмотров нет" />}
      {schedule.data?.days.filter((day) => day.working).map((day) => (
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
