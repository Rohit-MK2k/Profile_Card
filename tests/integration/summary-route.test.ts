import { POST } from '../../src/app/api/summary/route';
import { SummaryService } from '../../src/packages/summary/SummaryService';

function request(body: string) {
  return new Request('http://localhost/api/summary', { method: 'POST', body });
}

describe('summary route', () => {
  afterEach(() => jest.restoreAllMocks());

  it('returns the service result', async () => {
    const result = { summary: 'Engineer', relevantSkills: [] };
    const generateSummary = jest.spyOn(SummaryService.prototype, 'generateSummary').mockResolvedValue(result);
    const response = await POST(request(JSON.stringify({ jobDescription: 'Developer' })));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(result);
    expect(generateSummary).toHaveBeenCalledWith('Developer');
  });

  it.each(['{', '{}', 'null', '{"jobDescription":42}', '{"jobDescription":"  "}'])(
    'rejects invalid requests', async body => {
      const response = await POST(request(body));
      expect(response.status).toBe(400);
    },
  );

  it('returns a generic failure for service errors', async () => {
    jest.spyOn(SummaryService.prototype, 'generateSummary').mockRejectedValue(new Error('internal failure'));
    const response = await POST(request('{"jobDescription":"Developer"}'));
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: 'Unable to generate summary' });
  });
});
