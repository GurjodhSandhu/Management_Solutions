import { useState } from 'react'
import { Plus } from 'lucide-react'
import FilterTabs from '@/components/FilterTabs'
import PageHeader from '@/components/PageHeader'
import PaginationBar from '@/components/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { PAGE_SIZE } from '@/lib/pagination'
import { cn } from '@/lib/utils'
import TruckTable from '../features/trucks/components/TruckTable'
import TruckInputForm from '../features/trucks/components/TruckInputForm'
import TruckUpdateForm from '../features/trucks/components/TruckUpdateForm'
import { useTrucks, useDeleteTruck } from '../features/trucks/hooks'
import type { Truck, TruckStatus } from '../features/trucks/types.ts'

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'AV', label: 'Available' },
  { value: 'UNAV', label: 'Unavailable' },
  { value: 'IR', label: 'In repair' },
  { value: 'OOS', label: 'Out of service' },
]

function TruckPage() {
  const [status, setStatus] = useState<TruckStatus | ''>('')
  const [page, setPage] = useState(1)

  // The side panel. `open` shows or hides it; `target` remembers what it shows so the
  // content doesn't vanish while it slides out; `openCount` gives each opening a fresh form.
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState<'create' | number>('create')
  const [openCount, setOpenCount] = useState(0)

  const { data, isLoading, isPlaceholderData, error } = useTrucks({
    status: status || undefined,
    page,
  })
  const deleteTruck = useDeleteTruck()

  const editingTruck =
    typeof target === 'number' ? (data?.results.find((truck) => truck.id === target) ?? null) : null
  const formKey = `${target}-${openCount}`
  const pageCount = data ? Math.ceil(data.count / PAGE_SIZE) : 1
  const activeLabel = STATUS_TABS.find((tab) => tab.value === status)?.label

  function openPanel(next: 'create' | number) {
    setTarget(next)
    setOpenCount((count) => count + 1)
    setOpen(true)
  }

  function handleStatusChange(value: string) {
    setStatus(value as TruckStatus | '')
    setPage(1) // page 2 of a smaller result doesn't exist; the server would answer 404
  }

  function handleDelete(truck: Truck) {
    if (!window.confirm(`Delete truck ${truck.vin ?? truck.id}?`)) return
    deleteTruck.mutate(truck.id, {
      onSuccess: () => {
        // Deleting the only row on the last page would leave us on a page that no longer exists.
        if (page > 1 && data?.results.length === 1) setPage(page - 1)
      },
    })
  }

  return (
    <div>
      <PageHeader
        title="Trucks"
        description={
          data
            ? `${data.count} ${data.count === 1 ? 'truck' : 'trucks'}${status ? ` · ${activeLabel}` : ''}`
            : undefined
        }
        action={
          <Button onClick={() => openPanel('create')}>
            <Plus /> Add truck
          </Button>
        }
      />

      <div className="mb-4">
        <FilterTabs
          label="Filter trucks by status"
          options={STATUS_TABS}
          value={status}
          onChange={handleStatusChange}
        />
      </div>

      <Card className={cn('gap-0 py-0 transition-opacity', isPlaceholderData && 'opacity-60')}>
        <TruckTable
          trucks={data?.results ?? []}
          isLoading={isLoading}
          errorMessage={error?.message ?? null}
          onEdit={(truck) => openPanel(truck.id)}
          onDelete={handleDelete}
        />
        <PaginationBar page={page} pageCount={pageCount} onPageChange={setPage} />
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="sm:max-w-md">
          {target === 'create' ? (
            <>
              <SheetHeader>
                <SheetTitle>Add truck</SheetTitle>
                <SheetDescription>New trucks start as Available.</SheetDescription>
              </SheetHeader>
              <TruckInputForm key={formKey} onDone={() => setOpen(false)} />
            </>
          ) : (
            editingTruck && (
              <>
                <SheetHeader>
                  <SheetTitle>Edit truck</SheetTitle>
                  <SheetDescription>{editingTruck.vin}</SheetDescription>
                </SheetHeader>
                <TruckUpdateForm key={formKey} truck={editingTruck} onDone={() => setOpen(false)} />
              </>
            )
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default TruckPage