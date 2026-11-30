export type SlotState = 'free' | 'busy' | 'unavailable' | 'empty'

export interface Slot {
  time: string
  state: SlotState
  inspection_id?: string
  client?: string
  confirmed?: boolean
  cancelled?: boolean
  reason?: string
}

export interface DaySchedule {
  date: string
  working: boolean
  address: string
  step: number
  time_from: string
  time_to: string
  slots: Slot[]
}

export interface Expert {
  id: string
  name: string
}

export interface ScheduleResponse {
  date_from: string
  date_to: string
  expert?: Expert
  addresses: string[]
  days: DaySchedule[]
}

export interface InspectionDocument {
  id: string
  name: string
  url: string
}

export interface Inspection {
  inspection_id: string
  date: string
  time: string
  address: string
  client: { name: string; phone: string; policy: string }
  vehicle: { vin: string; plate: string }
  status: string
  confirmed_by_expert: boolean
  cancelled?: boolean
  comment: string
  documents: InspectionDocument[]
  expert?: Expert
}

export interface ApiErrorBody {
  error?: string
  message?: string
}
