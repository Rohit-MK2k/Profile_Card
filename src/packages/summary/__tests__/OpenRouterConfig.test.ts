import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadOpenRouterConfig } from '../config/OpenRouterConfig';

const validConfig = {
  endpoint: 'https://example.com/chat',
  model: 'example/model',
  temperature: 0.7,
  timeoutMs: 1234,
  systemPrompt: 'First line.\nSecond line.\n',
};

describe('OpenRouter YAML configuration', () => {
  let directory: string;
  let file: string;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), 'openrouter-config-'));
    file = path.join(directory, 'openrouter.yml');
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('loads multiline YAML settings', async () => {
    await writeFile(file, [
      'endpoint: https://example.com/chat',
      'model: example/model',
      'temperature: 0.7',
      'timeoutMs: 1234',
      'systemPrompt: |',
      '  First line.',
      '  Second line.',
      '',
    ].join('\n'));
    expect(loadOpenRouterConfig(file)).toEqual(validConfig);
  });

  it('loads the repository configuration', () => {
    const config = loadOpenRouterConfig();
    expect(config.model.trim().length).toBeGreaterThan(0);
    expect(config.systemPrompt.trim().length).toBeGreaterThan(0);
    expect(config.timeoutMs).toBeGreaterThan(0);
  });

  it('rejects a missing file', () => {
    expect(() => loadOpenRouterConfig(file)).toThrow('Unable to read OpenRouter YAML configuration');
  });

  it('rejects malformed YAML', async () => {
    await writeFile(file, 'model: [');
    expect(() => loadOpenRouterConfig(file)).toThrow('Unable to read OpenRouter YAML configuration');
  });

  it.each([
    { model: '' },
    { systemPrompt: '  ' },
    { endpoint: 'not a URL' },
    { temperature: -1 },
    { temperature: 2.1 },
    { temperature: '0.7' },
    { timeoutMs: 0 },
    { timeoutMs: 1.5 },
    { timeoutMs: 2_147_483_648 },
  ])('rejects invalid settings', async changes => {
    await writeFile(file, JSON.stringify({ ...validConfig, ...changes }));
    expect(() => loadOpenRouterConfig(file)).toThrow('Invalid OpenRouter');
  });

  it('rejects missing required settings', async () => {
    await writeFile(file, 'model: example/model');
    expect(() => loadOpenRouterConfig(file)).toThrow('Invalid OpenRouter configuration');
  });
});
