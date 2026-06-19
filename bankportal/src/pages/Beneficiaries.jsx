import { useState } from 'react'
import { useBank } from '../context/BankContext'

const emptyForm = { name: '', accountNumber: '', bankName: '', ifsc: '' }

export default function Beneficiaries() {
  const { beneficiaries, addBeneficiary, editBeneficiary, deleteBeneficiary, toggleFavorite } = useBank()
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()

    if (editingId) {
      editBeneficiary({ id: editingId, favorite: false, ...form })
    } else {
      addBeneficiary(form)
    }

    setForm(emptyForm)
    setEditingId(null)
  }

  function edit(beneficiary) {
    setEditingId(beneficiary.id)
    setForm({
      name: beneficiary.name,
      accountNumber: beneficiary.accountNumber,
      bankName: beneficiary.bankName,
      ifsc: beneficiary.ifsc,
    })
  }

  return (
    <div className="split-layout">
      <section className="panel">
        <div className="section-heading">
          <h2>Saved Beneficiaries</h2>
          <span>{beneficiaries.length} active</span>
        </div>
        <div className="beneficiary-list">
          {beneficiaries.map((beneficiary) => (
            <article className="beneficiary-card" key={beneficiary.id}>
              <div>
                <strong>{beneficiary.name}</strong>
                <p>{beneficiary.bankName} / {beneficiary.accountNumber} / {beneficiary.ifsc}</p>
              </div>
              <div className="inline-actions">
                <button type="button" className="text-action" onClick={() => toggleFavorite(beneficiary.id)}>
                  {beneficiary.favorite ? 'Favorite' : 'Make favorite'}
                </button>
                <button type="button" className="text-action" onClick={() => edit(beneficiary)}>Edit</button>
                <button type="button" className="text-action" onClick={() => deleteBeneficiary(beneficiary.id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="panel">
        <div className="section-heading">
          <h2>{editingId ? 'Edit Beneficiary' : 'Add Beneficiary'}</h2>
          <span>Name, account, bank, IFSC</span>
        </div>
        <form className="form-grid" onSubmit={handleSubmit}>
          {[
            ['name', 'Name'],
            ['accountNumber', 'Account Number'],
            ['bankName', 'Bank Name'],
            ['ifsc', 'IFSC Code'],
          ].map(([field, label]) => (
            <label key={field}>
              {label}
              <input value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} required />
            </label>
          ))}
          <button type="submit" className="primary-action">{editingId ? 'Save changes' : 'Add beneficiary'}</button>
        </form>
      </section>
    </div>
  )
}
