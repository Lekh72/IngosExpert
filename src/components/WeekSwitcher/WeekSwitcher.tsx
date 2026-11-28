import styles from './WeekSwitcher.module.css'

interface Props {
  label: string
  onPrev: () => void
  onNext: () => void
}

export function WeekSwitcher({ label, onPrev, onNext }: Props) {
  return (
    <div className={styles.bar}>
      <button type="button" onClick={onPrev} aria-label="Предыдущая неделя">
        ‹
      </button>
      <span>{label}</span>
      <button type="button" onClick={onNext} aria-label="Следующая неделя">
        ›
      </button>
    </div>
  )
}
