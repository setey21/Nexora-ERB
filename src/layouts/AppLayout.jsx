import {
  Bell,
  Boxes,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  ShoppingCart,
  Package,
  Building2,
  UserCircle,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCompany } from '../context/CompanyContext'
import { buildNavigation } from '../services/navigation/navigationService'
import { useTranslation } from 'react-i18next'
import LanguageSelector from '../i18n/components/LanguageSelector'
import DecorativeCanvas from '../components/ui/DecorativeCanvas'
import { translateUi } from '../i18n/uiText'

export default function AppLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const { activeCompany } = useCompany()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [collapsedGroups, setCollapsedGroups] = useState({})
  const [collapsedSections, setCollapsedSections] = useState({})

  useEffect(() => {
    document.documentElement.classList.add('app-shell-open')
    document.body.classList.add('app-shell-open')
    return () => {
      document.documentElement.classList.remove('app-shell-open')
      document.body.classList.remove('app-shell-open')
    }
  }, [])

  const links = buildNavigation(user, activeCompany)
  const linkTranslationKeys = {
    Dashboard: 'navigation.dashboard',
    Companies: 'navigation.companies',
    Subscriptions: 'navigation.subscriptions',
    'Subscription Plans': 'navigation.subscriptionPlans',
    'Platform Users': 'navigation.platformUsers',
    'Roles and Permissions': 'navigation.rolesPermissions',
    'Business Types': 'navigation.businessTypes',
    'Audit Logs': 'navigation.auditLogs',
    'System Health': 'navigation.systemHealth',
    'Customer Support': 'navigation.customerSupport',
    'Platform Settings': 'navigation.platformSettings',
    'Company profile': 'navigation.companyProfile',
    Employees: 'navigation.employees',
    Departments: 'navigation.departments',
    Branches: 'navigation.branches',
    Warehouses: 'navigation.warehouses',
    Notifications: 'navigation.notifications',
    'Audit trail': 'navigation.auditTrail',
    'Stock balance': 'navigation.stockBalance',
    'Stock ledger': 'navigation.stockLedger',
    'Stock movements': 'navigation.stockMovements',
    'Purchase Order': 'navigation.purchaseOrder',
    'Goods Receiving': 'navigation.goodsReceiving',
    'Store Request': 'navigation.storeRequest',
    'Store Issue': 'navigation.storeIssue',
    'Store Transfer': 'navigation.storeTransfer',
    'Store Return': 'navigation.storeReturn',
    'Stock Adjustment': 'navigation.stockAdjustment',
    'Item Consumption': 'navigation.itemConsumption',
    'Cash Sales': 'navigation.cashSales',
    'Credit Sales': 'navigation.creditSales',
    'Sales Adjustment': 'navigation.salesAdjustment',
    'Sales Return': 'navigation.salesReturn',
    Customers: 'navigation.customers',
    Procurement: 'navigation.procurement',
    Accounting: 'navigation.accounting',
    Reports: 'navigation.reports',
    'Approval Inbox': 'navigation.approvalInbox',
    'My Profile': 'navigation.myProfile',
  }

  function translateLink(link) {
    const key = linkTranslationKeys[link.label]
    return key ? t(key) : translateUi(link.label)
  }

  function translateGroup(groupName) {
    return groupName === 'Business Libraries'
      ? translateUi(groupName)
      : t(groupName === 'Sales' ? 'navigation.sales' : 'navigation.inventory')
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const standaloneLinks = links.filter((link) => !link.group)
  const groupedNames = [...new Set(links.filter((link) => link.group).map((link) => link.group))]

  function toggleGroup(groupName) {
    setCollapsedGroups((current) => ({
      ...current,
      [groupName]: !current[groupName],
    }))
  }

  return (
    <div
      className={`app-viewport flex h-[100dvh] min-h-0 w-full overflow-hidden bg-[#f4f6f9] lg:grid ${
        sidebarCollapsed ? 'lg:grid-cols-[72px_minmax(0,1fr)]' : 'lg:grid-cols-[240px_minmax(0,1fr)]'
      }`}
    >
      <DecorativeCanvas />
      {mobileOpen && (
        <button
          aria-label={translateUi('Close navigation')}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          type="button"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[240px]'
        } -translate-x-full flex-col bg-[#14283F] text-white transition-all duration-300 lg:sticky lg:top-0 lg:flex lg:h-full lg:shrink-0 lg:translate-x-0 ${mobileOpen ? 'flex translate-x-0' : ''}`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">
            <Boxes size={19} />
          </span>
          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1">
              <strong className="block text-sm">NEXORA</strong>
              <span className="text-[10px] uppercase tracking-wider text-blue-200">
                Business ERP
              </span>
            </div>
          )}
          <button
            aria-label={translateUi(sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar')}
            className="hidden h-8 w-8 place-items-center rounded-lg text-blue-100 hover:bg-white/10 lg:grid"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            type="button"
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
        <nav className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain p-3" style={{ WebkitOverflowScrolling: 'touch' }}>
          {standaloneLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              title={sidebarCollapsed ? translateLink(link) : undefined}
              className={({ isActive }) =>
                `mb-1 flex h-10 items-center gap-3 rounded-lg text-sm transition-all duration-200 ${
                  sidebarCollapsed ? 'justify-center px-2' : 'px-3'
                } ${
                  isActive
                    ? 'translate-x-0.5 bg-white text-[#14283F] shadow-sm'
                    : 'text-blue-100 hover:translate-x-0.5 hover:bg-white/10'
                }`
              }
            >
              <link.icon size={17} />
              {!sidebarCollapsed && <span>{translateLink(link)}</span>}
            </NavLink>
          ))}

          {groupedNames.map((groupName) => {
            const groupLinks = links.filter((link) => link.group === groupName)
            const GroupIcon = groupName === 'Sales' ? ShoppingCart : groupName === 'Business Libraries' ? Package : Package
            const isCollapsed = collapsedGroups[groupName]
            const sections = [...new Set(groupLinks.map((link) => link.section).filter(Boolean))]
            return (
              <section className="mb-1" key={groupName}>
                <button
                  aria-expanded={!isCollapsed}
                  className={`mb-1 flex h-10 w-full items-center rounded-lg text-sm font-bold text-slate-100 transition hover:bg-white/10 ${
                    sidebarCollapsed ? 'justify-center' : 'gap-3 px-3'
                  }`}
                  onClick={() => {
                    if (sidebarCollapsed) {
                      setSidebarCollapsed(false)
                      setCollapsedGroups((current) => ({ ...current, [groupName]: false }))
                    } else {
                      toggleGroup(groupName)
                    }
                  }}
                  title={sidebarCollapsed ? translateGroup(groupName) : undefined}
                  type="button"
                >
                  <GroupIcon size={17} />
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1 text-left">
                        {translateGroup(groupName)}
                      </span>
                      {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                    </>
                  )}
                </button>
                {!isCollapsed && !sidebarCollapsed && sections.length > 0 && (
                  <div className="space-y-2 pb-2">
                    {sections.map((sectionName) => {
                      const sectionLinks = groupLinks.filter((link) => link.section === sectionName)
                      const sectionCollapsed = collapsedSections[sectionName]
                      const SectionIcon = sectionName === 'Business Entities' ? Building2 : Package
                      return (
                        <div key={sectionName}>
                          <button
                            aria-expanded={!sectionCollapsed}
                            className="flex min-h-10 w-full items-center gap-3 rounded-xl bg-white/[0.06] px-3 text-left text-sm font-semibold text-slate-100 hover:bg-white/10"
                            onClick={() => setCollapsedSections((current) => ({ ...current, [sectionName]: !current[sectionName] }))}
                            type="button"
                          >
                            <SectionIcon className="shrink-0 text-slate-300" size={17} />
                            <span className="min-w-0 flex-1">{sectionName}</span>
                            {sectionCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
                          </button>
                          {!sectionCollapsed && <div className="ml-12 mt-1 border-l border-white/10 pl-4">
                            {sectionLinks.map((link) => (
                              <NavLink
                                key={link.to}
                                to={link.to}
                                onClick={() => setMobileOpen(false)}
                                className={({ isActive }) =>
                                  `mb-1 flex min-h-10 items-center gap-3 rounded-lg px-2 text-sm transition-colors ${isActive ? 'text-white' : 'text-blue-100 hover:bg-white/10 hover:text-white'}`
                                }
                              >
                                <link.icon className="shrink-0 text-slate-400" size={16} />
                                <span>{translateLink(link)}</span>
                              </NavLink>
                            ))}
                          </div>}
                        </div>
                      )
                    })}
                  </div>
                )}
                {!isCollapsed && !sidebarCollapsed && sections.length === 0 && (
                  <div className="ml-2 border-l border-white/10 pl-2">
                    {groupLinks.map((link) => (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `mb-1 flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-all duration-200 ${
                            isActive
                              ? 'border-l-2 border-[#b7f52a] bg-white/10 text-white'
                              : 'text-blue-100 hover:translate-x-0.5 hover:bg-white/10'
                          }`
                        }
                      >
                        <link.icon size={16} />
                        <span>{translateLink(link)}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </section>
            )
          })}
        </nav>
      </aside>

      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
        <header className="relative z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#0f2033] bg-[#14283F] px-3 text-white shadow-[0_8px_24px_rgba(20,40,63,.18)] sm:h-[72px] sm:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              aria-label={translateUi('Open navigation')}
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              type="button"
            >
              <Menu size={20} />
            </button>
            <ChevronLeft className="hidden text-blue-200/70 lg:block" size={18} />
            <div className="hidden min-w-0 items-center gap-3 lg:flex">
              <div className="h-8 w-px bg-white/15" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-blue-200/70">
                  {translateUi(user.role === 'SUPER_ADMIN' ? 'Platform' : 'Active company')}
                </span>
                <strong className="mt-0.5 block max-w-[min(34vw,360px)] truncate text-sm text-white">
                  {user.role === 'SUPER_ADMIN'
                    ? translateUi('NEXORA Administration')
                    : activeCompany?.name || 'NEXORA'}
                </strong>
              </div>
              <span className="rounded-full border border-[#b7f52a]/40 bg-[#b7f52a]/10 px-3 py-1 text-xs font-bold text-[#d8ff69]">
                {translateUi('Workspace')}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSelector compact />
            <button
              aria-label={translateUi('Notifications')}
              className="relative grid h-9 w-9 place-items-center rounded-lg text-blue-100 transition hover:bg-white/10"
              onClick={() => navigate('/app/notifications')}
              type="button"
            >
              <Bell size={18} />
              <span               className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#b7f52a] ring-2 ring-white" />
            </button>
            <div className="hidden rounded-lg px-2 py-1 text-right sm:block">
              <strong className="block text-sm text-white">{user.name}</strong>
              <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-blue-200/70">
                {translateUi(user.role.replace('_', ' '))}
              </span>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#b7f52a]/50 bg-[#b7f52a] text-[#14283F] shadow-sm">
              <UserCircle size={20} />
            </span>
            <button
              aria-label={translateUi('Log out')}
              className="grid h-9 w-9 place-items-center rounded-lg text-blue-100 hover:bg-white/10"
              onClick={handleLogout}
              title={translateUi('Log out')}
              type="button"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain">
          <div className="min-h-full min-w-0 w-full">
            <Outlet />
          </div>
        </main>
        <footer className="shrink-0 border-t border-[#0f2033] bg-[#14283F] px-4 py-3 text-center text-blue-100 sm:px-8 sm:text-left">
          <div className="mx-auto flex max-w-[1600px] flex-col gap-1 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <span className="break-words">{t('footer.copyright')}</span>
            <span className="break-words sm:text-right">
              {user.role === 'SUPER_ADMIN'
                ? t('footer.platform')
                : `${activeCompany?.name || 'NEXORA'} · ${activeCompany?.businessType || 'Business workspace'}`}
            </span>
          </div>
        </footer>
      </div>
    </div>
  )
}
