import {
  computeRiskLabel,
  resolveLengthForRemix,
  resolveRecipientForRemix,
  resolveToneForRemix,
} from './templateEngine.ts';
import type {
  AiProvider,
  ExcuseResult,
  GenerateRequest,
  GenerateResponse,
} from '../types/excuse.ts';

interface AiRawOption {
  text?: string;
  subject?: string | null;
  followUpReply?: string;
  believabilityScore?: number;
  alibiTip?: string;
}

interface AiRawEnvelope {
  options?: AiRawOption[];
  text?: string;
  subject?: string | null;
  followUpReply?: string;
  believabilityScore?: number;
  alibiTip?: string;
}

export interface AiAttemptResult {
  response: GenerateResponse | null;
  reason?: string;
}

interface ResolvedProvider {
  provider: Exclude<AiProvider, 'auto'>;
  apiKey?: string;
  model: string;
  baseUrl?: string;
  temperature: number;
  label: string;
}

function sanitizeBaseUrl(url?: string): string {
  const fallback = 'http://localhost:11434/v1';
  if (!url?.trim()) return fallback;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return fallback;
    }
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return fallback;
  }
}

export function resolveAiProvider(): ResolvedProvider | null {
  const temperature = 0.9;

  if (process.env.GEMINI_API_KEY) {
    return {
      provider: 'gemini',
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      temperature,
      label: 'Gemini AI',
    };
  }

  if (process.env.OPENAI_API_KEY) {
    return {
      provider: 'openai',
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature,
      label: 'OpenAI',
    };
  }

  if (process.env.ANTHROPIC_API_KEY) {
    return {
      provider: 'anthropic',
      apiKey: process.env.ANTHROPIC_API_KEY,
      model: process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest',
      temperature,
      label: 'Claude AI',
    };
  }

  if (process.env.CUSTOM_AI_BASE_URL) {
    return {
      provider: 'custom',
      apiKey: process.env.CUSTOM_AI_API_KEY,
      model: process.env.CUSTOM_AI_MODEL || 'llama3.2',
      baseUrl: sanitizeBaseUrl(process.env.CUSTOM_AI_BASE_URL),
      temperature,
      label: 'Custom AI',
    };
  }

  return null;
}

export function isAiConfigured(): boolean {
  return Boolean(
    process.env.GEMINI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.ANTHROPIC_API_KEY ||
      process.env.CUSTOM_AI_BASE_URL
  );
}

function buildPrompt(request: GenerateRequest, count: number): string {
  const targetTone = resolveToneForRemix(request.tone, request.remix);
  const targetRecipient = resolveRecipientForRemix(request.recipient, request.remix);
  const targetLength = resolveLengthForRemix(request.length, request.remix);

  const lines = [
    `Generate ${count} distinct, creative, natural-sounding excuse option(s) in JSON format.`,
    `Scenario / Audience: ${request.scenario}`,
    `Urgency / Situation: ${request.urgency}`,
    `Tone: ${targetTone} (plausible = realistic & hard to question; dramatic = high-stakes chaos; absurd = comedic & unhinged)`,
    `Recipient Strictness: ${targetRecipient} (chill = casual friend; neutral = balanced; strict = formal boss/professor)`,
    `Delivery Format: ${request.format} (text = SMS/chat; email = include subject & clean email body; dm = casual social DM; slack_status = 1 short status line with emoji; voice = spoken voice-note script)`,
    `Target Length: ${targetLength} (short = 1 punchy sentence; medium = excuse + recovery; detailed = fuller context + reassurance)`,
  ];

  if (request.customContext?.trim()) {
    lines.push(`User custom specifics to weave in naturally: "${request.customContext.trim()}"`);
  }
  if (request.previousExcuse?.trim() && request.remix) {
    lines.push(
      `Remix instruction (${request.remix}) applied to previous excuse: "${request.previousExcuse.trim()}"`
    );
  }

  lines.push(
    `Respond ONLY with valid JSON matching: {"options": [{"text": string, "subject": string | null, "followUpReply": string (short reply if they respond back), "believabilityScore": number (1-99), "alibiTip": string (1 short tactical delivery tip)}]}`
  );

  return lines.join('\n');
}

function parseAiJson(rawText: string): AiRawEnvelope | null {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as AiRawEnvelope;
  } catch {
    return null;
  }
}

async function callGemini(prompt: string, resolved: ResolvedProvider): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    resolved.model
  )}:generateContent?key=${encodeURIComponent(resolved.apiKey ?? '')}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: resolved.temperature,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API returned ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini API returned empty content');
  return text;
}

