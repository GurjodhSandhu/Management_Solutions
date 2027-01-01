import { useRef } from 'react'

// Radix only returns focus to a DialogTrigger. Our panels are opened from ordinary buttons,
// so we remember the opener ourselves and focus it again when the panel closes.
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null)

  return {
    remember() {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    },
    // Pass to <SheetContent onCloseAutoFocus={...}>
    onCloseAutoFocus(event: Event) {
      event.preventDefault()
      if (opener.current?.isConnected) opener.current.focus()
    },
  }
}