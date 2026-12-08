import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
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
  MessageCircle,
  XCircle,
  Scale,
} from 'lucide-react';
import { Hero3DVisual } from '../components/Hero3DVisual';
import { BelowShieldCartoonScene } from '../components/Hero2DCartoon';
import { preloadAll3DModels } from '../lib/glbCache';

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
      { rootMargin: '950px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={sentinelRef}>
      {shouldLoad ? (
        <Suspense
          fallback={
            <div className="min-h-[65vh] bg-white flex flex-col items-center justify-center gap-3 text-xs font-mono-num text-[#6b6b66]">
              <div className="w-8 h-8 rounded-full border-2 border-[#1f3dff] border-t-transparent animate-spin" />
              <span>Preparing Interactive 3D Legal Scene...</span>
            </div>
          }
        >
          <Scroll3DStory />
        </Suspense>
      ) : (
        <div className="min-h-[65vh] bg-white flex items-center justify-center text-xs font-mono-num text-[#8c8c87]">
          Scroll down to explore the interactive 3D Debt Shield Story
        </div>
      )}
    </div>
  );
};

export const HomePage: React.FC = () => {
  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [debtAmount, setDebtAmount] = useState<number>(800000);
  const [debtType, setDebtType] = useState<string>('Credit Cards & Personal');
  const [missedEmi, setMissedEmi] = useState<'yes' | 'no' | null>(null);

  useEffect(() => {
    preloadAll3DModels();
  }, []);

  const floatingGlyphs = [
    { label: 'RBI 2026', pos: 'top-[42%] left-[4%]' },
    { label: 'OTS -52%', pos: 'top-[46%] right-[4%]' },
    { label: '8AM–7PM', pos: 'top-12 left-[5%]' },
    { label: '{ shield }', pos: 'top-12 right-[5%]' },
    { label: 'NOC', pos: 'bottom-28 left-[12%]' },
    { label: 'DPDP 23', pos: 'bottom-24 right-[12%]' },
  ];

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
      title: 'Waiver on Credit Card',
      short: 'Escape 36–42% APR minimum-due traps legally.',
      backTitle: 'OTS Strategy',
      backDesc:
        'Structured negotiation with issuing banks to waive late fees & penal interest and close with official NOC.',
      tag: '35–55% Relief*',
    },
    {
      icon: <Smartphone className="w-5 h-5" />,
      title: 'Instant App Loan Relief',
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

  const steps = [
    {
      step: '01 — FREE CREDIT AUDIT',
      title: 'Understand Your Debt',
      desc: 'We review your CIBIL report, outstanding loans and credit card dues to identify your financial obligations and possible relief options.',
      pill: '✓ Free CIBIL Audit',
    },
    {
      step: '02 — LEGAL SUPPORT',
      title: 'Protect Your Peace',
      desc: 'Get professional guidance on recovery harassment, lender communications and your rights under applicable RBI guidelines.',
      pill: '✓ 8AM–7PM RBI Rule',
    },
    {
      step: '03 — OTS & WAIVER NEGOTIATION',
      title: 'Negotiate Your Debt Relief',
      desc: 'We approach lenders to negotiate possible principal and interest waivers through mutually agreed written OTS proposals.',
      pill: '✓ Written OTS',
    },
    {
      step: '04 — OFFICIAL CLOSURE',
      title: 'Close Your Dues. Rebuild Your Future.',
      desc: 'Make payments directly to the lender, obtain official closure or settlement documents, and take informed steps towards rebuilding your credit profile.',
      pill: '✓ Official NDC',
    },
  ];

  const pillars = [
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      badge: 'Call Redirection',
      tint: 'bg-[#dfe3ff]',
      title: 'Paralegal Harassment Shield',
      desc: 'Our paralegal team handles recovery calls and visits so you can focus on your family and work — while we enforce RBI Fair Practices guidelines.',
    },
    {
      icon: <Gavel className="w-5 h-5" />,
      badge: 'Advocate Support',
      tint: 'bg-[#ffe3d3]',
      title: 'Legal Notice & Court Defense',
      desc: 'Experienced advocates help you draft replies to legal notices, handle arbitration and Section 138 guidance, and escalate matters to the RBI Ombudsman.',
    },
    {
      icon: <HeartHandshake className="w-5 h-5" />,
      badge: 'Zero Judgment',
      tint: 'bg-[#e9f8d0]',
      title: 'Empathetic Debt Counseling',
      desc: 'Our trained counselors listen without judgment and create a realistic, stress-free resolution roadmap aligned with your disposable income.',
    },
  ];

  const testimonials = [
    {
      name: 'Vikram R.',
      city: 'Bengaluru · Sales Manager',
      debt: '₹18.5L Unsecured Debt',
      quote:
        'Recovery calls were destroying my peace at work. LoanMukti stopped the harassment within days and guided my OTS closure cleanly.',
    },
    {
      name: 'Ananya S.',
      city: 'Pune · Boutique Owner',
      debt: '₹24L Business & Card Dues',
      quote:
        'No false promises, everything in writing. Their RBI complaint tool and negotiator helped me avoid bankruptcy and rebuild.',
    },
    {
      name: 'Deepak V.',
      city: 'Patna · Freelancer',
      debt: '₹9.2L Personal & App Loans',
      quote:
        'The CIBIL PDF analyzer and counselor roadmap gave me clarity when I had zero hope. Truly transparent legal-tech support.',
    },
  ];

  const lenderEntities = [
    'HDFC Bank',
    'ICICI Bank',
    'SBI Card',
    'Axis Bank',
    'Kotak Mahindra',
    'IndusInd Bank',
    'RBL Bank',
    'Bajaj Finserv',
    'KreditBee',
    'Navi Finserv',
    'MoneyView',
    'Kissht / Instant Apps',
  ];

  const faqs = [
    {
      q: 'Does LoanMukti provide loans?',
      a: 'No. LoanMukti is a debt resolution and legal-tech consultancy. We do not issue loans — we help borrowers legally resolve existing unsecured debts (credit cards, personal loans, loan apps) and enforce RBI rules against recovery harassment.',
    },
    {
      q: 'What should I do if recovery agents violate the 8 AM–7 PM RBI rule or harass contacts?',
      a: 'Under RBI Fair Practices guidelines, recovery agents may only call or visit between 8:00 AM and 7:00 PM, and threats, abuse, or contacting family/work numbers is strictly prohibited. You can generate an official RBI Ombudsman Complaint PDF inside LoanMukti Tools and activate our Legal Shield.',
    },
    {
      q: 'Does One-Time Settlement (OTS) impact my CIBIL score?',
      a: 'Yes. Closing a loan via One-Time Settlement (OTS) marks the account as "Settled" on your credit report and temporarily lowers your CIBIL score. It is meant for borrowers facing genuine financial hardship who cannot sustain full EMIs.',
    },
    {
      q: 'How much waiver is typically negotiated in a bank or credit card OTS?',
      a: 'In verified hardship cases (job loss, medical emergency, business downturn), lenders commonly approve 35% to 55% principal and accumulated penal-interest waivers via formal written OTS letters and Closure NOCs.',
    },
    {
      q: 'Will my PAN, CIBIL PDF, and financial documents stay confidential?',
      a: 'Yes. Our free browser tools (CIBIL Analyzer & RBI Complaint PDF) run 100% locally in your browser with automatic PAN masking, and portal cases follow DPDP Act 2023 data isolation.',
    },
  ];

  return (
    <div className="bg-white text-[#141414]">
      {/* 1. DECKERJ-STYLE CENTERED HERO WITH LAWFUL COVER BACKDROP */}
      <section className="relative overflow-hidden bg-white pt-10 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
        {/* Lawful Advocate Cover Background Image */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img
            src="/lawyer-hero-cover.jpg"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center opacity-[0.36] sm:opacity-[0.40] saturate-[0.9]"
          />
          <div className="absolute inset-0 [background:radial-gradient(ellipse_at_center,rgba(255,255,255,0.86)_0%,rgba(255,255,255,0.52)_58%,rgba(255,255,255,0.85)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-transparent to-white" />
        </div>

        {/* Subtle Floating Monospace Glyphs (PC) */}
        <div className="hidden lg:block pointer-events-none select-none relative z-[1]">
          {floatingGlyphs.map((g) => (
            <span
              key={g.label}
              className={`absolute ${g.pos} font-mono-num text-xs text-[#a3a39d] font-medium`}
            >
              {g.label}
            </span>
          ))}
        </div>

        <div className="max-w-5xl mx-auto text-center space-y-6 sm:space-y-8 relative z-10">
          {/* Centered Two-Tone Legal Headline */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-3.5 text-center mx-auto"
          >
            <h1 className="font-display font-extrabold tracking-[-0.03em] text-center mx-auto">
              <span className="block text-[#141414] text-[34px] sm:text-[56px] lg:text-[66px] leading-[1.04]">
                Get Relief From Harassment
              </span>
              <span className="block text-[#1f3dff] text-[22px] sm:text-[36px] lg:text-[44px] leading-[1.14] mt-2">
                Debt Waiver. Financial Relief. A Fresh Start
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#40403c] font-medium max-w-xl mx-auto text-center">
              RBI-aligned legal debt resolution &amp; anti-harassment shield across India.{' '}
              <span className="font-bold text-[#141414]">We do not provide loans.</span>
            </p>

            {/* Primary Hero CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/login?mode=signup" className="btn-3d-blue px-6 py-3 text-xs sm:text-sm">
                Start Free Case Review <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/tools" className="btn-3d-light px-5 py-3 text-xs sm:text-sm">
                Free CIBIL &amp; OTS Tools
              </Link>
              <a
                href="https://wa.me/919263957364?text=Hello%20LoanMukti%2C%20I%20need%20confidential%20help%20with%20recovery%20harassment%20and%20debt%20waiver."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d-dark px-5 py-3 text-xs sm:text-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#AADF37]" /> WhatsApp Legal Desk
              </a>
            </div>

            {/* Trust Badges Strip */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1.5">
              {[
                'RBI Fair Practices Aligned',
                'Advocate-Backed Notices',
                'Pan-India Coverage',
                'DPDP 2023 Confidential',
              ].map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 border border-[#141414]/25 text-[11px] font-mono-num font-bold text-[#141414] shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1aa451]" />
                  {badge}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Centerpiece Interactive 3D Legal Shield Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
          >
            <Hero3DVisual />
          </motion.div>

          {/* Animated 2D Character Shield Demo directly below Legal Shield */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
          >
            <BelowShieldCartoonScene />
          </motion.div>

          {/* Quick Qualification Pill Widget (Phone & PC Ergonomic) */}
          <div className="max-w-xl mx-auto pt-4">
            <div className="ink-card p-4 sm:p-5 text-left space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-mono-num font-bold text-[#141414] flex items-center gap-2">
                  <span className="uiverse-pulse-dot" />
                  Missed any EMI in the last 3 months?
                </p>
                <span className="text-[10px] font-mono-num px-2 py-0.5 rounded-full bg-[#f2f2f0] text-[#6b6b66]">
                  30 sec check
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMissedEmi('yes')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border-2 transition cursor-pointer ${
                    missedEmi === 'yes'
                      ? 'bg-[#1f3dff] text-white border-[#141414] shadow-[0_3px_0_#141414]'
                      : 'bg-[#f5f5f3] text-[#141414] border-transparent hover:border-[#141414]'
                  }`}
                >
                  Yes, Missed EMI(s)
                </button>
                <button
                  type="button"
                  onClick={() => setMissedEmi('no')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border-2 transition cursor-pointer ${
                    missedEmi === 'no'
                      ? 'bg-[#1f3dff] text-white border-[#141414] shadow-[0_3px_0_#141414]'
                      : 'bg-[#f5f5f3] text-[#141414] border-transparent hover:border-[#141414]'
                  }`}
                >
                  No, Struggling
                </button>
              </div>

              {missedEmi && (
                <div className="pt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#e8e8e4]">
                  <p className="text-xs font-semibold text-[#1aa451]">
                    {missedEmi === 'yes'
                      ? '✓ You qualify for Anti-Harassment Shield & OTS negotiation.'
                      : '✓ You qualify for Preventive Restructuring & EMI relief.'}
                  </p>
                  <Link to="/tools" className="btn-3d-blue px-4 py-2 text-xs shrink-0">
                    Start Free Legal Check <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL MANIFESTO WITH ANIMATED BOLD HEADLINE & HIGHLIGHT TOKENS */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#e8e8e4] bg-white overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl mx-auto text-center space-y-6 sm:space-y-8"
        >
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#141414]"
          >
            Your Debt Doesn&apos;t Define You.{' '}
            <span className="text-[#1f3dff]">Your Future Is Still Yours.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.14 }}
            className="font-display text-xl sm:text-3xl lg:text-[34px] font-bold leading-[1.72] tracking-[-0.02em] text-[#141414] max-w-4xl mx-auto"
          >
            Facing overwhelming loans, credit card dues, or recovery harassment? We{' '}
            <motion.span
              whileHover={{ scale: 1.04, rotate: 0 }}
              className="inline-block px-3 py-0.5 rounded-2xl bg-[#ffe3d3] border-2 border-[#141414] -rotate-1 font-extrabold"
            >
              listen without judgment,
            </motion.span>{' '}
            guide you through{' '}
            <motion.span
              whileHover={{ scale: 1.04, rotate: 0 }}
              className="inline-block px-3 py-0.5 rounded-2xl bg-[#dfe3ff] border-2 border-[#141414] rotate-1 text-[#1f3dff] font-extrabold"
            >
              legal support,
            </motion.span>{' '}
            negotiate{' '}
            <motion.span
              whileHover={{ scale: 1.04, rotate: 0 }}
              className="inline-block px-3 py-0.5 rounded-2xl bg-[#ffd0e1] border-2 border-[#141414] -rotate-1 font-extrabold"
            >
              potential debt waivers,
            </motion.span>{' '}
            and help you{' '}
            <motion.span
              whileHover={{ scale: 1.04, rotate: 0 }}
              className="inline-block px-3 py-0.5 rounded-2xl bg-[#AADF37] border-2 border-[#141414] rotate-1 font-extrabold"
            >
              take control of your financial future
            </motion.span>
          </motion.p>
        </motion.div>
      </section>

      {/* 2B. SUPPORTED BANKS, CREDIT CARDS & NBFC APPS COVERAGE STRIP */}
      <section className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 border-y border-[#e8e8e4] bg-[#fafaf9]">
        <div className="max-w-7xl mx-auto text-center space-y-5">
          <div className="space-y-1">
            <span className="text-[11px] font-mono-num font-extrabold uppercase tracking-wider text-[#1f3dff]">
              OTS NEGOTIATION &amp; HARASSMENT SHIELD COVERAGE
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#141414]">
              Handling Unsecured Loans, Credit Cards &amp; App Recovery Cases Across India
            </h3>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {lenderEntities.map((entity) => (
              <span
                key={entity}
                className="px-4 py-2 rounded-full bg-white border-2 border-[#141414] shadow-[0_3px_0_#141414] text-xs font-mono-num font-bold text-[#141414]"
              >
                {entity}
              </span>
            ))}
          </div>
          <p className="text-[11px] font-mono-num text-[#6b6b66]">
            *Independent borrower representation — LoanMukti is not affiliated with or endorsed by any bank or NBFC listed above.
          </p>
        </div>
      </section>

      {/* 3. GROWTH & DEBT RELIEF ESTIMATOR (DECKERJ #f2f2f0 BENTO TILES) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto space-y-12 sm:space-y-16">
          {/* Split Two-Tone Header */}
          <div className="grid lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.03]">
                <span className="text-[#141414]">Debt relief, </span>
                <span className="text-[#8c8c87]">end to end.</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-[#6b6b66] leading-relaxed font-medium">
              Select your total unsecured loan amount to estimate potential principal and interest savings through RBI-aligned One-Time Settlement.
            </p>
          </div>

          {/* Outer #f2f2f0 Bento Shell + Crisp #ffffff Inner Stage */}
          <div className="tile-box p-3 sm:p-5">
            <div className="bg-white rounded-[21px] border border-[#e8e8e4] p-5 sm:p-9 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-mono-num font-bold text-[#1f3dff] bg-[#eef1ff] px-3 py-1 rounded-full">
                  Instant Debt Relief Estimator
                </div>

                {/* Loan Type Selector */}
                <div className="flex flex-wrap gap-2">
                  {['Credit Cards & Personal', 'Instant Loan Apps', 'Business Unsecured'].map(
                    (type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setDebtType(type)}
                        className={`px-3.5 py-2 rounded-full text-xs font-bold border-2 transition cursor-pointer ${
                          debtType === type
                            ? 'bg-[#141414] text-white border-[#141414]'
                            : 'bg-[#f5f5f3] text-[#141414] border-transparent hover:border-[#141414]'
                        }`}
                      >
                        {type}
                      </button>
                    )
                  )}
                </div>

                {/* Slider */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-num uppercase text-[#6b6b66] font-semibold">
                      Total Unsecured Debt
                    </span>
                    <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1f3dff]">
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
                  <div className="flex justify-between text-[11px] font-mono-num text-[#8c8c87]">
                    <span>₹1L</span>
                    <span>₹25L</span>
                    <span>₹50L</span>
                  </div>
                </div>
              </div>

              {/* Right Result Card */}
              <div className="lg:col-span-5 ink-card bg-[#fafaf9] p-5 sm:p-7 space-y-5">
                <div className="flex items-start justify-between border-b border-[#e8e8e4] pb-4">
                  <div>
                    <p className="text-[11px] font-mono-num text-[#6b6b66] uppercase font-bold">
                      Est. OTS Target
                    </p>
                    <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1f3dff] mt-1">
                      ₹{((debtAmount * 0.48) / 100000).toFixed(2)} L
                    </p>
                    <p className="text-[11px] font-mono-num text-[#6b6b66] mt-0.5">
                      ~₹{Math.round((debtAmount * 0.48) / 12).toLocaleString('en-IN')}/mo (12m)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-mono-num text-[#6b6b66] uppercase font-bold">
                      Est. Savings
                    </p>
                    <p className="text-xl sm:text-2xl font-extrabold font-mono-num text-[#1aa451] mt-1">
                      ~₹{((debtAmount * 0.52) / 100000).toFixed(2)} L
                    </p>
                    <span className="inline-block mt-1 text-[10px] font-mono-num font-bold bg-[#AADF37] text-[#141414] px-2 py-0.5 rounded-full border border-[#141414]">
                      Up to 52% relief*
                    </span>
                  </div>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm text-[#141414]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0" />
                    <span>Anti-Harassment Shield active in 24–48 hrs</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0" />
                    <span>Official Bank Settlement Letter &amp; NOC</span>
                  </li>
                </ul>

                <Link to="/tools" className="btn-3d-blue h-11 w-full text-xs sm:text-sm">
                  Get Free Case Review <ArrowRight className="w-4 h-4" />
                </Link>
                <p className="text-[10px] font-mono-num text-[#6b6b66] text-center leading-relaxed">
                  *Illustrative estimates only. Actual OTS waivers (typically 35–55%) depend on lender policy, overdue duration, and hardship review.
                </p>
              </div>
            </div>
          </div>

          {/* 4-Column Method Tiles (Swipeable on Phone, Grid on PC) */}
          <div className="pt-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45 }}
              className="flex flex-wrap items-end justify-between gap-4"
            >
              <div className="space-y-1.5">
                <span className="inline-block text-xs font-mono-num uppercase tracking-wider text-[#1f3dff] font-extrabold bg-[#dfe3ff] border border-[#141414] px-3 py-1 rounded-full">
                  Our 4-Step Debt Relief Process
                </span>
                <h3 className="font-display text-2xl sm:text-4xl font-extrabold text-[#141414] leading-[1.08] tracking-[-0.025em]">
                  Your Journey to Financial Freedom Starts Here
                </h3>
              </div>
              <span className="lg:hidden text-xs font-mono-num text-[#1f3dff] font-bold">
                Swipe →
              </span>
            </motion.div>

            <div className="flex lg:grid lg:grid-cols-4 gap-4 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
              {steps.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="tile-box min-w-[82%] sm:min-w-[48%] lg:min-w-0 snap-start p-5 sm:p-6 flex flex-col justify-between shrink-0"
                >
                  <div>
                    <span className="inline-block font-mono-num text-[11px] font-extrabold tracking-wider text-[#1f3dff] uppercase">
                      {item.step}
                    </span>
                    <h4 className="font-display text-lg sm:text-xl font-extrabold text-[#141414] mt-3 leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm font-medium text-[#52524e] mt-2.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#e8e8e4]">
                    <span className="inline-block text-[10px] font-mono-num font-bold bg-white border border-[#141414] px-2.5 py-0.5 rounded-full text-[#141414]">
                      {item.pill}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. 3-PILLAR HARASSMENT PROTECTION (DECKERJ BENTO STYLE) */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.03]">
                <span className="text-[#141414]">Legal shield is our craft. </span>
                <span className="text-[#8c8c87]">Peace is the goal.</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-[#6b6b66]">
              You don&apos;t have to face abusive recovery calls or legal notices alone. Here is how we stand beside you.
            </p>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="tile-box min-w-[85%] sm:min-w-[55%] md:min-w-0 snap-start p-3 shrink-0"
              >
                <div className="bg-white rounded-[20px] border border-[#e8e8e4] p-6 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className={`w-11 h-11 rounded-2xl ${pillar.tint} border-2 border-[#141414] flex items-center justify-center text-[#141414]`}
                      >
                        {pillar.icon}
                      </div>
                      <span className="ink-pill px-3 py-1 rounded-full text-[11px] font-bold">
                        {pillar.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#141414] mb-2">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#6b6b66] leading-relaxed">{pillar.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HIGH-QUALITY 3D SCROLL STORY (WHITE BACKGROUND SEAMLESS MATCH) */}
      <LazyScroll3DStory />

      {/* 6. DOTTED CANVAS VAULT + 3D FLIPPING SERVICE CARDS */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="dotted-canvas rounded-[32px] p-6 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <span className="ink-pill -rotate-2 inline-block px-3.5 py-1 rounded-full text-xs font-bold mb-3">
                  Tap or Click Cards to Flip
                </span>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141414]">
                  Selected protections.
                </h2>
              </div>
              <Link
                to="/services"
                className="btn-3d-dark px-5 py-2.5 text-xs"
              >
                Explore All Plans <ArrowRight className="w-3.5 h-3.5" />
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
                        className="ink-card absolute inset-0 p-6 flex flex-col justify-between"
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <div className="w-11 h-11 rounded-2xl bg-[#eef1ff] border-2 border-[#141414] text-[#1f3dff] flex items-center justify-center">
                              {s.icon}
                            </div>
                            <span className="text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-full bg-[#AADF37] text-[#141414] border border-[#141414]">
                              {s.tag}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#141414] mb-2">
                            {s.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#6b6b66] leading-relaxed">
                            {s.short}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-mono-num font-bold text-[#1f3dff]">
                          <RotateCw className="w-3.5 h-3.5" /> Flip for strategy
                        </div>
                      </div>

                      {/* Back Face */}
                      <div
                        className="absolute inset-0 rounded-[22px] bg-[#141414] text-white border-2 border-[#141414] shadow-[0_5px_0_#1f3dff] p-6 flex flex-col justify-between"
                        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                      >
                        <div>
                          <p className="text-[11px] font-mono-num uppercase tracking-widest text-[#AADF37] font-bold mb-2">
                            {s.backTitle}
                          </p>
                          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                            {s.backDesc}
                          </p>
                        </div>
                        <Link
                          to="/tools"
                          onClick={(e) => e.stopPropagation()}
                          className="btn-3d-blue py-2.5 text-xs w-full"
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
        </div>
      </section>

      {/* 6B. BEFORE LOANMUKTI VS WITH LEGAL SHIELD COMPARISON */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#fafaf9] border-t border-[#e8e8e4]">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block text-[11px] font-mono-num font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#dfe3ff] border border-[#141414] text-[#1f3dff]">
              CLEAR PROTECTION CONTRAST
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#141414]">
              What Changes Once Your Legal Shield Activates
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Before Card */}
            <div className="ink-card bg-white p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between border-b border-[#e8e8e4] pb-3">
                <span className="font-display text-xl font-extrabold text-[#141414]">
                  Facing Debt Alone
                </span>
                <span className="text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-full bg-[#ffd0e1] border border-[#141414] text-[#141414]">
                  WITHOUT SHIELD
                </span>
              </div>
              <ul className="space-y-3 text-sm text-[#52524e]">
                {[
                  'Non-stop recovery calls before 8 AM, after 7 PM, or at workplace',
                  'Panic from legal demand notices, arbitration threats & Sec 138 warnings',
                  'Trapped paying 36–42% APR credit card minimum-dues every month',
                  'Fear of unannounced home visits or contact-list harassment by loan apps',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-[#e5484d] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* After Card */}
            <div className="ink-card bg-[#eef1ff] p-6 sm:p-8 space-y-4 border-2 border-[#141414]">
              <div className="flex items-center justify-between border-b border-[#141414]/15 pb-3">
                <span className="font-display text-xl font-extrabold text-[#141414]">
                  With LoanMukti Legal Shield
                </span>
                <span className="text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-full bg-[#AADF37] border border-[#141414] text-[#141414]">
                  PROTECTED BY LAW
                </span>
              </div>
              <ul className="space-y-3 text-sm font-medium text-[#141414]">
                {[
                  'Paralegal call redirection & strict enforcement of RBI 8 AM–7 PM Fair Practices',
                  'Advocate-guided replies for legal notices, arbitration & Ombudsman escalation',
                  'Written One-Time Settlement (OTS) proposals targeting 35–55% waiver*',
                  'Pay lender directly & collect official bank Settlement Letter + Closure NOC',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#e8e8e4]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-10">
            <span className="ink-pill rotate-1 inline-block px-3.5 py-1 rounded-full text-xs font-bold mb-3">
              Real Borrower Stories
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#141414]">
              From sleepless nights{' '}
              <span className="text-[#8c8c87]">to legal peace of mind.</span>
            </h2>
            <p className="text-xs text-[#6b6b66] mt-2">
              Names abbreviated for borrower privacy; settlement outcomes vary by individual lender and hardship profile.
            </p>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="ink-card min-w-[85%] sm:min-w-[55%] md:min-w-0 snap-start p-6 flex flex-col justify-between shrink-0"
              >
                <div>
                  <div className="flex gap-1 text-[#1f3dff] mb-4">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#141414] leading-relaxed mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-[#e8e8e4]">
                  <p className="font-bold text-[#141414] text-sm">{t.name}</p>
                  <p className="text-xs font-mono-num text-[#6b6b66]">
                    {t.city} · {t.debt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#141414] text-center mb-10">
            Frequently Asked <span className="text-[#8c8c87]">Questions</span>
          </h2>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div key={i} className="ink-card !rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left font-bold text-sm sm:text-base text-[#141414] cursor-pointer"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#1f3dff] transition shrink-0 ml-3 ${
                      openFaq === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-5 sm:px-6 pb-5 text-sm text-[#6b6b66] leading-relaxed border-t border-[#e8e8e4] pt-3">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Internal Topical Links for Borrowers & Search Crawlers */}
          <div className="mt-10 pt-8 border-t border-[#e8e8e4] text-center space-y-3">
            <p className="text-[11px] font-mono-num uppercase tracking-wider text-[#6b6b66] font-bold">
              Explore LoanMukti Solutions Across India
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                { label: 'Credit Card & Personal Loan OTS', to: '/services' },
                { label: 'RBI Ombudsman Complaint PDF', to: '/tools' },
                { label: 'Free CIBIL PDF Analyzer', to: '/tools' },
                { label: '8 AM–7 PM Recovery Rights', to: '/rights' },
                { label: 'Instant Loan App Harassment Help', to: '/rights' },
                { label: 'Grievance & WhatsApp Desk', to: '/contact' },
              ].map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="px-3.5 py-1.5 rounded-full border border-[#e8e8e4] hover:border-[#141414] bg-[#fafaf9] text-xs font-semibold text-[#141414] transition"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Bottom High-Contrast Consultation CTA Card */}
          <div className="mt-12 rounded-[30px] bg-[#141414] text-white border-2 border-[#141414] shadow-[0_6px_0_#1f3dff] p-7 sm:p-10 text-center space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#AADF37] text-[#141414] font-mono-num text-[11px] font-extrabold">
              <Scale className="w-3.5 h-3.5" /> CONFIDENTIAL LEGAL SUPPORT
            </span>
            <h3 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
              Ready to Stop Harassment &amp; Plan Your Debt Waiver?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-xl mx-auto leading-relaxed">
              Enroll your case securely in 2 minutes, download free RBI escalation letters, or speak directly with our legal desk on WhatsApp.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link to="/login?mode=signup" className="btn-3d-blue px-6 py-3 text-xs sm:text-sm">
                Start Free Case Review <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://wa.me/919263957364?text=Hello%20LoanMukti%2C%20I%20would%20like%20a%20confidential%20case%20review."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d-light px-6 py-3 text-xs sm:text-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#1aa451]" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
