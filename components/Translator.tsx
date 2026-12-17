"use client";

import { useRef, useState } from "react";

type Direction = "en-es" | "es-en";
type Style = "natural" | "casual" | "accurate";

const STYLES: { id: Style; label: string }[] = [
  { id: "natural", label: "Natural" },
  { id: "casual", label: "Casual" },
  { id: "accurate", label: "Accurate" },
];

const LABELS: Record<Direction, { from: string; to: string; fromHint: string; toHint: string }> = {
  "en-es": {
    from: "🇬🇧 English (UK)",
    to: "🇪🇸 Spanish (Spain)",
    fromHint: "Type your message",
    toHint: "Natural translation will appear here",
  },
  "es-en": {
    from: "🇪🇸 Spanish (Spain)",
    to: "🇬🇧 English (UK)",
    fromHint: "Escribe tu mensaje",
    toHint: "La traducción aparecerá aquí",
  },
};

export default function Translator() {
  const [direction, setDirection] = useState<Direction>("en-es");
  const [style, setStyle] = useState<Style>("natural");
  const [explain, setExplain] = useState(false);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const lastRequestKey = useRef<string | null>(null);

  const labels = LABELS[direction];

  async function translate() {
    const text = input.trim();
    if (!text || loading) return;

    // Avoid repeat API calls when nothing has changed since the last successful translation.
    const key = JSON.stringify([text, direction, style, explain]);
    if (key === lastRequestKey.current && output) return;

    setLoading(true);
    setError("");
    setCopied(false);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, direction, style, explain }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Translation failed. Please try again.");
      setOutput(data.translation);
      setExplanation(data.explanation || "");
      lastRequestKey.current = key;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function swap() {
    setDirection((d) => (d === "en-es" ? "es-en" : "en-es"));
    if (output) {
      // Carry the translation over as the new source message.
      setInput(output);
    }
    setOutput("");
    setExplanation("");
    setError("");
    lastRequestKey.current = null;
  }

  function clearAll() {
    setInput("");
    setOutput("");
    setExplanation("");
    setError("");
    lastRequestKey.current = null;
  }

  async function copyTranslation() {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      translate();
    }
  }

  return (
    <main className="min-h-dvh bg-neutral-100 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 pb-10 pt-[max(1.5rem,env(safe-area-inset-top))] sm:pt-10">
        <header className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">NaturalTalk</h1>
          <p className="text-sm text-neutral-500">Messages that sound like they were written by a native</p>
        </header>

        {/* Language switcher */}
        <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-sm dark:bg-neutral-900">
          <span className="flex-1 truncate text-center text-sm font-medium">{labels.from}</span>
          <button
            type="button"
            onClick={swap}
            aria-label="Swap languages"
            className="rounded-full bg-blue-500 p-2.5 text-white shadow transition hover:bg-blue-600 active:scale-95"
          >
            <span aria-hidden="true">⇄</span>
          </button>
          <span className="flex-1 truncate text-center text-sm font-medium">{labels.to}</span>
        </div>

        {/* Style and explanation controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Translation style" className="inline-flex rounded-full bg-white p-1 shadow-sm dark:bg-neutral-900">
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={style === s.id}
                onClick={() => setStyle(s.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                  style === s.id ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : "text-neutral-500"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
            <input
              type="checkbox"
              checked={explain}
              onChange={(e) => setExplain(e.target.checked)}
              className="h-4 w-4 accent-blue-500"
            />
            Explain translation
          </label>
        </div>

        {/* Original message */}
        <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-neutral-900">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={labels.fromHint}
            maxLength={2000}
            rows={4}
            className="w-full resize-none bg-transparent text-base leading-relaxed outline-none placeholder:text-neutral-400"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-neutral-400">{input.length}/2000 · Ctrl+Enter to translate</span>
            {input && (
              <button type="button" onClick={clearAll} className="text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200">
                Clear
              </button>
            )}
          </div>
        </section>

        <button
          type="button"
          onClick={translate}
          disabled={loading || !input.trim()}
          className="rounded-2xl bg-blue-500 py-3 font-medium text-white shadow transition hover:bg-blue-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Translating…" : "Translate"}
        </button>

        {/* Translation */}
        <section className="min-h-[7rem] rounded-3xl bg-white p-4 shadow-sm dark:bg-neutral-900" aria-live="polite">
          {loading ? (
            <div className="flex h-full items-center gap-1.5 py-6 text-blue-500" role="status" aria-label="Translating">
              <span className="dot h-2 w-2 rounded-full bg-current" />
              <span className="dot h-2 w-2 rounded-full bg-current [animation-delay:0.15s]" />
              <span className="dot h-2 w-2 rounded-full bg-current [animation-delay:0.3s]" />
            </div>
          ) : error ? (
            <p className="py-2 text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : output ? (
            <>
              <p className="whitespace-pre-wrap text-base leading-relaxed">{output}</p>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={copyTranslation}
                  className="rounded-full bg-neutral-100 px-4 py-1.5 text-sm font-medium transition hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700"
                >
                  {copied ? "Copied ✓" : "Copy translation"}
                </button>
              </div>
            </>
          ) : (
            <p className="py-2 text-base text-neutral-400">{labels.toHint}</p>
          )}
        </section>

        {explain && explanation && !loading && (
          <section className="rounded-3xl border border-blue-100 bg-blue-50 p-4 text-sm leading-relaxed text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
            <p className="mb-1 font-medium">Why this translation</p>
            <p>{explanation}</p>
          </section>
        )}
      </div>
    </main>
  );
}
