import React from 'react';

export function AuthForm({ authMode, authLoading, authError, onSubmitRegister, onSubmitLogin, setAuthMode }) {
  return (
    <div className="card auth-card">
      <div className="card-header">
        <h1 className="card-title">Welcome to Modelia Studio</h1>
        <p className="card-subtitle">Create an account to save and revisit your generations.</p>
      </div>
      <form onSubmit={authMode === 'register' ? onSubmitRegister : onSubmitLogin} className="auth-form">
        <label className="form-label">
          Email
          <input
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            className="form-input"
          />
        </label>
        <label className="form-label">
          Password
          <input
            name="password"
            placeholder="At least 8 characters"
            type="password"
            required
            className="form-input"
          />
        </label>
        <p className="form-helper">
          {authMode === 'register'
            ? 'Use a password you are comfortable using for this demo.'
            : 'Enter the email and password you registered with.'}
        </p>
        <div className="auth-actions">
          <button type="submit" className="btn-primary" disabled={authLoading}>
            {authLoading && <span className="btn-spinner" aria-hidden="true" />}
            <span>{authLoading ? (authMode === 'register' ? 'Creating account…' : 'Logging in…') : (authMode === 'register' ? 'Register' : 'Login')}</span>
          </button>
          <button
            type="button"
            className="btn-ghost auth-switch"
            disabled={authLoading}
            onClick={()=>{ setAuthMode(authMode === 'register' ? 'login' : 'register'); }}
          >
            {authMode === 'register' ? 'Switch to Login' : 'Switch to Register'}
          </button>
        </div>
        {authError && <div className="auth-error" role="alert">{authError}</div>}
      </form>
    </div>
  );
}
