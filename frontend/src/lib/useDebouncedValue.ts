import { useEffect, useState } from 'react'

// Returns `value`, but only after it has stopped changing for `delayMs`.
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(id) // a new keystroke cancels the pending update
  }, [value, delayMs])

  return debounced
}