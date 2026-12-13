import { useState } from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCoreData } from '../hooks/useCoreData'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Notification from '../components/ui/Notification'
import Table from '../components/ui/Table'
import { formatLocaleCurrency } from '../i18n/formatters'

export default function AccountingPage() {
  const { user } = useAuth()
  const { records: entries, create, update } = useCoreData('accounting')
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState(() => ({
    date: new Date().toISOString().slice(0, 10),
    reference: '',
    description: '',
    debit: 0,
    credit: 0,
  }))

  const permissions =
    user.role === 'COMPANY_ADMIN' || user.role === 'SUPER_ADMIN'
      ? ['View', 'Create', 'Approve', 'Export']
      : user.permissions?.Accounting || []
  const canCreate = permissions.includes('Create')
  const canApprove = permissions.includes('Approve')

  const columns = [
    { key: 'date', label: 'Date' },
    { key: 'reference', label: 'Reference' },
    { key: 'description', label: 'Description' },
    {
      key: 'debit',
      label: 'Debit',
      render: (value) => formatLocaleCurrency(value || 0),
    },
    {
      key: 'credit',
      label: 'Credit',
      render: (value) => formatLocaleCurrency(value || 0),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            value === 'Posted'
              ? 'bg-emerald-50 text-emerald-700'
              : value === 'Approved'
                ? 'bg-blue-50 text-blue-700'
                : value === 'Reversed'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-slate-100 text-slate-700'
          }`}
        >
          {value || 'Draft'}
        </span>
      ),
    },
  ]

  columns.push({
    key: 'actions',
    label: 'Actions',
    render: (_, entry) => {
      if (entry.status === 'Posted' && canApprove) {
        return (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => reverseEntry(entry)}
          >
            <RotateCcw size={14} />
            Reverse
          </Button>
        )
      }
      if (entry.status === 'Draft' && canApprove) {
        return (
          <Button size="sm" variant="secondary" onClick={() => update(entry.id, { status: 'Approved' })}>
            Approve
          </Button>
        )
      }
      if (entry.status === 'Approved' && canApprove) {
        return (
          <Button size="sm" onClick={() => update(entry.id, { status: 'Posted' })}>
            Post
          </Button>
        )
      }
      return null
    },
  })

  function submit(event) {
    event.preventDefault()
    try {
      if (Number(draft.debit) !== Number(draft.credit)) {
        throw new Error('Debit and credit totals must be equal.')
      }
      if (Number(draft.debit) <= 0) {
        throw new Error('Enter a debit and credit amount greater than zero.')
      }
      create({
        ...draft,
        reference: draft.reference.trim() || `JE-${Date.now().toString().slice(-6)}`,
        status: 'Draft',
      })
      setDraft({
        date: new Date().toISOString().slice(0, 10),
        reference: '',
        description: '',
        debit: 0,
        credit: 0,
      })
      setNotice('Balanced journal draft created.')
      setOpen(false)
    } catch (error) {
      setNotice(error.message)
    }
  }

  function reverseEntry(entry) {
    try {
      update(entry.id, { status: 'Reversed' })
      create({
        date: new Date().toISOString().slice(0, 10),
        reference: `REV-${entry.reference}`,
        description: `Reversal of ${entry.reference}`,
        debit: entry.credit,
        credit: entry.debit,
        status: 'Posted',
      })
      setNotice('The transaction was reversed and preserved in the ledger.')
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Accounting workspace"
        title="Journal entries"
        description="Draft → Approved → Posted. Posted entries cannot be silently overwritten."
        actions={
          canCreate ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} />
              New journal entry
            </Button>
          ) : null
        }
      />
      {notice && (
        <div className="mb-5">
          <Notification type="info" message={notice} onDismiss={() => setNotice('')} />
        </div>
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <Table columns={columns} rows={entries} emptyMessage="No journal entries exist for this company." />
      </section>

      <Modal open={open} title="New journal entry" description="Debit and credit totals must be equal." onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={submit}>
          <Input
            id="journal-date"
            label="Date"
            type="date"
            value={draft.date}
            onChange={(event) => setDraft((current) => ({ ...current, date: event.target.value }))}
            required
          />
          <Input
            id="journal-reference"
            label="Reference"
            value={draft.reference}
            onChange={(event) => setDraft((current) => ({ ...current, reference: event.target.value }))}
            placeholder="Optional"
          />
          <Input
            id="journal-description"
            label="Description"
            value={draft.description}
            onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="journal-debit"
              label="Debit (ETB)"
              type="number"
              min="0"
              value={draft.debit}
              onChange={(event) => setDraft((current) => ({ ...current, debit: Number(event.target.value) }))}
              required
            />
            <Input
              id="journal-credit"
              label="Credit (ETB)"
              type="number"
              min="0"
              value={draft.credit}
              onChange={(event) => setDraft((current) => ({ ...current, credit: Number(event.target.value) }))}
              required
            />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create draft</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
