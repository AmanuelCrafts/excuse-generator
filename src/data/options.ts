import type {
  DeliveryFormat,
  ExcuseLength,
  OptionMeta,
  RecipientStyle,
  Scenario,
  Tone,
  Urgency,
} from '@/types/excuse';

export const SCENARIO_OPTIONS: OptionMeta<Scenario>[] = [
  { value: 'work', label: 'Work', description: 'Boss, coworkers, clients, or standups' },
  { value: 'school', label: 'School', description: 'Professors, study groups, or lab partners' },
  { value: 'social', label: 'Social', description: 'Friends, parties, or group hangouts' },
  { value: 'dating', label: 'Dating', description: 'Dates, apps, rainchecks, or late texts' },
  { value: 'family', label: 'Family', description: 'Parents, siblings, or relatives' },
  { value: 'fitness', label: 'Gym / Club', description: 'Trainers, classes, or hobby meetups' },
  { value: 'travel', label: 'Travel / Rides', description: 'Carpools, hosts, or flight pickups' },
  { value: 'general', label: 'General', description: 'Universal excuses for any situation' },
];

export const TONE_OPTIONS: OptionMeta<Tone>[] = [
  { value: 'plausible', label: 'Plausible', description: 'Grounded, calm, and hard to question' },
  { value: 'dramatic', label: 'Dramatic', description: 'High-stakes chaos that commands sympathy' },
  { value: 'absurd', label: 'Absurd', description: 'Unhinged comedy for people who will laugh' },
];

export const URGENCY_OPTIONS: OptionMeta<Urgency>[] = [
  { value: 'running_late', label: 'Running Late', description: 'Need a 10–30 minute buffer right now' },
  { value: 'bailing', label: 'Bailing Out', description: 'Canceling plans or skipping a meeting' },
  { value: 'missed_deadline', label: 'Missed Deadline', description: 'Buying time after missing a due date' },
  { value: 'leaving_early', label: 'Leaving Early', description: 'Slipping out mid-event or mid-shift' },
  { value: 'slow_reply', label: 'Slow Reply', description: 'Explaining days of radio silence' },
  { value: 'forgot_event', label: 'Forgot Event', description: 'Recovering after forgetting a date or birthday' },
  { value: 'declining_favor', label: 'Declining a Favor', description: 'Saying no gracefully without guilt' },
  { value: 'awkward_exit', label: 'Awkward Exit', description: 'Escaping a long call or conversation politely' },
];

export const FORMAT_OPTIONS: OptionMeta<DeliveryFormat>[] = [
  { value: 'text', label: 'Text', description: 'Short, natural SMS or chat message' },
  { value: 'email', label: 'Email', description: 'Subject line, greeting, and clear follow-up' },
  { value: 'dm', label: 'Social DM', description: 'Casual WhatsApp / Discord / IG style' },
  { value: 'slack_status', label: 'Status', description: 'Ultra-compact Slack / Teams status line' },
  { value: 'voice', label: 'Voice', description: 'Spoken script with natural delivery cues' },
];

export const RECIPIENT_OPTIONS: OptionMeta<RecipientStyle>[] = [
  { value: 'chill', label: 'Chill', description: 'Close friend or relaxed vibe' },
  { value: 'neutral', label: 'Neutral', description: 'Balanced everyday tone' },
  { value: 'strict', label: 'Strict', description: 'Formal boss, client, or professor' },
];

export const LENGTH_OPTIONS: OptionMeta<ExcuseLength>[] = [
  { value: 'short', label: 'Short', description: 'Punchy 1-liner' },
  { value: 'medium', label: 'Standard', description: 'Excuse + next step' },
  { value: 'detailed', label: 'Detailed', description: 'Full context + reassurance' },
];

