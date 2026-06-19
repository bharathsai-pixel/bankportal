import { useBank } from '../context/BankContext'
import { formatCurrency } from '../utils/bankUtils'

export default function Analytics() {
  const { summary } = useBank()
  const averageSpending = Math.round(summary.monthlyExpenses / 6)
  const savingsPercentage = Math.round(
    ((summary.monthlyIncome - summary.monthlyExpenses) / summary.monthlyIncome) * 100,
  )

  return (
    <div className="page-grid">
      <section className="metrics-band">
        <article className="metric-card">
          <span>Highest Spending Category</span>
          <strong>Housing</strong>
          <p>Rent is the largest monthly expense.</p>
        </article>
        <article className="metric-card">
          <span>Average Monthly Spending</span>
          <strong>{formatCurrency(averageSpending)}</strong>
          <p>Calculated from current report period.</p>
        </article>
        <article className="metric-card">
          <span>Savings Percentage</span>
          <strong>{savingsPercentage}%</strong>
          <p>Income retained after expenses.</p>
        </article>
      </section>
      <section className="split-layout">
        <div className="panel">
          <div className="section-heading">
            <h2>Income vs Expenses</h2>
            <span>Bar chart</span>
          </div>
          <div className="comparison-chart">
            <div style={{ '--height': '92%' }}>
              <span>{formatCurrency(summary.monthlyIncome)}</span>
              <b>Income</b>
            </div>
            <div style={{ '--height': '56%' }}>
              <span>{formatCurrency(summary.monthlyExpenses)}</span>
              <b>Expenses</b>
            </div>
          </div>
        </div>
        <div className="panel">
          <div className="section-heading">
            <h2>Expense Split</h2>
            <span>Category progress</span>
          </div>
          <div className="spending-list">
            {['Food', 'Shopping', 'Utilities', 'Investments'].map((item, index) => (
              <div className="spending-row" key={item}>
                <div>
                  <strong>{item}</strong>
                  <span>{[18, 34, 26, 22][index]}%</span>
                </div>
                <div className="progress-track">
                  <span style={{ width: `${[18, 34, 26, 22][index]}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
