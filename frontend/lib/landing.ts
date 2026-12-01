// Content of the public landing page (components/landing/Landing.tsx), kept separate so it can be tested.

export const DEMO_EMAIL = "azeez@jadasquad.com";
export const DEMO_HREF = `mailto:${DEMO_EMAIL}?subject=${encodeURIComponent("Ceda demo")}`;

export const STAGES = ["Applicant", "Payslips", "Bank statements", "Profile", "Assessment", "Decision"] as const;

export type Step = { key: string; label: string; title: string; body: string; image: string; alt: string };

export const STEPS: Step[] = [
  {
    key: "evidence",
    label: "Read the evidence",
    title: "Every figure, beside the page it came from",
    body: "Payslips are read automatically. The broker checks each extracted figure against the original PDF and accepts, corrects or rejects it.",
    image: "/landing/06-payslip-review.webp",
    alt: "Payslip review: the original PDF beside the extracted fields, with accepted figures ticked",
  },
  {
    key: "bank",
    label: "Match to the bank",
    title: "Salaries matched to the bank statement",
    body: "Bank statements are confirmed against the account, and each payslip's net pay is looked for around its pay date.",
    image: "/landing/08-bank-statements-matched.webp",
    alt: "Bank statements stage with three confirmed statements",
  },
  {
    key: "profile",
    label: "Approve the profile",
    title: "One verified financial position",
    body: "Income, commitments, the loan and the deposit in one place, each marked with how well it is evidenced. Approving the profile is not approving the mortgage.",
    image: "/landing/09-profile-review.webp",
    alt: "Financial profile with the consolidated position and the approval panel",
  },
  {
    key: "assessment",
    label: "Agent assessment",
    title: "The agent investigates and shows its working",
    body: "Pre-qualification, affordability and scenarios, with every step the agent took, the evidence behind each finding and what is still missing.",
    image: "/landing/12-assessment-complete.webp",
    alt: "Mortgage assessment: the agent's conclusion, its activity trail and the pre-qualification result",
  },
  {
    key: "decision",
    label: "Broker decision",
    title: "It recommends. You decide.",
    body: "Accept, override with a reason, request information or escalate. The record keeps who decided and when, and every assessment version is kept.",
    image: "/landing/15-decision.webp",
    alt: "Broker decision page with the agent's outcome and the decision form",
  },
  {
    key: "checks",
    label: "Catch problems",
    title: "When the documents don't add up, it says so",
    body: "A year-to-date total that doesn't follow on, or a salary that arrives £100 short, is flagged with the figures behind it. Approval waits until a person has acknowledged each one.",
    image: "/landing/17c-issues-profile.webp",
    alt: "Two discrepancies flagged: a year-to-date mismatch and a salary near match",
  },
];

/** The data protection notice (checked against the code on 1 Dec 2026: forms, tables, cookies,
 * outside services, hosting regions and the retention job). Change it only with the facts. */
export const PRIVACY_UPDATED = "1 December 2026";

export type PrivacyItem = { term: string; lines: { label?: string; text: string }[] };

export const PRIVACY: PrivacyItem[] = [
  {
    term: "Who we are",
    lines: [{ text: `Ceda is run by JADA Squad. For any question or request about your data, email ${DEMO_EMAIL}.` }],
  },
  {
    term: "What we collect",
    lines: [
      { label: "Your account", text: "your email, name and role, to sign you in and show who did what." },
      { label: "Case details your firm enters", text: "applicants' names, dates of birth, employment, income and loan details, to assess the case." },
      { label: "Documents you upload", text: "payslips and bank statements, and the figures read from them, to verify income." },
      { label: "Notes and decisions", text: "what you write and decide on a case, with who did it and when, so every decision can be traced." },
      { label: "Cookies", text: "two, to keep you signed in and remember your firm. No analytics or advertising cookies." },
      { label: "If you email us", text: "your email and message, used only to reply." },
    ],
  },
  {
    term: "Who else handles it",
    lines: [
      {
        text: "Our AI service provider reads uploaded documents in full. It also helps prepare the assessment, where applicants appear as labels such as \"Applicant 1\" rather than by name, though notes you write are passed on as written. It is based outside the UK and doesn't use your data to train its models. Our hosting providers run the site in London and keep the database and documents in the Netherlands. We don't sell or share your data with anyone else.",
      },
    ],
  },
  {
    term: "How long we keep it",
    lines: [
      {
        text: "A case is permanently deleted 24 hours after it is closed, with its documents, assessments and decisions; reopen it before then to keep it. Sign-ins expire after 8 hours. A record of who did what is kept, without names or figures.",
      },
    ],
  },
  {
    term: "Your rights",
    lines: [{ text: "You can ask to see, correct or delete your data by emailing us. You can also complain to the Information Commissioner's Office at ico.org.uk." }],
  },
];
