import styles from './ScreenState.module.css'

export function Loading() {
  return (
    <div className={styles.box} aria-busy="true">
      <div className={styles.skeleton} />
      <div className={styles.skeleton} />
      <div className={styles.skeleton} />
    </div>
  )
}

export function Message({ text, action, onAction }: { text: string; action?: string; onAction?: () => void }) {
  return (
    <div className={styles.box}>
      <p>{text}</p>
      {action && onAction && (
        <button type="button" className="primary" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  )
}
