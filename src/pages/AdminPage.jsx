import { useState, useEffect } from 'react'
import { Hammer, RotateCcw, BarChart2, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCinema } from '../context/CinemaProvider'
import styles from './AdminPage.module.css'
import axios from 'axios'

export default function AdminPage() {
  const { sessions, refreshSessions } = useCinema()
  const [selectedSession, setSelectedSession] = useState('')
  const [stats, setStats]   = useState(null)
  const [brokenInput, setBrokenInput] = useState('')
  const [seatRows, setSeatRows] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { refreshSessions() }, [])

  async function loadStats() {
    if (!selectedSession) return
    setLoading(true)
    try {
      const data = await axios.get(`/api/admin/sessions/stats/${selectedSession}`).then(res => res.data)
      setStats(data)
      const seats = await axios.get(`/api/seats/${selectedSession}/seats`).then(res => res.data)
      setSeatRows(seats)
    } catch {
      toast.error('Failed to load stats')
    } finally {
      setLoading(false)
    }
  }

  async function handleMarkBroken() {
    const tokens = brokenInput.trim().toUpperCase().split(/[\s,]+/).filter(Boolean)
    if (!tokens.length) return toast.error('Enter at least one seat ID')

    const seatIds = []
    const seatMap = new Map(seatRows.map(seat => [`${seat.row}${seat.col}`, seat.id]))

    for (const token of tokens) {
      if (/^\d+$/.test(token)) {
        seatIds.push(Number(token))
        continue
      }

      const seatId = seatMap.get(token)
      if (!seatId) {
        toast.error(`Seat ${token} not found in this session`)
        return
      }
      seatIds.push(seatId)
    }

    try {
      const res = await axios.post('/api/admin/mark-broken', {
        session_id: Number(selectedSession),
        seat_ids: seatIds,
      }).then(res => res.data)
      toast.success(res.message)
      setBrokenInput('')
      loadStats()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to mark seats')
    }
  }

  async function handleReset() {
    if (!window.confirm(`Reset session ${selectedSession}? All bookings will be lost.`)) return
    try {
      const res = await axios.post('/api/admin/reset-session', null, {
        params: { data: Number(selectedSession) },
      }).then(res => res.data)
      toast.success(res.message)
      setStats(null)
      loadStats()
    } catch {
      toast.error('Reset failed')
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>ADMIN PANEL</h1>
      <p className={styles.subtitle}>Session management, maintenance overrides, and diagnostics</p>

      {/* Session selector */}
      <div className={styles.card}>
        <label className={styles.label}>Select Session</label>
        <div className={styles.row}>
          <select
            className={styles.select}
            value={selectedSession}
            onChange={e => { setSelectedSession(e.target.value); setStats(null) }}
          >
            <option value="">— Choose a session —</option>
            {sessions.map(s => (
              <option key={s.session_id} value={s.session_id}>
                {s.session_id} · {s.movie_title} ({Math.round(s.occupancy_rate * 100)}% full)
              </option>
            ))}
          </select>
          <button
            className={styles.actionBtn}
            onClick={loadStats}
            disabled={!selectedSession || loading}
          >
            <BarChart2 size={13} strokeWidth={1.5} />
            Load Stats
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className={`${styles.card} fade-up`}>
          <div className={styles.cardHeader}>
            <span className={styles.label}>Session Statistics</span>
            <span className={styles.sessionTag}>{stats.session_id} · {stats.movie_name ?? stats.movie_title}</span>
          </div>

          <div className={styles.occupancyRow}>
            <span className={styles.bigNum}>{Math.round(stats.occupancy_rate * 100)}%</span>
            <span className={styles.bigLabel}>occupancy</span>
          </div>

          <div className={styles.breakdown}>
            {Object.entries(stats.breakdown).map(([type, statuses]) => (
              <div key={type} className={styles.breakdownRow}>
                <span className={`${styles.typeName} ${styles['type_' + type]}`}>{type}</span>
                {Object.entries(statuses).map(([status, count]) => (
                  <span key={status} className={styles.statusChip}>
                    {status}: <strong>{count}</strong>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedSession && (
        <>
          {/* Mark broken */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <Hammer size={14} strokeWidth={1.5} color="var(--amber)" />
              <span className={styles.label}>Mark Seats as Broken</span>
            </div>
            <p className={styles.cardNote}>Enter seat IDs separated by commas or spaces (e.g. A5, B12, C7)</p>
            <div className={styles.row}>
              <input
                className={styles.input}
                placeholder="e.g.  A5, B12, C7"
                value={brokenInput}
                onChange={e => setBrokenInput(e.target.value)}
              />
              <button className={styles.actionBtn} onClick={handleMarkBroken}>
                Mark Broken
              </button>
            </div>
          </div>

          {/* Reset */}
          <div className={`${styles.card} ${styles.dangerCard}`}>
            <div className={styles.cardHeader}>
              <AlertTriangle size={14} strokeWidth={1.5} color="#e05252" />
              <span className={styles.label} style={{ color: '#e05252' }}>Danger Zone</span>
            </div>
            <p className={styles.cardNote}>
              Reset the session — clears all bookings and generates a fresh seating grid with new random broken seats.
            </p>
            <button className={styles.dangerBtn} onClick={handleReset}>
              <RotateCcw size={13} strokeWidth={2} />
              Reset Session
            </button>
          </div>
        </>
      )}
    </div>
  )
}
