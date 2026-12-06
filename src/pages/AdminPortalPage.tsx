import React, { useState, useEffect } from 'react';
import {
  Search,
  LogOut,
  Plus,
  Save,
  Lock,
  ArrowRight,
} from 'lucide-react';
import {
  fetchCases,
  createCaseRequest,
  updateCaseRequest,
  adminPasswordLogin,
  type DebtCase,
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState('');
  const [editStage, setEditStage] = useState(0);
  const [editStatus, setEditStatus] = useState<DebtCase['status']>('NEW');
  const [editSaved, setEditSaved] = useState(0);
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newDebt, setNewDebt] = useState(500000);
  const [newEmis] = useState(2);

  useEffect(() => {
    if (session?.role === 'admin') {
      setLoading(true);
      fetchCases().then((list) => {
        setCases(list);
        setLoading(false);
      });
    }
  }, [session]);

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
              Unlocked via 10-tap LoanMukti gesture. Enter your admin passkey to manage borrower cases.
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
      c.contact.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const totalDebtLakhs = (cases.reduce((acc, c) => acc + c.debtAmount, 0) / 100000).toFixed(1);
  const activeShields = cases.filter((c) => c.status !== 'CLOSED').length;
  const hotCount = cases.filter((c) => c.priority === 'HOT').length;

  const startEdit = (c: DebtCase) => {
    setEditingId(c.id);
    setEditNote(c.counselorNote);
    setEditStage(c.stageIndex);
    setEditStatus(c.status);
    setEditSaved(c.savedSoFar);
  };

  const saveEdit = async (id: string) => {
    const res = await updateCaseRequest({
      id,
      stageIndex: editStage,
      status: editStatus,
      savedSoFar: editSaved,
      counselorNote: editNote,
    });
    if (res.ok && res.caseItem) {
      setCases((prev) => prev.map((c) => (c.id === id ? res.caseItem! : c)));
      setEditingId(null);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createCaseRequest({
      borrowerName: newName,
      contact: newContact,
      city: newCity || 'India',
      debtAmount: newDebt,
      missedEmis: newEmis,
      loanTypes: 'Personal Loan & Credit Cards',
    });
    if (res.ok && res.caseItem) {
      setCases((prev) => [res.caseItem!, ...prev]);
      setNewName('');
      setNewContact('');
      setNewCity('');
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
                LoanMukti CRM &amp; Case Ops
              </h1>
              <p className="text-xs font-mono-num text-[#6b6b66]">
                Signed in as {session.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
          <form onSubmit={handleAddLead} className="ink-card p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold mb-1">Borrower Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Name"
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Phone or Email</label>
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
              <label className="block text-xs font-bold mb-1">Debt (₹)</label>
              <input
                type="number"
                min={50000}
                step={10000}
                value={newDebt}
                onChange={(e) => setNewDebt(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-sm font-mono-num"
              />
            </div>
            <button type="submit" className="btn-3d-blue h-10 text-xs cursor-pointer">
              Create Case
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
              placeholder="Search ID, name, phone, city..."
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
              return (
                <div key={c.id} className="ink-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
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
                      </div>
                      <h3 className="font-display text-lg font-extrabold text-[#141414] mt-2">
                        {c.borrowerName}{' '}
                        <span className="text-xs font-normal font-mono-num text-[#6b6b66]">
                          · {c.contact} · {c.city}
                        </span>
                      </h3>
                      <p className="text-xs text-[#6b6b66] mt-0.5">
                        Debt: <strong className="text-[#141414]">₹{c.debtAmount.toLocaleString('en-IN')}</strong> ·
                        Missed EMIs: <strong className="text-[#141414]">{c.missedEmis}</strong> ·
                        Stage: <strong className="text-[#1f3dff]">{STAGES[c.stageIndex] || STAGES[0]}</strong>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : startEdit(c))}
                      className="btn-3d-light px-4 py-2 text-xs cursor-pointer"
                    >
                      {isEditing ? 'Cancel' : 'Manage Case'}
                    </button>
                  </div>

                  {isEditing ? (
                    <div className="pt-4 border-t border-[#e8e8e4] grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Stage</label>
                        <select
                          value={editStage}
                          onChange={(e) => setEditStage(Number(e.target.value))}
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
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as DebtCase['status'])}
                          className="w-full px-3 py-2 rounded-xl border-2 border-[#141414] text-xs bg-white"
                        >
                          <option value="NEW">NEW</option>
                          <option value="SHIELD_ACTIVE">SHIELD_ACTIVE</option>
                          <option value="OTS_NEGOTIATING">OTS_NEGOTIATING</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Saved OTS (₹)</label>
                        <input
                          type="number"
                          value={editSaved}
                          onChange={(e) => setEditSaved(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl border-2 border-[#141414] text-xs font-mono-num"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => saveEdit(c.id)}
                        className="btn-3d-blue h-9 text-xs cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" /> Save Changes
                      </button>
                      <div className="sm:col-span-2 lg:col-span-4">
                        <label className="block text-[11px] font-bold mb-1">Counselor Note</label>
                        <input
                          type="text"
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border-2 border-[#e8e8e4] text-xs"
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#6b6b66] bg-[#f5f5f3] rounded-xl px-3.5 py-2">
                      <span className="font-mono-num font-bold text-[#141414]">Note:</span> {c.counselorNote}
                    </p>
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
