"use client";

import Link from "next/link";
import { ArrowLeft, X } from "lucide-react";
import { useEffect, useState } from "react";

const tabs = [
  { id: "game", label: "How the game works" },
  { id: "gm", label: "How to GM" },
  { id: "tips", label: "Useful tips" },
] as const;

type GuideTab = (typeof tabs)[number]["id"];
const warningSeconds = 20;

function SectionHeading({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-semibold text-white sm:text-2xl">{title}</h2>
      {children && (
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">
          {children}
        </p>
      )}
    </div>
  );
}

function GuideSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-[var(--line)] pb-7 last:border-0 last:pb-0">
      <h3 className="mb-3 text-lg font-semibold text-white">{title}</h3>
      {children}
    </section>
  );
}

function GameGuide() {
  return (
    <div className="space-y-8">
      <SectionHeading title="How the game works">
        Catfish is a social deduction game for friends who know one another.
        Everyone plays a fictional character, and the goal is to work out who is
        behind each character without giving your own identity away.
      </SectionHeading>

      <GuideSection title="The basic idea">
        <ol className="grid gap-3 md:grid-cols-3">
          {[
            ["Create a character", "Choose a name, age, occupation, picture, and bio."],
            ["Get to know everyone", "Talk in character and take part in activities."],
            ["Make your guesses", "Privately guess who each character really is."],
          ].map(([title, description], index) => (
            <li
              key={title}
              className="rounded-xl border border-[var(--line)] bg-black/10 p-4"
            >
              <span className="text-xs font-semibold text-[var(--accent)]">
                {index + 1}
              </span>
              <h4 className="mt-1 font-medium text-white">{title}</h4>
              <p className="mt-1 text-sm leading-5 text-[var(--muted)]">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </GuideSection>

      <GuideSection title="Rounds and scoring">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--line)] p-4">
            <h4 className="font-medium text-white">Chat phase</h4>
            <p className="mt-1 text-sm leading-5 text-[var(--muted)]">
              Players talk in character and take part in activities organized by
              the GM.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--line)] p-4">
            <h4 className="font-medium text-white">Vote phase</h4>
            <p className="mt-1 text-sm leading-5 text-[var(--muted)]">
              Players privately guess the real identity behind each character
              and lock each guess for the GM to review.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[var(--line)]">
          <div className="grid grid-cols-[1fr_auto] gap-3 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            <span>Result</span>
            <span>Points</span>
          </div>
          {[
            ["Correct person and correct character", "+3"],
            ["Correct person, wrong character", "+1"],
            ["Incorrect person", "0"],
            ["Chosen as the favorite character", "+3"],
          ].map(([description, points]) => (
            <div
              key={description}
              className="grid grid-cols-[1fr_auto] gap-3 border-t border-[var(--line)] px-4 py-3 text-sm"
            >
              <span className="text-white/80">{description}</span>
              <span className="font-semibold text-white">{points}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm leading-5 text-[var(--muted)]">
          After each round, players receive private feedback on how many guesses
          were fully or partially correct, but not which guesses.
        </p>
        <p className="mt-2 text-sm leading-5 text-[var(--muted)]">
          Points add up across rounds. The final ranking is based on total
          points. Play until the planned final round, or until someone correctly
          identifies everyone.
        </p>
      </GuideSection>

      <GuideSection title="The Decoy (optional)">
        <p className="text-sm leading-6 text-[var(--muted)]">
          The Decoy is a secret, non-competing participant, ideally someone
          other players do not know well. They create a character and join the
          conversations, but choose a favorite character each round instead of
          guessing identities.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-5 text-[var(--muted)] marker:text-[var(--accent)]">
          <li>The favorite character earns bonus points and may receive a reward chosen by the GM.</li>
          <li>
            When the Decoy is revealed, players identify the Decoy&apos;s
            character, not their real identity. A correct guess earns full points.
          </li>
        </ul>
      </GuideSection>
    </div>
  );
}

function GmGuide() {
  return (
    <div className="space-y-8">
      <SectionHeading title="How to GM">
        The platform manages profiles, chats, phases, votes, and scoring. The GM
        organizes the game and keeps the experience moving.
      </SectionHeading>

      <GuideSection title="Before the game">
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--muted)] marker:text-[var(--accent)]">
          <li>Invite players privately and arrange a date and time.</li>
          <li>Ask everyone to prepare a character in advance.</li>
          <li>Consider having a laptop, pen, and paper available.</li>
          <li>Decide the number of rounds, scoring rules, and whether to include a Decoy.</li>
        </ul>
      </GuideSection>

      <GuideSection title="Create the game">
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--muted)] marker:font-semibold marker:text-[var(--accent)]">
          <li>Register or log in and set your display name to <strong className="text-white">Game Master</strong>.</li>
          <li>Choose a unique four-character game code and select <strong className="text-white">Create</strong>.</li>
          <li>Set the scoring, Decoy option, and private-chat permissions.</li>
          <li>Join the game, claim the GM role, and save your profile.</li>
          <li>If using a Decoy, have them join and claim that role before the other players.</li>
        </ol>
        <p className="mt-3 rounded-lg border border-[var(--line)] bg-black/10 p-3 text-sm leading-5 text-[var(--muted)]">
          Keep the phase set to <strong className="text-white">Not started</strong>{" "}
          until everyone has joined.
        </p>
      </GuideSection>

      <GuideSection title="Invite players">
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--muted)] marker:font-semibold marker:text-[var(--accent)]">
          <li>Ask them to visit the website and choose <strong className="text-white">Let&apos;s Go</strong>, not <strong className="text-white">How to Play</strong>.</li>
          <li>They register with an email and password and keep their sign-in details safe.</li>
          <li>They enter their real name and fictional character information.</li>
          <li>They enter the game code and select <strong className="text-white">Join</strong>.</li>
          <li>They upload a character picture and select <strong className="text-white">Save profile</strong>.</li>
        </ol>
        <p className="mt-3 text-sm leading-5 text-[var(--muted)]">
          Players can browse the other fictional characters before the game begins.
        </p>
      </GuideSection>

      <GuideSection title="Use the GM panel">
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--muted)] marker:text-[var(--accent)]">
          <li>Change the current game phase.</li>
          <li>Open or close public and private chats individually or together.</li>
          <li>Enable or disable the creation of new private chats.</li>
          <li>Read conversations and privately message individual players.</li>
          <li>View players&apos; real identities, current-round scores, and total scores.</li>
          <li>Review guesses from different rounds.</li>
        </ul>
        <p className="mt-3 text-sm leading-5 text-[var(--muted)]">
          Players can contact you using <strong className="text-white">Chat with GM</strong>.
          Incoming GM messages open that chat automatically. Players can mention
          characters using <code className="rounded bg-black/20 px-1 text-white">@</code>.
        </p>
      </GuideSection>

      <GuideSection title="Manage votes">
        <p className="text-sm leading-6 text-[var(--muted)]">
          Before opening the Vote phase, explain the scoring rules. Players enter
          guesses and select <strong className="text-white">Lock in</strong> for
          each character. In Vote review, use:
        </p>
        <div className="mt-3 overflow-hidden rounded-xl border border-[var(--line)]">
          {[
            ["Correct", "The identity and character are both right."],
            ["Exists", "The person is right, but the character is wrong."],
            ["None", "The identity is incorrect."],
            ["Unlock", "Allow the player to change their guess."],
          ].map(([label, description]) => (
            <div
              key={label}
              className="grid gap-1 border-b border-[var(--line)] px-4 py-3 last:border-0 sm:grid-cols-[7rem_1fr] sm:gap-3"
            >
              <span className="text-sm font-semibold text-white">{label}</span>
              <span className="text-sm text-[var(--muted)]">{description}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm leading-5 text-[var(--muted)]">
          Review the latest round and evaluate every guess before proceeding.
          There are no negative points, so encourage players to submit all their
          guesses. If a player correctly identifies the Decoy after its existence
          is announced, mark the guess <strong className="text-white">Correct</strong>.
        </p>
      </GuideSection>

      <GuideSection title="Complete a round">
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--muted)] marker:font-semibold marker:text-[var(--accent)]">
          <li><strong className="text-white">Chat phase:</strong> conversations and challenges.</li>
          <li><strong className="text-white">Vote phase:</strong> players submit guesses and the GM reviews them.</li>
          <li><strong className="text-white">Return to Chat:</strong> scores are calculated, private feedback is sent, and a new round begins.</li>
          <li>After the final round, switch directly from Vote phase to <strong className="text-white">Final</strong>.</li>
        </ol>
        <p className="mt-3 text-sm leading-5 text-[var(--muted)]">
          Announce the round rankings, favorite character, and any rewards or
          twists. At the end, use Final to show the overall leaderboard and
          reveal everyone&apos;s identities.
        </p>
      </GuideSection>

      <aside className="rounded-xl border border-[var(--line)] bg-black/10 p-4">
        <h3 className="font-semibold text-white">Remember</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-5 text-[var(--muted)] marker:text-[var(--accent)]">
          <li>Public chat history is cleared when the game phase changes.</li>
          <li>Closing all chats also disables new private-chat creation; re-enable it when needed.</li>
          <li>If a change does not appear on someone&apos;s screen, ask them to refresh.</li>
        </ul>
      </aside>
    </div>
  );
}

