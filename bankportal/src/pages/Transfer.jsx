import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useBank } from '../context/BankContext'
import { formatCurrency, readJson } from '../utils/bankUtils'

export default function Transfer() {
  const { accounts, transferFunds, loading, error: bankError } = useBank()
  const location = useLocation()
  const locationState = location.state || {}
  const queryCategory = new URLSearchParams(location.search).get('category')

  const [activeTab, setActiveTab] = useState('AccountNumber') // 'AccountNumber', 'UPI', 'QR'
  const [selectedFromAccount, setSelectedFromAccount] = useState('')
  const [recipient, setRecipient] = useState(locationState.accountNumber || '')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(queryCategory || 'Transfer')
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // QR Scanning State
  const [qrScanning, setQrScanning] = useState(false)
  const [scannedData, setScannedData] = useState(null) // { accountNumber, name, upiId }
  const [cameraError, setCameraError] = useState('')

  const fromAccountId = selectedFromAccount || accounts[0]?.id || ''

  // Get all registered accounts (to populate simulated QR scan select)
  const allSystemAccounts = useMemo(() => {
    try {
      const accs = readJson('accounts', [])
      const users = readJson('users', [])
      // Map user name to accounts for easier selection
      return accs.map(acc => {
        const u = users.find(usr => usr.id === acc.userId)
        return {
          ...acc,
          userName: u ? u.name : 'Unknown User'
        }
      })
    } catch {
      return []
    }
  }, [])

  async function handleTransfer(e) {
    if (e) e.preventDefault()
    setMessage('')
    setErrorMessage('')

    const parsedAmount = Number(amount)
    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMessage('Please enter an amount greater than zero.')
      return
    }

    const payload = {
      from: fromAccountId,
      amount: parsedAmount,
      category: category,
    }

    if (activeTab === 'AccountNumber') {
      payload.beneficiary = recipient
      payload.recipientType = 'AccountNumber'
    } else if (activeTab === 'UPI') {
      payload.beneficiary = recipient
      payload.recipientType = 'UPI'
    } else if (activeTab === 'QR') {
      if (!scannedData) {
        setErrorMessage('Please scan a QR Code first.')
        return
      }
      payload.beneficiary = scannedData
      payload.recipientType = 'QR'
    }

    try {
      await transferFunds(payload)
      setMessage(`Successfully transferred ₹${parsedAmount} to recipient.`)
      // Clear inputs
      setRecipient('')
      setAmount('')
      setScannedData(null)
      setQrScanning(false)
    } catch (transferError) {
      setErrorMessage(transferError.message || 'Transfer failed. Please check recipient details.')
    }
  }

  // QR Code Camera Handlers
  const handleQrScan = (data) => {
    if (data) {
      try {
        const parsed = JSON.parse(data)
        if (parsed.accountNumber && parsed.upiId) {
          setScannedData(parsed)
          setQrScanning(false)
          setMessage('QR Code scanned successfully! Recipient loaded.')
        } else {
          setErrorMessage('Invalid QR Code format.')
        }
      } catch {
        // Direct string scanner (e.g. if the QR just contains the upiId or accountNumber)
        setScannedData({
          accountNumber: data,
          upiId: data,
          name: 'QR Pay Recipient'
        })
        setQrScanning(false)
        setMessage('QR Code scanned! Details resolved.')
      }
    }
  }

  // Trigger simulated scan
  const handleSimulateScan = (accountJson) => {
    if (!accountJson) return
    const acc = JSON.parse(accountJson)
    handleQrScan(JSON.stringify({
      accountNumber: acc.accountNumber,
      name: acc.userName,
      upiId: acc.upiId
    }))
  }

  return (
    <div className="split-layout">
      <section className="panel">
        <div className="section-heading">
          <h2>Fund Transfer</h2>
          <span>Send money instantly</span>
        </div>

        <div className="segmented-control" style={{ marginBottom: '20px' }}>
          <button
            type="button"
            className={activeTab === 'AccountNumber' ? 'selected' : ''}
            onClick={() => { setActiveTab('AccountNumber'); setErrorMessage(''); setMessage(''); }}
          >
            Account Number
          </button>
          <button
            type="button"
            className={activeTab === 'UPI' ? 'selected' : ''}
            onClick={() => { setActiveTab('UPI'); setErrorMessage(''); setMessage(''); }}
          >
            UPI ID
          </button>
          <button
            type="button"
            className={activeTab === 'QR' ? 'selected' : ''}
            onClick={() => { setActiveTab('QR'); setErrorMessage(''); setMessage(''); }}
          >
            Scan QR Code
          </button>
        </div>

        <form className="form-grid" onSubmit={handleTransfer}>
          <label>
            From account
            <select
              value={fromAccountId}
              onChange={(e) => setSelectedFromAccount(e.target.value)}
              required
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.type} - {acc.accountNumber} (Bal: {formatCurrency(acc.balance)})
                </option>
              ))}
            </select>
          </label>

          {activeTab === 'AccountNumber' && (
            <>
              <label>
                Recipient Account Number
                <input
                  type="text"
                  placeholder="e.g. SB1002"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  required
                />
              </label>
              <label>
                IFSC Code (Optional)
                <input type="text" placeholder="e.g. SMRT0001002" />
              </label>
            </>
          )}

          {activeTab === 'UPI' && (
            <label>
              Recipient UPI ID
              <input
                type="text"
                placeholder="e.g. bob@smartbank"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
              />
            </label>
          )}

          {activeTab === 'QR' && (
            <div style={{ display: 'grid', gap: '16px' }}>
              <div
                style={{
                  border: '1px dashed var(--line)',
                  borderRadius: '8px',
                  padding: '20px',
                  textAlign: 'center',
                  background: 'var(--surface-strong)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '200px'
                }}
              >
                {qrScanning ? (
                  <div style={{ width: '100%', maxWidth: '360px', borderRadius: '8px', overflow: 'hidden' }}>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--muted)' }}>
                      Camera scanning is disabled in this demo build. Use the simulated QR selector below.
                    </p>
                    <button
                      type="button"
                      className="secondary-action"
                      style={{ marginTop: '12px' }}
                      onClick={() => setQrScanning(false)}
                    >
                      Close Camera
                    </button>
                  </div>
                ) : scannedData ? (
                  <div style={{ textAlign: 'left', width: '100%' }}>
                    <strong style={{ color: 'var(--success)' }}>✓ Scanned Recipient Loaded</strong>
                    <div style={{ marginTop: '8px', padding: '12px', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '8px' }}>
                      <p style={{ margin: '0 0 4px 0' }}><strong>Name:</strong> {scannedData.name}</p>
                      <p style={{ margin: '0 0 4px 0' }}><strong>Account No:</strong> {scannedData.accountNumber}</p>
                      <p style={{ margin: '0' }}><strong>UPI ID:</strong> {scannedData.upiId}</p>
                    </div>
                    <button
                      type="button"
                      className="text-action"
                      style={{ marginTop: '10px' }}
                      onClick={() => setScannedData(null)}
                    >
                      Rescan QR Code
                    </button>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      className="primary-action"
                      onClick={() => {
                        setQrScanning(true)
                        setCameraError('Use simulated QR scan for this local demo.')
                      }}
                    >
                      Scan recipient QR Code
                    </button>
                    {cameraError && <p style={{ color: 'var(--danger)', marginTop: '8px', fontSize: '13px' }}>{cameraError}</p>}
                  </div>
                )}
              </div>

              {/* Simulated QR Code Scan (High usability testing fallback) */}
              {!scannedData && (
                <div style={{ border: '1px solid var(--line)', padding: '14px', borderRadius: '8px', background: 'var(--surface)' }}>
                  <strong style={{ display: 'block', fontSize: '13px', marginBottom: '8px' }}>Simulate Scan QR Code (For Demo/Testing)</strong>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                      onChange={(e) => handleSimulateScan(e.target.value)}
                      defaultValue=""
                      style={{ flex: '1', minHeight: '38px', padding: '4px 8px' }}
                    >
                      <option value="" disabled>Select User Account to scan...</option>
                      {allSystemAccounts
                        .filter(acc => acc.userId !== (accounts[0]?.userId))
                        .map(acc => (
                          <option key={acc.id} value={JSON.stringify(acc)}>
                            {acc.userName} ({acc.upiId})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          <label>
            Amount
            <input
              type="number"
              placeholder="Enter transfer amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </label>

          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Transfer">Transfer</option>
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Shopping">Shopping</option>
              <option value="Bills">Bills</option>
              <option value="Investments">Investments</option>
              <option value="Housing">Housing</option>
            </select>
          </label>

          {message && <p role="status" style={{ color: 'var(--success)', fontWeight: 'bold', margin: '0' }}>{message}</p>}
          {errorMessage && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 'bold', margin: '0' }}>{errorMessage}</p>}
          {bankError && !errorMessage && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 'bold', margin: '0' }}>{bankError}</p>}

          <button
            type="submit"
            className="primary-action"
            disabled={loading || (activeTab === 'QR' && !scannedData)}
          >
            {loading ? 'Processing...' : 'Transfer now'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Transfer Controls</h2>
          <span>Accessible workflow</span>
        </div>
        <ul className="plain-list">
          <li>Select the transfer mechanism: Account Number, UPI ID, or instant QR Code Scan.</li>
          <li>For QR scans, use a webcam or select a simulated user to mock scan in testing.</li>
          <li>Transfers adjust sender/receiver balances and generate notifications in real time.</li>
          <li>Select transaction categories to track expenses on your Analytics Dashboard.</li>
        </ul>
      </section>
    </div>
  )
}
