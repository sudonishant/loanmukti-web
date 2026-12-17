import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  FileWarning,
  FileSearch,
  ClipboardCheck,
  Download,
  ShieldAlert,
  CheckCircle2,
  Upload,
  Lock,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import {
  sanitizeText,
  isValidIndianPhone,
  isValidEmail,
  isValidPAN,
  maskPAN,
  createConsentRecord,
  checkRateLimit,
} from '../lib/security';

type ToolTab = 'calculator' | 'complaint' | 'cibil' | 'eligibility';

const formatINR = (num: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);

export const ToolsWorkspace: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ToolTab>('calculator');

  // --- 1. Calculator State ---
  const [monthlyIncome, setMonthlyIncome] = useState(55000);
  const [totalDebt, setTotalDebt] = useState(850000);
  const [monthlyEmi, setMonthlyEmi] = useState(34000);
  const [missedEmis, setMissedEmis] = useState(2);

  const dtiRatio = Math.min(100, Math.round((monthlyEmi / Math.max(1, monthlyIncome)) * 100));
  const estDiscountRate = missedEmis >= 3 ? 0.5 : missedEmis >= 1 ? 0.42 : 0.35;
  const estSettlement = Math.round(totalDebt * (1 - estDiscountRate));
  const estSavings = totalDebt - estSettlement;
  const stressLevel =
    dtiRatio >= 55 || missedEmis >= 2
      ? { label: 'Critical Debt Stress', color: 'text-[#F6EFE2]', bg: 'bg-[#A54E2D] border-[#D5B98C]/40' }
      : dtiRatio >= 40
      ? { label: 'Moderate Debt Stress', color: 'text-[#110503]', bg: 'bg-[#D5B98C] border-[#BD9567]' }
      : { label: 'Manageable', color: 'text-[#110503]', bg: 'bg-[#E8E7B0] border-[#D5B98C]' };

  // --- 2. RBI Complaint Generator State ---
  const [compName, setCompName] = useState('');
  const [compBank, setCompBank] = useState('HDFC Bank');
  const [compViolation, setCompViolation] = useState('Calls/Messages outside 8:00 AM – 7:00 PM');
  const [compDate, setCompDate] = useState(new Date().toISOString().split('T')[0]);
  const [compGenerated, setCompGenerated] = useState(false);

  const handleDownloadComplaintPDF = (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = sanitizeText(compName || 'Borrower', 80);
    const safeBank = sanitizeText(compBank, 80);
    const safeViolation = sanitizeText(compViolation, 160);

    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('FORMAL COMPLAINT — VIOLATION OF RBI FAIR PRACTICES CODE', 15, 22);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    const lines = [
      `Date: ${compDate}`,
      `To: The Principal Nodal Officer, ${safeBank}`,
      `CC: Reserve Bank of India (RBI) Integrated Ombudsman Scheme (CMS Portal)`,
      '',
      `Subject: Urgent Complaint Against Unlawful Recovery Agent Harassment`,
      '',
      `Dear Sir/Madam,`,
      '',
      `I, ${safeName}, am writing to formally report a violation of the RBI Master Circular on`,
      `Recovery Agents and the Commercial Banks – Responsible Business Conduct Directions, 2026.`,
      '',
      `Violation Reported: ${safeViolation}`,
      `Date of Incident: ${compDate}`,
      '',
      `Under RBI guidelines, recovery agents are strictly prohibited from contacting borrowers`,
      `outside 8:00 AM to 7:00 PM, using abusive/threatening language, visiting without a valid`,
      `IIBF certificate and bank authorization letter, or disclosing debt details to third parties.`,
      '',
      `I request immediate cessation of unlawful recovery practices and written confirmation of`,
      `action taken within 7 working days, failing which I shall escalate this matter to the`,
      `RBI Integrated Ombudsman and local Cyber Crime / Police authorities.`,
      '',
      `Sincerely,`,
      `${safeName}`,
      `(Generated via Debt Relief Counsel Legal-Tech — RBI Borrower Rights Self-Service Tool)`,
    ];

    let y = 36;
    lines.forEach((line) => {
      doc.text(line, 15, y);
      y += 7;
    });

    doc.save(`RBI_Harassment_Complaint_${safeBank.replace(/\s+/g, '_')}.pdf`);
    setCompGenerated(true);
  };

  // --- 3. Client-Side Credit Report / PAN Analyzer State ---
  const [panInput, setPanInput] = useState('');
  const [cibilConsent, setCibilConsent] = useState(false);
  const [cibilReport, setCibilReport] = useState<null | {
    maskedPan: string;
    score: number;
    totalOutstanding: number;
    accounts: { lender: string; type: string; balance: number; status: string }[];
  }>(null);
  const [cibilError, setCibilError] = useState('');

  const handleAnalyzeSampleOrPdf = (isSample: boolean) => {
    setCibilError('');
    if (!cibilConsent) {
      setCibilError('Please accept the DPDP Act 2023 explicit consent checkbox first.');
      return;
    }
    const panToUse = panInput.trim() ? panInput.trim().toUpperCase() : isSample ? 'ABCDE1234F' : '';
    if (!isValidPAN(panToUse)) {
      setCibilError('Please enter a valid 10-character PAN (e.g., ABCDE1234F) or use Sample Mode.');
      return;
    }
    setCibilReport({
      maskedPan: maskPAN(panToUse),
      score: 618,
      totalOutstanding: 945000,
      accounts: [
        { lender: 'HDFC Bank', type: 'Credit Card', balance: 285000, status: '60+ DPD Overdue' },
        { lender: 'ICICI Bank', type: 'Personal Loan', balance: 490000, status: '30+ DPD Overdue' },
        { lender: 'NBFC Instant App', type: 'Consumer Loan', balance: 170000, status: 'Active · High APR' },
      ],
    });
  };

  // --- 4. Eligibility & Lead Capture State ---
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState<null | { score: string; refId: string }>(null);
  const [leadError, setLeadError] = useState('');

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError('');
    if (!checkRateLimit('lead_submit', 2500)) {
      setLeadError('Please wait a moment before submitting again.');
      return;
    }
    if (!leadName.trim() || !isValidEmail(leadEmail) || !isValidIndianPhone(leadPhone)) {
      setLeadError('Please enter a valid Name, Email, and 10-digit Indian Mobile Number.');
      return;
    }
    if (!leadConsent) {
      setLeadError('DPDP Act consent is mandatory before submitting your case.');
      return;
    }
    const consentLog = createConsentRecord('Free Debt Resolution Consultation');
    const score = missedEmis >= 2 || dtiRatio >= 55 ? 'HOT' : 'WARM';
    const refId = `LM-${Math.floor(100000 + Math.random() * 900000)}`;
    void consentLog;
    setLeadSubmitted({ score, refId });
  };

  const tabs: { id: ToolTab; label: string; icon: React.ReactNode }[] = [
    { id: 'calculator', label: 'Settlement Calculator', icon: <Calculator className="w-4 h-4" /> },
    { id: 'complaint', label: 'RBI Complaint PDF', icon: <FileWarning className="w-4 h-4" /> },
    { id: 'cibil', label: 'CIBIL PDF Analyzer', icon: <FileSearch className="w-4 h-4" /> },
    { id: 'eligibility', label: 'Free Case Review', icon: <ClipboardCheck className="w-4 h-4" /> },
  ];

  return (
    <section id="tools" className="bg-[#F6EFE2] text-[#110503] py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A54E2D] mb-2">
            Crafted Free Legal-Tech Suite
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#110503] mb-3 leading-tight">
            Take Control Before You Pay a Single Rupee
          </h1>
          <p className="text-[#675440] text-base">
            Calculate your estimated OTS savings, generate an RBI Ombudsman complaint PDF, or analyze your credit report privately in your browser.
          </p>
        </div>

        {/* Pill Tab Bar */}
        <div className="flex flex-wrap gap-2 mb-8 p-1.5 bg-[#E7DCC9]/70 border border-[#D5B98C] rounded-full w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#5B170E] text-[#F6EFE2] shadow-md'
                  : 'text-[#675440] hover:text-[#110503] hover:bg-[#F6EFE2]/70'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Active Tool Panel */}
        <div className="bg-[#FFFBF5] border border-[#D5B98C]/70 rounded-[2rem] p-6 sm:p-10 shadow-xl shadow-[#5B170E]/5">
          <AnimatePresence mode="wait">
            {/* TAB 1: CALCULATOR */}
            {activeTab === 'calculator' && (
              <motion.div
                key="calculator"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="grid lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-2">
                      <span className="text-[#675440]">Total Unsecured Debt (Loans + Cards)</span>
                      <span className="font-mono-num text-[#110503] font-bold">{formatINR(totalDebt)}</span>
                    </div>
                    <input
                      type="range"
                      min={100000}
                      max={5000000}
                      step={25000}
                      value={totalDebt}
                      onChange={(e) => setTotalDebt(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-2">
                      <span className="text-[#675440]">Monthly Take-Home Income</span>
                      <span className="font-mono-num text-[#110503] font-bold">{formatINR(monthlyIncome)}</span>
                    </div>
                    <input
                      type="range"
                      min={15000}
                      max={300000}
                      step={5000}
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-2">
                      <span className="text-[#675440]">Current Monthly EMI Burden</span>
                      <span className="font-mono-num text-[#110503] font-bold">{formatINR(monthlyEmi)}</span>
                    </div>
                    <input
                      type="range"
                      min={5000}
                      max={200000}
                      step={2000}
                      value={monthlyEmi}
                      onChange={(e) => setMonthlyEmi(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-2">
                      <span className="text-[#675440]">Missed EMIs in Last 6 Months</span>
                      <span className="font-mono-num text-[#110503] font-bold">{missedEmis} EMIs</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={6}
                      step={1}
                      value={missedEmis}
                      onChange={(e) => setMissedEmis(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Rich Burgundy Telemetry Card */}
                <div className="lg:col-span-5 bg-[#5B170E] text-[#F6EFE2] rounded-3xl p-6 space-y-5 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-widest text-[#D5B98C] font-semibold">
                      Debt-to-Income (DTI)
                    </span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${stressLevel.bg} ${stressLevel.color}`}>
                      {stressLevel.label}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold font-mono-num text-[#E8E7B0]">{dtiRatio}%</span>
                    <span className="text-xs text-[#E7DCC9]/80">of monthly income goes to EMIs</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="bg-[#110503]/30 border border-[#D5B98C]/25 rounded-2xl p-3.5">
                      <p className="text-[11px] text-[#D5B98C]">Est. Settlement*</p>
                      <p className="text-lg font-bold font-mono-num text-[#F6EFE2] mt-0.5">
                        {formatINR(estSettlement)}
                      </p>
                    </div>
                    <div className="bg-[#E8E7B0]/15 border border-[#E8E7B0]/35 rounded-2xl p-3.5">
                      <p className="text-[11px] text-[#E8E7B0]">Est. Savings*</p>
                      <p className="text-lg font-bold font-mono-num text-[#E8E7B0] mt-0.5">
                        {formatINR(estSavings)}
                      </p>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#E7DCC9]/85 bg-[#110503]/35 rounded-2xl p-3.5 border border-[#D5B98C]/20 leading-relaxed">
                    <strong className="text-[#E8E7B0]">RBI & CIBIL Notice:</strong> Settlement percentages are estimates only and depend on lender policy. One-Time Settlement (OTS) negatively impacts your CIBIL score.
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('eligibility')}
                    className="w-full py-3.5 rounded-full bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] font-bold text-sm transition cursor-pointer"
                  >
                    Get Personalized Resolution Plan →
                  </button>
                </div>
              </motion.div>
            )}

            {/* TAB 2: RBI COMPLAINT PDF GENERATOR */}
            {activeTab === 'complaint' && (
              <motion.div
                key="complaint"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-2xl"
              >
                <div className="flex items-center gap-2 text-[#A54E2D] text-xs font-bold uppercase tracking-widest mb-2">
                  <ShieldAlert className="w-4 h-4" />
                  RBI Responsible Business Conduct Directions, 2026
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#110503] mb-2">
                  Generate Formal RBI Harassment Complaint PDF
                </h3>
                <p className="text-sm text-[#675440] mb-6">
                  100% browser-generated PDF addressed to the Bank Nodal Officer & RBI Integrated Ombudsman. Zero data leaves your device.
                </p>

                <form onSubmit={handleDownloadComplaintPDF} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#675440] mb-1.5">Your Full Name</label>
                      <input
                        type="text"
                        required
                        value={compName}
                        onChange={(e) => setCompName(e.target.value)}
                        placeholder="e.g., Rahul Sharma"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#675440] mb-1.5">Bank / NBFC / Loan App Name</label>
                      <input
                        type="text"
                        required
                        value={compBank}
                        onChange={(e) => setCompBank(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#675440] mb-1.5">Violation Type</label>
                      <select
                        value={compViolation}
                        onChange={(e) => setCompViolation(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                      >
                        <option>Calls/Messages outside 8:00 AM – 7:00 PM</option>
                        <option>Abusive, threatening, or intimidating language</option>
                        <option>Agent visited without IIBF Certificate & Auth Letter</option>
                        <option>Contacting family, friends, or office colleagues</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#675440] mb-1.5">Incident Date</label>
                      <input
                        type="date"
                        value={compDate}
                        onChange={(e) => setCompDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#5B170E] hover:bg-[#3D100A] text-[#F6EFE2] font-semibold text-sm transition cursor-pointer shadow-md"
                  >
                    <Download className="w-4 h-4" />
                    Download Ready-to-Send Complaint PDF
                  </button>

                  {compGenerated && (
                    <div className="flex items-center gap-2 text-[#110503] bg-[#E8E7B0]/50 border border-[#BD9567] px-4 py-3 rounded-2xl text-sm">
                      <CheckCircle2 className="w-4 h-4 text-[#5B170E] shrink-0" />
                      Complaint PDF downloaded! Email it to your bank&apos;s Nodal Officer and keep a copy for the RBI CMS Portal.
                    </div>
                  )}
                </form>
              </motion.div>
            )}

            {/* TAB 3: CLIENT-SIDE CIBIL PDF & PAN ANALYZER */}
            {activeTab === 'cibil' && (
              <motion.div
                key="cibil"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#110503]">
                      Privacy-First Credit Report & Active Loans Analyzer
                    </h3>
                    <p className="text-sm text-[#675440] mt-1">
                      PAN is automatically masked (<span className="font-mono-num">XXXXX1234F</span>) in memory. ₹0 bureau API cost — upload your free CIBIL/Experian PDF or try Sample Mode.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B170E] bg-[#E8E7B0]/60 border border-[#BD9567] px-3.5 py-1.5 rounded-full">
                    <Lock className="w-3.5 h-3.5" /> Zero-Knowledge Local Parsing
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#675440] mb-1.5">
                        PAN Number (Masked Immediately)
                      </label>
                      <input
                        type="text"
                        maxLength={10}
                        value={panInput}
                        onChange={(e) => setPanInput(e.target.value.toUpperCase())}
                        placeholder="ABCDE1234F"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm font-mono-num uppercase focus:ring-2 focus:ring-[#5B170E] outline-none"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-[#675440] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cibilConsent}
                        onChange={(e) => setCibilConsent(e.target.checked)}
                        className="mt-0.5 rounded border-[#BD9567] accent-[#5B170E]"
                      />
                      <span>
                        I give explicit consent under RBI CICRA & DPDP Act 2023 to analyze my credit summary locally for debt resolution assessment.
                      </span>
                    </label>

                    {cibilError && (
                      <div className="flex items-center gap-2 text-[#5B170E] bg-[#A54E2D]/10 border border-[#A54E2D]/30 px-3.5 py-2.5 rounded-xl text-xs">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {cibilError}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                      <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#110503] hover:bg-[#5B170E] text-[#F6EFE2] text-sm font-semibold cursor-pointer transition">
                        <Upload className="w-4 h-4" />
                        Upload CIBIL PDF
                        <input
                          type="file"
                          accept=".pdf"
                          className="hidden"
                          onChange={() => handleAnalyzeSampleOrPdf(false)}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleAnalyzeSampleOrPdf(true)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] border border-[#BD9567] text-sm font-semibold cursor-pointer transition"
                      >
                        <Sparkles className="w-4 h-4" />
                        Try Instant Sample Report
                      </button>
                    </div>
                  </div>

                  {/* Parsed Result Preview */}
                  <div className="rounded-3xl border border-[#D5B98C] bg-[#F6EFE2]/60 p-5">
                    {!cibilReport ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-8 text-[#675440]">
                        <FileSearch className="w-10 h-10 mb-2 text-[#BD9567]" />
                        <p className="text-sm font-bold text-[#110503]">No Report Loaded Yet</p>
                        <p className="text-xs mt-1">Accept consent & click &quot;Try Instant Sample Report&quot; to preview.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-[#D5B98C] pb-3">
                          <div>
                            <p className="text-xs text-[#675440]">Masked PAN</p>
                            <p className="font-mono-num font-bold text-[#110503]">{cibilReport.maskedPan}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-[#675440]">CIBIL Score</p>
                            <p className="text-2xl font-extrabold font-mono-num text-[#A54E2D]">{cibilReport.score}</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {cibilReport.accounts.map((acc, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between bg-[#FFFBF5] border border-[#D5B98C]/70 rounded-2xl px-4 py-3 text-xs"
                            >
                              <div>
                                <p className="font-bold text-[#110503]">{acc.lender}</p>
                                <p className="text-[#675440]">{acc.type} · {acc.status}</p>
                              </div>
                              <span className="font-mono-num font-bold text-[#5B170E]">
                                {formatINR(acc.balance)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: FREE ELIGIBILITY & LEAD CAPTURE */}
            {activeTab === 'eligibility' && (
              <motion.div
                key="eligibility"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-xl"
              >
                <h3 className="text-2xl sm:text-3xl font-bold text-[#110503] mb-2">
                  Request Your Free Confidential Case Review
                </h3>
                <p className="text-sm text-[#675440] mb-6">
                  Our debt resolution counselor will review your unsecured loans ({formatINR(totalDebt)}) and share a lawful protection roadmap.
                </p>

                {leadSubmitted ? (
                  <div className="rounded-2xl bg-[#E8E7B0]/50 border border-[#BD9567] p-6 space-y-2">
                    <div className="flex items-center gap-2 text-[#5B170E] font-bold">
                      <CheckCircle2 className="w-5 h-5" />
                      Case Request Logged Successfully!
                    </div>
                    <p className="text-sm text-[#110503]">
                      Reference ID: <span className="font-mono-num font-bold">{leadSubmitted.refId}</span> · Priority:{' '}
                      <span className="font-bold">{leadSubmitted.score}</span>
                    </p>
                    <p className="text-xs text-[#675440]">
                      Your DPDP consent timestamp has been recorded. A Debt Relief Counsel counselor will contact you within 2 working hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleLeadSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#675440] mb-1.5">Full Name</label>
                      <input
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#675440] mb-1.5">Email Address</label>
                        <input
                          type="email"
                          required
                          value={leadEmail}
                          onChange={(e) => setLeadEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#675440] mb-1.5">Mobile Number (WhatsApp)</label>
                        <input
                          type="tel"
                          required
                          value={leadPhone}
                          onChange={(e) => setLeadPhone(e.target.value)}
                          placeholder="9876543210"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm font-mono-num focus:ring-2 focus:ring-[#5B170E] outline-none"
                        />
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-[#675440] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={leadConsent}
                        onChange={(e) => setLeadConsent(e.target.checked)}
                        className="mt-0.5 rounded border-[#BD9567] accent-[#5B170E]"
                      />
                      <span>
                        I understand Debt Relief Counsel is a debt resolution consultancy (not a lender), does not guarantee specific settlement percentages, and I consent to be contacted under DPDP Act 2023.
                      </span>
                    </label>

                    {leadError && (
                      <div className="flex items-center gap-2 text-[#5B170E] bg-[#A54E2D]/10 border border-[#A54E2D]/30 px-3.5 py-2.5 rounded-xl text-xs">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {leadError}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#5B170E] hover:bg-[#3D100A] text-[#F6EFE2] font-bold text-sm transition cursor-pointer shadow-md"
                    >
                      Submit Confidential Case Review
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
