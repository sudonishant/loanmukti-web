import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  LogOut,
  Plus,
  Save,
  Lock,
  ArrowRight,
  MessageSquare,
  Send,
  RefreshCw,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  fetchCases,
  createCaseRequest,
  updateCaseRequest,
  deleteCaseRequest,
  fetchCaseMessages,
  sendCaseMessage,
  adminPasswordLogin,
  type DebtCase,
  type CaseMessage,
} from '../lib/apiClient';
import type { AuthSession } from '../lib/session';

interface AdminPortalPageProps {
  session: AuthSession | null;
  onLoginSuccess: (session: AuthSession) => void;
  onLogout: () => void;
}

const STAGES = [
  '0 · Registered',
  '1 · CIBIL Audited',
  '2 · Shield Active',
  '3 · OTS Negotiating',
  '4 · OTS Letter Issued',
  '5 · NOC & Closed',
];

export const AdminPortalPage: React.FC<AdminPortalPageProps> = ({
  session,
  onLoginSuccess,
  onLogout,
}) => {
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [cases, setCases] = useState<DebtCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DebtCase['status']>('ALL');

  // Full case editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<DebtCase>>({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');

  // Admin chat state
  const [chatCaseId, setChatCaseId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<CaseMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Add new case state
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newDebt, setNewDebt] = useState(500000);
  const [newEmis, setNewEmis] = useState(2);
  const [newLoanTypes, setNewLoanTypes] = useState('Personal Loan & Credit Cards');
  const [newLenders, setNewLenders] = useState('');
  const [newHardship, setNewHardship] = useState('');

  const loadAllCases = async () => {
    setLoading(true);
    const list = await fetchCases();
    setCases(list);
    setLoading(false);
  };

  useEffect(() => {
    if (session?.role === 'admin') {
      loadAllCases();
    }
  }, [session]);

  useEffect(() => {
    if (!chatCaseId) return;
    setChatLoading(true);
    fetchCaseMessages(chatCaseId).then((msgs) => {
      setChatMessages(msgs);
      setChatLoading(false);
    });
  }, [chatCaseId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatCaseId]);

  const handleAdminUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await adminPasswordLogin(password);
    setAuthLoading(false);
    if (!res.ok || !res.user) {
      setAuthError(res.error || 'Incorrect admin password.');
      return;
    }
    setPassword('');
    onLoginSuccess(res.user);
  };

  if (!session || session.role !== 'admin') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-white px-4 py-16">
        <form onSubmit={handleAdminUnlock} className="max-w-md w-full ink-card p-8 sm:p-10 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#eef1ff] border-2 border-[#141414] flex items-center justify-center text-[#1f3dff]">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#AADF37] border border-[#141414]">
              ADMIN ACCESS
            </span>
            <h1 className="font-display text-2xl font-extrabold text-[#141414] mt-2">
              Enter Admin Password
            </h1>
            <p className="text-xs text-[#6b6b66] mt-1">
              Unlocked via 10-tap LoanMukti gesture. Enter your admin passkey to manage borrower cases &amp; chat.
            </p>
          </div>

          <input
            type="password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin Password"
            className="w-full px-4 py-3 rounded-xl border-2 border-[#141414] bg-[#fafaf9] text-sm outline-none"
          />

          {authError && (
            <p className="text-xs font-semibold text-[#e5484d] bg-[#ffd0e1]/60 border border-[#e5484d]/30 px-3.5 py-2.5 rounded-xl">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="btn-3d-blue w-full h-11 text-sm cursor-pointer disabled:opacity-50"
          >
            {authLoading ? 'Verifying...' : 'Unlock Admin Portal'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  const filtered = cases.filter((c) => {
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.id.toLowerCase().includes(q) ||
      c.borrowerName.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.contact.toLowerCase().includes(q) ||
      (c.lenders && c.lenders.toLowerCase().includes(q));
    return matchesStatus && matchesQuery;
  });

  const totalDebtLakhs = (cases.reduce((acc, c) => acc + c.debtAmount, 0) / 100000).toFixed(1);
  const activeShields = cases.filter((c) => c.status !== 'CLOSED').length;
  const hotCount = cases.filter((c) => c.priority === 'HOT').length;

  const startEdit = (c: DebtCase) => {
    setEditingId(c.id);
    setSaveNotice('');
    setEditDraft({
      borrowerName: c.borrowerName,
      contact: c.contact,
      email: c.email || '',
      phone: c.phone || '',
      city: c.city,
      debtAmount: c.debtAmount,
      missedEmis: c.missedEmis,
      loanTypes: c.loanTypes,
      lenders: c.lenders || '',
      monthlyIncome: c.monthlyIncome ?? 0,
      settlementBudget: c.settlementBudget ?? 0,
      cibilScore: c.cibilScore ?? 650,
      hardshipReason: c.hardshipReason || '',
      harassmentNotes: c.harassmentNotes || '',
      rbiTicketId: c.rbiTicketId || '',
      assignedCounselor: c.assignedCounselor || 'Paras Kumar (Senior Advisor)',
      nextActionDate: c.nextActionDate || '',
      nextActionTitle: c.nextActionTitle || '',
      documentsStatus: c.documentsStatus || '',
      stageIndex: c.stageIndex,
      status: c.status,
      priority: c.priority,
      otsTarget: c.otsTarget,
      savedSoFar: c.savedSoFar,
      counselorNote: c.counselorNote,
    });
  };

  const saveEdit = async (id: string) => {
    setSavingEdit(true);
    setSaveNotice('');
    const res = await updateCaseRequest({
      id,
      ...editDraft,
    });
    setSavingEdit(false);
    if (res.ok && res.caseItem) {
      setCases((prev) => prev.map((c) => (c.id === id ? res.caseItem! : c)));
      setEditingId(null);
    } else {
      setSaveNotice(res.error || 'Could not save changes.');
    }
  };

  const handleDeleteCase = async (id: string) => {
    if (!window.confirm(`Delete case #${id} permanently?`)) return;
    const res = await deleteCaseRequest(id);
    if (res.ok) {
      setCases((prev) => prev.filter((c) => c.id !== id));
      if (editingId === id) setEditingId(null);
      if (chatCaseId === id) setChatCaseId(null);
    }
  };

  const handleSendAdminChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatCaseId || !chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');
    const sent = await sendCaseMessage(
      chatCaseId,
      session.name || 'Paras Kumar (Admin)',
      text,
      'counselor'
    );
    setChatMessages((prev) => [...prev, sent]);
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createCaseRequest({
      borrowerName: newName,
      contact: newContact,
      email: newEmail || undefined,
      city: newCity || 'India',
      debtAmount: newDebt,
      missedEmis: newEmis,
      loanTypes: newLoanTypes || 'Personal Loan & Credit Cards',
      lenders: newLenders || undefined,
      hardshipReason: newHardship || undefined,
    });
    if (res.ok && res.caseItem) {
      setCases((prev) => [res.caseItem!, ...prev]);
      setNewName('');
      setNewContact('');
      setNewEmail('');
      setNewCity('');
      setNewLenders('');
      setNewHardship('');
      setShowAdd(false);
    }
  };

  return (
    <div className="bg-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8 min-h-[85vh]">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="tile-box p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 border-2 border-[#141414]">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.jpg"
              alt="LoanMukti Logo"
              className="w-12 h-12 rounded-2xl object-contain bg-white border-2 border-[#141414]"
            />
            <div>
              <span className="inline-block text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#1f3dff] text-white">
                ADMIN COMMAND CENTER
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] mt-1">
                LoanMukti CRM, Case Editor &amp; Live Chat
              </h1>
              <p className="text-xs font-mono-num text-[#6b6b66]">
                Signed in as {session.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadAllCases}
              className="btn-3d-light px-3.5 py-2 text-xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="btn-3d-blue px-4 py-2 text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Case
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="btn-3d-light px-4 py-2 text-xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ink-card p-5">
            <p className="text-[11px] font-mono-num text-[#6b6b66] uppercase font-bold">Total Cases</p>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#141414] mt-1">
              {cases.length}
            </p>
          </div>
          <div className="ink-card p-5 bg-[#eef1ff]">
            <p className="text-[11px] font-mono-num text-[#1f3dff] uppercase font-bold">Total Debt Managed</p>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1f3dff] mt-1">
              ₹{totalDebtLakhs}L
            </p>
          </div>
          <div className="ink-card p-5 bg-[#AADF37]">
            <p className="text-[11px] font-mono-num text-[#141414] uppercase font-bold">Active Shields</p>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#141414] mt-1">
              {activeShields}
            </p>
          </div>
          <div className="ink-card p-5">
            <p className="text-[11px] font-mono-num text-[#EF2583] uppercase font-bold">Hot Priority</p>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#EF2583] mt-1">
              {hotCount}
            </p>
          </div>
        </div>

        {showAdd && (
          <form onSubmit={handleAddLead} className="ink-card p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold mb-1">Borrower Name *</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Primary Contact (Phone/Email) *</label>
              <input
                type="text"
                required
                value={newContact}
                onChange={(e) => setNewContact(e.target.value)}
                placeholder="+91 98..."
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Email (for Receipt)</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="borrower@gmail.com"
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">City</label>
              <input
                type="text"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                placeholder="City"
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Total Debt (₹)</label>
              <input
                type="number"
                min={50000}
                step={10000}
                value={newDebt}
                onChange={(e) => setNewDebt(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Missed EMIs</label>
              <input
                type="number"
                min={0}
                value={newEmis}
                onChange={(e) => setNewEmis(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Lenders / Banks</label>
              <input
                type="text"
                value={newLenders}
                onChange={(e) => setNewLenders(e.target.value)}
                placeholder="HDFC, ICICI, KreditBee..."
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Loan Types</label>
              <input
                type="text"
                value={newLoanTypes}
                onChange={(e) => setNewLoanTypes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold mb-1">Hardship Reason</label>
              <input
                type="text"
                value={newHardship}
                onChange={(e) => setNewHardship(e.target.value)}
                placeholder="Job loss, medical emergency, business dip..."
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm"
              />
            </div>
            <button type="submit" className="btn-3d-blue h-10 text-xs cursor-pointer">
              Create Detailed Case
            </button>
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, name, phone, bank, city..."
              className="w-full pl-10 pr-4 py-2 rounded-full border-2 border-[#141414] bg-[#fafaf9] text-xs font-medium outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['ALL', 'NEW', 'SHIELD_ACTIVE', 'OTS_NEGOTIATING', 'CLOSED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-mono-num font-bold border-2 transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white text-[#141414] border-[#e8e8e4] hover:border-[#141414]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="ink-card p-10 text-center text-sm font-mono-num text-[#6b6b66]">
            Syncing cases from backend...
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((c) => {
              const isEditing = editingId === c.id;
              const isChatting = chatCaseId === c.id;
              return (
                <div key={c.id} className="ink-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#141414] text-white">
                          {c.id}
                        </span>
                        <span
                          className={`font-mono-num text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-[#141414] ${
                            c.priority === 'HOT' ? 'bg-[#ffd0e1]' : 'bg-[#AADF37]'
                          }`}
                        >
                          {c.priority}
                        </span>
                        <span className="font-mono-num text-[11px] font-bold text-[#1f3dff]">
                          {c.status}
                        </span>
                        {c.rbiTicketId && (
                          <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-full bg-[#eef1ff] text-[#1f3dff] border border-[#1f3dff]/30">
                            {c.rbiTicketId}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-extrabold text-[#141414]">
                        {c.borrowerName}{' '}
                        <span className="text-xs font-normal font-mono-num text-[#6b6b66]">
                          · {c.contact} {c.email && c.email !== c.contact ? `· ${c.email}` : ''} · {c.city}
                        </span>
                      </h3>
                      <p className="text-xs text-[#6b6b66]">
                        Debt: <strong className="text-[#141414]">₹{c.debtAmount.toLocaleString('en-IN')}</strong> ·
                        OTS Target: <strong className="text-[#1aa451]">₹{c.otsTarget.toLocaleString('en-IN')}</strong> ·
                        Saved: <strong className="text-[#1f3dff]">₹{c.savedSoFar.toLocaleString('en-IN')}</strong> ·
                        Missed EMIs: <strong className="text-[#141414]">{c.missedEmis}</strong> ·
                        Stage: <strong className="text-[#1f3dff]">{STAGES[c.stageIndex] || STAGES[0]}</strong>
                      </p>
                      {(c.lenders || c.hardshipReason || c.nextActionTitle) && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#6b6b66] pt-1">
                          {c.lenders && <span><strong>Lenders:</strong> {c.lenders}</span>}
                          {c.hardshipReason && <span><strong>Hardship:</strong> {c.hardshipReason}</span>}
                          {c.nextActionTitle && (
                            <span className="text-[#141414]">
                              <strong>Next:</strong> {c.nextActionTitle}
                              {c.nextActionDate ? ` (${c.nextActionDate})` : ''}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setChatCaseId(isChatting ? null : c.id)}
                        className={`px-3.5 py-2 rounded-full text-xs font-bold border-2 border-[#141414] inline-flex items-center gap-1.5 cursor-pointer transition ${
                          isChatting ? 'bg-[#1f3dff] text-white' : 'bg-[#AADF37] text-[#141414]'
                        }`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {isChatting ? 'Close Chat' : 'Chat with User'}
                      </button>
                      <button
                        type="button"
                        onClick={() => (isEditing ? setEditingId(null) : startEdit(c))}
                        className="btn-3d-light px-3.5 py-2 text-xs cursor-pointer"
                      >
                        {isEditing ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" /> Close Editor
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" /> Full Edit
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Admin <-> Borrower Chat Panel */}
                  {isChatting && (
                    <div className="pt-4 border-t-2 border-[#141414] space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-mono-num font-bold text-[#141414]">
                            LIVE ADVISOR CHAT · #{c.id} ({c.borrowerName})
                          </p>
                          <p className="text-[11px] text-[#6b6b66]">
                            Replies sent here appear immediately in the borrower&apos;s Portal Chat tab.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => fetchCaseMessages(c.id).then(setChatMessages)}
                          className="px-3 py-1 rounded-full border border-[#141414] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer bg-[#fafaf9]"
                        >
                          <RefreshCw className="w-3 h-3" /> Sync
                        </button>
                      </div>

                      <div className="bg-[#fafaf9] border-2 border-[#141414] rounded-2xl p-4 h-64 overflow-y-auto space-y-2.5">
                        {chatLoading ? (
                          <p className="text-xs font-mono-num text-[#6b6b66]">Loading chat history...</p>
                        ) : (
                          chatMessages.map((m) => (
                            <div
                              key={m.id}
                              className={`flex ${m.sender === 'counselor' ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs ${
                                  m.sender === 'counselor'
                                    ? 'bg-[#1f3dff] text-white'
                                    : 'bg-white text-[#141414] border border-[#141414]'
                                }`}
                              >
                                <p className="text-[10px] font-mono-num opacity-75 mb-0.5">
                                  {m.senderName} · {new Date(m.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                                <p>{m.text}</p>
                              </div>
                            </div>
                          ))
                        )}
                        <div ref={chatEndRef} />
                      </div>

                      <form onSubmit={handleSendAdminChat} className="flex gap-2">
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder={`Reply to ${c.borrowerName} as Advisor...`}
                          className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#141414] text-xs outline-none bg-white"
                        />
                        <button type="submit" className="btn-3d-blue px-4 text-xs cursor-pointer">
                          <Send className="w-3.5 h-3.5" /> Send Reply
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Full Case Details Editor */}
                  {isEditing ? (
                    <div className="pt-4 border-t-2 border-[#141414] space-y-4">
                      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Borrower Name</label>
                          <input
                            type="text"
                            value={editDraft.borrowerName || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, borrowerName: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Primary Contact</label>
                          <input
                            type="text"
                            value={editDraft.contact || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, contact: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Email</label>
                          <input
                            type="email"
                            value={editDraft.email || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, email: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">City</label>
                          <input
                            type="text"
                            value={editDraft.city || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, city: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold mb-1">Stage</label>
                          <select
                            value={editDraft.stageIndex ?? 0}
                            onChange={(e) => setEditDraft({ ...editDraft, stageIndex: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#141414] text-xs bg-white"
                          >
                            {STAGES.map((st, idx) => (
                              <option key={st} value={idx}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Status</label>
                          <select
                            value={editDraft.status || 'NEW'}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, status: e.target.value as DebtCase['status'] })
                            }
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#141414] text-xs bg-white"
                          >
                            <option value="NEW">NEW</option>
                            <option value="SHIELD_ACTIVE">SHIELD_ACTIVE</option>
                            <option value="OTS_NEGOTIATING">OTS_NEGOTIATING</option>
                            <option value="CLOSED">CLOSED</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Priority</label>
                          <select
                            value={editDraft.priority || 'HOT'}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, priority: e.target.value as DebtCase['priority'] })
                            }
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#141414] text-xs bg-white"
                          >
                            <option value="HOT">HOT</option>
                            <option value="WARM">WARM</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Missed EMIs</label>
                          <input
                            type="number"
                            value={editDraft.missedEmis ?? 0}
                            onChange={(e) => setEditDraft({ ...editDraft, missedEmis: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs font-mono-num"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold mb-1">Total Debt (₹)</label>
                          <input
                            type="number"
                            value={editDraft.debtAmount ?? 0}
                            onChange={(e) => setEditDraft({ ...editDraft, debtAmount: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">OTS Target (₹)</label>
                          <input
                            type="number"
                            value={editDraft.otsTarget ?? 0}
                            onChange={(e) => setEditDraft({ ...editDraft, otsTarget: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Saved OTS (₹)</label>
                          <input
                            type="number"
                            value={editDraft.savedSoFar ?? 0}
                            onChange={(e) => setEditDraft({ ...editDraft, savedSoFar: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#141414] text-xs font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Borrower Budget / CIBIL</label>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              placeholder="Budget ₹"
                              value={editDraft.settlementBudget ?? 0}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, settlementBudget: Number(e.target.value) })
                              }
                              className="w-full px-2.5 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs font-mono-num"
                            />
                            <input
                              type="number"
                              placeholder="CIBIL"
                              value={editDraft.cibilScore ?? 650}
                              onChange={(e) => setEditDraft({ ...editDraft, cibilScore: Number(e.target.value) })}
                              className="w-full px-2.5 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs font-mono-num"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold mb-1">Loan Types</label>
                          <input
                            type="text"
                            value={editDraft.loanTypes || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, loanTypes: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold mb-1">Lenders / Banks</label>
                          <input
                            type="text"
                            value={editDraft.lenders || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, lenders: e.target.value })}
                            placeholder="HDFC Bank, ICICI, KreditBee..."
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold mb-1">RBI / Nodal Ticket ID</label>
                          <input
                            type="text"
                            value={editDraft.rbiTicketId || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, rbiTicketId: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Assigned Counselor</label>
                          <input
                            type="text"
                            value={editDraft.assignedCounselor || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, assignedCounselor: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Next Action Date</label>
                          <input
                            type="date"
                            value={editDraft.nextActionDate || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, nextActionDate: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Next Action / Milestone</label>
                          <input
                            type="text"
                            value={editDraft.nextActionTitle || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, nextActionTitle: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold mb-1">Hardship Reason</label>
                          <input
                            type="text"
                            value={editDraft.hardshipReason || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, hardshipReason: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold mb-1">Documents Checklist Status</label>
                          <input
                            type="text"
                            value={editDraft.documentsStatus || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, documentsStatus: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2 lg:col-span-4">
                          <label className="block text-[11px] font-bold mb-1">Harassment / Recovery Call Notes</label>
                          <input
                            type="text"
                            value={editDraft.harassmentNotes || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, harassmentNotes: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2 lg:col-span-4">
                          <label className="block text-[11px] font-bold mb-1">Counselor Note (Visible to Borrower)</label>
                          <input
                            type="text"
                            value={editDraft.counselorNote || ''}
                            onChange={(e) => setEditDraft({ ...editDraft, counselorNote: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border-2 border-[#141414] text-xs"
                          />
                        </div>
                      </div>

                      {saveNotice && (
                        <p className="text-xs font-semibold text-[#e5484d]">{saveNotice}</p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteCase(c.id)}
                          className="px-3.5 py-2 rounded-full border border-[#e5484d] text-[#e5484d] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#ffd0e1]/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete Case
                        </button>
                        <button
                          type="button"
                          disabled={savingEdit}
                          onClick={() => saveEdit(c.id)}
                          className="btn-3d-blue px-6 h-10 text-xs cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" /> {savingEdit ? 'Saving...' : 'Save All Details'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-[#6b6b66] bg-[#f5f5f3] rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <span className="font-mono-num font-bold text-[#141414]">Advisor Note:</span>{' '}
                        {c.counselorNote}
                      </span>
                      {c.documentsStatus && (
                        <span className="font-mono-num text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#e8e8e4]">
                          {c.documentsStatus}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
