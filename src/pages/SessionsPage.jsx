import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Film, Trash2, ChevronRight, Armchair } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCinema } from '../context/CinemaProvider'

import styles from './SessionsPage.module.css'
import axios from 'axios'

export default function SessionsPage() {
  const { sessions, refreshSessions, loadingSessions } = useCinema()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [creating, setCreating] = useState(false)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { refreshSessions() }, [refreshSessions])

  async function handleCreate(e) {
    e.preventDefault()
    if (!title.trim()) return
    setCreating(true)
    try {
      const session = await axios.post('/api/sessions/', { movie_name: title }).then(res => res.data)
      toast.success(`Session "${session.movie_name}" created`)
      setTitle('')
      setShowForm(false)
      await refreshSessions()
    } catch {
      toast.error('Failed to create session')
    } finally {
      setCreating(false)
    }
  }

  async function handleDelete(e, sessionId) {
    e.stopPropagation()
    try {
      await axios.delete(`/api/sessions/${sessionId}`)
      toast.success('Session deleted')
      refreshSessions()
    } catch {
      toast.error('Failed to delete session')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>SESSIONS</h1>
          <p className={styles.subtitle}>Select or create a cinema session to begin seating</p>
        </div>
        <button className={styles.newBtn} onClick={() => setShowForm(v => !v)}>
          <Plus size={14} strokeWidth={2} />
          New Session
        </button>
      </div>

      {showForm && (
        <form className={`${styles.form} fade-up`} onSubmit={handleCreate}>
          <div className={styles.formInner}>
            <Film size={16} color="var(--amber)" strokeWidth={1.5} />
            <input
              className={styles.input}
              placeholder="Movie title…"
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
            />
            <button type="submit" className={styles.submitBtn} disabled={creating}>
              {creating ? 'Creating…' : 'Create'}
            </button>
            <button type="button" className={styles.cancelBtn} onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loadingSessions ? (
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <span>Loading sessions…</span>
        </div>
      ) : sessions.length === 0 ? (
        <div className={styles.empty}>
          <Armchair size={48} strokeWidth={0.8} color="var(--border-light)" />
          <p>No sessions yet. Create one above.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {sessions.map((s, i) => (
            <div
              key={s.session_id}
              className={styles.card}
              style={{ animationDelay: `${i * 40}ms` }}
              onClick={() => navigate(`/sessions/${s.session_id}`)}
            >
              <div className={styles.cardTop}>
                <span className={styles.sessionId}>{s.session_id}</span>
                <button
                  className={styles.deleteBtn}
                  onClick={(e) => handleDelete(e, s.session_id)}
                  title="Delete session"
                >
                  <Trash2 size={13} strokeWidth={1.5} />
                </button>
              </div>

              <h2 className={styles.movieTitle}>{s.movie_title}</h2>

              <div className={styles.stats}>
                <div className={styles.stat}>
                  <span className={styles.statVal}>{s.available_seats}</span>
                  <span className={styles.statLabel}>Available</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statVal}>{s.booked_seats}</span>
                  <span className={styles.statLabel}>Booked</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statVal}>{Math.round(s.occupancy_rate * 100)}%</span>
                  <span className={styles.statLabel}>Full</span>
                </div>
              </div>

              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${s.occupancy_rate * 100}%` }}
                />
              </div>

              <div className={styles.cardFooter}>
                <span className={styles.totalSeats}>{s.total_seats} total seats</span>
                <ChevronRight size={14} color="var(--text-dim)" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
