import React, { useEffect, useRef } from "react";
import { FiCheck, FiLock } from "react-icons/fi";
import "./calculator.css";

export function CalculatorHeader({ title, hint, children }) {
  return (
    <header className="calculator-header flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-neutral-600">{hint}</p>
      </div>
      {children}
    </header>
  );
}

export function QuoteSteps({ steps, current, maxStep, onSelect, priceReady }) {
  const bar = useRef(null);
  const active = useRef(null);
  useEffect(() => {
    const row = bar.current;
    const button = active.current;
    if (!button) return;
    const left = button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2;
    row.scrollLeft = Math.max(0, left);
  }, [current]);

  return (
    <nav ref={bar} aria-label="Quote steps"
      className="relative flex gap-1 overflow-x-auto border border-neutral-200 bg-white p-1.5">
      {steps.map(({ num, label, done, final }) => {
        const selected = current === num;
        const locked = final ? !priceReady : num > maxStep;
        return (
          <button key={num} type="button" disabled={locked}
            aria-current={selected ? "step" : undefined}
            ref={selected ? active : null}
            onClick={() => onSelect(num)}
            className={`inline-flex min-h-11 grow shrink-0 items-center justify-center gap-2 px-3 text-sm font-semibold focus-visible:outline-offset-[-3px] ${selected
              ? "bg-[#255d50] text-white"
              : locked ? "text-neutral-500 cursor-not-allowed"
              : "text-[#255d50] hover:bg-[#edf4f1] cursor-pointer"}`}>
            {locked ? <FiLock aria-hidden="true" /> : done && !selected ? <FiCheck aria-label="Completed" /> :
              <span className="grid size-5 place-items-center rounded-full border border-current text-xs">{num}</span>}
            {label}
          </button>
        );
      })}
    </nav>
  );
}

export function MobileQuoteBar({ target, total, children }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-neutral-200 bg-white px-4 py-2 lg:hidden">
      <div>
        <p className="text-lg font-semibold tabular-nums text-[#255d50]">{total}</p>
        {children}
      </div>
      <a href={target} className="inline-flex min-h-11 shrink-0 items-center bg-[#255d50] px-4 text-sm font-semibold text-white hover:bg-[#183f35]">
        Review quote
      </a>
    </div>
  );
}
