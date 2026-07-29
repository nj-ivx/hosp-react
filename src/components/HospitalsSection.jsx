import { useEffect, useState } from 'react'
import { useLang } from '../context/LangContext'
import { supabase } from '../lib/supabaseClient'

function initials(name) {
  return (name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}

export default function HospitalsSection({ isAdmin, onChange, refreshKey }) {
  const { t } = useLang()
  const [hospitals, setHospitals] = useState([])
  const [error, setError] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    try {
      const { data, error } = await supabase.from('hospitals').select('*').order('created_at', { ascending: true })
      if (error) throw error
      setHospitals(data || [])
      if (onChange) onChange(data || [])
    } catch (err) {
      setError('Couldn\'t load hospitals right now.')
    }
  }

  useEffect(() => { load() }, [refreshKey])

  function openForm(h) {
    setEditId(h ? h.id : '')
    setName(h ? h.name || '' : '')
    setPhone(h ? h.phone || '' : '')
    setAddress(h ? h.address || '' : '')
    setDescription(h ? h.description || '' : '')
    setFormOpen(true)
  }
  function closeForm() { setFormOpen(false) }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    const record = { name, phone, address, description }
    try {
      const { error } = editId
        ? await supabase.from('hospitals').update(record).eq('id', editId)
        : await supabase.from('hospitals').insert([record])
      if (error) throw error
      closeForm()
      await load()
    } catch (err) {
      setError('Couldn\'t save that hospital. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Remove this hospital?')) return
    try {
      const { error } = await supabase.from('hospitals').delete().eq('id', id)
      if (error) throw error
      await load()
    } catch (err) {
      setError('Couldn\'t remove that hospital right now.')
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t.hospitals_title}</h2>
        {isAdmin && (
          <button className="btn btn-ghost" onClick={() => (formOpen ? closeForm() : openForm(null))}>
            {t.add_hospital}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {formOpen && (
        <form className="card" onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="field">
              <label>{t.hospital_name}</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label>{t.hospital_phone}</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>{t.hospital_address}</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="field">
            <label>{t.hospital_description}</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost" onClick={closeForm}>{t.btn_cancel}</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{t.save}</button>
          </div>
        </form>
      )}

      <div className="hospital-grid" style={{ marginTop: 16 }}>
        {hospitals.map((h) => (
          <div className="card hospital-card" key={h.id}>
            <div className="avatar">{initials(h.name)}</div>
            <h3>{h.name}</h3>
            {h.address && <div className="addr">{h.address}</div>}
            {h.description && <p className="desc">{h.description}</p>}
            {h.phone && <p className="desc">{h.phone}</p>}
            {isAdmin && (
              <div className="doc-actions">
                <button className="btn btn-ghost" onClick={() => openForm(h)}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(h.id)}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {hospitals.length === 0 && !error && <div className="empty-state">{t.no_hospitals}</div>}
    </section>
  )
}
