// Column visibility by screen width, for use on both <TableHead> and <TableCell>.
// `showFrom.md` means: hidden on phones, shown from 768px up. Always apply the same
// helper to a column's header and its cells so they stay in step.
// (Full class names on purpose: Tailwind finds classes by scanning the source for them.)
export const showFrom = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
  xl: 'hidden xl:table-cell',
} as const