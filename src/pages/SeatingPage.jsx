import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, Zap, BarChart2, ListChecks, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCinema } from '../context/CinemaProvider'
import SeatGrid from '../components/SeatGrid'
import BookingPanel from '../components/BookingPanel'
import ScatterReport from '../components/ScatterReport'
import styles from './SeatingPage.module.css'
import axios from 'axios'

const TYPE_COLORS = {
  regular: { backrest: 'linear-gradient(180deg, #3a4a5c 0%, #2c3a4a 100%)', base: '#27ae60' },
  vip: { backrest: 'linear-gradient(180deg, #7c4dcc 0%, #5e35b1 100%)', base: '#27ae60' },
  disability: { backrest: 'linear-gradient(180deg, #2ecc71 0%, #1aaa56 100%)', base: '#27ae60' },
  broken: { backrest: 'linear-gradient(180deg, #4a2020 0%, #321515 100%)', base: '#1a0a0a' },
}

const STATUS_COLORS = {
  available: '#27ae60',
  booked: '#c0392b',
  broken: '#2a1515',
  reserved: '#e8a820',
}

const TABS = [
  { id: 'book',    label: 'Book Seats',   icon: Users },
  { id: 'scatter', label: 'Scatter Analysis', icon: BarChart2 },
]

export default function SeatingPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const { activeSession, seats, loadingSeats, loadSession, refreshSeats } = useCinema()

  const [tab, setTab]               = useState('book')
  const [scatterData, setScatterData] = useState(null)
  const [lastBooked, setLastBooked] = useState([])
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    loadSession(sessionId)
  }, [sessionId, loadSession])

  const seatList = Array.isArray(seats) ? seats : []

  const handleBook = useCallback(async (payload) => {
    try {
      const result = await axios.post('/api/bookings/', payload).then(res => res.data)
      const mixLabel = result.seat_mix ? ` (${result.seat_mix})` : ''
      toast.success(`Booked ${result.booked_seats?.join(', ') || 'seats'}${mixLabel} · Ref: ${result.id}`)
      setLastBooked(result.booked_seats || [])
      await refreshSeats(sessionId)
      // Clear highlight after 3s
      setTimeout(() => setLastBooked([]), 3000)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Booking failed'
      toast.error(msg)
    }
  }, [sessionId, refreshSeats])

  const handleScatter = useCallback(async () => {
    try {
      const data = await axios.get(`/api/seats/${sessionId}/scatter-report`).then(res => res.data)
      setScatterData(data)
      setTab('scatter')
    } catch {
      toast.error('Failed to load scatter report')
    }
  }, [sessionId])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      await refreshSeats(sessionId)
    } finally {
      setRefreshing(false)
    }
  }, [sessionId, refreshSeats])

  if (!activeSession && loadingSeats) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <span>Loading seating plan…</span>
      </div>
    )
  }

  if (!activeSession) return null

  const occupancy = Math.round(activeSession.occupancy_rate * 100)

  return (
    <div className={styles.page}>
      {/*  Top bar  */}
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => navigate('/sessions')}>
          <ArrowLeft size={14} strokeWidth={2} />
          Sessions
        </button>

        <div className={styles.sessionInfo}>
          <span className={styles.sessionId}>{activeSession.session_id}</span>
          <h1 className={styles.movieTitle}>{activeSession.movie_title}</h1>
        </div>

        <div className={styles.occupancyBar}>
          <span className={styles.occupancyLabel}>{occupancy}% full</span>
          <div className={styles.track}>
            <div className={styles.fill} style={{ width: `${occupancy}%` }} />
          </div>
          <span className={styles.seats}>
            {activeSession.available_seats} / {activeSession.total_seats} free
          </span>
        </div>

        <div className={styles.topActions}>
          <button className={styles.iconBtn} onClick={handleRefresh} title="Refresh">
            <RefreshCw size={14} strokeWidth={2} className={refreshing ? styles.spinning : ''} />
          </button>
          <button className={styles.iconBtn} onClick={() => navigate(`/sessions/${sessionId}/bookings`)} title="View bookings">
            <ListChecks size={14} strokeWidth={2} />
          </button>
          <button className={styles.scatterBtn} onClick={handleScatter}>
            <Zap size={13} strokeWidth={2} />
            Scatter Report
          </button>
        </div>
      </div>

      {/*  Legend  */}
      <div className={styles.legend}>
        {/* TYPE swatches — mini 3D seats matching actual seat visuals */}
        <div className={styles.legendGroup}>
          <span className={styles.legendGroupLabel}>SEAT TYPE</span>
          {[
            { label: 'Regular', type: 'regular' },
            { label: 'VIP', type: 'vip' },
            { label: 'Accessibility', type: 'disability' },
            { label: 'Broken', type: 'broken' },
          ].map(({ label, type }) => (
            <div key={label} className={styles.legendItem}>
              <div className={styles.legendSeat3d}>
                <div className={styles.legendBackrest} style={{ background: TYPE_COLORS[type].backrest }} />
                <div className={styles.legendBase} style={{ background: TYPE_COLORS[type].base }} />
              </div>
              <div className={styles.legendText}>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
        <div className={styles.legendDivider} />
        {/* STATUS swatches — show the base strip colour */}
        <div className={styles.legendGroup}>
          <span className={styles.legendGroupLabel}>STATUS</span>
          {[
            { label: 'Available', status: 'available' },
            { label: 'Booked', status: 'booked' },
            { label: 'Out of Service', status: 'broken' },
            { label: 'Just Booked', status: 'reserved' },
          ].map(({ label, status }) => (
            <div key={label} className={styles.legendItem}>
              <div className={styles.legendSeat3d}>
                <div className={styles.legendBackrest} style={{ background: TYPE_COLORS.regular.backrest }} />
                <div className={styles.legendBase} style={{ background: STATUS_COLORS[status] }} />
              </div>
              <div className={styles.legendText}>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/*  Main content  */}
      <div className={styles.body}>
        {/* Seat grid */}
        <div className={styles.gridWrap}>
          <div className={styles.screen}>
            <span>SCREEN</span>
          </div>
          {loadingSeats
            ? <div className={styles.gridLoading}><div className={styles.spinner} /></div>
            : <SeatGrid seats={seatList} highlighted={lastBooked} />
          }
        </div>

        {/* Side panel */}
        <div className={styles.panel}>
          <div className={styles.tabs}>
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={`${styles.tab} ${tab === id ? styles.tabActive : ''}`}
                onClick={() => setTab(id)}
              >
                <Icon size={13} strokeWidth={1.5} />
                {label}
              </button>
            ))}
          </div>

          {tab === 'book' && (
            <BookingPanel
              sessionId={sessionId}
              onBook={handleBook}
              maxGroupSize={7}
            />
          )}
          {tab === 'scatter' && (
            <ScatterReport data={scatterData} onRefresh={handleScatter} />
          )}
        </div>
      </div>
    </div>
  )
}
