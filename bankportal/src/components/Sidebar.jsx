import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  ['Overview', '/dashboard/overview'],
  ['Accounts', '/dashboard/accounts'],
  ['Transactions', '/dashboard/transactions'],
  ['Transfer', '/dashboard/transfer'],
  ['Beneficiaries', '/dashboard/beneficiaries'],
  ['Loans', '/dashboard/loans'],
  ['Analytics', '/dashboard/analytics'],
  ['Notifications', '/dashboard/notifications'],
  ['Profile', '/dashboard/profile'],
  ['Admin', '/admin'],
]

function Sidebar({ open, onClose }) {
  const { user } = useAuth()

  const filteredNavItems = navItems.filter(([label]) => {
    if (label === 'Admin') {
      return user?.role === 'Admin'
    }
    return true
  })

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
      <div className="brand-row">
        <div className="brand-mark">BP</div>
        <div>
          <strong>BankPortal</strong>
          <span>{user?.role || 'Customer'} workspace</span>
        </div>
      </div>

      <nav>
        {filteredNavItems.map(([label, to]) => (
          <NavLink key={to} to={to} onClick={onClose}>
            <span aria-hidden="true">{label.slice(0, 1)}</span>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default memo(Sidebar)
