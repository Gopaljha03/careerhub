import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return <Suspense fallback={<main className="auth-page"><p>Loading…</p></main>}><AuthForm mode="login" /></Suspense>;
}
