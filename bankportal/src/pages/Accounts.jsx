import { useMemo, useState } from 'react'
import AccountCard from '../components/AccountCard'
import { useBank } from '../context/BankContext'

export default function Accounts() {
  const { accounts } = useBank()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')

  const filteredAccounts = useMemo(
    () =>
      accounts.filter((account) => {
        const accountNumber = account.accountNumber || account.number || ''
        const matchesSearch = accountNumber.replaceAll(' ', '').includes(search.replaceAll(' ', ''))
        const matchesType = type === 'All' || account.type === type

        return matchesSearch && matchesType
      }),
    [accounts, search, type],
  )

  return (
    <div className="content-stack">
      <section className="panel">
        <div className="section-heading">
          <h2>Account Search & Filter</h2>
          <span>Account management</span>
        </div>
        <div className="filter-row">
          <label>
            Search by account number
            <input value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <label>
            Account type
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option>All</option>
              <option>Savings</option>
              <option>Current</option>
              <option>Credit Card</option>
            </select>
          </label>
        </div>
      </section>

      <section className="account-grid">
        {filteredAccounts.map((account) => (
          <AccountCard key={account.id} account={account} detailed />
        ))}
      </section>
    </div>
  )
}
