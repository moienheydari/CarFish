"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const tabs = ["How to game?", "How to GM?", "Usefull Tips"] as const;
const warningSeconds = 10;

export default function HowToPlayPage() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>(tabs[0]);
  const [showWarning, setShowWarning] = useState(true);
  const [secondsRemaining, setSecondsRemaining] = useState(warningSeconds);

  useEffect(() => {
    setShowWarning(true);
    setSecondsRemaining(warningSeconds);
  }, []);

  useEffect(() => {
    if (!showWarning) return;

    const timer = window.setTimeout(() => {
      if (secondsRemaining <= 1) {
        setShowWarning(false);
      } else {
        setSecondsRemaining(secondsRemaining - 1);
      }
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [secondsRemaining, showWarning]);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12">
      {showWarning && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--background)] p-5">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="gm-warning-title"
            className="relative w-full max-w-lg rounded-2xl border border-[var(--accent)] bg-[#2a0a0a] p-6 pr-14 pb-2 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close warning"
              onClick={() => setShowWarning(false)}
              className="absolute right-4 top-3 cursor-pointer rounded-full px-2 text-2xl leading-none text-[var(--muted)] transition hover:text-white"
            >
              &times;
            </button>
            <h1 id="gm-warning-title" className="text-xl font-semibold">
              This page is only reserved for the GM.
            </h1>
            <p className="mt-2 text-[var(--muted)]">
              If you are not the GM, please go back.
            </p>
            <div className="mt-5 flex flex-wrap flex-col items-center gap-4">
              <Link
                href="/"
                className="rounded-full border border-[var(--line)] px-4 py-2 font-semibold transition hover:border-[var(--accent)]"
              >
                Go back
              </Link>
              <p aria-live="polite" className="text-xs text-[var(--muted)]">
                This warning closes in {secondsRemaining} seconds.
              </p>
            </div>
          </section>
        </div>
      )}

      <Link
        onClick={() => {
          setShowWarning(true);
          setSecondsRemaining(warningSeconds);
        }}
        href="/"
        className="inline-flex rounded-full border border-[var(--line)] px-4 py-2 font-semibold transition hover:border-[var(--accent)] hover:bg-[#2a0a0a]"
      >
        &larr; Back
      </Link>
      <h1 className="mt-6 text-4xl font-bold tracking-tight">How to Play</h1>
      <div
        role="tablist"
        aria-label="How to play sections"
        className="mt-8 flex flex-wrap gap-2 border-b border-[var(--line)]"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab}
            id={`tab-${index}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            aria-controls="how-to-play-panel"
            onClick={() => setActiveTab(tab)}
            className={`cursor-pointer border-b-2 px-4 py-3 font-semibold transition ${activeTab === tab
              ? "border-[var(--accent)] text-white"
              : "border-transparent text-[var(--muted)] hover:text-white"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div
        id="how-to-play-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tabs.indexOf(activeTab)}`}
        className="min-h-48 rounded-b-2xl border border-t-0 border-[var(--line)] bg-[var(--panel)] p-6"
      />
    </main>
  );
}
