import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AccountCard from '../components/AccountCard'
import TransactionTable from '../components/TransactionTable'
import { useBank } from '../context/BankContext'
import { useAuth } from '../context/AuthContext'
import { createId, formatCurrency, readJson } from '../utils/bankUtils'

function Metric({ title, value, note }) {
  return (
    <article className="metric-card">
      <span>{title}</span>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  )
}

export default function Overview() {
  const { user } = useAuth()
  const { accounts, transactions, summary, beneficiaries, reload } = useBank()
  const navigate = useNavigate()
  
  const [activeAccIndex, setActiveAccIndex] = useState(0)
  const activeAccount = accounts[activeAccIndex] || accounts[0]

  const cards = useMemo(
    () => [
      ['Total Balance', formatCurrency(summary.totalBalance), 'Across all linked accounts'],
      ['Total Transactions', summary.totalTransactions, 'Current statement period'],
      ['Monthly Income', formatCurrency(summary.monthlyIncome), 'Credits posted'],
      ['Monthly Expenses', formatCurrency(summary.monthlyExpenses), 'Debits posted'],
      ['Savings Growth', `${summary.savingsGrowth}%`, 'Month over month'],
    ],
    [summary],
  )

  const favoriteBeneficiaries = useMemo(
    () => beneficiaries.filter(b => b.favorite).slice(0, 4),
    [beneficiaries]
  )

  // Functional Quick Actions
  const handleQuickAction = (action) => {
    if (action === 'Transfer Money') {
      navigate('/dashboard/transfer')
    } else if (action === 'Deposit Funds' && activeAccount) {
      const amount = prompt('Enter deposit amount:', '5000')
      if (amount && Number(amount) > 0) {
        const parsedAmount = Number(amount)
        const allAccs = readJson('accounts', [])
        const updated = allAccs.map(a => a.id === activeAccount.id ? { ...a, balance: a.balance + parsedAmount } : a)
        localStorage.setItem('accounts', JSON.stringify(updated))
        
        // Add transaction
        const now = new Date()
        const txns = readJson('transactions', [])
        txns.unshift({
          id: createId('TXN'),
          userId: user.id,
          title: 'Cash Deposit',
          account: activeAccount.type,
          date: now.toISOString().slice(0, 10),
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          category: 'Income',
          type: 'Credit',
          amount: parsedAmount,
          status: 'Completed',
          channel: 'Deposit'
        })
        localStorage.setItem('transactions', JSON.stringify(txns))

        // Notify
        const notifs = readJson('notifications', [])
        notifs.unshift({
          id: createId('NOTIF'),
          userId: user.id,
          category: 'Deposit',
          message: `₹${parsedAmount} deposited successfully into ${activeAccount.type} account.`,
          read: false,
          date: now.toISOString().slice(0, 10)
        })
        localStorage.setItem('notifications', JSON.stringify(notifs))
        
        reload()
      }
    } else if (action === 'Withdraw Funds' && activeAccount) {
      const amount = prompt('Enter withdrawal amount:', '1000')
      if (amount && Number(amount) > 0) {
        const parsedAmount = Number(amount)
        if (activeAccount.balance < parsedAmount) {
          alert('Insufficient balance.')
          return
        }
        const allAccs = readJson('accounts', [])
        const updated = allAccs.map(a => a.id === activeAccount.id ? { ...a, balance: a.balance - parsedAmount } : a)
        localStorage.setItem('accounts', JSON.stringify(updated))
        
        // Add transaction
        const now = new Date()
        const txns = readJson('transactions', [])
        txns.unshift({
          id: createId('TXN'),
          userId: user.id,
          title: 'Cash Withdrawal',
          account: activeAccount.type,
          date: now.toISOString().slice(0, 10),
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          category: 'Cash',
          type: 'Debit',
          amount: -parsedAmount,
          status: 'Completed',
          channel: 'ATM'
        })
        localStorage.setItem('transactions', JSON.stringify(txns))

        // Notify
        const notifs = readJson('notifications', [])
        notifs.unshift({
          id: createId('NOTIF'),
          userId: user.id,
          category: 'Withdrawal',
          message: `₹${parsedAmount} withdrawn from ${activeAccount.type} account.`,
          read: false,
          date: now.toISOString().slice(0, 10)
        })
        localStorage.setItem('notifications', JSON.stringify(notifs))

        reload()
      }
    } else if (action === 'Pay Bills') {
      navigate('/dashboard/transfer?category=Bills')
    }
  }

  const handleQuickTransfer = (beneficiary) => {
    navigate('/dashboard/transfer', {
      state: {
        beneficiaryName: beneficiary.name,
        accountNumber: beneficiary.accountNumber,
        bankName: beneficiary.bankName
      }
    })
  }

  return (
    <div className="page-grid">
      <section className="metrics-band five-cols" aria-label="Banking summary">
        {cards.map(([title, value, note]) => (
          <Metric key={title} title={title} value={value} note={note} />
        ))}
      </section>

      <div className="split-layout">
        <section className="panel" aria-label="Active Account & QR Code">
          <div className="section-heading">
            <h2>Active Payment QR</h2>
            <span>Receive payments via UPI</span>
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
            {activeAccount ? (
              <div style={{ flex: '1', minWidth: '220px' }}>
                <AccountCard account={activeAccount} detailed />
                {accounts.length > 1 && (
                  <label style={{ marginTop: '12px' }}>
                    Select account for QR
                    <select
                      value={activeAccIndex}
                      onChange={(e) => setActiveAccIndex(Number(e.target.value))}
                      style={{ marginTop: '4px' }}
                    >
                      {accounts.map((acc, index) => (
                        <option key={acc.id} value={index}>
                          {acc.type} ({acc.accountNumber})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            ) : (
              <p>No active accounts found.</p>
            )}

            {activeAccount && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '16px',
                  background: '#ffffff',
                  border: '1px solid #dce3ec',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                }}
              >
                <div className="qr-placeholder" aria-label="Demo payment QR code">
                  <span>BP</span>
                </div>
                <strong style={{ marginTop: '8px', fontSize: '13px', color: '#136f63' }}>
                  {activeAccount.upiId}
                </strong>
                <span style={{ fontSize: '11px', color: '#667085' }}>Scan to Pay</span>
              </div>
            )}
          </div>
        </section>

        <section className="panel" aria-label="Quick Transfers">
          <div className="section-heading">
            <h2>Quick Transfer</h2>
            <span>Send to favorite beneficiaries</span>
          </div>
          {favoriteBeneficiaries.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))', gap: '16px', marginTop: '10px' }}>
              {favoriteBeneficiaries.map((b) => (
                <button
                  type="button"
                  key={b.id}
                  onClick={() => handleQuickTransfer(b)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    background: 'transparent',
                    border: '0',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '8px',
                    transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'var(--surface-strong)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      background: 'var(--brand)',
                      color: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 'bold',
                      fontSize: '18px',
                      marginBottom: '6px',
                      boxShadow: '0 2px 6px rgba(19, 111, 99, 0.2)'
                    }}
                  >
                    {b.name.slice(0, 1).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '12px', textAlign: 'center', color: 'var(--text)', fontWeight: '500', width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {b.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ padding: '16px 0', color: 'var(--muted)', fontSize: '14px' }}>
              No favorite beneficiaries. Add and mark favorites under the Beneficiaries tab.
            </div>
          )}
        </section>
      </div>

      <section className="service-grid" aria-label="Quick actions">
        {['Transfer Money', 'Deposit Funds', 'Withdraw Funds', 'Pay Bills'].map((action) => (
          <button
            type="button"
            className="service-tile"
            key={action}
            onClick={() => handleQuickAction(action)}
            style={{ fontWeight: '600', transition: 'transform 0.2s, background 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            {action}
          </button>
        ))}
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Recent Transactions</h2>
          <span>Optimized table component</span>
        </div>
        {transactions.length > 0 ? (
          <TransactionTable transactions={transactions.slice(0, 4)} />
        ) : (
          <p style={{ color: 'var(--muted)', padding: '12px 0' }}>No transactions recorded yet.</p>
        )}
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Account Statistics</h2>
          <span>Stable dashboard summary</span>
        </div>
        <div className="comparison-chart">
          <div style={{ '--height': '88%' }}>
            <span>{formatCurrency(summary.monthlyIncome)}</span>
            <b>Income</b>
          </div>
          <div style={{ '--height': '52%' }}>
            <span>{formatCurrency(summary.monthlyExpenses)}</span>
            <b>Expenses</b>
          </div>
          <div style={{ '--height': '72%' }}>
            <span>{summary.savingsGrowth}%</span>
            <b>Growth</b>
          </div>
        </div>
      </section>
    </div>
  )
}
