import logoMark from "@/assets/bakery/logo-mark.svg";
import staffA from "@/assets/bakery/staff-a.jpg";
import staffB from "@/assets/bakery/staff-b.jpg";
import { useState, type ButtonHTMLAttributes } from "react";

type Step = 1 | 2 | 3 | 4;
const STEPS: { id: Step; label: string }[] = [
  { id: 1, label: "Start" },
  { id: 2, label: "Questions" },
  { id: 3, label: "Quote" },
  { id: 4, label: "Confirmation" },
];

export function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <img src={logoMark} alt="" width={64} height={64} className={`shrink-0 ${small ? "size-9 sm:size-12" : "size-12 sm:size-16"}`} />
      <p className={`whitespace-nowrap font-['Outfit',sans-serif] font-bold leading-none text-[#23203a] ${small ? "text-lg sm:text-xl" : "text-[22px] sm:text-2xl"}`}>
        Ease & Co.
      </p>
    </div>
  );
}

export function SignInButton({ onClick, compact = false }: { onClick: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border border-black font-semibold text-black transition duration-200 ease-out hover:bg-white/70 active:scale-[0.98] ${
        compact ? "px-3 py-1.5 text-sm lg:px-7 lg:py-2.5 lg:text-base" : "px-7 py-2.5 text-base sm:px-10"
      }`}
    >
      Sign In
    </button>
  );
}

export function QuoteProgress({
  step,
  furthest,
  onStep,
}: {
  step: Step;
  furthest: Step;
  onStep: (step: Step) => void;
}) {
  return (
    <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
      {STEPS.map((item, index) => {
        const reached = item.id <= furthest;
        const current = item.id === step;
        return (
          <li key={item.id} className="flex items-center gap-2">
            {index > 0 ? <span className="hidden h-px w-4 bg-[#e3dfe8] sm:block" /> : null}
            <button
              type="button"
              disabled={!reached}
              onClick={() => onStep(item.id)}
              className="flex items-center gap-[7px] disabled:cursor-default"
            >
              <span
                className={`flex size-[23px] items-center justify-center rounded-xl text-[11px] font-semibold ${
                  current || item.id < step
                    ? "bg-[#00a171] text-white"
                    : "bg-[#d9f4ec] text-[#00b37d]"
                }`}
              >
                {item.id < step ? "✓" : item.id}
              </span>
              <span
                className={`text-[13px] leading-[17px] ${
                  current ? "font-bold text-[#00a171]" : "font-medium text-[#00b37d]"
                }`}
              >
                {item.label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function SiteHeader({
  tone,
  step,
  furthest,
  onStep,
  onSignIn,
}: {
  tone: "mint" | "plain";
  step: Step;
  furthest: Step;
  onStep: (step: Step) => void;
  onSignIn: () => void;
}) {
  return (
    <header
      className={`flex flex-wrap items-center justify-between gap-4 ${
        tone === "plain" ? "px-5 py-4 sm:px-10 lg:px-[84px]" : ""
      }`}
    >
      <Wordmark />
      {tone === "plain" ? (
        <div className="order-3 w-full lg:order-none lg:w-auto">
          <QuoteProgress step={step} furthest={furthest} onStep={onStep} />
        </div>
      ) : null}
      <SignInButton onClick={onSignIn} />
    </header>
  );
}

export function ArrowButton({
  children,
  tone = "navy",
  arrowEnd = false,
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "navy" | "mint" | "outline"; arrowEnd?: boolean }) {
  const toneClass =
    tone === "mint"
      ? "bg-[#00b37d] text-white hover:bg-[#00a171]"
      : tone === "outline"
        ? "border border-[#000729] bg-transparent text-[#000729] hover:bg-[#000729]/5"
        : "bg-[#000729] text-white hover:bg-[#001847]";
  const disc = tone === "outline" ? "bg-[#000729] text-white" : "bg-white text-[#000729]";
  const arrow = (
    <span className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 ${disc}`} aria-hidden>
      <svg width="14" height="14" viewBox="0 0 14 14">
        <path
          d="M3 7h8M8 3.5 11.5 7 8 10.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
  return (
    <button
      type={type}
      {...props}
      className={`group items-center rounded-full text-sm font-semibold transition duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${
        arrowEnd ? "grid w-full grid-cols-[1fr_auto_1fr] py-1.5 pl-1.5 pr-1.5" : "inline-flex gap-3 py-1.5 pl-1.5 pr-5"
      } ${toneClass} ${className}`}
    >
      {arrowEnd ? <span /> : arrow}
      {arrowEnd ? <span className="text-center">{children}</span> : children}
      {arrowEnd ? <span className="justify-self-end">{arrow}</span> : null}
    </button>
  );
}

export function StaffFaces({ size = "md" }: { size?: "sm" | "md" }) {
  const frame = size === "sm" ? "size-9" : "size-12";
  return (
    <div className="flex -space-x-3">
      <img src={staffA} alt="Ease & Co. adviser" className={`${frame} rounded-full object-cover ring-2 ring-white`} />
      <img src={staffB} alt="Ease & Co. adviser" className={`${frame} rounded-full object-cover ring-2 ring-white`} />
    </div>
  );
}

const CALL_DAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];
const CALL_TIMES = ["09:30", "11:00", "14:00", "15:30", "16:30"];

