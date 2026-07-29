import { useEffect, useState } from 'react'
import { useLang } from '../context/LangContext'
import { supabase } from '../lib/supabaseClient'

function initials(name) {
  return (name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}

export default function DoctorsSection({ isAdmin, hospitals }) {
  const { t } = useLang()
  const [doctors, setDoctors] = useState([])
  const [error, setError] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState('')
  const [name, setName] = useState('')
  const [hospitalId, setHospitalId] = useState('')
  const [department, setDepartment] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    try {
      const { data, error } = await supabase.from('doctors').select('*').order('created_at', { ascending: true })
      if (error) throw error
      setDoctors(data || [])
    } catch (err) {
      setError('Couldn\'t load doctors right now.')
    }
  }

  useEffect(() => { load() }, [])

  function openForm(doc) {
    setEditId(doc ? doc.id : '')
    setName(doc ? doc.name || '' : '')
    setHospitalId(doc ? doc.hospital_id || '' : '')
    setDepartment(doc ? doc.department || '' : '')
    setSpecialty(doc ? doc.specialty || '' : '')
    setBio(doc ? doc.bio || '' : '')
    setFormOpen(true)
  }
  function closeForm() { setFormOpen(false) }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    const record = { name, hospital_id: hospitalId || null, department, specialty, bio }
    try {
      const { error } = editId
        ? await supabase.from('doctors').update(record).eq('id', editId)
        : await supabase.from('doctors').insert([record])
      if (error) throw error
      closeForm()
      await load()
    } catch (err) {
      setError('Couldn\'t save that doctor. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Remove this doctor?')) return
    try {
      const { error } = await supabase.from('doctors').delete().eq('id', id)
      if (error) throw error
      await load()
    } catch (err) {
      setError('Couldn\'t remove that doctor right now.')
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t.doctors_title}</h2>
        {isAdmin && (
          <button className="btn btn-ghost" onClick={() => (formOpen ? closeForm() : openForm(null))}>
            {t.add_doctor}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {formOpen && (
        <form className="card" onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="field">
              <label>{t.doctor_name}</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label>{t.label_hospital}</label>
              <select value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>
                <option value="">{t.select_option}</option>
                {hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label>{t.doctor_department}</label>
              <input value={department} onChange={(e) => setDepartment(e.target.value)} />
            </div>
            <div className="field">
              <label>{t.doctor_specialty}</label>
              <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>{t.doctor_bio}</label>
            <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost" onClick={closeForm}>{t.btn_cancel}</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{t.save}</button>
          </div>
        </form>
      )}

      <div className="doctor-grid" style={{ marginTop: 16 }}>
        {doctors.map((doc) => {
          const hospital = hospitals.find((h) => h.id === doc.hospital_id)
          return (
            <div className="card doctor-card" key={doc.id}>
              <div className="avatar">{initials(doc.name)}</div>
              <h3>{doc.name}</h3>
              <div className="dept">{doc.department || doc.specialty || ''}</div>
              {hospital && <p className="bio" style={{ fontWeight: 600, color: 'var(--ink)' }}>{hospital.name}</p>}
              {doc.bio && <p className="bio">{doc.bio}</p>}
              {isAdmin && (
                <div className="doc-actions">
                  <button className="btn btn-ghost" onClick={() => openForm(doc)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(doc.id)}>Delete</button>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {doctors.length === 0 && !error && <div className="empty-state">{t.no_doctors}</div>}
    </section>
  )
}
