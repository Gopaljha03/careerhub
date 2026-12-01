"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { requestJson } from "@/lib/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const values = new FormData(event.currentTarget);
    const data = Object.fromEntries(values.entries());
    try {
      await requestJson(`/api/auth/${mode}`, { method: "POST", body: JSON.stringify(data) });
      const requestedPath = searchParams.get("next");
      let destination = "/dashboard";
      if (requestedPath) {
        const target = new URL(requestedPath, window.location.origin);
        if (target.origin === window.location.origin) {
          destination = `${target.pathname}${target.search}${target.hash}`;
        }
      }
      window.location.href = destination;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <span className="section-kicker">{isRegister ? "Your next move starts here" : "Welcome back"}</span>
        <h1>{isRegister ? "Create your account." : "Good to see you again."}</h1>
        <p>{isRegister ? "Join candidates and teams building what's next." : "Sign in to pick up where you left off."}</p>
        <form className="auth-form" onSubmit={submit}>
          {isRegister && <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={80} placeholder="Jamie Parker" /></label>}
          <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 10 : 1} maxLength={128} placeholder={isRegister ? "At least 10 characters" : "Your password"} /></label>
          {isRegister && <label>I am joining as<select name="role" defaultValue={searchParams.get("role") === "RECRUITER" ? "RECRUITER" : "CANDIDATE"}><option value="CANDIDATE">A job seeker</option><option value="RECRUITER">A recruiter</option></select></label>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Log in"} <span>→</span></button>
        </form>
        <p className="auth-switch">{isRegister ? "Already have an account?" : "New to CareerHub?"} <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></p>
      </div>
    </main>
  );
}
