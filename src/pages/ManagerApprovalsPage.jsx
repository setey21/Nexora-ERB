import { useMemo, useState } from 'react'
import { CheckCircle2, CircleX, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import {
  approveManagerItem,
  getApprovalHistory,
  getManagerApprovalData,
  rejectManagerItem,
} from '../services/manager/managerApprovalService'
import PageHeader from '../components/ui/PageHeader'
import Table from '../components/ui/Table'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Notification from '../components/ui/Notification'
import { Card, CardHeader } from '../components/ui/Card'
import LocalizedText from '../components/ui/LocalizedText'
import { formatLocaleCurrency, formatLocaleDate, formatLocaleNumber } from '../i18n/formatters'

export default function ManagerApprovalsPage() {
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const [refreshKey, setRefreshKey] = useState(0)
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState(null)
  const [decision, setDecision] = useState('approve')
  const [comment, setComment] = useState('')

  const approvalData = useMemo(
    () => getManagerApprovalData(activeCompany?.id, user),
    [activeCompany?.id, refreshKey, user],
  )
  const history = useMemo(
    () => getApprovalHistory(activeCompany?.id),
    [activeCompany?.id, refreshKey],
  )
  const rows = [
    ...approvalData.inventory,
    ...approvalData.procurement,
    ...approvalData.sales,
  ]

  const columns = [
    { key: 'sourceType', label: 'Module', render: (value) => value[0].toUpperCase() + value.slice(1) },
    { key: 'transactionType', label: 'Transaction' },
    { key: 'reference', label: 'Reference' },
    { key: 'requestedBy', label: 'Requested by' },
    { key: 'scope', label: 'Scope' },
    { key: 'quantity', label: 'Quantity', render: (value) => formatLocaleNumber(value || 0) },
    { key: 'amount', label: 'Amount', render: (value) => formatLocaleCurrency(value || 0) },
    { key: 'status', label: 'Status' },
  ]

  columns.push({
    key: 'actions',
    label: 'Actions',
    render: (_, row) => (
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={() => {
            setSelected(row)
            setDecision('approve')
            setComment('')
          }}
        >
          <CheckCircle2 size={14} />
          Review
        </Button>
      </div>
    ),
  })

  function submitDecision(event) {
    event.preventDefault()
    try {
      if (decision === 'approve') {
        approveManagerItem(activeCompany.id, user, selected, comment)
        setNotice(`Transaction ${selected.reference} approved.`)
      } else {
        rejectManagerItem(activeCompany.id, user, selected, comment)
        setNotice(`Transaction ${selected.reference} rejected.`)
      }
      setSelected(null)
      setComment('')
      setRefreshKey((value) => value + 1)
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Manager workspace"
        title="Approval Inbox"
        description="Review authorized transactions within your role, scope and approval limit."
      />
      {notice && (
        <div className="mb-5">
          <Notification type={notice.includes('exceeds') || notice.includes('prohibits') || notice.includes('required') ? 'error' : 'success'} message={notice} onDismiss={() => setNotice('')} />
        </div>
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <Table
          columns={columns}
          rows={rows}
          emptyMessage="No pending approvals match your assigned scope."
        />
      </section>

      <Card className="mt-5">
        <CardHeader title="Approval history" description="Audited approval and rejection decisions" />
        <Table
          columns={[
            { key: 'timestamp', label: 'Timestamp', render: (value) => formatLocaleDate(value, { dateStyle: 'medium', timeStyle: 'short' }) },
            { key: 'actorName', label: 'Actor' },
            { key: 'actorRole', label: 'Role' },
            { key: 'reference', label: 'Reference' },
            { key: 'newStatus', label: 'Decision' },
            { key: 'comment', label: 'Comment', render: (value) => value || '—' },
          ]}
          rows={history}
          emptyMessage="No approval decisions have been recorded."
        />
      </Card>

      <Modal
        open={Boolean(selected)}
        title="Review transaction"
        description={selected ? `${selected.reference} · ${selected.scope}` : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <form className="space-y-4" onSubmit={submitDecision}>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                className={`flex h-12 items-center justify-center gap-2 rounded-lg border text-sm font-bold ${decision === 'approve' ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'}`}
                onClick={() => setDecision('approve')}
              >
                <ShieldCheck size={17} />
                Approve
              </button>
              <button
                type="button"
                className={`flex h-12 items-center justify-center gap-2 rounded-lg border text-sm font-bold ${decision === 'reject' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-200 text-slate-600'}`}
                onClick={() => setDecision('reject')}
              >
                <CircleX size={17} />
                Reject
              </button>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700"><LocalizedText>Decision comment</LocalizedText></span>
              <textarea
                className="min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#173c72]"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Explain the approval or rejection"
              />
            </label>
          <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
              <Button type="submit">{decision === 'approve' ? 'Approve transaction' : 'Reject transaction'}</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
