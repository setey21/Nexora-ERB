import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { COMPANY_MOCK_DATA, companyService } from '../services/company/companyService'

const CompanyContext = createContext(null)
const ACTIVE_COMPANY_KEY = 'nexora.active-company'

export function CompanyProvider({ children }) {
  const { user } = useAuth()
  const [companies, setCompanies] = useState(COMPANY_MOCK_DATA)
  const [activeCompanyId, setActiveCompanyId] = useState(() => {
    if (user?.companyId) return user.companyId
    return localStorage.getItem(ACTIVE_COMPANY_KEY) || COMPANY_MOCK_DATA[0].id
  })

  useEffect(() => {
    let active = true
    companyService.listCompanies().then((records) => {
      if (active) setCompanies(records)
    })
    return () => {
      active = false
    }
  }, [])

  const selectCompany = useCallback(
    (companyId) => {
      if (user?.role !== 'SUPER_ADMIN') return
      setActiveCompanyId(companyId)
      localStorage.setItem(ACTIVE_COMPANY_KEY, companyId)
    },
    [user?.role],
  )

  const createCompany = useCallback(async (values) => {
    const created = await companyService.createCompany(values)
    setCompanies((current) => [...current, created])
    setActiveCompanyId(created.id)
    localStorage.setItem(ACTIVE_COMPANY_KEY, created.id)
    return created
  }, [])

  const updateCompany = useCallback(async (companyId, values) => {
    const updated = await companyService.updateCompany(companyId, values)
    if (!updated) throw new Error('Company could not be found.')
    setCompanies((current) =>
      current.map((company) => (company.id === companyId ? updated : company)),
    )
    return updated
  }, [])

  const value = useMemo(() => {
    const requestedCompanyId = user?.companyId || activeCompanyId
    const activeCompany =
      companies.find((company) => company.id === requestedCompanyId) || null
    return {
      companies,
      activeCompany,
      activeCompanyId,
      selectCompany,
      createCompany,
      updateCompany,
    }
  }, [activeCompanyId, companies, createCompany, selectCompany, updateCompany, user?.companyId])

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>
}

export function useCompany() {
  const context = useContext(CompanyContext)
  if (!context) throw new Error('useCompany must be used within CompanyProvider.')
  return context
}
