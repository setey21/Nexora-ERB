import { useMemo, useState } from 'react'
import { Plus, ShieldCheck } from 'lucide-react'
import { useCompany } from '../context/CompanyContext'
import { useAuth } from '../context/AuthContext'
import { useUserManagement } from '../context/UserManagementContext'
import {
  BUSINESS_FUNCTIONS,
  PERMISSION_ACTIONS,
} from '../config/authorization'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import Table from '../components/ui/Table'
import Notification from '../components/ui/Notification'
import LocalizedOption from '../components/ui/LocalizedOption'
import LocalizedText from '../components/ui/LocalizedText'
import { recordCompanyAudit } from '../services/company/companyAdminService'

export default function EmployeesPage() {
  const { user } = useAuth()
  const { activeCompany } = useCompany()
  const { employees, createEmployee, updateEmployee, refresh, getPermissionTemplate } = useUserManagement()
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState({
    fullName: '',
    employeeId: '',
    email: '',
    phone: '',
    department: 'Sales',
    role: 'Employee',
    branchId: activeCompany?.branches[0]?.id || '',
    warehouseIds: [],
    functions: [],
    permissions: {},
  })
  const canCreateEmployees = user.role === 'COMPANY_ADMIN' ||
    (user.functions?.includes('Human Resources') &&
      user.permissions?.['Human Resources']?.includes('Create'))

  const columns = [
    {
      key: 'fullName',
      label: 'Employee',
      render: (value, row) => (
        <div>
          <strong className="block text-slate-900">{value}</strong>
          <span className="text-xs text-slate-500">{row.employeeId} · {row.email}</span>
        </div>
      ),
    },
    { key: 'department', label: 'Department' },
    {
      key: 'functions',
      label: 'Assigned functions',
      render: (value) => (
        <div className="flex max-w-sm flex-wrap gap-1">
          {value.map((item) => (
            <span key={item} className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-800">
              {item}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value, row) =>
        canCreateEmployees ? (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setEditingId(row.id)
                setDraft({
                  fullName: row.fullName,
                  employeeId: row.employeeId,
                  email: row.email,
                  phone: row.phone,
                  department: row.department,
                  role: row.role,
                  branchId: row.branchId,
                  warehouseIds: row.warehouseIds || [],
                  functions: row.functions || [],
                  permissions: row.permissions || {},
                })
                setOpen(true)
              }}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant={value === 'Active' ? 'danger' : 'secondary'}
              onClick={async () => {
                const nextStatus = value === 'Active' ? 'Suspended' : 'Active'
                await updateEmployee(row.id, { status: nextStatus })
                recordCompanyAudit(
                  activeCompany.id,
                  user.name,
                  nextStatus === 'Active' ? 'Reactivated employee' : 'Suspended employee',
                  'employee',
                  row.id,
                  { previousStatus: value, status: nextStatus },
                )
                setNotice(
                  nextStatus === 'Suspended'
                    ? 'Employee account suspended.'
                    : 'Employee account reactivated.',
                )
              }}
            >
              {value === 'Active' ? 'Suspend' : 'Reactivate'}
            </Button>
          </div>
        ) : (
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {value}
          </span>
        ),
    },
  ]

  const selectedAccessCount = useMemo(
    () =>
      Object.values(draft.permissions).reduce(
        (total, permissions) => total + permissions.length,
        0,
      ),
    [draft.permissions],
  )

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function toggleFunction(functionName) {
    setDraft((current) => {
      const selected = current.functions.includes(functionName)
      const functions = selected
        ? current.functions.filter((item) => item !== functionName)
        : [...current.functions, functionName]
      const permissions = { ...current.permissions }
      if (selected) delete permissions[functionName]
      else permissions[functionName] = getPermissionTemplate(functionName)
      return { ...current, functions, permissions }
    })
  }

  function togglePermission(functionName, action) {
    setDraft((current) => {
      const existing = current.permissions[functionName] || []
      const permissions = existing.includes(action)
        ? existing.filter((item) => item !== action)
        : [...existing, action]
      return {
        ...current,
        permissions: { ...current.permissions, [functionName]: permissions },
      }
    })
  }

  async function submitEmployee(event) {
    event.preventDefault()
    if (draft.functions.length === 0) {
      setNotice('Assign at least one business function.')
      return
    }
    try {
      if (editingId) {
        await updateEmployee(editingId, { ...draft, status: draft.status || 'Active' })
        recordCompanyAudit(
          activeCompany.id,
          user.name,
          'Updated employee',
          'employee',
          editingId,
          draft,
        )
        setNotice('Employee information and access updated.')
      } else {
        const created = await createEmployee({ ...draft, status: 'Active' })
        recordCompanyAudit(
          activeCompany.id,
          user.name,
          'Created employee',
          'employee',
          created.id,
          draft,
        )
        setNotice('Employee access was saved.')
      }
      await refresh()
      setOpen(false)
      setEditingId(null)
      setDraft({
        fullName: '',
        employeeId: '',
        email: '',
        phone: '',
        department: 'Sales',
        role: 'Employee',
        branchId: activeCompany?.branches[0]?.id || '',
        warehouseIds: [],
        functions: [],
        permissions: {},
      })
    } catch (error) {
      setNotice(error.message)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Company administration"
        title="Employees"
        description="Create employees and assign functions and permissions separately."
        actions={canCreateEmployees ? (
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            Add employee
          </Button>
        ) : null}
      />
      {notice && (
        <div className="mb-5">
          <Notification type="info" message={notice} onDismiss={() => setNotice('')} />
        </div>
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <Table
          columns={columns}
          rows={employees}
          emptyMessage="No employees are assigned to this company."
        />
      </section>

      <Modal
        open={open}
        title={editingId ? 'Edit employee' : 'Add employee'}
        description="Assign account information, functions, and action permissions."
        onClose={() => setOpen(false)}
      >
        <form className="space-y-5" onSubmit={submitEmployee}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="full-name"
              label="Full name"
              value={draft.fullName}
              onChange={(event) => updateDraft('fullName', event.target.value)}
              required
            />
            <Input
              id="employee-id"
              label="Employee ID"
              value={draft.employeeId}
              onChange={(event) => updateDraft('employeeId', event.target.value)}
              required
            />
            <Input
              id="employee-email"
              label="Email"
              type="email"
              value={draft.email}
              onChange={(event) => updateDraft('email', event.target.value)}
              required
            />
            <Input
              id="employee-phone"
              label="Phone"
              value={draft.phone}
              onChange={(event) => updateDraft('phone', event.target.value)}
            />
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700"><LocalizedText>Department</LocalizedText></span>
              <select
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                value={draft.department}
                onChange={(event) => updateDraft('department', event.target.value)}
              >
                {['Sales', 'Inventory', 'Accounting', 'Procurement', 'Warehouse', 'Human Resources', 'Management'].map((item) => (
                  <LocalizedOption key={item} translate={false}>{item}</LocalizedOption>
                ))}
              </select>
            </label>
            <Input
              id="employee-role"
              label="Role"
              value={draft.role}
              onChange={(event) => updateDraft('role', event.target.value)}
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700"><LocalizedText>Assigned business functions</LocalizedText></p>
            <div className="grid gap-2 sm:grid-cols-2">
              {BUSINESS_FUNCTIONS.map((functionName) => (
                <label key={functionName} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.functions.includes(functionName)}
                    onChange={() => toggleFunction(functionName)}
                  />
                  {functionName}
                </label>
              ))}
            </div>
          </div>

          {draft.functions.length > 0 && (
            <div className="rounded-lg border border-slate-200">
              <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
                <ShieldCheck size={17} className="text-[#12366f]" />
                <strong className="text-sm text-slate-900">
                  <LocalizedText>Permissions</LocalizedText> · {selectedAccessCount} <LocalizedText>actions</LocalizedText>
                </strong>
              </div>
              <div className="space-y-4 p-4">
                {draft.functions.map((functionName) => (
                  <div key={functionName}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      {functionName}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PERMISSION_ACTIONS.map((action) => (
                        <label key={action} className="flex items-center gap-1.5 rounded border border-slate-200 px-2 py-1 text-xs">
                          <input
                            type="checkbox"
                            checked={(draft.permissions[functionName] || []).includes(action)}
                            onChange={() => togglePermission(functionName, action)}
                          />
                          {action}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save employee</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
