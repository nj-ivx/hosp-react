import { useEffect, useState } from 'react'
import { useLang } from '../context/LangContext'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

export default function PatientView() {
  const { t } = useLang()
  const { session } = useAuth()
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const [{ data: p, error: pErr }, { data: a, error: aErr }] = await Promise.all([
          supabase.from('patients').select('id').eq('email', session.user.email),
          supabase.from('appointments').select('*').eq('user_id', session.user.id).order('appointment_date', { ascending: true }),
        ])
        if (pErr) throw pErr
        if (aErr) throw aErr
        setPatients(p || [])
        setAppointments(a || [])
      } catch (err) {
        setError("Couldn't load your records right now.")
      }
    }
    if (session) load()
  }, [session])

  const upcoming = appointments.find(
    (a) => a.status !== 'cancelled' && new Date(a.appointment_date) >= new Date(new Date().toDateString())
  )

  return (
    <>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="stat-grid cols-3">
        <div className="card stat-card"><div className="value">{patients.length}</div><div className="label">{t.stat_my_submissions}</div></div>
        <div className="card stat-card"><div className="value">{appointments.length}</div><div className="label">{t.stat_my_appointments}</div></div>
        <div className="card stat-card"><div className="value">{upcoming ? upcoming.appointment_date : '—'}</div><div className="label">{t.stat_next_appointment}</div></div>
      </div>

      <section className="panel">
        <div className="action-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <a className="card action-card" href="#/intake" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="icon">📝</span>
            <h3>{t.action_start_registration}</h3>
            <p>{t.action_start_registration_desc}</p>
          </a>
          <a className="card action-card" href="#/book" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="icon">📅</span>
            <h3>{t.action_book_appt}</h3>
            <p>{t.action_book_appt_desc}</p>
          </a>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>{t.my_appointments_title}</h2></div>
        <div className="card" style={{ padding: '8px 0', overflowX: 'auto' }}>
          <table>
            <thead>
              <tr><th>{t.th_hospital}</th><th>{t.th_doctor}</th><th>{t.th_date}</th><th>{t.th_time}</th><th>{t.th_status}</th></tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>{a.hospital_name || '—'}</td>
                  <td>{a.doctor_name || '—'}</td>
                  <td>{a.appointment_date || '—'}</td>
                  <td>{a.appointment_time || '—'}</td>
                  <td><span className={`badge ${a.status === 'confirmed' ? 'badge-user' : 'badge-admin'}`}>{a.status || 'pending'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <div className="empty-state">{t.no_appointments}</div>}
        </div>
      </section>
    </>
  )
}
