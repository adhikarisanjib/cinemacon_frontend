import { useState } from 'react'
import { Users, Star, Accessibility, Shuffle, ShieldAlert } from 'lucide-react'
import toast from 'react-hot-toast'
import styles from './BookingPanel.module.css'

const PREFERENCES = [
  { value: 'any',        label: 'Any',         icon: Shuffle,       desc: 'Algorithm decides best placement' },
  { value: 'regular',    label: 'Regular',      icon: Users,         desc: 'Standard seating area' },
  { value: 'vip',        label: 'VIP',          icon: Star,          desc: 'Rows E–I, cols 12–15' },
  { value: 'disability', label: 'Accessibility', icon: Accessibility, desc: 'Rows A–B, adjacent pairs' },
]

export default function BookingPanel({ sessionId, onBook, maxGroupSize = 7 }) {
  const [bookingName, setBookingName] = useState('')
  const [mode, setMode] = useState('single')
  const [groupSize,  setGroupSize]  = useState(2)
  const [preference, setPreference] = useState('any')
  const [regularCount, setRegularCount] = useState(0)
  const [vipCount, setVipCount] = useState(0)
  const [accessibleCount, setAccessibleCount] = useState(0)
  const [admin,      setAdmin]      = useState(false)
  const [pinned,     setPinned]     = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!bookingName.trim()) {
      toast.error('Enter a booking name')
      return
    }

    const mixedTotal = regularCount + vipCount + accessibleCount
    if (mode === 'mixed' && mixedTotal < 1) {
      toast.error('Select at least one seat for a mixed booking')
      return
    }

    setSubmitting(true)
    try {
      const pinnedSeats = admin && pinned.trim()
        ? pinned.trim().toUpperCase().split(/[\s,]+/).filter(Boolean)
        : null

      if (mode === 'mixed') {
        await onBook({
          name: bookingName.trim(),
          session_id: sessionId,
          seat_preference: 'any',
          group_size: mixedTotal,
          regular_count: regularCount,
          vip_count: vipCount,
          accessible_count: accessibleCount,
        })
      } else {
        await onBook({
          name: bookingName.trim(),
          session_id: sessionId,
          group_size: groupSize,
          seat_preference: preference,
          admin_override: admin,
          pinned_seats: pinnedSeats,
          regular_count: 0,
          vip_count: 0,
          accessible_count: 0,
        })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.panel} onSubmit={handleSubmit}>
      <div className={styles.section}>
        <label className={styles.label}>Booking Name</label>
        <input
          className={styles.sizeInput}
          name="name"
          placeholder="Enter customer or operator name"
          value={bookingName}
          onChange={e => setBookingName(e.target.value)}
        />
      </div>

      <div className={styles.section}>
        <label className={styles.label}>Booking Mode</label>
        <div className={styles.modeRow}>
          <button
            type="button"
            className={`${styles.modeBtn} ${mode === 'single' ? styles.modeBtnActive : ''}`}
            onClick={() => setMode('single')}
          >
            Single Type
          </button>
          <button
            type="button"
            className={`${styles.modeBtn} ${mode === 'mixed' ? styles.modeBtnActive : ''}`}
            onClick={() => { setMode('mixed'); setAdmin(false) }}
          >
            Mixed Type
          </button>
        </div>
      </div>

      {mode === 'single' && (
      <>
      {/* Group size */}
      <div className={styles.section}>
        <label className={styles.label}>Group Size</label>
        <input
          type="number"
          className={styles.sizeInput}
          min={1}
          max={maxGroupSize}
          value={groupSize}
          onChange={e => setGroupSize(Math.max(1, Math.min(maxGroupSize, Number(e.target.value || 1))))}
        />
        <p className={styles.hint}>
          {groupSize === 1 ? 'Solo — placed at row edge to avoid scatter' : `Group of ${groupSize} — seated together contiguously`}
        </p>
      </div>

      {/* Preference */}
      <div className={styles.section}>
        <label className={styles.label}>Seat Preference</label>
        <div className={styles.prefGrid}>
          {PREFERENCES.map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              type="button"
              className={`${styles.prefBtn} ${preference === value ? styles.prefBtnActive : ''}`}
              onClick={() => setPreference(value)}
            >
              <Icon size={14} strokeWidth={1.5} />
              <span className={styles.prefLabel}>{label}</span>
              <span className={styles.prefDesc}>{desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Admin override */}
      <div className={styles.section}>
        <button
          type="button"
          className={`${styles.adminToggle} ${admin ? styles.adminActive : ''}`}
          onClick={() => setAdmin(v => !v)}
        >
          <ShieldAlert size={13} strokeWidth={1.5} />
          Admin Override
          <span className={styles.adminStatus}>{admin ? 'ON' : 'OFF'}</span>
        </button>

        {admin && (
          <div className={styles.adminPanel}>
            <p className={styles.adminNote}>
              Override bypasses all seating rules. Optionally pin exact seats (e.g. <code>G14,G15</code>). Leave blank to let algorithm run with override.
            </p>
            <input
              className={styles.pinnedInput}
              placeholder="e.g. G14, G15  (optional)"
              value={pinned}
              onChange={e => setPinned(e.target.value)}
            />
          </div>
        )}
      </div>
      </>
      )}

      {mode === 'mixed' && (
        <div className={styles.section}>
          <label className={styles.label}>Mixed Seat Counts</label>
          <div className={styles.mixedGrid}>
            <label className={styles.mixField}>
              <span>Regular</span>
              <input
                type="number"
                min={0}
                max={7}
                value={regularCount}
                onChange={e => setRegularCount(Math.max(0, Math.min(7, Number(e.target.value || 0))))}
              />
            </label>
            <label className={styles.mixField}>
              <span>VIP</span>
              <input
                type="number"
                min={0}
                max={7}
                value={vipCount}
                onChange={e => setVipCount(Math.max(0, Math.min(7, Number(e.target.value || 0))))}
              />
            </label>
            <label className={styles.mixField}>
              <span>Accessibility</span>
              <input
                type="number"
                min={0}
                max={7}
                value={accessibleCount}
                onChange={e => setAccessibleCount(Math.max(0, Math.min(7, Number(e.target.value || 0))))}
              />
            </label>
          </div>
          <p className={styles.hint}>
            Total requested: {regularCount + vipCount + accessibleCount} / {maxGroupSize}
          </p>
        </div>
      )}

      {/* Submit */}
      <div className={styles.submitWrap}>
        <button
          type="submit"
          className={styles.submitBtn}
          disabled={submitting || (mode === 'mixed' && (regularCount + vipCount + accessibleCount < 1))}
        >
          {submitting
            ? <><span className={styles.btnSpinner} /> Allocating…</>
            : <>{mode === 'mixed'
              ? `Book Mixed Seats (${regularCount + vipCount + accessibleCount})`
              : `Book ${groupSize} Seat${groupSize > 1 ? 's' : ''}`
            }</>
          }
        </button>
      </div>

      <p className={styles.algoNote}>
        Algorithm minimises isolated single seats after each allocation.
        Crowded sessions tested for scatter prevention.
      </p>
    </form>
  )
}
