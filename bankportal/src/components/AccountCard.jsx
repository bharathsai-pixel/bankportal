import { memo } from 'react'
import { formatCurrency } from '../utils/bankUtils'

function AccountCard({ account, detailed = false }) {
  const displayNumber = account.accountNumber || account.number || account.id

  return (
    <article className={`account-card ${detailed ? 'detailed' : ''}`}>
      <span>{detailed ? account.id : account.type}</span>
      <strong>{detailed ? account.type : formatCurrency(account.balance)}</strong>
      <p>{displayNumber}</p>
      <div className="balance-row">
        {detailed && <b>{formatCurrency(account.balance)}</b>}
        <small>{account.status || account.growth}</small>
      </div>
    </article>
  )
}

export default memo(AccountCard)
