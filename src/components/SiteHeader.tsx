"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { requestJson, type AppUser } from "@/lib/client";

export function SiteHeader() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    requestJson<{ user: AppUser | null }>("/api/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => setUser(null));
  }, []);

  async function logout() {
    await requestJson("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <header className="site-header">
      <nav className="nav container" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="CareerHub home">
          <span className="brand-mark">C</span>career<span>hub</span>
        </Link>
        <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span />
        </button>
        <div className={`nav-links${menuOpen ? " open" : ""}`}>
          <Link href="/#jobs" onClick={() => setMenuOpen(false)}>Find a job</Link>
          <Link href="/#companies" onClick={() => setMenuOpen(false)}>Companies</Link>
          <Link href="/#how-it-works" onClick={() => setMenuOpen(false)}>How it works</Link>
        </div>
        <div className="nav-actions">
          {user ? (
            <>
              <Link className="login-link" href="/dashboard">Dashboard</Link>
              <button className="button button-dark button-small" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link className="login-link" href="/login">Log in</Link>
              <Link className="button button-dark button-small" href="/register">Get started <span aria-hidden="true">↗</span></Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
