import type { Slot, SlotState } from '../../api/types'
import styles from './SlotGrid.module.css'

interface Props {
  slots: Slot[]
  mode: 'edit' | 'view'
  onToggle?: (time: string) => void
  onOpen?: (slot: Slot) => void
}

const labels: Record<SlotState, string> = {
  free: 'Свободен',
  busy: 'Занят',
  unavailable: 'Недоступен',
  empty: 'Нет слота',
}

export function SlotGrid({ slots, mode, onToggle, onOpen }: Props) {
  if (slots.length === 0) {
    return <p className={styles.empty}>Слоты не заданы</p>
  }

  return (
    <div className={styles.grid}>
      {slots.map((slot) => {
        const busy = slot.state === 'busy'
        const tone = slot.cancelled ? styles.cancelled : busy && !slot.confirmed ? styles.unconfirmed : slot.confirmed ? styles.confirmed : ''
        const caption = slot.client || (slot.cancelled ? 'Аннулирован' : slot.confirmed ? 'Подтверждён' : 'Не подтверждён')
        const title = busy
          ? `${slot.client || labels.busy}${slot.cancelled ? ', аннулирован' : slot.confirmed ? ', подтверждён' : ', не подтверждён'}`
          : labels[slot.state]
        return (
          <button
            key={slot.time}
            type="button"
            className={`${styles.slot} ${styles[slot.state]} ${tone}`}
            title={title}
            onClick={() => {
              if (mode === 'view') {
                if (busy) onOpen?.(slot)
                return
              }
              onToggle?.(slot.time)
            }}
          >
            <span>{slot.time}</span>
            {busy && <small>{caption}</small>}
          </button>
        )
      })}
    </div>
  )
}
