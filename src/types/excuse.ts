export type Scenario =
  | 'work'
  | 'school'
  | 'social'
  | 'family'
  | 'dating'
  | 'fitness'
  | 'travel'
  | 'general';

export type Tone = 'plausible' | 'dramatic' | 'absurd';

export type Urgency =
  | 'running_late'
  | 'bailing'
  | 'missed_deadline'
  | 'leaving_early'
  | 'slow_reply'
  | 'forgot_event'
  | 'declining_favor'
  | 'awkward_exit';

export type DeliveryFormat = 'text' | 'email' | 'voice' | 'slack_status' | 'dm';

export type RecipientStyle = 'chill' | 'neutral' | 'strict';

export type ExcuseLength = 'short' | 'medium' | 'detailed';

export type RemixAction =
  | 'more_believable'
  | 'funnier'
  | 'shorter'
  | 'more_formal'
  | 'more_casual';

export type AiProvider = 'gemini' | 'openai' | 'anthropic' | 'custom';

export interface GenerateRequest {
  scenario: Scenario;
  tone: Tone;
  urgency: Urgency;
  format: DeliveryFormat;
  recipient?: RecipientStyle;
  length?: ExcuseLength;
  customContext?: string;
  count?: number;
  previousExcuse?: string;
  remix?: RemixAction;
  excludeIds?: string[];
}

export type RiskLabel = 'Low risk' | 'Medium risk' | 'High risk';

export interface ExcuseResult {
  id: string;
  templateId?: string;
  text: string;
  subject?: string;
  followUpReply: string;
  scenario: Scenario;
  tone: Tone;
  urgency: Urgency;
  format: DeliveryFormat;
  recipient: RecipientStyle;
  length: ExcuseLength;
  believabilityScore: number;
  riskLabel: RiskLabel;
  alibiTip: string;
  source: 'template' | 'ai';
  providerLabel?: string;
  fallbackNotice?: string;
  createdAt: string;
}

export interface GenerateResponse {
  primary: ExcuseResult;
  alternatives: ExcuseResult[];
}

export interface OptionMeta<T extends string> {
  value: T;
  label: string;
  description: string;
}
