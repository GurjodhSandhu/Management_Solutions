import { useState } from 'react'
import { toast } from 'sonner'
import {
  useCancelTrip,
  useCompleteTrip,
  useDeleteTrip,
  useIncompleteTrip,
  useStartTrip,
} from './hooks'
import type { Trip } from './types'

export type ActionKind = 'start' | 'complete' | 'incomplete' | 'cancel' | 'delete'

interface ActionConfig {
  title: string
  describe: (trip: Trip) => string
  confirmLabel: string
  dismissLabel?: string
  destructive: boolean
  success: (trip: Trip) => string
  failure: string
}

const route = (trip: Trip) => `Trip ${trip.id} (${trip.start} → ${trip.end})`

// One entry per action. Adding an action later = adding one entry here.
export const ACTIONS: Record<ActionKind, ActionConfig> = {
  start: {
    title: 'Start this trip?',
    describe: (trip) => `${route(trip)} will be marked In progress.`,
    confirmLabel: 'Start trip',
    destructive: false,
    success: (trip) => `Trip ${trip.id} started`,
    failure: 'Could not start trip',
  },
  complete: {
    title: 'Complete this trip?',
    describe: (trip) => `${route(trip)} will be marked Completed. This can't be undone.`,
    confirmLabel: 'Complete trip',
    destructive: false,
    success: (trip) => `Trip ${trip.id} completed`,
    failure: 'Could not complete trip',
  },
  incomplete: {
    title: 'Mark this trip incomplete?',
    describe: (trip) => `${route(trip)} will be marked Incomplete. This can't be undone.`,
    confirmLabel: 'Mark incomplete',
    destructive: true,
    success: (trip) => `Trip ${trip.id} marked incomplete`,
    failure: 'Could not mark trip incomplete',
  },
  cancel: {
    title: 'Cancel this trip?',
    describe: (trip) => `${route(trip)} will be canceled. This can't be undone.`,
    confirmLabel: 'Cancel trip',
    dismissLabel: 'Keep trip',
    destructive: true,
    success: (trip) => `Trip ${trip.id} canceled`,
    failure: 'Could not cancel trip',
  },
  delete: {
    title: 'Delete this trip?',
    describe: (trip) => `${route(trip)} will be permanently removed. This can't be undone.`,
    confirmLabel: 'Delete trip',
    destructive: true,
    success: (trip) => `Trip ${trip.id} deleted`,
    failure: 'Could not delete trip',
  },
}

/**
 * The confirm-then-act flow shared by the trips list and the trip page.
 *
 *   const actions = useTripActions((kind, trip) => { ...after it worked... })
 *   <Button onClick={() => actions.request('start', trip)} />
 *   <ConfirmDialog {...actions.dialogProps} />
 *
 * `pending` stays set while the dialog fades out so its text doesn't go blank;
 * `confirmOpen` controls visibility.
 */
export function useTripActions(onDone?: (kind: ActionKind, trip: Trip) => void) {
  const [pending, setPending] = useState<{ kind: ActionKind; trip: Trip } | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const mutations = {
    start: useStartTrip(),
    complete: useCompleteTrip(),
    incomplete: useIncompleteTrip(),
    cancel: useCancelTrip(),
    delete: useDeleteTrip(),
  }

  function request(kind: ActionKind, trip: Trip) {
    setPending({ kind, trip })
    setConfirmOpen(true)
  }

  function confirm() {
    if (!pending) return
    const { kind, trip } = pending
    const config = ACTIONS[kind]

    mutations[kind].mutate(trip.id, {
      onSuccess: () => {
        toast.success(config.success(trip))
        setConfirmOpen(false)
        onDone?.(kind, trip)
      },
      onError: (err) => {
        setConfirmOpen(false)
        toast.error(config.failure, { description: err.message })
      },
    })
  }

  const config = pending ? ACTIONS[pending.kind] : null

  // Spread these onto <ConfirmDialog />.
  const dialogProps = {
    open: confirmOpen,
    onOpenChange: setConfirmOpen,
    title: config?.title ?? '',
    description: pending && config ? config.describe(pending.trip) : '',
    confirmLabel: config?.confirmLabel,
    cancelLabel: config?.dismissLabel,
    destructive: config?.destructive,
    pending: pending ? mutations[pending.kind].isPending : false,
    onConfirm: confirm,
  }

  return { request, dialogProps }
}