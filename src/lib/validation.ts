import type {
  DeliveryFormat,
  ExcuseLength,
  GenerateRequest,
  RecipientStyle,
  RemixAction,
  Scenario,
  Tone,
  Urgency,
} from '../types/excuse.ts';

const VALID_SCENARIOS = new Set<Scenario>([
  'work',
  'school',
  'social',
  'family',
  'dating',
  'fitness',
  'travel',
  'general',
]);
const VALID_TONES = new Set<Tone>(['plausible', 'dramatic', 'absurd']);
const VALID_URGENCIES = new Set<Urgency>([
  'running_late',
  'bailing',
  'missed_deadline',
  'leaving_early',
  'slow_reply',
  'forgot_event',
  'declining_favor',
  'awkward_exit',
]);
const VALID_FORMATS = new Set<DeliveryFormat>(['text', 'email', 'voice', 'slack_status', 'dm']);
const VALID_RECIPIENTS = new Set<RecipientStyle>(['chill', 'neutral', 'strict']);
const VALID_LENGTHS = new Set<ExcuseLength>(['short', 'medium', 'detailed']);
const VALID_REMIXES = new Set<RemixAction>([
  'more_believable',
  'funnier',
  'shorter',
  'more_formal',
  'more_casual',
]);
export function parseGenerateRequest(
  payload: unknown
): { ok: true; data: GenerateRequest } | { ok: false; error: string } {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const raw = payload as Record<string, unknown>;

  if (typeof raw.scenario !== 'string' || !VALID_SCENARIOS.has(raw.scenario as Scenario)) {
    return { ok: false, error: 'Invalid scenario.' };
  }
  if (typeof raw.tone !== 'string' || !VALID_TONES.has(raw.tone as Tone)) {
    return { ok: false, error: 'Invalid tone.' };
  }
  if (typeof raw.urgency !== 'string' || !VALID_URGENCIES.has(raw.urgency as Urgency)) {
    return { ok: false, error: 'Invalid urgency.' };
  }
  if (typeof raw.format !== 'string' || !VALID_FORMATS.has(raw.format as DeliveryFormat)) {
    return { ok: false, error: 'Invalid format.' };
  }

  if (
    raw.recipient !== undefined &&
    (typeof raw.recipient !== 'string' || !VALID_RECIPIENTS.has(raw.recipient as RecipientStyle))
  ) {
    return { ok: false, error: 'Invalid recipient style.' };
  }
  if (
    raw.length !== undefined &&
    (typeof raw.length !== 'string' || !VALID_LENGTHS.has(raw.length as ExcuseLength))
  ) {
    return { ok: false, error: 'Invalid length.' };
  }
  if (
    raw.remix !== undefined &&
    (typeof raw.remix !== 'string' || !VALID_REMIXES.has(raw.remix as RemixAction))
  ) {
    return { ok: false, error: 'Invalid remix action.' };
  }

  const count =
    typeof raw.count === 'number' && Number.isFinite(raw.count)
      ? Math.max(1, Math.min(3, Math.round(raw.count)))
      : 1;

  const customContext =
    typeof raw.customContext === 'string' ? raw.customContext.slice(0, 300) : undefined;
  const previousExcuse =
    typeof raw.previousExcuse === 'string' ? raw.previousExcuse.slice(0, 1000) : undefined;
  const excludeIds = Array.isArray(raw.excludeIds)
    ? raw.excludeIds.filter((id): id is string => typeof id === 'string').slice(0, 30)
    : undefined;

  return {
    ok: true,
    data: {
      scenario: raw.scenario as Scenario,
      tone: raw.tone as Tone,
      urgency: raw.urgency as Urgency,
      format: raw.format as DeliveryFormat,
      recipient: (raw.recipient as RecipientStyle | undefined) ?? 'neutral',
      length: (raw.length as ExcuseLength | undefined) ?? 'medium',
      customContext,
      count,
      previousExcuse,
      remix: raw.remix as RemixAction | undefined,
      excludeIds,
    },
  };
}
