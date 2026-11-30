import type { DaySchedule } from '../../api/types'
import type { SlotFilterValue } from '../SlotFilter/SlotFilter'
import { formatDayTitle } from '../../utils/dates'
import { slotMatches } from '../../utils/slots'
import { SlotGrid } from '../SlotGrid/SlotGrid'
import styles from './DayCard.module.css'

interface Props {
  day: DaySchedule
  addresses: string[]
  notice?: string
  onChange: (day: DaySchedule) => void
  onToggle: (time: string) => void
  onLunch: () => void
  filter?: SlotFilterValue
}

export function DayCard({ day, addresses, notice, onChange, onToggle, onLunch, filter = 'all' }: Props) {
  const addressOptions = Array.from(new Set([day.address, ...addresses].filter(Boolean)))

  return (
    <section className={styles.card}>
      <header>
        <h2>{formatDayTitle(day.date)}</h2>
        <label className={styles.switch}>
          <input
            type="checkbox"
            checked={day.working}
            onChange={(event) => onChange({ ...day, working: event.target.checked })}
          />
          <span>{day.working ? 'Работаю' : 'Выходной'}</span>
        </label>
      </header>
      {day.working && (
        <>
          <div className={styles.fields}>
            <label>
              С
              <input
                type="time"
                value={day.time_from}
                onChange={(event) => onChange({ ...day, time_from: event.target.value })}
              />
            </label>
            <label>
              По
              <input
                type="time"
                value={day.time_to}
                onChange={(event) => onChange({ ...day, time_to: event.target.value })}
              />
            </label>
            <label>
              Шаг
              <select
                value={day.step || 30}
                onChange={(event) => onChange({ ...day, step: Number(event.target.value) })}
              >
                <option value={15}>15 мин</option>
                <option value={30}>30 мин</option>
              </select>
            </label>
          </div>
          <label className={styles.address}>
            Адрес приёма
            <input
              list={`addresses-${day.date}`}
              value={day.address}
              onChange={(event) => onChange({ ...day, address: event.target.value })}
            />
            <datalist id={`addresses-${day.date}`}>
              {addressOptions.map((address) => (
                <option key={address} value={address} />
              ))}
            </datalist>
          </label>
          {notice && <p className={styles.notice}>{notice}</p>}
          <SlotGrid slots={day.slots.filter((slot) => slotMatches(slot, filter))} mode="edit" onToggle={onToggle} />
          <button type="button" className="ghost" onClick={onLunch}>
            Обед
          </button>
        </>
      )}
    </section>
  )
}
