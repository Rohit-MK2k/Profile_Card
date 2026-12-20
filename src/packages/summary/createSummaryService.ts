import { createProfileRepository } from '../profile/createProfileRepository';
import { ProfileSummaryGenerator } from './generators/ProfileSummaryGenerator';
import { OpenRouterSummaryClient } from './clients/OpenRouterSummaryClient';
import { loadOpenRouterConfig } from './config/OpenRouterConfig';
import { SummaryService } from './SummaryService';

export function createSummaryService() {
  const client = new OpenRouterSummaryClient(process.env.OPENROUTER_API_KEY, loadOpenRouterConfig());
  return new SummaryService(createProfileRepository(), new ProfileSummaryGenerator(client));
}
