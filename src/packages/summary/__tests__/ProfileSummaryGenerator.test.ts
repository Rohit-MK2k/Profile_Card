import fixture from '../../../../tests/fixtures/profile.json';
import { ProfileSummaryGenerator } from '../generators/ProfileSummaryGenerator';
import type { SummaryAIClient } from '../generators/SummaryGenerator';

describe('ProfileSummaryGenerator', () => {
  it('passes context and JD to the client and returns canonical profile skills', async () => {
    const client: SummaryAIClient = {
      generate: jest.fn().mockResolvedValue({
        summary: '  TypeScript engineer.  ',
        relevantSkills: [{ name: 'TypeScript', category: 'Incorrect category' }],
      }),
    };
    const result = await new ProfileSummaryGenerator(client).generate(fixture, 'TypeScript role');
    expect(client.generate).toHaveBeenCalledWith({ profile: fixture, jobDescription: 'TypeScript role' });
    expect(result).toEqual({ summary: 'TypeScript engineer.', relevantSkills: [fixture.skills[0]] });
  });

  it('allows no relevant skills', async () => {
    const client: SummaryAIClient = { generate: jest.fn().mockResolvedValue({ summary: 'Software engineer.', relevantSkills: [] }) };
    await expect(new ProfileSummaryGenerator(client).generate(fixture, 'Other role'))
      .resolves.toEqual({ summary: 'Software engineer.', relevantSkills: [] });
  });

  it.each([null, {}, { summary: ' ', relevantSkills: [] }, { summary: 'Hello' },
    { summary: 'Hello', relevantSkills: [{ name: 'Unknown' }] },
    { summary: 'Hello', relevantSkills: ['TypeScript'] }])('rejects invalid output', async output => {
    const client: SummaryAIClient = { generate: jest.fn().mockResolvedValue(output) };
    await expect(new ProfileSummaryGenerator(client).generate(fixture, 'Role')).rejects.toThrow('Summary generation failed');
  });

  it('reports provider failures', async () => {
    const client: SummaryAIClient = { generate: jest.fn().mockRejectedValue(new Error('offline')) };
    await expect(new ProfileSummaryGenerator(client).generate(fixture, 'Role')).rejects.toThrow('Summary generation failed');
  });
});
