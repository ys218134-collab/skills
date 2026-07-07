import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Variant } from "../data/articleContext";
import { articleContext } from "../data/articleContext";
import { PromptChips } from "./PromptChips";
import { ScreenerNudge } from "./ScreenerNudge";
import { ChevronDownIcon, SendIcon } from "./icons";

function InsightsCard() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl bg-cool p-4">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="font-heading text-[13px] font-bold tracking-wide text-navy">
          fuzz insights
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 text-muted transition-transform duration-150 ease-out ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>
      <p className={`mt-2 text-[13px] leading-relaxed text-body ${expanded ? "" : "line-clamp-2"}`}>
        Markets extended gains for a {articleContext.streakSessions}th straight session, adding{" "}
        ₹2 lakh crore in investor wealth even as breadth stayed mixed —{" "}
        {articleContext.breadth.declined} stocks declined against {articleContext.breadth.advanced}{" "}
        advances, with {articleContext.circuits.week52High} names hitting fresh 52-week highs.
      </p>
    </div>
  );
}

interface ChatInputProps {
  variant: Variant;
  draft: string;
  setDraft: (v: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

function ChatInput({ draft, setDraft, onFocus, onBlur, inputRef }: ChatInputProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && draft.trim()) {
      setDraft("");
    }
  };

  return (
    <div className="flex items-center gap-2 rounded-full border border-border bg-cool py-1.5 pl-4 pr-1.5 transition-shadow duration-150 ease-out focus-within:ring-2 focus-within:ring-gold/40">
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={handleKeyDown}
        type="text"
        placeholder="Ask fuzz about this article…"
        className="min-w-0 flex-1 bg-transparent text-[13.5px] text-navy placeholder:text-muted focus:outline-none"
      />
      <button
        type="button"
        disabled={!draft.trim()}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-white transition-colors duration-150 ease-out hover:bg-[#b48453] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <SendIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

interface AskFuzzPanelProps {
  variant: Variant;
}

export function AskFuzzPanel({ variant }: AskFuzzPanelProps) {
  const [tab, setTab] = useState<"ask" | "sources">("ask");
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleChipSelect = (text: string) => {
    setDraft(text);
    inputRef.current?.focus();
  };

  const chipsVisibleC = focused || draft.trim().length > 0;

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-white">
      <div className="flex border-b border-border px-4 pt-3">
        {(["ask", "sources"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-3 pb-2.5 text-[13px] font-medium transition-colors duration-150 ease-out ${
              tab === t
                ? "border-gold text-navy"
                : "border-transparent text-muted hover:text-navy"
            }`}
          >
            {t === "ask" ? "Ask fuzz" : "Sources"}
          </button>
        ))}
      </div>

      {tab === "sources" ? (
        <div className="flex-1 p-4 text-[13px] text-muted">
          Article sources will appear here.
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          <InsightsCard />

          {variant === "A" && <ScreenerNudge variant={variant} kind="card" />}

          {variant === "A" && (
            <div>
              <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                Ask about this article
              </p>
              <PromptChips variant={variant} onSelect={handleChipSelect} />
            </div>
          )}

          {variant !== "A" && (
            <div className="flex flex-1 items-center justify-center text-center text-[13px] text-muted">
              Ask fuzz anything about this article.
            </div>
          )}

          <div className="mt-auto flex flex-col gap-2">
            {variant === "B" && <PromptChips variant={variant} onSelect={handleChipSelect} />}
            {variant === "C" && (
              <div
                className={`flex flex-col gap-2 overflow-hidden transition-all duration-200 ease-out ${
                  chipsVisibleC ? "max-h-60 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <PromptChips variant={variant} onSelect={handleChipSelect} />
              </div>
            )}
            <ChatInput
              variant={variant}
              draft={draft}
              setDraft={setDraft}
              inputRef={inputRef}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
