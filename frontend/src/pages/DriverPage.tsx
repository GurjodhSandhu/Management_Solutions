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
import DriverTable from '../features/drivers/components/DriverTable'
import DriverInputForm from '../features/drivers/components/DriverInputForm'
import DriverUpdateForm from '../features/drivers/components/DriverUpdateForm'
import { useDrivers, useDeleteDriver } from '../features/drivers/hooks'
import type { Driver, DriverStatus } from '../features/drivers/types.ts'
import { pluralize } from '@/lib/pluralize'
import { usePageTitle } from '@/lib/usePageTitle'
const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'av', label: 'Available' },
  { value: 'ua', label: 'Unavailable' },
]

function DriverPage() {
  usePageTitle('Drivers')
  const [status, setStatus] = useState<DriverStatus | ''>('')
  const [page, setPage] = useState(1)

  // Side panel: panel.target is the driver being edited, or null when adding.
  const panel = useSidePanel<Driver>()

  // Delete confirmation: `deleteTarget` stays set while the dialog fades out.
  const [deleteTarget, setDeleteTarget] = useState<Driver | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { data, isLoading, isPlaceholderData, error } = useDrivers({
    status: status || undefined,
    page,
  })
  const deleteDriver = useDeleteDriver()

  const pageCount = data ? Math.ceil(data.count / PAGE_SIZE) : 1
  const activeLabel = STATUS_TABS.find((tab) => tab.value === status)?.label

  function handleStatusChange(value: string) {
    setStatus(value as DriverStatus | '')
    setPage(1) // page 2 of a smaller result doesn't exist; the server would answer 404
  }

  function requestDelete(driver: Driver) {
    setDeleteTarget(driver)
    setConfirmOpen(true)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteDriver.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`${deleteTarget.driver_name} deleted`)
        setConfirmOpen(false)
        // Deleting the only row on the last page would leave us on a page that no longer exists.
        if (page > 1 && data?.results.length === 1) setPage(page - 1)
      },
      onError: (err) => {
        setConfirmOpen(false)
        toast.error('Could not delete driver', { description: err.message })
      },
    })
  }

  return (
    <div>
      <PageHeader
        title="Drivers"
        description={
          data ? `${pluralize(data.count, 'driver')}${status ? ` · ${activeLabel}` : ''}` : undefined
        }
        action={
          <Button onClick={panel.openAdd}>
            <Plus /> Add driver
          </Button>
        }
      />

      <div className="mb-4">
        <FilterTabs
          label="Filter drivers by status"
          options={STATUS_TABS}
          value={status}
          onChange={handleStatusChange}
        />
      </div>

      <Card className={cn('gap-0 py-0 transition-opacity', isPlaceholderData && 'opacity-60')}>
        <DriverTable
          drivers={data?.results ?? []}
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
                <SheetTitle>Edit driver</SheetTitle>
                <SheetDescription>{panel.target.driver_name}</SheetDescription>
              </SheetHeader>
              <DriverUpdateForm
                key={`edit-${panel.target.id}-${panel.openCount}`}
                driver={panel.target}
                onDone={panel.close}
              />
            </>
          ) : (
            <>
              <SheetHeader>
                <SheetTitle>Add driver</SheetTitle>
                <SheetDescription>New drivers start as Available.</SheetDescription>
              </SheetHeader>
              <DriverInputForm key={`new-${panel.openCount}`} onDone={panel.close} />
            </>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this driver?"
        description={`${deleteTarget?.driver_name ?? 'This driver'} will be permanently removed. This can't be undone.`}
        confirmLabel="Delete driver"
        destructive
        pending={deleteDriver.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

export default DriverPage