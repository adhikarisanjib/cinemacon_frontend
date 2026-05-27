import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, X, TicketX } from 'lucide-react'
import toast from 'react-hot-toast'
import styles from './BookingsPage.module.css'
import axios from 'axios'

export default function BookingsPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  async function load() {
    try {
      const data = await axios.get(`/api/bookings/${sessionId}`).then(res => res.data)
      setBookings(data)
    } catch {
      toast.error('Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [sessionId])

  async function handleCancel(bookingId) {
    try {
      await axios.delete(`/api/bookings/cancel/${bookingId}`)
      toast.success('Booking cancelled')
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Cancellation failed')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate(`/sessions/${sessionId}`)}>
          <ArrowLeft size={14} strokeWidth={2} />
          Seating Plan
        </button>
        <div>
          <h1 className={styles.title}>BOOKINGS</h1>
          <p className={styles.subtitle}>Session {sessionId} · {bookings.length} active booking{bookings.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}><div className={styles.spinner} /></div>
      ) : bookings.length === 0 ? (
        <div className={styles.empty}>
          <TicketX size={40} strokeWidth={0.8} color="var(--border-light)" />
          <p>No active bookings for this session.</p>
        </div>
      ) : (
        <div className={styles.list}>
          {bookings.map((b, i) => (
            <div key={b.id} className={styles.card} style={{ animationDelay: `${i * 30}ms` }}>
              <div className={styles.cardTop}>
                <div>
                  <span className={styles.bookingId}>{b.id}</span>
                  <div className={styles.pref}>{b.seat_preferences} · {b.group_size} person{b.group_size > 1 ? 's' : ''}</div>
                  {b.seat_mix && (
                    <div className={styles.pref}>
                      mix: {b.seat_mix}
                    </div>
                  )}
                </div>
                <button
                  className={styles.cancelBtn}
                  onClick={() => handleCancel(b.id)}
                  title="Cancel booking"
                >
                  <X size={13} strokeWidth={2} />
                  Cancel
                </button>
              </div>

              <div className={styles.seats}>
                {b.booked_seats.map(sid => (
                  <span key={sid} className={styles.seatBadge}>{sid}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
