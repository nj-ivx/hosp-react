import { useEffect, useState } from 'react'
import { useLang } from '../context/LangContext'
import { supabase } from '../lib/supabaseClient'

function exportCsv(rows) {
  if (!rows.length) return
  const headers = Object.keys(rows[0])
  const csv = [headers.join(',')]
    .concat(rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')))
    .join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'patients_export.csv'
  link.click()
}

export default function AdminView() {
  const { t } = useLang()
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [error, setError] = useState(null)
  const [savingId, setSavingId] = useState(null)

  async function loadPatients() {
    try {
      const { data, error, count } = await supabase
        .from('patients').select('*', { count: 'exact' }).order('created_at', { ascending: false })
      if (error) throw error
      setPatients(data || [])
    } catch (err) {
      setError('Couldn\'t load patient statistics. The table may be empty or unavailable.')
    }
  }

  async function loadAppointments() {
    try {
      const { data, error } = await supabase.from('appointments').select('*').order('appointment_date', { ascending: true })
      if (error) throw error
      setAppointments(data || [])
    } catch (err) {
      setError('Couldn\'t load appointments right now.')
    }
  }

  useEffect(() => { loadPatients(); loadAppointments() }, [])

  const total = patients.length
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const newThisWeek = patients.filter((p) => new Date(p.created_at).getTime() >= oneWeekAgo).length
  const withAllergies = patients.filter((p) => p.allergies && p.allergies.trim() !== '').length
  const withInsurance = patients.filter((p) => p.insurance_provider && p.insurance_provider.trim() !== '').length
  const recentPatients = patients.slice(0, 8)

  async function updateStatus(id, status) {
    setSavingId(id)
    try {
      const { error } = await supabase.from('appointments').update({ status }).eq('id', id)
      if (error) throw error
      await loadAppointments()
    } catch (err) {
      setError('Couldn\'t update that appointment. Please try again.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="stat-grid">
        <div className="card stat-card"><div className="value">{total}</div><div className="label">{t.stat_total}</div></div>
        <div className="card stat-card"><div className="value">{newThisWeek}</div><div className="label">{t.stat_week}</div></div>
        <div className="card stat-card"><div className="value">{withAllergies}</div><div className="label">{t.stat_allergy}</div></div>
        <div className="card stat-card"><div className="value">{withInsurance}</div><div className="label">{t.stat_insured}</div></div>
      </div>

      <section className="panel">
        <div className="panel-head"><h2>{t.panel_db_access}</h2></div>
        <div className="action-grid">
          <a className="card action-card" href="#/intake" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="icon">📝</span>
            <h3>{t.action_new_intake}</h3>
            <p>{t.action_new_intake_desc}</p>
          </a>
          <a className="card action-card" href="https://supabase.com/dashboard/project/YOUR-PROJECT-REF/editor" target="_blank" rel="noopener" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="icon">🗄️</span>
            <h3>{t.action_supabase}</h3>
            <p>{t.action_supabase_desc}</p>
          </a>
          <div className="card action-card" onClick={() => exportCsv(patients)}>
            <span className="icon">⬇️</span>
            <h3>{t.action_export}</h3>
            <p>{t.action_export_desc}</p>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>{t.panel_recent_patients}</h2></div>
        <div className="card" style={{ padding: '8px 0', overflowX: 'auto' }}>
          <table>
            <thead>
              <tr><th>{t.th_name}</th><th>{t.th_dob}</th><th>{t.th_blood}</th><th>{t.th_insurance}</th><th>{t.th_registered}</th></tr>
            </thead>
            <tbody>
              {recentPatients.map((p) => (
                <tr key={p.id}>
                  <td>{p.first_name} {p.last_name}</td>
                  <td>{p.dob || '—'}</td>
                  <td>{p.blood_type || '—'}</td>
                  <td>{p.insurance_provider || '—'}</td>
                  <td>{p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentPatients.length === 0 && <div className="empty-state">No patient records yet.</div>}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>{t.panel_appointments}</h2></div>
        <div className="card" style={{ padding: '8px 0', overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>{t.th_patient}</th><th>{t.th_hospital}</th><th>{t.th_doctor}</th>
                <th>{t.th_date}</th><th>{t.th_time}</th><th>{t.th_status}</th><th>{t.th_manage}</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <AppointmentRow key={a.id} appt={a} busy={savingId === a.id} onSave={updateStatus} />
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <div className="empty-state">No appointments booked yet.</div>}
        </div>
      </section>
    </>
  )
}

function AppointmentRow({ appt, busy, onSave }) {
  const [status, setStatus] = useState(appt.status || 'pending')
  return (
    <tr>
      <td>{appt.patient_name}<br /><span className="muted" style={{ fontSize: 12 }}>{appt.patient_email}</span></td>
      <td>{appt.hospital_name || '—'}</td>
      <td>{appt.doctor_name || '—'}</td>
      <td>{appt.appointment_date || '—'}</td>
      <td>{appt.appointment_time || '—'}</td>
      <td><span className={`badge ${status === 'confirmed' ? 'badge-user' : 'badge-admin'}`}>{status}</span></td>
      <td>
        <div className="appt-actions">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button className="btn btn-primary" disabled={busy} onClick={() => onSave(appt.id, status)}>
            {busy ? '…' : 'Save'}
          </button>
        </div>
      </td>
    </tr>
  )
}
