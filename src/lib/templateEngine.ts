import { EXCUSE_TEMPLATES, SLOT_BANKS, type ExcuseTemplate } from '../data/templates.ts';
import type {
  DeliveryFormat,
  ExcuseLength,
  ExcuseResult,
  GenerateRequest,
  GenerateResponse,
  RecipientStyle,
  RemixAction,
  RiskLabel,
  Scenario,
  Tone,
} from '../types/excuse.ts';

const GREETINGS_BY_SCENARIO: Record<
  Scenario,
  { text: string; email: string; voice: string; dm: string }
> = {
  work: {
    text: 'Hey team —',
    email: 'Hi,',
    voice: 'Hey, quick heads-up—',
    dm: 'Hey! Quick heads up —',
  },
  school: {
    text: 'Hi —',
    email: 'Hello,',
    voice: 'Hi there, quick update—',
    dm: 'Hey! Quick update —',
  },
  social: {
    text: 'Hey!',
    email: 'Hey!',
    voice: 'Hey! So, quick update—',
    dm: 'heyy,',
  },
  dating: {
    text: 'Hey!',
    email: 'Hey!',
    voice: 'Hey! Quick heads-up—',
    dm: 'hey!! quick heads up —',
  },
  family: {
    text: 'Hey!',
    email: 'Hi everyone,',
    voice: 'Hey, just calling to let you know—',
    dm: 'Hey everyone,',
  },
  fitness: {
    text: 'Hey!',
    email: 'Hi there,',
    voice: 'Hey! Quick heads-up before class—',
    dm: 'Hey! Quick update —',
  },
  travel: {
    text: 'Quick update:',
    email: 'Hello,',
    voice: 'Hey, quick travel update—',
    dm: 'Quick update —',
  },
  general: {
    text: 'Quick heads-up:',
    email: 'Hello,',
    voice: 'Hey, quick heads-up—',
    dm: 'Hey! Quick heads up —',
  },
};

const EMAIL_SIGNOFFS: Record<RecipientStyle, string> = {
  chill: 'Thanks so much!\nBest',
  neutral: 'Thanks for understanding,\nBest',
  strict: 'Thank you very much for your flexibility and understanding,\nSincerely',
};

const TONE_ORDER: Tone[] = ['plausible', 'dramatic', 'absurd'];

export function resolveToneForRemix(tone: Tone, remix?: RemixAction): Tone {
  const index = TONE_ORDER.indexOf(tone);
  if (remix === 'more_believable') {
    return TONE_ORDER[Math.max(0, index - 1)];
  }
  if (remix === 'funnier') {
    return TONE_ORDER[Math.min(TONE_ORDER.length - 1, index + 1)];
  }
  return tone;
}

export function resolveRecipientForRemix(
  recipient: RecipientStyle = 'neutral',
  remix?: RemixAction
): RecipientStyle {
  if (remix === 'more_formal') return 'strict';
  if (remix === 'more_casual') return 'chill';
  return recipient;
}

export function resolveLengthForRemix(
  length: ExcuseLength = 'medium',
  remix?: RemixAction
): ExcuseLength {
  if (remix === 'shorter') return 'short';
  return length;
}

export function computeRiskLabel(score: number): RiskLabel {
  if (score >= 75) return 'Low risk';
  if (score >= 40) return 'Medium risk';
  return 'High risk';
}

function pickRandom<T>(items: T[], rng: () => number): T {
  const idx = Math.floor(rng() * items.length);
  return items[Math.min(Math.max(idx, 0), items.length - 1)];
}

export function fillSlots(input: string, rng: () => number): string {
  return input.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) => {
    const bank = SLOT_BANKS[key];
    return bank && bank.length > 0 ? pickRandom(bank, rng) : match;
  });
}

export function selectTemplate(
  scenario: Scenario,
  tone: Tone,
  urgency: GenerateRequest['urgency'],
  excludeIds: string[] = [],
  rng: () => number = Math.random
): ExcuseTemplate {
  const excluded = new Set(excludeIds);

  const exactMatches = EXCUSE_TEMPLATES.filter(
    (t) =>
      t.urgencies.includes(urgency) &&
      t.tones.includes(tone) &&
      t.scenarios.includes(scenario)
  );

  const toneUrgencyMatches =
    exactMatches.length > 0
      ? exactMatches
      : EXCUSE_TEMPLATES.filter(
          (t) => t.urgencies.includes(urgency) && t.tones.includes(tone)
        );

  const pool =
    toneUrgencyMatches.length > 0
      ? toneUrgencyMatches
      : EXCUSE_TEMPLATES.filter((t) => t.tones.includes(tone));

  const freshPool = pool.filter((t) => !excluded.has(t.id));
  const candidates = freshPool.length > 0 ? freshPool : pool;

  return pickRandom(candidates, rng);
}

function normalizeCustomContext(raw?: string): string {
  if (!raw) return '';
  return raw.trim().replace(/\s+/g, ' ');
}

function applyRecipientPrefix(
  greeting: string,
  recipient: RecipientStyle,
  format: DeliveryFormat
): string {
  if (recipient === 'strict' && format === 'text') {
    return 'Hello — apologies for the inconvenience:';
  }
  if (recipient === 'chill' && format === 'email') {
    return 'Hey there,';
  }
  return greeting;
}

