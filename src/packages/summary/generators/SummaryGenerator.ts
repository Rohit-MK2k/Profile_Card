import type { Profile } from '../../profile/models/Profile';
import type { TailoredSummary } from '../models/TailoredSummary';

export interface SummaryGenerator {
  generate(profile: Profile, jobDescription: string): Promise<TailoredSummary>;
}

export interface SummaryAIClient {
  generate(input: { profile: Profile; jobDescription: string }): Promise<unknown>;
}
