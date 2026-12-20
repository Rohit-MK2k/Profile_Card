import fixture from '../../../../tests/fixtures/profile.json';
import { OpenRouterSummaryClient } from '../clients/OpenRouterSummaryClient';

const config = {
  endpoint: 'https://example.com/chat',
  model: 'example/model',
  temperature: 0.7,
  timeoutMs: 1234,
  systemPrompt: 'Configured system prompt',
};

const profile = {
  ...fixture,
  location: 'Example City',
  contact: {
    email: 'private@example.com', phone: '123456',
    linkedin: 'https://example.com/linkedin', github: 'https://example.com/github',
    leetcode: 'https://example.com/leetcode',
  },
  workExperience: fixture.workExperience.map(item => ({ ...item, location: 'Private office' })),
};

function completion(content: string, finishReason = 'stop') {
  return { choices: [{ finish_reason: finishReason, message: { content } }] };
}

function jsonResponse(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('OpenRouterSummaryClient', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('sends the selected model and professional context without contact details', async () => {
    const output = { summary: 'TypeScript engineer.', relevantSkills: [{ name: 'TypeScript' }] };
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(completion(JSON.stringify(output))));
    const client = new OpenRouterSummaryClient('test-key', config);
    await expect(client.generate({ profile, jobDescription: 'TypeScript role' })).resolves.toEqual(output);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(config.endpoint);
    expect(options?.method).toBe('POST');
    expect(options?.headers).toEqual({ Authorization: 'Bearer test-key', 'Content-Type': 'application/json' });
    const body = JSON.parse(options?.body as string);
    expect(body.model).toBe(config.model);
    expect(body.temperature).toBe(config.temperature);
    expect(body.messages[0].content).toBe(config.systemPrompt);
    expect(body.stream).toBe(false);
    expect(body.response_format).toEqual({ type: 'json_object' });
    const context = JSON.parse(body.messages[1].content);
    expect(context.jobDescription).toBe('TypeScript role');
    expect(context.profile.skills).toEqual(fixture.skills);
    expect(context.profile.workExperience[0].company).toBe(fixture.workExperience[0].company);
    expect(context.profile).not.toHaveProperty('contact');
    expect(context.profile).not.toHaveProperty('location');
    expect(context.profile.workExperience[0]).not.toHaveProperty('location');
    expect(options?.body).not.toContain('private@example.com');
  });

  it('fails before making a request when configuration is missing', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch');
    await expect(new OpenRouterSummaryClient(undefined, config).generate({ profile, jobDescription: 'Role' }))
      .rejects.toThrow('OpenRouter API key is not configured');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    {}, { error: { message: 'Provider failure' } }, { choices: [] },
    { choices: [{ error: { message: 'Failed' } }] },
    completion(''), completion('{'), completion('{}', 'length'),
  ])('rejects invalid or incomplete completions', async payload => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(payload));
    await expect(new OpenRouterSummaryClient('test-key', config).generate({ profile, jobDescription: 'Role' }))
      .rejects.toThrow('OpenRouter summary request failed');
  });

  it.each([429, 500])('handles HTTP %i without retrying', async status => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ error: 'Failure' }, status));
    await expect(new OpenRouterSummaryClient('test-key', config).generate({ profile, jobDescription: 'Role' }))
      .rejects.toThrow('OpenRouter summary request failed');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('retains provider error details in the internal cause', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ error: 'Rate limited' }, 429));
    await expect(new OpenRouterSummaryClient('test-key', config).generate({ profile, jobDescription: 'Role' }))
      .rejects.toMatchObject({
        message: 'OpenRouter summary request failed',
        cause: expect.objectContaining({ message: 'OpenRouter returned HTTP 429: {"error":"Rate limited"}' }),
      });
  });

  it('handles network failures', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network failure'));
    await expect(new OpenRouterSummaryClient('test-key', config).generate({ profile, jobDescription: 'Role' }))
      .rejects.toThrow('OpenRouter summary request failed');
  });

  it('aborts after the configured timeout', async () => {
    jest.useFakeTimers();
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation((_url, options) =>
      new Promise((_resolve, reject) => {
        options?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
      }));
    const result = new OpenRouterSummaryClient('test-key', config).generate({ profile, jobDescription: 'Role' });
    const assertion = expect(result).rejects.toThrow('OpenRouter summary request failed');
    jest.advanceTimersByTime(config.timeoutMs);
    await assertion;
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
});
