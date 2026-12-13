import { ShieldAlert } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'

export default function NotAuthorizedPage() {
  return (
    <EmptyState
      icon={ShieldAlert}
      title="Access not granted"
      description="Your account is not authorized to open this page."
    />
  )
}
