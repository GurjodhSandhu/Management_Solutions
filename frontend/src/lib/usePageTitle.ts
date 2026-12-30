import { useEffect } from 'react'

// Sets the browser tab title, e.g. "Trucks · Fleet Manager". Screen readers announce it
// when you move between pages, and it's what shows in tabs and history.
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Fleet Manager`
  }, [title])
}