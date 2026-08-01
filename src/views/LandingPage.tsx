import React from 'react';

interface LandingPageProps {
  onLoginClick: () => void;
  onGetStartedClick: () => void;
}

export function LandingPage({ onLoginClick, onGetStartedClick }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-surface-bright text-on-surface font-sans selection:bg-primary-container selection:text-on-primary-container">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline-variant/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-on-primary p-2.5 rounded-xl shadow-md flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">precision_manufacturing</span>
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-on-surface block leading-tight">
                ToolVault<span className="text-primary font-normal">.io</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-secondary block">
                Enterprise Lending SaaS
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-on-surface-variant">
            <a href="#features" className="hover:text-primary transition-colors">
              Features
            </a>
            <a href="#who-it-helps" className="hover:text-primary transition-colors">
              Whom It Helps
            </a>
            <a href="#security" className="hover:text-primary transition-colors">
              Security
            </a>
            <a href="#techstack" className="hover:text-primary transition-colors">
              Tech Stack
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={onLoginClick}
              className="px-4 py-2 text-sm font-semibold text-on-surface hover:text-primary transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={onGetStartedClick}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold shadow-md hover:bg-primary/90 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Get Started</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32 bg-gradient-to-b from-surface to-surface-bright">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-container/30 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-6">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              <span>SaaS-Grade Tool & Equipment Platform</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-on-surface tracking-tight leading-[1.15] mb-6">
              Complete Control Over Every Tool, Jobsite & Borrower.
            </h1>
            <p className="text-lg sm:text-xl text-on-surface-variant leading-relaxed mb-8">
              Eliminate costly tool loss, automate checkout schedules, track maintenance, and enforce strict custody logs across construction sites, manufacturing plants, and fleet teams.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <button
                onClick={onGetStartedClick}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary text-on-primary font-bold text-base shadow-lg hover:shadow-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">login</span>
                <span>Click Here to Login / Get Started</span>
              </button>
              <button
                onClick={onLoginClick}
                className="w-full sm:w-auto px-8 py-4 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface font-bold text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">preview</span>
                <span>Launch App Workspace</span>
              </button>
            </div>

            {/* Quick Metrics Banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-2xl bg-surface border border-outline-variant/60 shadow-sm text-left">
              <div className="p-3">
                <p className="text-xs font-medium text-on-surface-variant">Active Tracking</p>
                <p className="text-2xl font-bold text-on-surface mt-1">1,200+ Tools</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Real-time SKU catalog</p>
              </div>
              <div className="p-3 border-l border-outline-variant/40">
                <p className="text-xs font-medium text-on-surface-variant">Loss Prevention</p>
                <p className="text-2xl font-bold text-on-surface mt-1">99.4%</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Custody accountability</p>
              </div>
              <div className="p-3 border-l border-outline-variant/40">
                <p className="text-xs font-medium text-on-surface-variant">Overdue Alerts</p>
                <p className="text-2xl font-bold text-on-surface mt-1">Automated</p>
                <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Instant flag triggers</p>
              </div>
              <div className="p-3 border-l border-outline-variant/40">
                <p className="text-xs font-medium text-on-surface-variant">Database Security</p>
                <p className="text-2xl font-bold text-on-surface mt-1">PostgreSQL</p>
                <p className="text-[11px] text-primary font-semibold mt-0.5">Neon DB + SSL Encrypted</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What This App Does Section */}
      <section id="features" className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Core Capabilities</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
              What This Platform Does For Your Operations
            </h3>
            <p className="text-on-surface-variant mt-3 text-base">
              Designed specifically for high-frequency equipment lending, tool crib management, and jobsite hardware tracking.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-surface-bright p-8 rounded-2xl border border-outline-variant/60 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-primary-container/40 text-primary flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-[28px]">qr_code_scanner</span>
              </div>
              <h4 className="text-xl font-bold text-on-surface mb-3">Instant Checkout & Returns</h4>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                Assign heavy machinery, cordless power tools, or multimeters to borrowers with auto-calculated due dates and SKU validation.
              </p>
            </div>

            <div className="bg-surface-bright p-8 rounded-2xl border border-outline-variant/60 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-[28px]">notification_important</span>
              </div>
              <h4 className="text-xl font-bold text-on-surface mb-3">Overdue Warning Engine</h4>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                Automatically flags items past due date, displays overdue countdown badges, and maintains a permanent checkout audit history.
              </p>
            </div>

            <div className="bg-surface-bright p-8 rounded-2xl border border-outline-variant/60 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-[28px]">build_circle</span>
              </div>
              <h4 className="text-xl font-bold text-on-surface mb-3">Condition & Repair Tracking</h4>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                Categorize condition states (New, Good, Fair, Needs Repair) and lock broken equipment out of active loan eligibility during maintenance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Whom Does It Help Section */}
      <section id="who-it-helps" className="py-20 bg-surface-bright">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Target Industries</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
              Whom Does ToolVault Help?
            </h3>
            <p className="text-on-surface-variant mt-3 text-base">
              Built to serve teams where lost tools mean lost revenue, project delays, or compliance issues.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-surface border border-outline-variant/60">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                <span className="material-symbols-outlined">foundation</span>
              </div>
              <h4 className="font-bold text-on-surface text-lg mb-2">Construction Crews</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Jobsite superintendents tracking circular saws, drills, generators, and scaffolding across sub-contractors.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-outline-variant/60">
              <div className="w-10 h-10 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center mb-4">
                <span className="material-symbols-outlined">factory</span>
              </div>
              <h4 className="font-bold text-on-surface text-lg mb-2">Manufacturing Plants</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Tool crib operators managing shared torque wrenches, pneumatic tools, and precision calibration gauges.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-outline-variant/60">
              <div className="w-10 h-10 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center mb-4">
                <span className="material-symbols-outlined">electrical_services</span>
              </div>
              <h4 className="font-bold text-on-surface text-lg mb-2">Field Engineering</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Utility & telecom technicians borrowing digital multimeters, signal generators, and specialized field gear.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-outline-variant/60">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
                <span className="material-symbols-outlined">local_library</span>
              </div>
              <h4 className="font-bold text-on-surface text-lg mb-2">Community Tool Libraries</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Municipal or non-profit lending hubs managing public tool access with member accounts and checkout records.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How Is It Secure Section */}
      <section id="security" className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-4">
                <span className="material-symbols-outlined text-[16px]">shield_lock</span>
                <span>Zero Trust Architecture</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight mb-6">
                How Is Your Data Kept Secure & Encrypted?
              </h3>
              <p className="text-on-surface-variant text-base leading-relaxed mb-8">
                We prioritize zero credentials leakage, authenticated API endpoints, and full relational integrity across all database transactions.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-bright border border-outline-variant/50">
                  <span className="material-symbols-outlined text-primary text-[24px] mt-0.5">database</span>
                  <div>
                    <h4 className="font-bold text-on-surface text-sm">PostgreSQL Neon Database with SSL</h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Hosted on enterprise PostgreSQL cloud infrastructure with TLS/SSL encryption for every incoming and outgoing query.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-bright border border-outline-variant/50">
                  <span className="material-symbols-outlined text-primary text-[24px] mt-0.5">key</span>
                  <div>
                    <h4 className="font-bold text-on-surface text-sm">Bcrypt Password Hashing</h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      User passwords are salted and hashed using 10 rounds of Bcrypt. Plaintext passwords are never stored anywhere.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-bright border border-outline-variant/50">
                  <span className="material-symbols-outlined text-primary text-[24px] mt-0.5">badge</span>
                  <div>
                    <h4 className="font-bold text-on-surface text-sm">JWT Bearer Authentication & RBAC</h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Stateless, digitally signed JSON Web Tokens (JWT). Restricted Admin actions (like deleting tools) are strictly enforced.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Architecture Diagram Card */}
            <div className="bg-surface-bright p-8 rounded-3xl border border-outline-variant shadow-lg">
              <h4 className="text-sm font-bold text-on-surface uppercase tracking-wider mb-6 flex items-center justify-between">
                <span>Security Flow Snapshot</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[11px] font-bold">
                  Active Shield
                </span>
              </h4>

              <div className="space-y-4 text-xs font-mono">
                <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/60 flex items-center justify-between">
                  <span className="text-on-surface-variant">Client Request</span>
                  <span className="text-primary font-bold">Bearer JWT Signed</span>
                </div>
                <div className="flex justify-center">
                  <span className="material-symbols-outlined text-outline">arrow_downward</span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/60 flex items-center justify-between">
                  <span className="text-on-surface-variant">Express TSX Server Route</span>
                  <span className="text-emerald-600 font-bold">Bcrypt + RBAC Verified</span>
                </div>
                <div className="flex justify-center">
                  <span className="material-symbols-outlined text-outline">arrow_downward</span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/60 flex items-center justify-between">
                  <span className="text-on-surface-variant">PostgreSQL Neon DB</span>
                  <span className="text-primary font-bold">SSL / TLS Encrypted</span>
                </div>
              </div>

              <div className="mt-8 p-4 rounded-2xl bg-primary-container/20 border border-primary/20 text-center">
                <p className="text-xs font-semibold text-primary">
                  100% Isolated Session Management & Password Protection
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack Banner */}
      <section id="techstack" className="py-16 bg-surface-bright border-t border-b border-outline-variant/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-xs font-bold uppercase tracking-widest text-secondary mb-8">
            Complete Enterprise Tech Stack
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-bold text-on-surface">
            <span className="px-4 py-2 rounded-xl bg-surface border border-outline-variant">TypeScript (.tsx)</span>
            <span className="px-4 py-2 rounded-xl bg-surface border border-outline-variant">React 18 + Vite</span>
            <span className="px-4 py-2 rounded-xl bg-surface border border-outline-variant">Express Backend (TSX)</span>
            <span className="px-4 py-2 rounded-xl bg-surface border border-outline-variant">PostgreSQL (Neon SSL)</span>
            <span className="px-4 py-2 rounded-xl bg-surface border border-outline-variant">Tailwind CSS</span>
            <span className="px-4 py-2 rounded-xl bg-surface border border-outline-variant">JWT & BcryptJS</span>
          </div>
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="py-20 bg-primary text-on-primary text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Ready to Streamline Your Tool Lending Operations?
          </h3>
          <p className="text-on-primary/80 text-base mb-8 max-w-2xl mx-auto">
            Access your secure workspace, manage equipment loans, track overdue items, and maintain full custody logs.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onGetStartedClick}
              className="px-8 py-4 rounded-xl bg-on-primary text-primary font-extrabold text-base shadow-xl hover:bg-surface-bright transition-all cursor-pointer"
            >
              Click Here to Login / Get Started
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface py-8 border-t border-outline-variant/60 text-xs text-on-surface-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 ToolVault SaaS. All rights reserved.</p>
          <div className="flex items-center gap-6 font-semibold">
            <button onClick={onLoginClick} className="hover:text-primary transition-colors cursor-pointer">
              Sign In
            </button>
            <a href="#security" className="hover:text-primary transition-colors">
              Security
            </a>
            <a href="#features" className="hover:text-primary transition-colors">
              Features
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
