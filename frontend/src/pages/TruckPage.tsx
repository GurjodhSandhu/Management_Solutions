import { useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import ConfirmDialog from '@/components/ConfirmDialog'
import FilterTabs from '@/components/FilterTabs'
import PageHeader from '@/components/PageHeader'
import PaginationBar from '@/components/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { PAGE_SIZE } from '@/lib/pagination'
import { useSidePanel } from '@/lib/useSidePanel'
import { cn } from '@/lib/utils'
import { pluralize } from '@/lib/pluralize'
import TruckTable from '../features/trucks/components/TruckTable'
import TruckInputForm from '../features/trucks/components/TruckInputForm'
import TruckUpdateForm from '../features/trucks/components/TruckUpdateForm'
import { useTrucks, useDeleteTruck } from '../features/trucks/hooks'
import type { Truck, TruckStatus } from '../features/trucks/types.ts'
import { usePageTitle } from '@/lib/usePageTitle'
const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'AV', label: 'Available' },
  { value: 'UNAV', label: 'Unavailable' },
  { value: 'IR', label: 'In repair' },
  { value: 'OOS', label: 'Out of service' },
]

function TruckPage() {
  usePageTitle('Trucks')
  const [status, setStatus] = useState<TruckStatus | ''>('')
  const [page, setPage] = useState(1)

  // The delete confirmation. `deleteTarget` stays set while the dialog fades out,
  // so its text doesn't go blank; `confirmOpen` controls visibility.
  const [deleteTarget, setDeleteTarget] = useState<Truck | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  // The side panel: panel.target is the truck being edited, or null when adding.
  const panel = useSidePanel<Truck>()

  const { data, isLoading, isPlaceholderData, error } = useTrucks({
    status: status || undefined,
    page,
  })
  const deleteTruck = useDeleteTruck()

  const pageCount = data ? Math.ceil(data.count / PAGE_SIZE) : 1
  const activeLabel = STATUS_TABS.find((tab) => tab.value === status)?.label

  function handleStatusChange(value: string) {
    setStatus(value as TruckStatus | '')
    setPage(1) // page 2 of a smaller result doesn't exist; the server would answer 404
  }

  function requestDelete(truck: Truck) {
    setDeleteTarget(truck)
    setConfirmOpen(true)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteTruck.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`Truck ${deleteTarget.vin} deleted`)
        setConfirmOpen(false)
        // Deleting the only row on the last page would leave us on a page that no longer exists.
        if (page > 1 && data?.results.length === 1) setPage(page - 1)
      },
      onError: (error) => {
        setConfirmOpen(false)
        toast.error('Could not delete truck', { description: error.message })
      },
    })
  }

  return (
    <div>
      <PageHeader
        title="Trucks"
        description={
          data ? `${pluralize(data.count, 'truck')}${status ? ` · ${activeLabel}` : ''}` : undefined
        }
        action={
          <Button onClick={panel.openAdd}>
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
          onEdit={panel.openEdit}
          onDelete={requestDelete}
        />
        <PaginationBar page={page} pageCount={pageCount} onPageChange={setPage} />
      </Card>

      <Sheet open={panel.open} onOpenChange={panel.setOpen}>
        <SheetContent className="sm:max-w-md">
          {panel.target ? (
            <>
              <SheetHeader>
                <SheetTitle>Edit truck</SheetTitle>
                <SheetDescription>{panel.target.vin}</SheetDescription>
              </SheetHeader>
              <TruckUpdateForm
                key={`edit-${panel.target.id}-${panel.openCount}`}
                truck={panel.target}
                onDone={panel.close}
              />
            </>
          ) : (
            <>
              <SheetHeader>
                <SheetTitle>Add truck</SheetTitle>
                <SheetDescription>New trucks start as Available.</SheetDescription>
              </SheetHeader>
              <TruckInputForm key={`new-${panel.openCount}`} onDone={panel.close} />
            </>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this truck?"
        description={`Truck ${deleteTarget?.vin ?? ''} will be permanently removed. This can't be undone.`}
        confirmLabel="Delete truck"
        destructive
        pending={deleteTruck.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

export default TruckPage