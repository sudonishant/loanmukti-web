import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, ArrowRight, ShieldAlert, Trash2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { getSavedSession } from '../lib/session';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  createdAt?: string;
  cta?: { label: string; to: string };
}

async function fetchAiHistoryRemote(visitorKey: string) {
  try {
    const res = await fetch(`/api/cases?action=ai-chat&visitorKey=${encodeURIComponent(visitorKey)}`);
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as {
        ok: boolean;
        messages?: Array<{ id: string; role: 'user' | 'assistant'; text: string; createdAt?: string }>;
      };
      if (data.ok && data.messages) return data.messages;
    }
  } catch {
    // ignore
  }
  return [];
}

async function saveAiHistoryRemote(payload: {
  visitorKey: string;
  userName: string;
  identifier: string;
  messages: Array<{ id: string; role: 'user' | 'assistant'; text: string; createdAt: string }>;
}) {
  try {
    await fetch('/api/cases?action=ai-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // ignore
  }
}

const WELCOME_MSG: Message = {
  id: 'welcome',
  role: 'assistant',
  text: 'Namaste! I am the Debt Relief Counsel AI Debt Advisor. Ask me about RBI harassment rules, OTS settlement, Section 138 notices, loan apps, or CIBIL impact.',
};

const AI_LOCAL_KEY = 'lm_ai_chat_history_v1';
const AI_VISITOR_KEY = 'lm_ai_visitor_id_v1';

function getAiVisitorInfo() {
  const session = getSavedSession();
  let visitorId = '';
  try {
    visitorId = localStorage.getItem(AI_VISITOR_KEY) || '';
    if (!visitorId) {
      visitorId = `guest-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      localStorage.setItem(AI_VISITOR_KEY, visitorId);
    }
  } catch {
    visitorId = 'guest-session';
  }
  return {
    visitorKey: session?.identifier ? `user:${session.identifier.toLowerCase()}` : visitorId,
    userName: session?.name || 'Website Visitor',
    identifier: session?.identifier || visitorId,
  };
}

const QUICK_PROMPTS = [
  'RBI recovery harassment rules',
  'How loan settlement (OTS) works',
  'Section 138 / Arbitration notice',
  'Loan app blackmail / privacy breach',
  'CIBIL score impact & rebuild',
];

function getLocalAdvisorResponse(input: string): Omit<Message, 'id' | 'role'> {
  const q = input.toLowerCase();

  if (q.includes('138') || q.includes('cheque') || q.includes('arbitrat') || q.includes('notice') || q.includes('court') || q.includes('lok adalat')) {
    return {
      text:
        'Legal Notice / Section 138 / Arbitration Guidance:\n' +
        '• Never ignore a formal legal notice or Lok Adalat summons—always respond in writing.\n' +
        '• Section 138 (NI Act) applies only to bounced cheques/ECS mandates; you can settle & compound the matter.\n' +
        '• Lok Adalat is a fast, borrower-friendly forum to close unsecured loans via mutual OTS without heavy court fees.\n\n' +
        'Upload or review your rights and connect with our legal desk.',
      cta: { label: 'Open Legal Tools', to: '/tools' },
    };
  }

  if (q.includes('app') || q.includes('blackmail') || q.includes('contact') || q.includes('photo') || q.includes('cyber')) {
    return {
      text:
        'Instant Loan App Harassment Shield:\n' +
        '• Accessing your phone contacts/gallery or messaging relatives violates RBI Digital Lending Guidelines & IT Act.\n' +
        '• Immediately file a complaint on cybercrime.gov.in (or call 1930) + RBI Sachet / CMS portal.\n' +
        '• Save screenshots & call recordings; do NOT pay illegal unverified apps under blackmail.',
      cta: { label: 'Generate RBI Complaint PDF', to: '/tools' },
    };
  }

  if (q.includes('harass') || q.includes('agent') || q.includes('call') || q.includes('rbi') || q.includes('threat')) {
    return {
      text:
        'Under RBI Fair Practices Code & Recovery Guidelines:\n' +
        '• Agents can only contact you between 8:00 AM and 7:00 PM.\n' +
        '• Abusive language, threats, or contacting family/colleagues is strictly prohibited.\n' +
        '• Demand their ID card & bank authorization letter.\n\n' +
        'File a complaint with the bank’s Nodal Officer, then escalate to the RBI Ombudsman (cms.rbi.org.in) after 30 days.',
      cta: { label: 'View RBI Rights & Forum', to: '/rights' },
    };
  }

  if (q.includes('settle') || q.includes('ots') || q.includes('waiver')) {
    return {
      text:
        'One-Time Settlement (OTS) allows closing an unsecured loan (personal loan / credit card) for a reduced lump-sum—typically 35% to 55% relief—when facing genuine financial hardship.\n\n' +
        'Always get the official Settlement Letter on the lender’s letterhead before paying, pay only to the lender’s official account, and collect a No Dues Certificate (NDC).',
      cta: { label: 'Check Settlement Eligibility', to: '/tools' },
    };
  }

  if (q.includes('cibil') || q.includes('credit') || q.includes('score')) {
    return {
      text:
        'A loan settlement is marked as "Settled" (rather than "Closed") on your CIBIL/Experian report, which can reduce your score by 50–100+ points for 12–24 months.\n\n' +
        'However, it stops compounding penal interest and recovery stress. You can rebuild your score afterward using a secured FD-backed credit card with 100% on-time payments.',
      cta: { label: 'Analyze CIBIL Privately', to: '/tools' },
    };
  }

  if (q.includes('restructur') || q.includes('moratorium') || q.includes('emi')) {
    return {
      text:
        'To protect your credit score while easing monthly cash flow, request Loan Restructuring:\n' +
        '• Tenure extension (lowers monthly EMI)\n' +
        '• Temporary moratorium (3–6 months)\n' +
        '• Converting high-APR credit card dues into a lower-interest term loan.',
      cta: { label: 'Start Free Case Review', to: '/tools' },
    };
  }

  return {
    text:
      'I can help you with RBI recovery rules, One-Time Settlement (OTS), Section 138 / Arbitration notices, Loan App harassment, CIBIL rebuild, and EMI restructuring.\n\n' +
      'Ask a specific question or tap a quick topic below.',
    cta: { label: 'Open Free Legal Tools', to: '/tools' },
  };
}

export const AiDebtAdvisor: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const raw = localStorage.getItem(AI_LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Message[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [WELCOME_MSG];
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const info = getAiVisitorInfo();
    fetchAiHistoryRemote(info.visitorKey).then((remote) => {
      if (remote.length > 1) {
        setMessages((prev) => {
          const map = new Map<string, Message>();
          prev.forEach((m) => map.set(m.id, m));
          remote.forEach((r) => map.set(r.id, { id: r.id, role: r.role, text: r.text, createdAt: r.createdAt }));
          return Array.from(map.values());
        });
      }
    });
  }, []);

  const persistMessages = (nextMessages: Message[]) => {
    try {
      localStorage.setItem(AI_LOCAL_KEY, JSON.stringify(nextMessages.slice(-80)));
    } catch {
      // ignore
    }
    const info = getAiVisitorInfo();
    void saveAiHistoryRemote({
      visitorKey: info.visitorKey,
      userName: info.userName,
      identifier: info.identifier,
      messages: nextMessages.map((m) => ({
        id: m.id,
        role: m.role,
        text: m.text,
        createdAt: m.createdAt || new Date().toISOString(),
      })),
    });
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const withUser = [...messages, userMsg];
    setMessages(withUser);
    persistMessages(withUser);
    setInput('');
    setIsTyping(true);

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

    if (apiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are Debt Relief Counsel AI Debt Advisor, a helpful legal-tech assistant for Indian borrowers dealing with personal loans, credit cards, RBI Fair Practices Code, recovery agent harassment, Section 138 / Lok Adalat, One-Time Settlement (OTS), and CIBIL scores. Keep answers concise, empathetic, and accurate. User question: ${trimmed}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (aiText) {
            const nextMsgs: Message[] = [
              ...withUser,
              { id: `ai-${Date.now()}`, role: 'assistant', text: aiText, createdAt: new Date().toISOString() },
            ];
            setMessages(nextMsgs);
            persistMessages(nextMsgs);
            setIsTyping(false);
            return;
          }
        }
      } catch {
        // Fallback to local knowledge base
      }
    }

    setTimeout(() => {
      const reply = getLocalAdvisorResponse(trimmed);
      const nextMsgs: Message[] = [
        ...withUser,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          createdAt: new Date().toISOString(),
          ...reply,
        },
      ];
      setMessages(nextMsgs);
      persistMessages(nextMsgs);
      setIsTyping(false);
    }, 280);
  };

  const { pathname } = useLocation();
  const hideOnPortalRoutes =
    pathname.startsWith('/admin') || pathname.startsWith('/portal') || pathname.startsWith('/login');

  if (hideOnPortalRoutes) {
    return null;
  }

  return (
    <div className="fixed bottom-20 right-4 lg:bottom-5 lg:right-5 z-50">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-3d-blue py-2.5 px-4 text-xs cursor-pointer"
          aria-label="Open AI Debt Advisor"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Debt Advisor</span>
        </button>
      )}

      {open && (
        <div className="w-[345px] sm:w-[395px] h-[520px] max-h-[80vh] ink-card bg-white flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#1f3dff] text-white px-4 py-3.5 flex items-center justify-between border-b-2 border-[#141414]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#AADF37] border-2 border-[#141414] flex items-center justify-center text-[#141414]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-extrabold leading-tight">
                  Debt Relief Counsel AI Advisor
                </h3>
                <p className="text-[10px] font-mono-num text-[#AADF37]">
                  RBI RIGHTS &amp; OTS ASSISTANT
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setMessages([WELCOME_MSG]);
                  persistMessages([WELCOME_MSG]);
                }}
                title="Clear Saved Chat"
                className="p-1.5 rounded-lg text-white/80 hover:bg-white/15 transition cursor-pointer"
                aria-label="Clear Saved Chat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-white/85 hover:bg-white/15 transition cursor-pointer"
                aria-label="Close AI Debt Advisor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-[#141414] text-[#AADF37] flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#1f3dff] text-white rounded-br-sm'
                      : 'bg-[#f5f5f3] text-[#141414] border border-[#e8e8e4] rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                  {msg.cta && (
                    <Link
                      to={msg.cta.to}
                      onClick={() => setOpen(false)}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#1f3dff] hover:underline"
                    >
                      {msg.cta.label}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-6 h-6 rounded-full bg-[#AADF37] border border-[#141414] text-[#141414] flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs font-mono-num text-[#6b6b66]">
                <Bot className="w-4 h-4 animate-pulse text-[#1f3dff]" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-[#f2f2f0] border-t border-[#e8e8e4] flex gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white text-[#141414] border border-[#141414] hover:bg-[#AADF37] transition cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-[#e8e8e4] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about RBI rules, OTS, Sec 138, CIBIL..."
              className="flex-1 text-xs sm:text-sm px-3 py-2 rounded-xl bg-[#fafaf9] border-2 border-[#e8e8e4] focus:border-[#141414] text-[#141414] placeholder:text-[#8c8c87] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-xl bg-[#1f3dff] text-white hover:opacity-90 disabled:opacity-40 transition cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="px-3 py-1.5 bg-[#fafaf9] border-t border-[#e8e8e4] flex items-center justify-center gap-1 text-[10px] font-mono-num text-[#6b6b66]">
            <ShieldAlert className="w-3 h-3 text-[#1f3dff]" />
            <span>Educational guidance only — not formal legal advice.</span>
          </div>
        </div>
      )}
    </div>
  );
};
