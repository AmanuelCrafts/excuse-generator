import type { ExcuseResult } from '../types/excuse';

const FAVORITES_KEY = 'excuse_generator_favorites_v1';
const HISTORY_KEY = 'excuse_generator_history_v1';
const AI_CONFIG_KEY = 'excuse_generator_ai_config_v1';
const MAX_HISTORY = 25;

function safeReadList(key: string): ExcuseResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ExcuseResult[]) : [];
  } catch {
    return [];
  }
}

function safeWriteList(key: string, items: ExcuseResult[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadFavorites(): ExcuseResult[] {
  return safeReadList(FAVORITES_KEY);
}

export function saveFavorites(favorites: ExcuseResult[]): void {
  safeWriteList(FAVORITES_KEY, favorites);
}

export function loadHistory(): ExcuseResult[] {
  return safeReadList(HISTORY_KEY);
}

export function appendHistory(item: ExcuseResult): ExcuseResult[] {
  const existing = safeReadList(HISTORY_KEY).filter((entry) => entry.id !== item.id);
  const next = [item, ...existing].slice(0, MAX_HISTORY);
  safeWriteList(HISTORY_KEY, next);
  return next;
}

export function clearHistory(): void {
  safeWriteList(HISTORY_KEY, []);
}

export function clearAiConfig(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AI_CONFIG_KEY);
  } catch {
    // Ignore storage access failures while removing retired browser credentials.
  }
}
