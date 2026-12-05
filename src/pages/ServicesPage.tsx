import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

export const ServicesPage: React.FC = () => {
  const plans = [
    {
      name: 'Self-Service Legal Suite',
      price: '₹0',
      period: 'Forever Free',
      desc: 'Start immediately with our privacy-first RBI tools.',
      features: [
        'DTI & OTS Settlement Calculator',
        'RBI Harassment Complaint PDF Generator',
        'Local CIBIL PDF & PAN Analyzer',
        'Hindi/English RBI Rights Hub & Forum',
      ],
      cta: 'Use Free Tools Now',
      to: '/tools',
      featured: false,
    },
    {
      name: 'Anti-Harassment Shield (AHS)',
      price: '₹1,499',
      period: '/ month',
      desc: 'For borrowers facing aggressive recovery calls & notices.',
      features: [
        'Dedicated Legal Counselor Assignment',
        'RBI Nodal & Ombudsman Escalation Drafting',
        'Legal Notice Review (Sec 138 / Arbitration)',
        'Client Portal Case Timeline & Doc Locker',
        'Priority WhatsApp & Call Support',
      ],
      cta: 'Enroll for Protection',
      to: '/login',
      featured: true,
    },
    {
      name: 'Complete OTS Resolution',
      price: '₹599',
      period: 'Enrollment + Success Fee',
      desc: 'End-to-end negotiation with banks/NBFCs until official NOC.',
      features: [
        'Everything in Anti-Harassment Shield',
        'Dedicated Bank/NBFC Settlement Negotiator',
        'Monthly Settlement Savings Vault Planner',
        'Official OTS Letter Verification & NOC Closure',
        'Transparent Written Client Agreement',
      ],
      cta: 'Request Free Evaluation',
      to: '/tools',
      featured: false,
    },
  ];

  return (
    <div className="bg-[#F6EFE2] py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A54E2D] mb-2">
            Transparent Pricing · Written Agreement
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#110503] mb-4">
            Choose Your Protection &amp; Resolution Plan
          </h1>
          <p className="text-sm sm:text-base text-[#675440]">
            Zero hidden charges. Every paid enrollment begins with a clear written agreement detailing scope, fees, and realistic timelines.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-stretch">
          {plans.map((p, idx) => (
            <div
              key={idx}
              className={`rounded-[2rem] p-8 flex flex-col justify-between border transition ${
                p.featured
                  ? 'bg-[#5B170E] text-[#F6EFE2] border-[#D5B98C] shadow-2xl scale-[1.02]'
                  : 'bg-[#FFFBF5] text-[#110503] border-[#D5B98C]/80 shadow-md'
              }`}
            >
              <div>
                {p.featured && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8E7B0] text-[#110503] mb-4">
                    <ShieldCheck className="w-3.5 h-3.5" /> Most Popular
                  </span>
                )}
                <h2 className="text-2xl font-bold mb-2">{p.name}</h2>
                <p className={`text-xs mb-6 ${p.featured ? 'text-[#E7DCC9]/80' : 'text-[#675440]'}`}>{p.desc}</p>

                <div className="flex items-baseline gap-2 mb-6">
                  <span className={`text-4xl font-extrabold font-mono-num ${p.featured ? 'text-[#E8E7B0]' : 'text-[#5B170E]'}`}>
                    {p.price}
                  </span>
                  <span className={`text-xs ${p.featured ? 'text-[#D5B98C]' : 'text-[#675440]'}`}>{p.period}</span>
                </div>

                <ul className="space-y-3 mb-8 text-sm">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${p.featured ? 'text-[#E8E7B0]' : 'text-[#5B170E]'}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={p.to}
                className={`w-full py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition ${
                  p.featured
                    ? 'bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503]'
                    : 'bg-[#5B170E] hover:bg-[#3D100A] text-[#F6EFE2]'
                }`}
              >
                {p.cta} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
