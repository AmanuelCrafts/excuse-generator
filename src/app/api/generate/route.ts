import { NextResponse } from 'next/server';
import {
  generateAiExcuse,
  isAiConfigured,
} from '../../../lib/aiGenerator.ts';
import { generateTemplateBatch } from '../../../lib/templateEngine.ts';
import { parseGenerateRequest } from '../../../lib/validation.ts';

export async function GET() {
  return NextResponse.json({ aiAvailable: isAiConfigured() });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
  }

  const parsed = parseGenerateRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const aiAttempt = await generateAiExcuse(parsed.data);
  if (aiAttempt.response) {
    return NextResponse.json(aiAttempt.response);
  }

  const fallback = generateTemplateBatch(parsed.data, Math.random, aiAttempt.reason);
  return NextResponse.json(fallback);
}
