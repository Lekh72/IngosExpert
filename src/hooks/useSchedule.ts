import { useCallback, useEffect, useState } from 'react'
import { ApiError, dropScheduleCache, getSchedule } from '../api/client'
import type { ScheduleResponse } from '../api/types'
import { formatIso, startOfWeek, weekLabel } from '../utils/dates'

export function useWeek() {
  const [from, setFrom] = useState(() => startOfWeek())
  return {
    from,
    label: weekLabel(from),
    dateFrom: formatIso(from),
    dateTo: formatIso(from.add(6, 'day')),
    prev: () => setFrom((value) => value.subtract(7, 'day')),
    next: () => setFrom((value) => value.add(7, 'day')),
  }
}

export function useSchedule(dateFrom: string, dateTo: string) {
  const [data, setData] = useState<ScheduleResponse | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)

  const reload = useCallback(() => {
    dropScheduleCache()
    setAttempt((value) => value + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    getSchedule(dateFrom, dateTo)
      .then((schedule) => {
        if (!cancelled) setData(schedule)
      })
      .catch((reason: unknown) => {
        if (cancelled) return
        if (reason instanceof ApiError) setError(reason)
        else setError(new ApiError(0, 'Нет соединения, попробуйте позже'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [dateFrom, dateTo, attempt])

  return { data, error, loading, reload }
}
