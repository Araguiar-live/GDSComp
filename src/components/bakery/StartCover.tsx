import { useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import ellipseCard from "@/assets/bakery/ellipse-card.svg";
import heroEllipse from "@/assets/bakery/hero-ellipse.svg";
import heroRabbit from "@/assets/bakery/hero-rabbit.svg";
import heroSwoosh from "@/assets/bakery/hero-swoosh.svg";
import sparkCard from "@/assets/bakery/spark-card.svg";
import strokeCardA from "@/assets/bakery/stroke-card-a.svg";
import strokeCardB from "@/assets/bakery/stroke-card-b.svg";
import strokeCardC from "@/assets/bakery/stroke-card-c.svg";
import whyDough from "@/assets/bakery/why-dough.png";
import whySpark from "@/assets/bakery/why-spark.svg";
import { FIXTURE, TODAY, formatTurnover, validateEmployeeCount, type Answers } from "./model";
import { ArrowButton, SignInButton, Wordmark } from "./SiteChrome";

type CoverStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

function asStage(value: number | undefined): CoverStage {
  if (value === 1 || value === 2 || value === 3 || value === 4 || value === 5 || value === 6 || value === 7) return value;
  return 0;
}

function sectionEnd(question: number) {
  return asStage(question);
}

function CursorDotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spacing = 18;
    const reach = 220;
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    let dots: { x: number; y: number; hx: number; hy: number }[] = [];
    const pointer = { x: -999, y: -999, tx: -999, ty: -999, active: 0, influence: 0 };

    function layout() {
      const rect = host.getBoundingClientRect();
      if (Math.abs(rect.width - width) < 0.5 && Math.abs(rect.height - height) < 0.5 && dots.length) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const hx = col * spacing;
          const hy = row * spacing;
          dots.push({ x: hx, y: hy, hx, hy });
        }
      }
      paint();
    }

    function paint() {
      pointer.x += (pointer.tx - pointer.x) * 0.2;
      pointer.y += (pointer.ty - pointer.y) * 0.2;
      pointer.influence += ((pointer.active ? 1 : 0) - pointer.influence) * 0.08;
      const influence = pointer.influence;

      ctx.clearRect(0, 0, width, height);
      if (influence > 0.02) {
        const wash = ctx.createRadialGradient(pointer.x, pointer.y, 40, pointer.x, pointer.y, 520);
        wash.addColorStop(0, `rgba(217, 244, 236, ${0.38 * influence})`);
        wash.addColorStop(0.4, `rgba(176, 231, 215, ${0.16 * influence})`);
        wash.addColorStop(0.75, `rgba(217, 244, 236, ${0.05 * influence})`);
        wash.addColorStop(1, "rgba(217, 244, 236, 0)");
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, width, height);
      }

      let moving = influence > 0.02;
      for (const dot of dots) {
        if (!reduce && influence > 0.02) {
          const dx = pointer.x - dot.x;
          const dy = pointer.y - dot.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          if (dist < reach) {
            const pull = (1 - dist / reach) ** 2;
            dot.x += (dx / dist) * pull * 16;
            dot.y += (dy / dist) * pull * 16;
          }
        }
        dot.x += (dot.hx - dot.x) * (reduce ? 1 : 0.028);
        dot.y += (dot.hy - dot.y) * (reduce ? 1 : 0.028);
        if (Math.abs(dot.x - dot.hx) > 0.4 || Math.abs(dot.y - dot.hy) > 0.4) moving = true;

        const homeDist = Math.hypot(pointer.x - dot.hx, pointer.y - dot.hy);
        const near = influence > 0.02 && homeDist < reach ? 1 - homeDist / reach : 0;
        ctx.beginPath();
        ctx.fillStyle = near > 0.35 ? "rgba(176, 231, 215, 0.75)" : "rgba(207, 223, 218, 0.45)";
        ctx.arc(dot.x, dot.y, 0.7 + near * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      return moving;
    }

    function loop() {
      const moving = paint();
      if (moving) frame = window.requestAnimationFrame(loop);
      else running = false;
    }

    function wake() {
      if (running) return;
      running = true;
      frame = window.requestAnimationFrame(loop);
    }

    function onMove(event: PointerEvent) {
      const rect = host.getBoundingClientRect();
      pointer.tx = event.clientX - rect.left;
      pointer.ty = event.clientY - rect.top;
      pointer.active = 1;
      if (pointer.x < -100) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      wake();
    }

    function onLeave() {
      pointer.active = 0;
      wake();
    }

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />;
}

