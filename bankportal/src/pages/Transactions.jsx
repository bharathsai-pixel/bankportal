import { useMemo, useState } from 'react'
import TransactionTable from '../components/TransactionTable'
import { useBank } from '../context/BankContext'
import { toCsv } from '../utils/bankUtils'

export default function Transactions() {
  const { transactions } = useBank()
  const [filters, setFilters] = useState({ type: 'All', min: '', date: '', period: 'All' })

  const filteredTransactions = useMemo(
    () =>
      transactions.filter((transaction) => {
        const matchesType = filters.type === 'All' || 
                            (filters.type === 'Credit' && (transaction.type === 'Credit' || transaction.type === 'Received')) ||
                            (filters.type === 'Debit' && (transaction.type === 'Debit' || transaction.type === 'Sent'))
                            
        const matchesMin = !filters.min || Math.abs(transaction.amount) >= Number(filters.min)
        const matchesDate = !filters.date || transaction.date === filters.date

        // Period filter calculations
        const matchesPeriod = (() => {
          if (filters.period === 'All') return true
          const txnDate = new Date(transaction.date)
          const today = new Date()
          
          today.setHours(0, 0, 0, 0)
          txnDate.setHours(0, 0, 0, 0)

          if (filters.period === 'Today') {
            return txnDate.getTime() === today.getTime()
          }
          if (filters.period === 'ThisWeek') {
            const sevenDaysAgo = new Date(today)
            sevenDaysAgo.setDate(today.getDate() - 7)
            return txnDate >= sevenDaysAgo && txnDate <= new Date()
          }
          if (filters.period === 'ThisMonth') {
            return txnDate.getMonth() === today.getMonth() && txnDate.getFullYear() === today.getFullYear()
          }
          return true
        })()

        return matchesType && matchesMin && matchesDate && matchesPeriod
      }),
    [filters, transactions],
  )

  function downloadCsv() {
    const blob = new Blob([toCsv(filteredTransactions)], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'bankportal-transactions.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Transaction History</h2>
        <div className="inline-actions">
          <button type="button" className="secondary-action" onClick={downloadCsv}>Download CSV</button>
          <button type="button" className="secondary-action" onClick={() => window.print()}>Print</button>
        </div>
      </div>
      <div className="filter-row">
        <label>
          Period
          <select value={filters.period} onChange={(event) => setFilters({ ...filters, period: event.target.value })}>
            <option value="All">All Time</option>
            <option value="Today">Today</option>
            <option value="ThisWeek">This Week</option>
            <option value="ThisMonth">This Month</option>
          </select>
        </label>
        <label>
          Specific Date
          <input type="date" value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} />
        </label>
        <label>
          Minimum amount
          <input type="number" value={filters.min} onChange={(event) => setFilters({ ...filters, min: event.target.value })} />
        </label>
        <label>
          Type
          <select value={filters.type} onChange={(event) => setFilters({ ...filters, type: event.target.value })}>
            <option value="All">All</option>
            <option value="Credit">Credit/Received</option>
            <option value="Debit">Debit/Sent</option>
          </select>
        </label>
      </div>
      {filteredTransactions.length > 0 ? (
        <TransactionTable transactions={filteredTransactions} />
      ) : (
        <p style={{ color: 'var(--muted)', padding: '16px 0', textAlign: 'center' }}>No transactions match the selected filters.</p>
      )}
    </section>
  )
}
