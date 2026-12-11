import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveAiProvider } from '../src/lib/aiGenerator.ts';
import { parseGenerateRequest } from '../src/lib/validation.ts';

test('parseGenerateRequest accepts versatile fields and clamps count & customContext', () => {
  const longContext = 'a'.repeat(400);
  const res = parseGenerateRequest({
    scenario: 'dating',
    tone: 'plausible',
    urgency: 'forgot_event',
    format: 'dm',
    recipient: 'chill',
    length: 'detailed',
    count: 9,
    customContext: longContext,
    preferAi: false,
    aiConfig: { provider: 'gemini', apiKey: 'visitor-supplied-key' },
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.customContext?.length, 300);
    assert.equal(res.data.count, 3);
    assert.equal(res.data.recipient, 'chill');
    assert.equal(res.data.length, 'detailed');
    assert.equal('aiConfig' in res.data, false);
    assert.equal('preferAi' in res.data, false);
  }
});

test('parseGenerateRequest rejects invalid scenario, urgency, or missing fields', () => {
  const badScenario = parseGenerateRequest({
    scenario: 'alien_abduction',
    tone: 'plausible',
    urgency: 'running_late',
    format: 'text',
  });
  assert.equal(badScenario.ok, false);

  const badUrgency = parseGenerateRequest({
    scenario: 'work',
    tone: 'plausible',
    urgency: 'unknown_urgency',
    format: 'text',
  });
  assert.equal(badUrgency.ok, false);

  assert.equal(parseGenerateRequest(null).ok, false);
});

test('AI provider uses server environment configuration, not visitor-supplied keys', () => {
  const envKeys = [
    'GEMINI_API_KEY',
    'GEMINI_MODEL',
    'OPENAI_API_KEY',
    'ANTHROPIC_API_KEY',
    'CUSTOM_AI_BASE_URL',
    'CUSTOM_AI_API_KEY',
    'CUSTOM_AI_MODEL',
  ] as const;
  const previous = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));

  try {
    for (const key of envKeys) delete process.env[key];
    process.env.GEMINI_API_KEY = 'server-key';
    const resolved = resolveAiProvider();
    assert.equal(resolved?.provider, 'gemini');
    assert.equal(resolved?.apiKey, 'server-key');
    assert.equal(resolved?.model, 'gemini-2.5-flash');

    delete process.env.GEMINI_API_KEY;
    process.env.CUSTOM_AI_BASE_URL = 'javascript:alert(1)';
    const customResolved = resolveAiProvider();
    assert.equal(customResolved?.provider, 'custom');
    assert.equal(customResolved?.baseUrl, 'http://localhost:11434/v1');
  } finally {
    for (const key of envKeys) {
      const value = previous[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
