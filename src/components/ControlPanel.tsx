'use client';

import {
  FORMAT_OPTIONS,
  LENGTH_OPTIONS,
  RECIPIENT_OPTIONS,
  SCENARIO_OPTIONS,
  TONE_OPTIONS,
  URGENCY_OPTIONS,
} from '@/data/options';
import type {
  DeliveryFormat,
  ExcuseLength,
  RecipientStyle,
  Scenario,
  Tone,
  Urgency,
} from '@/types/excuse';

interface ControlPanelProps {
  scenario: Scenario;
  tone: Tone;
  urgency: Urgency;
  format: DeliveryFormat;
  recipient: RecipientStyle;
  length: ExcuseLength;
  customContext: string;
  multiOption: boolean;
  serverAiAvailable: boolean;
  isLoading: boolean;
  onScenarioChange: (value: Scenario) => void;
  onToneChange: (value: Tone) => void;
  onUrgencyChange: (value: Urgency) => void;
  onFormatChange: (value: DeliveryFormat) => void;
  onRecipientChange: (value: RecipientStyle) => void;
  onLengthChange: (value: ExcuseLength) => void;
  onCustomContextChange: (value: string) => void;
  onMultiOptionChange: (value: boolean) => void;
  onGenerate: () => void;
}

export function ControlPanel({
  scenario,
  tone,
  urgency,
  format,
  recipient,
  length,
  customContext,
  multiOption,
  serverAiAvailable,
  isLoading,
  onScenarioChange,
  onToneChange,
  onUrgencyChange,
  onFormatChange,
  onRecipientChange,
  onLengthChange,
  onCustomContextChange,
  onMultiOptionChange,
  onGenerate,
}: ControlPanelProps) {
  const activeToneMeta = TONE_OPTIONS.find((item) => item.value === tone);

  return (
    <aside className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] space-y-5">
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
        <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-zinc-400">
          [ 01 · Configure ]
        </span>
        <span className="text-xs font-medium text-zinc-500">Tailor your alibi</span>
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-2">
          Audience / Scenario
        </label>
        <div className="flex flex-wrap gap-1.5">
          {SCENARIO_OPTIONS.map((item) => {
            const active = item.value === scenario;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onScenarioChange(item.value)}
                title={item.description}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'btn-glossy-dark'
                    : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="urgency-select"
          className="block text-xs font-semibold text-zinc-700 mb-2"
        >
          Situation
        </label>
        <select
          id="urgency-select"
          value={urgency}
          onChange={(e) => onUrgencyChange(e.target.value as Urgency)}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-sm font-medium text-zinc-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        >
          {URGENCY_OPTIONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label} — {item.description}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-zinc-700">Tone &amp; Chaos</label>
          {activeToneMeta && (
            <span className="text-[11px] text-zinc-500">{activeToneMeta.description}</span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-zinc-200/80 bg-zinc-100/80 p-1">
          {TONE_OPTIONS.map((item) => {
            const active = item.value === tone;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onToneChange(item.value)}
                className={`rounded-lg px-2 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-zinc-900 shadow-xs border border-zinc-200/70'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
            Recipient Vibe
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-zinc-200/80 bg-zinc-100/80 p-1">
            {RECIPIENT_OPTIONS.map((item) => {
              const active = item.value === recipient;
              return (
                <button
                  key={item.value}
                  type="button"
                  title={item.description}
                  onClick={() => onRecipientChange(item.value)}
                  className={`rounded-lg py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs border border-zinc-200/70'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Length</label>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-zinc-200/80 bg-zinc-100/80 p-1">
            {LENGTH_OPTIONS.map((item) => {
              const active = item.value === length;
              return (
                <button
                  key={item.value}
                  type="button"
                  title={item.description}
                  onClick={() => onLengthChange(item.value)}
                  className={`rounded-lg py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs border border-zinc-200/70'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-2">
          Delivery Format
        </label>
        <div className="flex flex-wrap gap-1.5">
          {FORMAT_OPTIONS.map((item) => {
            const active = item.value === format;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onFormatChange(item.value)}
                title={item.description}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-zinc-900 text-white shadow-2xs'
                    : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="custom-context"
            className="text-xs font-semibold text-zinc-700"
          >
            Specific Details <span className="font-normal text-zinc-400">(optional)</span>
          </label>
          <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
            {customContext.length}/300
          </span>
        </div>
        <textarea
          id="custom-context"
          rows={2}
          maxLength={300}
          value={customContext}
          onChange={(e) => onCustomContextChange(e.target.value)}
          placeholder="e.g., missed 9am standup, dog knocked over coffee, forgot friend's birthday..."
          className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <div className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5">
        <div className="space-y-1">
          <div className="text-xs sm:text-sm font-semibold text-zinc-800">
            AI-powered generation
          </div>
          <p className="text-[11px] text-zinc-500">
            {serverAiAvailable
              ? 'Your settings shape each response. No setup needed.'
              : 'AI is temporarily unavailable. The app owner can enable it; offline suggestions are still available.'}
          </p>
        </div>
        <label className="flex items-center justify-between border-t border-zinc-200/70 pt-2.5 text-xs font-medium text-zinc-700 cursor-pointer">
          <span>Generate 3 variations to compare</span>
          <input
            type="checkbox"
            checked={multiOption}
            onChange={(e) => onMultiOptionChange(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
          />
        </label>
      </div>

      <button
        type="button"
        disabled={isLoading}
        onClick={onGenerate}
        className="btn-glossy-green w-full rounded-xl px-4 py-3 text-sm font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
      >
        <span>
          {isLoading
            ? 'Crafting Excuse...'
            : multiOption
              ? 'Generate 3 Excuses'
              : 'Generate Excuse'}
        </span>
        <span aria-hidden="true" className="text-amber-200">
          →
        </span>
      </button>
    </aside>
  );
}
