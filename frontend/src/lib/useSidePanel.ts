import { useState } from 'react'
import { useReturnFocus } from './useReturnFocus'

// State for a slide-in panel that either adds a new item (target = null)
// or edits an existing one (target = that item).
export function useSidePanel<T>() {
  const [open, setOpen] = useState(false)
  // Stays set while the panel slides out, so its content doesn't blank mid-animation.
  const [target, setTarget] = useState<T | null>(null)
  // Bumped on every opening. Put it in the form's `key` so each opening starts fresh.
  const [openCount, setOpenCount] = useState(0)
  const returnFocus = useReturnFocus()

  function openAdd() {
    returnFocus.remember()
    setTarget(null)
    setOpenCount((c) => c + 1)
    setOpen(true)
  }

  function openEdit(item: T) {
    returnFocus.remember()
    setTarget(item)
    setOpenCount((c) => c + 1)
    setOpen(true)
  }

  function close() {
    setOpen(false)
  }

  return { open, setOpen, target, openCount, openAdd, openEdit, close, onCloseAutoFocus: returnFocus.onCloseAutoFocus }
}