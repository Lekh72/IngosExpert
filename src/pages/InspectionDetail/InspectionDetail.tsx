import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError, confirmInspection, getInspection } from '../../api/client'
import type { Inspection } from '../../api/types'
import { InspectionCard } from '../../components/InspectionCard/InspectionCard'
import { Loading, Message } from '../../components/ScreenState/ScreenState'
import { useTelegram } from '../../hooks/useTelegram'

export function InspectionDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const telegram = useTelegram()
  const [inspection, setInspection] = useState<Inspection | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    getInspection(id)
      .then((value) => {
        if (!cancelled) setInspection(value)
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof ApiError ? reason : new ApiError(0, 'Нет соединения, попробуйте позже'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, attempt])

  async function confirm() {
    setPending(true)
    try {
      await confirmInspection(id)
      setInspection((current) => (current ? { ...current, confirmed_by_expert: true } : current))
    } catch (reason) {
      setError(reason instanceof ApiError ? reason : new ApiError(0, 'Нет соединения, попробуйте позже'))
    } finally {
      setPending(false)
    }
  }

  if (loading) return <Loading />
  if (error?.status === 401) return <Message text="Обратитесь к администратору для привязки" />
  if (error || !inspection) {
    return <Message text={error?.message || 'Осмотр не найден'} action="Повторить" onAction={() => setAttempt((value) => value + 1)} />
  }

  return (
    <InspectionCard
      inspection={inspection}
      pending={pending}
      onConfirm={() => void confirm()}
      onBack={() => navigate('/inspections')}
      onOpenDocument={telegram.openLink}
    />
  )
}
