import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

export interface OpenRouterConfig {
  endpoint: string;
  model: string;
  temperature: number;
  timeoutMs: number;
  systemPrompt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function loadOpenRouterConfig(
  filePath = path.join(process.cwd(), 'config', 'openrouter.yml'),
): OpenRouterConfig {
  let value: unknown;
  try {
    value = parse(readFileSync(filePath, 'utf8'));
  } catch (cause) {
    throw new Error('Unable to read OpenRouter YAML configuration', { cause });
  }

  if (!isRecord(value) || !nonEmptyString(value.endpoint) || !nonEmptyString(value.model) ||
      !nonEmptyString(value.systemPrompt) || typeof value.temperature !== 'number' ||
      !Number.isFinite(value.temperature) || value.temperature < 0 || value.temperature > 2 ||
      typeof value.timeoutMs !== 'number' || !Number.isInteger(value.timeoutMs) ||
      value.timeoutMs <= 0 || value.timeoutMs > 2_147_483_647) {
    throw new Error('Invalid OpenRouter configuration');
  }
  try {
    const endpoint = new URL(value.endpoint);
    if (endpoint.protocol !== 'https:' && endpoint.protocol !== 'http:') throw new Error('Invalid protocol');
  } catch (cause) {
    throw new Error('Invalid OpenRouter endpoint', { cause });
  }
  return {
    endpoint: value.endpoint,
    model: value.model,
    temperature: value.temperature,
    timeoutMs: value.timeoutMs,
    systemPrompt: value.systemPrompt,
  };
}
