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
  Users,
  Database,
  Download,
  Upload,
  Bot,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  fetchCases,
  createCaseRequest,
  updateCaseRequest,
  deleteCaseRequest,
  fetchCaseMessages,
  sendCaseMessage,
  fetchAccountsList,
  deleteAccountRecord,
  fetchAllChats,
  exportBackendBackup,
  importBackendBackup,
  fetchAdminCaptcha,
  adminPasswordLogin,
  type DebtCase,
  type CaseMessage,
  type UserAccount,
  type ChatThreadSummary,
  type AiChatSessionRecord,
  type StorageBackendMode,
} from '../lib/apiClient';
import type { AuthSession } from '../lib/session';

interface AdminPortalPageProps {
  session: AuthSession | null;
  clientSession?: AuthSession | null;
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

function isRecentlyActive(iso?: string): boolean {
  if (!iso) return false;
  return Date.now() - Date.parse(iso) <= 15 * 60 * 1000;
}

export const AdminPortalPage: React.FC<AdminPortalPageProps> = ({
  session,
  clientSession,
  onLoginSuccess,
  onLogout,
}) => {
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [captchaImg, setCaptchaImg] = useState('');
  const [captchaToken, setCaptchaToken] = useState<string | undefined>(undefined);
  const [captchaExpectedLocal, setCaptchaExpectedLocal] = useState<string | undefined>(undefined);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const loadAdminCaptcha = async () => {
    setCaptchaLoading(true);
    const challenge = await fetchAdminCaptcha();
    setCaptchaImg(challenge.svgDataUri);
    setCaptchaToken(challenge.challengeToken);
    setCaptchaExpectedLocal(challenge.expectedLocal);
    setCaptchaLoading(false);
  };

  useEffect(() => {
    if (!session || session.role !== 'admin') {
      void loadAdminCaptcha();
    }
  }, [session]);

  const [adminTab, setAdminTab] = useState<'cases' | 'accounts' | 'chats' | 'backup'>('cases');
  const [storageMode, setStorageMode] = useState<StorageBackendMode>('memory-ephemeral');

  const [cases, setCases] = useState<DebtCase[]>([]);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [activeNowCount, setActiveNowCount] = useState(0);
  const [chatThreads, setChatThreads] = useState<ChatThreadSummary[]>([]);
  const [aiChats, setAiChats] = useState<AiChatSessionRecord[]>([]);
  const [selectedInboxCaseId, setSelectedInboxCaseId] = useState<string | null>(null);
  const [inboxReply, setInboxReply] = useState('');

  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [accountQuery, setAccountQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DebtCase['status']>('ALL');

  // Full case editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<DebtCase>>({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');

  // Inline Admin chat state inside Cases tab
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

  // Backup state
  const [backupStatus, setBackupStatus] = useState('');

  const loadAllAdminData = async () => {
    setLoading(true);
    const [casesList, acctRes, chatsRes] = await Promise.all([
      fetchCases(),
      fetchAccountsList(),
      fetchAllChats(),
    ]);
    setCases(casesList);
    if (acctRes.ok) {
      setAccounts(acctRes.accounts || []);
      setActiveNowCount(acctRes.activeNowCount || 0);
      if (acctRes.storageMode) setStorageMode(acctRes.storageMode);
    }
    if (chatsRes.ok) {
      setChatThreads(chatsRes.threads || []);
      setAiChats(chatsRes.aiChats || []);
      if (chatsRes.storageMode) setStorageMode(chatsRes.storageMode);
      if (!selectedInboxCaseId && chatsRes.threads?.length) {
        setSelectedInboxCaseId(chatsRes.threads[0].caseId);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (session?.role === 'admin') {
      void loadAllAdminData();
    }
  }, [session]);

  useEffect(() => {
    if (!chatCaseId) return;
    setChatLoading(true);
    fetchCaseMessages(chatCaseId).then((msgs) => {
      setChatMessages(msgs);
      setChatLoading(false);
    });
    const poll = window.setInterval(() => {
      fetchCaseMessages(chatCaseId).then(setChatMessages);
    }, 5_000);
    return () => window.clearInterval(poll);
  }, [chatCaseId]);

  useEffect(() => {
    if (session?.role !== 'admin' || adminTab !== 'chats') return;
    const poll = window.setInterval(() => {
      void fetchAllChats().then((chatsRes) => {
        if (chatsRes.ok) {
          setChatThreads(chatsRes.threads || []);
          setAiChats(chatsRes.aiChats || []);
        }
      });
    }, 5_000);
    return () => window.clearInterval(poll);
  }, [session, adminTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatCaseId]);

  const handleAdminUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!captchaInput.trim()) {
      setAuthError('Please enter the security CAPTCHA code.');
      return;
    }
    setAuthLoading(true);
    const res = await adminPasswordLogin(password, {
      answer: captchaInput.trim().toUpperCase(),
      challengeToken: captchaToken,
      expectedLocal: captchaExpectedLocal,
    });
    setAuthLoading(false);
    if (!res.ok || !res.user) {
      setAuthError(res.error || 'Incorrect credentials or CAPTCHA code.');
      setCaptchaInput('');
      void loadAdminCaptcha();
      return;
    }
    setPassword('');
    setCaptchaInput('');
    onLoginSuccess(res.user);
  };

  if (!session || session.role !== 'admin') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-white px-4 py-12 pb-24 lg:pb-16">
        <form onSubmit={handleAdminUnlock} className="max-w-md w-full ink-card p-7 sm:p-9 space-y-5">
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
          </div>

          {clientSession && (
            <div className="rounded-xl border border-[#141414]/25 bg-[#fff4d6] px-3.5 py-2.5 text-[11px] font-semibold text-[#141414]">
              Active Client Portal ({clientSession.name}) will automatically log out once you sign into Admin.
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6b6b66] mb-1.5">
              Admin Password
            </label>
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin Password"
              className="w-full px-4 py-3 rounded-xl border-2 border-[#141414] bg-[#fafaf9] text-sm outline-none"
            />
          </div>

          {/* Security CAPTCHA Gate */}
          <div className="space-y-2 rounded-2xl border-2 border-[#141414] bg-[#fafaf9] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-mono-num font-bold uppercase text-[#141414]">
                Security CAPTCHA
              </label>
              <button
                type="button"
                onClick={() => void loadAdminCaptcha()}
                disabled={captchaLoading}
                className="text-[11px] font-mono-num font-bold text-[#1f3dff] hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${captchaLoading ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="rounded-xl border border-[#141414] bg-white px-2 py-1 flex items-center justify-center min-w-[184px] min-h-[54px]">
                {captchaImg ? (
                  <img
                    src={captchaImg}
                    alt="Admin Security CAPTCHA"
                    className="h-12 w-[184px] object-contain select-none pointer-events-none"
                  />
                ) : (
                  <span className="text-[11px] font-mono-num text-[#6b6b66]">Loading...</span>
                )}
              </div>
              <input
                type="text"
                required
                maxLength={6}
                autoComplete="off"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                placeholder="Code"
                aria-label="Enter security CAPTCHA code"
                className="flex-1 min-w-[110px] px-3.5 py-3 rounded-xl border-2 border-[#141414] bg-white font-mono-num text-sm font-extrabold tracking-widest uppercase outline-none"
              />
            </div>
          </div>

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

  const filteredAccounts = accounts.filter((a) => {
    const q = accountQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      a.identifier.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      (a.email && a.email.toLowerCase().includes(q)) ||
      (a.phone && a.phone.toLowerCase().includes(q))
    );
  });

  const totalDebtLakhs = (cases.reduce((acc, c) => acc + c.debtAmount, 0) / 100000).toFixed(1);
  const totalSavedMessages =
    chatThreads.reduce((acc, t) => acc + t.messageCount, 0) +
    aiChats.reduce((acc, a) => acc + a.messages.length, 0);

  const startEdit = (c: DebtCase) => {
    setEditingId(c.id);
    setSaveNotice('');
    setEditDraft({
      borrowerName: c.borrowerName,
      contact: c.contact,
      email: c.email || '',
      phone: c.phone || '',
      alternatePhone: c.alternatePhone || '',
      city: c.city,
      profession: c.profession || 'Private Company Employee',
      recoveryHarassment: c.recoveryHarassment || 'No',
      queries: c.queries || '',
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
    const res = await updateCaseRequest(
      {
        id,
        ...editDraft,
      },
      'admin'
    );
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

  const handleSendInboxReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInboxCaseId || !inboxReply.trim()) return;
    const text = inboxReply.trim();
    setInboxReply('');
    const sent = await sendCaseMessage(
      selectedInboxCaseId,
      session.name || 'Paras Kumar (Admin)',
      text,
      'counselor'
    );
    setChatThreads((prev) =>
      prev.map((t) =>
        t.caseId === selectedInboxCaseId
          ? {
              ...t,
              messages: [...t.messages, sent],
              messageCount: t.messageCount + 1,
              lastMessage: sent,
            }
          : t
      )
    );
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

  const handleExportJson = async () => {
    setBackupStatus('Preparing backup...');
    const data = await exportBackendBackup();
    if (!data) {
      setBackupStatus('Export failed.');
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debtstride-legal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus('Backup downloaded cleanly!');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupStatus('Restoring backup...');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      const res = await importBackendBackup(parsed);
      if (res.ok) {
        setBackupStatus('Backup restored cleanly! Refreshing...');
        await loadAllAdminData();
      } else {
        setBackupStatus(res.error || 'Restore failed.');
      }
    } catch {
      setBackupStatus('Invalid JSON backup file.');
    }
    e.target.value = '';
  };

  const selectedInboxThread = chatThreads.find((t) => t.caseId === selectedInboxCaseId) || null;
  const isPersistentDb = storageMode !== 'memory-ephemeral';

  return (
    <div className="bg-white py-8 sm:py-12 pb-24 lg:pb-16 px-4 sm:px-6 lg:px-8 min-h-[85vh]">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="tile-box p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 border-2 border-[#141414]">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.jpg"
              alt="DebtStride - Legal Logo"
              className="w-12 h-12 rounded-2xl object-contain bg-white border-2 border-[#141414]"
            />
            <div>
              <span className="inline-block text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#1f3dff] text-white">
                ADMIN COMMAND CENTER
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] mt-1">
                DebtStride - Legal CRM, Accounts &amp; Chat Center
              </h1>
              <p className="text-xs font-mono-num text-[#6b6b66]">
                Signed in as {session.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadAllAdminData}
              className="btn-3d-light px-3.5 py-2 text-xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh All
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminTab('cases');
                setShowAdd((v) => !v);
              }}
              className="btn-3d-blue px-4 py-2 text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Case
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

        {/* Storage Status Alert Banner */}
        <div
          className={`rounded-2xl border-2 border-[#141414] p-4 flex flex-wrap items-center justify-between gap-3 ${
            isPersistentDb ? 'bg-[#e9f8d0]' : 'bg-[#ffd0e1]'
          }`}
        >
          <div className="flex items-start gap-3">
            {isPersistentDb ? (
              <CheckCircle2 className="w-5 h-5 text-[#1aa451] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#e5484d] shrink-0 mt-0.5" />
            )}
            <div className="text-xs">
              <p className="font-extrabold text-[#141414]">
                {isPersistentDb
                  ? 'Permanent Cloud Database Connected'
                  : 'Temporary Memory Mode — Connect Cloud Storage'}
              </p>
              <p className="text-[#141414]/80 mt-0.5">
                {isPersistentDb
                  ? 'All cases, logged-in user accounts, and chat history are saved permanently across redeploys.'
                  : 'Open DB Backup & Setup to connect permanent cloud storage so data stays saved across redeploys.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAdminTab('backup')}
            className="px-3.5 py-1.5 rounded-full bg-white border-2 border-[#141414] text-xs font-bold cursor-pointer"
          >
            {isPersistentDb ? 'DB Backup' : 'Setup Permanent DB'}
          </button>
        </div>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ink-card p-5">
            <p className="text-[11px] font-mono-num text-[#6b6b66] uppercase font-bold">Total Cases</p>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#141414] mt-1">
              {cases.length}
            </p>
            <p className="text-[11px] font-mono-num text-[#6b6b66] mt-0.5">₹{totalDebtLakhs}L Debt</p>
          </div>
          <div
            onClick={() => setAdminTab('accounts')}
            className="ink-card p-5 bg-[#eef1ff] cursor-pointer hover:translate-y-[-2px] transition"
          >
            <p className="text-[11px] font-mono-num text-[#1f3dff] uppercase font-bold">
              Logged-In Accounts
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1f3dff] mt-1">
              {accounts.length}
            </p>
            <p className="text-[11px] font-mono-num text-[#1aa451] font-bold mt-0.5">
              ● {activeNowCount} Active Now (15m)
            </p>
          </div>
          <div
            onClick={() => setAdminTab('chats')}
            className="ink-card p-5 bg-[#AADF37] cursor-pointer hover:translate-y-[-2px] transition"
          >
            <p className="text-[11px] font-mono-num text-[#141414] uppercase font-bold">
              Saved Chat History
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#141414] mt-1">
              {totalSavedMessages}
            </p>
            <p className="text-[11px] font-mono-num text-[#141414]/80 mt-0.5">
              {chatThreads.length} Case · {aiChats.length} AI Chats
            </p>
          </div>
          <div className="ink-card p-5">
            <p className="text-[11px] font-mono-num text-[#EF2583] uppercase font-bold">Storage Engine</p>
            <p className="text-base sm:text-lg font-extrabold font-mono-num text-[#141414] mt-1 uppercase">
              {storageMode}
            </p>
            <p className="text-[11px] font-mono-num text-[#6b6b66] mt-0.5">
              {isPersistentDb ? 'Synced' : 'Needs Env Vars'}
            </p>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-[#f2f2f0] rounded-2xl border-2 border-[#141414] w-full sm:w-fit">
          {[
            { id: 'cases', label: `Cases & CRM (${cases.length})`, icon: Briefcase },
            { id: 'accounts', label: `Logged-In Accounts (${accounts.length})`, icon: Users },
            { id: 'chats', label: `All Chat History (${chatThreads.length + aiChats.length})`, icon: MessageSquare },
            { id: 'backup', label: 'DB Backup & Setup', icon: Database },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAdminTab(tab.id as typeof adminTab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  adminTab === tab.id ? 'bg-[#141414] text-white' : 'text-[#6b6b66] hover:text-[#141414]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CASES & CRM */}
        {adminTab === 'cases' && (
          <>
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
                  <label className="block text-xs font-bold mb-1">Primary Contact *</label>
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
                    placeholder="Job loss, medical emergency..."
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
                          {(c.profession || c.recoveryHarassment || c.alternatePhone || c.queries || c.hardshipReason || c.nextActionTitle) && (
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#6b6b66] pt-1">
                              {c.profession && <span><strong>Profession:</strong> {c.profession}</span>}
                              {c.recoveryHarassment && (
                                <span className={c.recoveryHarassment === 'Yes' ? 'text-[#e5484d] font-bold' : ''}>
                                  <strong>Harassment:</strong> {c.recoveryHarassment}
                                </span>
                              )}
                              {c.alternatePhone && <span><strong>Alt Phone:</strong> {c.alternatePhone}</span>}
                              {c.hardshipReason && <span><strong>Hardship:</strong> {c.hardshipReason}</span>}
                              {c.queries && <span><strong>Queries:</strong> {c.queries}</span>}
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

                      {isChatting && (
                        <div className="pt-4 border-t-2 border-[#141414] space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs font-mono-num font-bold text-[#141414]">
                                LIVE ADVISOR CHAT · #{c.id} ({c.borrowerName})
                              </p>
                              <p className="text-[11px] text-[#6b6b66]">
                                Replies sent here appear in the borrower&apos;s Portal Chat tab.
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
                              <label className="block text-[11px] font-bold mb-1">Budget / CIBIL</label>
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
                              <label className="block text-[11px] font-bold mb-1">Documents Status</label>
                              <input
                                type="text"
                                value={editDraft.documentsStatus || ''}
                                onChange={(e) => setEditDraft({ ...editDraft, documentsStatus: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold mb-1">Alternate Phone</label>
                              <input
                                type="tel"
                                value={editDraft.alternatePhone || ''}
                                onChange={(e) => setEditDraft({ ...editDraft, alternatePhone: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs font-mono-num"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold mb-1">Profession</label>
                              <select
                                value={editDraft.profession || 'Private Company Employee'}
                                onChange={(e) => setEditDraft({ ...editDraft, profession: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs bg-white"
                              >
                                <option value="Private Company Employee">Private Company Employee</option>
                                <option value="Government Employee">Government Employee</option>
                                <option value="Small Business">Small Business</option>
                                <option value="Business with more than 10 employees">Business with more than 10 employees</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold mb-1">Recovery Harassment</label>
                              <select
                                value={editDraft.recoveryHarassment || 'No'}
                                onChange={(e) =>
                                  setEditDraft({ ...editDraft, recoveryHarassment: e.target.value as 'Yes' | 'No' })
                                }
                                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs bg-white"
                              >
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold mb-1">Queries (if any)</label>
                              <input
                                type="text"
                                value={editDraft.queries || ''}
                                onChange={(e) => setEditDraft({ ...editDraft, queries: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                              />
                            </div>

                            <div className="sm:col-span-2 lg:col-span-4">
                              <label className="block text-[11px] font-bold mb-1">Harassment Notes</label>
                              <input
                                type="text"
                                value={editDraft.harassmentNotes || ''}
                                onChange={(e) => setEditDraft({ ...editDraft, harassmentNotes: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                              />
                            </div>

                            <div className="sm:col-span-2 lg:col-span-4">
                              <label className="block text-[11px] font-bold mb-1">Counselor Note</label>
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
          </>
        )}

        {/* TAB 2: LOGGED-IN ACCOUNTS & LIVE ACTIVITY */}
        {adminTab === 'accounts' && (
          <div className="space-y-4">
            <div className="ink-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#141414]">
                    All Logged-In Accounts ({accounts.length})
                  </h2>
                  <p className="text-xs text-[#6b6b66]">
                    Live registry of every borrower &amp; admin who authenticated on DebtStride - Legal ({activeNowCount} active in last 15 min).
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    value={accountQuery}
                    onChange={(e) => setAccountQuery(e.target.value)}
                    placeholder="Filter by email, phone, name..."
                    className="w-full pl-10 pr-4 py-2 rounded-full border-2 border-[#141414] bg-[#fafaf9] text-xs outline-none"
                  />
                </div>
              </div>

              {filteredAccounts.length === 0 ? (
                <div className="p-8 text-center text-xs font-mono-num text-[#6b6b66] bg-[#fafaf9] rounded-2xl border border-[#e8e8e4]">
                  No accounts recorded yet. Accounts appear automatically right after OTP / Phone / Admin login.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAccounts.map((acc) => {
                    const online = isRecentlyActive(acc.lastSeenAt);
                    const userCases = cases.filter(
                      (c) =>
                        c.contact.toLowerCase() === acc.identifier.toLowerCase() ||
                        c.email?.toLowerCase() === acc.identifier.toLowerCase() ||
                        c.phone?.toLowerCase() === acc.identifier.toLowerCase()
                    );
                    return (
                      <div
                        key={acc.identifier}
                        className="rounded-2xl border-2 border-[#e8e8e4] hover:border-[#141414] p-4 flex flex-wrap items-center justify-between gap-4 transition bg-white"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full border border-[#141414] ${
                                online ? 'bg-[#AADF37] text-[#141414]' : 'bg-[#f5f5f3] text-[#6b6b66]'
                              }`}
                            >
                              {online ? '● ACTIVE NOW' : '○ OFFLINE'}
                            </span>
                            <span className="text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#141414] text-white uppercase">
                              {acc.role}
                            </span>
                            <span className="text-[10px] font-mono-num px-2 py-0.5 rounded-full bg-[#eef1ff] text-[#1f3dff]">
                              {acc.provider}
                            </span>
                          </div>
                          <p className="font-display text-base font-extrabold text-[#141414]">
                            {acc.name}{' '}
                            <span className="font-mono-num text-xs font-normal text-[#6b6b66]">
                              · {acc.identifier}
                              {acc.phone && acc.phone !== acc.identifier ? ` · ${acc.phone}` : ''}
                              {acc.city ? ` · ${acc.city}` : ''}
                            </span>
                          </p>
                          {(acc.approxDebt || acc.loanTypes || acc.harassmentActive !== undefined) && (
                            <p className="text-[11px] text-[#141414] flex flex-wrap gap-x-3 gap-y-1">
                              {acc.approxDebt ? (
                                <span>
                                  Est. Debt: <strong className="font-mono-num text-[#1f3dff]">₹{acc.approxDebt.toLocaleString('en-IN')}</strong>
                                </span>
                              ) : null}
                              {acc.loanTypes && <span>Loans: <strong>{acc.loanTypes}</strong></span>}
                              {acc.harassmentActive !== undefined && (
                                <span className={acc.harassmentActive ? 'text-[#e5484d] font-bold' : 'text-[#1aa451] font-bold'}>
                                  {acc.harassmentActive ? '⚠ Harassment Active' : '✓ OTS Inquiry'}
                                </span>
                              )}
                            </p>
                          )}
                          <p className="text-[11px] font-mono-num text-[#6b6b66]">
                            Logins: <strong className="text-[#141414]">{acc.loginCount}</strong> ·
                            Cases: <strong className="text-[#1f3dff]">{userCases.length}</strong> ·
                            Last Seen: {new Date(acc.lastSeenAt).toLocaleString('en-IN')} ·
                            First Login: {new Date(acc.firstLoginAt).toLocaleDateString('en-IN')}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const targetThread =
                                userCases[0]?.id ||
                                `USER-${acc.identifier.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 24)}`;
                              if (!chatThreads.some((t) => t.caseId === targetThread)) {
                                setChatThreads((prev) => [
                                  {
                                    caseId: targetThread,
                                    borrowerName: acc.name,
                                    contact: acc.phone || acc.identifier,
                                    status: userCases[0]?.status || 'NEW',
                                    messageCount: 1,
                                    lastMessage: null,
                                    messages: [],
                                  },
                                  ...prev,
                                ]);
                              }
                              setSelectedInboxCaseId(targetThread);
                              setAdminTab('chats');
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#eef1ff] border border-[#141414] text-xs font-bold text-[#1f3dff] cursor-pointer"
                          >
                            Open Chat ({userCases[0]?.id || 'Direct'})
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteAccountRecord(acc.identifier);
                              setAccounts((prev) =>
                                prev.filter((a) => a.identifier !== acc.identifier)
                              );
                            }}
                            className="p-2 rounded-full border border-[#e5484d]/40 text-[#e5484d] hover:bg-[#ffd0e1]/50 cursor-pointer"
                            title="Remove Account Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: UNIFIED CHAT HISTORY CENTER (CASE COUNSELOR + AI ADVISOR LOGS) */}
        {adminTab === 'chats' && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-12 gap-5">
              {/* Left Thread List */}
              <div className="lg:col-span-4 ink-card p-4 space-y-2.5 max-h-[560px] overflow-y-auto">
                <p className="text-xs font-mono-num font-bold uppercase text-[#6b6b66] px-1">
                  Case Support Threads ({chatThreads.length})
                </p>
                {chatThreads.map((t) => (
                  <button
                    key={t.caseId}
                    type="button"
                    onClick={() => setSelectedInboxCaseId(t.caseId)}
                    className={`w-full text-left p-3 rounded-2xl border-2 transition cursor-pointer ${
                      selectedInboxCaseId === t.caseId
                        ? 'border-[#1f3dff] bg-[#eef1ff]'
                        : 'border-[#e8e8e4] hover:border-[#141414] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-[11px] font-extrabold text-[#141414]">
                        #{t.caseId} · {t.borrowerName}
                      </span>
                      <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#AADF37] border border-[#141414]">
                        {t.messageCount} msgs
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6b6b66] truncate mt-1">
                      {t.lastMessage ? `${t.lastMessage.senderName}: ${t.lastMessage.text}` : 'No messages'}
                    </p>
                  </button>
                ))}
              </div>

              {/* Right Selected Thread History + Reply */}
              <div className="lg:col-span-8 ink-card p-5 flex flex-col h-[560px]">
                {selectedInboxThread ? (
                  <>
                    <div className="flex items-center justify-between pb-3 border-b border-[#e8e8e4]">
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-[#141414]">
                          #{selectedInboxThread.caseId} · {selectedInboxThread.borrowerName}
                        </h3>
                        <p className="text-xs font-mono-num text-[#6b6b66]">
                          {selectedInboxThread.contact} · {selectedInboxThread.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={loadAllAdminData}
                        className="px-3 py-1 rounded-full border border-[#141414] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> Sync
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto py-4 space-y-3">
                      {selectedInboxThread.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`flex ${m.sender === 'counselor' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs ${
                              m.sender === 'counselor'
                                ? 'bg-[#1f3dff] text-white'
                                : 'bg-[#f2f2f0] text-[#141414] border border-[#141414]'
                            }`}
                          >
                            <p className="text-[10px] font-mono-num opacity-75 mb-1">
                              {m.senderName} · {new Date(m.createdAt).toLocaleString('en-IN')}
                            </p>
                            <p>{m.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleSendInboxReply} className="pt-3 border-t border-[#e8e8e4] flex gap-2">
                      <input
                        type="text"
                        value={inboxReply}
                        onChange={(e) => setInboxReply(e.target.value)}
                        placeholder={`Reply to ${selectedInboxThread.borrowerName}...`}
                        className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#141414] text-xs outline-none"
                      />
                      <button type="submit" className="btn-3d-blue px-5 text-xs cursor-pointer">
                        <Send className="w-3.5 h-3.5" /> Send Reply
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-xs text-[#6b6b66]">
                    Select a thread on the left to inspect chat history &amp; reply.
                  </div>
                )}
              </div>
            </div>

            {/* Saved AI Debt Advisor Conversations */}
            <div className="ink-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-[#1f3dff]" />
                <h3 className="font-display text-lg font-extrabold text-[#141414]">
                  Saved AI Debt Advisor Chat History ({aiChats.length} Sessions)
                </h3>
              </div>
              {aiChats.length === 0 ? (
                <p className="text-xs text-[#6b6b66]">
                  No AI Debt Advisor questions recorded yet. Every user or visitor chat with AI Debt Advisor is saved here automatically.
                </p>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {aiChats.map((s) => (
                    <div key={s.visitorKey} className="rounded-2xl border-2 border-[#e8e8e4] p-4 space-y-2 bg-[#fafaf9]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#141414]">
                          {s.userName} ({s.identifier})
                        </span>
                        <span className="font-mono-num text-[10px] text-[#6b6b66]">
                          {new Date(s.updatedAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto text-xs">
                        {s.messages.map((m) => (
                          <div
                            key={m.id}
                            className={`rounded-xl px-3 py-1.5 ${
                              m.role === 'user' ? 'bg-[#eef1ff] text-[#141414]' : 'bg-white border border-[#e8e8e4] text-[#6b6b66]'
                            }`}
                          >
                            <strong className="uppercase text-[10px] mr-1">
                              {m.role === 'user' ? 'User:' : 'AI:'}
                            </strong>
                            {m.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: DATABASE BACKUP & PERMANENT SETUP */}
        {adminTab === 'backup' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="ink-card p-6 space-y-4">
              <h2 className="font-display text-xl font-extrabold text-[#141414]">
                Export &amp; Restore JSON Backup
              </h2>
              <p className="text-xs text-[#6b6b66] leading-relaxed">
                Download a complete snapshot of all Cases, Logged-In Accounts, Counselor Chats, and AI Advisor Chats as JSON, or restore a saved backup anytime.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="btn-3d-blue px-4 py-2.5 text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Full Backup (.json)
                </button>
                <label className="btn-3d-light px-4 py-2.5 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Restore From JSON
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </label>
              </div>
              {backupStatus && (
                <p className="text-xs font-mono-num font-bold text-[#1f3dff]">{backupStatus}</p>
              )}
            </div>

            <div className="ink-card p-6 space-y-3 bg-[#fafaf9]">
              <h2 className="font-display text-xl font-extrabold text-[#141414]">
                Make Data 100% Permanent on Vercel
              </h2>
              <p className="text-xs text-[#6b6b66] leading-relaxed">
                Current Engine: <strong className="font-mono-num text-[#141414]">{storageMode}</strong>. Add any ONE of these free databases in <strong>Vercel Dashboard → Storage / Environment Variables</strong> so pushing code never wipes data:
              </p>
              <ul className="space-y-2 text-xs text-[#141414]">
                <li>
                  <strong>Option 1 (Fastest — Free Upstash Redis):</strong> Connect Upstash Redis in Vercel Marketplace (`KV_REST_API_URL` + `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`).
                </li>
                <li>
                  <strong>Option 2 (Your Existing Firebase `loanmukti-5facd`):</strong> Add `FIREBASE_SERVICE_ACCOUNT_JSON` from Firebase Console → Project Settings → Service Accounts → Generate Private Key.
                </li>
                <li>
                  <strong>Option 3 (Firebase Realtime DB / Supabase):</strong> Set `FIREBASE_DATABASE_URL` or `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
