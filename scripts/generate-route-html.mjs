import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found; run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');
const BASE_URL = (process.env.SITE_URL || 'https://loanmukti.neeshant.in').replace(/\/+$/, '');

const ROUTES = [
  {
    route: 'services',
    title: 'Debt Settlement & Anti-Harassment Plans India | DebtStride - Legal Services',
    description:
      'Compare DebtStride - Legal plans for credit card settlement, personal loan OTS negotiation, instant loan app harassment protection, and RBI Ombudsman escalation across India.',
    keywords:
      'DebtStride - Legal plans, credit card settlement service India, personal loan settlement agency, anti harassment shield service, OTS negotiation fee India, loan settlement advocate',
    robots: 'index, follow',
    noscript:
      '<h1>DebtStride - Legal Debt Relief &amp; Anti-Harassment Plans</h1><p>Structured OTS settlement support for Credit Cards, Personal Loans, and Instant Loan Apps across India. We do not provide loans.</p>',
  },
  {
    route: 'tools',
    title: 'Free CIBIL Analyzer, OTS Calculator & RBI Complaint PDF | DebtStride - Legal Tools',
    description:
      'Free browser-based legal-tech tools by DebtStride - Legal: calculate One-Time Settlement (OTS) relief, generate official RBI Ombudsman complaint PDFs, and audit CIBIL PDFs with PAN masking.',
    keywords:
      'free CIBIL analyzer online, RBI Ombudsman complaint PDF generator, loan settlement calculator India, OTS calculator, recovery agent complaint letter format, PAN masking CIBIL',
    robots: 'index, follow',
    noscript:
      '<h1>Free Legal-Tech Tools — OTS Calculator, RBI Complaint PDF &amp; CIBIL Analyzer</h1><p>100% browser-side DPDP 2023 compliant debt audit, PAN-masked CIBIL PDF parsing, and RBI Ombudsman escalation generator.</p>',
  },
  {
    route: 'rights',
    title: '2026 RBI Recovery Agent Rules, 8 AM–7 PM Law & Borrower Rights | DebtStride - Legal',
    description:
      'Know your legal rights against loan recovery agent harassment in India: RBI 8 AM–7 PM calling window, IIBF certificate requirement, Section 138 guidance, and Lok Adalat settlement.',
    keywords:
      'RBI guidelines for loan recovery agents 2026, recovery agent calling time 8 AM to 7 PM, recovery agent harassment police complaint, Section 138 cheque bounce notice reply, Lok Adalat loan settlement rules',
    robots: 'index, follow',
    noscript:
      '<h1>2026 RBI Recovery Agent Guidelines &amp; Borrower Legal Rights</h1><p>Learn how to stop unlawful recovery calls, abusive visits, and instant loan app contact harassment legally under RBI Fair Practices Code.</p>',
  },
  {
    route: 'about',
    title: 'About DebtStride - Legal — India Legal-Tech Debt Resolution | Managed by Paras Kumar',
    description:
      'About DebtStride - Legal: transparent, non-lending debt settlement consultancy and anti-harassment legal shield led by Paras Kumar across India.',
    keywords: 'About DebtStride - Legal, Paras Kumar DebtStride - Legal, debt resolution consultancy India, ethical loan settlement',
    robots: 'index, follow',
    noscript: '<h1>About DebtStride - Legal</h1><p>Ethical legal-tech debt resolution &amp; anti-harassment shield across India. Managed by Paras Kumar.</p>',
  },
  {
    route: 'contact',
    title: 'Contact DebtStride - Legal Desk — WhatsApp Helpline & Grievance Support',
    description:
      'Contact DebtStride - Legal for recovery harassment support, RBI escalation help, or OTS case review via WhatsApp (+91 92639 57364) or parascseai@gmail.com.',
    keywords: 'DebtStride - Legal contact number, DebtStride - Legal WhatsApp helpline, loan settlement helpline India, recovery harassment grievance desk',
    robots: 'index, follow',
    noscript: '<h1>Contact DebtStride - Legal</h1><p>WhatsApp: +91 92639 57364 · Email: parascseai@gmail.com</p>',
  },
  {
    route: 'privacy',
    title: 'Privacy Policy (DPDP Act 2023) | DebtStride - Legal',
    description: 'Read how DebtStride - Legal handles PAN masking, browser-side CIBIL PDF auditing, and DPDP Act 2023 data protection.',
    keywords: 'DebtStride - Legal privacy policy, DPDP Act 2023 debt relief, PAN masking security',
    robots: 'index, follow',
    noscript: '<h1>Privacy Policy (DPDP Act 2023)</h1>',
  },
  {
    route: 'terms',
    title: 'Terms & Conditions | DebtStride - Legal Debt Resolution',
    description: 'Terms and conditions for using DebtStride - Legal advisory tools, anti-harassment shield, and OTS negotiation support.',
    keywords: 'DebtStride - Legal terms and conditions, debt settlement consultancy terms',
    robots: 'index, follow',
    noscript: '<h1>Terms &amp; Conditions — DebtStride - Legal</h1>',
  },
  {
    route: 'disclaimer',
    title: 'Legal, RBI & CIBIL Score Impact Disclaimer | DebtStride - Legal',
    description: 'Important regulatory disclaimer: DebtStride - Legal does not provide loans and explains One-Time Settlement (OTS) impact on CIBIL reports.',
    keywords: 'DebtStride - Legal disclaimer, OTS CIBIL score impact disclaimer, non lending consultancy notice',
    robots: 'index, follow',
    noscript: '<h1>Legal &amp; CIBIL Impact Disclaimer — DebtStride - Legal</h1>',
  },
  {
    route: 'login',
    title: 'OTP Login — Borrower Portal | DebtStride - Legal',
    description: 'Sign in with Email OTP to access your private DebtStride - Legal borrower portal.',
    keywords: 'DebtStride - Legal login, borrower portal login',
    robots: 'noindex, nofollow',
    noscript: '<h1>DebtStride - Legal Borrower OTP Login</h1>',
  },
  {
    route: 'portal',
    title: 'My Case Portal | DebtStride - Legal',
    description: 'Track your debt settlement progress, documents, and advisor chat.',
    keywords: 'DebtStride - Legal case portal',
    robots: 'noindex, nofollow',
    noscript: '<h1>DebtStride - Legal Borrower Case Portal</h1>',
  },
  {
    route: 'admin',
    title: 'Admin Portal | DebtStride - Legal',
    description: 'Restricted admin case operations.',
    keywords: 'DebtStride - Legal admin',
    robots: 'noindex, nofollow',
    noscript: '<h1>Restricted Admin Portal</h1>',
  },
];

function escapeAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function buildRouteHtml({ route, title, description, keywords, robots, noscript }) {
  const url = `${BASE_URL}/${route}`;
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`);
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${url}" />`
  );
  html = html.replace(
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta name="keywords" content="[^"]*" \/>/,
    `<meta name="keywords" content="${escapeAttr(keywords)}" />`
  );
  html = html.replace(
    /<meta name="robots" content="[^"]*" \/>/,
    `<meta name="robots" content="${robots}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*" \/>/,
    `<meta property="og:url" content="${url}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*" \/>/,
    `<meta property="og:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*" \/>/,
    `<meta property="og:description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*" \/>/,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*" \/>/,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`
  );

  if (noscript) {
    html = html.replace(
      '</body>',
      `  <noscript>${noscript}</noscript>\n  </body>`
    );
  }
  return html;
}

for (const entry of ROUTES) {
  const targetDir = path.join(distDir, entry.route);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), buildRouteHtml(entry), 'utf8');
}

// Also generate dist/404.html with noindex
const notFoundHtml = buildRouteHtml({
  route: '404',
  title: '404 Page Not Found | DebtStride - Legal',
  description: 'Requested page could not be found on DebtStride - Legal.',
  keywords: 'DebtStride - Legal',
  robots: 'noindex, nofollow',
  noscript: '<h1>404 Page Not Found — DebtStride - Legal</h1>',
});
fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

console.log(`Generated ${ROUTES.length} per-route SEO HTML snapshots + 404.html in dist/`);
