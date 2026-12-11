'use client';

import { useState } from 'react';
import type { ExcuseResult } from '@/types/excuse';

interface SavedDrawerProps {
  isOpen: boolean;
  favorites: ExcuseResult[];
  history: ExcuseResult[];
  onClose: () => void;
  onSelect: (excuse: ExcuseResult) => void;
  onRemoveFavorite: (id: string) => void;
  onClearHistory: () => void;
}

export function SavedDrawer({
  isOpen,
  favorites,
  history,
  onClose,
  onSelect,
  onRemoveFavorite,
  onClearHistory,
}: SavedDrawerProps) {
  const [activeTab, setActiveTab] = useState<'favorites' | 'history'>('favorites');

  if (!isOpen) return null;

  const items = activeTab === 'favorites' ? favorites : history;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved excuses and history"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#fdfdfd] border-l border-zinc-200 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-zinc-900">Excuse Vault</h2>
            <p className="text-xs text-zinc-500">Saved favorites &amp; recent generations</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-glossy-white rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-5 py-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('favorites')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                activeTab === 'favorites'
                  ? 'btn-glossy-dark'
                  : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              Favorites ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                activeTab === 'history'
                  ? 'btn-glossy-dark'
                  : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              History ({history.length})
            </button>
          </div>

          {activeTab === 'history' && history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-subtle-grid">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-zinc-800">
                {activeTab === 'favorites'
                  ? 'No saved excuses yet.'
                  : 'No recent excuses yet.'}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {activeTab === 'favorites'
                  ? 'Click "Save" on any generated excuse to keep it handy.'
                  : 'Generate an excuse and it will appear here automatically.'}
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-2.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
                  <span>
                    {item.scenario} · {item.tone} · {item.believabilityScore}%
                  </span>
                  {activeTab === 'favorites' && (
                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(item.id)}
                      className="text-rose-600 hover:underline normal-case font-sans cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {item.subject && (
                  <p className="text-xs font-semibold text-zinc-700">Subject: {item.subject}</p>
                )}

                <p className="text-sm text-zinc-800 line-clamp-3 whitespace-pre-line">
                  {item.text}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Load into studio →
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
