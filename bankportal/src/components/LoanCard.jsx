import { memo } from 'react'
import { formatCurrency } from '../utils/bankUtils'

function LoanCard({ loan, onApprove, onReject }) {
  return (
    <article className="admin-card">
      <span>{loan.type}</span>
      <strong>{formatCurrency(loan.amount)}</strong>
      <p>EMI {formatCurrency(loan.emi)} / Status: {loan.status}</p>
      {(onApprove || onReject) && (
        <div className="inline-actions">
          <button type="button" className="secondary-action" onClick={() => onApprove(loan.id)}>
            Approve
          </button>
          <button type="button" className="text-action" onClick={() => onReject(loan.id)}>
            Reject
          </button>
        </div>
      )}
    </article>
  )
}

export default memo(LoanCard)
