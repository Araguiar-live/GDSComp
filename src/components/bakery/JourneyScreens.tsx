import { useEffect, useRef, useState, type FormEvent } from "react";
import { EaseBanner } from "./EaseBanner";
import { ArrowButton, StaffFaces } from "./SiteChrome";
import {
  COVER_END,
  COVER_START,
  FIXTURE,
  POLICY_REF,
  TEST_PAYMENT,
  TODAY,
  formatPounds,
  formatTurnover,
  quotesMatch,
  type Answers,
  type JourneyState,
  type PaymentDetails,
  type SavedQuote,
} from "./model";

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b4b]";
const primary = `rounded-full bg-[#000729] px-5 py-3 text-sm font-semibold text-white transition duration-200 ease-out hover:bg-[#001847] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${focus}`;
const secondary = `rounded-full border border-[#000729] px-5 py-3 text-sm font-semibold text-[#000729] transition duration-200 ease-out hover:bg-[#000729]/5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${focus}`;
const field =
  "mt-1 w-full rounded-2xl border border-[#cfdfda] bg-white px-4 py-3 text-base text-[#010030] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b4b]";
const coverInput =
  "mt-2 w-full rounded-2xl border border-transparent bg-[#f4f5f7] px-7 py-[26px] text-[15px] font-medium text-[#010030] focus-visible:border-[#006b4b] focus-visible:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b4b]";
const summaryCta = "mt-4 w-full !h-[52px] !overflow-hidden !p-[10px] hover:!translate-y-0 active:!scale-100";
const payField =
  "mt-1.5 w-full rounded-2xl border border-transparent bg-[#f4f5f7] px-4 py-3.5 text-base font-semibold text-[#010030] focus-visible:border-[#006b4b] focus-visible:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b4b]";
const summaryBack = "mt-3 flex h-[52px] w-full items-center justify-center overflow-hidden";

const smokeWash = {
  backgroundImage:
    "radial-gradient(90% 160% at 8% 0%, rgba(255,255,255,0.55) 0%, rgba(217,244,236,0.28) 36%, transparent 68%), radial-gradient(70% 140% at 100% 120%, rgba(255,255,255,0.34) 0%, rgba(217,244,236,0.12) 42%, transparent 70%), radial-gradient(40% 80% at 62% 40%, rgba(255,255,255,0.2) 0%, transparent 72%)",
} as const;

function SmokeWash() {
  return <div aria-hidden className="smoke-drift pointer-events-none absolute -inset-[40%]" style={smokeWash} />;
}

const navyDots = {
  backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.42) 0.7px, transparent 0.9px)",
  backgroundSize: "16px 16px",
  maskImage: "linear-gradient(118deg, transparent 0%, rgba(0,0,0,0.35) 28%, rgba(0,0,0,0.7) 70%)",
  WebkitMaskImage: "linear-gradient(118deg, transparent 0%, rgba(0,0,0,0.35) 28%, rgba(0,0,0,0.7) 70%)",
} as const;

