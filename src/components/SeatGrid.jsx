import { useMemo } from 'react'
import styles from './SeatGrid.module.css'

/**
 * Cinema layout:
 *   Screen → top (row A)     Door/entrance → bottom (row O)
 *   Cols 1–4   : LEFT block
 *   Cols 5–24  : MIDDLE block (20 seats)
 *   Cols 25–28 : RIGHT block
 *   Disability : rows N & O, cols 1–3 (nearest door at bottom)
 *   VIP        : rows E–I, cols 12–15
 */

const ROWS   = [...'ABCDEFGHIJKLMNO']
const LEFT   = [1, 2, 3, 4]
const MIDDLE = Array.from({ length: 20 }, (_, i) => i + 5)   // 5-24
const RIGHT  = [25, 26, 27, 28]

const TIP = {
  type:   { regular: 'Regular', vip: 'VIP', disability: 'Accessibility', broken: 'Out of Service' },
  status: { available: 'Available', booked: 'Booked', broken: 'Broken', reserved: 'Reserved' },
}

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

function SeatCell({ seat, isHighlighted, colNum }) {
  if (!seat) return <div className={styles.noSeat} />

  const seatNumber = `${seat.row}${seat.col}`

  const cls = [
    styles.seat,
    styles[`type_${seat.seat_type}`],
    styles[`status_${seat.status}`],
    isHighlighted ? styles.highlighted : '',
  ].filter(Boolean).join(' ')

  const tip = [
    seatNumber,
    TIP.type[seat.seat_type]   ?? seat.seat_type,
    TIP.status[seat.status]    ?? seat.status,
    seat.booking_id ? `Ref: ${seat.booking_id}` : null,
  ].filter(Boolean).join(' · ')

  const typeColors = TYPE_COLORS[seat.seat_type] ?? TYPE_COLORS.regular
  const statusColor = STATUS_COLORS[seat.status] ?? STATUS_COLORS.available

  return (
    <div className={cls} title={tip}>
      {/* Backrest — top rounded part with seat number */}
      <div className={styles.backrest} style={{ background: typeColors.backrest }}>
        <span className={styles.seatNum}>{colNum}</span>
        {seat.seat_type === 'vip'        && <span className={styles.badge}>★</span>}
        {seat.seat_type === 'disability' && <span className={styles.badge}>♿</span>}
        {seat.seat_type === 'broken'     && <span className={styles.badge}>✕</span>}
      </div>
      {/* Base — bottom strip, colour encodes status */}
      <div className={styles.base} style={{ background: statusColor }} />
    </div>
  )
}

function AisleGap() {
  return (
    <div className={styles.aisleWrap}>
      <span className={styles.aisleDash}>- - -</span>
    </div>
  )
}

export default function SeatGrid({ seats = [], highlighted = [] }) {
  // API shape: { id, session_id, row, col, seat_type, status }
  const seatMap      = useMemo(() => Object.fromEntries(seats.map(s => [`${s.row}${s.col}`, s])), [seats])
  const highlightSet = useMemo(() => new Set(highlighted), [highlighted])

  function cell(row, col) {
    const id = `${row}${col}`
    return (
      <SeatCell
        key={id}
        seat={seatMap[id]}
        isHighlighted={highlightSet.has(id)}
        colNum={col}
      />
    )
  }

  return (
    <div className={styles.wrapper}>

      {/*  Header row  */}
      <div className={styles.headerRow}>
        <div className={styles.rowLabel} />
        {LEFT.map(c   => <div key={c}  className={styles.colNum}>{c}</div>)}
        <div className={styles.aisleHead}>aisle</div>
        {MIDDLE.map(c => <div key={c}  className={styles.colNum}>{c}</div>)}
        <div className={styles.aisleHead}>aisle</div>
        {RIGHT.map(c  => <div key={c}  className={styles.colNum}>{c}</div>)}
        <div className={styles.rowLabel} />
      </div>

      {/*  Seat rows  */}
      {ROWS.map(row => (
        <div key={row} className={styles.row}>
          {/* Left label */}
          <div className={styles.rowLabel}>{row}</div>

          {/* Left block (4 seats) */}
          <div className={styles.block}>
            {LEFT.map(col => cell(row, col))}
          </div>

          <AisleGap />

          {/* Middle block (20 seats) */}
          <div className={styles.block}>
            {MIDDLE.map(col => cell(row, col))}
          </div>

          <AisleGap />

          {/* Right block (4 seats) */}
          <div className={styles.block}>
            {RIGHT.map(col => cell(row, col))}
          </div>

          {/* Right label */}
          <div className={styles.rowLabel}>{row}</div>
        </div>
      ))}

      {/*  Entrance bar at bottom  */}
      <div className={styles.entranceBar}>
        <span>🚪 ENTRANCE / EXIT — Disability seating (rows N & O)</span>
      </div>

    </div>
  )
}