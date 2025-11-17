import React from 'react';

function Header({ isLoggedIn, onLogout }) {
  return (
    <header className="app-header">
      <div className="inner">
        <div className="logo">
          <img src="/logo.svg" alt="Modelia logo" />
          <div>
            <div className="brand">Modelia Studio</div>
            <div className="brand-subtitle">Play with a simulated fashion image generator.</div>
          </div>
        </div>
        {isLoggedIn ? (
          <button onClick={onLogout} className="header-button">
            Logout
          </button>
        ) : (
          <div style={{ width: 0, height: 0 }} aria-hidden />
        )}
      </div>
    </header>
  );
}

export function Layout({ children, isLoggedIn, onLogout }) {
  return (
    <div className="app-shell">
      <Header isLoggedIn={isLoggedIn} onLogout={onLogout} />
      {children}
      <footer className="app-footer">
        Simulated — no real model. Occasionally returns a simulated API error.
      </footer>
    </div>
  );
}
