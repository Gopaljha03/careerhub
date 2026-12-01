import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CareerHub — Find work that moves you", template: "%s | CareerHub" },
  description: "Discover opportunities, build your candidate profile, and keep your applications moving with CareerHub.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <footer className="footer">
          <div className="container footer-main">
            <div className="footer-brand"><Link className="brand" href="/"><span className="brand-mark">C</span>career<span>hub</span></Link><p>Good work changes everything.<br />Let&apos;s find yours.</p></div>
            <div className="footer-column"><strong>For job seekers</strong><Link href="/#jobs">Browse jobs</Link><Link href="/register">Create a profile</Link><Link href="/#how-it-works">How it works</Link></div>
            <div className="footer-column"><strong>For employers</strong><Link href="/register">Post a job</Link><Link href="/register">Find talent</Link><Link href="/dashboard">Recruitment dashboard</Link></div>
            <div className="footer-column"><strong>CareerHub</strong><a href="mailto:hello@careerhub.example">Contact</a><Link href="/#privacy">Privacy &amp; terms</Link></div>
          </div>
          <div className="container footer-bottom"><span>© {new Date().getFullYear()} CareerHub. Made for what&apos;s next.</span><span>Connecting good people with great work.</span></div>
        </footer>
      </body>
    </html>
  );
}
