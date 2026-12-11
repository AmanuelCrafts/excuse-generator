'use client';

import { useEffect, useState } from 'react';
import {
  appendHistory,
  clearAiConfig,
  clearHistory,
  loadFavorites,
  loadHistory,
  saveFavorites,
} from '@/lib/storage';
import { generateTemplateBatch, generateTemplateExcuse } from '@/lib/templateEngine';
import type {
  DeliveryFormat,
  ExcuseLength,
  ExcuseResult,
  GenerateRequest,
  GenerateResponse,
  RecipientStyle,
  RemixAction,
  Scenario,
  Tone,
  Urgency,
} from '@/types/excuse';
import { ControlPanel } from './ControlPanel';
import { ExcuseCard } from './ExcuseCard';
import { SavedDrawer } from './SavedDrawer';

const INITIAL_EXCUSE: ExcuseResult = {
  ...generateTemplateExcuse(
    {
      scenario: 'work',
      tone: 'plausible',
      urgency: 'running_late',
      format: 'text',
      recipient: 'neutral',
      length: 'medium',
    },
    () => 0.35
  ),
  id: 'initial_excuse_seed',
  createdAt: '2026-01-01T00:00:00.000Z',
};

export function ExcuseGeneratorApp() {
  const [scenario, setScenario] = useState<Scenario>('work');
  const [tone, setTone] = useState<Tone>('plausible');
  const [urgency, setUrgency] = useState<Urgency>('running_late');
  const [format, setFormat] = useState<DeliveryFormat>('text');
  const [recipient, setRecipient] = useState<RecipientStyle>('neutral');
  const [length, setLength] = useState<ExcuseLength>('medium');
  const [customContext, setCustomContext] = useState('');
  const [multiOption, setMultiOption] = useState(false);
  const [serverAiAvailable, setServerAiAvailable] = useState(false);

  const [generatedOptions, setGeneratedOptions] = useState<ExcuseResult[]>([INITIAL_EXCUSE]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentTemplateIds, setRecentTemplateIds] = useState<string[]>(
    INITIAL_EXCUSE.templateId ? [INITIAL_EXCUSE.templateId] : []
  );
  const [favorites, setFavorites] = useState<ExcuseResult[]>([]);
  const [history, setHistory] = useState<ExcuseResult[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    clearAiConfig();

    async function hydrateClientState() {
      let available = false;
      try {
        const res = await fetch('/api/generate');
        if (res.ok) {
          const data = (await res.json()) as { aiAvailable?: boolean };
          available = Boolean(data.aiAvailable);
        }
      } catch {
        // Offline or server unavailable; generation falls back to local templates.
      }

      if (!active) return;

      setFavorites(loadFavorites());
      setHistory(loadHistory());
      setServerAiAvailable(available);
    }

    void hydrateClientState();
    return () => {
      active = false;
    };
  }, []);

  const currentExcuse = generatedOptions[selectedIndex] ?? generatedOptions[0] ?? INITIAL_EXCUSE;

  async function runGeneration(overrides?: Partial<GenerateRequest>) {
    setIsLoading(true);
    setErrorMessage(null);

    const payload: GenerateRequest = {
      scenario,
      tone,
      urgency,
      format,
      recipient,
      length,
      customContext: customContext.trim() || undefined,
      count: multiOption ? 3 : 1,
      excludeIds: recentTemplateIds,
      ...overrides,
    };

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'Could not generate excuse.');
      }

      const result = (await response.json()) as GenerateResponse;
      applyGeneratedBatch(result);
    } catch (err) {
      const localFallback = generateTemplateBatch(
        payload,
        Math.random,
        err instanceof Error ? `${err.message} Generated locally instead.` : undefined
      );
      applyGeneratedBatch(localFallback);
      setErrorMessage(null);
    } finally {
      setIsLoading(false);
    }
  }

  function applyGeneratedBatch(batch: GenerateResponse) {
    const all = [batch.primary, ...(batch.alternatives ?? [])];
    setGeneratedOptions(all);
    setSelectedIndex(0);
    setTone(batch.primary.tone);
    setRecipient(batch.primary.recipient);
    setLength(batch.primary.length);

    const newTemplateIds = all
      .map((item) => item.templateId)
      .filter((id): id is string => Boolean(id));

    if (newTemplateIds.length > 0) {
      setRecentTemplateIds((prev) => [...newTemplateIds, ...prev].slice(0, 8));
    }

    const updatedHistory = appendHistory(batch.primary);
    setHistory(updatedHistory);
  }

  function handleUpdateText(nextText: string) {
    setGeneratedOptions((prev) =>
      prev.map((item, idx) => (idx === selectedIndex ? { ...item, text: nextText } : item))
    );
  }

  function handleRemix(remix: RemixAction) {
    void runGeneration({
      remix,
      count: 1,
      previousExcuse: currentExcuse.text,
    });
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setErrorMessage('Clipboard access was blocked by the browser.');
    }
  }

  function handleToggleFavorite(excuse: ExcuseResult) {
    const exists = favorites.some((item) => item.id === excuse.id);
    const next = exists
      ? favorites.filter((item) => item.id !== excuse.id)
      : [excuse, ...favorites];
    setFavorites(next);
    saveFavorites(next);
  }

  function handleRemoveFavorite(id: string) {
    const next = favorites.filter((item) => item.id !== id);
    setFavorites(next);
    saveFavorites(next);
  }

  function handleClearHistory() {
    clearHistory();
    setHistory([]);
  }

  const isCurrentFavorite = favorites.some((item) => item.id === currentExcuse.id);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Nav */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300 bg-gradient-to-b from-amber-100 to-amber-200 text-base shadow-2xs">
              🐣
            </span>
            <span className="text-base font-bold tracking-tight text-zinc-900">
              Excuse Generator
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
            <a href="#studio" className="hover:text-zinc-950 transition-colors">
              Studio
            </a>
            <a href="#how-it-works" className="hover:text-zinc-950 transition-colors">
              How it works
            </a>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="hover:text-zinc-950 transition-colors cursor-pointer"
            >
              Vault ({favorites.length})
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700">
              <span
                className={`h-2 w-2 rounded-full ${
                  serverAiAvailable ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              {serverAiAvailable ? 'AI Online' : 'AI Offline'}
            </span>

            <a
              href="#studio"
              className="btn-glossy-dark rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all"
            >
              Open Studio
            </a>
          </div>
        </div>
      </header>

      {/* Framed Main Canvas */}
      <main className="mx-auto w-full max-w-6xl flex-1 border-x border-zinc-200/75">
        {/* Hero Section */}
        <section className="relative px-4 pt-8 pb-12 sm:px-8 sm:pt-12 sm:pb-14 border-b border-zinc-200/75 text-center">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400 mb-8">
            <span>[ AI Excuse Studio ]</span>
            <span>[ 8 Scenarios · 5 Formats ]</span>
          </div>

          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-2 py-1 shadow-xs mb-7">
            <span className="pill-highlight-amber inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold">
              <span aria-hidden="true">🔒</span> Zero-panic mode
            </span>
            <span className="inline-flex items-center gap-1.5 pr-2 text-xs font-medium text-zinc-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {serverAiAvailable
                ? 'AI-powered excuse generation'
                : 'AI temporarily offline · Local suggestions available'}
              <span className="text-amber-500 font-bold" aria-hidden="true">
                →
              </span>
            </span>
          </div>

          <h1 className="mx-auto max-w-3xl text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-950 leading-[1.22]">
            The{' '}
            <span className="pill-highlight-amber inline-flex items-center gap-2 rounded-2xl px-3.5 py-0.5 mx-0.5 align-middle">
              <span aria-hidden="true" className="text-[0.82em]">
                🚀
              </span>
              <span>believable</span>
            </span>{' '}
            advantage
            <br className="hidden sm:inline" /> for{' '}
            <span className="pill-highlight-green inline-flex items-center gap-2 rounded-2xl px-3.5 py-0.5 mx-0.5 align-middle">
              <span aria-hidden="true" className="text-[0.82em]">
                😅
              </span>
              <span>busy humans</span>
            </span>
            <span>.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-lg text-sm sm:text-base leading-relaxed text-zinc-500">
            You slept through the alarm, the deadline slipped, or your social battery hit{' '}
            <span className="inline-flex items-center rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-xs font-semibold text-zinc-800 shadow-2xs">
              1%
            </span>
            . <strong className="font-semibold text-zinc-900">What you have is the right alibi.</strong>
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#studio"
              onClick={() => void runGeneration()}
              className="btn-glossy-green inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all"
            >
              <span>Generate excuse</span>
              <span aria-hidden="true" className="text-amber-200">
                →
              </span>
            </a>

          </div>

          <p className="mt-4 font-mono text-xs text-zinc-400">
            AI-generated · Personalized · No setup required
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50/75 px-4 py-1.5 text-xs font-medium text-zinc-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-semibold">8 scenarios · 8 situations · 3-option compare</span>
            <span className="text-zinc-400">plus follow-up replies</span>
          </div>
        </section>

        {/* Studio Workspace */}
        <section id="studio" className="px-4 py-8 sm:px-8 sm:py-10 border-b border-zinc-200/75">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400 mb-5">
            <span>[ Alibi Studio ]</span>
            <span>[ Believability Scored ]</span>
          </div>

          {errorMessage && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[410px_1fr] lg:items-start">
            <ControlPanel
              scenario={scenario}
              tone={tone}
              urgency={urgency}
              format={format}
              recipient={recipient}
              length={length}
              customContext={customContext}
              multiOption={multiOption}
              serverAiAvailable={serverAiAvailable}
              isLoading={isLoading}
              onScenarioChange={setScenario}
              onToneChange={setTone}
              onUrgencyChange={setUrgency}
              onFormatChange={setFormat}
              onRecipientChange={setRecipient}
              onLengthChange={setLength}
              onCustomContextChange={setCustomContext}
              onMultiOptionChange={setMultiOption}
              onGenerate={() => void runGeneration()}
            />

            <ExcuseCard
              excuse={currentExcuse}
              options={generatedOptions}
              selectedIndex={selectedIndex}
              isFavorite={isCurrentFavorite}
              isLoading={isLoading}
              onSelectOption={setSelectedIndex}
              onUpdateText={handleUpdateText}
              onCopy={handleCopy}
              onToggleFavorite={handleToggleFavorite}
              onRegenerate={() => void runGeneration()}
              onRemix={handleRemix}
            />
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="px-4 py-10 sm:px-8">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400 mb-6">
            <span>[ How It Works ]</span>
            <span>[ 3 Steps ]</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs space-y-2">
              <span className="font-mono text-xs font-semibold text-amber-700">[ 01 ]</span>
              <h2 className="text-sm font-bold text-zinc-900">Dial Context &amp; Strictness</h2>
              <p className="text-xs leading-relaxed text-zinc-500">
                Cover work, school, dating, family, travel, or gym across 8 real-world situations with chill-to-strict recipient calibration.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs space-y-2">
              <span className="font-mono text-xs font-semibold text-emerald-700">[ 02 ]</span>
              <h2 className="text-sm font-bold text-zinc-900">AI-Crafted Suggestions</h2>
              <p className="text-xs leading-relaxed text-zinc-500">
                AI uses your situation, tone, recipient, and format to create a tailored excuse. No visitor setup is needed.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs space-y-2">
              <span className="font-mono text-xs font-semibold text-zinc-700">[ 03 ]</span>
              <h2 className="text-sm font-bold text-zinc-900">Compare, Edit &amp; Follow Up</h2>
              <p className="text-xs leading-relaxed text-zinc-500">
                Generate 3 options side-by-side, edit wording inline, grab the prepared follow-up reply, and save favorites to your Vault.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SavedDrawer
        isOpen={isDrawerOpen}
        favorites={favorites}
        history={history}
        onClose={() => setIsDrawerOpen(false)}
        onSelect={(item) => {
          setGeneratedOptions([item]);
          setSelectedIndex(0);
          setScenario(item.scenario);
          setTone(item.tone);
          setUrgency(item.urgency);
          setFormat(item.format);
          setRecipient(item.recipient);
          setLength(item.length);
        }}
        onRemoveFavorite={handleRemoveFavorite}
        onClearHistory={handleClearHistory}
      />

    </div>
  );
}
