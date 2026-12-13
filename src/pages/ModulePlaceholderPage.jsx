import { useLocation } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'

export default function ModulePlaceholderPage() {
  const location = useLocation()
  const title = location.pathname.split('/').filter(Boolean).pop()
  const label = title
    ? title.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    : 'Module'

  return (
    <>
      <PageHeader eyebrow="Assigned workspace" title={label} />
      <EmptyState
        title="This module is ready for implementation"
        description="The access path is available, but no demo records have been added for this phase."
      />
    </>
  )
}
