import { useMemo, useState } from 'react'
import LoanCard from '../components/LoanCard'
import { useBank } from '../context/BankContext'
import { calculateEmi, formatCurrency } from '../utils/bankUtils'

export default function Loans() {
  const { loans, applyLoan } = useBank()
  const [form, setForm] = useState({
    name: 'Bharath Sai Reddy',
    income: '85000',
    employmentType: 'Salaried',
    creditScore: '760',
    type: 'Personal Loan',
    amount: '450000',
    years: '5',
  })

  const eligibility = useMemo(() => {
    const income = Number(form.income)
    const score = Number(form.creditScore)
    const interestRate = score > 750 ? 9.2 : score > 680 ? 11.5 : 14.5
    const eligibleAmount = Math.round(income * (score > 680 ? 18 : 10))
    const emi = calculateEmi(Number(form.amount), interestRate, Number(form.years))

    return { interestRate, eligibleAmount, emi }
  }, [form])

  function handleSubmit(event) {
    event.preventDefault()
    applyLoan({
      type: form.type,
      amount: Number(form.amount),
      emi: eligibility.emi,
      status: 'Pending',
    })
  }

  return (
    <div className="split-layout">
      <section className="panel">
        <div className="section-heading">
          <h2>Loan Application</h2>
          <span>Personal, education, home</span>
        </div>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Name
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label>
            Loan type
            <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option>Personal Loan</option>
              <option>Education Loan</option>
              <option>Home Loan</option>
            </select>
          </label>
          <label>
            Monthly income
            <input type="number" value={form.income} onChange={(event) => setForm({ ...form, income: event.target.value })} required />
          </label>
          <label>
            Employment type
            <select value={form.employmentType} onChange={(event) => setForm({ ...form, employmentType: event.target.value })}>
              <option>Salaried</option>
              <option>Self Employed</option>
              <option>Student</option>
            </select>
          </label>
          <label>
            Credit score
            <input type="number" value={form.creditScore} onChange={(event) => setForm({ ...form, creditScore: event.target.value })} required />
          </label>
          <label>
            Requested amount
            <input type="number" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required />
          </label>
          <label>
            Tenure in years
            <input type="number" value={form.years} onChange={(event) => setForm({ ...form, years: event.target.value })} required />
          </label>
          <button type="submit" className="primary-action">Apply for loan</button>
        </form>
      </section>
      <section className="content-stack">
        <div className="emi-box">
          <span>Eligibility calculator</span>
          <strong>{formatCurrency(eligibility.eligibleAmount)}</strong>
          <p>Interest rate {eligibility.interestRate}% / EMI {formatCurrency(eligibility.emi)}</p>
        </div>
        <section className="admin-grid">
          {loans.map((loan) => (
            <LoanCard key={loan.id} loan={loan} />
          ))}
        </section>
      </section>
    </div>
  )
}
