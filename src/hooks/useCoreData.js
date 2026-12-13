import { useCallback, useEffect, useState } from 'react'
import { useCompany } from '../context/CompanyContext'
import { coreDataService } from '../services/core/coreDataService'

export function useCoreData(entity) {
  const { activeCompany } = useCompany()
  const businessId = activeCompany?.id
  const [records, setRecords] = useState([])

  const refresh = useCallback(() => {
    if (!businessId) {
      setRecords([])
      return
    }
    setRecords(coreDataService.list(businessId, entity))
  }, [businessId, entity])

  useEffect(refresh, [refresh])

  const create = useCallback(
    (values) => {
      if (!businessId) throw new Error('Select a company first.')
      const created = coreDataService.create(businessId, entity, values)
      refresh()
      return created
    },
    [businessId, entity, refresh],
  )

  const update = useCallback(
    (recordId, values) => {
      if (!businessId) throw new Error('Select a company first.')
      const updated = coreDataService.update(businessId, entity, recordId, values)
      refresh()
      return updated
    },
    [businessId, entity, refresh],
  )
  const remove = useCallback(
    (recordId) => {
      if (!businessId) throw new Error('Select a company first.')
      coreDataService.delete(businessId, entity, recordId)
      refresh()
    },
    [businessId, entity, refresh],
  )

  return { records, create, update, remove, refresh }
}
