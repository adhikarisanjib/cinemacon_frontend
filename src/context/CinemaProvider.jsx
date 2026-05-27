import { createContext, useContext } from 'react'
import { useState, useCallback } from 'react'
import axios from 'axios'


export const CinemaContext = createContext(null)

export const useCinema = () => {
  const context = useContext(CinemaContext)
  if (!context) {
    throw new Error('useCinema must be used within a CinemaProvider')
  }
  return context
}

function normalizeSessionsPayload(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.sessions)) return payload.sessions
  if (Array.isArray(payload?.data)) return payload.data
  return []
}

function normalizeSessionRecord(session) {
  return {
    session_id: session.session_id ?? session.id,
    movie_title: session.movie_title ?? session.movie_name,
    total_seats: session.total_seats ?? session.total_seats_count,
    booked_seats: session.booked_seats ?? session.booked_seats_count,
    available_seats: session.available_seats ?? session.available_seats_count,
    occupancy_rate: session.occupancy_rate ?? 0,
  }
}

function normalizeSeatsPayload(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.seats)) return payload.seats
  if (Array.isArray(payload?.data)) return payload.data
  return []
}

export function CinemaProvider({ children }) {
  const [sessions, setSessions] = useState([])
  const [activeSession, setActiveSession] = useState(null)
  const [seats, setSeats] = useState([])
  const [loadingSeats, setLoadingSeats] = useState(false)
  const [loadingSessions, setLoadingSessions] = useState(false)

  const refreshSessions = useCallback(async () => {
    setLoadingSessions(true)
    try {
      const data = await axios.get('/api/sessions/').then(res => res.data)
      setSessions(normalizeSessionsPayload(data).map(normalizeSessionRecord))
    } finally {
      setLoadingSessions(false)
    }
  }, [])

  const loadSession = useCallback(async (sessionId) => {
    setLoadingSeats(true)
    try {
      const [session, seatList] = await Promise.all([
        axios.get(`/api/sessions/${sessionId}`).then(res => res.data),
        axios.get(`/api/seats/${sessionId}/seats`).then(res => res.data),
      ])
      setActiveSession(normalizeSessionRecord(session))
      setSeats(normalizeSeatsPayload(seatList))
    } finally {
      setLoadingSeats(false)
    }
  }, [])

  const refreshSeats = useCallback(async (sessionId) => {
    if (!sessionId) return
    const [seatList, session] = await Promise.all([
      axios.get(`/api/seats/${sessionId}/seats`).then(res => res.data),
      axios.get(`/api/sessions/${sessionId}`).then(res => res.data),
    ])
    setSeats(normalizeSeatsPayload(seatList))
    setActiveSession(normalizeSessionRecord(session))
  }, [])

  return (
    <CinemaContext.Provider value={{
      sessions, setSessions,
      activeSession, setActiveSession,
      seats, setSeats,
      loadingSeats, loadingSessions,
      refreshSessions, loadSession, refreshSeats,
    }}>
      {children}
    </CinemaContext.Provider>
  )
}



