import { FIXTURE, QUESTIONS, formatTurnover, type Answers } from "./model";

const fieldClass =
  "mt-1 w-full rounded-2xl border border-[#cfdfda] bg-white px-4 py-3 text-base text-[#010030] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b4b]";

function Choice({
  selected,
  label,
  onSelect,
}: {
  selected: boolean;
  label: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b4b] ${
        selected ? "border-[#00b37d] bg-[#d9f4ec] text-[#006b4b]" : "border-[#e4eeea] bg-white text-[#23203a]"
      }`}
    >
      <span>{label}</span>
      <span className="shrink-0 text-xs font-bold tracking-wide">{selected ? "Selected" : "Choose"}</span>
    </button>
  );
}

export function QuestionsScreen({
  index,
  fromSummary,
  answers,
  onChange,
  onBack,
  onNext,
}: {
  index: number;
  fromSummary: boolean;
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const question = QUESTIONS[index];
  return (
    <form
      className="w-full"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <p className="text-xs font-bold tracking-[0.14em] text-[#00a171]">
        QUESTION {index + 1} OF {QUESTIONS.length}
      </p>
      <h1 className="mt-2 text-2xl font-bold text-[#010030] sm:text-3xl">{question.title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#625f73]">{question.hint}</p>
      <div className="mt-6 flex flex-col gap-3">
        {question.id === "activity" ? (
          <>
            <Choice selected={answers.activity === FIXTURE.activity} label={FIXTURE.activity} onSelect={() => onChange({ activity: FIXTURE.activity })} />
            <Choice
              selected={answers.activity === "Wholesale bakery supplying other shops"}
              label="Wholesale bakery supplying other shops"
              onSelect={() => onChange({ activity: "Wholesale bakery supplying other shops" })}
            />
          </>
        ) : null}
        {question.id === "premises" ? (
          <>
            <Choice selected={answers.premises === FIXTURE.premises} label={FIXTURE.premises} onSelect={() => onChange({ premises: FIXTURE.premises })} />
            <Choice
              selected={answers.premises === "A market stall, with equipment taken home at night"}
              label="A market stall, with equipment taken home at night"
              onSelect={() => onChange({ premises: "A market stall, with equipment taken home at night" })}
            />
          </>
        ) : null}
        {question.id === "addressLine" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#23203a] sm:col-span-2">
              Street
              <input className={fieldClass} value={answers.addressLine} onChange={(event) => onChange({ addressLine: event.target.value })} autoComplete="street-address" />
            </label>
            <label className="text-sm font-semibold text-[#23203a]">
              City
              <input className={fieldClass} value={answers.city} onChange={(event) => onChange({ city: event.target.value })} autoComplete="address-level2" />
            </label>
            <label className="text-sm font-semibold text-[#23203a]">
              Postcode
              <input className={fieldClass} value={answers.postcode} onChange={(event) => onChange({ postcode: event.target.value })} autoComplete="postal-code" />
            </label>
          </div>
        ) : null}
        {question.id === "contactName" ? (
          <div className="grid gap-3">
            <label className="text-sm font-semibold text-[#23203a]">
              Name
              <input className={fieldClass} value={answers.contactName} onChange={(event) => onChange({ contactName: event.target.value })} autoComplete="name" />
            </label>
            <label className="text-sm font-semibold text-[#23203a]">
              Email
              <input className={fieldClass} type="email" value={answers.email} onChange={(event) => onChange({ email: event.target.value })} autoComplete="email" />
            </label>
          </div>
        ) : null}
        {question.id === "tradingSince" ? (
          <label className="text-sm font-semibold text-[#23203a]">
            Year
            <input className={fieldClass} inputMode="numeric" value={answers.tradingSince} onChange={(event) => onChange({ tradingSince: event.target.value })} />
          </label>
        ) : null}
        {question.id === "turnover" ? (
          <label className="text-sm font-semibold text-[#23203a]">
            Yearly turnover
            <input
              className={fieldClass}
              inputMode="numeric"
              value={answers.turnover}
              onChange={(event) => onChange({ turnover: event.target.value.replace(/[^\d]/g, "") })}
            />
            <span className="mt-2 block text-sm font-medium text-[#625f73]">Shown as {formatTurnover(answers.turnover)} a year.</span>
          </label>
        ) : null}
        {question.id === "employees" ? (
          <label className="text-sm font-semibold text-[#23203a]">
            Employees
            <input
              className={fieldClass}
              inputMode="numeric"
              value={String(answers.employees)}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (event.target.value.trim() === "") onChange({ employees: 0 });
                else if (Number.isFinite(next)) onChange({ employees: next });
              }}
            />
            <span className="mt-2 block text-sm font-medium text-[#625f73]">The first quote uses 2 people, priced at £65 a month.</span>
          </label>
        ) : null}
        {question.id === "claims" ? (
          <>
            <Choice selected={answers.claims === "None"} label="None" onSelect={() => onChange({ claims: "None" })} />
            <Choice
              selected={answers.claims === "One claim in the last 3 years"}
              label="One claim in the last 3 years"
              onSelect={() => onChange({ claims: "One claim in the last 3 years" })}
            />
          </>
        ) : null}
      </div>
      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={index === 0 && !fromSummary}
          className="rounded-full border border-[#000729] px-5 py-3 text-sm font-semibold text-[#000729] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b4b]"
        >
          Back
        </button>
        <button
          type="submit"
          className="rounded-full bg-[#000729] px-5 py-3 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b4b]"
        >
          {fromSummary ? "Save and return" : index === QUESTIONS.length - 1 ? "Review answers" : "Continue"}
        </button>
      </div>
    </form>
  );
}
