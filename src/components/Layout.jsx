import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { Film, LayoutGrid, Settings } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthProvider'
import { useUser } from '../context/UserProvider'
import styles from './Layout.module.css'

export default function Layout() {
  const navigate = useNavigate()
  const { user, setUser } = useUser()
  const { isAuthenticated, clearTokens } = useAuth()

  function handleLogout() {
    clearTokens()
    setUser(null)
    toast.success('Signed out')
    navigate('/logout')
  }

  const signedIn = typeof isAuthenticated === 'function' ? isAuthenticated() : Boolean(isAuthenticated)

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <Film size={18} color="var(--amber)" strokeWidth={1.5} />
          <span className={styles.logoText}>CINE<span style={{color:'var(--amber)'}}>SEATS</span></span>
        </div>

        <nav className={styles.nav}>
          <NavLink to="/sessions" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
            <LayoutGrid size={14} strokeWidth={1.5} />
            Sessions
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
            <Settings size={14} strokeWidth={1.5} />
            Admin
          </NavLink>
        </nav>

        {signedIn ? (
          <div className={styles.authRow}>
            <div className={styles.badge}>
              <span className={styles.dot} />
              {user?.name ?? user?.email ?? 'User'} ({user?.role})
            </div>
            <button className={styles.authBtn} type="button" onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <button className={styles.authBtn} type="button" onClick={() => navigate('/login')}>
            Sign in
          </button>
        )}
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <span>Cinema Seating Algorithm · Advanced Software Engineering · ATSE A3</span>
      </footer>
    </div>
  )
}
