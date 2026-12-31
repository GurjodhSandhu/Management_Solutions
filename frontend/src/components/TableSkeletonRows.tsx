import { Skeleton } from '@/components/ui/skeleton'
import { TableCell, TableRow } from '@/components/ui/table'

type TableSkeletonRowsProps = {
  columns: number
  rows?: number
  // One optional class per column (e.g. showFrom.md) so skeleton cells hide the same
  // columns the real table hides on small screens.
  columnClasses?: (string | undefined)[]
}

// Different widths per column so it looks like real data, not a grid of identical bars.
const WIDTHS = ['w-32', 'w-24', 'w-20', 'w-28', 'w-16']

export default function TableSkeletonRows({ columns, rows = 5, columnClasses }: TableSkeletonRowsProps) {
  return (
    <>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <TableRow key={rowIndex} className="hover:bg-transparent">
          {Array.from({ length: columns }, (_, colIndex) => (
            <TableCell key={colIndex} className={columnClasses?.[colIndex]}>
              <Skeleton className={`h-4 ${WIDTHS[colIndex % WIDTHS.length]}`} />
              {rowIndex === 0 && colIndex === 0 && <span className="sr-only">Loading…</span>}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}