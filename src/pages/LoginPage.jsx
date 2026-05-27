import styles from './LoginPage.module.css'

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Film, LockKeyhole, Sparkles, Ticket } from 'lucide-react'
import { toast } from 'react-hot-toast';
import axios from 'axios';

import { useAuth } from '../context/AuthProvider';


const LoginPage = () => {
  const { getAccessToken } = useAuth();

  const [accessToken, setAccessToken] = useState(null);
  const [email, setemail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    
    try {
      
      const response = await axios.post('/api/auth/login', { email, password });
      const { access_token, refresh_token } = response.data;
      localStorage.setItem("accessToken", access_token);
      localStorage.setItem("refreshToken", refresh_token);
      toast.success('Login successful!');
      // navigate('/sessions');
      window.location.href = '/';
    } catch (error) {
      toast.error('Login failed. Please check your credentials and try again.');
      console.error('Login error:', error);
    } finally {
      setSubmitting(false);
    }

  };

  // Redirect to home if already logged in
    useEffect(() => {
        const fetchToken = async () => {
            const token = await getAccessToken();
            setAccessToken(token);
        };
        fetchToken();
        if (accessToken) {
            toast.info("You are already logged in.");   
        }
    }, [getAccessToken, accessToken]);

  return (
    <main className={styles.authShell}>
      <section className={styles.glowOrb} />
      <section className={styles.authGrid}>
        <aside className={styles.brandPanel}>
          <div className={styles.brandMark}>
            <Film size={18} color="var(--amber)" strokeWidth={1.5} />
            <span>CINESEATS</span>
          </div>

          <div className={styles.heroCopy}>
            <p className={styles.kicker}>Cinema operations console</p>
            <h1 className={styles.heroTitle}>Access the seating control room.</h1>
            <p className={styles.heroText}>
              Sign in to manage sessions, inspect occupancy, and coordinate bookings from a
              screen built with the same dark, ticket-stub aesthetic as the rest of the app.
            </p>
          </div>

          <div className={styles.featureList}>
            <div className={styles.featureCard}>
              <LockKeyhole size={16} color="var(--amber)" strokeWidth={1.8} />
              <div>
                <strong>Secure operator access</strong>
                <span>Keep admin actions behind authenticated roles.</span>
              </div>
            </div>
            <div className={styles.featureCard}>
              <Ticket size={16} color="var(--amber)" strokeWidth={1.8} />
              <div>
                <strong>Fast booking workflow</strong>
                <span>Jump straight into sessions and seat allocation.</span>
              </div>
            </div>
            <div className={styles.featureCard}>
              <Sparkles size={16} color="var(--amber)" strokeWidth={1.8} />
              <div>
                <strong>Same visual system</strong>
                <span>Amber glow, mono labels, and cinematic contrast throughout.</span>
              </div>
            </div>
          </div>
        </aside>

        <section className={styles.formPanel}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Operator sign-in</span>
            <Link className={styles.cardLink} to="/register">
              Create account
            </Link>
          </div>

          <h2 className={styles.cardTitle}>Welcome back.</h2>
          <p className={styles.cardSubtitle}>
            Use your operator credentials to continue into sessions and admin tools.
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            <label className={styles.field}>
              <span>email</span>
              <input
                value={email}
                onChange={(e) => setemail(e.target.value)}
                placeholder="staff"
                autoComplete="email"
              />
            </label>

            <label className={styles.field}>
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </label>

            <button className={styles.primaryBtn} type="submit" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
              <ArrowRight size={16} strokeWidth={2} />
            </button>
          </form>

          <p className={styles.helperText}>
            New here? <Link to="/register">Register an account</Link> to set up operator access.
          </p>
        </section>
      </section>
    </main>
  );
};

export default LoginPage;
