import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return <Suspense fallback={<main className="auth-page"><p>Loading…</p></main>}><AuthForm mode="register" /></Suspense>;
}