export function BookCallModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [day, setDay] = useState(18);
  const [time, setTime] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000729]/50 px-4 py-8" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-call-title"
        className="rise-in grid max-h-[90vh] w-full max-w-4xl overflow-auto rounded-[28px] bg-white shadow-2xl md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"
      >
        <div className="border-[#e4eeea] p-6 md:border-r">
          <StaffFaces />
          <h2 id="book-call-title" className="mt-5 text-3xl font-bold leading-tight text-[#010030]">
            Your cover.
            <span className="block">Let’s talk.</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#625f73]">
            A short demo chat about Willow Bakery’s quote. Nothing is booked and no adviser is contacted.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-[#23203a]">
            <li>20 minutes, no commitment</li>
            <li>Videocall, prototype only</li>
            <li>With the Ease & Co. team</li>
          </ul>
        </div>
        <div className="relative p-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full border border-[#e4eeea] text-[#625f73]"
          >
            ×
          </button>
          <p className="pr-10 text-lg font-bold text-[#010030]">Choose your time.</p>
          <p className="mt-4 text-sm font-semibold text-[#23203a]">December 2026</p>
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-[#625f73]">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => (
              <span key={label}>{label}</span>
            ))}
            <span />
            {CALL_DAYS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setDay(value)}
                className={`mx-auto flex size-8 items-center justify-center rounded-full text-sm ${
                  value === day ? "bg-[#000729] text-white" : "text-[#010030] hover:bg-[#e6f7f2]"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {CALL_TIMES.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTime(slot)}
                className={`rounded-2xl border px-3 py-2 text-sm font-semibold ${
                  time === slot ? "border-[#00b37d] bg-[#d9f4ec] text-[#006b4b]" : "border-[#e4eeea] text-[#23203a]"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-xs text-[#625f73]">
              {sent
                ? `Prototype only. No call is booked for ${day} December at ${time}.`
                : "Choose a time to continue."}
            </p>
            <ArrowButton
              tone="mint"
              disabled={!time}
              onClick={() => setSent(true)}
            >
              Continue
            </ArrowButton>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SiteFooter({
  furthest,
  onStep,
  onBookCall,
}: {
  furthest: Step;
  onStep: (step: Step) => void;
  onBookCall: () => void;
}) {
  return (
    <footer className="mt-auto bg-transparent">
      <div className="grid w-full gap-6 px-2 pt-8 pb-8 sm:gap-10 sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:px-[84px]">
        <div>
          <h2 className="max-w-lg text-xl font-bold leading-snug text-[#010030] sm:text-3xl sm:leading-tight">
            Cover for the shop, the oven, and the customer.
            <span className="mt-1 block">Written in plain English, around your bakery.</span>
          </h2>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ArrowButton tone="mint" onClick={onBookCall}>
              Book a call
            </ArrowButton>
            <ArrowButton tone="outline" onClick={() => onStep(1)}>
              Back to the start
            </ArrowButton>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 text-sm">
          <div>
            <p className="font-bold text-[#010030]">Explore</p>
            <ul className="mt-3 space-y-2">
              {STEPS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={item.id > furthest}
                    onClick={() => onStep(item.id)}
                    className="text-[#625f73] hover:text-[#00a171] disabled:cursor-default disabled:opacity-40"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-bold text-[#010030]">Legal</p>
            <ul className="mt-3 space-y-2 text-[#625f73]">
              <li>Prototype only</li>
              <li>No real policy</li>
              <li>No real payment</li>
              <li>Demo details only</li>
            </ul>
            <div className="mt-6">
              <StaffFaces />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-[#00010a] text-[#f7fdfb] sm:fixed sm:inset-x-0 sm:bottom-0 sm:z-30">
        <div className="flex w-full flex-col gap-3 px-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-[84px]">
          <p className="text-xs font-semibold tracking-[0.14em]">EASE & CO. / INDEPENDENT BUSINESS INSURANCE</p>
          <p className="text-sm text-[#d9f4ec]">Prototype only · No real policy or payment</p>
        </div>
      </div>
      <div className="hidden h-[52px] sm:block" aria-hidden />
    </footer>
  );
}

export function SignInDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000729]/40 px-4" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-in-title"
        className="rise-in w-full max-w-md rounded-3xl bg-[#f7fdfb] p-6 shadow-xl"
      >
        <h2 id="sign-in-title" className="text-2xl font-bold text-[#010030]">
          Sign in
        </h2>
        <p className="mt-2 text-sm text-[#625f73]">
          Prototype only. Nothing is sent and no account is created.
        </p>
        <form
          className="mt-5 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            onClose();
          }}
        >
          <label className="block text-sm font-bold text-[#23203a]">
            Email
            <input
              type="email"
              defaultValue="baker@easeandco.example"
              className="mt-1 w-full rounded-2xl border border-[#d9f4ec] bg-white px-4 py-3 font-medium"
            />
          </label>
          <label className="block text-sm font-bold text-[#23203a]">
            Password
            <input
              type="password"
              defaultValue="demo-only"
              className="mt-1 w-full rounded-2xl border border-[#d9f4ec] bg-white px-4 py-3 font-medium"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-full bg-[#000729] px-5 py-2 text-sm font-bold text-white">
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
