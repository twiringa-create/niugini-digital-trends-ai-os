
'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createClient } from '@/lib/supabase';

export default function Home() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [user, setUser] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);

  useEffect(() => {
    try {
      const supabase = createClient();

      supabase.auth.getUser().then(({ data }) => {
        setUser(data.user?.email ?? null);
      });

      const { data: listener } = supabase.auth.onAuthStateChange(
        (event, session) => {
          if (event === 'PASSWORD_RECOVERY') {
            setRecoveryMode(true);
            setMessage('Enter your new password below.');
          }

          if (event === 'SIGNED_OUT') {
            setUser(null);
          }

          if (session?.user?.email) {
            setUser(session.user.email);
          }
        }
      );

      return () => listener.subscription.unsubscribe();
    } catch (e) {
      setMessage((e as Error).message);
    }
  }, []);

  async function signIn(e: FormEvent) {
    e.preventDefault();
    setMessage('Signing in…');

    try {
      const { error } = await createClient().auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      setUser(email);
      setMessage('Signed in successfully.');
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function sendRecoveryEmail(e: FormEvent) {
    e.preventDefault();
    setMessage('Sending password recovery email…');

    try {
      const { error } = await createClient().auth.resetPasswordForEmail(
        email,
        {
          redirectTo: window.location.origin,
        }
      );

      if (error) throw error;

      setMessage('Password recovery email sent. Check your inbox and open the recovery link.');
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function updatePassword(e: FormEvent) {
    e.preventDefault();
    setMessage('Updating password…');

    try {
      const { error } = await createClient().auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setRecoveryMode(false);
      setResetMode(false);
      setPassword('');
      setNewPassword('');
      setMessage('Your password has been updated. You can now sign in.');
      await createClient().auth.signOut();
      setUser(null);
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function signOut() {
    await createClient().auth.signOut();
    setUser(null);
    setMessage('');
  }

  return (
    <main className="shell">
      <header>
        <div className="mark">NDT</div>
        <div>
          <p className="eyebrow">AGENCY OPERATING SYSTEM</p>
          <h1>Niugini Digital Trends</h1>
        </div>
      </header>

      <section className="hero">
        <p className="eyebrow">PNG FIRST · BUILT TO SCALE</p>
        <h2>Your digital agency,<br />one command centre.</h2>
        <p className="sub">
          Manage prospects, prepare outreach and grow your agency with
          AI-assisted workflows — with you in control.
        </p>
      </section>

      <section className="panel">
        <div className="paneltop">
          <div>
            <p className="eyebrow">OWNER ACCESS</p>
            <h3>
              {recoveryMode
                ? 'Set a new password'
                : resetMode
                ? 'Reset your password'
                : user
                ? 'Welcome back'
                : 'Sign in to your workspace'}
            </h3>
          </div>
          <span className="status">
            {user ? 'CONNECTED' : 'SECURE LOGIN'}
          </span>
        </div>

        {recoveryMode ? (
          <form onSubmit={updatePassword}>
            <label>New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Enter your new password"
            />
            <button type="submit">Update password</button>
          </form>
        ) : resetMode ? (
          <form onSubmit={sendRecoveryEmail}>
            <label>Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />
            <button type="submit">Send recovery email</button>
            <button type="button" onClick={() => setResetMode(false)}>
              Back to sign in
            </button>
          </form>
        ) : user ? (
          <>
            <p className="signed">
              Signed in as <b>{user}</b>
            </p>
            <div className="tiles">
              <article>
                <small>PIPELINE</small>
                <strong>Lead CRM</strong>
                <p>Organise and qualify prospective clients.</p>
              </article>
              <article>
                <small>WORKFLOWS</small>
                <strong>AI Agent Centre</strong>
                <p>Prepare research and outreach for approval.</p>
              </article>
              <article>
                <small>REVENUE</small>
                <strong>Sales pipeline</strong>
                <p>Track opportunities and next actions.</p>
              </article>
            </div>
            <button onClick={signOut}>Sign out</button>
          </>
        ) : (
          <form onSubmit={signIn}>
            <label>Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Your password"
            />

            <button type="submit">Sign in</button>

            <button
              type="button"
              onClick={() => {
                setResetMode(true);
                setMessage('');
              }}
            >
              Forgot password?
            </button>
          </form>
        )}

        {message && <p className="message">{message}</p>}
      </section>

      <footer>
        Niugini Digital Trends · Port Moresby, Papua New Guinea · Currency: PGK
      </footer>
    </main>
  );
}
