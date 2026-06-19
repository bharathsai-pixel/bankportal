import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import { bankingApi } from '../services/api'
import { useAuth } from './AuthContext'
import { readJson } from '../utils/bankUtils'

const BankContext = createContext(null)

const initialState = {
  loading: false,
  error: '',
  accounts: [],
  transactions: [],
  beneficiaries: [],
  loans: [],
  notifications: [],
}

function reducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...state, loading: true, error: '' }
    case 'ERROR':
      return { ...state, loading: false, error: action.payload }
    case 'LOAD_DATA':
      return {
        ...state,
        loading: false,
        accounts: action.payload.accounts,
        transactions: action.payload.transactions,
        beneficiaries: action.payload.beneficiaries,
        loans: action.payload.loans,
        notifications: action.payload.notifications,
      }
    default:
      return state
  }
}

export function BankProvider({ children }) {
  const { user } = useAuth()
  const [state, dispatch] = useReducer(reducer, initialState)

  const loadData = useCallback(() => {
    if (!user) {
      dispatch({
        type: 'LOAD_DATA',
        payload: { accounts: [], transactions: [], beneficiaries: [], loans: [], notifications: [] },
      })
      return
    }

    const accounts = readJson('accounts', []).filter(a => a.userId === user.id)
    const transactions = readJson('transactions', []).filter(t => t.userId === user.id)
    const beneficiaries = readJson('beneficiaries', []).filter(b => b.userId === user.id)
    const loans = readJson('loans', []).filter(l => l.userId === user.id)
    const notifications = readJson('notifications', []).filter(n => n.userId === user.id)

    dispatch({
      type: 'LOAD_DATA',
      payload: { accounts, transactions, beneficiaries, loans, notifications },
    })
  }, [user])

  useEffect(() => {
    loadData()
  }, [loadData])

  const transferFunds = useCallback(async (payload) => {
    try {
      dispatch({ type: 'START' })
      await bankingApi.transferFunds(payload, user?.id)
      loadData()
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message || 'Transfer failed.' })
      throw err
    }
  }, [user, loadData])

  const addBeneficiary = useCallback((beneficiary) => {
    if (!user) return
    const allBeneficiaries = readJson('beneficiaries', [])
    const newBeneficiary = {
      id: Date.now(),
      userId: user.id,
      favorite: false,
      ...beneficiary
    }
    allBeneficiaries.push(newBeneficiary)
    localStorage.setItem('beneficiaries', JSON.stringify(allBeneficiaries))
    loadData()
  }, [user, loadData])

  const editBeneficiary = useCallback((beneficiary) => {
    const allBeneficiaries = readJson('beneficiaries', [])
    const updated = allBeneficiaries.map(b => b.id === beneficiary.id ? { ...b, ...beneficiary } : b)
    localStorage.setItem('beneficiaries', JSON.stringify(updated))
    loadData()
  }, [loadData])

  const deleteBeneficiary = useCallback((id) => {
    const allBeneficiaries = readJson('beneficiaries', [])
    const filtered = allBeneficiaries.filter(b => b.id !== id)
    localStorage.setItem('beneficiaries', JSON.stringify(filtered))
    loadData()
  }, [loadData])

  const toggleFavorite = useCallback((id) => {
    const allBeneficiaries = readJson('beneficiaries', [])
    const updated = allBeneficiaries.map(b => b.id === id ? { ...b, favorite: !b.favorite } : b)
    localStorage.setItem('beneficiaries', JSON.stringify(updated))
    loadData()
  }, [loadData])

  const applyLoan = useCallback(async (loan) => {
    if (!user) return
    try {
      dispatch({ type: 'START' })
      await bankingApi.applyLoan(loan, user.id)
      loadData()
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message || 'Failed to apply for loan.' })
    }
  }, [user, loadData])

  const updateLoanStatus = useCallback((id, status) => {
    const allLoans = readJson('loans', [])
    const updated = allLoans.map(l => l.id === id ? { ...l, status } : l)
    localStorage.setItem('loans', JSON.stringify(updated))
    
    // Add a notification for the loan status update
    const targetLoan = allLoans.find(l => l.id === id)
    if (targetLoan) {
      const allNotifications = readJson('notifications', [])
      allNotifications.unshift({
        id: Date.now(),
        userId: targetLoan.userId,
        category: 'Loan Status Update',
        message: `Your application for ${targetLoan.type} was ${status.toLowerCase()}.`,
        read: false,
        date: new Date().toISOString().slice(0, 10)
      })
      localStorage.setItem('notifications', JSON.stringify(allNotifications))
    }

    loadData()
  }, [loadData])

  const markNotification = useCallback((id) => {
    const allNotifications = readJson('notifications', [])
    const updated = allNotifications.map(n => n.id === id ? { ...n, read: true } : n)
    localStorage.setItem('notifications', JSON.stringify(updated))
    loadData()
  }, [loadData])

  const deleteNotification = useCallback((id) => {
    const allNotifications = readJson('notifications', [])
    const filtered = allNotifications.filter(n => n.id !== id)
    localStorage.setItem('notifications', JSON.stringify(filtered))
    loadData()
  }, [loadData])

  const summary = useMemo(() => {
    const totalBalance = state.accounts.reduce((sum, account) => sum + account.balance, 0)
    const monthlyIncome = state.transactions
      .filter((transaction) => transaction.amount > 0)
      .reduce((sum, transaction) => sum + transaction.amount, 0)
    const monthlyExpenses = state.transactions
      .filter((transaction) => transaction.amount < 0)
      .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)

    return {
      totalBalance,
      monthlyIncome,
      monthlyExpenses,
      totalTransactions: state.transactions.length,
      savingsGrowth: 12.4,
    }
  }, [state.accounts, state.transactions])

  const value = useMemo(
    () => ({
      ...state,
      summary,
      transferFunds,
      addBeneficiary,
      editBeneficiary,
      deleteBeneficiary,
      toggleFavorite,
      applyLoan,
      updateLoanStatus,
      markNotification,
      deleteNotification,
      reload: loadData,
    }),
    [
      addBeneficiary,
      applyLoan,
      deleteBeneficiary,
      deleteNotification,
      editBeneficiary,
      markNotification,
      state,
      summary,
      toggleFavorite,
      transferFunds,
      updateLoanStatus,
      loadData,
    ],
  )

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>
}

export const useBank = () => useContext(BankContext)
