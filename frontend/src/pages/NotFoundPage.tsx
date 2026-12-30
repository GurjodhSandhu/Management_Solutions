import { Link } from 'react-router'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/lib/usePageTitle'

export default function NotFoundPage() {
    usePageTitle('Page not found')
  return (
    <div>
      <PageHeader title="Page not found" description="That address doesn't match anything in Fleet Manager." />
      <Button asChild>
        <Link to="/">Back to dashboard</Link>
      </Button>
    </div>
  )
}