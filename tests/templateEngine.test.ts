import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeRiskLabel,
  fillSlots,
  generateTemplateBatch,
  generateTemplateExcuse,
  resolveLengthForRemix,
  resolveRecipientForRemix,
  resolveToneForRemix,
} from '../src/lib/templateEngine.ts';
import type { GenerateRequest, Scenario, Tone, Urgency } from '../src/types/excuse.ts';

test('resolveToneForRemix shifts tones cleanly within bounds', () => {
  assert.equal(resolveToneForRemix('dramatic', 'more_believable'), 'plausible');
  assert.equal(resolveToneForRemix('plausible', 'more_believable'), 'plausible');
  assert.equal(resolveToneForRemix('plausible', 'funnier'), 'dramatic');
  assert.equal(resolveToneForRemix('absurd', 'funnier'), 'absurd');
  assert.equal(resolveToneForRemix('dramatic', 'shorter'), 'dramatic');
});

test('resolveRecipientForRemix and resolveLengthForRemix handle style shifts', () => {
  assert.equal(resolveRecipientForRemix('neutral', 'more_formal'), 'strict');
  assert.equal(resolveRecipientForRemix('strict', 'more_casual'), 'chill');
  assert.equal(resolveLengthForRemix('detailed', 'shorter'), 'short');
});

test('computeRiskLabel classifies score thresholds accurately', () => {
  assert.equal(computeRiskLabel(90), 'Low risk');
  assert.equal(computeRiskLabel(75), 'Low risk');
  assert.equal(computeRiskLabel(74), 'Medium risk');
  assert.equal(computeRiskLabel(40), 'Medium risk');
  assert.equal(computeRiskLabel(39), 'High risk');
});

test('fillSlots replaces known slot placeholders without leaving braces', () => {
  const filled = fillSlots('Delayed by {transitGlitch} for {delayMinutes}.', () => 0);
  assert.equal(filled.includes('{'), false);
  assert.equal(filled.includes('}'), false);
  assert.ok(filled.length > 20);
});

test('generateTemplateExcuse supports every scenario, tone, and urgency combination', () => {
  const scenarios: Scenario[] = [
    'work',
    'school',
    'social',
    'family',
    'dating',
    'fitness',
    'travel',
    'general',
  ];
  const tones: Tone[] = ['plausible', 'dramatic', 'absurd'];
  const urgencies: Urgency[] = [
    'running_late',
    'bailing',
    'missed_deadline',
    'leaving_early',
    'slow_reply',
    'forgot_event',
    'declining_favor',
    'awkward_exit',
  ];

  for (const scenario of scenarios) {
    for (const tone of tones) {
      for (const urgency of urgencies) {
        const result = generateTemplateExcuse(
          { scenario, tone, urgency, format: 'text' },
          () => 0.25
        );
        assert.ok(result.text.length > 10, `Empty text for ${scenario}/${tone}/${urgency}`);
        assert.ok(result.followUpReply.length > 5);
        assert.equal(result.text.includes('{'), false);
        assert.ok(result.believabilityScore >= 1 && result.believabilityScore <= 99);
        assert.equal(result.source, 'template');
      }
    }
  }
});

test('email and slack_status formats render expected structures', () => {
  const emailReq: GenerateRequest = {
    scenario: 'work',
    tone: 'plausible',
    urgency: 'running_late',
    format: 'email',
    recipient: 'strict',
    customContext: 'stuck on bridge',
  };
  const emailResult = generateTemplateExcuse(emailReq, () => 0.5);
  assert.ok(emailResult.subject && emailResult.subject.length > 3);
  assert.ok(emailResult.text.includes('stuck on bridge'));
  assert.ok(emailResult.text.includes('Sincerely'));

  const statusResult = generateTemplateExcuse(
    { ...emailReq, format: 'slack_status' },
    () => 0.5
  );
  assert.ok(statusResult.text.startsWith('⏳'));
  assert.equal(statusResult.subject, undefined);
});

test('detailed length is longer than short length', () => {
  const base: GenerateRequest = {
    scenario: 'dating',
    tone: 'plausible',
    urgency: 'bailing',
    format: 'dm',
  };
  const shortRes = generateTemplateExcuse({ ...base, length: 'short' }, () => 0);
  const detailedRes = generateTemplateExcuse({ ...base, length: 'detailed' }, () => 0);
  assert.ok(shortRes.text.length < detailedRes.text.length);
});

test('generateTemplateBatch produces up to 3 options with followUpReply', () => {
  const batch = generateTemplateBatch(
    {
      scenario: 'work',
      tone: 'plausible',
      urgency: 'running_late',
      format: 'text',
      count: 3,
    },
    () => 0.1
  );
  assert.ok(batch.primary);
  assert.equal(batch.alternatives.length, 2);
  assert.ok(batch.alternatives.every((opt) => opt.followUpReply.length > 5));
});
