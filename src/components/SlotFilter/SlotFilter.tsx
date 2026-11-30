import styles from './SlotFilter.module.css'

export type SlotFilterValue = 'all' | 'unconfirmed' | 'cancelled'

const options: { id: SlotFilterValue; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'unconfirmed', label: 'Неподтверждённые' },
  { id: 'cancelled', label: 'Аннулированные' },
]

interface Props {
  value: SlotFilterValue
  onChange: (value: SlotFilterValue) => void
}

export function SlotFilter({ value, onChange }: Props) {
  return (
    <div className={styles.filters} role="tablist" aria-label="Фильтр слотов">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={value === option.id ? styles.active : ''}
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
