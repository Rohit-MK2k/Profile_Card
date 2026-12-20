import { createSummaryService } from '../createSummaryService';

describe('OpenRouter summary composition', () => {
  const originalKey = process.env.OPENROUTER_API_KEY;

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = originalKey;
  });

  it('uses the configured client and validates the generated result', async () => {
    process.env.OPENROUTER_API_KEY = 'test-key';
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({
        summary: 'A professional summary.', relevantSkills: [],
      }) } }],
    }), { status: 200 }));

    await expect(createSummaryService().generateSummary('Backend engineer'))
      .resolves.toEqual({ summary: 'A professional summary.', relevantSkills: [] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects skills not present in the profile', async () => {
    process.env.OPENROUTER_API_KEY = 'test-key';
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({
        summary: 'A professional summary.', relevantSkills: [{ name: 'Unknown skill' }],
      }) } }],
    }), { status: 200 }));
    await expect(createSummaryService().generateSummary('Backend engineer'))
      .rejects.toThrow('Unable to generate summary');
  });
});
