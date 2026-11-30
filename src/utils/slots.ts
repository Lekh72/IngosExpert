import type { Slot } from '../api/types'
import type { SlotFilterValue } from '../components/SlotFilter/SlotFilter'

export function slotMatches(slot: Slot, filter: SlotFilterValue) {
  if (filter === 'unconfirmed') return slot.state === 'busy' && !slot.confirmed && !slot.cancelled
  if (filter === 'cancelled') return slot.state === 'busy' && slot.cancelled === true
  return true
}
