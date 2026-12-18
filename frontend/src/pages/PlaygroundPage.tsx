const cards = [
  { title: 'Active trips', value: '4', note: 'in progress now' },
  { title: 'Planned trips', value: '7', note: '3 still need a driver or truck' },
  { title: 'Trucks available', value: '9', note: 'of 14 · 1 in repair' },

]

export default function PlaygroundPage() {

  return (

      <div className="flex flex-col gap-4 p-4">
        <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3">
  <div className="rounded-lg border border-border bg-card p-4">
    <p className="text-xs text-muted-foreground">Active trips</p>
    <p className="font-heading text-3xl font-bold tabular-nums">4</p>
    <p className="text-xs text-muted-foreground">in progress now</p>
  </div>
</div>
  <h1>Trips</h1>
  <h2>Add a Driver</h2>
  <p>Body text, 14px. Assign a driver and truck before the trip departs.</p>
  <p className="text-xs text-muted-foreground">Caption: last updated 2 minutes ago</p>
  <p className="font-heading text-3xl font-bold tabular-nums">1,284</p>

  <table className="text-sm">
    <thead>
      <tr className="text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <th className="p-2">Truck</th>
        <th className="p-2 text-right">Miles</th>
      </tr>
    </thead>
    <tbody>
      <tr><td className="p-2">Volvo VNL</td><td className="p-2 text-right tabular-nums">1,111</td></tr>
      <tr><td className="p-2">Kenworth T680</td><td className="p-2 text-right tabular-nums">8,888</td></tr>
    </tbody>
  </table>
</div>
  )
}
