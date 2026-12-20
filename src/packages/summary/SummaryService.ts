import type { ProfileRepository } from '../profile/repositories/ProfileRepository';
import type { SummaryGenerator } from './generators/SummaryGenerator';
import type { TailoredSummary } from './models/TailoredSummary';

export class InvalidJobDescriptionError extends Error {}

export class SummaryService {
  constructor(private readonly repository: ProfileRepository, private readonly generator: SummaryGenerator) {}

  async generateSummary(jobDescription: string): Promise<TailoredSummary> {
    if (typeof jobDescription !== 'string' || !jobDescription.trim()) {
      throw new InvalidJobDescriptionError('Job description is required');
    }
    try {
      const profile = await this.repository.getFullProfile();
      return await this.generator.generate(profile, jobDescription);
    } catch (cause) {
      throw new Error('Unable to generate summary', { cause });
    }
  }
}
