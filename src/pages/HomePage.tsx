import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Scale,
  CheckCircle2,
  CreditCard,
  PhoneOff,
  Briefcase,
  Smartphone,
  ChevronDown,
  RotateCw,
  Star,
  ShieldCheck,
  HeartHandshake,
  Gavel,
  Terminal,
  Sparkles,
} from 'lucide-react';
import { Hero3DVisual } from '../components/Hero3DVisual';

const Scroll3DStory = lazy(() =>
  import('../components/Scroll3DStory').then((m) => ({ default: m.Scroll3DStory }))
);

const LazyScroll3DStory: React.FC = () => {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || shouldLoad) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '500px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={sentinelRef}>
      {shouldLoad ? (
        <Suspense
          fallback={
            <div className="min-h-[60vh] bg-white flex items-center justify-center text-sm font-mono-num text-zinc-700">
              Loading High-Quality 3D Scene...
            </div>
          }
        >
          <Scroll3DStory />
        </Suspense>
      ) : (
        <div className="min-h-[60vh] bg-white flex items-center justify-center text-sm font-mono-num text-zinc-500">
          Scroll down to load interactive 3D Story
        </div>
      )}
    </div>
  );
};

export const HomePage: React.FC = () => {
  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [debtAmount, setDebtAmount] = useState<number>(800000);
  const [debtType, setDebtType] = useState<string>('Credit Cards & Personal Loans');
  const [missedEmi, setMissedEmi] = useState<'yes' | 'no' | null>(null);

  const services = [
    {
      icon: <PhoneOff className="w-5 h-5" />,
      title: 'Anti-Harassment Shield',
      short: 'Stop unlawful calls, threats & home visits immediately.',
      backTitle: 'How We Protect You',
      backDesc:
        'Formal legal notice to lenders, RBI 8 AM–7 PM enforcement, IIBF verification check, and Ombudsman escalation.',
      tag: 'RBI 2026',
    },
    {
      icon: <CreditCard className="w-5 h-5" />,
      title: 'Credit Card Settlement',
      short: 'Escape 36–42% APR minimum-due traps legally.',
      backTitle: 'OTS Strategy',
      backDesc:
        'Structured negotiation with issuing banks to waive late fees & penal interest and close with official NOC.',
      tag: '35–55% Relief*',
    },
    {
      icon: <Smartphone className="w-5 h-5" />,
      title: 'Instant Loan App Relief',
      short: 'Protection from aggressive NBFC & digital app recovery.',
      backTitle: 'Digital Privacy Shield',
      backDesc:
        'Cyber Crime & RBI CMS complaint drafting for contact-list harassment and unlawful recovery practices.',
      tag: '24–48 Hr Action',
    },
    {
      icon: <Briefcase className="w-5 h-5" />,
      title: 'Personal & Business Loans',
      short: 'Unsecured loan restructuring & OTS closure support.',
      backTitle: 'Lender Negotiation',
      backDesc:
        'Hardship documentation (job loss, medical, business dip) presented to bank recovery heads for fair closure.',
      tag: 'Written OTS',
    },
  ];

  const pillars = [
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      badge: '01 · CALL REDIRECTION',
      title: 'Paralegal Harassment Shield',
      desc: 'Creditor calls aur ghar/office visits ko hamari paralegal team handle karti hai. Aap apni family aur kaam par focus karein — hum RBI Fair Practices rules enforce karte hain.',
    },
    {
      icon: <Gavel className="w-5 h-5" />,
      badge: '02 · ADVOCATE DEFENSE',
      title: 'Legal Notice & Court Defense',
      desc: 'Experienced advocates aapko legal notices ka reply draft karne, arbitration/Section 138 guidance, aur RBI Ombudsman escalation mein poori madad karte hain.',
    },
    {
      icon: <HeartHandshake className="w-5 h-5" />,
      badge: '03 · ZERO JUDGMENT',
      title: 'Empathetic Debt Counseling',
      desc: 'Hamari trained team bina kisi judgment ke aapki baat sunti hai aur aapki disposable income ke hisaab se realistic, stress-free repayment roadmap banati hai.',
    },
  ];

  const steps = [
    { step: '01', title: 'Free Debt & CIBIL Audit', desc: 'Apne sabhi loans aur recovery calls ko safely browser mein analyze karein.' },
    { step: '02', title: 'Legal Shield Activation', desc: 'RBI Fair Practices notice ke saath unlawful calls aur threats ko turant rokein.' },
    { step: '03', title: 'Bank OTS Negotiation', desc: 'Hamari team aapke lenders se 35–55% waiver ke liye written settlement karti hai.' },
    { step: '04', title: 'NOC & Debt-Free Life', desc: 'Direct bank ko pay karein, official NDC lein, aur stress-free life shuru karein.' },
  ];

  const testimonials = [
    {
      name: 'Sathish K.',
      city: 'Bengaluru · Sales Manager',
      debt: '₹18.5L Unsecured Debt',
      quote:
        'Recovery calls were destroying my peace at work. LoanMukti stopped the harassment within days and guided my OTS closure cleanly.',
    },
    {
      name: 'Neha T.',
      city: 'Pune · Boutique Owner',
      debt: '₹24L Business & Card Dues',
      quote:
        'No false promises, everything in writing. Their RBI complaint tool and negotiator helped me avoid bankruptcy and rebuild.',
    },
    {
      name: 'Rajeev M.',
      city: 'Patna · Freelancer',
      debt: '₹9.2L Personal & App Loans',
      quote:
        'The CIBIL PDF analyzer and counselor roadmap gave me clarity when I had zero hope. Truly transparent legal-tech support.',
    },
  ];

  const faqs = [
    {
      q: 'Kya LoanMukti loan deta hai?',
      a: 'Nahi. LoanMukti ek debt resolution aur legal-tech consultancy hai. Hum naya loan nahi dete — hum aapko existing unsecured loans ko legally settle karne aur recovery harassment rokne mein madad karte hain.',
    },
    {
      q: 'Kya loan settlement se CIBIL score par asar padta hai?',
      a: 'Haan, One-Time Settlement (OTS) se aapka CIBIL score negatively impact hota hai aur report par "Settled" mark aata hai. Ye option un logo ke liye hai jo genuine financial hardship mein hain aur full EMI nahi bhar sakte.',
    },
    {
      q: 'Kya mere documents aur PAN safe rahenge?',
      a: 'Bilkul. Hamare free tools (RBI Complaint PDF aur CIBIL Analyzer) 100% aapke browser mein run hote hain, PAN automatically mask hota hai, aur DPDP Act 2023 ke rules follow kiye jaate hain.',
    },
  ];

  return (
    <div className="bg-[#09090B] text-zinc-100">
      {/* HERO SECTION: Deckerj Dark Minimalist Grid + Uiverse Micro-Interactions */}
      <section className="relative overflow-hidden bg-grid-pattern border-b border-white/10 pt-10 pb-14 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
        {/* Radial Spotlight */}
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-amber-400/10 blur-[120px]" />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-center relative">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-5 sm:space-y-6"
          >
            {/* Deckerj Monospace Status Pill */}
            <div className="inline-flex items-center gap-2 text-[11px] font-mono-num text-amber-300 bg-white/[0.04] border border-white/15 px-3.5 py-1.5 rounded-full">
              <span className="uiverse-pulse-dot" />
              <span>*WE DO NOT PROVIDE LOANS · LEGAL DEBT RESOLUTION</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-[1.06]">
              Get Relief From{' '}
              <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-200 bg-clip-text text-transparent">
                Creditor Harassment
              </span>{' '}
              &amp; Overwhelming EMIs.
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-zinc-400 leading-relaxed max-w-xl">
              Relentless recovery calls, ghar ya office visits, aur legal notices se pareshan hain? Hum aapke Personal Loans, Credit Cards aur Loan Apps ko RBI-aligned One-Time Settlement (OTS) se 35–55% tak kam karne mein madad karte hain.
            </p>

            {/* Quick Qualification Bento Box (Phone & PC Friendly) */}
            <div className="uiverse-card rounded-2xl p-4 sm:p-5 space-y-3 max-w-xl">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-mono-num uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5" />
                  quick-check · missed EMI in last 3 months?
                </p>
                <span className="hidden sm:inline text-[10px] font-mono-num text-zinc-500">v2.6</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMissedEmi('yes')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    missedEmi === 'yes'
                      ? 'bg-amber-300 text-zinc-950 border-amber-200 shadow-lg shadow-amber-400/20'
                      : 'bg-white/[0.03] text-zinc-200 border-white/10 hover:bg-white/[0.08]'
                  }`}
                >
                  Yes, Missed EMI(s)
                </button>
                <button
                  type="button"
                  onClick={() => setMissedEmi('no')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    missedEmi === 'no'
                      ? 'bg-amber-300 text-zinc-950 border-amber-200 shadow-lg shadow-amber-400/20'
                      : 'bg-white/[0.03] text-zinc-200 border-white/10 hover:bg-white/[0.08]'
                  }`}
                >
                  No, Struggling
                </button>
              </div>

              {missedEmi && (
                <div className="pt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10">
                  <p className="text-xs text-emerald-300 font-medium">
                    {missedEmi === 'yes'
                      ? '✓ Eligible for Anti-Harassment Shield & OTS negotiation.'
                      : '✓ Eligible for Preventive Restructuring & EMI relief.'}
                  </p>
                  <Link
                    to="/tools"
                    className="uiverse-glow-btn !py-2 !px-4 !text-xs shrink-0"
                  >
                    Enroll / Free Check
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Dual CTAs (Full width stack on small phones, inline on PC) */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              <Link to="/tools" className="uiverse-glow-btn w-full sm:w-auto">
                <Sparkles className="w-4 h-4" />
                Stop Harassment · Free Tools
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/services" className="uiverse-glass-btn w-full sm:w-auto">
                View Plans &amp; Pricing
              </Link>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-mono-num text-zinc-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 100% Confidential
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Written Agreement
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> RBI 2026 Aligned
              </span>
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D Console */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <Hero3DVisual />
          </motion.div>
        </div>
      </section>

      {/* DECKERJ TABULAR METRICS STRIP */}
      <section className="bg-[#0C0C10] border-b border-white/10 py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {[
            { num: '100%', label: 'RBI Fair Practices Aligned' },
            { num: '₹0', label: 'Self-Service Legal Tools' },
            { num: '8AM–7PM', label: 'Enforced Recovery Window' },
            { num: 'Pan-India', label: 'Empanelled Legal Support' },
          ].map((stat, i) => (
            <div
              key={i}
              className="rounded-2xl bg-white/[0.02] border border-white/[0.07] px-4 py-3.5 text-center"
            >
              <p className="text-xl sm:text-3xl font-extrabold font-mono-num text-amber-300">
                {stat.num}
              </p>
              <p className="text-[11px] sm:text-xs text-zinc-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BENTO DEBT RELIEF CALCULATOR + MOBILE SWIPE / PC GRID */}
      <section className="py-14 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#09090B]">
        <div className="max-w-7xl mx-auto space-y-14 sm:space-y-20">
          {/* Calculator Bento Card */}
          <div className="uiverse-card rounded-3xl p-5 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-wider text-amber-300 bg-amber-300/10 border border-amber-300/20 px-3 py-1 rounded-full">
                <Scale className="w-3.5 h-3.5" />
                Instant Debt Relief Estimator
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                Aapka Karz Kitna{' '}
                <span className="text-amber-300">Kam Ho Sakta Hai?</span>
              </h2>
              <p className="text-sm text-zinc-400 max-w-xl">
                Apna total unsecured loan amount slide karein aur dekhein ki RBI-aligned OTS settlement se aap kitni bachat kar sakte hain.
              </p>

              {/* Debt Type Pills */}
              <div className="flex flex-wrap gap-2">
                {['Credit Cards & Personal Loans', 'Instant Loan Apps', 'Business Unsecured'].map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDebtType(type)}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        debtType === type
                          ? 'bg-amber-300 text-zinc-950 border-amber-200'
                          : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/[0.08]'
                      }`}
                    >
                      {type}
                    </button>
                  )
                )}
              </div>

              {/* Range Slider */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-num uppercase tracking-wider text-zinc-400">
                    Total Unsecured Debt
                  </span>
                  <span className="text-2xl font-bold font-mono-num text-amber-300">
                    ₹{(debtAmount / 100000).toFixed(1)} Lakhs
                  </span>
                </div>
                <input
                  type="range"
                  min={100000}
                  max={5000000}
                  step={50000}
                  value={debtAmount}
                  onChange={(e) => setDebtAmount(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono-num text-zinc-500">
                  <span>₹1L</span>
                  <span>₹25L</span>
                  <span>₹50L</span>
                </div>
              </div>
            </div>

            {/* Output Terminal Card */}
            <div className="lg:col-span-5 rounded-2xl bg-[#070709] border border-white/15 p-5 sm:p-7 space-y-5">
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-[11px] font-mono-num text-zinc-400 uppercase">
                    Est. Settlement Target
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold font-mono-num text-amber-300 mt-1">
                    ₹{((debtAmount * 0.48) / 100000).toFixed(2)} L
                  </p>
                  <p className="text-[11px] font-mono-num text-zinc-400 mt-1">
                    ~₹{Math.round((debtAmount * 0.48) / 12).toLocaleString('en-IN')}/mo (12m)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-mono-num text-zinc-400 uppercase">
                    Est. Savings
                  </p>
                  <p className="text-xl sm:text-2xl font-bold font-mono-num text-emerald-400 mt-1">
                    ~₹{((debtAmount * 0.52) / 100000).toFixed(2)} L
                  </p>
                  <p className="text-[11px] font-mono-num text-emerald-400/80 mt-1">
                    Up to 52% relief*
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Anti-Harassment Shield active in 24–48 hrs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Dedicated RBI-aligned OTS negotiator</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Official Bank Settlement Letter &amp; NOC</span>
                </li>
              </ul>

              <Link to="/tools" className="uiverse-glow-btn w-full">
                Get Free Case Review
                <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-[10px] font-mono-num text-zinc-500 text-center">
                *Estimates vary by lender, overdue duration &amp; hardship profile.
              </p>
            </div>
          </div>

          {/* 4-STEP PROCESS: Horizontal Swipe Carousel on Phone, 4-Col Grid on PC */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[11px] font-mono-num uppercase tracking-[0.2em] text-amber-300">
                  HOW IT WORKS
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                  4 Steps to Legal Peace
                </h2>
              </div>
              <span className="lg:hidden text-[11px] font-mono-num text-zinc-400">
                Swipe →
              </span>
            </div>

            <div className="flex lg:grid lg:grid-cols-4 gap-4 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
              {steps.map((item) => (
                <div
                  key={item.step}
                  className="uiverse-card min-w-[78%] sm:min-w-[46%] lg:min-w-0 snap-start rounded-2xl p-6 shrink-0"
                >
                  <span className="text-[11px] font-mono-num font-bold text-amber-300 bg-amber-300/10 border border-amber-300/20 px-2.5 py-1 rounded-full">
                    STEP {item.step}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-4">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3-PILLAR HARASSMENT PROTECTION: Horizontal Swipe on Phone, 3-Col Bento on PC */}
          <div>
            <div className="max-w-2xl mb-8">
              <p className="text-[11px] font-mono-num uppercase tracking-[0.2em] text-amber-300 mb-2">
                YOUR RIGHTS · OUR LEGAL SHIELD
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-white">
                Take Control of Your Mental Peace &amp; Financial Future
              </h2>
            </div>

            <div className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
              {pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="uiverse-card min-w-[84%] sm:min-w-[55%] md:min-w-0 snap-start rounded-3xl p-6 sm:p-7 shrink-0 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-11 h-11 rounded-2xl bg-amber-300/10 border border-amber-300/30 text-amber-300 flex items-center justify-center">
                        {pillar.icon}
                      </div>
                      <span className="text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-full bg-white/[0.05] text-zinc-300 border border-white/10">
                        {pillar.badge}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{pillar.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3D INTERACTIVE STORY SLIDER (HIGH QUALITY, DEFERRED UNTIL SCROLLED NEARBY) */}
      <LazyScroll3DStory />

      {/* INTERACTIVE 3D CLICKABLE SERVICE CARDS */}
      <section className="bg-[#0C0C10] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-[11px] font-mono-num font-bold uppercase tracking-[0.2em] text-amber-300 mb-2">
                INTERACTIVE 3D CARDS · TAP OR CLICK TO FLIP
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                Specialized Debt Relief Solutions
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono-num font-bold text-amber-300 hover:underline"
            >
              Explore All Plans <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 perspective-1200">
            {services.map((s, idx) => {
              const isFlipped = flippedCard === idx;
              return (
                <div
                  key={idx}
                  onClick={() => setFlippedCard(isFlipped ? null : idx)}
                  className="cursor-pointer h-72 relative preserve-3d"
                >
                  <motion.div
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                    className="w-full h-full relative preserve-3d"
                  >
                    {/* Front Face */}
                    <div
                      className="uiverse-card absolute inset-0 rounded-3xl p-6 flex flex-col justify-between"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="w-11 h-11 rounded-2xl bg-amber-300/10 border border-amber-300/30 text-amber-300 flex items-center justify-center">
                            {s.icon}
                          </div>
                          <span className="text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-full bg-white/[0.06] text-amber-200 border border-white/10">
                            {s.tag}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">{s.title}</h3>
                        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{s.short}</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-mono-num font-bold text-amber-300">
                        <RotateCw className="w-3.5 h-3.5" /> Flip for strategy
                      </div>
                    </div>

                    {/* Back Face */}
                    <div
                      className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#1C1610] to-[#09090B] text-white border border-amber-300/40 p-6 flex flex-col justify-between shadow-2xl"
                      style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    >
                      <div>
                        <p className="text-[11px] font-mono-num uppercase tracking-widest text-amber-300 font-bold mb-2">
                          {s.backTitle}
                        </p>
                        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">{s.backDesc}</p>
                      </div>
                      <Link
                        to="/tools"
                        onClick={(e) => e.stopPropagation()}
                        className="uiverse-glow-btn !py-2.5 !text-xs w-full"
                      >
                        Check Eligibility <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-[#09090B] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-10">
            <p className="text-[11px] font-mono-num uppercase tracking-[0.2em] text-amber-300 mb-2">
              REAL BORROWER STORIES
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-white">
              From Sleepless Nights to Legal Peace of Mind
            </h2>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="uiverse-card min-w-[85%] sm:min-w-[55%] md:min-w-0 snap-start rounded-3xl p-6 flex flex-col justify-between shrink-0"
              >
                <div>
                  <div className="flex gap-1 text-amber-300 mb-4">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <p className="font-bold text-white text-sm">{t.name}</p>
                  <p className="text-xs font-mono-num text-zinc-400">
                    {t.city} · {t.debt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="bg-[#0C0C10] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-bold text-white text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left font-bold text-sm sm:text-base text-white cursor-pointer"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-amber-300 transition shrink-0 ml-3 ${
                      openFaq === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-5 sm:px-6 pb-5 text-sm text-zinc-400 leading-relaxed border-t border-white/10 pt-3">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
