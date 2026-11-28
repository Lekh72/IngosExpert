import type { ApiErrorBody, Expert, Inspection, ScheduleResponse } from './types'
import { rememberExpert } from './expert'

const CACHE_MS = 45_000

let scheduleCache: { key: string; at: number; data: ScheduleResponse } | null = null

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function apiBase(): string {
  return (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '')
}

export function initDataValue(): string {
  return window.Telegram?.WebApp?.initData || import.meta.env.VITE_DEV_INIT_DATA || ''
}

function authHeaders(): HeadersInit {
  return {
    'X-Telegram-Init-Data': initDataValue(),
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let message = 'Не удалось загрузить. Повторить?'
  try {
    const body = (await response.json()) as ApiErrorBody
    if (body.message) message = body.message
  } catch {
    message = response.status === 401 ? 'Обратитесь к администратору для привязки' : message
  }
  return new ApiError(response.status, message)
}

export async function getSchedule(dateFrom: string, dateTo: string, force = false): Promise<ScheduleResponse> {
  const key = `${dateFrom}|${dateTo}`
  if (!force && scheduleCache && scheduleCache.key === key && Date.now() - scheduleCache.at < CACHE_MS) {
    return scheduleCache.data
  }
  const url = `${apiBase()}/expert/schedule?date_from=${dateFrom}&date_to=${dateTo}`
  const response = await fetch(url, { headers: authHeaders() })
  if (!response.ok) throw await parseError(response)
  const data = (await response.json()) as ScheduleResponse
  rememberExpert(data.expert)
  scheduleCache = { key, at: Date.now(), data }
  return data
}

export function dropScheduleCache() {
  scheduleCache = null
}

export async function saveDay(body: {
  date: string
  working: boolean
  address: string
  step: number
  time_from: string
  time_to: string
  slots: { time: string; available: boolean }[]
}): Promise<{ warnings: string[] }> {
  const response = await fetch(`${apiBase()}/expert/schedule/save`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw await parseError(response)
  dropScheduleCache()
  const data = (await response.json()) as { warnings?: string[] }
  return { warnings: data.warnings ?? [] }
}

export async function getInspection(id: string): Promise<Inspection> {
  const response = await fetch(`${apiBase()}/expert/inspection/${id}`, { headers: authHeaders() })
  if (!response.ok) throw await parseError(response)
  const inspection = (await response.json()) as Inspection
  rememberExpert(inspection.expert)
  return inspection
}

export async function confirmInspection(id: string): Promise<void> {
  const response = await fetch(`${apiBase()}/expert/inspection/${id}/confirm`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirmed: true }),
  })
  if (!response.ok) throw await parseError(response)
}

export function documentUrl(path: string): string {
  if (path.startsWith('http')) return path
  return `${apiBase()}${path.startsWith('/') ? path : `/${path}`}`
}
