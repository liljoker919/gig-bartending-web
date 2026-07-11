import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../context/useAuth'
import { shiftsApi } from '../api/client'
import type { Shift } from '../api/client'
import './Shifts.css'

export function BartenderHome() {
  const { user, token } = useAuth()
  const [openShifts, setOpenShifts] = useState<Shift[]>([])
  const [myShifts, setMyShifts] = useState<Shift[]>([])
  const [error, setError] = useState<string | null>(null)

  const loadShifts = async () => {
    const { shifts } = await shiftsApi.list()
    setOpenShifts(shifts.filter((s) => s.status === 'Open'))
    setMyShifts(shifts.filter((s) => s.acceptedBy === user!.id))
  }

  useEffect(() => {
    // loadShifts is async; its setState calls run in a microtask after
    // the initial fetch resolves, not synchronously within this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadShifts()
  }, [])

  const handleRequest = async (id: number) => {
    setError(null)
    try {
      await shiftsApi.requestShift(id, token!)
      await loadShifts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request shift')
    }
  }

  const renderShift = (shift: Shift, action?: ReactNode) => (
    <div className="shift-card" key={shift.id}>
      <span className="shift-status">{shift.status}</span>
      <h3>{shift.title}</h3>
      <div className="shift-meta">
        {shift.venueName} · {shift.location} · {new Date(shift.shiftDate).toLocaleDateString()} ·{' '}
        {shift.startTime.slice(0, 5)}–{shift.endTime.slice(0, 5)} · ${shift.hourlyRate}/hr
      </div>
      {action}
    </div>
  )

  return (
    <>
      {error && <p className="auth-error">{error}</p>}

      <h2 className="section-title">My accepted shifts</h2>
      <div className="shift-list">
        {myShifts.length === 0 && <p>No accepted shifts yet.</p>}
        {myShifts.map((shift) => renderShift(shift))}
      </div>

      <h2 className="section-title">Open shifts</h2>
      <div className="shift-list">
        {openShifts.length === 0 && <p>No open shifts right now.</p>}
        {openShifts.map((shift) =>
          renderShift(
            shift,
            shift.requestedBy.includes(user!.id) ? (
              <em>Requested</em>
            ) : (
              <button onClick={() => handleRequest(shift.id)}>Request shift</button>
            ),
          ),
        )}
      </div>
    </>
  )
}
