export const TODAY = "7 December 2026";
export const COVER_START = "7 December 2026";
export const COVER_END = "6 December 2027";
export const POLICY_REF = "DEMO-WB-001";

export const FIXTURE = {
  businessName: "Willow Bakery",
  activity: "Retail bakery selling bread, cakes and pastries",
  premises: "One leased shop with equipment kept on site",
  addressLine: "24 Willow Lane",
  city: "Bristol",
  postcode: "BS1 4QA",
  contactName: "Alex Morgan",
  email: "alex@willowbakery.example",
  tradingSince: "2023",
  turnover: "180000",
  employees: 2,
  claims: "None" as const,
};

export const TEST_PAYMENT = {
  name: "Alex Morgan",
  number: "4242 4242 4242 4242",
  expiry: "12/28",
  cvc: "123",
};

export type Stage = "questions" | "summary" | "generating" | "review" | "checkout" | "confirmation";

export type Answers = {
  activity: string;
  premises: string;
  addressLine: string;
  city: string;
  postcode: string;
  contactName: string;
  email: string;
  tradingSince: string;
  turnover: string;
  employees: number;
  claims: "None" | "One claim in the last 3 years";
};

export type SavedQuote = {
  employees: number;
  monthly: number;
};

export type PaymentDetails = {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
};

export type JourneyState = {
  stage: Stage;
  question: number;
  fromSummary: boolean;
  answers: Answers;
  savedQuote: SavedQuote | null;
  acceptedQuote: SavedQuote | null;
  editingEmployees: boolean;
  employeeInput: string;
  employeeError: string | null;
  priceOutOfDate: boolean;
  recalcError: boolean;
  recalculating: boolean;
  newConfiguration: boolean;
  pendingEmployees: number | null;
  failNextRecalc: boolean;
  failNextPayment: boolean;
  processingPayment: boolean;
  paymentError: string | null;
  payment: PaymentDetails;
  purchased: boolean;
  notesOpen: boolean;
};

export const QUESTIONS: { id: keyof Answers; title: string; hint: string }[] = [
  {
    id: "activity",
    title: "What does the bakery do?",
    hint: "This is the first quoting question. You do not need an account.",
  },
  {
    id: "premises",
    title: "Where does the bakery work?",
    hint: "Tell us about the shop and where the equipment stays.",
  },
  {
    id: "addressLine",
    title: "What is the business address?",
    hint: "Use the shop address, not a home address.",
  },
  {
    id: "contactName",
    title: "Who should we contact?",
    hint: "A name and email are enough for this demo.",
  },
  {
    id: "tradingSince",
    title: "When did the bakery start trading?",
    hint: "The year the business began.",
  },
  {
    id: "turnover",
    title: "What is the annual turnover?",
    hint: "A yearly figure, before costs.",
  },
  {
    id: "employees",
    title: "How many people work for the bakery?",
    hint: "Count the people on the payroll, including the owner if they take a wage. Start with 2.",
  },
  {
    id: "claims",
    title: "Any insurance claims in the last 3 years?",
    hint: "Claims on a business policy, not a personal one.",
  },
];

export function priceForEmployees(count: number): number | null {
  if (count === 2) return 65;
  if (count === 4) return 82;
  return null;
}

export function formatPounds(amount: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(amount);
}

export function formatTurnover(value: string) {
  const amount = Number(value.replace(/[^\d]/g, ""));
  if (!Number.isFinite(amount) || value.trim() === "") return value;
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(amount);
}

export function validateEmployeeCount(raw: string): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: "Enter how many people work at the bakery." };
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return { ok: false, error: "Use a whole number, such as 2 or 4." };
  }
  const value = Number(trimmed);
  if (value < 0) return { ok: false, error: "Employee count cannot be negative." };
  if (!Number.isInteger(value)) {
    return { ok: false, error: "Use a whole number. This demo cannot price part of a person." };
  }
  if (priceForEmployees(value) == null) {
    return {
      ok: false,
      error: "This demo only prices 2 employees at £65 a month, or 4 employees at £82 a month. No other rate is available.",
    };
  }
  return { ok: true, value };
}

export function quotesMatch(a: SavedQuote | null, b: SavedQuote | null) {
  return !!a && !!b && a.employees === b.employees && a.monthly === b.monthly;
}

export function initialAnswers(): Answers {
  return {
    activity: FIXTURE.activity,
    premises: FIXTURE.premises,
    addressLine: FIXTURE.addressLine,
    city: FIXTURE.city,
    postcode: FIXTURE.postcode,
    contactName: FIXTURE.contactName,
    email: FIXTURE.email,
    tradingSince: FIXTURE.tradingSince,
    turnover: FIXTURE.turnover,
    employees: FIXTURE.employees,
    claims: FIXTURE.claims,
  };
}

export function initialJourney(): JourneyState {
  return {
    stage: "questions",
    question: 0,
    fromSummary: false,
    answers: initialAnswers(),
    savedQuote: null,
    acceptedQuote: null,
    editingEmployees: false,
    employeeInput: String(FIXTURE.employees),
    employeeError: null,
    priceOutOfDate: false,
    recalcError: false,
    recalculating: false,
    newConfiguration: false,
    pendingEmployees: null,
    failNextRecalc: false,
    failNextPayment: false,
    processingPayment: false,
    paymentError: null,
    payment: { ...TEST_PAYMENT },
    purchased: false,
    notesOpen: false,
  };
}
