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
      { rootMargin: '1400px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={sentinelRef}>
      {shouldLoad ? (
        <Suspense
          fallback={
            <div className="min-h-[60vh] bg-white flex items-center justify-center text-sm font-mono-num text-[#6b6b66]">
              Loading High-Quality 3D Scene...
            </div>
          }
        >
          <Scroll3DStory />
        </Suspense>
      ) : (
        <div className="min-h-[60vh] bg-white flex items-center justify-center text-sm font-mono-num text-[#8c8c87]">
          Scroll down to explore the 3D Debt Shield Story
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
    { label: 'RBI 2026', pos: 'top-14 left-[8%]' },
    { label: 'OTS -52%', pos: 'top-24 right-[10%]' },
    { label: '8AM–7PM', pos: 'top-[42%] left-[5%]' },
    { label: '{ shield }', pos: 'top-[38%] right-[6%]' },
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

  const steps = [
    {
      step: '01',
      title: 'Find the real leak',
      desc: 'Browser mein hi apna CIBIL PDF aur sabhi overdue EMIs safely audit karein.',
      pill: '✓ Free CIBIL Audit',
    },
    {
      step: '02',
      title: 'Activate Legal Shield',
      desc: 'Recovery calls aur ghar/office visits ko hamare paralegals par redirect karein.',
      pill: '✓ 8AM–7PM RBI Rule',
    },
    {
      step: '03',
      title: 'Bank OTS Negotiation',
      desc: 'Written One-Time Settlement ke zariye 35–55% tak principal/interest waiver paayein.',
      pill: '✓ Written Letter',
    },
    {
      step: '04',
      title: 'Keep NOC & rebuild',
      desc: 'Direct bank ko pay karein, official NDC collect karein, aur naye sire se shuru karein.',
      pill: '✓ Official NDC',
    },
  ];

  const pillars = [
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      badge: 'Call Redirection',
      tint: 'bg-[#dfe3ff]',
      title: 'Paralegal Harassment Shield',
      desc: 'Creditor calls aur visits ko hamari paralegal team handle karti hai. Aap apni family aur kaam par focus karein — hum RBI Fair Practices rules enforce karte hain.',
    },
    {
      icon: <Gavel className="w-5 h-5" />,
      badge: 'Advocate Support',
      tint: 'bg-[#ffe3d3]',
      title: 'Legal Notice & Court Defense',
      desc: 'Experienced advocates aapko legal notices ka reply draft karne, arbitration/Section 138 guidance, aur RBI Ombudsman escalation mein poori madad karte hain.',
    },
    {
      icon: <HeartHandshake className="w-5 h-5" />,
      badge: 'Zero Judgment',
      tint: 'bg-[#e9f8d0]',
      title: 'Empathetic Debt Counseling',
      desc: 'Hamari trained team bina kisi judgment ke aapki baat sunti hai aur aapki disposable income ke hisaab se realistic, stress-free repayment roadmap banati hai.',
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

  const faqs = [
    {
      q: 'Kya LoanMukti loan deta hai?',
      a: 'Nahi. LoanMukti ek debt resolution aur legal-tech consultancy hai. Hum naya loan nahi dete — hum aapko existing unsecured loans (credit cards, personal loans, loan apps) ko legally settle karne aur recovery harassment rokne mein madad karte hain.',
    },
    {
      q: 'Recovery agent harassment ya 8 AM–7 PM rule violation par kya karein?',
      a: 'RBI Fair Practices guidelines ke mutabik recovery agents sirf subah 8 baje se shaam 7 baje ke beech call ya visit kar sakte hain, aur dhamki, gaali, ya family/contacts ko call karna strictly illegal hai. LoanMukti Tools mein aap free RBI Ombudsman Complaint PDF generate karke escalate kar sakte hain.',
    },
    {
      q: 'Kya loan settlement (OTS) se CIBIL score par asar padta hai?',
      a: 'Haan, One-Time Settlement (OTS) se aapka CIBIL score negatively impact hota hai aur report par "Settled" mark aata hai. Ye option un borrowers ke liye hai jo genuine financial hardship mein hain aur full EMI nahi bhar sakte.',
    },
    {
      q: 'Bank ya credit card me One-Time Settlement (OTS) par kitna waiver milta hai?',
      a: 'Genuine financial hardship cases mein banks aur NBFCs aksar 35% se 55% tak principal aur accumulated late penalty waiver par written OTS Letter aur official NOC issue karte hain.',
    },
    {
      q: 'Kya mere documents aur PAN safe rahenge?',
      a: 'Bilkul. Hamare free tools (RBI Complaint PDF aur CIBIL Analyzer) 100% aapke browser mein run hote hain, PAN automatically mask hota hai, aur DPDP Act 2023 ke rules follow kiye jaate hain.',
    },
  ];

  return (
    <div className="bg-white text-[#141414]">
      {/* 1. DECKERJ-STYLE CENTERED HERO */}
      <section className="relative overflow-hidden bg-white pt-8 pb-16 sm:pt-14 sm:pb-24 px-4 sm:px-6 lg:px-8">
        {/* Subtle Floating Monospace Glyphs (PC) */}
        <div className="hidden lg:block pointer-events-none select-none">
          {floatingGlyphs.map((g) => (
            <span
              key={g.label}
              className={`absolute ${g.pos} font-mono-num text-xs text-[#cbcbc6] font-medium`}
            >
              {g.label}
            </span>
          ))}
        </div>

        <div className="max-w-5xl mx-auto text-center space-y-6 sm:space-y-8 relative">
          {/* Two-Tone Display Headline */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-3"
          >
            <h1 className="font-display text-[36px] sm:text-[56px] lg:text-[68px] font-extrabold leading-[1.02] tracking-[-0.03em]">
              <span className="block text-[#141414]">Get relief from harassment,{' '}</span>
              <span className="block text-[#8c8c87]">settle debt with law.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#6b6b66] max-w-xl mx-auto">
              RBI-aligned debt resolution &amp; anti-harassment shield across India.{' '}
              <span className="font-semibold text-[#141414]">We do not provide loans.</span>
            </p>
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

      {/* 2. DECKERJ-STYLE EDITORIAL MANIFESTO WITH PASTEL HIGHLIGHT TOKENS */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#e8e8e4] bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <p className="font-display text-2xl sm:text-4xl lg:text-[50px] font-bold leading-[1.18] tracking-[-0.025em] text-[#141414]">
            We{' '}
            <span className="inline-block px-3 py-0.5 rounded-2xl bg-[#ffe3d3] border-2 border-[#141414] -rotate-1">
              listen
            </span>{' '}
            without judgment,{' '}
            <span className="inline-block px-3 py-0.5 rounded-2xl bg-[#dfe3ff] border-2 border-[#141414] rotate-1 text-[#1f3dff]">
              shield
            </span>{' '}
            you from recovery harassment,{' '}
            <span className="inline-block px-3 py-0.5 rounded-2xl bg-[#ffd0e1] border-2 border-[#141414] -rotate-1">
              negotiate
            </span>{' '}
            written OTS waivers, and help{' '}
            <span className="inline-block px-3 py-0.5 rounded-2xl bg-[#AADF37] border-2 border-[#141414] rotate-1">
              Pan-India
            </span>{' '}
            borrowers become debt-free.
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
            <p className="lg:col-span-5 text-sm sm:text-base text-[#6b6b66] leading-relaxed">
              Apna total unsecured loan amount select karein aur dekhein ki RBI-aligned One-Time Settlement se aap kitni bachat kar sakte hain.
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
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono-num uppercase tracking-wider text-[#6b6b66] font-bold">
                THE 4-STEP LOOP
              </span>
              <span className="lg:hidden text-xs font-mono-num text-[#1f3dff] font-bold">
                Swipe →
              </span>
            </div>

            <div className="flex lg:grid lg:grid-cols-4 gap-4 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
              {steps.map((item) => (
                <div
                  key={item.step}
                  className="tile-box min-w-[78%] sm:min-w-[46%] lg:min-w-0 snap-start p-5 flex flex-col justify-between shrink-0"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono-num text-xs font-bold text-[#8c8c87]">
                        {item.step}
                      </span>
                      <span className="text-[10px] font-mono-num font-bold bg-white border border-[#141414] px-2.5 py-0.5 rounded-full">
                        {item.pill}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#141414]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6b6b66] mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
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
        </div>
      </section>
    </div>
  );
};
