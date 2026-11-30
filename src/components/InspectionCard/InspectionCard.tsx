import type { Inspection } from '../../api/types'
import { documentUrl } from '../../api/client'
import styles from './InspectionCard.module.css'

interface Props {
  inspection: Inspection
  pending: boolean
  onConfirm: () => void
  onBack: () => void
  onOpenDocument: (url: string) => void
}

export function InspectionCard({ inspection, pending, onConfirm, onBack, onOpenDocument }: Props) {
  const phone = inspection.client.phone
  return (
    <article className={styles.card}>
      <button type="button" className={styles.back} onClick={onBack}>
        Назад
      </button>
      <h2>
        {inspection.date} · {inspection.time}
      </h2>
      <p>{inspection.address || 'Адрес не указан'}</p>
      <section>
        <h3>Клиент</h3>
        <p>{inspection.client.name || '—'}</p>
        {phone ? (
          <a className={styles.call} href={`tel:${phone}`}>
            Позвонить {phone}
          </a>
        ) : (
          <p>Телефон не указан</p>
        )}
        <p>Полис: {inspection.client.policy || '—'}</p>
      </section>
      <section>
        <h3>ТС</h3>
        <p>VIN: {inspection.vehicle.vin || '—'}</p>
        <p>Госномер: {inspection.vehicle.plate || '—'}</p>
      </section>
      <p>
        Статус: {inspection.status}
        {inspection.cancelled ? ' · аннулирован' : inspection.confirmed_by_expert ? ' · подтверждён' : ' · не подтверждён'}
      </p>
      {inspection.comment && <p>{inspection.comment}</p>}
      <button type="button" className="primary" disabled={inspection.cancelled || inspection.confirmed_by_expert || pending} onClick={onConfirm}>
        {inspection.cancelled ? 'Аннулирован' : inspection.confirmed_by_expert ? 'Подтверждён' : pending ? 'Сохраняем…' : 'Подтвердить слот'}
      </button>
      <section>
        <h3>Документы</h3>
        <ul>
          {inspection.documents.map((document) => (
            <li key={document.id}>
              <button type="button" onClick={() => onOpenDocument(documentUrl(document.url))}>
                {document.name}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
