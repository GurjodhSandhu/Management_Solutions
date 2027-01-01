import type { ReactNode } from 'react'
import { TableCell, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

type TableStateRowProps = {
  colSpan: number // how many columns the table has
  variant: 'loading' | 'empty' | 'error'
  children: ReactNode
}

export default function TableStateRow({ colSpan, variant, children }: TableStateRowProps) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell
        colSpan={colSpan}
        className={cn(
          'py-10 text-center whitespace-normal',
          variant === 'error' ? 'text-destructive' : 'text-muted-foreground',
        )}
      >
        {/* the role goes on an inner div so the cell keeps its table semantics */}
        <div role={variant === 'error' ? 'alert' : 'status'}>{children}</div>
      </TableCell>
    </TableRow>
  )
}