import { initLocalStorageDb } from '../utils/dbInit'
import { readJson } from '../utils/bankUtils'

// Initialize the database immediately when this module is imported
initLocalStorageDb();

const api = {
  get: () => Promise.reject(new Error("Use mock bankingApi instead")),
  post: () => Promise.reject(new Error("Use mock bankingApi instead")),
}

const wait = (value) =>
  new Promise((resolve) => {
    setTimeout(() => resolve({ data: value }), 250)
  })

const waitFail = (msg) =>
  new Promise((_, reject) => {
    setTimeout(() => reject(new Error(msg)), 250)
  })

export const bankingApi = {
  login: async (credentials) => {
    const users = readJson('users', []);
    const user = users.find(u => u.email.toLowerCase() === credentials.email.toLowerCase());
    
    if (!user || user.password !== credentials.password) {
      return waitFail('Invalid email or password.');
    }
    
    // Check if role matches if login form requires it (support customer, admin etc.)
    if (credentials.role && user.role !== credentials.role) {
      return waitFail(`Access denied: you are not registered as an ${credentials.role}.`);
    }

    const session = {
      token: `jwt-local-${user.id}-${Date.now()}`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        photo: user.photo || ''
      }
    };
    
    localStorage.setItem('currentUser', JSON.stringify(session.user));
    return wait(session);
  },

  register: async (payload) => {
    const users = readJson('users', []);
    const exists = users.some(u => u.email.toLowerCase() === payload.email.toLowerCase());
    if (exists) {
      return waitFail('Email address already registered.');
    }

    const newUserId = `USR-${Date.now()}`;
    const newUser = {
      id: newUserId,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      password: payload.password,
      role: 'Customer',
      photo: ''
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Automatically create a default savings account
    const accounts = readJson('accounts', []);
    const randomAccNum = 'SB' + Math.floor(1000 + Math.random() * 9000);
    const safeName = payload.name.toLowerCase().replace(/\s+/g, '');
    const upiId = `${safeName}@smartbank`;
    
    const newAccount = {
      id: `AC-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: newUserId,
      accountNumber: randomAccNum,
      upiId: upiId,
      type: 'Savings',
      balance: 10000,
      status: 'Active',
      growth: '+0.0%'
    };

    accounts.push(newAccount);
    localStorage.setItem('accounts', JSON.stringify(accounts));

    const session = {
      token: `jwt-local-${newUserId}-${Date.now()}`,
      user: {
        id: newUserId,
        name: payload.name,
        email: payload.email,
        role: 'Customer',
        phone: payload.phone,
        photo: ''
      }
    };

    localStorage.setItem('currentUser', JSON.stringify(session.user));
    return wait(session);
  },

  forgotPassword: (email) => {
    const users = readJson('users', []);
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (!exists) {
      return wait({ message: `If that email exists, reset instructions have been sent.` });
    }
    return wait({ message: `Reset instructions sent to ${email}` });
  },

  resetPassword: () => wait({ message: 'Password reset successfully' }),

  getAccounts: async (userId) => {
    const accounts = readJson('accounts', []);
    if (!userId) return wait(accounts);
    return wait(accounts.filter(a => a.userId === userId));
  },

  getTransactions: async (userId) => {
    const transactions = readJson('transactions', []);
    if (!userId) return wait(transactions);
    return wait(transactions.filter(t => t.userId === userId));
  },

  transferFunds: async (payload) => {
    const accounts = readJson('accounts', []);
    const users = readJson('users', []);
    
    // Find sender account
    const fromAccount = accounts.find(a => a.id === payload.from || a.accountNumber === payload.from);
    if (!fromAccount) {
      return waitFail('Sender account not found.');
    }

    if (fromAccount.balance < payload.amount) {
      return waitFail('Insufficient funds in the selected account.');
    }

    // Resolve receiver account
    let toAccount = null;
    let transferMode = payload.mode || 'UPI';

    if (payload.recipientType === 'UPI') {
      toAccount = accounts.find(a => a.upiId.toLowerCase() === payload.beneficiary.toLowerCase());
      transferMode = 'UPI';
    } else if (payload.recipientType === 'AccountNumber') {
      toAccount = accounts.find(a => a.accountNumber.replaceAll(' ', '') === payload.beneficiary.replaceAll(' ', ''));
      transferMode = 'Account Transfer';
    } else if (payload.recipientType === 'QR') {
      toAccount = accounts.find(a => a.accountNumber === payload.beneficiary.accountNumber);
      transferMode = 'UPI QR';
    } else {
      // Fallback fallback: check by name or number
      toAccount = accounts.find(a => a.accountNumber === payload.beneficiary || a.upiId === payload.beneficiary);
      if (!toAccount) {
        // Search by beneficiary name in standard list
        const bName = payload.beneficiary;
        const matchingUser = users.find(u => u.name.toLowerCase() === bName.toLowerCase());
        if (matchingUser) {
          toAccount = accounts.find(a => a.userId === matchingUser.id);
        }
      }
    }

    if (!toAccount) {
      return waitFail('Recipient account not found. Please verify details.');
    }

    if (toAccount.id === fromAccount.id) {
      return waitFail('Cannot transfer funds to the same account.');
    }

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Update balances
    fromAccount.balance = Number(fromAccount.balance) - Number(payload.amount);
    toAccount.balance = Number(toAccount.balance) + Number(payload.amount);

    localStorage.setItem('accounts', JSON.stringify(accounts));

    const senderUser = users.find(u => u.id === fromAccount.userId) || { name: 'Unknown Sender' };
    const receiverUser = users.find(u => u.id === toAccount.userId) || { name: 'Unknown Receiver' };

    // Create sender transaction entry
    const transactions = readJson('transactions', []);
    const senderTxnId = `TXN-${Date.now()}-S`;
    const senderTxn = {
      id: senderTxnId,
      userId: fromAccount.userId,
      title: `Sent to ${receiverUser.name}`,
      account: fromAccount.type,
      date: dateStr,
      time: timeStr,
      category: payload.category || 'Transfer',
      type: 'Sent',
      amount: -Number(payload.amount),
      status: 'Completed',
      channel: transferMode,
      from: fromAccount.accountNumber,
      to: toAccount.accountNumber
    };
    transactions.unshift(senderTxn);

    // Create receiver transaction entry (only if receiver is registered)
    const receiverTxnId = `TXN-${Date.now()}-R`;
    const receiverTxn = {
      id: receiverTxnId,
      userId: toAccount.userId,
      title: `Received from ${senderUser.name}`,
      account: toAccount.type,
      date: dateStr,
      time: timeStr,
      category: 'Income',
      type: 'Received',
      amount: Number(payload.amount),
      status: 'Completed',
      channel: transferMode,
      from: fromAccount.accountNumber,
      to: toAccount.accountNumber
    };
    transactions.unshift(receiverTxn);

    localStorage.setItem('transactions', JSON.stringify(transactions));

    // Save Notifications
    const notifications = readJson('notifications', []);
    notifications.unshift({
      id: Date.now() + 10,
      userId: fromAccount.userId,
      category: 'Money Sent',
      message: `₹${payload.amount} sent successfully to ${receiverUser.name}.`,
      read: false,
      date: dateStr
    });
    
    notifications.unshift({
      id: Date.now() + 20,
      userId: toAccount.userId,
      category: 'Money Received',
      message: `₹${payload.amount} received from ${senderUser.name}.`,
      read: false,
      date: dateStr
    });
    localStorage.setItem('notifications', JSON.stringify(notifications));

    return wait(senderTxn);
  },

  applyLoan: async (payload, userId) => {
    const loans = readJson('loans', []);
    const newLoan = {
      id: `LON-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: userId,
      type: payload.type,
      amount: payload.amount,
      emi: payload.emi,
      status: 'Pending'
    };
    loans.unshift(newLoan);
    localStorage.setItem('loans', JSON.stringify(loans));
    return wait(newLoan);
  },

  getNotifications: async (userId) => {
    const notifications = readJson('notifications', []);
    if (!userId) return wait(notifications);
    return wait(notifications.filter(n => n.userId === userId));
  },
}

export default api
