import { createProfileRepository } from '../profile/createProfileRepository';
import { ProfileSummaryGenerator } from './generators/ProfileSummaryGenerator';
import type { SummaryAIClient } from './generators/SummaryGenerator';
import { SummaryService } from './SummaryService';

// Replace this client with the selected provider adapter before enabling live generation.
const unconfiguredClient: SummaryAIClient = {
  async generate() {
    throw new Error('AI provider is not configured');
  },
};

export function createSummaryService() {
  return new SummaryService(createProfileRepository(), new ProfileSummaryGenerator(unconfiguredClient));
}