function TipsGuide() {
  return (
    <div className="space-y-8">
      <SectionHeading title="Useful tips">
        These are suggestions, not rules. Adjust the pace and activities to suit
        your group.
      </SectionHeading>

      <GuideSection title="General recommendations">
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--muted)] marker:text-[var(--accent)]">
          <li>Start with an anonymous voice call where only the GM speaks, so identities stay hidden.</li>
          <li>Encourage players to stay in character.</li>
          <li>Mix open conversation with individual questions, pair activities, and group challenges.</li>
          <li>Allow about 45-90 seconds for individual answers.</li>
          <li>Encourage players to write down their guesses and results after each round.</li>
          <li>Remind players that sharing guesses publicly may help their opponents.</li>
          <li>Keep the game moving and avoid repetitive conversations.</li>
        </ul>
      </GuideSection>

      <GuideSection title="Example five-round plan">
        <p className="mb-4 text-sm leading-5 text-[var(--muted)]">
          This is one possible format, not a required structure.
        </p>
        <ol className="space-y-3">
          {[
            ["First impressions", "Start with public conversation and introductions. Explain voting, scoring, and the favorite-character reward without revealing who chooses it."],
            ["Private conversations", "Announce rankings using character names. Reveal the lowest-ranked player's real identity, but keep them in the game. Enable private chats."],
            ["The outsider", "Reveal real names without matching them to characters. Announce the Decoy and explain how to identify them."],
            ["Secret mission", "Give the lowest-ranked player a difficult word to work naturally into a conversation."],
            ["Final challenge", "The previous round's winner selects a player by real name. Everyone privately guesses that person's character; confirm only the first correct answer, then complete the final vote."],
          ].map(([title, description], index) => (
            <li
              key={title}
              className="grid gap-1 rounded-xl border border-[var(--line)] p-4 sm:grid-cols-[8rem_1fr] sm:gap-4"
            >
              <span className="text-sm font-semibold text-[var(--accent)]">
                Round {index + 1}: {title}
              </span>
              <span className="text-sm leading-5 text-[var(--muted)]">
                {description}
              </span>
            </li>
          ))}
        </ol>
      </GuideSection>

      <GuideSection title="Rewards and conversation starters">
        <p className="text-sm leading-6 text-[var(--muted)]">
          Besides bonus points, give the favorite character a special advantage.
          For example, privately confirm one of their correct identity guesses.
          If they have none, let them ask three yes-or-no questions about one
          character.
        </p>
        <h4 className="mt-5 font-medium text-white">Questions to get people talking</h4>
        <ul className="mt-2 grid gap-2 text-sm text-[var(--muted)] sm:grid-cols-2">
          <li className="rounded-lg bg-black/10 px-3 py-2">What is your most-used emoji?</li>
          <li className="rounded-lg bg-black/10 px-3 py-2">What is your biggest red flag?</li>
          <li className="rounded-lg bg-black/10 px-3 py-2">What is your most unpopular opinion?</li>
          <li className="rounded-lg bg-black/10 px-3 py-2">Someone texts, “We need to talk.” What do you reply?</li>
          <li className="rounded-lg bg-black/10 px-3 py-2">Who seems most suspicious, and why?</li>
          <li className="rounded-lg bg-black/10 px-3 py-2">What would your autobiography be called?</li>
        </ul>
      </GuideSection>

      <GuideSection title="Activity ideas">
        <div className="overflow-hidden rounded-xl border border-[var(--line)]">
          {[
            ["Two Truths and a Lie", "Players make three claims in character; others identify the lie."],
            ["The Courtroom", "Assign a judge, defendant, lawyer, and witnesses for a ridiculous crime."],
            ["Awkward Speed Dating", "Pair two characters and let others judge their chemistry."],
            ["Sell the Impossible", "Convince others to buy an absurd product."],
            ["Secret Mission", "Privately assign a player a hidden objective."],
            ["Disaster Council", "Give everyone an emergency and have them debate a solution."],
            ["Fake Awards", "Give characters funny awards and request acceptance speeches."],
            ["Emoji Challenge", "Have players explain a situation using only emojis."],
          ].map(([title, description]) => (
            <div
              key={title}
              className="grid gap-1 border-b border-[var(--line)] px-4 py-3 last:border-0 sm:grid-cols-[11rem_1fr] sm:gap-4"
            >
              <span className="text-sm font-medium text-white">{title}</span>
              <span className="text-sm leading-5 text-[var(--muted)]">{description}</span>
            </div>
          ))}
        </div>
      </GuideSection>

      <p className="rounded-xl border border-[var(--line)] bg-black/10 p-4 text-sm leading-6 text-white/80">
        The GM can invent new challenges, rewards, and twists. The platform
        manages the game mechanics; the GM creates the experience.
      </p>
    </div>
  );
}

