import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, ArrowRight, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  cta?: { label: string; to: string };
}

const QUICK_PROMPTS = [
  'RBI rules on recovery agent harassment',
  'How does loan settlement work?',
  'Impact of settlement on CIBIL score',
  'Can I restructure my overdue EMIs?',
];

function getLocalAdvisorResponse(input: string): Omit<Message, 'id' | 'role'> {
  const q = input.toLowerCase();

  if (q.includes('harass') || q.includes('agent') || q.includes('call') || q.includes('rbi') || q.includes('threat')) {
    return {
      text:
        'Under RBI Fair Practices Code & Recovery Guidelines:\n' +
        '• Agents can only contact you between 8:00 AM and 7:00 PM.\n' +
        '• Abusive language, threats, or contacting your family/colleagues is strictly prohibited.\n' +
        '• You can demand their ID card and bank authorization letter.\n\n' +
        'If harassed, document the call/message and file a complaint with the bank’s Nodal Officer, then escalate to the RBI Ombudsman (cms.rbi.org.in) after 30 days.',
      cta: { label: 'View RBI Rights & Forum', to: '/rights' },
    };
  }

  if (q.includes('settle') || q.includes('ots') || q.includes('waiver')) {
    return {
      text:
        'A One-Time Settlement (OTS) allows you to close an unsecured loan (personal loan / credit card) for a reduced lump-sum amount—typically 35% to 60% of the outstanding principal+interest—when you have genuine financial hardship.\n\n' +
        'Always get the official Settlement Letter on the lender’s letterhead before paying, and collect a No Dues Certificate (NDC) afterward.',
      cta: { label: 'Check Settlement Eligibility', to: '/tools' },
    };
  }

  if (q.includes('cibil') || q.includes('credit') || q.includes('score')) {
    return {
      text:
        'A loan settlement is marked as "Settled" (rather than "Closed") on your CIBIL/Experian report, which can temporarily lower your credit score by 50–100+ points for 12–24 months.\n\n' +
        'However, it stops compounding interest, legal notices, and recovery pressure. You can rebuild your score afterward using a secured credit card or small FD-backed loan.',
      cta: { label: 'Explore Free Debt Tools', to: '/tools' },
    };
  }

  if (q.includes('restructur') || q.includes('moratorium') || q.includes('emi')) {
    return {
      text:
        'If you want to protect your credit score while easing monthly cash flow, ask your lender for Loan Restructuring:\n' +
        '• Tenure extension (lowers monthly EMI)\n' +
        '• Temporary moratorium (3–6 months)\n' +
        '• Interest rate reduction or conversion of credit card dues into a term loan.\n\n' +
        'Submit income proof/bank statements showing temporary hardship.',
      cta: { label: 'Start Free Case Review', to: '/tools' },
    };
  }

  return {
    text:
      'I can help you with RBI recovery guidelines, One-Time Settlement (OTS) negotiation, CIBIL score impact, and EMI restructuring.\n\n' +
      'For a personalized legal-tech assessment of your loans, try our Free Case Review or explore your RBI rights.',
    cta: { label: 'Open Free Tools', to: '/tools' },
  };
}

export const AiDebtAdvisor: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Namaste! I am the LoanMukti AI Debt Advisor. Ask me about RBI harassment rules, loan settlement, CIBIL impact, or EMI restructuring.',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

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
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Optional Gemini API support if VITE_GEMINI_API_KEY is configured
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
                      text: `You are LoanMukti AI Debt Advisor, a helpful legal-tech assistant for Indian borrowers dealing with personal loans, credit cards, RBI Fair Practices Code, recovery agent harassment, One-Time Settlement (OTS), and CIBIL scores. Keep answers concise, empathetic, and accurate. User question: ${trimmed}`,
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
            setMessages((prev) => [
              ...prev,
              { id: `ai-${Date.now()}`, role: 'assistant', text: aiText },
            ]);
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
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          ...reply,
        },
      ]);
      setIsTyping(false);
    }, 350);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#5B170E] text-[#F6EFE2] border border-[#D5B98C]/50 shadow-xl hover:bg-[#3D100A] transition-all"
          aria-label="Open AI Debt Advisor"
        >
          <span className="w-8 h-8 rounded-full bg-[#E8E7B0] text-[#110503] flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="text-sm font-semibold pr-1">AI Debt Advisor</span>
        </button>
      )}

      {open && (
        <div className="w-[350px] sm:w-[390px] h-[520px] max-h-[82vh] rounded-2xl bg-[#F6EFE2] border border-[#5B170E]/20 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#5B170E] text-[#F6EFE2] px-4 py-3.5 flex items-center justify-between border-b border-[#D5B98C]/20">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#E8E7B0]/15 border border-[#D5B98C]/50 flex items-center justify-center text-[#E8E7B0]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">LoanMukti AI Advisor</h3>
                <p className="text-[11px] text-[#D5B98C]">RBI Rights & Debt Relief Assistant</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-[#E7DCC9] hover:bg-white/10 transition"
              aria-label="Close AI Debt Advisor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6EFE2]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-[#5B170E] text-[#E8E7B0] flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#5B170E] text-[#F6EFE2] rounded-br-sm'
                      : 'bg-white text-[#110503] border border-[#5B170E]/10 rounded-bl-sm shadow-sm'
                  }`}
                >
                  {msg.text}
                  {msg.cta && (
                    <Link
                      to={msg.cta.to}
                      onClick={() => setOpen(false)}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#5B170E] hover:underline"
                    >
                      {msg.cta.label}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-6 h-6 rounded-full bg-[#D5B98C] text-[#110503] flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-[#5B170E]/70">
                <Bot className="w-4 h-4 animate-pulse" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-[#EFE5D3] border-t border-[#5B170E]/10 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white text-[#5B170E] border border-[#5B170E]/15 hover:bg-[#5B170E] hover:text-[#F6EFE2] transition"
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
            className="p-3 bg-white border-t border-[#5B170E]/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about RBI rules, OTS, CIBIL..."
              className="flex-1 text-xs sm:text-sm px-3 py-2 rounded-xl bg-[#F6EFE2] text-[#110503] placeholder:text-[#110503]/50 focus:outline-none focus:ring-2 focus:ring-[#5B170E]/30"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2 rounded-xl bg-[#5B170E] text-[#E8E7B0] hover:bg-[#3D100A] disabled:opacity-40 transition"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="px-3 py-1.5 bg-[#F6EFE2] border-t border-[#5B170E]/10 flex items-center justify-center gap-1 text-[10px] text-[#110503]/60">
            <ShieldAlert className="w-3 h-3 text-[#5B170E]" />
            <span>Educational guidance only — not formal legal advice.</span>
          </div>
        </div>
      )}
    </div>
  );
};
