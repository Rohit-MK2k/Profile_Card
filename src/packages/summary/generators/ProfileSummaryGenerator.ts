import type { Profile } from '../../profile/models/Profile';
import type { TailoredSummary } from '../models/TailoredSummary';
import type { SummaryAIClient, SummaryGenerator } from './SummaryGenerator';

export class ProfileSummaryGenerator implements SummaryGenerator {
  constructor(private readonly client: SummaryAIClient) {}

  async generate(profile: Profile, jobDescription: string): Promise<TailoredSummary> {
    try {
      const result = await this.client.generate({ profile, jobDescription });
      if (typeof result !== 'object' || result === null ||
          !('summary' in result) || typeof result.summary !== 'string' || !result.summary.trim() ||
          !('relevantSkills' in result) || !Array.isArray(result.relevantSkills)) {
        throw new Error('Invalid AI response');
      }
      const relevantSkills = result.relevantSkills.map((skill: unknown) => {
        if (typeof skill !== 'object' || skill === null || !('name' in skill)) throw new Error('Invalid skill');
        const match = profile.skills.find(item => item.name === skill.name);
        if (!match) throw new Error('Unknown skill');
        return match;
      });
      return { summary: result.summary.trim(), relevantSkills };
    } catch (cause) {
      throw new Error('Summary generation failed', { cause });
    }
  }
}
