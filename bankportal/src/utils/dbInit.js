const defaultUsers = [
  {
    id: 'USR-1001',
    name: 'Alice',
    email: 'alice@smartbank.com',
    phone: '9876543210',
    password: 'Password@123',
    role: 'Customer',
    photo: ''
  },
  {
    id: 'USR-1002',
    name: 'Bob',
    email: 'bob@smartbank.com',
    phone: '9876543211',
    password: 'Password@123',
    role: 'Customer',
    photo: ''
  },
  {
    id: 'USR-1003',
    name: 'Bharath Sai Reddy',
    email: 'student@bankportal.edu',
    phone: '+91 98765 43210',
    password: 'Course@123',
    role: 'Customer',
    photo: ''
  },
  {
    id: 'USR-1004',
    name: 'Admin User',
    email: 'admin@smartbank.com',
    phone: '9876543213',
    password: 'Admin@123',
    role: 'Admin',
    photo: ''
  }
];

const defaultAccounts = [
  {
    id: 'AC-1001',
    userId: 'USR-1001',
    accountNumber: 'SB1001',
    upiId: 'alice@smartbank',
    type: 'Savings',
    balance: 10000,
    status: 'Active',
    growth: '+12.4%'
  },
  {
    id: 'AC-1002',
    userId: 'USR-1002',
    accountNumber: 'SB1002',
    upiId: 'bob@smartbank',
    type: 'Savings',
    balance: 5000,
    status: 'Active',
    growth: '+5.0%'
  },
  {
    id: 'AC-1048',
    userId: 'USR-1003',
    accountNumber: '7421 9084 2290',
    upiId: 'bharath@smartbank',
    type: 'Savings',
    balance: 248500,
    status: 'Active',
    growth: '+12.4%'
  },
  {
    id: 'AC-2217',
    userId: 'USR-1003',
    accountNumber: '6032 7718 4401',
    upiId: 'bharath.current@smartbank',
    type: 'Current',
    balance: 91400,
    status: 'Active',
    growth: '+4.8%'
  },
  {
    id: 'CC-5508',
    userId: 'USR-1003',
    accountNumber: '5508 3822 1109',
    upiId: 'bharath.cc@smartbank',
    type: 'Credit Card',
    balance: -18600,
    status: 'Due in 8 days',
    growth: 'Limit 2L'
  }
];

const defaultTransactions = [
  {
    id: 'TXN-901',
    userId: 'USR-1003',
    title: 'Salary credit',
    account: 'Savings',
    date: '2026-06-18',
    time: '09:00 AM',
    category: 'Income',
    type: 'Credit',
    amount: 82000,
    status: 'Completed',
    channel: 'NEFT'
  },
  {
    id: 'TXN-902',
    userId: 'USR-1003',
    title: 'Rent payment',
    account: 'Savings',
    date: '2026-06-15',
    time: '08:30 PM',
    category: 'Housing',
    type: 'Debit',
    amount: -28000,
    status: 'Completed',
    channel: 'UPI'
  },
  {
    id: 'TXN-903',
    userId: 'USR-1003',
    title: 'Mutual fund SIP',
    account: 'Current',
    date: '2026-06-12',
    time: '10:00 AM',
    category: 'Investments',
    type: 'Debit',
    amount: -12000,
    status: 'Scheduled',
    channel: 'Auto debit'
  },
  {
    id: 'TXN-904',
    userId: 'USR-1003',
    title: 'Client invoice',
    account: 'Current',
    date: '2026-06-10',
    time: '03:15 PM',
    category: 'Income',
    type: 'Credit',
    amount: 46000,
    status: 'Completed',
    channel: 'RTGS'
  },
  {
    id: 'TXN-905',
    userId: 'USR-1003',
    title: 'Card purchase',
    account: 'Credit Card',
    date: '2026-06-09',
    time: '07:45 PM',
    category: 'Shopping',
    type: 'Debit',
    amount: -8400,
    status: 'Completed',
    channel: 'Card'
  }
];

const defaultNotifications = [
  { id: 1, userId: 'USR-1003', category: 'Money Received', message: 'Salary credit received.', read: false, date: '2026-06-18' },
  { id: 2, userId: 'USR-1003', category: 'Security Alert', message: 'Password changed successfully.', read: true, date: '2026-06-18' },
  { id: 3, userId: 'USR-1003', category: 'Loan Approval', message: 'Home loan application approved.', read: false, date: '2026-06-18' },
  { id: 4, userId: 'USR-1003', category: 'Failed Transaction', message: 'Card payment failed at utility merchant.', read: false, date: '2026-06-18' }
];

const defaultBeneficiaries = [
  {
    id: 1,
    userId: 'USR-1003',
    name: 'Aarav Mehta',
    accountNumber: '43219876210',
    bankName: 'HDFC Bank',
    ifsc: 'HDFC0004312',
    favorite: true
  },
  {
    id: 2,
    userId: 'USR-1003',
    name: 'Neha Rao',
    accountNumber: '91807765123',
    bankName: 'ICICI Bank',
    ifsc: 'ICIC0009180',
    favorite: false
  },
  {
    id: 3,
    userId: 'USR-1001',
    name: 'Bob',
    accountNumber: 'SB1002',
    bankName: 'SmartBank',
    ifsc: 'SMRT0001002',
    favorite: true
  },
  {
    id: 4,
    userId: 'USR-1002',
    name: 'Alice',
    accountNumber: 'SB1001',
    bankName: 'SmartBank',
    ifsc: 'SMRT0001001',
    favorite: true
  }
];

const defaultLoans = [
  { id: 'LON-210', userId: 'USR-1003', type: 'Home Loan', amount: 2500000, emi: 23740, status: 'Approved' },
  { id: 'LON-230', userId: 'USR-1003', type: 'Education Loan', amount: 650000, emi: 12240, status: 'Pending' }
];

export function initLocalStorageDb() {
  if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify(defaultUsers));
  }
  if (!localStorage.getItem('accounts')) {
    localStorage.setItem('accounts', JSON.stringify(defaultAccounts));
  }
  if (!localStorage.getItem('transactions')) {
    localStorage.setItem('transactions', JSON.stringify(defaultTransactions));
  }
  if (!localStorage.getItem('notifications')) {
    localStorage.setItem('notifications', JSON.stringify(defaultNotifications));
  }
  if (!localStorage.getItem('beneficiaries')) {
    localStorage.setItem('beneficiaries', JSON.stringify(defaultBeneficiaries));
  }
  if (!localStorage.getItem('loans')) {
    localStorage.setItem('loans', JSON.stringify(defaultLoans));
  }
}