export default function HowToPlayPage() {
  const [activeTab, setActiveTab] = useState<GuideTab>("game");
  const [showWarning, setShowWarning] = useState(true);
  const [secondsRemaining, setSecondsRemaining] = useState(warningSeconds);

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
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      {showWarning && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--background)] p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="gm-warning-title"
            className="relative w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close warning"
              onClick={() => setShowWarning(false)}
              className="absolute right-3 top-3 grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-[var(--muted)] transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <X size={18} />
            </button>
            <h2 id="gm-warning-title" className="pr-10 text-xl font-semibold text-white">
              This page is for the Game Master
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              If you are not the GM, go back to the main page. The guide will be
              available in {secondsRemaining} seconds.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-medium text-white transition hover:border-[var(--accent)] hover:bg-[#2a0a0a]"
              >
                <ArrowLeft size={15} />
                Back to the main page
              </Link>
              <p aria-live="polite" className="text-xs text-[var(--muted)]">
                Closes in {secondsRemaining}s
              </p>
            </div>
          </section>
        </div>
      )}

      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to the main page
      </Link>

      <header className="mt-7 border-b border-[var(--line)] pb-6">
        <p className="text-sm text-[var(--accent)]">CarFish</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          How to Play
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--muted)] sm:text-base">
          A practical guide for setting up the game, hosting each round, and
          keeping players engaged.
        </p>
      </header>

      <nav
        role="tablist"
        aria-label="How to play sections"
        className="mt-5 flex gap-1 overflow-x-auto border-b border-[var(--line)]"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`guide-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls="guide-panel"
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 cursor-pointer border-b-2 px-4 py-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
              activeTab === tab.id
                ? "border-[var(--accent)] text-white"
                : "border-transparent text-[var(--muted)] hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div
        id="guide-panel"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`guide-tab-${activeTab}`}
        className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/50 sm:p-8"
      >
        {activeTab === "game" ? (
          <GameGuide />
        ) : activeTab === "gm" ? (
          <GmGuide />
        ) : (
          <TipsGuide />
        )}
      </div>
    </main>
  );
}
