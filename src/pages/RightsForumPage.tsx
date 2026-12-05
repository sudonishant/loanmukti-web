import React, { useState } from 'react';
import { Globe, BookOpen, MessageSquare, Send } from 'lucide-react';
import { sanitizeText } from '../lib/security';

export const RightsForumPage: React.FC = () => {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [posts, setPosts] = useState([
    {
      alias: 'Anonymous_Borrower_41',
      tag: 'Credit Card',
      title: 'Recovery agent called my office reception — what should I do?',
      body: 'I missed 2 credit card EMIs due to a medical emergency. Today an agent called my HR. Is this legal?',
      reply: 'Counselor Reply: Calling third parties/HR is a direct violation of RBI Fair Practices Code. Use our Free RBI Complaint PDF tool and email the bank Nodal Officer immediately.',
    },
    {
      alias: 'Anonymous_Borrower_19',
      tag: 'Personal Loan',
      title: 'Received a WhatsApp message claiming court warrant in 24 hours',
      body: 'An unknown number sent a PDF saying police will arrest me tomorrow if I do not pay ₹1.2L today.',
      reply: 'Counselor Reply: Loan default is a civil matter, not a criminal arrest warrant on WhatsApp. Courts never serve warrants via WhatsApp. Keep screenshots as evidence.',
    },
  ]);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const t = sanitizeText(newTitle, 120);
    const b = sanitizeText(newBody, 400);
    if (!t || !b) return;
    setPosts([
      {
        alias: `Anonymous_Borrower_${Math.floor(50 + Math.random() * 50)}`,
        tag: 'General Debt',
        title: t,
        body: b,
        reply: 'Pending Counselor Review — Usually answered within 2 hours.',
      },
      ...posts,
    ]);
    setNewTitle('');
    setNewBody('');
  };

  const rights =
    lang === 'en'
      ? [
          { title: '8:00 AM – 7:00 PM Calling Rule', desc: 'Agents cannot call, message, or visit outside 8 AM to 7 PM under RBI 2026 Directions.' },
          { title: 'IIBF Certificate & Auth Letter', desc: 'Agents must show valid ID, Bank Authorization Letter, and IIBF certificate.' },
          { title: 'No Third-Party Disclosure', desc: 'Contacting your family, friends, or employer about your debt is strictly prohibited.' },
          { title: 'RBI Integrated Ombudsman', desc: 'Escalate unresolved harassment complaints directly to the RBI CMS Portal.' },
        ]
      : [
          { title: 'सुबह 8:00 से शाम 7:00 बजे का नियम', desc: 'RBI 2026 नियमों के तहत सुबह 8 से पहले या शाम 7 के बाद कॉल या विजिट गैर-कानूनी है।' },
          { title: 'IIBF सर्टिफिकेट व ऑथराइजेशन लेटर', desc: 'एजेंट के पास वैध ID, बैंक का ऑथराइजेशन लेटर और IIBF सर्टिफिकेट होना अनिवार्य है।' },
          { title: 'परिवार या ऑफिस में कॉल करना मना है', desc: 'आपके कर्ज की जानकारी परिवार, दोस्तों या ऑफिस में देना RBI नियमों का उल्लंघन है।' },
          { title: 'RBI Ombudsman में शिकायत', desc: 'बैंक के समाधान न करने पर सीधे RBI CMS पोर्टल पर शिकायत दर्ज करें।' },
        ];

  return (
    <div className="bg-[#F6EFE2] py-16 px-4 sm:px-6 lg:px-8 space-y-20">
      {/* RBI Rights Section */}
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A54E2D] mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> RBI Borrower Rights Hub
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#110503]">
              {lang === 'en' ? 'Your Legal Shield Against Harassment' : 'रिकवरी हैरेसमेंट के खिलाफ आपके कानूनी अधिकार'}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5B170E] text-[#F6EFE2] text-sm font-semibold cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#E8E7B0]" />
            {lang === 'en' ? 'हिंदी में पढ़ें' : 'Read in English'}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {rights.map((r, i) => (
            <div key={i} className="rounded-3xl bg-[#FFFBF5] border border-[#D5B98C] p-6">
              <h2 className="text-xl font-bold text-[#5B170E] mb-2">{r.title}</h2>
              <p className="text-sm text-[#675440]">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Anonymous Community Forum */}
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <div className="rounded-[2rem] bg-[#5B170E] text-[#F6EFE2] p-7 sticky top-24">
            <div className="flex items-center gap-2 text-[#E8E7B0] text-xs font-bold uppercase tracking-widest mb-2">
              <MessageSquare className="w-4 h-4" /> 100% Anonymous Forum
            </div>
            <h2 className="text-2xl font-bold mb-2">Ask Without Revealing Your Identity</h2>
            <p className="text-xs text-[#E7DCC9]/80 mb-5">
              Your real name and email are never displayed publicly. Ask about legal notices, OTS, or harassment.
            </p>
            <form onSubmit={handlePost} className="space-y-3">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Question headline..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#110503]/40 border border-[#D5B98C]/35 text-sm text-[#F6EFE2] placeholder:text-[#D5B98C]/60 outline-none"
              />
              <textarea
                rows={4}
                required
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder="Describe your situation safely (do not share phone/PAN)..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#110503]/40 border border-[#D5B98C]/35 text-sm text-[#F6EFE2] placeholder:text-[#D5B98C]/60 outline-none"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" /> Post Anonymously
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {posts.map((p, idx) => (
            <div key={idx} className="rounded-3xl bg-[#FFFBF5] border border-[#D5B98C] p-6 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-num font-bold text-[#675440]">{p.alias}</span>
                <span className="px-3 py-1 rounded-full bg-[#E8E7B0]/60 text-[#5B170E] font-bold">{p.tag}</span>
              </div>
              <h3 className="text-lg font-bold text-[#110503]">{p.title}</h3>
              <p className="text-sm text-[#675440]">{p.body}</p>
              <div className="rounded-2xl bg-[#F6EFE2] border border-[#D5B98C]/70 p-4 text-xs text-[#110503]">
                {p.reply}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