function DetailField({ label, value, onEdit, wide = false, joined = false }: { label: string; value: string; onEdit?: () => void; wide?: boolean; joined?: boolean }) {
  return (
    <div className={`sheen flex min-h-[92px] flex-col justify-center bg-white px-5 py-4 ${joined ? `border-b border-[#e4eeea] last:border-b-0 sm:rounded-3xl sm:border sm:last:border-b ${wide ? "sm:col-span-2" : ""}` : `rounded-3xl border border-[#e4eeea] ${wide ? "sm:col-span-2" : ""}`}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-[#010030]">{label}</p>
        {onEdit ? (
          <button type="button" onClick={onEdit} className={`shrink-0 text-sm font-semibold text-[#006b4b] ${focus}`}>
            Edit
          </button>
        ) : null}
      </div>
      <p className="mt-1 text-sm leading-snug text-[#625f73]">{value}</p>
    </div>
  );
}

function DetailGroup({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string; onEdit: () => void }[];
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-[#e4eeea] bg-white">
      <h3 className="px-4 pt-3 pb-2 text-sm font-semibold text-[#010030]">{title}</h3>
      <div>
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-3 border-t border-[#e4eeea] px-4 py-[0.55rem]">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#010030]">{row.label}</p>
              <p className="text-sm leading-snug text-[#625f73]">{row.value}</p>
            </div>
            <button type="button" onClick={row.onEdit} className={`shrink-0 text-sm font-semibold text-[#006b4b] ${focus}`}>
              Edit
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

const GENERATE_STEPS = [
  "Reading the bakery activity",
  "Pricing public liability up to £1,000,000",
  "Pricing £15,000 of business equipment",
  "Checking the stock spoilage exclusion",
];

export function SummaryScreen({
  answers,
  onEdit,
  onBack,
  onGenerate,
  onBookCall,
}: {
  answers: Answers;
  onEdit: (question: number) => void;
  onBack: () => void;
  onGenerate: () => void;
  onBookCall: () => void;
}) {
  const priced = answers.employees === 2 || answers.employees === 4;
  const [emailOpen, setEmailOpen] = useState(true);
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [emailNote, setEmailNote] = useState<string | null>(null);
  const [building, setBuilding] = useState(false);
  const [buildStep, setBuildStep] = useState(0);
  const generateRef = useRef(onGenerate);
  generateRef.current = onGenerate;

  useEffect(() => {
    if (!building) return;
    if (buildStep >= GENERATE_STEPS.length) {
      const finish = window.setTimeout(() => generateRef.current(), 400);
      return () => window.clearTimeout(finish);
    }
    const timer = window.setTimeout(() => setBuildStep((current) => current + 1), 650);
    return () => window.clearTimeout(timer);
  }, [building, buildStep]);

  function sendDemo(event: FormEvent) {
    event.preventDefault();
    if (!email.trim() || !note.trim()) {
      setEmailNote("Add an email and a message. This demo still will not send them.");
      return;
    }
    setEmailNote("Nothing was sent. This demo keeps the message in this browser only.");
  }

  if (building) {
    const coverLines = [
      { label: "Public liability", status: buildStep > 1 ? "Included" : buildStep === 1 ? "Now" : "Waiting" },
      { label: "Equipment, £250 excess", status: buildStep > 2 ? "Included" : buildStep === 2 ? "Now" : "Waiting" },
      { label: "Stock spoilage", status: buildStep > 3 ? "Not included" : buildStep === 3 ? "Now" : "Waiting" },
    ];
    return (
      <div className="rise-in grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.78fr)]">
        <div className="order-1 flex min-w-0 flex-col gap-10 lg:order-1">
          <div className="flex items-center justify-between gap-6">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">BUILDING THE QUOTE · {FIXTURE.businessName}</p>
              <h1 className="mt-1 text-2xl font-bold text-[#010030] sm:text-3xl">Working out a price for {FIXTURE.businessName}</h1>
              <p className="mt-2 text-sm text-[#625f73]">
                Cover from {COVER_START} to {COVER_END}. Only 2 employees (£65) and 4 employees (£82) have a price.
              </p>
            </div>
            <button
              type="button"
              className={`${secondary} shrink-0`}
              onClick={() => {
                setBuilding(false);
                setBuildStep(0);
              }}
            >
              Back
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {[
              { count: "2", monthly: 65, label: "Small team" },
              { count: "4", monthly: 82, label: "Larger team" },
            ].map((option) => (
              <div key={option.count} className="sheen rounded-3xl border border-[#e4eeea] bg-white p-3 text-left shadow-[0_10px_30px_rgba(0,7,41,0.04)] sm:p-5">
                <p className="text-xs font-bold tracking-wide text-[#006b4b]">Waiting</p>
                <p className="mt-2 text-base font-bold text-[#010030] sm:text-lg">{option.label}</p>
                <p className="text-sm text-[#625f73]">{option.count} employees</p>
                <p className="mt-3 text-right text-2xl font-bold text-[#010030] sm:text-3xl">
                  {formatPounds(option.monthly)}
                  <span className="text-sm font-semibold"> /mo</span>
                </p>
              </div>
            ))}
          </div>
          <ol className="flex flex-col" aria-live="polite">
            {GENERATE_STEPS.map((label, index) => {
              const done = index < buildStep;
              const current = index === buildStep;
              const status = done ? "Done" : current ? "Now" : "Waiting";
              return (
                <li
                  key={label}
                  className={`sheen flex items-center justify-between gap-4 bg-white p-5 sm:p-8 ${
                    index === 0
                      ? "rounded-t-3xl border border-[#e4eeea]"
                      : index === GENERATE_STEPS.length - 1
                        ? "rounded-b-3xl border-x border-b border-[#e4eeea]"
                        : "border-x border-b border-[#e4eeea]"
                  }`}
                >
                  <p className={done || current ? "font-semibold text-[#010030]" : "text-[#625f73]"}>{label}</p>
                  <p className="shrink-0 text-xs font-bold tracking-wide text-[#006b4b]">{status}</p>
                </li>
              );
            })}
          </ol>
        </div>
        <aside className="sheen order-2 rounded-3xl border border-[#e4eeea] bg-white p-5 pb-24 shadow-[0_12px_40px_rgba(0,7,41,0.06)] lg:sticky lg:top-24 lg:order-2 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
          <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">SUMMARY</p>
          <div className="relative mt-3 overflow-hidden rounded-3xl bg-[#00b37d] p-4 text-white">
            <div aria-hidden className="pointer-events-none absolute inset-0" style={navyDots} />
            <p className="relative text-xs font-medium text-[#d9f4ec]">Starting cover</p>
            <p className="relative text-lg font-bold">Recommended for Willow</p>
            <p className="relative text-sm text-white/80">Public liability and shop equipment</p>
            <p className="relative mt-3 text-3xl font-bold">
              —
              <span className="text-sm font-medium"> /mo</span>
            </p>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {coverLines.map((line) => (
              <li key={line.label} className="flex justify-between gap-3">
                <span>{line.label}</span>
                <span className="font-semibold">{line.status}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-end justify-between border-t border-[#e4eeea] pt-4">
            <p className="text-sm font-semibold text-[#625f73]">Monthly total</p>
            <p className="text-3xl font-bold text-[#010030]">—</p>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#010030]">Not accepted yet</p>
          <button type="button" className={`${primary} mt-4 w-full`} disabled>
            Building the quote…
          </button>
          <button
            type="button"
            className={`${secondary} mt-3 w-full`}
            onClick={() => {
              setBuilding(false);
              setBuildStep(0);
            }}
          >
            Back to answers
          </button>
        </aside>
      </div>
    );
  }

  const contactRows = [
    { label: "Activity", value: answers.activity, onEdit: () => onEdit(0) },
    { label: "Premises", value: answers.premises, onEdit: () => onEdit(1) },
    { label: "Street", value: answers.addressLine, onEdit: () => onEdit(2) },
    { label: "City", value: answers.city, onEdit: () => onEdit(2) },
    { label: "Postcode", value: answers.postcode, onEdit: () => onEdit(2) },
    { label: "Name", value: answers.contactName, onEdit: () => onEdit(3) },
    { label: "Email", value: answers.email, onEdit: () => onEdit(3) },
  ];
  const businessRows = [
    { label: "Trading since", value: answers.tradingSince, onEdit: () => onEdit(4) },
    { label: "Turnover", value: `${formatTurnover(answers.turnover)} a year`, onEdit: () => onEdit(4) },
    { label: "Employees", value: String(answers.employees), onEdit: () => onEdit(4) },
    { label: "Previous claims", value: answers.claims, onEdit: () => onEdit(4) },
  ];

  return (
    <div className="flex flex-col gap-8">
      <EaseBanner />
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.78fr)]">
      <div className="order-1 flex min-w-0 flex-col gap-8 lg:order-1">
        <div className="flex items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">CHECK YOUR ANSWERS</p>
            <h1 className="mt-1 text-2xl font-bold text-[#010030] sm:text-3xl">Does this describe {FIXTURE.businessName}?</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#625f73]">
              Edit any section before the quote is built. Your answers stay on this device if you go back.
            </p>
          </div>
          <button type="button" className={`${secondary} shrink-0`} onClick={onBack}>
            Back
          </button>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4 px-1">
            <h2 className="text-base text-[#23203a]">Your details</h2>
            <p className="text-sm text-[#625f73]">A visitor quote</p>
          </div>
          <div className="grid gap-3 sm:hidden">
            <DetailGroup title="Contact & bakery details" rows={contactRows} />
            <DetailGroup title="Business & cover details" rows={businessRows} />
          </div>
          <div className="hidden gap-3 sm:grid sm:grid-cols-2">
            {[...contactRows, ...businessRows].map((row) => (
              <DetailField key={row.label} label={row.label} value={row.value} onEdit={row.onEdit} wide={row.label === "Previous claims"} />
            ))}
          </div>
          {priced ? null : (
            <p className="rounded-2xl border border-[#000729] bg-white px-4 py-3 text-sm text-[#010030]" role="status">
              Error: this demo can only price 2 or 4 employees. Edit the employee count before building a quote.
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button type="button" className={secondary} onClick={onBack}>
              Back to questions
            </button>
            <button
              type="button"
              className={primary}
              disabled={!priced}
              onClick={() => {
                setBuildStep(0);
                setBuilding(true);
              }}
            >
              Build quote
            </button>
          </div>
        </div>
      </div>
      <aside className="order-2 lg:sticky lg:top-24 lg:order-2">
        <div className="sheen rounded-[2rem] border border-[#e4eeea] bg-white p-[0.9rem] shadow-[0_12px_40px_rgba(0,7,41,0.06)] sm:p-8">
          <StaffFaces />
          <h2 className="mt-6 text-3xl font-bold leading-tight text-[#010030]">
            Another question?
            <span className="mt-1 block font-semibold text-[#23203a]">Let’s talk.</span>
          </h2>
          <ArrowButton tone="mint" onClick={onBookCall} className="mt-6 !items-center !py-2">
            <span className="flex flex-col items-start leading-tight">
              <span>Book a call</span>
              <span className="text-xs font-medium text-white/80">20min — No commitment</span>
            </span>
          </ArrowButton>
          <div className="mt-6 border-t border-[#e4eeea] pt-2">
            <button
              type="button"
              aria-expanded={emailOpen}
              onClick={() => setEmailOpen((open) => !open)}
              className="flex w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[#010030]"
            >
              Prefer to email us?
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className={emailOpen ? "" : "rotate-180"}>
                <path d="M3 9.5 7 5l4 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {emailOpen ? (
              <form className="flex flex-col gap-3 pb-2" onSubmit={sendDemo}>
                <label className="block rounded-3xl bg-[#f4f5f7] px-5 py-4">
                  <span className="text-sm font-semibold text-[#010030]">Email *</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@email.com"
                    autoComplete="email"
                    className="mt-1 w-full bg-transparent text-sm text-[#23203a] outline-none placeholder:text-[#625f73]"
                  />
                </label>
                <label className="block rounded-3xl bg-[#f4f5f7] px-5 py-4">
                  <span className="text-sm font-semibold text-[#010030]">Message *</span>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Which plan is right for me?"
                    rows={1}
                    className="mt-1 h-10 w-full resize-none bg-transparent text-center text-sm leading-10 text-[#23203a] outline-none placeholder:text-[#625f73]"
                  />
                </label>
                <ArrowButton type="submit" className="mt-1 self-start">
                  Send
                </ArrowButton>
                {emailNote ? (
                  <p className="text-sm text-[#625f73]" role="status">
                    {emailNote}
                  </p>
                ) : null}
              </form>
            ) : null}
          </div>
        </div>
      </aside>
    </div>
    </div>
  );
}

function QuoteSwitch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onToggle} className="flex w-[88px] shrink-0 flex-col items-end gap-0.5">
      <svg width="44" height="26.4" viewBox="0 0 40 24" aria-hidden className={on ? "text-[#00b37d]" : "text-[#67706d]"}>
        <rect x="1.25" y="1.25" width="37.5" height="21.5" rx="10.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx={on ? 28 : 12} cy="12" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span className="text-[11px] font-semibold text-[#625f73]">{label}</span>
    </button>
  );
}

const QUOTE_FAQS = [
  {
    question: "How do 2 and 4 employees differ?",
    answer: "2 employees is £65 a month. 4 employees is £82 a month. This demo has no other price.",
  },
  {
    question: "What happens if I change the employee count?",
    answer: "The saved price updates, and you need to accept that new quote before you can pay. Cancel keeps the last saved price.",
  },
  {
    question: "Is stock spoilage covered?",
    answer: "No. Flour, butter, eggs and chilled stock lost when a fridge or freezer fails are excluded. The monthly price does not include them.",
  },
  {
    question: "What counts as the equipment excess?",
    answer: "Equipment is covered up to £15,000. The bakery pays the first £250 of an eligible equipment claim.",
  },
];

export function ReviewScreen({
  state,
  onEditInput,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onAccept,
  onCheckout,
  onBack,
  onBookCall,
}: {
  state: JourneyState;
  onEditInput: (value: string) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: (raw?: string) => void;
  onAccept: () => void;
  onCheckout: () => void;
  onBack: () => void;
  onBookCall: () => void;
}) {
  const quote = state.savedQuote;
  const accepted = quotesMatch(state.acceptedQuote, quote) && !state.priceOutOfDate;
  const canPay = !!quote && accepted && !state.priceOutOfDate && !state.recalcError;
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [optionNote, setOptionNote] = useState<string | null>(null);
  const covers = [
    {
      title: "Public liability up to £1,000,000",
      detail: "Helps with eligible compensation and legal costs if a customer is injured, or made ill by something the bakery sold.",
      name: "Customer & product cover",
      included: true,
      note: "Public liability stays included. This quote does not offer a second price for it.",
    },
    {
      title: "Business equipment, £15,000",
      detail: "Ovens, mixers and other equipment kept at the shop. Eligible equipment claims have a £250 excess.",
      name: "Ovens, mixers and breakdown",
      included: true,
      note: "Equipment cover stays included at £15,000 with a £250 excess.",
    },
    {
      title: "Stock spoilage is excluded",
      detail: "Flour, butter, eggs and chilled stock lost when a fridge or freezer fails are not covered, and they do not change the monthly price.",
      name: "Fridge and ingredient spoilage",
      included: false,
      note: "Stock spoilage stays excluded. This demo does not add a price for it.",
    },
  ];
  return (
    <div className="flex flex-col gap-8">
      <EaseBanner />
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.78fr)] lg:gap-8">
      <div className="order-1 flex min-w-0 items-center justify-between gap-6 lg:col-start-1 lg:row-start-1">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">YOUR QUOTE · {FIXTURE.businessName}</p>
            <h1 className="mt-1 text-2xl font-bold text-[#010030] sm:text-3xl">Pick the priced option</h1>
            <p className="mt-2 text-[0.55125rem] leading-[0.7875rem] text-[#625f73] sm:text-sm sm:leading-5">
              Cover from {COVER_START} to {COVER_END}. Only 2 employees (£65) and 4 employees (£82) have a price.
            </p>
          </div>
          <button type="button" className={`${secondary} shrink-0`} onClick={onBack}>
            Back
          </button>
      </div>
      <div className="order-2 mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:col-start-1 lg:row-start-2 lg:mt-0">
          {[
            { count: "2", monthly: 65, label: "Small team" },
            { count: "4", monthly: 82, label: "Larger team" },
          ].map((option) => {
            const count = Number(option.count);
            const pending = state.recalculating && state.pendingEmployees === count;
            const selected = quote?.employees === count && !state.priceOutOfDate && !state.recalculating;
            const correcting = pending && quote?.employees === 2 && count === 4;
            return (
              <button
                key={option.count}
                type="button"
                aria-pressed={selected || pending}
                aria-busy={pending}
                disabled={state.recalculating}
                onClick={() => onSaveEdit(option.count)}
                className={`relative overflow-hidden rounded-3xl border p-3 text-left shadow-[0_10px_30px_rgba(0,7,41,0.04)] transition duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.99] disabled:cursor-wait sm:p-5 ${selected || pending ? "border-[#00b37d] bg-[#00b37d] text-white" : "sheen border-[#e4eeea] bg-white"}`}
              >
                {selected || pending ? <SmokeWash /> : null}
                <p className={`relative text-xs font-bold tracking-wide ${selected || pending ? "text-[#d9f4ec]" : "text-[#006b4b]"}`}>
                  {correcting ? "New configuration" : pending ? "Updating…" : selected ? "Selected" : "Choose"}
                </p>
                <p className={`relative mt-2 text-base font-bold sm:text-lg ${selected || pending ? "text-white" : "text-[#010030]"}`}>{option.label}</p>
                <p className={`relative text-sm ${selected || pending ? "text-white/80" : "text-[#625f73]"}`}>{option.count} employees</p>
                <p className={`relative mt-3 text-right text-2xl font-bold sm:text-3xl ${selected || pending ? "text-white" : "text-[#010030]"}`}>
                  {formatPounds(option.monthly)}
                  <span className="text-sm font-semibold"> /mo</span>
                </p>
              </button>
            );
          })}
      </div>
      <div className="order-4 flex min-w-0 flex-col gap-10 lg:col-start-1 lg:row-start-3">
        <div className="flex flex-col">
          {covers.map((cover, index) => (
            <article
              key={cover.name}
              className={`sheen bg-white p-5 sm:p-8 ${
                index === 0 ? "rounded-t-3xl border border-[#e4eeea]" : index === covers.length - 1 ? "rounded-b-3xl border-x border-b border-[#e4eeea]" : "border-x border-b border-[#e4eeea]"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#000520]">{cover.title}</h2>
                  <p className="mt-1 text-[13px] leading-5 text-[#625f73]">{cover.detail}</p>
                  <p className="mt-2 text-[11px] font-medium text-[#625f73]">{cover.name}</p>
                </div>
                <QuoteSwitch
                  on={cover.included}
                  label={cover.included ? "Included" : "Not included"}
                  onToggle={() => setOptionNote(cover.note)}
                />
              </div>
            </article>
          ))}
        </div>
        {optionNote ? (
          <p className="rounded-2xl border border-[#000729] bg-white px-4 py-3 text-sm text-[#010030]" role="status">
            {optionNote}
          </p>
        ) : null}
        <section>
          <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">FAQ & HELP</p>
          <h2 className="mt-1 text-xl font-bold text-[#010030]">Questions about this quote</h2>
          <div className="mt-4 grid items-stretch gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(220px,0.8fr)]">
            <div className="sheen rounded-3xl border border-[#e4eeea] bg-white px-5 py-2">
              {QUOTE_FAQS.map((faq, index) => {
                const open = openFaq === index;
                return (
                  <div key={faq.question} className={index > 0 ? "border-t border-[#e4eeea]" : ""}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : index)}
                      className="flex w-full items-center justify-between gap-4 py-3 text-left font-medium text-[#010030]"
                    >
                      {faq.question}
                      <span aria-hidden>{open ? "−" : "+"}</span>
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-200 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="min-h-0 overflow-hidden">
                        <p className="pb-3 text-sm leading-relaxed text-[#625f73]">{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="sheen hidden h-full flex-col rounded-3xl border border-[#e4eeea] bg-white p-5 md:sticky md:top-24 md:flex">
              <h3 className="text-lg font-bold text-[#010030]">Have a question?</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#625f73]">
                Talk through Willow Bakery’s cover. This prototype does not place a call or send an email.
              </p>
              <div className="mt-auto pt-4">
                <ArrowButton tone="mint" onClick={onBookCall}>
                  Book a call
                </ArrowButton>
              </div>
            </div>
          </div>
        </section>
      </div>
      <aside className="sheen order-3 max-h-[22rem] overflow-y-auto overscroll-y-contain rounded-3xl border border-[#e4eeea] bg-white shadow-[0_12px_40px_rgba(0,7,41,0.06)] lg:sticky lg:top-24 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:max-h-[calc(100dvh-8rem)] lg:p-3.5">
        <div className="p-3.5 lg:p-0">
        <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">SUMMARY</p>
        <div className="relative mt-3 overflow-hidden rounded-3xl bg-[#00b37d] p-4 text-white">
          <div aria-hidden className="pointer-events-none absolute inset-0" style={navyDots} />
          <p className="relative text-xs font-medium text-[#d9f4ec]">Starting cover</p>
          <p className="relative text-lg font-bold">Recommended for Willow</p>
          <p className="relative text-sm text-white/80">Public liability and shop equipment</p>
          {state.recalculating || state.newConfiguration ? (
            <p className="relative mt-3 rounded-xl bg-white/15 px-3 py-2 text-sm font-bold" role="status" aria-live="polite">
              {state.recalculating && state.savedQuote?.employees === 2 && state.pendingEmployees === 4
                ? "New configuration. Updating the quote…"
                : state.recalculating
                  ? "Updating the quote…"
                  : "New configuration"}
            </p>
          ) : null}
          <p key={state.recalculating ? "updating" : quote ? `${quote.employees}-${quote.monthly}` : "empty"} aria-busy={state.recalculating} className={`rise-in relative mt-3 text-3xl font-bold ${state.priceOutOfDate ? "line-through" : ""} ${state.recalculating ? "animate-pulse" : ""}`}>
            {quote ? formatPounds(quote.monthly) : "—"}
            <span className="text-sm font-medium"> /mo</span>
          </p>
          {state.priceOutOfDate ? <p className="relative mt-2 text-sm font-bold">Out of date</p> : null}
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          <li className="flex justify-between gap-3"><span>Public liability</span><span className="font-semibold">Included</span></li>
          <li className="flex justify-between gap-3"><span>Equipment, £250 excess</span><span className="font-semibold">Included</span></li>
          <li className="flex justify-between gap-3"><span>Stock spoilage</span><span className="font-semibold">Not included</span></li>
        </ul>
        <div className="mt-4 border-t border-[#e4eeea] pt-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold text-[#625f73]">Employees</p>
            {state.editingEmployees ? null : (
              <button type="button" onClick={onStartEdit} className="text-sm font-semibold text-[#006b4b]">
                Edit
              </button>
            )}
          </div>
          {state.editingEmployees ? (
            <form
              className="rise-in mt-3"
              onSubmit={(event) => {
                event.preventDefault();
                onSaveEdit();
              }}
            >
              <label className="text-sm font-semibold text-[#23203a]" htmlFor="employee-count">
                How many employees should this quote use?
              </label>
              <input
                id="employee-count"
                className={field}
                inputMode="decimal"
                aria-invalid={state.employeeError ? true : undefined}
                aria-describedby={state.employeeError ? "employee-error" : undefined}
                value={state.employeeInput}
                onChange={(event) => onEditInput(event.target.value)}
              />
              {state.employeeError ? (
                <p id="employee-error" className="mt-2 text-sm font-semibold text-[#010030]" role="alert">
                  Error: {state.employeeError}
                </p>
              ) : null}
              {state.recalcError ? (
                <p className="mt-2 text-sm font-semibold text-[#010030]" role="alert">
                  Error: the price could not be updated. Checkout stays closed until you try again. The count you typed is still in the field, and the last saved price is unchanged.
                </p>
              ) : null}
              <div className="mt-3 flex flex-col gap-2">
                <button type="submit" className={primary}>
                  {state.recalcError ? "Try pricing again" : "Update price"}
                </button>
                <button type="button" className={secondary} onClick={onCancelEdit}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="mt-1 text-[0.7875rem] leading-[1.125rem] text-[#625f73] sm:text-sm sm:leading-5">
                {state.recalculating
                  ? "Updating the quote…"
                  : `Saved count: ${quote ? quote.employees : state.answers.employees}. A saved change must be accepted again.`}
              </p>
              {state.newConfiguration && !state.recalculating ? (
                <p className="mt-2 text-sm font-semibold text-[#006b4b]" role="status">New configuration</p>
              ) : null}
            </>
          )}
        </div>
        <div className="mt-4 flex items-end justify-between border-t border-[#e4eeea] pt-4">
          <p className="text-sm font-semibold text-[#625f73]">Monthly total</p>
          <p className="text-[#010030]">
            <span className={`text-3xl font-bold ${state.priceOutOfDate ? "line-through" : ""}`}>{quote ? formatPounds(quote.monthly) : "—"}</span>
            <span className="text-sm"> /mo</span>
          </p>
        </div>
        {quote && !state.priceOutOfDate ? (
          <p className="mt-2 text-[0.7875rem] leading-[1.125rem] text-[#625f73] sm:text-sm sm:leading-5">
            12 equal payments of {formatPounds(quote.monthly)} ({formatPounds(quote.monthly * 12)} total). First {formatPounds(quote.monthly)} due at checkout. No extra fees. Cover {COVER_START} to {COVER_END}.
          </p>
        ) : null}
        <p className="mt-2 text-sm font-semibold text-[#010030]">{accepted ? "Accepted" : "Not accepted yet"}</p>
        <ArrowButton
          arrowEnd
          type="button"
          disabled={state.recalculating || (accepted ? !canPay : !quote || state.priceOutOfDate || !!state.recalcError)}
          onClick={accepted ? onCheckout : onAccept}
          className={summaryCta}
        >
          {accepted ? "Review & Buy" : "Accept this quote"}
        </ArrowButton>
        <button type="button" className={`${secondary} ${summaryBack}`} onClick={onBack}>
          Back to answers
        </button>
        </div>
      </aside>
    </div>
    </div>
  );
}

export function CheckoutScreen({
  state,
  onPayment,
  onPay,
  onBack,
  onBookCall,
}: {
  state: JourneyState;
  onPayment: (patch: Partial<PaymentDetails>) => void;
  onPay: () => void;
  onBack: () => void;
  onBookCall: () => void;
}) {
  const quote = state.acceptedQuote;
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [method, setMethod] = useState<"paypal" | "google" | "apple" | "card">("card");
  const locked = state.processingPayment || state.purchased || !quote;
  const express = method !== "card";
  const payLabel = state.processingPayment
    ? "Processing payment…"
    : !quote
      ? "Pay"
      : method === "paypal"
        ? `Pay ${formatPounds(quote.monthly)} with PayPal`
        : method === "google"
          ? `Pay ${formatPounds(quote.monthly)} with Google Pay`
          : method === "apple"
            ? `Pay ${formatPounds(quote.monthly)} with Apple Pay`
            : `Pay ${formatPounds(quote.monthly)} now`;
  return (
    <form
      className="flex flex-col gap-8 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:pb-0"
      onSubmit={(event) => {
        event.preventDefault();
        onPay();
      }}
    >
      <EaseBanner />
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.78fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-8 max-lg:contents lg:col-start-1 lg:row-start-1">
          <div className="max-lg:order-1">
            <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">TEST PAYMENT · {FIXTURE.businessName}</p>
            <h1 className="mt-1 text-2xl font-bold text-[#010030] sm:text-3xl">Pay the first month</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#625f73]">
              Test checkout. Nothing is charged and no real policy is issued. The card is already filled in.
            </p>
          </div>
          <article className="relative overflow-hidden rounded-3xl bg-[#00b37d] text-left text-white max-lg:order-2">
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
              <SmokeWash />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.5) 0.7px, transparent 0.9px)",
                  backgroundSize: "16px 16px",
                }}
              />
            </div>
            <div className="relative flex flex-col gap-6 p-6">
              <div>
                <p className="text-xs font-bold tracking-wide text-[#d9f4ec]">Test card, already filled in</p>
                <p className="mt-2 text-2xl font-bold">{TEST_PAYMENT.name}</p>
                <p className="text-sm text-white/80">
                  {TEST_PAYMENT.number} · {TEST_PAYMENT.expiry} · {TEST_PAYMENT.cvc}
                </p>
              </div>
              <div className="mt-0 hidden gap-3 lg:grid lg:grid-cols-3">
                <div className="rounded-2xl border border-white/30 bg-[#006b4b] px-4 py-3">
                  <p className="text-xs font-semibold text-white/80">Selected</p>
                  <p className="mt-1 text-lg font-bold">{quote ? `${formatPounds(quote.monthly)} /mo` : "—"}</p>
                  <p className="text-sm text-white/80">{quote ? `${quote.employees} employees` : "No accepted quote"}</p>
                </div>
                <div className="rounded-2xl border border-white/25 bg-[#004e38] px-4 py-3">
                  <p className="text-xs font-semibold text-white/80">Due today</p>
                  <p className="mt-1 text-lg font-bold">{quote ? formatPounds(quote.monthly) : "—"}</p>
                  <p className="text-sm text-white/80">First month</p>
                </div>
                <div className="rounded-2xl border border-white/25 bg-[#004e38] px-4 py-3">
                  <p className="text-xs font-semibold text-white/80">12 payments</p>
                  <p className="mt-1 text-lg font-bold">{quote ? formatPounds(quote.monthly * 12) : "—"}</p>
                  <p className="text-sm text-white/80">No fees</p>
                </div>
              </div>
            </div>
          </article>
          <div className="sheen grid gap-5 rounded-3xl border border-[#e4eeea] bg-white p-5 shadow-[0_12px_40px_rgba(0,7,41,0.06)] max-lg:order-3 sm:p-8">
            <div>
              <h2 className="text-lg font-bold text-[#010030]">Payment</h2>
              <p className="mt-1 text-sm text-[#625f73]">Test checkout. These options use the same demo payment. Nothing is charged.</p>
              <p className="mt-2 text-sm font-semibold text-[#006b4b]" role="status" aria-live="polite">
                {method === "apple"
                  ? "Apple Pay selected."
                  : method === "paypal"
                    ? "PayPal selected."
                    : method === "google"
                      ? "Google Pay selected."
                      : "Card selected. The test card fields are open."}
              </p>
            </div>
            <div className="grid gap-3">
              <button
                type="button"
                aria-pressed={express}
                onClick={() => setMethod(express ? method : "paypal")}
                className="flex items-center gap-3 text-left"
              >
                <span className={`grid size-5 place-items-center rounded-full border-[1.5px] ${express ? "border-[#00b37d] text-[#00b37d]" : "border-[#cfdfda]"}`}>
                  <span className={`size-2 rounded-full bg-current transition duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${express ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#010030]">Express checkout</span>
                  <span className="block text-sm text-[#625f73]">PayPal, Google Pay, or Apple Pay. Same demo payment.</span>
                </span>
              </button>
              <div className={`motion-swap grid transition-[grid-template-rows,opacity] duration-200 ease-out ${express ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className={express ? "overflow-visible" : "min-h-0 overflow-hidden"}>
                  <div className="flex flex-wrap items-center gap-3 px-1 py-1">
                    {(
                      [
                        ["paypal", "PayPal", "bg-[#ffc439] text-[#003087]"],
                        ["google", "Google Pay", "border border-[#cfdfda] bg-white text-[#010030]"],
                        ["apple", "Apple Pay", "bg-[#000729] text-white"],
                      ] as const
                    ).map(([id, label, tone]) => {
                      const selected = method === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={selected}
                          disabled={locked}
                          onClick={() => setMethod(id)}
                          className={`inline-flex h-11 min-w-[8.5rem] items-center justify-center rounded-full px-5 text-base font-bold transition duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 ${tone} ${selected ? "ring-2 ring-[#00b37d] ring-offset-2" : ""} ${focus}`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <button type="button" aria-pressed={!express} onClick={() => setMethod("card")} className="flex items-center gap-3 text-left">
                <span className={`grid size-5 place-items-center rounded-full border-[1.5px] ${!express ? "border-[#00b37d] text-[#00b37d]" : "border-[#cfdfda]"}`}>
                  <span className={`size-2 rounded-full bg-current transition duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${!express ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#010030]">Credit or debit card</span>
                  <span className="block text-sm text-[#625f73]">Test card, already filled in</span>
                </span>
              </button>
              <div className={`motion-swap grid transition-[grid-template-rows,opacity] duration-200 ease-out ${express ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`}>
                <div className="overflow-hidden">
                  <div className="grid gap-5 pt-2">
                    <label className="block text-[13px] font-medium text-[#625f73]">
                      Name on card
                      <input className={payField} value={state.payment.name} onChange={(event) => onPayment({ name: event.target.value })} autoComplete="cc-name" />
                    </label>
                    <label className="block text-[13px] font-medium text-[#625f73]">
                      Card number
                      <input className={payField} inputMode="numeric" value={state.payment.number} onChange={(event) => onPayment({ number: event.target.value })} autoComplete="cc-number" />
                    </label>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block text-[13px] font-medium text-[#625f73]">
                        Expiry
                        <input className={payField} value={state.payment.expiry} onChange={(event) => onPayment({ expiry: event.target.value })} autoComplete="cc-exp" />
                      </label>
                      <label className="block text-[13px] font-medium text-[#625f73]">
                        Security code
                        <input className={payField} value={state.payment.cvc} onChange={(event) => onPayment({ cvc: event.target.value })} autoComplete="cc-csc" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {state.paymentError ? (
            <p className="rounded-2xl border border-[#000729] bg-white px-4 py-3 text-sm font-semibold text-[#010030] max-lg:order-3" role="alert">
              Error: {state.paymentError} Your accepted quote and these card details are still here.
            </p>
          ) : null}
        </div>
          <section className="max-lg:order-5 lg:col-start-1 lg:row-start-2">
            <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">FAQ & HELP</p>
            <h2 className="mt-1 text-xl font-bold text-[#010030]">Questions about this quote</h2>
            <div className="mt-4 grid items-start gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(220px,0.8fr)]">
              <div className="sheen rounded-3xl border border-[#e4eeea] bg-white px-5 py-2">
                {QUOTE_FAQS.map((faq, index) => {
                  const open = openFaq === index;
                  return (
                    <div key={faq.question} className={index > 0 ? "border-t border-[#e4eeea]" : ""}>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? null : index)}
                        className="flex w-full items-center justify-between gap-4 py-3 text-left font-medium text-[#010030]"
                      >
                        {faq.question}
                        <span aria-hidden className={`inline-block transition duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "rotate-45" : ""}`}>+</span>
                      </button>
                      <div className={`motion-swap grid transition-[grid-template-rows] duration-200 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                        <div className={open ? "overflow-visible" : "min-h-0 overflow-hidden"}>
                          <p className="pb-3 text-sm leading-relaxed text-[#625f73]">{faq.answer}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="sheen hidden h-full flex-col rounded-3xl border border-[#e4eeea] bg-white p-5 md:sticky md:top-24 md:flex">
                <h3 className="text-lg font-bold text-[#010030]">Have a question?</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#625f73]">
                  Talk through Willow Bakery’s cover. This prototype does not place a call or send an email.
                </p>
                <div className="mt-auto pt-4">
                  <ArrowButton tone="mint" onClick={onBookCall}>
                    Book a call
                  </ArrowButton>
                </div>
              </div>
            </div>
          </section>
        <aside className="sheen flex flex-col rounded-3xl border border-[#e4eeea] bg-white p-5 shadow-[0_12px_40px_rgba(0,7,41,0.06)] max-lg:order-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[calc(100dvh-8rem)] lg:overflow-hidden">
          <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">SUMMARY</p>
          <div className="relative mt-3 hidden overflow-hidden rounded-3xl bg-[#00b37d] p-4 text-white lg:block">
            <div aria-hidden className="pointer-events-none absolute inset-0" style={navyDots} />
            <p className="relative text-xs font-medium text-[#d9f4ec]">Due today</p>
            <p className="relative text-lg font-bold">First month for Willow</p>
            <p className="relative text-sm text-white/80">{quote ? `${quote.employees} employees` : "No accepted quote"}</p>
            {state.newConfiguration && quote?.employees === 4 ? (
              <p className="relative mt-2 text-sm font-bold" role="status">New configuration</p>
            ) : null}
            <p className="relative mt-3 text-3xl font-bold">
              {quote ? formatPounds(quote.monthly) : "—"}
              <span className="text-sm font-medium"> /mo</span>
            </p>
          </div>
          <ul className="mt-4 text-sm">
            <li className="flex justify-between gap-3 border-b border-[#e4eeea] py-3">
              <span className="text-[#625f73]">Employees</span>
              <span className="font-semibold">{quote ? quote.employees : "—"}</span>
            </li>
            <li className="flex justify-between gap-3 border-b border-[#e4eeea] py-3">
              <span className="text-[#625f73]">Cover</span>
              <span className="text-right font-semibold leading-snug">
                {quote ? (
                  <>
                    {COVER_START}
                    <span className="block">to {COVER_END}</span>
                  </>
                ) : (
                  "—"
                )}
              </span>
            </li>
            <li className="flex justify-between gap-3 border-b border-[#e4eeea] py-3">
              <span className="text-[#625f73]">Due today</span>
              <span className="font-semibold">{quote ? formatPounds(quote.monthly) : "—"}</span>
            </li>
            <li className="flex justify-between gap-3 border-b border-[#e4eeea] py-3">
              <span className="text-[#625f73]">Then 11 payments</span>
              <span className="font-semibold">{quote ? formatPounds(quote.monthly) : "—"}</span>
            </li>
            <li className="flex justify-between gap-3 border-b border-[#e4eeea] py-3">
              <span className="text-[#625f73]">Total</span>
              <span className="font-semibold">{quote ? formatPounds(quote.monthly * 12) : "—"}</span>
            </li>
            <li className="flex justify-between gap-3 py-3">
              <span className="text-[#625f73]">Fees</span>
              <span className="font-semibold">None</span>
            </li>
          </ul>
          </div>
          <div className="mt-4 shrink-0 border-t border-[#e4eeea] bg-white pt-4 lg:mt-0 lg:pb-16">
            <div className="flex items-end justify-between">
              <p className="text-sm font-semibold text-[#625f73]">Pay now</p>
              <p className="text-[#010030]">
                <span className="text-3xl font-bold">{quote ? formatPounds(quote.monthly) : "—"}</span>
              </p>
            </div>
            <ArrowButton arrowEnd type="submit" disabled={locked} className={summaryCta}>
              {payLabel}
            </ArrowButton>
            <button type="button" className={`${secondary} ${summaryBack}`} onClick={onBack} disabled={state.processingPayment}>
              Back to quote
            </button>
            <p className="mt-3 pr-28 text-xs leading-relaxed text-[#625f73] sm:pr-36">
              Test checkout. No real charge. Go back to change the quote, or pay again if this one fails. The accepted price stays put.
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}

export function ConfirmationScreen({
  quote,
  newConfiguration = false,
  onRestart,
  onBookCall,
}: {
  quote: SavedQuote;
  newConfiguration?: boolean;
  onRestart: () => void;
  onBookCall: () => void;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  return (
    <div className="grid items-start gap-8 pb-24 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.78fr)]">
      <div className="order-2 flex min-w-0 flex-col gap-6 lg:order-1">
      <section className="relative overflow-hidden rounded-3xl bg-[#00b37d] px-6 py-8 text-white sm:px-10 sm:py-10">
        <SmokeWash />
        <div aria-hidden className="pointer-events-none absolute inset-0" style={navyDots} />
        <p className="relative text-xs font-bold tracking-[0.14em] text-[#d9f4ec]">PAYMENT SUCCESSFUL</p>
        <h1 className="relative mt-3 max-w-[12ch] text-4xl font-bold leading-none sm:text-5xl">You&apos;re covered</h1>
        <p className="relative mt-4 max-w-[36rem] text-base leading-snug text-white/90">
          {FIXTURE.businessName}&apos;s demo policy is active. One payment went through. This is not a real policy, and nothing else will be charged.
        </p>
        <p className="relative mt-6 text-2xl font-bold">{POLICY_REF}</p>
        {newConfiguration && quote.employees === 4 ? (
          <p className="relative mt-3 text-sm font-bold text-[#d9f4ec]" role="status">New configuration</p>
        ) : null}
      </section>
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4 px-1">
          <h2 className="text-base text-[#23203a]">Your cover</h2>
          <p className="text-sm text-[#625f73]">Demo policy</p>
        </div>
        <div className="overflow-hidden rounded-3xl border border-[#e4eeea] bg-white sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
          <DetailField joined label="Status" value="Active demo policy" />
          <DetailField joined label="Bakery" value={FIXTURE.businessName} />
          <DetailField joined wide label="Cover dates" value={`${COVER_START} to ${COVER_END}`} />
          <DetailField joined label="Employees" value={String(quote.employees)} />
          <DetailField joined label="Price" value={`${formatPounds(quote.monthly)} a month`} />
          <DetailField joined wide label="Payments" value={`12 × ${formatPounds(quote.monthly)} = ${formatPounds(quote.monthly * 12)}`} />
          <DetailField joined label="Paid today" value={`${formatPounds(quote.monthly)}, the first month`} />
          <DetailField joined label="Fees" value="None" />
        </div>
      </section>
      <section className="sheen rounded-3xl border border-[#e4eeea] bg-white p-5 shadow-[0_12px_40px_rgba(0,7,41,0.06)] sm:p-8">
        <h2 className="text-lg font-bold text-[#010030]">Payment receipt</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#625f73]">
          Test card ending {TEST_PAYMENT.number.slice(-4)}, {TEST_PAYMENT.name}. {formatPounds(quote.monthly)} received for {POLICY_REF}. No further charge was made.
        </p>
        <button type="button" onClick={onRestart} className={`${primary} mt-6`}>
          Back to the start
        </button>
      </section>
      <section>
        <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">FAQ & HELP</p>
        <h2 className="mt-1 text-xl font-bold text-[#010030]">Questions about this quote</h2>
        <div className="sheen mt-4 rounded-3xl border border-[#e4eeea] bg-white px-5 py-2">
          {QUOTE_FAQS.map((faq, index) => {
            const open = openFaq === index;
            return (
              <div key={faq.question} className={index > 0 ? "border-t border-[#e4eeea]" : ""}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : index)}
                  className="flex w-full items-center justify-between gap-4 py-3 text-left font-medium text-[#010030]"
                >
                  {faq.question}
                  <span aria-hidden className={`inline-block transition duration-200 ease-out ${open ? "rotate-45" : ""}`}>+</span>
                </button>
                <div className={`motion-swap grid transition-[grid-template-rows] duration-200 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className={open ? "overflow-visible" : "min-h-0 overflow-hidden"}>
                    <p className="pb-3 text-sm leading-relaxed text-[#625f73]">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </div>
      <aside className="sheen order-1 flex flex-col rounded-3xl border border-[#e4eeea] bg-white p-5 shadow-[0_12px_40px_rgba(0,7,41,0.06)] lg:sticky lg:top-24 lg:order-2">
        <h2 className="text-2xl font-bold text-[#010030]">Another question? Let&apos;s talk.</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#625f73]">
          Talk through Willow Bakery&apos;s cover. This prototype does not place a call or send an email.
        </p>
        <div className="mt-5">
          <ArrowButton tone="mint" onClick={onBookCall}>
            Book a call
          </ArrowButton>
        </div>
      </aside>
    </div>
  );
}

export function NotesDrawer({
  open,
  failNextRecalc,
  failNextPayment,
  onClose,
  onToggleRecalc,
  onTogglePayment,
  onReset,
}: {
  open: boolean;
  failNextRecalc: boolean;
  failNextPayment: boolean;
  onClose: () => void;
  onToggleRecalc: () => void;
  onTogglePayment: () => void;
  onReset: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#000729]/40 p-3 sm:items-center" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notes-title"
        className="rise-in max-h-[90vh] w-full max-w-lg overflow-auto rounded-3xl bg-white p-5 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="notes-title" className="text-xl font-bold text-[#010030]">
            Replay and notes
          </h2>
          <button type="button" className={secondary} onClick={onClose}>
            Close
          </button>
        </div>
        <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#23203a]">
          <section>
            <h3 className="font-bold text-[#010030]">Replay</h3>
            <ol className="mt-1 list-decimal space-y-1 pl-5">
              <li>Screen 1 is a new visitor on {TODAY}. No account and no saved quote. Willow Bakery is already filled in: {FIXTURE.activity}, {FIXTURE.addressLine}, {FIXTURE.city}, {FIXTURE.postcode}, {FIXTURE.contactName} ({FIXTURE.email}), turnover £180,000, trading since {FIXTURE.tradingSince}, {FIXTURE.employees} people.</li>
              <li>Check the summary. Each section has an Edit link. Back keeps what you typed.</li>
              <li>Build the quote. With 2 employees the price is £65 a month.</li>
              <li>On the quote, edit employees from 2 to 4. The price becomes £82 a month: 12 payments of £82 (£984 total), first £82 due at checkout, no fees, cover {COVER_START} to {COVER_END}. Accept that quote.</li>
              <li>Pay with the test card. The confirmation shows policy {POLICY_REF}, those cover dates, 4 employees, and £82 a month.</li>
            </ol>
          </section>
          <section>
            <h3 className="font-bold text-[#010030]">Test payment</h3>
            <p>
              {TEST_PAYMENT.name}, {TEST_PAYMENT.number}, expiry {TEST_PAYMENT.expiry}, code {TEST_PAYMENT.cvc}. Labelled as a test card on the payment screen.
            </p>
          </section>
          <section>
            <h3 className="font-bold text-[#010030]">Edge states</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>Employee count: leave it blank, enter -1, or enter 2.5. The message stays next to the field and the text you typed stays put.</li>
              <li>Cancel: change the count, then choose Cancel. The saved quote stays, for example 2 employees at £65.</li>
              <li>Price update failure: turn on the switch below, then update the price. The old price is marked out of date and payment stays closed until a retry works.</li>
              <li>Payment failure: turn on the switch below, then pay. The error stays on the payment screen with the accepted £82 quote and the test card. Pay again once. Only one policy is created.</li>
            </ul>
            <label className="mt-3 flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={failNextRecalc} onChange={onToggleRecalc} className={focus} />
              Fail the next price update
            </label>
            <label className="mt-2 flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={failNextPayment} onChange={onTogglePayment} className={focus} />
              Fail the next payment
            </label>
          </section>
          <section>
            <h3 className="font-bold text-[#010030]">Design notes</h3>
            <p>
              Only two prices exist, so a count other than 2 or 4 never receives a made-up rate. Accepting a quote locks that exact price. A later saved edit clears the acceptance, which stops checkout charging a figure the buyer has not agreed. Cancel throws away the draft and leaves the last saved quote alone.
            </p>
            <p className="mt-2">
              Next, a real price table would replace the two demo rates, and the payment retry would use an idempotency key on a server instead of a flag in the browser.
            </p>
          </section>
        </div>
        <button type="button" className={`${primary} mt-5 w-full`} onClick={onReset}>
          Full reset
        </button>
      </div>
    </div>
  );
}
