import { useState } from 'react'
import LoanCard from '../components/LoanCard'
import { useBank } from '../context/BankContext'
import { formatCurrency, readJson } from '../utils/bankUtils'

export default function Admin() {
  const { loans, transactions, summary, updateLoanStatus } = useBank()
  const [usersList, setUsersList] = useState(() => readJson('users', []))
  const totalLoans = loans.reduce((sum, loan) => sum + loan.amount, 0)

  const handleToggleSuspend = (id) => {
    const updated = usersList.map(u => {
      if (u.id === id) {
        const nextStatus = u.status === 'Suspended' ? 'Active' : 'Suspended'
        return { ...u, status: nextStatus }
      }
      return u
    })
    localStorage.setItem('users', JSON.stringify(updated))
    setUsersList(updated)
  }

  const handleDeleteUser = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      const updated = usersList.filter(u => u.id !== id)
      localStorage.setItem('users', JSON.stringify(updated))
      setUsersList(updated)

      // Also clean up accounts associated with deleted user
      const accs = readJson('accounts', [])
      const updatedAccs = accs.filter(a => a.userId !== id)
      localStorage.setItem('accounts', JSON.stringify(updatedAccs))
    }
  }

  return (
    <div className="page-grid">
      <section className="metrics-band">
        <article className="metric-card">
          <span>Total Users</span>
          <strong>{usersList.length}</strong>
          <p>Customers, employees, and admins.</p>
        </article>
        <article className="metric-card">
          <span>Total Transactions</span>
          <strong>{transactions.length}</strong>
          <p>Current reporting period.</p>
        </article>
        <article className="metric-card">
          <span>Total Deposits</span>
          <strong>{formatCurrency(summary.monthlyIncome)}</strong>
          <p>Credit transaction total.</p>
        </article>
        <article className="metric-card">
          <span>Total Loans</span>
          <strong>{formatCurrency(totalLoans)}</strong>
          <p>Active and pending requests.</p>
        </article>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>User Management</h2>
          <span>View, suspend, delete</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map((usr) => (
                <tr key={usr.id}>
                  <td>
                    <strong>{usr.name}</strong>
                    <span>{usr.email}</span>
                  </td>
                  <td>{usr.role}</td>
                  <td>{usr.status || 'Active'}</td>
                  <td>
                    <div className="inline-actions">
                      <button
                        type="button"
                        className="secondary-action"
                        onClick={() => handleToggleSuspend(usr.id)}
                      >
                        {usr.status === 'Suspended' ? 'Unsuspend' : 'Suspend'}
                      </button>
                      <button
                        type="button"
                        className="text-action"
                        onClick={() => handleDeleteUser(usr.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-grid">
        {loans.map((loan) => (
          <LoanCard
            key={loan.id}
            loan={loan}
            onApprove={(id) => updateLoanStatus(id, 'Approved')}
            onReject={(id) => updateLoanStatus(id, 'Rejected')}
          />
        ))}
      </section>
    </div>
  )
}
