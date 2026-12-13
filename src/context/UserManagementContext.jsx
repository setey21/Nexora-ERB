import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useCompany } from './CompanyContext'
import { mockUserService } from '../services/user/mockUserService'

const UserManagementContext = createContext(null)

export function UserManagementProvider({ children }) {
  const { activeCompany } = useCompany()
  const [employees, setEmployees] = useState([])

  useEffect(() => {
    let active = true
    if (activeCompany) {
      mockUserService.listEmployees(activeCompany.id).then((records) => {
        if (active) setEmployees(records)
      })
    }
    return () => {
      active = false
    }
  }, [activeCompany])

  const createEmployee = useCallback(
    async (values) => {
      if (!activeCompany) throw new Error('Select a company first.')
      return mockUserService.createEmployee({ ...values, businessId: activeCompany.id })
    },
    [activeCompany],
  )

  const refresh = useCallback(async () => {
    if (!activeCompany) return
    setEmployees(await mockUserService.listEmployees(activeCompany.id))
  }, [activeCompany])

  const updateEmployee = useCallback(
    async (employeeId, values) => {
      await mockUserService.updateEmployee(employeeId, values)
      await refresh()
    },
    [refresh],
  )

  const value = useMemo(
    () => ({
      employees,
      createEmployee,
      updateEmployee,
      refresh,
      getPermissionTemplate: mockUserService.getPermissionTemplate,
    }),
    [employees, createEmployee, updateEmployee, refresh],
  )

  return (
    <UserManagementContext.Provider value={value}>
      {children}
    </UserManagementContext.Provider>
  )
}

export function useUserManagement() {
  const context = useContext(UserManagementContext)
  if (!context) throw new Error('useUserManagement must be used within UserManagementProvider.')
  return context
}