function formatMessage(params: {
  core: string;
  shortCore: string;
  detailAddon: string;
  recovery: string;
  emailSubject: string;
  scenario: Scenario;
  format: DeliveryFormat;
  recipient: RecipientStyle;
  length: ExcuseLength;
  customContext?: string;
}): { text: string; subject?: string } {
  const {
    core,
    shortCore,
    detailAddon,
    recovery,
    emailSubject,
    scenario,
    format,
    recipient,
    length,
    customContext,
  } = params;

  const greetings = GREETINGS_BY_SCENARIO[scenario];
  const cleanedContext = normalizeCustomContext(customContext);
  const contextClause = cleanedContext
    ? ` (Specifically regarding: ${cleanedContext.replace(/[.!?]+$/, '')}.)`
    : '';

  if (format === 'slack_status') {
    const emoji = scenario === 'work' ? '⏳' : '🏃';
    return {
      text: `${emoji} ${shortCore}${contextClause}`.trim(),
    };
  }

  if (format === 'text' || format === 'dm') {
    const rawGreeting = format === 'dm' ? greetings.dm : greetings.text;
    const greeting = applyRecipientPrefix(rawGreeting, recipient, format);
    if (length === 'short') {
      return { text: `${greeting} ${shortCore}${contextClause}`.trim() };
    }
    if (length === 'detailed') {
      return {
        text: `${greeting} ${core} ${detailAddon}${contextClause} ${recovery}`.trim(),
      };
    }
    return { text: `${greeting} ${core}${contextClause} ${recovery}`.trim() };
  }

  if (format === 'voice') {
    const body =
      length === 'short'
        ? shortCore
        : length === 'detailed'
          ? `${core} ${detailAddon} ${recovery}`
          : `${core} ${recovery}`;
    return {
      text: `[Natural pace] "${greetings.voice} ${body}${contextClause}"`,
    };
  }

  // Email format
  const emailGreeting = applyRecipientPrefix(greetings.email, recipient, 'email');
  const body =
    length === 'short'
      ? `${shortCore}${contextClause}`
      : length === 'detailed'
        ? `${core} ${detailAddon}${contextClause}\n\n${recovery}`
        : `${core}${contextClause}\n\n${recovery}`;

  return {
    subject: emailSubject,
    text: `${emailGreeting}\n\n${body}\n\n${EMAIL_SIGNOFFS[recipient]}`,
  };
}

export function generateTemplateExcuse(
  request: GenerateRequest,
  rng: () => number = Math.random,
  fallbackNotice?: string
): ExcuseResult {
  const effectiveTone = resolveToneForRemix(request.tone, request.remix);
  const effectiveRecipient = resolveRecipientForRemix(request.recipient, request.remix);
  const effectiveLength = resolveLengthForRemix(request.length, request.remix);

  const template = selectTemplate(
    request.scenario,
    effectiveTone,
    request.urgency,
    request.excludeIds,
    rng
  );

  const filledCore = fillSlots(template.core, rng);
  const filledShortCore = fillSlots(template.shortCore, rng);
  const filledDetailAddon = fillSlots(template.detailAddon, rng);
  const filledRecovery = fillSlots(template.recovery, rng);
  const filledFollowUp = fillSlots(template.followUpReply, rng);
  const filledSubject = fillSlots(template.emailSubject, rng);

  const formatted = formatMessage({
    core: filledCore,
    shortCore: filledShortCore,
    detailAddon: filledDetailAddon,
    recovery: filledRecovery,
    emailSubject: filledSubject,
    scenario: request.scenario,
    format: request.format,
    recipient: effectiveRecipient,
    length: effectiveLength,
    customContext: request.customContext,
  });

  const jitter = Math.round((rng() - 0.5) * 6);
  const contextPenalty = normalizeCustomContext(request.customContext) ? -2 : 0;
  const strictBonus = effectiveRecipient === 'strict' && effectiveTone === 'plausible' ? 2 : 0;
  const believabilityScore = Math.max(
    1,
    Math.min(99, template.baseBelievability + jitter + contextPenalty + strictBonus)
  );

  return {
    id: `exc_${Date.now().toString(36)}_${Math.floor(rng() * 1e6).toString(36)}`,
    templateId: template.id,
    text: formatted.text,
    subject: formatted.subject,
    followUpReply: filledFollowUp,
    scenario: request.scenario,
    tone: effectiveTone,
    urgency: request.urgency,
    format: request.format,
    recipient: effectiveRecipient,
    length: effectiveLength,
    believabilityScore,
    riskLabel: computeRiskLabel(believabilityScore),
    alibiTip: template.alibiTip,
    source: 'template',
    fallbackNotice,
    createdAt: new Date().toISOString(),
  };
}

export function generateTemplateBatch(
  request: GenerateRequest,
  rng: () => number = Math.random,
  fallbackNotice?: string
): GenerateResponse {
  const desiredCount = Math.max(1, Math.min(3, request.count ?? 1));
  const usedIds = [...(request.excludeIds ?? [])];
  const results: ExcuseResult[] = [];

  for (let i = 0; i < desiredCount; i++) {
    const item = generateTemplateExcuse(
      { ...request, excludeIds: usedIds },
      rng,
      i === 0 ? fallbackNotice : undefined
    );
    results.push(item);
    if (item.templateId) {
      usedIds.push(item.templateId);
    }
  }

  return {
    primary: results[0],
    alternatives: results.slice(1),
  };
}
