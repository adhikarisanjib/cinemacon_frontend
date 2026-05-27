import { RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react'
import styles from './ScatterReport.module.css'

export default function ScatterReport({ data, onRefresh }) {
  if (!data) {
    return (
      <div className={styles.empty}>
        <p>Click "Scatter Report" above to analyse isolated empty seats.</p>
        <button className={styles.refreshBtn} onClick={onRefresh}>
          <RefreshCw size={13} strokeWidth={2} />
          Run Analysis
        </button>
      </div>
    )
  }

  const { total_isolated_seats, rows_affected } = data
  const affectedRows = Object.keys(rows_affected)
  const isGood = total_isolated_seats < 5

  return (
    <div className={styles.report}>
      <div className={styles.header}>
        <div className={`${styles.badge} ${isGood ? styles.good : styles.warn}`}>
          {isGood
            ? <><CheckCircle size={13} strokeWidth={2} /> Low Scatter</>
            : <><AlertTriangle size={13} strokeWidth={2} /> Attention</>
          }
        </div>
        <button className={styles.refreshBtn} onClick={onRefresh}>
          <RefreshCw size={12} strokeWidth={2} />
        </button>
      </div>

      <div className={styles.stat}>
        <span className={`${styles.statNum} ${isGood ? styles.numGood : styles.numWarn}`}>
          {total_isolated_seats}
        </span>
        <span className={styles.statLabel}>isolated single seat{total_isolated_seats !== 1 ? 's' : ''}</span>
      </div>

      {affectedRows.length === 0 ? (
        <p className={styles.perfect}>Perfect — no scattered single seats detected.</p>
      ) : (
        <div className={styles.rows}>
          {affectedRows.map(row => (
            <div key={row} className={styles.rowItem}>
              <span className={styles.rowName}>Row {row}</span>
              <div className={styles.seats}>
                {rows_affected[row].map(sid => (
                  <span key={sid} className={styles.seatTag}>{sid}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className={styles.note}>
        The algorithm targets &lt;5 isolated seats. Run multiple stress bookings to test crowded behaviour.
      </p>
    </div>
  )
}
