import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { shiftsApi } from '../api/client'
import type { Shift } from '../api/client'
import './Shifts.css'

const emptyForm = {
  title: '',
  description: '',
  date: '',
  startTime: '',
  endTime: '',
  hourlyRate: '',
  location: '',
}

export function VenueHome() {
  const { user, token } = useAuth()
  const [shifts, setShifts] = useState<Shift[]>([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loadShifts = async () => {
    const { shifts } = await shiftsApi.list()
    setShifts(shifts.filter((s) => s.venueId === user!.id))
  }

  useEffect(() => {
    loadShifts()
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await shiftsApi.create(
        {
          title: form.title,
          description: form.description || undefined,
          shiftDate: `${form.date}T00:00:00`,
          startTime: `${form.startTime}:00`,
          endTime: `${form.endTime}:00`,
          hourlyRate: parseFloat(form.hourlyRate),
          location: form.location,
        },
        token!,
      )
      setForm(emptyForm)
      await loadShifts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create shift')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = async (id: number) => {
    await shiftsApi.cancel(id, token!)
    await loadShifts()
  }

  const handleAccept = async (shiftId: number, bartenderId: string) => {
    await shiftsApi.accept(shiftId, bartenderId, token!)
    await loadShifts()
  }

  const handleReject = async (shiftId: number, bartenderId: string) => {
    await shiftsApi.reject(shiftId, bartenderId, token!)
    await loadShifts()
  }

  return (
    <>
      <h2 className="section-title">Post a new shift</h2>
      {error && <p className="auth-error">{error}</p>}
      <form className="shift-form" onSubmit={handleSubmit}>
        <label className="full-width">
          Title
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </label>
        <label className="full-width">
          Description
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <label>
          Date
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
        </label>
        <label>
          Hourly rate
          <input
            type="number"
            step="0.01"
            value={form.hourlyRate}
            onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
            required
          />
        </label>
        <label>
          Start time
          <input
            type="time"
            value={form.startTime}
            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            required
          />
        </label>
        <label>
          End time
          <input
            type="time"
            value={form.endTime}
            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            required
          />
        </label>
        <label className="full-width">
          Location
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            required
          />
        </label>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Posting...' : 'Post shift'}
        </button>
      </form>

      <h2 className="section-title">My shifts</h2>
      <div className="shift-list">
        {shifts.length === 0 && <p>No shifts posted yet.</p>}
        {shifts.map((shift) => (
          <div className="shift-card" key={shift.id}>
            <span className="shift-status">{shift.status}</span>
            <h3>{shift.title}</h3>
            <div className="shift-meta">
              {shift.location} · {new Date(shift.shiftDate).toLocaleDateString()} · {shift.startTime.slice(0, 5)}–
              {shift.endTime.slice(0, 5)} · ${shift.hourlyRate}/hr
            </div>
            {shift.status === 'Open' && (
              <button onClick={() => handleCancel(shift.id)}>Cancel shift</button>
            )}
            {shift.status === 'Filled' && shift.acceptedByName && (
              <p>
                Accepted by <strong>{shift.acceptedByName}</strong>
              </p>
            )}
            {shift.status === 'Open' && shift.requests.some((r) => r.status === 'Pending') && (
              <div className="shift-requests">
                <strong>Requests</strong>
                {shift.requests
                  .filter((r) => r.status === 'Pending')
                  .map((r) => (
                    <div className="shift-request-row" key={r.bartenderId}>
                      <span>{r.bartenderName ?? r.bartenderId}</span>
                      <div className="actions">
                        <button onClick={() => handleAccept(shift.id, r.bartenderId)}>Accept</button>
                        <button onClick={() => handleReject(shift.id, r.bartenderId)}>Reject</button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
