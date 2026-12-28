// pluralize(1, 'truck') -> "1 truck"     pluralize(14, 'truck') -> "14 trucks"
// For irregular plurals, pass the plural: pluralize(2, 'person', 'people') -> "2 people"
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}