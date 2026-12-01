import Link from "next/link";
import { HeroSearch, JobBrowser } from "@/components/JobBrowser";

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="pulse-dot" /> Your next chapter starts here</div>
            <h1>Find work that<br />moves <span>you forward.</span></h1>
            <p>Discover opportunities that match your ambition. Your next great role is closer than you think.</p>
            <HeroSearch />
            <div className="popular-searches"><span>Popular:</span><Link className="popular-tag" href="/?q=Product%20Designer#jobs">Product Designer</Link><Link className="popular-tag" href="/?q=Marketing#jobs">Marketing</Link><Link className="popular-tag" href="/?location=Remote#jobs">Remote</Link></div>
            <div className="hero-proof"><div className="avatar-stack" aria-hidden="true"><span className="avatar avatar-one">J</span><span className="avatar avatar-two">M</span><span className="avatar avatar-three">A</span><span className="avatar avatar-four">S</span></div><p><strong>One profile.</strong> Real opportunities. A clearer next step.</p></div>
          </div>
          <div className="hero-art" aria-label="Career opportunity illustration">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-sun" />
            <div className="art-card card-top"><div className="card-icon purple">✦</div><div><strong>Dream role unlocked</strong><small>Product Designer · Remote</small></div><span className="tiny-check">✓</span></div>
            <div className="art-person"><div className="person-hair" /><div className="person-face"><span className="person-eye" /><span className="person-smile" /></div><div className="person-neck" /><div className="person-body"><span className="shirt-detail" /></div><div className="person-arm" /><div className="person-laptop"><span>✦</span></div></div>
            <div className="art-card card-bottom"><span className="trend-icon">↗</span><div><strong>You&apos;re on the rise</strong><small>Every application, in one place</small></div><div className="mini-bars"><i /><i /><i /><i /><i /></div></div>
            <span className="sparkle sparkle-one">✳</span><span className="sparkle sparkle-two">✦</span><div className="art-caption"><span className="caption-dot" /> Meet your future, halfway.</div>
          </div>
        </div>
      </section>

      <section className="trust-strip" id="companies"><div className="container trust-inner"><p>Good people. Great places.</p><div className="company-logos"><span className="logo-north">northstar</span><span className="logo-stripe">◈ stripe</span><span className="logo-vertex">vertex</span><span className="logo-lumen">✳ lumen</span><span className="logo-wave">waveform</span></div></div></section>

      <JobBrowser />

      <section className="career-section section-space" id="how-it-works">
        <div className="container career-panel">
          <div className="career-copy"><span className="section-kicker">Made for your next move</span><h2>More than a job search.<br /><span>A career, in motion.</span></h2><p>Keep every opportunity in one place. Build a profile employers can discover, apply in a few steps, and follow each application as it moves through the hiring process.</p><Link className="button button-dark" href="/register">Create your free profile <span>→</span></Link><div className="career-points"><span>✓ One profile, endless possibilities</span><span>✓ Application updates, all in one place</span><span>✓ A clear view of your next step</span></div></div>
          <div className="dashboard-preview" aria-label="Example application tracking dashboard"><div className="dashboard-window"><div className="window-header"><span className="window-dots"><i /><i /><i /></span><span>My applications</span><span className="window-avatar">J</span></div><div className="dashboard-title"><div><small>YOUR CAREER DASHBOARD</small><h3>Good morning, Jamie ✨</h3></div><span className="dashboard-date">This week⌄</span></div><div className="dashboard-stats"><div><small>Applications</small><strong>12</strong><span>↗ 3 this week</span></div><div><small>In progress</small><strong>04</strong><span className="stat-neutral">Across 4 companies</span></div><div><small>Profile views</small><strong>28</strong><span>↗ 12% this week</span></div></div><div className="application-heading"><strong>Recent applications</strong><span>View all →</span></div><div className="application-row"><span className="app-logo app-logo-purple">N</span><div><strong>Product Designer</strong><small>Northstar Studio · 2 days ago</small></div><span className="status status-interview">Interview</span></div><div className="application-row"><span className="app-logo app-logo-orange">S</span><div><strong>UX Designer</strong><small>Stripe · 4 days ago</small></div><span className="status status-review">In review</span></div></div><div className="floating-note"><span>✦</span><div><strong>Nice momentum!</strong><small>Every step, easy to follow</small></div><b>↗</b></div></div>
        </div>
      </section>

      <section className="employer-section" id="employers"><div className="container employer-inner"><div><span className="section-kicker">Building a team?</span><h2>Great people are out there.<br /><span>Let&apos;s find them together.</span></h2></div><Link className="button button-light" href="/register?role=RECRUITER">Hire with CareerHub <span>→</span></Link></div><div className="employer-decoration decor-one" /><div className="employer-decoration decor-two" /></section>
    </main>
  );
}
