import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckoutScreen,
  ConfirmationScreen,
  NotesDrawer,
  ReviewScreen,
  SummaryScreen,
} from "./JourneyScreens";
import {
  initialJourney,
  priceForEmployees,
  quotesMatch,
  validateEmployeeCount,
  type Answers,
  type JourneyState,
  type PaymentDetails,
  type Stage,
} from "./model";
import { Atmosphere } from "./Atmosphere";
import { StartCover } from "./StartCover";
import { BookCallModal, SignInButton, SignInDialog, SiteFooter, StaffFaces, Wordmark } from "./SiteChrome";

const STAGE_LABELS: { id: Stage; label: string }[] = [
  { id: "questions", label: "Questions" },
  { id: "summary", label: "Check" },
  { id: "review", label: "Quote" },
  { id: "checkout", label: "Pay" },
  { id: "confirmation", label: "Cover" },
];

function stageIndex(stage: Stage) {
  if (stage === "generating") return 1;
  return STAGE_LABELS.findIndex((item) => item.id === stage);
}

export function BakeryFlow() {
  const [state, setState] = useState<JourneyState>(initialJourney);
  const [signInOpen, setSignInOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const payLock = useRef(false);

  useEffect(() => {
    const scroller = document.querySelector("[data-bakery-scroll]");
    if (scroller instanceof HTMLElement) scroller.scrollTo({ top: 0, behavior: "auto" });
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [state.stage, state.question]);

  function patch(partial: Partial<JourneyState>) {
    setState((current) => ({ ...current, ...partial }));
  }

  function changeAnswers(partial: Partial<Answers>) {
    setState((current) => ({ ...current, answers: { ...current.answers, ...partial } }));
  }

  function goSummary() {
    patch({ stage: "summary", fromSummary: false });
  }

  function previousQuestion() {
    setState((current) => ({ ...current, stage: "summary", fromSummary: false }));
  }

  const finishGenerate = useCallback(() => {
    setState((current) => {
      if (current.stage !== "summary" && current.stage !== "generating") return current;
      const monthly = priceForEmployees(current.answers.employees);
      if (monthly == null) return { ...current, stage: "summary" };
      const next = { employees: current.answers.employees, monthly };
      const same = quotesMatch(current.savedQuote, next);
      return {
        ...current,
        stage: "review",
        savedQuote: next,
        acceptedQuote: same ? current.acceptedQuote : null,
        priceOutOfDate: false,
        recalcError: false,
        recalculating: false,
        newConfiguration: current.savedQuote?.employees === 2 && next.employees === 4,
        pendingEmployees: null,
        editingEmployees: false,
        employeeInput: String(next.employees),
        employeeError: null,
      };
    });
  }, []);

  useEffect(() => {
    if (!state.recalculating || state.pendingEmployees == null) return;
    const pending = state.pendingEmployees;
    const timer = window.setTimeout(() => {
      setState((current) => {
        if (!current.recalculating || current.pendingEmployees !== pending) return current;
        const monthly = priceForEmployees(pending);
        if (monthly == null) return { ...current, recalculating: false, pendingEmployees: null };
        const next = { employees: pending, monthly };
        const changed = !quotesMatch(current.savedQuote, next);
        return {
          ...current,
          answers: { ...current.answers, employees: pending },
          savedQuote: next,
          acceptedQuote: changed ? null : current.acceptedQuote,
          editingEmployees: false,
          employeeInput: String(pending),
          employeeError: null,
          priceOutOfDate: false,
          recalcError: false,
          recalculating: false,
          newConfiguration: current.savedQuote?.employees === 2 && pending === 4,
          pendingEmployees: null,
        };
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [state.recalculating, state.pendingEmployees]);

  function saveEmployees(raw?: string) {
    setState((current) => {
      const parsed = validateEmployeeCount(raw ?? current.employeeInput);
      if (!parsed.ok) {
        return { ...current, employeeError: parsed.error };
      }
      if (current.recalculating) return current;
      if (current.failNextRecalc) {
        return {
          ...current,
          failNextRecalc: false,
          recalcError: true,
          priceOutOfDate: true,
          pendingEmployees: parsed.value,
          employeeError: null,
          editingEmployees: true,
          employeeInput: String(parsed.value),
        };
      }
      const monthly = priceForEmployees(parsed.value);
      if (monthly == null) return current;
      const next = { employees: parsed.value, monthly };
      if (quotesMatch(current.savedQuote, next)) {
        return {
          ...current,
          editingEmployees: false,
          employeeInput: String(parsed.value),
          employeeError: null,
          recalculating: false,
          pendingEmployees: null,
        };
      }
      return {
        ...current,
        editingEmployees: false,
        employeeInput: String(parsed.value),
        employeeError: null,
        priceOutOfDate: false,
        recalcError: false,
        recalculating: true,
        pendingEmployees: parsed.value,
      };
    });
  }

  function cancelEdit() {
    setState((current) => ({
      ...current,
      editingEmployees: false,
      employeeInput: String(current.savedQuote?.employees ?? current.answers.employees),
      employeeError: null,
      recalcError: false,
      priceOutOfDate: false,
      pendingEmployees: null,
      savedQuote: current.savedQuote,
      acceptedQuote: current.acceptedQuote,
      answers: current.answers,
    }));
  }

  function acceptQuote() {
    setState((current) => {
      if (!current.savedQuote || current.priceOutOfDate || current.recalcError) return current;
      return { ...current, acceptedQuote: current.savedQuote };
    });
  }

  function pay() {
    if (payLock.current) return;
    payLock.current = true;
    setState((current) => {
      if (current.processingPayment || current.purchased || !current.acceptedQuote) {
        payLock.current = false;
        return current;
      }
      return { ...current, processingPayment: true, paymentError: null };
    });
    window.setTimeout(() => {
      setState((current) => {
        if (current.purchased) return current;
        if (current.failNextPayment) {
          payLock.current = false;
          return {
            ...current,
            processingPayment: false,
            purchased: false,
            stage: "checkout",
            failNextPayment: false,
            acceptedQuote: current.acceptedQuote,
            payment: current.payment,
            paymentError: "The test payment was declined. Nothing was charged. You can try the same card again.",
          };
        }
        return { ...current, processingPayment: false, purchased: true, stage: "confirmation", paymentError: null };
      });
    }, 900);
  }

  function reset() {
    payLock.current = false;
    setState(initialJourney());
  }

  const progress = stageIndex(state.stage);
  const onCover = state.stage === "questions";
  const quoteReached = !!state.savedQuote;
  const payReached = quoteReached && quotesMatch(state.acceptedQuote, state.savedQuote) && !state.priceOutOfDate && !state.purchased;
  const footerFurthest = (state.purchased ? 4 : state.savedQuote || state.stage === "review" || state.stage === "checkout" ? 3 : onCover ? 1 : 2) as 1 | 2 | 3 | 4;

  function headerReached(index: number) {
    if (index === 0) return true;
    if (index === 1) return progress >= 1;
    if (index === 2) return quoteReached;
    if (index === 3) return payReached || state.stage === "checkout";
    return state.purchased;
  }

  function onHeaderStep(index: number) {
    if (!headerReached(index)) return;
    if (index === 0) {
      patch({
        stage: "questions",
        question: 0,
        fromSummary: false,
      });
    }
    if (index === 1) patch({ stage: "summary", fromSummary: false });
    if (index === 2) patch({ stage: "review" });
    if (index === 3) patch({ stage: "checkout" });
    if (index === 4) patch({ stage: "confirmation" });
  }

  function onFooterStep(step: 1 | 2 | 3 | 4) {
    if (step === 1) patch({ stage: "questions", question: 0, fromSummary: false });
    if (step === 2) patch({ stage: "questions", question: onCover ? 0 : state.question, fromSummary: false });
    if (step === 3 && state.savedQuote) patch({ stage: "review" });
    if (step === 4 && state.purchased) patch({ stage: "confirmation" });
  }

  return (
    <div className="isolate flex min-h-screen flex-col bg-transparent font-sans text-[#000729] max-sm:h-dvh max-sm:overflow-hidden">
      <div data-bakery-scroll className="flex min-h-0 flex-1 scroll-pt-4 scroll-pb-24 flex-col max-sm:overflow-y-auto sm:scroll-pb-20">
      <Atmosphere />
      <style>{`html{scroll-padding-top:1rem;scroll-padding-bottom:4.5rem}html,body{background-color:#f7fdfb !important;background-image:radial-gradient(rgba(207,223,218,0.45) 0.6px, transparent 0.7px) !important;background-size:22px 22px !important;color:#000729 !important} :focus-visible{outline:2px solid #006b4b;outline-offset:2px} @keyframes cover-step{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}} .cover-step,.rise-in{animation:cover-step 200ms ease-out both} @keyframes bunny-hop{0%,100%{transform:translateY(0) scale(1,1)}15%{transform:translateY(-16px) scale(0.97,1.05)}32%{transform:translateY(0) scale(1.04,0.95)}42%{transform:translateY(0) scale(1,1)}62%{transform:translateY(-10px) scale(0.98,1.03)}78%{transform:translateY(0) scale(1.03,0.96)}} .bunny-hop{animation:bunny-hop 2.2s ease-in-out infinite;transform-origin:50% 100%} @keyframes smoke-drift{0%{transform:translate3d(-8%,-6%,0) scale(1)}45%{transform:translate3d(12%,8%,0) scale(1.12)}75%{transform:translate3d(-6%,10%,0) scale(1.05)}100%{transform:translate3d(-8%,-6%,0) scale(1)}} .smoke-drift{animation:smoke-drift 14s ease-in-out infinite} @keyframes light-sweep{0%{background-position:0% 0%}50%{background-position:100% 100%}100%{background-position:0% 0%}} .bakery-sweep{background-image:linear-gradient(118deg,transparent 18%,rgba(217,244,236,0.28) 40%,rgba(255,255,255,0.34) 50%,rgba(176,231,215,0.22) 62%,transparent 82%);background-size:240% 240%;background-position:0% 0%;animation:light-sweep 16s ease-in-out infinite} @keyframes why-photo{from{transform:translate3d(0,22px,0) scale(1.05)}to{transform:translate3d(0,-22px,0) scale(1)}}@keyframes why-texture{from{transform:translate3d(0,12px,0)}to{transform:translate3d(0,-12px,0)}}@keyframes why-copy{from{transform:translate3d(0,14px,0)}to{transform:none}}@supports (animation-timeline:view()){.why-pick{view-timeline-name:--why-pick;view-timeline-axis:block}.why-photo,.why-texture,.why-copy{animation-timing-function:linear;animation-fill-mode:both;animation-timeline:--why-pick}.why-photo{animation-name:why-photo;animation-range:entry 0% exit 100%}.why-texture{animation-name:why-texture;animation-range:entry 0% exit 100%}.why-copy{animation-name:why-copy;animation-range:entry 0% cover 40%}}@media (prefers-reduced-motion:reduce){.cover-step,.rise-in,.bunny-hop,.bakery-sweep,.why-photo,.why-texture,.why-copy,.smoke-drift{animation:none}.motion-swap{transition:none !important}.why-photo,.why-texture,.why-copy{transform:none}.bakery-sweep{background-position:42% 42%}}`}</style>
      {onCover ? null : (
      <header className="bg-transparent">
        <div className="flex flex-col gap-3 px-2 py-3 sm:px-10 sm:py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center lg:gap-x-4 lg:px-[84px] xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="flex items-center justify-between gap-2 lg:contents">
            <Wordmark small />
            <div className="flex shrink-0 items-center gap-1.5 lg:col-start-3 lg:row-start-1 lg:justify-end lg:gap-2 xl:justify-self-end">
              <button type="button" onClick={() => patch({ notesOpen: true })} className="shrink-0 rounded-full bg-white/80 px-3 py-1.5 text-[13px] font-semibold text-[#000729] sm:px-4 sm:py-2 sm:text-sm">
                Replay & notes
              </button>
              <button type="button" onClick={reset} className="hidden rounded-full px-4 py-2 text-sm font-semibold text-[#006b4b] sm:inline">
                Reset
              </button>
              <SignInButton compact onClick={() => setSignInOpen(true)} />
            </div>
          </div>
          <ol className="mt-1 flex w-full flex-nowrap items-center justify-between lg:col-start-2 lg:row-start-1 lg:mt-0 lg:w-auto lg:justify-center lg:gap-x-2">
            {STAGE_LABELS.map((item, index) => {
              const current = index === progress;
              const done = index < progress;
              const reached = headerReached(index);
              return (
                <li key={item.id} className="flex items-center">
                  {index > 0 ? <span className="hidden h-px w-4 bg-[#e3dfe8] lg:block" aria-hidden /> : null}
                  <button
                    type="button"
                    disabled={!reached}
                    onClick={() => onHeaderStep(index)}
                    aria-current={current ? "step" : undefined}
                    className="flex items-center gap-1 transition duration-200 disabled:cursor-default sm:gap-[7px]"
                  >
                    <span
                      className={`flex size-5 items-center justify-center rounded-lg text-[10px] font-semibold sm:size-[23px] sm:rounded-xl sm:text-[11px] ${
                        current || done ? "bg-[#00a171] text-white" : "bg-[#d9f4ec] text-[#00b37d]"
                      }`}
                    >
                      <span className="sr-only">{done ? "Done" : current ? "Now" : "Later"}</span>
                      {done ? "✓" : index + 1}
                    </span>
                    <span
                      className={`whitespace-nowrap text-[11px] leading-none sm:text-[13px] sm:leading-[17px] ${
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
        </div>
      </header>
      )}
      <main
        className={
          onCover
            ? "w-full flex-1"
            : state.stage === "review" || state.stage === "summary" || state.stage === "checkout" || state.stage === "confirmation"
              ? "mt-8 w-full flex-1 px-2 pb-8 sm:px-10 sm:pb-16 lg:px-[84px]"
              : "w-full flex-1 px-2 py-8 sm:px-10 sm:py-10 lg:px-[84px]"
        }
      >
        <div key={state.stage} className="rise-in">
        {onCover || state.stage === "review" || state.stage === "summary" || state.stage === "checkout" ? null : (
          <p className="mb-6 text-sm text-[#625f73]">7 December 2026 · Visitor · No account · Answers stay in this browser only</p>
        )}
        {onCover ? (
          <StartCover
            answers={state.answers}
            fromSummary={state.fromSummary}
            startStage={state.question >= 1 && state.question <= 7 ? state.question : 0}
            onAnswer={changeAnswers}
            onContinue={goSummary}
            onBack={previousQuestion}
            onSignIn={() => setSignInOpen(true)}
            onNotes={() => patch({ notesOpen: true })}
            onReset={reset}
          />
        ) : null}
        {state.stage === "summary" ? (
          <SummaryScreen
            answers={state.answers}
            onEdit={(question) => patch({ stage: "questions", question, fromSummary: true })}
            onBack={() => patch({ stage: "questions", question: 0, fromSummary: false })}
            onGenerate={finishGenerate}
            onBookCall={() => setCallOpen(true)}
          />
        ) : null}
        {state.stage === "review" ? (
          <ReviewScreen
            state={state}
            onEditInput={(employeeInput) => patch({ employeeInput, employeeError: null })}
            onStartEdit={() =>
              patch({
                editingEmployees: true,
                employeeInput: String(state.savedQuote?.employees ?? state.answers.employees),
                employeeError: null,
              })
            }
            onCancelEdit={cancelEdit}
            onSaveEdit={saveEmployees}
            onAccept={acceptQuote}
            onBookCall={() => setCallOpen(true)}
            onCheckout={() => patch({ stage: "checkout", paymentError: null })}
            onBack={goSummary}
          />
        ) : null}
        {state.stage === "checkout" ? (
          <CheckoutScreen
            state={state}
            onPayment={(payment: Partial<PaymentDetails>) =>
              setState((current) => ({ ...current, payment: { ...current.payment, ...payment } }))
            }
            onPay={pay}
            onBookCall={() => setCallOpen(true)}
            onBack={() => {
              if (!state.processingPayment) patch({ stage: "review" });
            }}
          />
        ) : null}
        {state.stage === "confirmation" && state.acceptedQuote ? (
          <ConfirmationScreen quote={state.acceptedQuote} newConfiguration={state.newConfiguration} onRestart={reset} onBookCall={() => setCallOpen(true)} />
        ) : null}
        </div>
      </main>
      <SiteFooter furthest={footerFurthest} onStep={onFooterStep} onBookCall={() => setCallOpen(true)} />
      </div>
      <div aria-hidden className="pointer-events-none relative z-30 h-[4.75rem] shrink-0 bg-[#00010a] sm:hidden">
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_bottom,rgba(0,1,10,0)_0%,rgba(0,1,10,0.45)_36%,#00010a_68%)]" />
      </div>
      <button
        type="button"
        onClick={() => setCallOpen(true)}
        className="fixed right-2 bottom-2 z-40 inline-flex items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-sm font-semibold text-[#000729] shadow-[0_8px_24px_rgba(0,7,41,0.16)] transition duration-200 ease-out hover:-translate-y-px active:scale-[0.98] sm:right-6 sm:bottom-20"
      >
        <StaffFaces size="sm" /> Book a call
      </button>
      <BookCallModal open={callOpen} onClose={() => setCallOpen(false)} />
      <SignInDialog open={signInOpen} onClose={() => setSignInOpen(false)} />
      <NotesDrawer
        open={state.notesOpen}
        failNextRecalc={state.failNextRecalc}
        failNextPayment={state.failNextPayment}
        onClose={() => patch({ notesOpen: false })}
        onToggleRecalc={() => patch({ failNextRecalc: !state.failNextRecalc })}
        onTogglePayment={() => patch({ failNextPayment: !state.failNextPayment })}
        onReset={reset}
      />
    </div>
  );
}
