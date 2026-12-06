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
            <div className="min-h-[60vh] bg-white flex items-center justify-center text-sm font-medium text-[#5B170E]">
              Loading 3D Experience...
            </div>
          }
        >
          <Scroll3DStory />
        </Suspense>
      ) : (
        <div className="min-h-[60vh] bg-white flex items-center justify-center text-sm font-medium text-[#5B170E]/70">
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
  const [debtType, setDebtType] = useState<string>('Credit Cards & Personal Loans');
  const [missedEmi, setMissedEmi] = useState<'yes' | 'no' | null>(null);

  const services = [
    {
      icon: <PhoneOff className="w-6 h-6" />,
      title: 'Anti-Harassment Shield',
      short: 'Stop unlawful calls, threats & home visits immediately.',
      backTitle: 'How We Protect You',
      backDesc: 'Formal legal notice to lenders, RBI 8 AM–7 PM enforcement, IIBF verification check, and Ombudsman escalation.',
      tag: 'RBI 2026 Aligned',
    },
    {
      icon: <CreditCard className="w-6 h-6" />,
      title: 'Credit Card Settlement',
      short: 'Escape 36–42% APR minimum-due traps legally.',
      backTitle: 'OTS Strategy',
      backDesc: 'Structured negotiation with issuing banks to waive late fees & penal interest and close with official NOC.',
      tag: 'Est. 35–55% Relief*',
    },
    {
      icon: <Smartphone className="w-6 h-6" />,
      title: 'Instant Loan App Relief',
      short: 'Protection from aggressive NBFC & digital app recovery.',
      backTitle: 'Digital Privacy Shield',
      backDesc: 'Cyber Crime & RBI CMS complaint drafting for contact-list harassment and unlawful recovery practices.',
      tag: '24–48 Hr Action',
    },
    {
      icon: <Briefcase className="w-6 h-6" />,
      title: 'Personal & Business Loans',
      short: 'Unsecured loan restructuring & OTS closure support.',
      backTitle: 'Lender Negotiation',
      backDesc: 'Hardship documentation (job loss, medical, business dip) presented to bank recovery heads for fair closure.',
      tag: 'Written Agreement',
    },
  ];

  const testimonials = [
    {
      name: 'Sathish K.',
      city: 'Bengaluru · Sales Manager',
      debt: '₹18.5L Unsecured Debt',
      quote: 'Recovery calls were destroying my peace at work. LoanMukti stopped the harassment within days and guided my OTS closure cleanly.',
    },
    {
      name: 'Neha T.',
      city: 'Pune · Boutique Owner',
      debt: '₹24L Business & Card Dues',
      quote: 'No false promises, everything in writing. Their RBI complaint tool and negotiator helped me avoid bankruptcy and rebuild.',
    },
    {
      name: 'Rajeev M.',
      city: 'Patna · Freelancer',
      debt: '₹9.2L Personal & App Loans',
      quote: 'The CIBIL PDF analyzer and counselor roadmap gave me clarity when I had zero hope. Truly transparent legal-tech support.',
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
    <div>
      {/* HERO SECTION (Rich Burgundy & Warm Gold Editorial) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#5B170E] via-[#4A120B] to-[#360C07] pt-14 pb-20 sm:pt-20 sm:pb-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E8E7B0] bg-[#110503]/35 border border-[#D5B98C]/40 px-4 py-1.5 rounded-full">
              <Scale className="w-3.5 h-3.5" />
              *WE DO NOT PROVIDE LOANS · Legal &amp; Debt Resolution Consultancy
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-bold tracking-tight text-[#F6EFE2] leading-[1.06]">
              Get Relief From{' '}
              <span className="text-[#E8E7B0] italic">Creditor Harassment</span>{' '}
              &amp; Overwhelming EMIs.
            </h1>

            <p className="text-base sm:text-lg text-[#E7DCC9]/90 leading-relaxed max-w-xl">
              Relentless recovery calls, ghar ya office par visits, aur legal notices se pareshan hain? Remember: you have rights under RBI guidelines. Hum aapke sabhi unsecured loans ko ek manageable resolution plan aur legal shield mein badalte hain.
            </p>

            {/* SingleDebt-Style Quick Qualification Widget */}
            <div className="rounded-2xl bg-[#110503]/45 border border-[#D5B98C]/35 p-4 sm:p-5 space-y-3 backdrop-blur-md max-w-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E8E7B0]">
                Quick Case Check · Have you missed any EMI in the last 3 months?
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMissedEmi('yes')}
                  className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                    missedEmi === 'yes'
                      ? 'bg-[#E8E7B0] text-[#110503] border-[#E8E7B0] shadow-md'
                      : 'bg-white/5 text-[#F6EFE2] border-[#D5B98C]/30 hover:bg-white/10'
                  }`}
                >
                  Yes, Missed EMI(s)
                </button>
                <button
                  type="button"
                  onClick={() => setMissedEmi('no')}
                  className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                    missedEmi === 'no'
                      ? 'bg-[#E8E7B0] text-[#110503] border-[#E8E7B0] shadow-md'
                      : 'bg-white/5 text-[#F6EFE2] border-[#D5B98C]/30 hover:bg-white/10'
                  }`}
                >
                  No, Struggling to Pay
                </button>
              </div>
              {missedEmi && (
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#D5B98C]/20">
                  <p className="text-xs text-[#E7DCC9]">
                    {missedEmi === 'yes'
                      ? 'You qualify for immediate Anti-Harassment Shield & OTS negotiation.'
                      : 'You qualify for Preventive Debt Restructuring & EMI relief guidance.'}
                  </p>
                  <Link
                    to="/tools"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] font-bold text-xs shrink-0 transition"
                  >
                    Enroll / Free Check
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/tools"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] font-bold text-sm transition shadow-lg shadow-black/25"
              >
                Stop Harassment · Free Tools
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#110503]/30 hover:bg-[#110503]/50 text-[#F6EFE2] border border-[#D5B98C]/40 font-semibold text-sm transition"
              >
                View Plans &amp; Pricing
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#D5B98C]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#E8E7B0]" /> 100% Confidential
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#E8E7B0]" /> Written Client Agreement
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#E8E7B0]" /> RBI 2026 Guidelines Aligned
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <Hero3DVisual />
          </motion.div>
        </div>
      </section>

      {/* COMMERCIAL STATS BAR */}
      <section className="bg-[#110503] border-y border-[#D5B98C]/20 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { num: '100%', label: 'RBI Fair Practices Aligned' },
            { num: '₹0', label: 'Cost for Self-Service Tools' },
            { num: '8AM–7PM', label: 'Enforced Recovery Window' },
            { num: 'Pan-India', label: 'Empanelled Legal Support' },
          ].map((stat, i) => (
            <div key={i}>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#E8E7B0]">{stat.num}</p>
              <p className="text-xs text-[#D5B98C]/80 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE DEBT RELIEF CALCULATOR + 4-STEP PROCESS (SingleDebt-Inspired) */}
      <section className="bg-[#F6EFE2] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#5B170E]/10">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Calculator Card */}
          <div className="grid lg:grid-cols-12 gap-8 items-center bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-[#5B170E]/10">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5B170E] bg-[#E8E7B0]/60 border border-[#5B170E]/15 px-3.5 py-1.5 rounded-full">
                Instant Debt Relief Estimator
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#110503] leading-tight">
                Aapka Karz Kitna <span className="text-[#5B170E] italic">Kam Ho Sakta Hai?</span>
              </h2>
              <p className="text-sm sm:text-base text-[#110503]/70">
                Apna total unsecured loan amount select karein aur dekhein ki RBI-aligned OTS settlement se aap kitni bachat kar sakte hain.
              </p>

              {/* Debt Type Pills */}
              <div className="flex flex-wrap gap-2">
                {['Credit Cards & Personal Loans', 'Instant Loan Apps', 'Business Unsecured'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDebtType(type)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                      debtType === type
                        ? 'bg-[#5B170E] text-[#E8E7B0] shadow-sm'
                        : 'bg-[#F6EFE2] text-[#110503] hover:bg-[#E7DCC9]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              {/* Slider */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#110503]/60">
                    Total Unsecured Debt
                  </span>
                  <span className="text-2xl font-bold text-[#5B170E]">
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
                  className="w-full accent-[#5B170E] cursor-pointer h-2 bg-[#E7DCC9] rounded-lg"
                />
                <div className="flex justify-between text-[11px] text-[#110503]/50 font-medium">
                  <span>₹1 Lakh</span>
                  <span>₹25 Lakhs</span>
                  <span>₹50 Lakhs</span>
                </div>
              </div>
            </div>

            {/* Output Summary */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#5B170E] to-[#360C07] text-[#F6EFE2] rounded-2xl p-6 sm:p-8 space-y-5 shadow-lg">
              <div className="flex items-center justify-between border-b border-[#D5B98C]/20 pb-4">
                <div>
                  <p className="text-xs text-[#D5B98C] uppercase tracking-wider">Est. Settlement Target</p>
                  <p className="text-3xl font-bold text-[#E8E7B0] mt-1">
                    ₹{((debtAmount * 0.48) / 100000).toFixed(2)} L
                  </p>
                  <p className="text-[11px] text-[#E7DCC9]/70 mt-0.5">
                    ~₹{Math.round((debtAmount * 0.48) / 12).toLocaleString('en-IN')}/mo (12-mo plan)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#D5B98C] uppercase tracking-wider">Est. Savings</p>
                  <p className="text-2xl font-bold text-emerald-300 mt-1">
                    ~₹{((debtAmount * 0.52) / 100000).toFixed(2)} L
                  </p>
                  <p className="text-[11px] text-emerald-200/80 mt-0.5">Up to 52% relief*</p>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#E7DCC9]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E8E7B0] shrink-0" />
                  <span>Anti-Harassment Legal Shield activated in 24–48 hrs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E8E7B0] shrink-0" />
                  <span>Dedicated RBI-aligned OTS negotiator</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E8E7B0] shrink-0" />
                  <span>Official Bank Settlement Letter & NOC</span>
                </li>
              </ul>

              <Link
                to="/tools"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] font-bold text-sm transition shadow-md"
              >
                Get Free Case Review
                <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-[10px] text-[#D5B98C]/70 text-center">
                *Estimates vary by lender, overdue duration & hardship profile.
              </p>
            </div>
          </div>

          {/* 4-Step Process */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: '01', title: 'Free Debt & CIBIL Audit', desc: 'Apne sabhi loans aur recovery calls ko safely browser mein analyze karein.' },
              { step: '02', title: 'Legal Shield Activation', desc: 'RBI Fair Practices notice ke saath unlawful calls aur threats ko turant rokein.' },
              { step: '03', title: 'Bank OTS Negotiation', desc: 'Hamari team aapke lenders se 35–55% waiver ke liye written settlement karti hai.' },
              { step: '04', title: 'NOC & Debt-Free Life', desc: 'Direct bank ko pay karein, official NDC lein, aur stress-free life shuru karein.' },
            ].map((item) => (
              <div
                key={item.step}
                className="group bg-white rounded-2xl p-6 border border-[#5B170E]/10 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#5B170E]/30 transition-all duration-200"
              >
                <span className="text-xs font-bold text-[#5B170E] bg-[#E8E7B0]/60 px-2.5 py-1 rounded-full">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-bold text-[#110503] mt-3">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#110503]/70 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* 3-Pillar Harassment Protection & Empathetic Support (SingleDebt-Inspired) */}
          <div className="pt-4">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A54E2D] mb-2">
                Your Rights · Our Legal Shield
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#110503]">
                Take Control of Your Mental Peace &amp; Financial Future
              </h2>
              <p className="text-sm text-[#675440] mt-2">
                You don&apos;t have to face abusive recovery calls or legal notices alone. Here is how we stand beside you.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: <ShieldCheck className="w-6 h-6" />,
                  badge: 'Call Redirection',
                  title: 'Paralegal Harassment Shield',
                  desc: 'Creditor calls aur ghar/office visits ko hamari paralegal team handle karti hai. Aap apni family aur kaam par focus karein — hum RBI Fair Practices rules enforce karte hain.',
                },
                {
                  icon: <Gavel className="w-6 h-6" />,
                  badge: 'Advocate Support',
                  title: 'Legal Notice & Court Defense',
                  desc: 'Experienced advocates aapko legal notices ka reply draft karne, arbitration/Section 138 guidance, aur RBI Ombudsman escalation mein poori madad karte hain.',
                },
                {
                  icon: <HeartHandshake className="w-6 h-6" />,
                  badge: 'Zero Judgment',
                  title: 'Empathetic Debt Counseling',
                  desc: 'Hamari trained team bina kisi judgment ke aapki baat sunti hai aur aapki disposable income ke hisaab se realistic, stress-free repayment roadmap banati hai.',
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-3xl bg-[#FFFBF5] border border-[#D5B98C] p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-[#5B170E] text-[#E8E7B0] flex items-center justify-center">
                        {pillar.icon}
                      </div>
                      <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#E8E7B0]/70 text-[#5B170E]">
                        {pillar.badge}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#110503] mb-2">{pillar.title}</h3>
                    <p className="text-sm text-[#675440] leading-relaxed">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3D INTERACTIVE STORY SLIDER (DEFERRED UNTIL SCROLLED NEARBY) */}
      <LazyScroll3DStory />

      {/* INTERACTIVE 3D CLICKABLE SERVICE CARDS */}
      <section className="bg-[#F6EFE2] py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A54E2D] mb-2">
                Click Any Card To Flip In 3D
              </p>
              <h2 className="text-3xl sm:text-5xl font-bold text-[#110503] tracking-tight">
                Specialized Debt Relief Solutions
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#5B170E] hover:underline"
            >
              Explore All Plans <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 perspective-1200">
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
                      className="absolute inset-0 rounded-[2rem] bg-[#FFFBF5] border border-[#D5B98C] p-6 flex flex-col justify-between shadow-md hover:shadow-xl transition"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="w-12 h-12 rounded-2xl bg-[#5B170E] text-[#E8E7B0] flex items-center justify-center">
                            {s.icon}
                          </div>
                          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#E8E7B0]/70 text-[#5B170E]">
                            {s.tag}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-[#110503] mb-2">{s.title}</h3>
                        <p className="text-sm text-[#675440] leading-relaxed">{s.short}</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#A54E2D]">
                        <RotateCw className="w-3.5 h-3.5" /> Click to flip for strategy
                      </div>
                    </div>

                    {/* Back Face (3D Flipped) */}
                    <div
                      className="absolute inset-0 rounded-[2rem] bg-[#5B170E] text-[#F6EFE2] border border-[#D5B98C]/60 p-6 flex flex-col justify-between shadow-xl"
                      style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    >
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-[#E8E7B0] font-bold mb-2">
                          {s.backTitle}
                        </p>
                        <p className="text-sm text-[#E7DCC9] leading-relaxed">{s.backDesc}</p>
                      </div>
                      <Link
                        to="/tools"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full bg-[#E8E7B0] text-[#110503] font-bold text-xs"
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

      {/* TESTIMONIALS (Deep Espresso) */}
      <section className="bg-[#110503] py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D5B98C] mb-2">
              Real Borrower Stories
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#F6EFE2]">
              From Sleepless Nights to Legal Peace of Mind
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="rounded-3xl bg-[#230906] border border-[#D5B98C]/25 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-[#E8E7B0] mb-4">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#E7DCC9] leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="pt-4 border-t border-[#D5B98C]/15">
                  <p className="font-bold text-[#F6EFE2] text-sm">{t.name}</p>
                  <p className="text-xs text-[#D5B98C]/75">{t.city} · {t.debt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="bg-[#F6EFE2] py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#110503] text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div key={i} className="rounded-2xl bg-[#FFFBF5] border border-[#D5B98C] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left font-bold text-sm sm:text-base text-[#110503] cursor-pointer"
                >
                  {f.q}
                  <ChevronDown className={`w-4 h-4 text-[#5B170E] transition ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 text-sm text-[#675440] leading-relaxed border-t border-[#E7DCC9] pt-3">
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
