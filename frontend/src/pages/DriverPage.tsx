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
import { cn } from '@/lib/utils'
import DriverTable from '../features/drivers/components/DriverTable'
import DriverInputForm from '../features/drivers/components/DriverInputForm'
import DriverUpdateForm from '../features/drivers/components/DriverUpdateForm'
import { useDrivers, useDeleteDriver } from '../features/drivers/hooks'
import type { Driver, DriverStatus } from '../features/drivers/types.ts'

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'av', label: 'Available' },
  { value: 'ua', label: 'Unavailable' },
]

function DriverPage() {
  const [status, setStatus] = useState<DriverStatus | ''>('')
  const [page, setPage] = useState(1)

  // Side panel: `open` shows it, `target` remembers what it shows (so it doesn't blank while
  // sliding out), `openCount` gives each opening a fresh form.
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState<'create' | number>('create')
  const [openCount, setOpenCount] = useState(0)

  // Delete confirmation: same idea, `deleteTarget` stays set while the dialog fades out.
  const [deleteTarget, setDeleteTarget] = useState<Driver | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { data, isLoading, isPlaceholderData, error } = useDrivers({
    status: status || undefined,
    page,
  })
  const deleteDriver = useDeleteDriver()

  const editingDriver =
    typeof target === 'number' ? (data?.results.find((driver) => driver.id === target) ?? null) : null
  const formKey = `${target}-${openCount}`
  const pageCount = data ? Math.ceil(data.count / PAGE_SIZE) : 1
  const activeLabel = STATUS_TABS.find((tab) => tab.value === status)?.label

  function openPanel(next: 'create' | number) {
    setTarget(next)
    setOpenCount((count) => count + 1)
    setOpen(true)
  }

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
          data
            ? `${data.count} ${data.count === 1 ? 'driver' : 'drivers'}${status ? ` · ${activeLabel}` : ''}`
            : undefined
        }
        action={
          <Button onClick={() => openPanel('create')}>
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
          onEdit={(driver) => openPanel(driver.id)}
          onDelete={requestDelete}
        />
        <PaginationBar page={page} pageCount={pageCount} onPageChange={setPage} />
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="sm:max-w-md">
          {target === 'create' ? (
            <>
              <SheetHeader>
                <SheetTitle>Add driver</SheetTitle>
                <SheetDescription>New drivers start as Available.</SheetDescription>
              </SheetHeader>
              <DriverInputForm key={formKey} onDone={() => setOpen(false)} />
            </>
          ) : (
            editingDriver && (
              <>
                <SheetHeader>
                  <SheetTitle>Edit driver</SheetTitle>
                  <SheetDescription>{editingDriver.driver_name}</SheetDescription>
                </SheetHeader>
                <DriverUpdateForm key={formKey} driver={editingDriver} onDone={() => setOpen(false)} />
              </>
            )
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