async function callOpenAiCompatible(
  prompt: string,
  resolved: ResolvedProvider,
  endpointUrl: string
): Promise<string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (resolved.apiKey) {
    headers.Authorization = `Bearer ${resolved.apiKey}`;
  }

  const body: Record<string, unknown> = {
    model: resolved.model,
    temperature: resolved.temperature,
    messages: [
      {
        role: 'system',
        content: 'You are a witty, socially-savvy excuse writer. Always respond with valid JSON only.',
      },
      { role: 'user', content: prompt },
    ],
  };

  if (resolved.provider === 'openai') {
    body.response_format = { type: 'json_object' };
  }

  const response = await fetch(endpointUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`${resolved.label} returned ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error(`${resolved.label} returned empty content`);
  return text;
}

async function callAnthropic(prompt: string, resolved: ResolvedProvider): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': resolved.apiKey ?? '',
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: resolved.model,
      max_tokens: 900,
      temperature: resolved.temperature,
      system: 'You are a witty, socially-savvy excuse writer. Always respond with valid JSON only.',
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Anthropic API returned ${response.status}`);
  }

  const data = (await response.json()) as {
    content?: Array<{ type?: string; text?: string }>;
  };

  const text = data.content?.find((c) => c.type === 'text')?.text;
  if (!text) throw new Error('Anthropic API returned empty content');
  return text;
}

async function invokeProvider(prompt: string, resolved: ResolvedProvider): Promise<string> {
  switch (resolved.provider) {
    case 'gemini':
      return callGemini(prompt, resolved);
    case 'openai':
      return callOpenAiCompatible(prompt, resolved, 'https://api.openai.com/v1/chat/completions');
    case 'anthropic':
      return callAnthropic(prompt, resolved);
    case 'custom':
      return callOpenAiCompatible(
        prompt,
        resolved,
        `${resolved.baseUrl ?? 'http://localhost:11434/v1'}/chat/completions`
      );
  }
}

function mapRawOption(
  raw: AiRawOption,
  request: GenerateRequest,
  providerLabel: string,
  index: number
): ExcuseResult | null {
  if (typeof raw.text !== 'string' || !raw.text.trim()) return null;

  const score =
    typeof raw.believabilityScore === 'number' && Number.isFinite(raw.believabilityScore)
      ? Math.max(1, Math.min(99, Math.round(raw.believabilityScore)))
      : 72;

  const effectiveTone = resolveToneForRemix(request.tone, request.remix);
  const effectiveRecipient = resolveRecipientForRemix(request.recipient, request.remix);
  const effectiveLength = resolveLengthForRemix(request.length, request.remix);

  return {
    id: `ai_${Date.now().toString(36)}_${index}_${Math.floor(Math.random() * 1e6).toString(36)}`,
    text: raw.text.trim(),
    subject:
      request.format === 'email' && typeof raw.subject === 'string' && raw.subject.trim()
        ? raw.subject.trim()
        : undefined,
    followUpReply:
      typeof raw.followUpReply === 'string' && raw.followUpReply.trim()
        ? raw.followUpReply.trim()
        : 'Thanks for understanding—appreciate your flexibility!',
    scenario: request.scenario,
    tone: effectiveTone,
    urgency: request.urgency,
    format: request.format,
    recipient: effectiveRecipient,
    length: effectiveLength,
    believabilityScore: score,
    riskLabel: computeRiskLabel(score),
    alibiTip:
      typeof raw.alibiTip === 'string' && raw.alibiTip.trim()
        ? raw.alibiTip.trim()
        : 'Deliver it calmly and resist adding extra details.',
    source: 'ai',
    providerLabel,
    createdAt: new Date().toISOString(),
  };
}

export async function generateAiExcuse(request: GenerateRequest): Promise<AiAttemptResult> {
  const resolved = resolveAiProvider();
  if (!resolved) {
    return {
      response: null,
      reason: 'AI is not configured on the server yet. Using the offline excuse library for now.',
    };
  }

  const desiredCount = Math.max(1, Math.min(3, request.count ?? 1));

  try {
    const prompt = buildPrompt(request, desiredCount);
    const rawText = await invokeProvider(prompt, resolved);
    const parsed = parseAiJson(rawText);

    if (!parsed) {
      return {
        response: null,
        reason: `${resolved.label} returned non-JSON output. Fell back to curated engine.`,
      };
    }

    const rawOptions = Array.isArray(parsed.options) ? parsed.options : [parsed];
    const mapped = rawOptions
      .map((opt, idx) => mapRawOption(opt, request, resolved.label, idx))
      .filter((item): item is ExcuseResult => item !== null);

    if (mapped.length === 0) {
      return {
        response: null,
        reason: `${resolved.label} returned empty excuse options. Fell back to curated engine.`,
      };
    }

    return {
      response: {
        primary: mapped[0],
        alternatives: mapped.slice(1),
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown AI error';
    return {
      response: null,
      reason: `${resolved.label} unavailable (${message}). Fell back to curated engine.`,
    };
  }
}
