import React, { useState } from 'react';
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
} from 'lucide-react';
import { Hero3DVisual } from '../components/Hero3DVisual';
import { Scroll3DStory } from '../components/Scroll3DStory';

export const HomePage: React.FC = () => {
  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E8E7B0] bg-[#110503]/30 border border-[#D5B98C]/35 px-4 py-1.5 rounded-full">
              <Scale className="w-3.5 h-3.5" />
              Debt Resolution Consultancy · We Do Not Provide Loans
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.8rem] font-bold tracking-tight text-[#F6EFE2] leading-[1.05]">
              Karz Se Azaadi,{' '}
              <span className="text-[#E8E7B0] italic">Kanooni Suraksha</span>{' '}
              Ke Saath.
            </h1>

            <p className="text-base sm:text-lg text-[#E7DCC9]/90 leading-relaxed max-w-xl">
              Stop recovery agent harassment legally and build a structured One-Time Settlement (OTS) plan for overdue Personal Loans, Credit Cards, and Instant Loan Apps.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/tools"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] font-bold text-sm transition shadow-lg shadow-black/25"
              >
                Use Free Legal-Tech Tools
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

      {/* 3D INTERACTIVE STORY SLIDER (SHOWN ON SCROLL BELOW HERO) */}
      <Scroll3DStory />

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
