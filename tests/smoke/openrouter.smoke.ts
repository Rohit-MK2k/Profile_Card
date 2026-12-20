import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { inspect } from 'node:util';
import { createProfileRepository } from '../../src/packages/profile/createProfileRepository';
import { createSummaryService } from '../../src/packages/summary/createSummaryService';

type SmokeCase = {
  id: string;
  jobDescription: string;
  related: boolean;
};

function wordCount(text: string) {
  return text.trim().split(/\s+/).length;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

describe('Live OpenRouter summaries', () => {
  let cases: SmokeCase[];
  let profileSkillNames: Set<string>;

  beforeAll(async () => {
    if (process.env.RUN_OPENROUTER_SMOKE !== '1') {
      throw new Error('Set RUN_OPENROUTER_SMOKE=1 to run live OpenRouter smoke tests.');
    }
    if (!process.env.OPENROUTER_API_KEY?.trim()) {
      throw new Error('OPENROUTER_API_KEY is required for live smoke tests.');
    }

    const fixture = (name: string) => readFile(path.join(process.cwd(), 'tests', 'fixtures', name), 'utf8');
    const [related, unrelated, profile] = await Promise.all([
      fixture('jd-related-long.txt'),
      fixture('jd-unrelated-long.txt'),
      createProfileRepository().getFullProfile(),
    ]);
    if ([related, unrelated].some(jd => wordCount(jd) < 450 || wordCount(jd) > 550)) {
      throw new Error('Long JD fixtures must contain approximately 500 words each.');
    }
    profileSkillNames = new Set(profile.skills.map(skill => skill.name));
    cases = [
      {
        id: 'SMOKE-01',
        jobDescription: 'We need a backend engineer with TypeScript, NestJS and PostgreSQL experience to build REST APIs.',
        related: true,
      },
      {
        id: 'SMOKE-02',
        jobDescription: 'We are hiring a pastry chef to prepare desserts, manage bakery production and develop seasonal recipes.',
        related: false,
      },
      { id: 'SMOKE-03', jobDescription: related, related: true },
      { id: 'SMOKE-04', jobDescription: unrelated, related: false },
    ];
  });

  it.each(['SMOKE-01', 'SMOKE-02', 'SMOKE-03', 'SMOKE-04'])('%s returns a grounded result', async id => {
    const testCase = cases.find(item => item.id === id);
    if (!testCase) throw new Error('Smoke case was not initialized.');

    let result: unknown;
    try {
      result = await createSummaryService().generateSummary(testCase.jobDescription);
    } catch (error) {
      throw new Error(`${id} summary service failed:\n${inspect(error, { depth: null })}`);
    }

    if (!isRecord(result) || typeof result.summary !== 'string' || !result.summary.trim() ||
        !Array.isArray(result.relevantSkills)) {
      throw new Error(`${id} returned an invalid summary shape.`);
    }
    const names = result.relevantSkills.map((skill: unknown) =>
      isRecord(skill) && typeof skill.name === 'string' ? skill.name : null);
    if (names.some(name => name === null || !profileSkillNames.has(name))) {
      throw new Error(`${id} returned a skill outside the profile.`);
    }

    if (testCase.related) {
      const expected = ['TypeScript', 'NestJS', 'PostgreSQL'].filter(name => profileSkillNames.has(name));
      if (!expected.length || !expected.some(name => names.includes(name))) {
        throw new Error(`${id} did not return a matching backend skill.`);
      }
    } else if (names.length) {
      throw new Error(`${id} returned skills for an unrelated role.`);
    }
  });
});
