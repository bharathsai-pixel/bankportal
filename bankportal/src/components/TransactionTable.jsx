import { memo } from 'react'
import { formatCurrency } from '../utils/bankUtils'

function TransactionTable({ transactions }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption className="sr-only">Transaction history</caption>
        <thead>
          <tr>
            <th scope="col">Transaction</th>
            <th scope="col">Date</th>
            <th scope="col">Type</th>
            <th scope="col">Channel</th>
            <th scope="col">Status</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>
                <strong>{transaction.title}</strong>
                <span>{transaction.account}</span>
              </td>
              <td>{transaction.date}</td>
              <td>{transaction.type}</td>
              <td>{transaction.channel}</td>
              <td>{transaction.status}</td>
              <td className={transaction.amount > 0 ? 'credit' : 'debit'}>
                {formatCurrency(transaction.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default memo(TransactionTable)