function CoverField({
  label,
  centered = false,
  ...props
}: { label: string; centered?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block text-[13px] font-medium text-[#625f73] ${centered ? "text-center" : ""}`}>
      {label}
      <input
        {...props}
        className={`mt-1.5 w-full rounded-2xl border border-transparent bg-[#f4f5f7] px-4 py-3 text-sm font-medium leading-snug text-[#010030] focus-visible:border-[#006b4b] focus-visible:bg-white sm:mt-2 sm:px-7 sm:py-[26px] sm:text-[15px] ${centered ? "text-center" : ""}`}
      />
    </label>
  );
}

const choiceClass = (selected: boolean) =>
  `flex w-full items-center justify-between gap-3 rounded-2xl border border-transparent px-4 py-3 text-left text-sm font-semibold leading-snug transition duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.99] sm:gap-4 sm:px-7 sm:py-[26px] sm:text-[15px] ${
    selected
      ? "bg-[#d9f4ec] text-[#006b4b]"
      : "bg-[#f4f5f7] text-[#010030] hover:bg-[#e7eeeb] [&>span:last-child]:text-[#625f73]"
  }`;

export function StartCover({
  answers,
  fromSummary,
  startStage,
  onAnswer,
  onContinue,
  onBack,
  onSignIn,
  onNotes,
  onReset,
}: {
  answers: Answers;
  fromSummary: boolean;
  startStage: CoverStage;
  onAnswer: (patch: Partial<Answers>) => void;
  onContinue: () => void;
  onBack: () => void;
  onSignIn: () => void;
  onNotes: () => void;
  onReset: () => void;
}) {
  const [stage, setStage] = useState<CoverStage>(asStage(startStage));
  const [employeeDraft, setEmployeeDraft] = useState(String(answers.employees));
  const [employeeError, setEmployeeError] = useState<string | null>(null);
  const stepPanel = useRef<HTMLElement>(null);
  const skipStepScroll = useRef(true);
  useEffect(() => {
    setStage(asStage(startStage));
  }, [startStage]);
  useEffect(() => {
    setEmployeeDraft(String(answers.employees));
    setEmployeeError(null);
  }, [answers.employees, startStage]);
  const step = asStage(stage);
  useEffect(() => {
    if (skipStepScroll.current) {
      skipStepScroll.current = false;
      return;
    }
    stepPanel.current?.scrollIntoView({ block: "start", behavior: "auto" });
  }, [step]);
  const sections = [
    {
      title: "What does the bakery do?",
      hint: `This is the first quoting question. You are a visitor: no account and no saved quote. Today is ${TODAY}.`,
    },
    {
      title: "Where does the bakery work?",
      hint: "Tell us about the shop and where the equipment stays.",
    },
    {
      title: "What is the business address?",
      hint: "Use the shop address, not a home address.",
    },
    {
      title: "Who should we contact?",
      hint: "A name and email are enough for this demo.",
    },
    {
      title: "When did the bakery start trading?",
      hint: "The year the business began.",
    },
    {
      title: "What is the annual turnover?",
      hint: "A yearly figure, before costs.",
    },
    {
      title: "How many people work for the bakery?",
      hint: "Count the people on the payroll, including the owner if they take a wage. Start with 2.",
    },
    {
      title: "Any insurance claims in the last 3 years?",
      hint: "Claims on a business policy, not a personal one.",
    },
  ] as const;
  const sectionStart = fromSummary ? asStage(startStage) : 0;
  const sectionFinish = fromSummary ? sectionEnd(startStage) : 7;
  function confirm() {
    if (step === 2 && answers.postcode !== FIXTURE.postcode) return;
    if (step === 6) {
      const parsed = validateEmployeeCount(employeeDraft);
      if (!parsed.ok) {
        setEmployeeError(parsed.error);
        return;
      }
      setEmployeeError(null);
      onAnswer({ employees: parsed.value });
    }
    if (step < sectionFinish) setStage(asStage(step + 1));
    else onContinue();
  }
  function back() {
    if (step > sectionStart) setStage(asStage(step - 1));
    else if (fromSummary) onBack();
  }
  return (
    <div className="flex flex-col items-center">
        {fromSummary ? null : (
        <div className="flex w-full flex-col sm:h-[calc(100svh-52px)] [@media(max-height:900px)]:h-auto">
        <section className="relative w-full shrink-0 overflow-hidden bg-[#d9f4ec] sm:px-10 sm:py-8 lg:px-[84px] lg:py-8 [@media(max-height:900px)]:py-4">
        <div className="relative px-4 pt-4 pb-5 sm:hidden">
          <img src={heroEllipse} alt="" width={237} height={237} className="pointer-events-none absolute -left-16 top-16 max-w-none opacity-70" />
          <div className="relative flex items-center justify-between gap-3">
            <Wordmark small />
            <SignInButton onClick={onSignIn} />
          </div>
          <div className="relative mt-5 flex items-end gap-4">
            <div className="relative z-10 min-w-0 flex-1">
              <p className="text-sm font-bold leading-none text-black">Feel at ease...</p>
              <h1 className="mt-2 text-[1.65rem] font-bold leading-[1.08] text-black">Bakery cover, without the broker runaround.</h1>
              <p className="mt-2 text-sm font-medium leading-snug text-[#000729]">
                We explain what your cover does in plain English, help you choose useful limits, and keep dense legalese out of the way.
              </p>
            </div>
            <div className="relative w-[6.75rem] shrink-0">
              <img src={heroSwoosh} alt="" width={874} height={227} className="pointer-events-none absolute -top-4 right-0 w-full" />
              <img src={heroRabbit} alt="" width={365} height={345} className="relative z-10 block h-auto w-full" />
            </div>
          </div>
        </div>
            <div className="relative hidden w-full flex-col gap-8 sm:flex lg:gap-10">
            <img src={heroEllipse} alt="" width={237} height={237} className="pointer-events-none absolute -left-[89px] top-[145px] max-w-none" />
            <div className="flex w-full flex-wrap items-center justify-between gap-4">
              <Wordmark />
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={onNotes} className="rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-[#000729]">
                  Replay & notes
                </button>
                <button type="button" onClick={onReset} className="rounded-full px-4 py-2 text-sm font-semibold text-[#006b4b]">
                  Reset
                </button>
                <SignInButton onClick={onSignIn} />
              </div>
            </div>
            <div className="relative flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between [@media(max-height:900px)]:gap-4">
              <div className="relative z-10 flex max-w-[789px] flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <p className="text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-none text-black">Feel at ease...</p>
                  <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-none text-black">
                    Bakery cover, without the broker runaround.
                  </h1>
                </div>
                <p className="max-w-[783px] text-lg font-medium leading-snug text-[#000729] sm:text-2xl sm:leading-[1.15]">
                  We explain what your cover does in plain English, help you choose useful limits, and keep dense legalese out of the way.
                </p>
              </div>
              <div className="relative z-0 mx-auto shrink-0 lg:mx-0">
                <img src={heroSwoosh} alt="" width={903} height={261} className="pointer-events-none absolute top-2 right-[70%] hidden max-w-none lg:block" />
                <img src={heroRabbit} alt="" width={375} height={347} className="relative z-10 block max-w-full [@media(max-height:900px)]:max-h-44 [@media(max-height:900px)]:w-auto" />
              </div>
            </div>
          </div>
        </section>

      <section className="why-pick relative isolate hidden min-h-0 w-full flex-1 flex-col bg-white px-2 pt-4 pb-6 sm:flex sm:px-10 sm:pt-4 sm:pb-4 lg:px-[84px]">
        <CursorDotField />
        <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col">
          <div className="relative min-h-[300px] w-full flex-1 overflow-hidden rounded-3xl">
            <img
              src={whyDough}
              alt="Hands kneading dough on a floured bench"
              className="pointer-events-none absolute inset-0 h-full w-full max-w-none object-cover object-[center_42%]"
            />
            <div className="relative m-3 sm:absolute sm:top-6 sm:left-6 sm:m-0">
              <div className="relative flex items-center gap-3 rounded-[20px] bg-white/30 px-5 py-4 font-sans shadow-[0_4px_4px_rgba(0,0,0,0.05)] backdrop-blur-[12px] sm:px-6 sm:py-5">
                <h2 className="text-2xl font-semibold leading-tight text-[#010030] sm:text-3xl">Why Pick Ease & Co.</h2>
                <img src={whySpark} alt="" width={97} height={59} className="pointer-events-none hidden shrink-0 rotate-[24deg] sm:block" />
              </div>
            </div>
            <p className="absolute bottom-6 left-6 max-w-[30rem] bg-white/[0.03] pb-1 text-left font-sans text-[1.4rem] font-bold leading-[1.1] text-black sm:bottom-8 sm:max-w-[35rem] sm:text-[1.87rem]">
              Small businesses shape the culture and everyday character of our neighbourhoods, and we want to help keep them standing.
            </p>
          </div>
        </div>
      </section>
        </div>
        )}

      <section ref={stepPanel} className="relative isolate flex w-full scroll-mt-6 flex-col items-center gap-4 overflow-hidden rounded-b-[32px] bg-white px-2 pt-6 pb-8 shadow-[0_18px_50px_rgba(0,7,41,0.07)] sm:scroll-mb-20 sm:gap-9 sm:px-10 sm:pt-10 sm:pb-16 lg:px-[84px]">
        <CursorDotField />
        <div className="relative z-10 flex w-full items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#625f73]">
            <span className="size-1.5 rounded-full bg-[#00b37d]" aria-hidden />
            {String(step + 1).padStart(2, "0")}/08
          </p>
          <button type="button" onClick={onNotes} className="rounded-full px-3 py-1 text-sm font-semibold text-[#006b4b]">
            Replay & notes
          </button>
        </div>
        <div className="grid w-full items-stretch gap-3 sm:gap-8 lg:grid-cols-2">
          <div className="order-2 flex flex-col gap-3 sm:gap-8 lg:order-1">
            <article className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-[#cfdfda] bg-[#b0e7d7] p-4 transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(0,7,41,0.08)] active:translate-y-0 sm:min-h-[250px] sm:p-8">
              <img src={strokeCardA} alt="" width={472} height={185} className="pointer-events-none absolute -left-8 top-24 hidden sm:block" />
              <img src={strokeCardB} alt="" width={472} height={185} className="pointer-events-none absolute -left-6 top-20 hidden opacity-70 sm:block" />
              <div className="relative z-10 flex flex-col gap-3">
                <h3 className="text-xl font-semibold leading-7 text-[#010030] sm:text-2xl sm:leading-8">This is what the people say</h3>
                <p className="text-base font-medium leading-snug text-[#000520] sm:text-2xl sm:leading-[1.1]">
                  <strong className="font-bold">£5.74 billion </strong>
                  UK bakery market value, with over 4.5 billion units sold annually (over 13 million loaves and packs a day), according to the Federation of Bakers.
                </p>
              </div>
            </article>
            <article className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-[#cfdfda] bg-[#e6f7f2] p-4 transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(0,7,41,0.08)] active:translate-y-0 sm:min-h-[250px] sm:p-8">
              <img src={ellipseCard} alt="" width={237} height={237} className="pointer-events-none absolute -left-16 -top-16 hidden sm:block" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 overflow-hidden sm:hidden [mask-image:linear-gradient(to_top,#000_15%,transparent)]">
                <img src={strokeCardC} alt="" width={465} height={177} className="absolute right-[-11rem] -top-16 max-w-none -rotate-[16deg] opacity-70" />
              </div>
              <img src={strokeCardC} alt="" width={465} height={177} className="pointer-events-none absolute -right-10 top-4 hidden -rotate-[41deg] sm:block" />
              <img src={sparkCard} alt="" width={97} height={59} className="pointer-events-none absolute top-3 right-2 hidden rotate-[26deg] sm:block" />
              <div className="relative z-10 flex flex-col gap-3 pb-8 sm:pb-0">
                <h3 className="text-xl font-semibold leading-7 text-[#010025] sm:text-2xl sm:leading-8">SME Reports</h3>
                <p className="text-base font-medium leading-snug text-[#001847] sm:text-2xl sm:leading-[1.1]">
                  <strong className="font-bold">Two-thirds of UK SMEs </strong>
                  say they wouldn&apos;t survive longer than three months if a critical equipment breakdown stopped them trading, and <strong className="font-bold">26% </strong>
                  wouldn&apos;t survive past a month.
                </p>
              </div>
            </article>
          </div>
          <div className="sheen order-1 flex flex-col gap-5 rounded-3xl border border-[#e4eeea] bg-white p-4 shadow-[0_18px_50px_rgba(0,7,41,0.07)] sm:min-h-[532px] sm:gap-8 sm:p-8 lg:order-2">
            <div key={step} className="cover-step flex flex-1 flex-col">
              <h2 className="text-xl font-bold leading-tight text-[#23203a] sm:text-2xl">{sections[step].title}</h2>
              <p className="mt-2 text-[13px] leading-snug text-[#625f73] sm:mt-3 sm:text-sm sm:leading-relaxed">{sections[step].hint}</p>
              <div className="mt-5 flex flex-1 flex-col justify-center gap-3 sm:mt-8 sm:gap-4">
                {step === 0
                  ? [FIXTURE.activity, "Wholesale bakery supplying other shops"].map((option) => {
                      const selected = answers.activity === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onAnswer({ activity: option })}
                          className={choiceClass(selected)}
                        >
                          <span>{option}</span>
                          <span className="shrink-0 text-xs font-bold">{selected ? "Selected" : "Choose"}</span>
                        </button>
                      );
                    })
                  : null}
                {step === 1
                  ? [FIXTURE.premises, "A market stall, with equipment taken home at night"].map((option) => {
                      const selected = answers.premises === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onAnswer({ premises: option })}
                          className={choiceClass(selected)}
                        >
                          <span>{option}</span>
                          <span className="shrink-0 text-xs font-bold">{selected ? "Selected" : "Choose"}</span>
                        </button>
                      );
                    })
                  : null}
                {step === 2 ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <CoverField
                        label="Street"
                        value={answers.addressLine}
                        onChange={(event) => onAnswer({ addressLine: event.target.value })}
                        autoComplete="street-address"
                      />
                    </div>
                    <CoverField label="City" value={answers.city} onChange={(event) => onAnswer({ city: event.target.value })} autoComplete="address-level2" />
                    <div>
                      <CoverField
                        label="Postcode"
                        value={answers.postcode}
                        aria-invalid={answers.postcode !== FIXTURE.postcode || undefined}
                        aria-describedby={answers.postcode !== FIXTURE.postcode ? "cover-postcode-error" : undefined}
                        onChange={(event) => onAnswer({ postcode: event.target.value })}
                        autoComplete="postal-code"
                      />
                      {answers.postcode !== FIXTURE.postcode ? (
                        <p id="cover-postcode-error" className="mt-2 text-sm font-semibold text-[#010030]" role="alert">
                          Error: This demo keeps the original postcode, BS1 4QA.
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}
                {step === 3 ? (
                  <div className="grid flex-1 content-center gap-4 sm:grid-cols-2">
                    <CoverField
                      label="Name"
                      value={answers.contactName}
                      onChange={(event) => onAnswer({ contactName: event.target.value })}
                      autoComplete="name"
                    />
                    <CoverField
                      label="Email"
                      type="email"
                      value={answers.email}
                      onChange={(event) => onAnswer({ email: event.target.value })}
                      autoComplete="email"
                    />
                  </div>
                ) : null}
                {step === 4 ? (
                  <CoverField
                    centered
                    label="Year"
                    inputMode="numeric"
                    value={answers.tradingSince}
                    onChange={(event) => onAnswer({ tradingSince: event.target.value })}
                  />
                ) : null}
                {step === 5 ? (
                  <div className="flex flex-1 flex-col justify-center">
                    <CoverField
                      label="Yearly turnover"
                      inputMode="numeric"
                      value={answers.turnover}
                      onChange={(event) => onAnswer({ turnover: event.target.value.replace(/[^\d]/g, "") })}
                    />
                    <p className="mt-2 text-sm font-medium text-[#625f73]">Shown as {formatTurnover(answers.turnover)} a year.</p>
                  </div>
                ) : null}
                {step === 6 ? (
                  <div>
                    <CoverField
                      label="Employees"
                      inputMode="decimal"
                      aria-invalid={employeeError ? true : undefined}
                      aria-describedby={employeeError ? "cover-employee-error" : "cover-employee-hint"}
                      value={employeeDraft}
                      onChange={(event) => {
                        setEmployeeDraft(event.target.value);
                        setEmployeeError(null);
                      }}
                    />
                    <p id="cover-employee-hint" className="mt-2 text-[13px] font-medium leading-snug text-[#625f73] sm:text-sm">
                      The first quote uses 2 people, priced at £65 a month. Four people is £82 a month.
                    </p>
                    {employeeError ? (
                      <p id="cover-employee-error" className="mt-2 text-sm font-semibold text-[#010030]" role="alert">
                        Error: {employeeError}
                      </p>
                    ) : null}
                  </div>
                ) : null}
                {step === 7
                  ? ["None", "One claim in the last 3 years"].map((option) => {
                      const selected = answers.claims === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onAnswer({ claims: option as Answers["claims"] })}
                          className={choiceClass(selected)}
                        >
                          <span>{option}</span>
                          <span className="shrink-0 text-xs font-bold">{selected ? "Selected" : "Choose"}</span>
                        </button>
                      );
                    })
                  : null}
              </div>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-4">
              <ArrowButton
                type="button"
                onClick={confirm}
                className="!gap-4 !py-3 !pl-3 !pr-8 !text-[15.4px] [&>span]:!size-[35.2px] [&_svg]:h-[15.4px] [&_svg]:w-[15.4px]"
              >
                {step === sectionFinish ? (fromSummary ? "Save and return" : "Review answers") : "Confirm"}
              </ArrowButton>
              {step > sectionStart ? (
                <button type="button" onClick={back} className="px-4 py-3 text-[15.4px] font-semibold text-[#625f73]">
                  Back
                </button>
              ) : fromSummary ? (
                <button type="button" onClick={onBack} className="px-4 py-3 text-[15.4px] font-semibold text-[#625f73]">
                  Back to your answers
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
