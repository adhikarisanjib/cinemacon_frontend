import styles from './LoginPage.module.css'

import { ArrowRight, Film, ShieldPlus, BadgeCheck, Ticket } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom';

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const RegisterPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match. Please try again.');
      return;
    }

    setSubmitting(true);

    try {
      await axios.post('/api/auth/register', { 
        "name": fullName,
        "email": email,
        "password": password
       });
      toast.success('Account created successfully! Please log in.');
      navigate('/login');
    } catch (error) {
      toast.error('Registration failed. Please check your details and try again.');
      console.error('Registration error:', error);
    } finally {
      setSubmitting(false);
    }
  };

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
            <p className={styles.kicker}>Create an operator account</p>
            <h1 className={styles.heroTitle}>Register for the booking console.</h1>
            <p className={styles.heroText}>
              Keep the same visual rhythm as the login screen while collecting the details needed
              for a new operator profile.
            </p>
          </div>

          <div className={styles.featureList}>
            <div className={styles.featureCard}>
              <BadgeCheck size={16} color="var(--amber)" strokeWidth={1.8} />
              <div>
                <strong>Role-ready profile</strong>
                <span>Capture the name and username used in the control room.</span>
              </div>
            </div>
            <div className={styles.featureCard}>
              <Ticket size={16} color="var(--amber)" strokeWidth={1.8} />
              <div>
                <strong>Same booking workflow</strong>
                <span>Designed to feel native beside sessions, seats, and admin views.</span>
              </div>
            </div>
            <div className={styles.featureCard}>
              <ShieldPlus size={16} color="var(--amber)" strokeWidth={1.8} />
              <div>
                <strong>Ready for backend wiring</strong>
                <span>Submit to the register endpoint when your API is available.</span>
              </div>
            </div>
          </div>
        </aside>

        <section className={styles.formPanel}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>New operator profile</span>
            <Link className={styles.cardLink} to="/login">
              Sign in
            </Link>
          </div>

          <h2 className={styles.cardTitle}>Set up access.</h2>
          <p className={styles.cardSubtitle}>
            Create credentials for staff or admin users in the same cinematic style.
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            <label className={styles.field}>
              <span>Full name</span>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Lee"
                autoComplete="name"
              />
            </label>

            <label className={styles.field}>
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@cineseats.io"
                autoComplete="email"
              />
            </label>

            <div className={styles.inlineFields}>
              <label className={styles.field}>
                <span>Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  autoComplete="new-password"
                />
              </label>

              <label className={styles.field}>
                <span>Confirm</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                />
              </label>
            </div>

            <button className={styles.primaryBtn} type="submit" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create account'}
              <ArrowRight size={16} strokeWidth={2} />
            </button>
          </form>

          <p className={styles.helperText}>
            Already have access? <Link to="/login">Return to sign in</Link>.
          </p>
        </section>
      </section>
    </main>
  );
};

export default RegisterPage;
