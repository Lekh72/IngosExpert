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
        const title = busy ? `${slot.client || labels.busy}${slot.confirmed ? ', подтверждён' : ''}` : labels[slot.state]
        return (
          <button
            key={slot.time}
            type="button"
            className={`${styles.slot} ${styles[slot.state]} ${slot.confirmed ? styles.confirmed : ''}`}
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
            {busy && <small>{slot.confirmed ? 'Подтверждён' : slot.client || 'Занят'}</small>}
          </button>
        )
      })}
    </div>
  )
}
