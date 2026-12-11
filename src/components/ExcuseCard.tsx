'use client';

import { useState } from 'react';
import { FORMAT_OPTIONS, SCENARIO_OPTIONS, TONE_OPTIONS } from '@/data/options';
import type { ExcuseResult, RemixAction } from '@/types/excuse';
import { BelievabilityMeter } from './BelievabilityMeter';

interface ExcuseCardProps {
  excuse: ExcuseResult;
  options: ExcuseResult[];
  selectedIndex: number;
  isFavorite: boolean;
  isLoading: boolean;
  onSelectOption: (index: number) => void;
  onUpdateText: (nextText: string) => void;
  onCopy: (text: string) => Promise<void>;
  onToggleFavorite: (excuse: ExcuseResult) => void;
  onRegenerate: () => void;
  onRemix: (action: RemixAction) => void;
}

function findLabel<T extends string>(options: { value: T; label: string }[], value: T): string {
  return options.find((item) => item.value === value)?.label ?? value;
}

export function ExcuseCard({
  excuse,
  options,
  selectedIndex,
  isFavorite,
  isLoading,
  onSelectOption,
  onUpdateText,
  onCopy,
  onToggleFavorite,
  onRegenerate,
  onRemix,
}: ExcuseCardProps) {
  const [copied, setCopied] = useState(false);
  const [copiedFollowUp, setCopiedFollowUp] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const fullCopyText = excuse.subject
    ? `Subject: ${excuse.subject}\n\n${excuse.text}`
    : excuse.text;

  async function handleCopyClick() {
    await onCopy(fullCopyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleCopyFollowUp() {
    await onCopy(excuse.followUpReply);
    setCopiedFollowUp(true);
    setTimeout(() => setCopiedFollowUp(false), 1800);
  }

  return (
    <section className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-7 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-6">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-zinc-400 mr-1">
              [ 02 · Output ]
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
              {findLabel(SCENARIO_OPTIONS, excuse.scenario)}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
              {findLabel(TONE_OPTIONS, excuse.tone)}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
              {findLabel(FORMAT_OPTIONS, excuse.format)}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider border ${
              excuse.source === 'ai'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                excuse.source === 'ai' ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {excuse.source === 'ai' ? excuse.providerLabel || 'AI Crafted' : 'Curated'}
          </span>
        </div>

        {options.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              [ Variations ]
            </span>
            {options.map((opt, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    onSelectOption(idx);
                  }}
                  className={`rounded-xl px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'btn-glossy-dark'
                      : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  Option {idx + 1} · {opt.believabilityScore}%
                </button>
              );
            })}
          </div>
        )}

        {excuse.fallbackNotice && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2 text-xs text-amber-900">
            {excuse.fallbackNotice}
          </div>
        )}

        <div className="rounded-2xl border border-zinc-200/80 bg-[#fafafa] p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            {excuse.subject ? (
              <div className="text-sm flex-1 border-b border-zinc-200/80 pb-2">
                <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  Subject:{' '}
                </span>
                <span className="font-semibold text-zinc-900">{excuse.subject}</span>
              </div>
            ) : (
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                Message Draft
              </span>
            )}

            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:text-zinc-900 cursor-pointer"
            >
              {isEditing ? 'Done Editing' : 'Edit Text'}
            </button>
          </div>

          {isEditing ? (
            <textarea
              rows={4}
              value={excuse.text}
              onChange={(e) => onUpdateText(e.target.value)}
              aria-label="Edit excuse text"
              className="w-full rounded-xl border border-emerald-300 bg-white p-3 text-base leading-relaxed text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          ) : (
            <p
              className={`whitespace-pre-line text-base sm:text-lg leading-relaxed text-zinc-900 font-medium transition-opacity ${
                isLoading ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {excuse.text}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleCopyClick()}
            className="btn-glossy-dark inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer"
          >
            {copied ? '✓ Copied!' : 'Copy Excuse'}
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(excuse)}
            aria-pressed={isFavorite}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all cursor-pointer ${
              isFavorite ? 'pill-highlight-amber' : 'btn-glossy-white'
            }`}
          >
            {isFavorite ? '★ Saved' : '☆ Save'}
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setIsEditing(false);
              onRegenerate();
            }}
            className="btn-glossy-white inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all disabled:opacity-50 cursor-pointer"
          >
            ↻ New Variation
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400 mr-1">
            [ Remix ]
          </span>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onRemix('more_believable')}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-50 cursor-pointer transition-colors"
          >
            More Believable
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onRemix('funnier')}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-50 cursor-pointer transition-colors"
          >
            Funnier
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onRemix('shorter')}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-50 cursor-pointer transition-colors"
          >
            Shorter
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onRemix('more_formal')}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-50 cursor-pointer transition-colors"
          >
            More Formal
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onRemix('more_casual')}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-50 cursor-pointer transition-colors"
          >
            More Casual
          </button>
        </div>

        {/* Prepared Follow-Up Reply */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              [ If They Reply Back ]
            </span>
            <p className="text-xs sm:text-sm text-zinc-700">{excuse.followUpReply}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyFollowUp()}
            className="shrink-0 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            {copiedFollowUp ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <BelievabilityMeter
        score={excuse.believabilityScore}
        riskLabel={excuse.riskLabel}
        alibiTip={excuse.alibiTip}
      />
    </section>
  );
}
