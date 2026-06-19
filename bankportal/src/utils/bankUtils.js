export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

export const calculateEmi = (amount, annualRate, years) => {
  const principal = Number.isFinite(amount) ? amount : 0
  const months = Math.max(Number.isFinite(years) ? years * 12 : 1, 1)
  const monthlyRate = annualRate / 12 / 100
  const multiplier = (1 + monthlyRate) ** months

  return Math.round((principal * monthlyRate * multiplier) / (multiplier - 1 || 1))
}

export const validateEmail = (email) => /\S+@\S+\.\S+/.test(email)

export const getPasswordStrength = (password) => {
  let score = 0

  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  return ['Weak', 'Fair', 'Good', 'Strong'][Math.max(score - 1, 0)]
}

export const toCsv = (rows) => {
  const headers = ['ID', 'Title', 'Account', 'Date', 'Type', 'Amount', 'Status', 'Channel']
  const body = rows.map((row) =>
    [row.id, row.title, row.account, row.date, row.type, row.amount, row.status, row.channel].join(','),
  )

  return [headers.join(','), ...body].join('\n')
}

export const createId = (prefix) => {
  const randomId = globalThis.crypto?.randomUUID?.() || `${new Date().getTime()}`

  return `${prefix}-${randomId}`
}

export const readJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)

    return value ? JSON.parse(value) : fallback
  } catch {
    localStorage.removeItem(key)
    return fallback
  }
}
