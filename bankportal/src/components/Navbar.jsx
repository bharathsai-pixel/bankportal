import { memo } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const titles = {
  '/dashboard/overview': 'Dashboard Overview',
  '/dashboard/accounts': 'Accounts',
  '/dashboard/transactions': 'Transactions',
  '/dashboard/transfer': 'Transfer Funds',
  '/dashboard/beneficiaries': 'Beneficiaries',
  '/dashboard/loans': 'Loans',
  '/dashboard/analytics': 'Analytics',
  '/dashboard/notifications': 'Notifications',
  '/dashboard/profile': 'Profile',
  '/admin': 'Admin Dashboard',
}

function Navbar({ theme, onThemeToggle, onMenuToggle }) {
  const { logout, user } = useAuth()
  const location = useLocation()
  const title = titles[location.pathname] || 'BankPortal'

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-action mobile-only"
        aria-label="Open navigation"
        onClick={onMenuToggle}
      >
        M
      </button>
      <div>
        <p className="eyebrow">Protected route / {user?.role || 'Customer'} workspace</p>
        <h1>{title}</h1>
      </div>
      <div className="topbar-actions">
        <button
          type="button"
          className="icon-action"
          aria-label="Toggle high contrast theme"
          onClick={onThemeToggle}
          title="Toggle theme"
        >
          {theme === 'light' ? 'D' : 'L'}
        </button>
        <button type="button" className="secondary-action" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  )
}

export default memo(Navbar)
