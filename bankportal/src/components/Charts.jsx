import { memo, useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useBank } from '../context/BankContext'

const colors = ['#136f63', '#c58b20', '#233a61', '#8a4b2a', '#b42318']

function Charts() {
  const { transactions, accounts } = useBank()

  // 1. Pie Chart - Expense Split (Food, Travel, Shopping, Bills, etc.)
  const expenseData = useMemo(() => {
    const categories = { Food: 0, Travel: 0, Shopping: 0, Bills: 0, Others: 0 }
    
    transactions
      .filter(t => t.amount < 0)
      .forEach(t => {
        const cat = t.category || 'Others'
        const amt = Math.abs(t.amount)
        if (categories[cat] !== undefined) {
          categories[cat] += amt
        } else {
          categories.Others += amt
        }
      })

    const data = Object.keys(categories)
      .map(key => ({ name: key, value: categories[key] }))
      .filter(item => item.value > 0)

    if (data.length === 0) {
      return [{ name: 'No Expenses Recorded', value: 1 }]
    }
    return data
  }, [transactions])

  // 2. Bar Chart - Income vs Expenses past 6 months
  const barData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const monthlyTotals = {}
    
    // Initialize past 6 calendar months
    const today = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
      const mName = months[d.getMonth()]
      monthlyTotals[mName] = { month: mName, income: 0, expenses: 0, order: d.getTime() }
    }

    transactions.forEach(t => {
      const date = new Date(t.date)
      const mName = months[date.getMonth()]
      if (monthlyTotals[mName]) {
        const amt = Number(t.amount)
        if (amt > 0) {
          monthlyTotals[mName].income += amt
        } else {
          monthlyTotals[mName].expenses += Math.abs(amt)
        }
      }
    })

    return Object.values(monthlyTotals).sort((a, b) => a.order - b.order)
  }, [transactions])

  // 3. Line Chart - Account balance trend points
  const lineData = useMemo(() => {
    const currentBal = accounts.reduce((sum, a) => sum + a.balance, 0)
    
    if (transactions.length === 0) {
      return [
        { date: 'Month Start', savings: currentBal },
        { date: 'Today', savings: currentBal }
      ]
    }

    // Sort oldest transactions first to track running total
    const sortedTxns = [...transactions]
      .filter(t => t.status !== 'Scheduled')
      .sort((a, b) => new Date(a.date) - new Date(b.date))
    
    const netTxnChange = transactions.reduce((sum, t) => sum + t.amount, 0)
    const points = sortedTxns.reduce(
      (result, transaction) => {
        const nextBalance = result.runningBalance + transaction.amount

        return {
          runningBalance: nextBalance,
          items: [
            ...result.items,
            {
              date: transaction.date.slice(5),
              savings: nextBalance,
            },
          ],
        }
      },
      { runningBalance: currentBal - netTxnChange, items: [] },
    ).items

    // If there is only one transaction point, prepend a baseline
    if (points.length === 1) {
      points.unshift({ date: 'Start', savings: currentBal - netTxnChange })
    }

    return points.slice(-8)
  }, [transactions, accounts])

  return (
    <div className="charts-grid">
      <section className="panel">
        <div className="section-heading">
          <h2>Expense Split</h2>
          <span>Pie chart</span>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie data={expenseData} dataKey="value" nameKey="name" outerRadius={94} label>
              {expenseData.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Income vs Expenses</h2>
          <span>Bar chart</span>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="income" fill="#136f63" name="Income" />
            <Bar dataKey="expenses" fill="#c58b20" name="Expenses" />
          </BarChart>
        </ResponsiveContainer>
      </section>

      <section className="panel wide-panel">
        <div className="section-heading">
          <h2>Account Growth</h2>
          <span>Line chart</span>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={lineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="savings" stroke="#136f63" strokeWidth={3} name="Total Balance" />
          </LineChart>
        </ResponsiveContainer>
      </section>
    </div>
  )
}

export default memo(Charts)
