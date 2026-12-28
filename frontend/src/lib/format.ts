export function formatDateTime(value: string | null): string {
  if (!value) return '-'
  return new Date(value).toLocaleString()
}

const shortDateTime = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

// "Dec 16, 07:00" in the viewer's time zone, or null when there is no value.
export function formatShortDateTime(value: string | null): string | null {
  if (!value) return null
  return shortDateTime.format(new Date(value))
}

const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })

// "$450.00", or null for a missing or zero amount.
export function formatMoney(value: string | null): string | null {
  if (value == null) return null
  const amount = Number(value)
  return Number.isNaN(amount) || amount === 0 ? null : money.format(amount)
}